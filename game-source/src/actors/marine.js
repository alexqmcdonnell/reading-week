// Canoes use a single blade. Recovery crosses over the bow, not through
// the paddler. The two hands trade places on a rigid 62 cm grip interval.
import {PI,sin,cos,abs,sqrt,max,min,mix,clamp,vec} from './sculpt.js'
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function hump(u,a,b,c,d){return smooth((u-a)/(b-a))*smooth((d-u)/(d-c))}

// Lift the paddle clear of the legs before rolling the blade flat onto
// the starboard rail. Its lower grip is a rigid point throughout the turn.
const resting=vec(),stowed=vec(.068,.012,-.9976).normalize()
function stow(w,f){
 const k=smooth(f/.588),put=smooth((f-.267)/.568)
 const lift=sin(PI*k)
 resting.set(.414,.731-.387*put,-.316+.351*put)
 w.bottom.lerp(resting,k)
 w.bottom.y+=.176*lift
 w.bottom.z-=.198*lift
 resting.set(-.295,.948,-.13).normalize()
 w.axis.lerp(resting,k).normalize().lerp(stowed,put).normalize()
 w.top.copy(w.bottom).addScaledVector(w.axis,.619)
 w.flat=put
}
export function strokePath(rig,p,time,phase,side,effort){
 const w=rig.paddle??={top:vec(),bottom:vec(),axis:vec(),last:-10,side}
 if(w.side!==side){
   w.at=time
   w.side=side
   w.duration=.292-.055*effort
 }
 if(time-w.last>.237||time<w.last)w.at=time-1
 w.last=time
 const u=w.u=clamp((time-w.at)/(w.duration||.29)),f=smooth(u)
 const twist=w.turn=side*(2*f-1)
 const swap=w.swap=sin(PI*f)
 const k=cos(phase),drive=sin(phase)
 const dip=effort*(.56+.44*drive),lift=max(0,-drive)*effort
 const x=twist*.351
 const z=(.037+.127*k*effort)*(1-swap)+.512*swap
 const dy=sqrt(max(.04,.619*.619-(x*x+z*z)))
 const catchZ=-.296-.254*k*effort
 const y=.672-.151*dip+.129*lift
 w.bottom.set(.384*twist,mix(y,.973,swap),mix(catchZ,-.665,swap))
 w.axis.set(-x,dy,z)
 w.top.copy(w.axis).add(w.bottom)
 w.axis.multiplyScalar(1/.619)
 w.flat=0
 if(p.sail>0)stow(w,clamp(p.sail))
 return w
}
export function shaft(w,target,s){
 const lower=w.side===s
 // The incoming lower hand slides first. The original hand releases
 // only after the new hand has reached it.
 const u=w.u,k=lower?1-smooth((u-.038)/.462):smooth((u-.423)/.537)
 const open=sin(PI*k)
 target.lerpVectors(w.bottom,w.top,k+.187*(1-k)*w.swap)
 target.x+=open*s*.166+s*.041*w.swap
 target.z+=open*.063
 target.y+=open*.051
 return k
}

export const wet={
 torso(q){
   const {p}=q
   if(p.helm){
     const h=p.helm,k=h.grip
     q.x=mix(q.x,.056*h.turn+.012*sin(q.t*2.1),k)
     q.y=mix(q.y,.898-.047*abs(h.turn)+.012*cos(q.t*2.1),k)
     q.z=mix(q.z,-.041-.034*h.thrust,k)
     q.tilt=mix(q.tilt,-.116-.132*h.thrust,k)
     q.roll=mix(q.roll,-.102*h.turn,k)
     q.yaw=mix(q.yaw,-.126*h.turn,k)
     q.headYaw+=k*(.405*h.turn+.071*sin(q.t*.72))
     q.headPitch+=k*(.073+.102*h.thrust)
     q.headRoll-=.67*q.roll*k
     return
   }
   if(p.pullUp){
     const t=q.u=p.pullUp
     const rail=q.rail=p.railY??1.628*(1-smooth(t/.86))
     const pull=hump(t,.012,.326,.581,1)
     q.y=mix(.994,.908,smooth(t/.86))-.271*pull-.117*sin(t*PI)
     q.z=mix(.155,.012,t)-.107*pull
     q.tilt=mix(-.801,-.034,smooth((t-.391)/.593))-.33*pull
     q.roll=.124*sin(PI*t*2)
     q.headPitch=.229*(1-t)
     q.headYaw-=.127*pull
     q.yaw=.12*sin(t*PI)
     return
   }
   if(p.dive){
     // Shallow, head-first plunge, then hands open to catch the water.
     const t=q.u=p.dive,roll=smooth((t-.083)/.567)
     const tuck=q.grab=hump(t,.026,.321,.439,.709)
     q.y=mix(.922,1.037,roll)
     q.z=mix(.034,.139,roll)
     q.tilt=-.024-1.593*roll+.613*smooth((t-.753)/.251)
     q.roll=.117*sin(PI*t)
     q.yaw=.086*sin(PI*t)
     q.headPitch=.269*roll
     q.headYaw*=.23
     return
   }
   const t=q.u=p.boardBoat,air=q.lift=sin(t*PI)
   const sit=q.sit=smooth((t-.475)/.504)
   q.y=mix(.911,.367,sit)+.079*air
   q.z=mix(.014,.073,sit)
   q.yaw=.263*air;q.roll=.124*air
   q.tilt=mix(-.009,-.16,t)-.226*air
   q.headPitch-=.31*air
 },
 feet(q,shoe,s){
   const {p,u:t}=q
   if(p.helm){
     // Brace the windward leg. A little give in the knees absorbs the heel.
     const h=p.helm,k=h.grip
     const a=shoe.position
     a.x=mix(a.x,s*.188,k)
     a.y=mix(a.y,.086,k)
     a.z=mix(a.z,s*(.101-.043*h.turn),k)
     shoe.rotation.set(mix(shoe.rotation.x,.04,k),mix(shoe.rotation.y,-s*.213,k),0)
     q.legX=.202*s;q.legY=.45;q.legZ=-1
   }else if(p.pullUp){
     const knee=s>0
     const u=knee?hump(t,.124,.46,.499,.854):hump(t,.38,.547,.676,.967)
     const h=clamp(q.rail+.109,.106,.623)
     const z=mix(.873,s*.057,smooth((t-(knee?.027:.211))/(knee?.645:.731)))
     shoe.position.set(.119*s+.081*s*u,mix(q.y*.873,.09,smooth(t/.741))+u*h*.476,z-(knee?.328:.091)*u)
     shoe.rotation.set(-1.26*(1-smooth((t-.269)/.606)),s*.16*u,0)
     q.legX=.19*s;q.legY=.432*u;q.legZ=-1
   }else if(p.dive){
     const tuck=q.grab,roll=smooth((t-.215)/.639)
     const y=mix(.086,1.033,roll)+.293*tuck
     const z=mix(s*.048,.91,smooth(t/.73))+.157*tuck
     shoe.position.set(s*(.1+.043*tuck),y+.048*s*sin(t*PI*3),z)
     shoe.rotation.set(-.331-1.106*smooth(t/.56),s*.114*tuck,0)
     q.legX=s*.191;q.legY=-roll;q.legZ=-1+roll*.838
   }else{
     const ahead=s>0,air=q.lift
     shoe.position.set(s*(.11+.037*q.sit+.041*air),.086+.045*q.sit+air*(ahead?.363:.187),
       mix(s*.053,-.56,q.sit)+(ahead?-.278:.247)*air)
     shoe.rotation.set(.21*q.sit-.449*air,-s*.16*q.sit,0)
     q.legX=s*.128;q.legY=q.sit;q.legZ=-1+q.sit*.519
   }
 },
 hands(q,o,s){
   const {p,u:t}=q
   if(p.helm){
     // Positions are measured against the same brass pins as lake/wheel.
     // Hands travel with the wheel as it turns, never with the torso.
     const h=p.helm,k=smooth((h.grip-(s>0?.08:.17))/.79)
     const a=-.868*h.turn+s*.242
     o.set(mix(o.x,.32*s*cos(a),k),mix(o.y,1.155+.32*s*sin(a),k),mix(o.z,-.471,k))
     q.elbowX=s*.656;q.elbowY=-.46;q.elbowZ=.58
     q.handPitch=1.357*k;q.handRoll=-s*.38*k+a
   }else if(p.pullUp){
     const ready=smooth(t/.093)
     const hold=1-smooth((t-(s>0?.52:.522))/.354)
     const y=clamp(q.rail+.067,q.y-.427,q.y+.751)
     o.set(s*.227,mix(.765,y,hold),mix(-.064,-.497+.319*smooth((t-.17)/.83),hold))
     q.elbowX=s*.79;q.elbowY=.18;q.elbowZ=.714
     q.handPitch=1.618*hold*ready;q.handRoll=.157*s
   }else if(p.dive){
     const reach=smooth((t-.029)/.389)
     const open=smooth((t-.811)/.187)
     const x=mix(.499,.041,reach)+.229*open
     o.set(x*s,mix(1.356,1.056,reach)+.447*sin(PI*reach)-.129*open,
       mix(-.016,-.847,reach)+.174*open)
     q.elbowX=s*.771;q.elbowY=.58;q.elbowZ=.317
     q.handPitch=1.614*reach;q.handRoll=s*2.71*(1-reach)
   }else{
     const y=mix(.767,s>0?.603:1.098,q.sit)+q.lift*(s>0?.456:.729)
     const x=mix(.261,s>0?.384:-.033,q.sit)+.376*q.lift
     o.set(s*x,y,mix(-.066,s>0?-.296:-.259,q.sit)-.181*q.lift*s)
     q.elbowX=s*.593;q.elbowY=-.251;q.elbowZ=.723
     q.handPitch=.137;q.handRoll=s*(1.227*q.lift+.413*q.sit)
   }
 }
}
