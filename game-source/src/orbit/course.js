// The Sandwich Orbit Society flies a lunch around Jubilee before its
// cheese gets cold. Like the desk toy, easier to skim the bright inner
// edge, a bit further to reach out and snatch a peel from the outside.
// The stick banks the lunch tin from side to side and pitches it up
// and down. All steering and contact, including the bell's little tug,
// is measured here in metres against the same poses we draw.
import {clamp,mix,smooth} from '../shore.js'
const {sin,cos,exp,sqrt,PI,hypot,min,max,abs,atan2}=Math
const tau=2*PI
export const pad={x:228.2,z:-57.66}
export const R=235,zero=.206
const X=pad.x-R*cos(zero),Z=pad.z+R*sin(zero)
export const launchArc=.274
export const spread=20.5
const lift=12.6
export const slot=tau/6
export function height(a){
 return 116+20*sin(2*a)+17*sin(a-.62)-11*cos(3*a+.14)
}
export function breeze(a){
 return (40*cos(2*a)+17*cos(a-.62)+33*sin(3*a+.14))/R
}
export function aim(q,a,r,y){
 const dir=a+zero
 q.x=X+(R+r)*cos(dir)
 q.z=Z-(R+r)*sin(dir)
 q.y=height(dir)+y
 return q
}
const patterns=[22,37,49,28,11,26]
const opposite=[25,42,14,52,23,41]
export function startRun(round=0,warm=false){
 const next=(i,s=i)=>{
   const j=round%patterns.length
   const up=!!(opposite[j]&(1<<i))
   return {
     index:i,at:(s+.94)*slot,visits:0,
     r:!round&&!i?0:(patterns[j]&(1<<i)?1:-1)*(round&&i===2?12:18.6),
     y:!round&&!i?0:(up?1:-1)*(round?11.9:4.8)
   }
 }
 const pieces=Array.from({length:6},(_,i)=>next(i))
 return {round,warm,pieces,queue:pieces.slice(),next:6,r:0,y:0,vr:0,vy:0,
   a:launchArc,bank:0,boost:0,speed:46,heading:0,pitch:0,age:0,
   tug:0,bell:0,blast:0,bells:0,streak:0,score:0,direct:0,dead:0,done:false}
}
export function ring(s,charge=0){
 if(s.bell>.35)return false
 s.bells++
 s.bell=.95
 s.blast=clamp(charge)
 s.tug=1
 return true
}
function check(s,gate,events){
 const a=gate.at-s.a,d=a*R
 const e=gate.r-s.r,f=gate.y-s.y
 const reach=hypot(e,f*.82)
 const beginner=s.round===0
 const gentle=min(3,gate.visits)*(beginner?2.4:1.8)
 // The orange sails have a broad skirt. Ringing bends them to reach
 // a wider orbit. A completely missed kite waits for a later turn.
 const corona=10.86+gentle+(s.warm?1.25:0)
 const bell=s.tug*(10.8+5.7*s.blast)
 const hit=hypot(reach,d)<corona+bell
 if(!hit&&d>=-corona-3)return
 s.queue.shift()
 if(hit){
   gate.collected=s.age
   gate.direct=reach<6.28
   gate.order=s.score++
   gate.pulled=hypot(reach,d)>=corona
   gate.side=e
   if(gate.direct)s.direct++
   s.streak++
   s.boost=gate.direct?1:gate.pulled?.31:.68
   if(s.score===6){s.done=true;s.finish=s.age}
   events?.(gate)
 }else{
   gate.visits++
   s.streak=0
   gate.at=(s.next++ +.94)*slot
   s.queue.push(gate)
   events?.(gate)
 }
}
function tick(s,x,y,dt,events){
 s.age+=dt
 const a=1-exp(-dt*7.9)
 const dx=clamp((x*spread-s.r)*3.51,-35,35)
 const dy=clamp((y*lift-s.y)*3.84,-22,22)
 s.vr+=(dx-s.vr)*a
 s.vy+=(dy-s.vy)*a
 s.r+=s.vr*dt
 s.y+=s.vy*dt
 s.boost*=exp(-dt*1.03)
 s.bell=max(0,s.bell-dt)
 s.tug=smooth(.12,.46,s.bell)
 const speed=46+min(11,s.streak*2.44)+min(6,s.round*1.83)+s.boost*14.6
 s.speed=mix(s.speed,speed,a*.5)
 s.a+=s.speed*dt/(R+s.r)
 s.bank=mix(s.bank,.103-.46*s.vr/35-.177*x,a*.66)
 s.heading=atan2(s.vr,s.speed)*.38
 s.pitch=atan2(s.vy*.72,s.speed)+Math.atan(breeze(s.a+zero))*.58
 if(!s.done&&s.queue.length)check(s,s.queue[0],events)
}
// Short steps also keep the collision result stable when the compositor
// drops a frame during the first big reveal.
export function travel(s,input,dt,events){
 const n=max(1,Math.ceil(dt*120))
 const x=clamp(input.x||0,-1,1),y=clamp(input.z||0,-1,1)
 for(let i=0;i<n;i++)tick(s,x,y,dt/n,events)
}

