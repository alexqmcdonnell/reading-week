// A lap of town that passes over the quad at 9:30 pm. Preserve each
// beat of the island score at all render rates. Velocities are Hermite
// tangents in metres per second so a landing settles without a cut.
import {Vector3} from '../vendor/three.module.js'
import {clamp,mix,smooth} from '../shore.js'
const {sin,cos,atan2,min,max,PI,hypot,abs}=Math
export const home={x:39.8,y:7.72,z:342.6,yaw:-.81}
export const bell={id:'loonlight',name:'Loonlight · Pier bell',x:36.13,y:1.13,z:316.04,yaw:3.038}
const P=[
 [0,home.x,home.y,home.z],
 [3.2,30.34,20,324],
 [6.55,24,36,277],
 [9.45,-2,42,225],
 [12.68,-4,36,158],
 [15.45,12,43,101],
 [18.24,12,51,52],
 [21.2,-4,49,4],
 [24.46,-54,61,-29],
 [27.65,-136,54,-28],
 [30.81,-216,56,18],
 [34.07,-274,68,117],
 [37.3,-306,66,243],
 [40.78,-297,69,396],
 [44.45,-222,64,516],
 [47.64,-109,52,556],
 [50.97,11,56,522],
 [53.71,53,50,438],
 [56.43,54.2,26,373],
 [58.4,45.51,11.76,348],
 [60,home.x,home.y,home.z]
]
const curve=P.map(([time,x,y,z],i)=>{
 const next=P[i+1]||P[i],prev=P[i-1]||P[i]
 const denom=next[0]-prev[0],s=i===0||i===P.length-1?0:1
 const d=[1,2,3].map(j=>(next[j]-prev[j])*s/denom)
 return {time,r:new Vector3(x,y,z),d:new Vector3(...d)}
})
function spot(t,v){
 let i=1
 while(i<curve.length-1&&curve[i].time<t)i++
 const a=curve[i-1],b=curve[i],length=b.time-a.time
 const u=clamp((t-a.time)/length),s=u*u,q=u*s
 return v.copy(a.r).multiplyScalar(2*q-3*s+1).addScaledVector(a.d,(q-2*s+u)*length)
  .addScaledVector(b.r,-2*q+3*s).addScaledVector(b.d,(q-s)*length)
}
const yaw=(a,b)=>atan2(b.x-a.x,a.z-b.z)
const diff=(a,b)=>atan2(sin(b-a),cos(b-a))
const left=new Vector3(),right=new Vector3()
export const wrap=a=>atan2(sin(a),cos(a))
export function processionPath(dst,t,position){
  const p=spot(t,position)
  spot(t-.43,left);spot(t+.43,right)
  const heading=yaw(left,right),bank=diff(yaw(left,p),yaw(p,right))
  const fly=smooth(.0,3,t)*smooth(60,57,t)
  dst.yaw=home.yaw+diff(home.yaw,heading)*smooth(0,1,t)*smooth(60,58.25,t)
  dst.turn=clamp(bank*3.87,-1,1)*fly
  dst.speed=left.distanceTo(right)/.86
  dst.pitch=clamp(atan2(right.y-left.y,hypot(right.z-left.z,right.x-left.x)),-.34,.32)*fly
  return p
}
export function roofLimit(g,x,z,clearance=true){
 const w=g.world
 let h=max(0,w.height(x,z))
 const r=clearance?20:0
 // Ahead of the craft. Include stone towers, spires and lit studio roofs.
 for(const b of w.buildings){
   const dx=b.x-x,dz=b.z-z
   if(abs(dx)>(b.d+b.w)*.5+r||abs(dz)>(b.d+b.w)*.5+r)continue
   if(w.outline(b,x,z)>r)continue
   h=max(h,b.apexY??(b.y+9))
 }
 return h
}
