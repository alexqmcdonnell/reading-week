// Loonlight. A broad wave off the pier, both hands on the handrail as
// the rider settles, then small movements against the climb and roll.
import {PI,sin,cos,clamp,mix,vec} from './sculpt.js'
import {ease,pulse} from './acting.js'
const tip=vec()
function torso(q){
 const {p,t}=q
 const u=q.fraction=clamp(p.birdSeat??1)
 const flight=q.flight=pulse(u,0,.161,.724,1)
 const seat=q.settle=ease((u-.297)/.702)
 const coast=q.coast=clamp((p.speed||0)/18)
 const bank=q.bank=p.bank||0
 const bob=q.bob=sin(t*3.21+.067)
 const stamp=pulse(u,.856,.938,.957,1)
 q.x=mix(q.x,.03*bank+.007*bob,seat)
 q.y=mix(q.y,.595+.009*bob,seat)+.053*flight-.034*stamp
 q.z=mix(q.z,-.018,seat)+.04*stamp
 q.yaw=mix(q.yaw,.078*bank+.048*sin(t*1.93),seat)
 q.roll=mix(q.roll,.172*bank+.022*cos(t*2.082),seat)-.063*flight
 q.tilt=mix(q.tilt,-.106-.224*coast-.096*absBank(bank)+.023*bob,seat)-.123*flight-.132*stamp
 q.headPitch+=.134*flight+.068*seat-.522*seat*(p.pitch||0)+.046*coast*sin(t*4.32)
 q.headYaw+=.214*bank*seat+.13*seat*sin(t*.971)
 q.headRoll-=.484*bank*seat
}
function absBank(x){return Math.min(1,Math.abs(x)*1.821)}
function feet(q,shoe,s){
 const k=q.settle,u=q.flight,f=q.bob
 // Ankles above the paper shell, knees clear the brass uprights.
 tip.set(s*(.257+.113*u),.231+.009*s*f,-.538+.019*s*f)
 shoe.position.lerp(tip,k)
 shoe.position.x+=u*.176*s
 shoe.position.y+=u*(.146+.058*s)
 shoe.position.z+=u*(s>0?-.245:.317)
 shoe.rotation.x=mix(shoe.rotation.x,.096+.048*s*f,k)-u*(s>0?.136:.783)
 shoe.rotation.y=mix(shoe.rotation.y,-s*.171,k)
 q.legX=s*(.289+.17*u)
 q.legY=k
 q.legZ=mix(q.legZ,-.372,k)
}
function hands(q,target,s){
 const {t,flight,coast}=q
 const f=(s>0?.674:.639)+.024*coast
 const grab=ease((q.fraction-(s>0?.746:.636))/(s>0?.24:.332))
 if(s<0||q.p.gesture!=='wave'){
   tip.set(s*(.671+.047*cos(t*3.28)),1.46+s*.17+.074*sin(t*5.16),s*.119)
   target.lerp(tip,flight)
   q.handRoll+=s*1.735*flight
 }
 // Same straight segment as the polished rail in festival/bird.
 tip.set(s*mix(.359,.328,f),mix(1.839,1.911,f)-1.289,mix(.70,-.256,f)-.443)
 target.lerp(tip,grab)
 q.elbowX=mix(q.elbowX,s*.859,grab)
 q.elbowY=mix(q.elbowY,-.669,grab)
 q.elbowZ=mix(q.elbowZ,.824,grab)
 q.handRoll=mix(q.handRoll,.842*s,grab)
 q.handPitch=mix(q.handPitch,.19,grab)
 q.handYaw=mix(q.handYaw,-.22*s,grab)
}
export const ride={torso,feet,hands}
