// On Pencil Hill the club keeps a bike facing the start line.
// The loose map pin, the invitation, the spare bike and the camera all
// refer to the same patch of ground just above the timber.
export const angle=Math.atan2(.815,-.579)
const f=Math.sin(angle),c=Math.cos(angle)
export function onHill(x=0,z=0){
 return {x:54+f*(z-17)+c*x,z:135-c*(z-17)+f*x,yaw:angle}
}
export const approach=onHill()
export const trainer={...onHill(-1.65),id:'loose-leaf'}


// Deliberately choosing to line up puts the bike on the stripe. No rails
// once on the ground. Pedal, freewheel, bunny hop or turn away.
export function startingLine(g){
 const p=g.player,w=g.world,V=g.view
 let a=null,cool=0
 const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t))
 function start(){
   if(g.activity||!p.grounded)return
   if(p.mode==='foot'&&!g.bikes.borrowAt(approach))return
   if(p.mode!=='bike')return
   Object.assign(p,{speed:0,vx:0,vz:0,vy:0,turn:0,lean:0,steer:0,roll:0})
   const q={id:'lineup',freeze:true,exclusive:true,noJump:true,noLook:true,noMove:true,
     x:p.x,z:p.z,yaw:p.yaw,view:V.yaw,pitch:V.pitch,duration:.53+.122*Math.abs(wrap(V.yaw-angle)),
     stop(){
       if(a!==q)return
       cool=g.time+2.4
       p.goalYaw=p.yaw
       a=null
       resetMotion(g)
     }}
   if(!g.begin(q))return
   V.close=false
   a=q
   g.sound('gear')
 }
 function before(){
    if(!a)return
    const f=Math.min(1,(g.time-a.since)/a.duration)
    const h=f*f*(3-2*f)
    p.x=a.x+(approach.x-a.x)*h
    p.z=a.z+(approach.z-a.z)*h
    p.y=w.height(p.x,p.z)
    p.yaw=p.goalYaw=a.yaw+wrap(angle-a.yaw)*h
    V.yaw=a.view+wrap(angle-a.view)*h
    V.pitch=a.pitch+(-.11-a.pitch)*h
    if(f===1){
      p.yaw=p.goalYaw=V.yaw=angle
      g.finish()
      g.sound('bell',p.x,p.z,.77)
    }
 }
 function offer(){
   if(a||g.time<cool||g.activity||!p.grounded||p.airborneRoof||p.mode==='bike'&&p.speed>4.3)return
   const dx=p.x-approach.x,dz=p.z-approach.z
   if(Math.abs(dx)>5||Math.abs(dz)>5)return
   g.offer({x:approach.x,z:approach.z,id:'swoop',label:p.mode==='bike'?'Line up':'Ride The Swoop',
     r:4.1,icon:p.mode==='bike'?'jump':'bike',priority:23,run:start})
 }
 return {before,offer}
}
import {resetMotion} from './motion.js'

