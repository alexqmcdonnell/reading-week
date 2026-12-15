import * as T from '../../vendor/three.module.js'
import {clamp,smooth} from '../../shore.js'
import {counter} from './counter.js'
import {bake,pan,tray,deskBell} from './wares.js'
const {sin,cos,PI}=Math
const brass=0xe4a247,cream=0xfff1c9,ink=0x183335,dark=0x632518
function shade(kit){
 const {ctx:c,item,tex}=kit.face(96,96)
 const v=c.createRadialGradient(48,48,3,48,48,48)
 v.addColorStop(0,'#0f0914be');v.addColorStop(.54,'#200b0c67');v.addColorStop(1,'#180d0400')
 c.fillStyle=v;c.fillRect(0,0,96,96);tex.needsUpdate=true
 item.material.transparent=true;item.material.depthWrite=false
 item.visible=false
 return (x,z,size)=>{
   const o=kit.mesh(item.geometry,item.material)
   o.position.set(x+.018,.006,z+.018)
   o.scale.setScalar(size)
   return o
 }
}
function tally(kit,game){
 const x=.601,z=.46
 kit.make(m=>{
   m.block(x,.021,z,.54,.037,.19,dark,.011,16)
   m.block(x,.04,z,.525,.022,.181,brass,.007,16)
   m.block(x,.053,z,.497,.008,.154,ink,.003,16)
   for(let i=-1;i<=1;i++){
     m.oval(x+.152*i,.054,z,.066,.018,.066,cream,16,6)
     m.oval(x+.152*i,.06,z,.056,.019,.056,0x41443e,15,6)
   }
 })
 const pips=[-1,0,1].map(sign=>{
   const obj=kit.make(m=>{
     m.oval(0,0,0,.057,.027,.057,0xef4625,17,6)
     m.oval(-.016,.024,-.021,.023,.007,.014,cream)
   })
   const pin=kit.make(m=>{
     m.oval(0,.01,0,.058,.025,.058,0xf8ae27,16,6)
     m.oval(0,.03,0,.034,.012,.034,cream,12,5)
     m.oval(0,.044,0,.018,.006,.018,ink,12,4)
   })
   for(const b of [obj,pin])b.position.set(x+sign*.152,.073,z)
   return {obj,pin}
 })
 // A brass bell pinned under the counter stays here across visits.
 const badge=kit.make(m=>{
   for(const s of [-1,1])m.at(.035*s,-.004,.018,[0,s*.41,0],()=>m.block(0,0,0,.062,.011,.116,0xa52619,.004))
   m.oval(0,0,0,.078,.015,.078,brass,18)
   m.oval(0,.009,0,.063,.013,.063,ink,18)
   m.oval(0,.018,0,.037,.012,.044,brass,14)
   m.block(0,.028,.024,.093,.017,.017,cream,.007)
   m.oval(0,.026,.039,.014,.007,.014,brass)
 })
 badge.position.set(x,.022,z+.147)
 return ()=>{
   badge.visible=game.stamp
   for(let i=0;i<3;i++){
     const {obj,pin}=pips[i],v=game.served[i]
     pin.visible=!!v?.bank
     obj.visible=!!v&&!pin.visible
     if(!v)continue
     const q=v.bank?pin:obj
     q.position.y=.071+(game.score===i+1?(v.perfect?.061:.035)*sin(PI*clamp(game.impact/.206)):0)
   }
 }
}
export function service(kit,game){
 const {food,plate,home,held,bell,recipe:k}=game
 counter(kit,game)
 const shadow=shade(kit)
 const plateShade=shadow(0,0,.325),paddleShade=shadow(0,0,.236),crumbShade=shadow(0,0,.151)
 const bellShade=shadow(bell.x,bell.z,.219)
 const peel=kit.make(m=>pan(m,k))
 const china=kit.make(m=>tray(m,k))
 const bellTop=kit.make(deskBell)
 const register=tally(kit,game)
 const bites=Array.from({length:game.goal},(_,i)=>kit.make(m=>bake(k,i,m)))
 const guide=kit.geo(m=>{
   m.oval(0,-.005,.002,.024,.009,.024,ink,8,4)
   m.oval(0,.005,0,.021,.01,.021,0xffeb91,9,5)
 })
 const dots=Array.from({length:9},()=>kit.mesh(guide))
 const ring=kit.keep(new T.RingGeometry(.953,1,32).rotateX(-PI/2))
 const wave=kit.mesh(ring,kit.keep(new T.MeshBasicMaterial({color:0xffed9a,transparent:true})))
 const crumb=kit.geo(m=>m.oval(0,0,0,.011,.017,.006,0xffdc68,6,4))
 const sparks=Array.from({length:13},()=>kit.mesh(crumb))
 const origin={},p={}
 let last=-10,clock=0,taken=0
 return {update(dt,age){
   const shot=game.phase,u=game.time-bell.since
   if(shot!=='done')clock=game.time
   else clock+=dt
   const hold=held.power,pop=sin(PI*clamp(game.release/.22))
   const rock=sin(age*3.57)*.004
   const x=home.x-game.aim.x*.125*hold,z=home.z+.079*hold
   peel.position.set(x,.046+rock*(1-hold)-hold*.021+pop*.085,z-pop*.041)
   peel.rotation.set(.31*pop-.058*hold,-game.aim.x*(.129+.269*hold),-.07*hold*game.aim.x)
   paddleShade.position.set(x+.007,.008,z+.027)
   china.position.set(plate.x,plate.y-.097,plate.z)
   plateShade.position.set(plate.x+.011,.007,plate.z+.03)
   const active=shot==='catch'?game.score-1:game.score
   for(let i=0;i<bites.length;i++){
     const item=bites[i]
     item.visible=i<=active
     if(!item.visible)continue
     if(i===active){
       item.position.set(food.x,food.y+(shot==='ready'?rock*(1-hold):0),food.z)
       item.rotation.set(food.spin,food.yaw,food.tilt)
     }else{
       const p=game.served[i]
       item.position.set(plate.x+p.x,plate.y+p.y,plate.z+p.z)
       item.rotation.set(0,i*.276,0)
     }
   }
   crumbShade.visible=shot!=='done'
   crumbShade.position.set(food.x+.007,.01,food.z+.016)
   crumbShade.scale.setScalar(.147+food.y*.117)
   register()
   for(let j=0;j<dots.length;j++){
     const dot=dots[j]
     dot.visible=shot==='ready'
     if(!dot.visible)continue
     game.trace((j+2)*.081,p)
     dot.position.set(p.x,p.y,p.z)
     dot.scale.setScalar((1.13-.092*j)*(1+.12*cos(age*9-j)))
   }
   const d=clamp(u/.437),selected=shot==='ready'&&game.overBell
   const bounce=sin(PI*d)
   bellShade.position.set(bell.x+.013,.007,bell.z+.016)
   bellTop.position.set(bell.x,bounce*.027,bell.z)
   bellTop.rotation.z=sin(26*d)*bounce*.214+(selected?.061*sin(16*age):0)
   wave.visible=d<1||selected
   wave.position.set(d<1?bell.from:bell.x,.081,d<1?bell.z0:bell.z)
   wave.scale.setScalar(d<1?.119+d*.23:.175+.013*sin(13*age))
   wave.material.opacity=d<1?1-d:.93
   if(game.score>taken){
     taken=game.score
     last=game.time-game.impact
     origin.x=plate.x;origin.z=plate.z
   }
   const f=clamp((clock-last)/.552)
   for(let j=0;j<sparks.length;j++){
     const s=sparks[j]
     s.visible=f<1
     if(!s.visible)continue
     const t=j*2.41,r=.086+f*(.253+.017*(j%7))
     s.position.set(origin.x+r*cos(t),.103+sin(PI*f)*(.144+.017*(j%5)),origin.z+r*sin(t))
     s.rotation.set(8*f,t,2*t+7*f)
     s.scale.setScalar(1.31*(1-smooth(.68,1,f)))
   }
 }}
}
