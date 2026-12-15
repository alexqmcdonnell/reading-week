// Every afternoon someone brings out half-time oranges for the flyers.
// Each kite is one juicy slice of a real orange, enlarged beyond reason.
// The little tails, sewn with thick white thread, show which way it tips.
import * as T from '../vendor/three.module.js'
import {C,Table,paint,group,vec,signs,sin,cos,tau,PI,mix,smooth,clamp} from './paint.js'
import {zero,R,aim,breeze} from './course.js'

function wedge(){
 const t=new Table()
 const edge=(a,r,z=0)=>[r*sin(a),1.65-r*cos(a),z+.268*cos(a)]
 const col=[0xf67426,0xfa8822,0xf79423,0xf38316,0xf88123,0xf9932e]
 const start=-PI/2
 const steps=42
 for(let j=0;j<steps;j++){
   const a=start+j*PI/steps,b=start+(j+1)*PI/steps
   const n=Math.floor(j/7)
   t.facet(edge(a,6.55,-.225),edge(b,6.55,-.225),edge(b,6.55,.225),C.red,edge(a,6.55,.225))
   for(const s of signs){
     const f=s*.221
     t.facet(edge(a,0,f),edge(a,6.55,f),edge(b,6.55,f),C.cream)
     t.facet(edge(a,6.028,f*1.11),edge(a,6.55,f*1.11),edge(b,6.55,f*1.11),C.orange,edge(b,6.028,f*1.11))
     const trim=.0192
     const i=(a+(j%7?0:trim)),k=b-((j+1)%7?0:trim)
     t.facet(edge(i,.684,f*1.59),edge(i,5.488,f*1.52),edge(k,5.488,f*1.52),col[n],edge(k,.684,f*1.59))
     t.facet(edge(i,4.034,f*1.82),edge(i,5.291,f*1.619),edge(k,5.291,f*1.619),j%3===0?C.gold:col[n],edge(k,4.034,f*1.82))
   }
 }
 // The loose ends of a few citrus fibres sit proud of the other facets.
 for(let j=0;j<6;j++){
   const a=(j-2.5)*PI/6
   t.at(...edge(a,j%2?3.18:2.52,.494),[0,0,a],()=>{
     t.facet([0,.55,0],[-.156,-.046,0],[0,-.178,0],C.lemon,[.156,-.046,0])
     t.box(-.68,-.24,.037,.054,.582,.022,C.lemon)
   })
 }
 // One sprig of mint from the greenhouse tied to the string.
 for(const s of signs){
   const u=s>0?1.4:1
   const stem=[0,2.541,0],tip=[s*2.26*u,2.716+1.43*u,.37*s]
   t.facet(stem,[s*.79*u,2.176+.34*u,.03],tip,C.pickle)
   t.facet(stem,[s*1.03*u,3.176+1.037*u,.024],tip,C.leaf)
   t.rod(stem,tip,.092,C.lettuce,4,.027)
   t.rod([s*6.43,1.656,-.176],[0,2.526,-.366],.084,C.indigo,4)
   t.rod([s*6.43,1.583,.014],[0,1.581,.007],.083,C.orange,5)
   t.stud(s*6.38,1.578,.005,.175,C.foil)
 }
 t.dial(0,1.657,.042,.641,C.cream,.566,13)
 return t
}
function thread(){
 const t=new Table()
 const r=10.718
 const side=[C.lemon,C.cream,C.gold,C.orange]
 for(let j=0;j<36;j++){
   const a=tau*j/36,b=tau*(j+1)/36
   if(j%3===0){
     t.tick(r*sin(a),r*cos(a),0,j%6===0?.793:.348,j%6?C.gold:C.white,a)
     continue
   }
   const p=(u,k)=>[k*sin(u),k*cos(u),0]
   const width=.107
   const i=a-.014,f=b-.038
   t.facet(p(i,r-width),p(i,r+width),p(f,r+width),side[j%4],p(f,r-width))
 }
 return t
}
function tail(s){
 const t=new Table()
 const point=(w,j)=>[s*(.172*j+sin(.655*j)*.369+w),-.378*j,-.627*j]
 for(let j=0;j<12;j++){
    const w=.362
    t.facet(point(-w,j),point(w,j),point(w,j+1),[C.indigo,C.orange,C.cream,C.gold][Math.floor(j/2)%4],point(-w,j+1))
 }
 return t
}
function skyModel(data,name,material){
 const m=data.model(name,true)
 m.material=material
 return m
}

export function peels(root){
 const mat=paint(true).clone()
 mat.fog=false
 const air=group('Half-time oranges',root)
 const book=group('One orange slice',air)
 const skin=skyModel(wedge(),'Blood orange',mat)
 const circle=skyModel(thread(),'Thread and pins',mat)
 const tails=signs.map(s=>{
   const tassel=skyModel(tail(s),'Orange peel',mat)
   tassel.position.set(s*6.427,1.714,0)
   skin.add(tassel)
   return tassel
 })
 book.add(skin,circle)
 // A second copy goes from the last kite to the tomato's lunch tin,
 // while the next one is already up ahead. Never more than two active.
 const segment=new T.Mesh(skin.geometry,mat)
 air.add(segment)
 const to=vec(),delta=vec(),m=vec()
 let lastRun=null,caught=null,edge=1
 function show(f,q,frame){
   const s=f.state
   const on=s&&!f.returning
   air.visible=!!on
   if(!on)return
   const t=s.age,gate=s.queue[0]
   if(s!==lastRun){lastRun=s;caught=null}
   if(s.score&&(!caught||s.score!==caught.order+1)){
     caught=s.pieces.find(p=>p.order===s.score-1)
     aim(to,caught.at,caught.r,caught.y)
     delta.set(to.x-q.x,to.y-q.y,to.z-q.z)
     edge=caught.side<0?-1:1
   }
   const age=caught?t-caught.collected:33
   segment.visible=age<.573
   if(segment.visible){
      const u=clamp(age/.573)
      const swirl=sin(PI*u)
      const h=smooth(0,.61,u)
      const k=smooth(.317,1,u)
      const x=swirl*(3.58+sin(3.4*u)*.625)*edge
      m.set(x,.142+swirl*1.629,mix(-2.317,1.737,k)).applyEuler(frame)
      segment.position.copy(delta).lerp(m,h)
      segment.position.x+=q.x;segment.position.y+=q.y;segment.position.z+=q.z
      segment.rotation.set(.12*swirl,zero+caught.at,edge*tau*u,'YXZ')
      segment.scale.setScalar((1-k*.84)*mix(1,.107,smooth(0,.448,u)))
   }
   book.visible=!!gate&&!f.roaming&&f.elapsed>1.97
   if(!book.visible)return
   const d=(gate.at-s.a)*R
   aim(book.position,gate.at,gate.r,gate.y)
   book.rotation.set(Math.atan(breeze(gate.at+zero))*.7,gate.at+zero,.173*sin(t+gate.index),'YXZ')
   const l=smooth(1.97,3.09,f.elapsed)
   const scale=l*smooth(333,270,d)
   book.scale.setScalar(scale)
   skin.rotation.x=.046*sin(2.113*t+gate.index)
   skin.rotation.y=.1*cos(1.825*t)-.431*smooth(15,238,d)
   skin.rotation.z=.218*sin(1.162*t+gate.index)
   for(let j=0;j<2;j++)tails[j].rotation.z=.249*sin(t*7.63+signs[j])
   circle.rotation.z=t*.226
   circle.scale.setScalar(1+.034*sin(t*2.68))
 }
 return {show}
}
