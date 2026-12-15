// Short clips sit on top of the walking rig. They can ask for a direction
// for the elbow or knee, but all reaches still use the common two-bone solve.
import {PI,sin,cos,clamp,mix,vec} from './sculpt.js'
import {sport,sail} from './athletics.js'
import {ride} from './lantern.js'
import {skatingPose} from '../skating/footwork.js'
import {wet} from './marine.js'
import {socialCue,social} from './social.js'
import {traverseClip} from './traverse.js'
import {grip,headset,pedal} from '../cycles.js'
import * as T from '../vendor/three.module.js'
const shift=vec(),steer=new T.Quaternion()
export function ease(t){t=clamp(t);return t*t*(3-2*t)}
export function pulse(t,a,b,c,d){return ease((t-a)/(b-a))*ease((d-t)/(d-c))}

const hopOff={
 torso(q){
   const {p}=q,a=p.parkPose
   const t=q.u=1-p.dismount,side=q.side=a?.side||1
   const crest=q.wave=sin(PI*t)
   const hold=1-ease((t-.047)/.74),pop=pulse(t,.031,.32,.39,.719)
   const speed=clamp((a?.speed||0)/11)
   q.x=mix(q.x,-.022*(a?.lean||0),hold)-side*.098*crest
   q.y=mix(q.y,1.093,hold)+.072*pop-.104*pulse(t,.397,.693,.796,1)
   q.z=mix(q.z,.19+.016*speed,hold)-.038*crest
   q.tilt=mix(q.tilt,-.418-.179*speed,hold)+.128*pop-.128*pulse(t,.6,.74,.789,1)
   q.yaw=mix(q.yaw,-(a?.steer||0)*.46,hold)-.227*side*crest
   q.roll-=.137*side*crest
   q.headPitch-=.175*crest
   q.headYaw-=.311*side*crest
 },
 feet(q,shoe,s){
   const a=q.p.parkPose,t=q.u,over=s===q.side
   const release=ease((t-(over?.144:.01))/(over?.623:.576))
   const vertical=over?.507:.119
   const step=sin(PI*release)
   const pos=shoe.position,crank=a?.pedal||0
   pedal(s,crank,shift)
   shift.y+=.091;shift.z+=.049
   pos.lerp(shift,1-release)
   pos.y+=step*vertical
   pos.z-=(over?.094:-.128)*step
   pos.x-=q.side*(over?.084:.192)*step
   shoe.rotation.x=mix(-.057-.133*s*cos(crank),shoe.rotation.x,release)-step*.421
   q.legX=s*(.141+step*.409)
 },
 hands(q,target,s){
   const t=q.u,a=q.p.parkPose
   const near=s===q.side
   const release=ease((t-(near?.144:.014))/(near?.642:.684))
   headset(a||q.p,steer)
   grip(s,steer,shift)
   target.lerp(shift,1-release)
   const k=sin(PI*release)
   target.y+=(near?.134:.287)*k
   target.x+=k*s*(near?.115:.331)
   target.z+=k*(near?.118:.241)
   q.handPitch=mix(-.28,q.handPitch,release)
   q.handRoll=mix(-s*.29,q.handRoll,release)+k*s*.314
   q.elbowX=s*(.618+.317*k)
   q.elbowY=-.41
 }
}
// Stretch along the bed, or tuck up cross-legged at the window.
const windowSeat={
 torso(q){
   const k=q.nap=q.p.nap||0,t=q.t
   const wake=(1-k)*(q.p.stretch||0)
   q.headPitch+=k*.718+.18*wake
   q.headYaw-=k*.537
   q.headRoll+=.181*k
   q.roll-=.079*k
   q.tilt+=k*(1.254+.017*cos(3.71*t))+.17*wake
   q.y+=k*(.021+.007*sin(3.71*t))
   q.z+=k*.017
 },
 feet(q,shoe,s){
   const k=q.nap
   shoe.position.set(mix(-.096,.119,k)*s,mix(.724+.049*s,.736,k),mix(-.343,-.823,k))
   shoe.rotation.set(mix(-.338,.724,k),s*(1.168-1.397*k),-.646*s*(1-k))
   q.legY=.194+k*.654
   q.legX=s*(1.331-.993*k)
   q.legZ=-.331
 },
 hands(q,target,s){
   if(q.p.gesture==='read')return
   const k=q.nap,stretch=q.p.stretch||0
   const side=s>0
   target.set(s*(.288-.219*k),mix(.902,side?1.037:.918,k),mix(-.243,side?.057:-.036,k))
   if(stretch){
     target.x+=s*.271*sin(stretch*2.041)
     target.y+=stretch*.842
     target.z+=stretch*.306
   }
   q.handRoll=s*(.36+.942*k+2.73*stretch)
   q.handPitch=.512*(1-k)
   q.elbowX=.961*s;q.elbowY=-.73;q.elbowZ=.088
 }
}
export function clip(rig,p,t,phase,seat,lean,time){
 const cue=socialCue(rig,p,time)
 const marine=p.mode==='foot'&&(p.helm||p.dive>0||p.boardBoat>0||p.pullUp>0)
 const act=p.mode==='seat'&&p.loonRide?ride:seat&&p.windowSeat?windowSeat:marine?wet:p.mode==='foot'&&p.glide>0?sail:p.mode==='foot'&&p.dismount?hopOff:
   p.skating&&p.sportPose==='skate'?skatingPose:p.sportPose&&p.sportStrength!==0?sport:traverseClip(p)||(cue?social:null)
 if(!act)return null
 const q=rig.beat??={}
 q.act=act;q.cue=cue;q.variant=(rig.appearance?.seed||0)%3;q.p=p;q.t=t;q.stride=phase;q.seat=seat;q.lean=lean;q.time=time
 return q
}
