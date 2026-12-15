// One square kilometre surveyed at lake level.
import {shore} from './lakeside.js'
export {shore,radius,polar} from './lakeside.js'
const {sin,cos,sqrt,hypot,PI,atan2,floor,min,max,abs,exp}=Math
export const clamp=(x,a=0,b=1)=>max(a,min(b,x))
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export const mix=(a,b,t)=>a+(b-a)*t
export function rng(n=0){
 if(typeof n==='string'){let m=13403;for(let i=0;i<n.length;i++)m=(Math.imul(37,m)^n.charCodeAt(i))|0;n=m}
 return ()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,n|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
}
export function offset(b,u,v){return [b.x+cos(b.rot)*u+sin(b.rot)*v,b.z-sin(b.rot)*u+cos(b.rot)*v]}
export function local(b,x,z){x-=b.x;z-=b.z;const c=cos(b.rot),s=sin(b.rot);return [x*c-z*s,x*s+z*c]}
export function field(x,z,margin=0){
 let d=shore(x,z)
 if(d<0)return -min(32,-d*.162)
 const north=smooth(-42,-258,z),inland=smooth(12,246,d)
 // Long shallow beach to the south, glacial ridge to the north.
 const hump=(cx,cz,wx,wz=wx)=>exp(-(((x-cx)/wx)**2+((z-cz)/wz)**2))
 const central=18.3+1.6*sin(.017*x)*sin(.024*z)+2*cos(.021*x+.5)*sin(.021*z)
 let y=central+8*hump(-191,-107,116)+41*hump(-311,-288,128,166)+15*hump(136,-348,212,97)
    -7*hump(293,-4,148,158)-6*hump(-270,160,295)
    -10.5*smooth(32,273,z)*hump(87,240,177,230)
 const wild=smooth(94,397,sqrt(x*x+z*z))
 y+=wild*(2.8*cos(x*.038+z*.019)*sin(z*.032+.3)+1.3*sin(x*.046+.17)*cos(z*.092-.4)+.8*cos((x+z)*.134))
 const ledge=smooth(80,11,d)*north
 const apron=1-smooth(0,50,d)
 const coastRoll=mix(.042,.31,north)
 const roll=d*coastRoll+smooth(20,211,d)*max(0,y-d*coastRoll)
 y=mix(y,min(y,roll),smooth(166,32,d))
 return max(.01,min(y,d*mix(.105,.57,north)+.04))
}
