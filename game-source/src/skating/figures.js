// The optics club floods the lawn. The skating club borrows a plate.
// Stars the player drew upstairs really can be skated downstairs.
import {centred,valid} from '../orrery/figures.js'
import {clamp,smooth,mix} from '../shore.js'
import {radius,wrap} from './edge.js'
const {min,max,cos,sin,atan2,hypot,PI}=Math
const shapes=[
 ['The Dipper',[[-2.18,4.63],[-3.69,1.974],[-3.49,-1.52],[-1.84,-4.712],[2.627,-5.138],[3.743,-1.842],[.284,-.71]]],
 ['The Mitten',[[-3.284,3.847],[-3.84,-1.627],[-1.943,-5.739],[1.142,-5.436],[1.414,-1.981],[4.268,-2.314],[3.11,1.786],[.467,4.683]]],
 ['The Goose',[[.41,5.71],[-2.963,2.437],[-4.365,-.336],[-.283,1.124],[1.051,-3.975],[3.146,-4.943],[3.613,-1.128],[1,1.989]]],
 ['Last Ferry',[[-3.871,.624],[3.961,.874],[1.697,3.846],[-1.895,3.729],[-1.198,-1.672],[-1.168,-5.981],[2.863,-1.231]]]
]
function personal(profile){
 const p=profile.orrery?.plates?.[profile.orrery?.latest]
 if(!p||!valid(p.ink,3)||typeof p.title!=='string')return null
 const full=centred(p.ink).map(([x,z])=>[4.677*x,5.527*z])
 // Take the corners first and leave room to turn. A knot of stars
 // or a repeated closing point only needs a single lantern.
 const keep=[]
 for(const a of full)if(!keep.some(b=>gap(a,b)<1.28))keep.push(a)
 if(keep.length<3)return null
 while(keep.length>8){
   let best=1e8,k=0
   for(let i=1;i<keep.length-1;i++){
     const a=keep[i-1],b=keep[i],c=keep[i+1]
     const d=gap(a,b)+gap(b,c)-gap(a,c)
     if(d<best){best=d;k=i}
   }
   keep.splice(k,1)
 }
 return {name:p.title.slice(0,18),stars:keep,ink:full,home:true}
}
export const gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
export function chart(profile,round){
 const original=personal(profile)
 if(original&&round%2===0)return original
 const [name,stars]=shapes[(original?round>>1:round)%shapes.length]
 return {name,stars,ink:stars}
}
// A distance clock rather than an index clock keeps the skater moving
// naturally through the tight turns on an unevenly spaced chart.
export function trace(points){
 let total=0
 const knots=[],stops=[]
 const n=points.length
 const at=i=>points[(n+i)%n]
 for(let i=0;i<n;i++){
   const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2)
   stops[i]=total
   const span=gap(b,c)
   const u=.79*min(span,gap(a,b))/max(.001,gap(a,c))
   const v=.79*min(span,gap(c,d))/max(.001,gap(b,d))
   const count=max(11,Math.ceil(span*7))
   let last=b
   for(let j=0;j<=count;j++){
     const f=j/count,k=f*(1-f)
     const one=h=>mix(b[h],c[h],smooth(0,1,f))+k*((1-f)*(c[h]-a[h])*u-f*(d[h]-b[h])*v)
     const x=one(0),z=one(1)
     const scale=max(1,radius(x,z)/.861)
     const next=[x/scale,z/scale]
     const step=gap(next,last)
     if(j&&step>.00001||!knots.length){
       total+=step
       knots.push({x:next[0],z:next[1],at:total})
     }
     last=next
   }
 }
 function sample(d,out){
   d=(d%total+total)%total
   let lo=0,hi=knots.length-1
   while(hi-lo>1){
     const i=(hi+lo)>>1
     if(d<knots[i].at)hi=i;else lo=i
   }
   const a=knots[lo],b=knots[hi]
   const t=clamp((d-a.at)/(b.at-a.at||1))
   out.x=mix(a.x,b.x,t);out.z=mix(a.z,b.z,t)
   return out
 }
 const f={},b={}
 function skate(d,speed,out,leap=0){
   sample(d,out);sample(d+.336,f);sample(d-.279,b)
   const yaw=atan2(f.x-b.x,b.z-f.z)
   const turn=wrap(atan2(f.x-out.x,out.z-f.z)-atan2(out.x-b.x,b.z-out.z))
   const air=clamp(leap)
   out.yaw=yaw;out.lean=clamp(turn*1.38,-1,1)
   out.phase=d*1.546;out.speed=speed;out.push=.68+.293*sin(d*.587)
   out.extent=smooth(.14,.71,cos(d*.547+1.89))*(1-air)
   out.land=0;out.brake=0
   out.sweep=sin(PI*air);out.h=out.sweep*.934
   out.tuck=smooth(.02,.29,air)*(1-smooth(.58,.99,air))
   out.twirl=smooth(.036,.972,air)*PI*2
   return out
 }
 function closest(a){
   let best=Infinity,at=0
   for(const v of knots){
     const d=(v.x-a.x)**2+(v.z-a.z)**2
     if(d<best){best=d;at=v.at}
   }
   return at
 }
 return {sample,skate,stops,total,points,closest}
}
export const rinkLoop=()=>trace(Array.from({length:14},(_,i)=>{
 const a=i*2*PI/14-.49
 return [4.17*cos(a),6.373*sin(a)]
}))
// Store only the few points needed to retrace the student's line.
// Quantised centimetres avoid accumulating error after repeated loads.
export function engraving(pts){
 const ink=[]
 for(let i=0;i<pts.length;i+=max(1,Math.ceil(pts.length/46))){
    ink.push([Math.round(pts[i][0]*100),Math.round(pts[i][1]*100)])
 }
 return ink
}
export function previous(profile){
 const points=profile.notes?.skating?.line
 if(!Array.isArray(points)||points.length<4||points.length>48)return null
 const out=[]
 for(const p of points){
   if(!Array.isArray(p)||p.length!==2||!p.every(Number.isSafeInteger)||radius(p[0],p[1])>99)return null
   const next=[p[0]*.01,p[1]*.01]
   if(!out.length||gap(next,out.at(-1))>.285)out.push(next)
 }
 return out.length>3?out:null
}

// Signed thousandths of a drawing. Store where to leave the ice and
// which way to turn, not an absolute time or a frame number.
export function flights(path,profile){
 const takeoffs=profile.notes.skating?.hops
 if(!path||!Array.isArray(takeoffs)||takeoffs.length>18)return []
 return takeoffs.filter(n=>Number.isSafeInteger(n)&&n&&Math.abs(n)<1001).map(n=>
   ({at:(Math.abs(n)-1)*path.stops.at(-1)/999,turn:n>0?1:-1}))
}
