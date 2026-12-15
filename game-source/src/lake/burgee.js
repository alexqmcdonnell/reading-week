// A canoe sail pieced from retired residence pennants. The rolled spar
// opens on the starboard side so that the helmsman can see the next point.
import * as T from '../vendor/three.module.js'
import {V,Yard,painted,PI,TAU,colours as C,clamp,mix,smooth,cos,sin,hypot,rng} from './kit.js'
import {trained} from '../honours.js'
import {films,seal,inkLines,impressions} from '../press/blocks.js'
import {loon} from '../insignia.js'
import {cycleTilt} from '../cycles.js'
import {islands,flag} from './silks.js'

function register(g){
  return g.wren?.current?.n&&trained(g,'art')?g.wren.current:null
}
function stitched(g,edition){
 const map=painted(640,832,(c,W,H)=>{
   const random=rng('School colours')
   const f=edition?films[edition.film]:null
   const cream=f?.light||'#fff1cb',gold=f?.silk||'#ffaf32',red=f?.line||'#a12525',pine=f?.edge||'#123e42'
   function patch(ink,...p){
      c.fillStyle=ink;c.beginPath()
      for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
      c.closePath();c.fill()
   }
   function stitch(x,z,u,v,col=cream){
      c.lineWidth=1.45;c.strokeStyle=col;c.setLineDash([5,3])
      c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke();c.setLineDash([])
   }
   c.fillStyle=cream;c.fillRect(0,0,W,H)
   patch(gold,0,0,640,0,640,250,0,188)
   patch(red,0,0,640,0,640,151,0,96)
   patch(pine,0,624,640,594,640,H,0,H)
   patch(red,0,688,640,654,640,H,0,H)
   patch(cream,0,705,640,671,640,711,0,742)
   patch(gold,0,766,640,724,640,H,0,H)
   patch(red,130,0,180,0,639,684,639,730)
   patch(pine,0,0,52,0,40,H,0,H)
   for(const x of [13,41])stitch(x,8,x-6,H)
   for(let i=0;i<8;i++){
      const y0=i*87+73,y1=y0+(i-4)*16
      c.lineWidth=4;c.strokeStyle='rgba(40,15,26,.13)'
      c.beginPath();c.moveTo(8,y0);c.lineTo(W,y1);c.stroke()
      stitch(8,y0+4,W,y1+4,i<2||i>6?cream:'#c9ad80')
   }
   c.save()
   c.translate(229,446);c.rotate(-.106)
   // A cut-out sun and loon, laid on with appliqué.
   c.beginPath();c.arc(0,-9,127,0,TAU);c.strokeStyle=pine;c.lineWidth=9;c.stroke()
   c.fillStyle=cream;c.fill()
   c.beginPath();c.arc(0,-9,112,0,TAU);c.strokeStyle=red;c.lineWidth=4;c.stroke()
   if(edition){
     // Wren holds a courtesy copy for the boat shed. Use a circular
     // register below the spar so that a crease won't break the outline.
     c.save()
     c.translate(0,-9)
     c.beginPath();c.arc(0,0,111,0,TAU);c.clip()
     c.drawImage(g.wren.chart(),-133,-133,266,266)
     c.save();c.scale(.18,.18)
     inkLines(c,edition,.182)
     impressions(c,g,edition,.182)
     c.restore();c.restore()
     c.save();c.translate(190,94);c.rotate(.14)
     seal(c,g,edition.mark,0,0,116,f)
     c.restore()
   }else{
   loon(c,7,-6,2.39)
   c.textAlign='center';c.font='bold 24px Graduate, serif';c.fillStyle=pine
   c.fillText('1973',0,71)
   }
   c.restore()
   c.save();c.translate(299,655);c.rotate(-.052)
   c.fillStyle=cream;c.font='bold 38px Graduate, sans-serif';c.textAlign='center'
   c.fillText(edition?'WREN   № '+edition.n:'BELLWETHER',0,2,398)
   c.restore()
   for(let i=0;i<14440;i++){
     c.fillStyle=i%2?'#fadd9124':'#462a1218'
     c.fillRect(W*random(),H*random(),random()*3+.42,random()*1.6+.44)
   }
 })
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0x331602})
}

const width=y=>.186+1.932*(1-y)**.798
const height=(u,v)=>.224+2.42*v+.194*u*(1-v)
function cloth(g){
 const U=12,V=19,geo=new T.BufferGeometry(),idx=[],uv=[],m=(U+1)*(V+1)
 const positions=new T.BufferAttribute(new Float32Array(m*3),3).setUsage(T.DynamicDrawUsage)
 const normals=new T.BufferAttribute(new Float32Array(m*3),3).setUsage(T.DynamicDrawUsage)
 const phase=new Float32Array(m),bend=new Float32Array(m),cut=new Float32Array(m)
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
   const u=i/U,v=j/V,num=j*(U+1)+i
   if(j&&i)idx.push(num-U-2,num-U-1,num,num-U-2,num,num-1)
   uv.push((.097+u*width(v))/2.315,(height(u,v)-.12)/2.653)
   positions.setXYZ(num,.017+u*width(v),height(u,v),0)
   phase[num]=v*12.865+u*4.15
   bend[num]=sin(PI*u)*sin(PI*v)
   cut[num]=u*u*sin(PI*v)
 }
 const sheet=positions.array,ink=normals.array,flat=sheet.slice()
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('position',positions)
 geo.setAttribute('normal',normals)
 geo.setIndex(idx)
 let copy=register(g)
 const flag=new T.Mesh(geo,stitched(g,copy))
 flag.name='Hand-me-down pennants'
 flag.castShadow=flag.receiveShadow=true;flag.frustumCulled=false
 function update(p,t){
    const print=register(g)
    if(copy!==print){
      const old=flag.material
      flag.material=stitched(g,copy=print)
      old.map?.dispose()
      old.dispose()
    }
    const tight=p.sheet||0,open=smooth(.26,.94,p.sail)
    const flutter=.037+.098*(1-tight)
    for(let n=0;n<m;n++){
       const wave=sin(phase[n]-t*7.13)*cut[n],k=n*3
       sheet[k+1]=flat[k+1]+.036*wave
       sheet[k+2]=(-.032-bend[n]*(.059+.38*tight)+flutter*wave)*open
    }
    // One pair of centred tangents per point instead of accumulating
    // all six adjacent faces. No short-lived normals in the render loop.
    const row=3*(U+1)
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
       const k=j*row+i*3,l=i?k-3:k,r=i<U?k+3:k,b=j?k-row:k,h=j<V?k+row:k
       const x=sheet[r]-sheet[l],y=sheet[r+1]-sheet[l+1],z=sheet[r+2]-sheet[l+2]
       const X=sheet[h]-sheet[b],Y=sheet[h+1]-sheet[b+1],Z=sheet[h+2]-sheet[b+2]
       const u=y*Z-z*Y,v=z*X-x*Z,w=x*Y-y*X
       const length=1/Math.sqrt(u*u+v*v+w*w+1e-20)
       ink[k]=u*length;ink[k+1]=v*length;ink[k+2]=w*length
    }
    positions.needsUpdate=true
    normals.needsUpdate=true
 }
 return {flag,update}
}
function timber(){
 const a=new Yard()
 a.post(0,0,0,.039,2.818,C.light,10,.024)
 a.post(0,0,0,.067,.203,C.oak)
 a.post(0,.181,0,.06,.052,C.gold)
 a.post(0,2.714,0,.044,.062,C.gold)
 a.stud(0,2.838,0,.046,C.honey)
 for(let i=0;i<7;i++){
    const y=.271+i*.385
    a.collar(0,y,0,.047,.012,i%2?C.rope:C.gold,10)
 }
 return a.mesh('Hinged spruce mast')
}
function spars(){
 const a=new Yard()
 const end=[2.152,.39,0]
 a.rail([0,.193,0],end,.029,C.light,9,.021)
 a.rail([0,2.658,0],[.227,2.657,0],.022,C.oak)
 for(let i=0;i<6;i++){
    const x=1.956+i*.033
    a.rail([x,.371+i*.003,0],[x+.025,.374+i*.003,0],.027,C.rope,8)
 }
 a.stud(...end,.047,C.gold)
 a.stud(.218,2.654,0,.034,C.gold)
 const line=[]
 for(let i=0;i<=19;i++){
    const v=i/19
    line.push([.018+width(v),height(1,v),-.036])
 }
 a.pipe(line,.011,C.pine,6)
 return a.mesh('Boom and leech')
}
function halyard(){
 const segments=10
 const geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(3*(segments+1)),3)
 geo.setAttribute('position',pos)
 const thread=new T.Line(geo,new T.LineBasicMaterial({color:C.rope}))
 thread.frustumCulled=false
 thread.name='The mainsheet'
 const grip=V(.256,.593,-.301),edge=V(),tip=V()
 function update(rig,wing,t){
   rig.updateMatrix();wing.updateMatrix()
   tip.set(2.141,.389,0).applyMatrix4(wing.matrix).applyMatrix4(rig.matrix)
   const k=smooth(.5,.994,wing.scale.x)
   for(let i=0;i<=segments;i++){
      const s=i/segments
      edge.lerpVectors(grip,tip,s)
      edge.y-=(.092+.18*(1-k)+.02*cos(8*t))*sin(PI*s)
      pos.setXYZ(i,edge.x,edge.y,edge.z)
   }
   pos.needsUpdate=true
   thread.visible=k>.59
 }
 return {thread,update}
}
function streamer(){
 const geo=new T.PlaneGeometry(.851,.188,10,1),pos=geo.attributes.position
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:C.red,side:T.DoubleSide}))
 m.name='Club pennant'
 m.frustumCulled=false
 function update(t,s){
   const phase=t*(9+5*s)
   for(let i=0;i<11;i++){
      const x=i*.084,offset=.046*sin(phase-i*.67)*x
      for(let j=0;j<2;j++){
         const z=.023+.116*x*sin(.77*i-phase)
         const y=2.35+.317+offset+.053*x+.102*(1-i/10)*(1-2*j)
         pos.setXYZ(i+j*11,x,y,z)
      }
   }
   pos.needsUpdate=true
   geo.computeVertexNormals()
 }
 return {m,update}
}
export function burgee(g){
 const {player:p}=g
 const root=new T.Group(),rig=new T.Group(),wing=new T.Group()
 root.name='Pocket schooner'
 const canvas=cloth(g),line=halyard(),kerchief=streamer()
 const awards=[]
 rig.position.set(.201,.282,-1.491)
 wing.add(canvas.flag,spars())
 rig.add(timber(),wing,kerchief.m)
 root.add(rig,line.thread)
 g.scene.add(root)
 function hide(){root.visible=false}
 function update(){
   const u=p.sail,t=g.time,k=smooth(.142,.841,u)
   root.visible=!g.view.close
   if(!root.visible)return
   cycleTilt(root,p)
   const tension=smooth(.226,1,u)
   const angle=.42+.22*(p.tack||0)+.085*sin(t*.643)+.19*(1-p.sheet)
   rig.rotation.set(.015+.044*sin(t*1.36),angle,-.043-.078*(p.tack||0),'YXZ')
   rig.scale.set(1,.051+.949*k,1)
   wing.scale.x=.021+.979*tension
   wing.scale.z=.045+.955*tension
   const wind=g.wind
   kerchief.m.rotation.y=wind?-Math.atan2(wind.z,wind.x)-angle+p.yaw:p.yaw-angle-.468
   kerchief.update(t,p.sheet)
   let count=0
   for(let i=0;i<islands.length;i++){
      if(!g.profile.stamps?.[islands[i].stamp])continue
      let badge=awards[i]
      if(!badge){
         badge=awards[i]=flag(i)
         rig.add(badge.mesh)
         badge.mesh.scale.setScalar(.483)
      }
      // The three camp signals fly out to port above the bow.
      badge.mesh.rotation.set(0,PI-.86-angle+.23*p.tack,.091,'YXZ')
      badge.mesh.position.y=2.516-.369*count++
      badge.flutter(t,.52+.48*p.sheet)
   }
   line.update(rig,wing,t)
   canvas.update(p,t)
 }
 return {update,hide}
}
