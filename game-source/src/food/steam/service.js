import * as T from '../../vendor/three.module.js'
import {smooth,mix,clamp} from '../../shore.js'
import {print} from './wall.js'
import {size,liquid} from './crema.js'
import {china,pitcher,pen} from './china.js'
import {sketch} from './cocoa.js'
const {PI,sin,exp,abs,max,floor}=Math
export const cupX=-.054,cupZ=.064,radius=.543,surface=.209

function syrup(ctx,b,t,stroke){
 const h=192
 ctx.clearRect(0,0,h*2,h*2)
 if(!b.ink)return
 ctx.save();ctx.translate(h,h);ctx.scale(h,h)
 if(stroke<1){
   ctx.beginPath();ctx.rect(-1,-1,2*stroke,2);ctx.clip()
 }
 const blink=max(1-smooth(0,.113,abs(((t-b.decorated+2.22)%3.24)-3.07)),1-smooth(.031,.195,abs(t-b.tap-.238)))
 const look=sin(t*2.71)*.54
 sketch(ctx,b.shape,b.faces,blink,look,t,b.scarf)
 ctx.restore()
}
function crystal(kit,d,drink){
 const sugar=kit.make(m=>{
   for(let i=0;i<2;i++)m.at(0,0,0,[0,PI*i/2,0],()=>{
     m.rod([0,0,-.062],[0,0,.001],.001,0xf79a1e,6,.031)
     m.rod([0,0,.062],[0,0,-.001],.001,0xffbe2e,6,.031)
   })
   m.oval(0,.017,0,.023,.017,.021,0xfff19f,8)
 })
 drink.add(sugar)
 const x=d.x*radius+cupX,z=d.z*radius+cupZ
 sugar.position.set(x,surface+.012,z)
 return t=>{
   const done=d.at>=0,q=done?clamp((t-d.at)/.43):0
   sugar.visible=q<1
   if(!sugar.visible)return
   sugar.rotation.y=(done?3.8*q:.094*sin(3*t)+t*.77)+x
   sugar.scale.setScalar(done?(1-q)*(1+sin(q*PI)*1.63):.868+.135*sin(4*t+z*9))
   sugar.position.set(cupX+d.x*radius,surface+.015+.195*q,cupZ+d.z*radius)
 }
}
export function service(kit,b){
 const drink=new T.Group()
 kit.top.add(drink)
 const teaspoon=china(kit,b,cupX,cupZ,drink)
 const cocoa=b.cocoa={weight:0},receive=b.receive={weight:0}
 const up=new T.Vector3(0,1,0),reach=new T.Vector3()
 let snapshot=null,lift=0
 const coffee=kit.face(size,size,true),icing=kit.face(384,384,true),show=liquid(coffee.ctx)
 for(const [i,face] of [coffee,icing].entries()){
   drink.add(face.item)
   face.item.position.set(cupX,surface+i*.004,cupZ)
   face.item.scale.setScalar(radius)
 }
 const mat=icing.item.material
 mat.transparent=true;mat.alphaTest=.06
 for(const panel of [coffee,icing]){
   panel.tex.generateMipmaps=false
   panel.tex.minFilter=T.LinearFilter
   panel.tex.anisotropy=1
 }
 const pitcherBody=pitcher(kit),stylus=pen(kit)
 const vapour=kit.make(m=>{
   for(const side of [-1,1]){
     const points=[]
     for(let i=0;i<=12;i++){
       points.push([side*(.279+.039*sin(i*.55)+i*.006),i*.024,-.341-i*.014,.003+.009*sin(i*.24)])
     }
     m.pipe(points,.008,0xffffff,5)
   }
 },drink)
 vapour.material=kit.keep(new T.MeshBasicMaterial({color:0xffefd2,transparent:true,depthWrite:false}))
 const wave=kit.mesh(kit.keep(new T.RingGeometry(.956,1,48)),kit.keep(new T.MeshBasicMaterial({
   transparent:true,color:0xffda72,depthWrite:false
 })),drink)
 wave.rotation.x=-PI/2;wave.position.set(cupX,surface+.008,cupZ)
 const truffles=b.truffles.map(d=>crystal(kit,d,drink))
 const tip=kit.make(m=>{
   m.section(0,.001,0,0x7c3823,[[0,.058],[.002,.059],[.002,.041]],20)
   m.section(0,.001,0,0xfff7d3,[[.003,.055],[.004,.053],[.006,.044],[.003,.042]],20)
   m.oval(0,.011,0,.011,.009,.011,0xffebb8,8)
 })
 const ribbon=kit.make(m=>m.rod([0,0,0],[.039,.095,-.016],.014,0xfff5dd,9,.013,true))
 const skip=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 let rev=-1,icingFrame=-1,pitch=0,lastHeld=-12
 function update(dt,t){
   if(b.done)b.age=t
   const p=b.tip,x=cupX+p.x*radius,z=cupZ+p.z*radius
   const since=t-b.decorated,stroke=b.ink?smooth(.405,.838,since):0
   const serving=t-b.served
   const ding=t-b.tap,travel=smooth(0,.125,ding)*smooth(.34,.149,ding)
   teaspoon.position.set(.099*travel,.159*travel,.009*travel)
   const ripple=clamp((ding-.124)/.42)
   wave.visible=ripple>.01&&ripple<1&&!b.done
   wave.scale.setScalar(.054+.457*ripple)
   wave.material.opacity=(1-ripple)*.665
   const heat=skip?.4:sin(3.25*t)
   vapour.material.opacity=.264+.129*b.cold+.054*heat
   vapour.position.set(cupX+heat*.023,surface+.054,cupZ)
   vapour.scale.y=1+heat*.113+.131*b.cold
   vapour.rotation.y=heat*.093
   const target=b.done?smooth(.285,1.01,serving):0
   lift=b.done?max(lift,target):mix(lift,(b.handle?.progress||0)*.61,1-exp(-dt*22))
   const cheers=b.done?smooth(.934,1.61,serving):0
   drink.position.set(-lift*.184,.279*lift+.216*cheers,-.712*lift)
   drink.rotation.x=cheers*.221
   if(b.print&&!snapshot){
     const note=kit.face(312,368)
     print(note.ctx,b.print);note.tex.needsUpdate=true
     snapshot=note.item
   }
   if(snapshot){
     const q=smooth(.62,1.11,serving)
     snapshot.visible=q>.004
     snapshot.position.set(cupX,.053+sin(q*PI)*.074,cupZ+.096)
     snapshot.scale.setScalar(q*.345);snapshot.rotation.y=mix(-.41,.13,q)
   }
   receive.weight=smooth(.57,.934,lift)
   receive.x=.761+drink.position.x;receive.z=.126+drink.position.z;receive.y=.147+drink.position.y
   if(b.cup.rev!==rev){
     rev=b.cup.rev
     show(b.cup);coffee.tex.needsUpdate=true
   }
   for(const sugar of truffles)sugar(b.done?t+4:t)
   if(b.down)lastHeld=t
   const swaying=skip?0:sin(t*4.7)
   const hover=b.done||b.handle?0:b.down?1:1-smooth(.043,.256,t-max(lastHeld,b.stir))
   pitch=mix(pitch,hover,1-exp(-dt*25))
   const pouring=b.down
   const q=b.down?1:pitch
   const tilt=(pouring?1:0)*.94
   pitcherBody.position.set(mix(.65,x+.039,q),mix(.118,surface+.084,q),mix(.503,z-.015,q))
   pitcherBody.rotation.set(-.221*tilt,.23+q*(.089+.039*swaying),tilt+.13*q)
   pitcherBody.scale.setScalar(.672)
   ribbon.position.set(x,surface,z)
   ribbon.visible=pouring
   tip.visible=!b.done&&!b.handle&&!pouring&&(b.cup.rev===0||t-b.stir<.182)
   tip.position.set(x,surface+.013,z)
   // A long cocoa pen comes in from the far side. Its nib and the
   // partner's wrist share one moving line through the room.
   cocoa.weight=b.ink&&!b.handle?smooth(.24,.413,since)*smooth(1.06,.835,since):0
   cocoa.x=mix(-.56,-.186,stroke);cocoa.y=.533+.026*sin(stroke*PI)
   cocoa.z=mix(-.522,-.458,stroke)
   stylus.visible=cocoa.weight>.06
   if(stylus.visible){
     const a=cocoa.weight
     stylus.position.set(mix(cocoa.x,cupX+radius*1.891*(stroke-.5),a),
       mix(cocoa.y,surface+.011+drink.position.y,a),mix(cocoa.z,cupZ+.073*sin(stroke*18.85)+drink.position.z,a))
     reach.set(cocoa.x,cocoa.y,cocoa.z).sub(stylus.position)
     stylus.scale.set(a,reach.length(),a)
     stylus.quaternion.setFromUnitVectors(up,reach.normalize())
   }
   icing.item.visible=b.ink
   if(!b.ink)icingFrame=-1
   else if(icingFrame!==floor(t*15)){
     icingFrame=floor(t*15)
     syrup(icing.ctx,b,t,stroke);icing.tex.needsUpdate=true
   }
 }
 return {update}
}
