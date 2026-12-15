// One metre along the hillside per cycle. A glove catches first, then
// the opposite boot finds purchase an eighth of a metre later.
import {Euler,Matrix4,Quaternion} from '../vendor/three.module.js'
import {mix,smooth,clamp} from '../shore.js'
import {vec} from './sculpt.js'
import {hipHeight} from './standing.js'
const {PI,sin,cos,atan,atan2,floor,min,max}=Math
const basis=new Matrix4(),twist=new Matrix4(),angle=new Euler(),rot=new Quaternion(),palm=new Quaternion()
const forward=vec(),across=vec(),out=vec(),axis=vec(),up=vec(),back=vec(),held=vec()
function contact(){return {position:vec(),anchor:vec()}}

// Project onto the surveyed ground along the normal. A vertical nudge
// alone would shift the hold almost a full step on a steep convexity.
function gap(q,v){
 const p=q.p
 const x=p.x+q.ca*v.x-q.sa*v.z,z=p.z+q.sa*v.x+q.ca*v.z
 return (p.slopeMove.ground(x,z)-p.y-v.y)*out.y
}
function surface(q,v){
 if(!q.p.slopeMove.ground)return
 let travel=0,initial
 for(let i=0;i<3;i++){
   const step=gap(q,v)
   if(!Number.isFinite(step))return
   // At the foot of a steeper bank the surface under a reaching
   // glove can be much steeper than under the feet. Estimate that
   // change from the first correction before completing the reach.
   const rate=i&&Math.abs(travel)>.001?clamp((initial-step)/travel,.55,3.2):1
   const next=clamp(travel+step/rate,-.14,.338)
   v.addScaledVector(out,next-travel)
   if(Math.abs(step)<.012||next===travel)return
   if(!i)initial=step
   travel=next
 }
}
function place(q,a,s,hand){
 const p=q.p,m=p.slopeMove
 const beat=m.phase+(s===m.side?0:.5)+(hand?0:.375)
 const t=beat-floor(beat),swing=smooth(.60,1,t)
 const lift=a.lift=sin(PI*swing)*q.drive
 // Subtract the travel of the root throughout support. Ease the next
 // step in only after the heel or the wrist has peeled away.
 const along=(hand?1.034:.04)+.30+swing-t
 const wide=s*((hand?.287:.194)+(hand?.088:.048)*lift)
 const v=a.position.copy(forward).multiplyScalar(along).addScaledVector(across,wide)
 surface(q,v)
 v.addScaledVector(out,hand?.046:.086+.18*sin(q.heel)*cos(q.bankSlope))
 // On a bend the local tangent changes under a planted limb. Keep
 // its world point until release, yielding on a sharp pivot.
 const last=a.anchor
 if(a.owner!==m||t<a.t||q.time-a.time>.16||q.time<a.time){
   last.set(p.x+q.ca*v.x-q.sa*v.z,p.y+v.y,p.z+q.sa*v.x+q.ca*v.z)
 }else if(t<.8){
   const dx=last.x-p.x,dz=last.z-p.z
   held.set(q.ca*dx+q.sa*dz,last.y-p.y,q.ca*dz-q.sa*dx)
   v.lerp(held,(1-smooth(.6,.8,t))*(1-smooth(.043,.157,v.distanceTo(held))))
 }
 a.t=t;a.time=q.time;a.owner=m
 v.addScaledVector(out,lift*(hand?.134:.175))
}

export function ascentClip(reach,toe,point){
 return {
   torso(q){
     const m=q.p.slopeMove,k=m.weight
     q.ca=cos(q.p.yaw);q.sa=sin(q.p.yaw)
     // Anticipate the steeper pitch across a gully. At this point
     // the hands may already be on the wall while the boots are low.
     let a=atan(clamp(m.grade,.36,5.5))
     if(m.ground){
       const d=.96*cos(a)
       const rise=m.ground(q.p.x+d*q.sa,q.p.z-d*q.ca)-q.p.y
       if(Number.isFinite(rise))a+=.56*clamp(atan2(rise,d)-a,0,.38)
     }
     q.pitchSlope=a
     q.heel=.306*smooth(.75,1.34,a)
     const b=q.bankSlope=atan(clamp(m.sideGrade||0,-1.6,1.6)*cos(a))
     // Orthonormal frame: uphill, across the hillside, out of the hill.
     forward.set(0,sin(a),-cos(a))
     across.set(cos(b),sin(b)*cos(a),sin(b)*sin(a))
     out.crossVectors(across,forward)
     const holds=q.holds??=[contact(),contact(),contact(),contact()]
     // Braking can stop the root in a single frame. Settle the free
     // limb against the face over several frames without advancing it.
     const drive=smooth(.02,.76,m.speed??q.p.speed??0),dt=q.time-holds[0].time
     q.drive=holds[0].owner===m&&dt>=0&&dt<.16?mix(drive,q.drive,Math.exp(-22*dt)):drive
     place(q,holds[0],-1,false);place(q,holds[1],1,false)
     place(q,holds[2],-1,true);place(q,holds[3],1,true)

     const beat=2*PI*m.phase
     const catchSide=m.side*cos(beat-.14),load=m.side*cos(beat+.46)
     const push=sin(2*beat-.48)*q.drive
     const breath=.008*sin(2.61*q.t)*(1-q.drive)
     const turn=m.turn||0
     // Shift onto the supporting boot. Open the other shoulder for
     // the long reach, then draw the chest in as the elbow folds.
     point.copy(forward).multiplyScalar(.427+.014*push)
       .addScaledVector(out,.467+.021*push+breath)
       .addScaledVector(across,.056*load+.031*turn)
     angle.set(-.146-.039*push,.092*catchSide-.088*turn,.139*catchSide,'ZXY')
     basis.makeBasis(across,forward,out).multiply(twist.makeRotationFromEuler(angle))
     angle.setFromRotationMatrix(basis,'YXZ')
     const {x:tilt,y:yaw,z:roll}=angle
     rot.setFromEuler(angle.set(tilt*.34,-yaw*.39,roll*.44,'XYZ'))
     const ceiling=hipHeight(holds[0].position,holds[1].position,point.x,point.z,rot)
     q.x=mix(q.x,point.x,k)
     q.y=mix(q.y,min(point.y,ceiling),k)
     q.z=mix(q.z,point.z,k)
     q.tilt=mix(q.tilt,tilt,k)
     q.yaw=mix(q.yaw,yaw,k)
     q.roll=mix(q.roll,roll,k)
     q.headPitch=mix(q.headPitch,a-.514+.044*push,k)
     q.headYaw=mix(q.headYaw,-.12*m.side*cos(beat+.83)-.27*turn-.22*b,k)
     q.headRoll=mix(q.headRoll,-.1*load,k)
   },
   feet(q,boot,s){
     const k=q.p.slopeMove.weight,a=q.holds[s<0?0:1],v=a.position
     toe(boot,k,v.x,v.y,v.z,q.pitchSlope-q.heel-.67*a.lift,0)
     boot.rotation.z=mix(boot.rotation.z,q.bankSlope,k)
     // Rise onto the toe on the steepest slopes. Also clear the
     // front and back of the sole as a running foot blends in.
     if(q.p.slopeMove.ground){
       const front=gap(q,axis.set(0,-.086,-.19).applyQuaternion(boot.quaternion).add(boot.position))
       const rear=gap(q,axis.set(0,-.086,.07).applyQuaternion(boot.quaternion).add(boot.position))
       const lift=max(front,rear)
       if(lift>0)boot.position.addScaledVector(out,min(.208,lift))
     }
     // Fan the rising knee outside the forearm on the same side.
     const fan=1.35+.35*cos(2*PI*(a.t+.041))+.10*a.lift
     axis.copy(forward).addScaledVector(across,s*fan)
     q.legX=mix(q.legX,axis.x,k)
     q.legY=mix(q.legY,axis.y,k)
     q.legZ=mix(q.legZ,axis.z,k)
   },
   hands(q,target,s){
     const k=q.p.slopeMove.weight,a=q.holds[s<0?2:3]
     target.lerp(a.position,k)
     // Fingers point up the hill and curl towards the face. Peel the
     // wrist first on recovery. The two thumbs face one another.
     const curl=.21+.52*a.lift
     axis.copy(out).multiplyScalar(s*cos(curl)).addScaledVector(forward,s*sin(curl))
     up.copy(forward).multiplyScalar(-cos(curl)).addScaledVector(out,sin(curl))
     back.copy(across).multiplyScalar(s)
     palm.setFromRotationMatrix(basis.makeBasis(axis,up,back))
     rot.setFromEuler(angle.set(q.handPitch,q.handYaw,q.handRoll,'YXZ')).slerp(palm,k)
     angle.setFromQuaternion(rot,'YXZ')
     q.handPitch=angle.x;q.handYaw=angle.y;q.handRoll=angle.z
     const pull=-.095-.646*cos(2*PI*(a.t-.038))
     axis.copy(across).multiplyScalar(s*(.74+.28*a.lift))
       .addScaledVector(forward,pull).addScaledVector(out,.154)
     q.elbowX=mix(q.elbowX,axis.x,k)
     q.elbowY=mix(q.elbowY,axis.y,k)
     q.elbowZ=mix(q.elbowZ,axis.z,k)
     reach(q,target,s)
   }
 }
}
