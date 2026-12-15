// A separate layer above the foot of the cut. One curve carries the
// shoes, tyres, windfalls, chipmunks and the planks themselves. Preserve
// the path below for anyone walking directly under the small span.
import {clamp,mix} from '../shore.js'
const {min,max,hypot,abs}=Math
export function footway(faces){
 const west=faces.find(f=>f.key==='west')
 const east=faces.find(f=>f.key==='east')
 const b=east.edge(-10.16)
 const a=west.edge(west.toU(b.x,b.z))
 west.crossing=a.u;east.crossing=b.u
 const length=hypot(a.x-b.x,a.z-b.z)
 const ax=(b.x-a.x)/length,az=(b.z-a.z)/length
 const width=.438,end=.742
 const x0=min(a.x,b.x)-1.62,x1=max(a.x,b.x)+1.62
 const z0=min(a.z,b.z)-1.62,z1=max(a.z,b.z)+1.62
 const load={sag:0}
 const along=(x,z)=>(x-a.x)*ax+(z-a.z)*az
 const across=(x,z)=>(z-a.z)*ax-(x-a.x)*az
 const world=(u,v)=>({x:a.x+u*ax-v*az,z:a.z+u*az+v*ax})
 function bend(u){
   const t=clamp(u/length)
   return 4*t*(1-t)
 }
 const y0=a.top+.156,y1=b.top+.149
 function floor(u){
   return mix(y0,y1,clamp(u/length))-.511*bend(u)
 }
 const height=u=>floor(u)-bend(u)*load.sag
 function deck(x,z,y,h){
   if(x<x0||x>x1||z<z0||z>z1||!Number.isFinite(y))return h
   const u=along(x,z)
   if(u< -end||u>length+end||abs(across(x,z))>width+.114)return h
   const q=height(u)
   if(y<q-.451)return h
   return max(h,q)
 }
 return {a,b,ax,az,length,width,end,world,along,across,deck,height,floor,bend,load}
}
