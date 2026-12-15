// Roast the actual surface on the fork. One heat value per meridian.
// Only the part facing the coals takes colour. Roll to see the other side.
import * as T from '../vendor/three.module.js'
import {group,cos,sin,tau,smooth,clip,max,min} from '../fieldwork/art.js'
import {model,wood,paper,brass,copper,cedar} from './rings.js'

const stock=0xffe9c9,count=18,arc=tau/count
const colours=[0xfff7ec,0xfff0cd,0xffd076,0xe49a42,0xaa501b,0x612717,0x2b1511].map(c=>new T.Color(c))
const thresholds=[.02,.185,.413,.728,.936,1.145,1.36]
const big=1.038
export function fork(parent,mat,visitor=false){
 const set=group(parent)
 set.name='Camp fork'
 const stick=model(set,m=>{
   m.rod([0,0,.085],[0,0,-.136],.026,cedar,9,.021,true)
   m.rod([0,0,-.122],[0,0,-.162],.022,brass,7,.019,true)
   for(let i=0;i<3;i++)m.rod([0,0,.064-i*.016],[0,0,.06-i*.016],.027,i===1?paper:brass,7)
   m.rod([0,0,-.148],[0,0,-.527],.011,0x8d8f90)
   // A bent enamel loop turns with the fork, so you can read its roll
   // before any of the sugar has started to change colour.
   m.rod([0,0,-.194],[.034,0,-.211],.0041,brass,5)
   m.at(.046,0,-.213,[0,0,Math.PI*.5],()=>m.ring(0,0,0,.016,.005,0xc8321d,8,4))
   m.rod([0,0,-.517],[0,0,-.878],.0089,0xb8c4cc)
   for(const f of [-1,1])m.pipe([[0,0,-.861],[f*.026,0,-.891],[f*.026,0,-1.121,.004]],.0066,0xb8c4cc,5)
 },mat)
 const puff=group(parent)
 puff.name='Camp sugar'
 const food=model(puff,m=>{
   m.section(0,0,0,stock,[[-.096,0],[-.102,.039],[-.104,.067],[-.096,.079],[-.081,.084],
     [-.035,.085],[.021,.083],[.081,.085],[.096,.079],[.101,.064],[.098,.036],[.093,0]],count,2.31)
 },mat)
 const dye=new T.Color(),surface=food.geometry.attributes.color
 // The powdered ends are sheltered by the skewers. They stay a shade
 // paler than the blistered walls, so you can tell a toast from a char.
 const pale=[.23,.387,.678,.957,1.054,1.017,.955,1.072,.931,.694,.38,.303]
 const rows=surface.count/count
 const heat=new Float32Array(count)
 const v=new T.Vector3(),down=new T.Vector3(0,0,-1),spin=new T.Quaternion()
 let age=0,average=0,high=0,low=0
 function clear(){
   heat.fill(0);age=average=high=low=0
   paint(0)
 }
 function paint(t){
   const swell=smooth(average*1.55)
   for(let i=0;i<rows;i++){
     for(let j=0;j<count;j++){
       const u=i*count+j
       const sprinkle=.067*sin(13.11*u)+.063*cos(9.28*j)
       const k=(i&&i<rows-1?heat[j]:average)*(pale[i]+sprinkle)
       let a=0
       while(a<colours.length-2&&thresholds[a+1]<k)a++
       dye.copy(colours[a]).lerp(colours[a+1],clip((k-thresholds[a])/(thresholds[a+1]-thresholds[a])))
       dye.multiplyScalar(.935+.046*sin(u*21))
       surface.setXYZ(u,dye.r,dye.g,dye.b)
     }
   }
   surface.needsUpdate=true
   const s=1+.156*swell+.022*swell*sin(5.83*t)
   food.scale.set(s,1-.034*swell,s)
 }
 function turn(dt,twist,intensity,time){
   if(intensity<=.003)return
   low=99;high=average=0
   age+=dt*intensity
   for(let i=0;i<count;i++){
     const n=sin(i*arc+twist)
     const see=max(0,(.387-n)/1.387)
     const dose=.074+.592*(see*see)
     const h=heat[i]=min(1.62,heat[i]+dose*intensity*dt)
     average+=h/count
     high=max(high,h);low=min(low,h)
   }
   paint(time)
 }
 function aim(hand,at,twist,shorten=0){
   set.position.copy(hand)
   v.subVectors(at,hand)
   const len=v.length()
   if(len>.01)set.quaternion.setFromUnitVectors(down,v.normalize())
   set.quaternion.multiply(spin.setFromAxisAngle(down,-twist))
   stick.scale.z=min(1.233,len/big)*(1-.86*shorten)
   if(!shorten){
     puff.position.copy(at)
     puff.quaternion.copy(set.quaternion)
   }
   // The sugar cylinder's axis is +Y. The tines extend towards -Z.
   food.rotation.x=-Math.PI*.5
 }
 function hide(){puff.visible=set.visible=false}
 function show(){
   puff.visible=set.visible=true
   puff.scale.setScalar(visitor?1:.837)
 }
 return {turn,paint,aim,show,hide,set,food,puff,clear,heat,
   get age(){return age},get peak(){return high},get floor(){return low},get mean(){return average},
   get gold(){return low>.395&&average>.581&&high<1.022},
   get ready(){return age>.634||high>.65}}
}

export function wafers(parent,mat,site){
 const guest=group(parent)
 guest.name='Camp wafer'
 const mints=site.key==='winter'
 function cake(which){
   return model(guest,m=>{
     m.block(0,0,0,.242,.029,.227,which?wood:copper,.013,10)
     const top=which?.015:-.015
     for(let i=0;i<6;i++){
       const x=(i%3-1)*.061,z=(i<3?1:-1)*.044
       m.rod([x,top*.92,z],[x,top*1.26,z],.006,cedar,5,.005,true)
     }
     if(which){
       m.block(0,-.021,0,.221,.028,.205,0x452327,.009,9)
       return
     }
     m.block(0,.021,0,.226,.03,.203,0x592b22,.012,9)
     m.oval(0,.041,0,.112,.036,.105,site.sweet,12,4)
     for(let i=0;i<7;i++){
       const x=.083*sin(i*2.399),z=.079*cos(i*2.399)
       m.oval(x,.052,z,.025,.022,.023,mints&&i%2?0xdf342e:site.berry,6,3)
     }
   },mat)
 }
 const top=cake(true),base=cake(false)
 function close(distance,amount){
   const r=.086+.091*distance
   top.position.y=r+.004;base.position.y=-r-.016
   top.rotation.z=distance*.146;top.rotation.y=.139
   base.rotation.z=-distance*.067
   guest.scale.setScalar(amount)
   guest.visible=amount>.006
 }
 guest.visible=false
 return {guest,close}
}
