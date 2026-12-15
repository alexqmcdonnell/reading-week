// A pair of alternating knee-driven fin kicks, with the slower paired scull
// of someone who would very much like to get a look at the bottom. The
// pitch axis goes through the chest so even a steep climb stays in frame.
import * as T from '../vendor/three.module.js'
import {core,head,eyes,scarf,tail,pelvis,limbs} from './outfits.js'
import {PI,tau,sin,cos,clamp,mix,vec,min,max,abs} from './sculpt.js'
import {expression} from './expression.js'
const steep=new T.Quaternion(),spin=new T.Quaternion(),euler=new T.Euler()
const u=vec(),shoulder=vec(),hip=vec(),wrist=vec(),pole=vec()
const cable=vec(),palmAim=vec(),palmDown=vec(0,-1,0),inverse=new T.Quaternion()
const ease=t=>(t=clamp(t),t*t*(3-2*t))
const direction=(out,x,y,z)=>out.set(x,y,z).applyQuaternion(steep)
const chest=1.07
function bend(b,x,y,z,f){
 spin.setFromEuler(euler.set(x,y,z,'YXZ')).premultiply(steep)
 b.quaternion.slerp(spin,f)
}
function shift(b,x,y,z,f){
 direction(u,x,y,z)
 u.y+=chest
 b.position.lerp(u,f)
}
export function finning(rig,v,p,time,dt,ik){
 const b=rig.bones,body=b[core],skull=b[head],lids=b[eyes],belt=b[pelvis]
 const amount=clamp(p.diveKit)
 const f=amount*amount*(3-2*amount)
 const pitch=clamp(p.divePitch||0,-1.29,1.29)
 const q=rig.kick??={at:-20,flow:new T.Quaternion()}
 const speed=clamp(Math.max(p.speed||0,Math.abs(p.vy||0))/3.19)
 const bank=clamp((p.turn||0)*-.102,-.254,.254)
 const reset=time-q.at>.33||time<q.at||!dt
 if(reset){
   q.move=speed;q.bank=bank
   q.u=(p.stride||0);q.t=0
 }
 q.at=time
 const step=clamp(dt||0,0,.1)
 q.move=mix(q.move,speed,1-Math.exp(-step*7))
 q.bank=mix(q.bank,bank,1-Math.exp(-step*5.1))
 q.u+=(2.021+q.move*5.692)*step
 q.t+=(1.439+q.move*1.727)*step
 const t=q.t,k=q.u,d=q.move,coast=1-d,wave=sin(t*.691),arc=cos(t-.313)
 const heel=sin(k),breath=sin(time*1.988+.416)
 const mailAge=time-(p.mailAt??-22)
 const inspect=ease((mailAge-.421)/.505)*ease((2.992-mailAge)/.51)
 const sway=q.bank+.056*heel+.052*wave
 steep.setFromEuler(euler.set(pitch,0,sway,'XYZ'))
 q.flow.copy(steep)
 const x=.014*heel+.008*wave,y=-.118+.019*breath+.022*coast*arc,z=.171+.016*arc
 // The hips yaw against each kick. The shoulders are more stable than
 // the fins; the gaze and headlamp stay on what the player aimed at.
 shift(body,x,y,z,f)
 bend(body,-1.412+.161*coast+.037*arc,.061*heel+.118*q.bank,-.043*wave,f)
 shift(belt,x,y,z,f)
 bend(belt,-1.382+.041*heel+.103*coast,-.075*heel,.067*arc,f)
 shift(skull,.008*heel,.051+.016*breath+.036*coast,-.421+.016*arc,f)
 const read=(q.mailSide||1)*inspect
 bend(skull,-.037+.009*arc+.091*inspect,.034*wave+q.bank*.238-.221*read,.015*heel-.063*read,f)
 lids.position.set(0,.118,0).applyQuaternion(skull.quaternion).add(skull.position)
 lids.quaternion.copy(skull.quaternion)
 expression(b,skull,lids,p,time,time,'',.14+.096*wave)
 // A deliberate tap on the right ear valve sends the echo. A ringing
 // handoff, by contrast, reaches toward the actual rope on the steamer.
 const since=time-(p.echoAt??-20),ring=time-(p.bellAt??-20)
 q.answer=0
 if(ring>=0&&ring<.882&&p.diveBellPoint){
   cable.copy(p.diveBellPoint).sub(rig.root.position).applyQuaternion(inverse.copy(rig.root.quaternion).invert())
   if(q.rung!==p.bellAt){q.rung=p.bellAt;q.side=cable.x<0?-1:1}
   if(mailAge>=0&&mailAge<.421)q.mailSide=q.side
   q.answer=ease(ring/.169)*ease((.881-ring)/.287)
 }
 q.press=ease(since/.162)*ease((.669-since)/.257)*(1-q.answer)*(q.mailSide===1?1-inspect:1)
 // Folds trail on the port side, in the lee of the brass air line.
 const a=b[scarf],c=b[tail]
 if(v.neckwear||rig.wool?.visible){
   u.set(-.136,.492,.132).applyQuaternion(body.quaternion).add(body.position)
   a.position.lerp(u,f)
   bend(a,-1.773+.071*arc,.514+.189*cos(t),-.346+.081*wave,f)
   c.position.set(0,-.191,0).applyQuaternion(a.quaternion).add(a.position)
   bend(c,-1.51+.198*wave,.38+.182*sin(t-.632),-.108+.13*heel,f)
 }
 for(const {s,thigh,calf,foot,hand,upper,lower} of limbs){
   const shoe=b[foot],palm=b[hand]
   hip.set(s*.096,-.014,.005).applyQuaternion(belt.quaternion).add(belt.position)
   // The shin lags the thigh. Their two lengths compute the endpoint;
   // the existing IK then meets it exactly throughout the merge with crawl.
   const angle=k+(s>0?0:PI)
   const swing=-.217-.141*coast+(.211+.161*d)*cos(angle)
   const load=.31+.175*coast+.223*sin(angle-.367)
   const shin=swing+load
   const spread=.062+.012*s*q.bank+.016*coast*wave
   const rise=.438*sin(swing)+.411*sin(shin)
   const span=.438*cos(swing)+.411*cos(shin)
   direction(u,s*spread,rise,span).add(hip)
   shoe.position.lerp(u,f)
   bend(shoe,-PI-shin+.279+.145*cos(angle-.682),.11*s+.063*q.bank,.052*s*cos(angle),f)
   direction(pole,.153*s,-1,.141)
   ik(b[thigh],b[calf],hip,shoe.position,.44,.423,pole.x,pole.y,pole.z)
   shoulder.set(s*.202*v.width,.419,.002).applyQuaternion(body.quaternion).add(body.position)
   const paddle=t+.089*s+.23*s*q.bank
   const reach=cos(paddle),sweep=sin(paddle)
   const spanArm=.242+.126*sweep-.08*reach+.094*coast
   const dy=-.17-.066*reach-.105*sweep-.117*coast+.028*breath
   const dz=-.157-.372*reach+.098*coast
   direction(u,s*spanArm,dy,dz).clampLength(0,.584).add(shoulder)
   palm.position.lerp(u,f)
   bend(palm,1.339-.524*sweep-.195*coast,s*(.699-.475*reach),s*.712,f)
   const signal=q.press&&s>0?q.press:0
   const draw=q.side===s?q.answer:0
   if(signal){
     palmAim.set(.362,.159,.051).applyQuaternion(skull.quaternion).add(skull.position)
     palm.position.lerp(palmAim,signal*f)
     bend(palm,2.763,.143,-.076,signal*f)
   }
   if(draw){
     const pull=ease((ring-.244)/.234)
     palmAim.copy(cable).sub(shoulder).clampLength(0,.534-.212*pull)
     direction(u,s*(.171+.07*pull),-.166-.122*pull,.031)
     palmAim.add(u).clampLength(0,.583).add(shoulder)
     palm.position.lerp(palmAim,draw*f)
     u.copy(cable).sub(palm.position).normalize()
     spin.setFromUnitVectors(palmDown,u)
     palm.quaternion.slerp(spin,draw*f)
   }
   const receive=q.mailSide===s?inspect:0
   if(receive){
     direction(palmAim,s*(.57+.031*wave),.271+.037*arc,-.201+.06*heel)
     palmAim.y+=chest
     palm.position.lerp(palmAim,receive*f)
     bend(palm,2.35,-s*.443,s*.557,receive*f)
   }
   wrist.set(0,.047,0).applyQuaternion(palm.quaternion).add(palm.position)
   direction(pole,s*(.48+.294*reach+.681*signal+.354*draw+.233*receive),-.427-.181*signal,.719)
   ik(b[upper],b[lower],shoulder,wrist,.318,.274,pole.x,pole.y,pole.z)
 }
}
