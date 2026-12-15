// Carry a resting pose into a greeting, a glance or the first stride.
// An external handhold (e.g. climbing, the oar or a friend's palm)
// always goes straight to its own solver. All coordinates are local.
// Only neighbours near enough to see fingers keep the extra samples.
import {core,head,limbs} from './outfits.js'
import {Quaternion} from '../vendor/three.module.js'
import {abs,atan2,clamp,min,vec} from './sculpt.js'
import {ease} from './acting.js'
const loose=new Set(['','talk','wave','hello','cheer','peace','point','think','hands'])
function hand(){
 return {point:vec(),rot:new Quaternion(),pole:vec(),prev:vec(),bend:vec(),since:-1}
}
function packet(){
 return {time:-1,body:vec(),head:new Quaternion(),turn:new Quaternion(),left:hand(),right:hand(),elbow:vec()}
}
export function handoff(rig,p,dt,t,gesture,waiting){
 const speed=p.speed||0
 if(!(dt>0)||p.mode!=='foot'||p.distance>25||!loose.has(gesture)||p.highFive||p.umbrella||
    p.held||p.holdLeft||p.holdRight||p.dismount||p.gliding||p.glide||p.helm||p.pullUp||
    p.dive||p.sportPose||p.pet||p.climb||p.slopeMove||p.boardBoat||p.knots?.kind||p.aside||p.slide>.001||p.longJump||p.bound){
   if(rig.carryPose)rig.carryPose.time=-1
   return null
 }
 const actor=p.id??p
 const walking=speed>.111||p.grounded===false
 const h=rig.carryPose??=packet()
 const fresh=h.person!==actor||t<=h.time||t-h.time>.166||h.time===-1||abs(h.x-p.x)+abs(h.z-p.z)>1.63
 h.x=p.x;h.z=p.z
 const posing=waiting?.factor||0,intent=waiting?.intent||''
 h.sudden=!fresh&&(h.walk!==walking||h.gesture!==gesture||h.intent!==intent||h.fidget-posing>.18)
 if(fresh){
   h.left.since=h.right.since=h.begin=-1
   h.fresh=true
 }else{
   h.fresh=false
   if(h.sudden){
     h.begin=t-min(dt*.61,.026)
     h.former=h.walk!==walking
     h.body.copy(rig.bones[core].position)
     h.turn.copy(rig.bones[core].quaternion)
   }
 }
 h.walk=walking;h.air=p.grounded===false;h.dt=dt;h.time=t;h.person=actor;h.gesture=gesture;h.fidget=posing;h.intent=intent
 return h
}
export function easeBody(h,body){
 if(h.begin<0)return
 const t=h.time-h.begin
 if(t>.126){h.begin=-1;return}
 const weight=1-ease(t/(h.former?.066:.102))
 if(weight>0){
   // Cap correction at the hips rather than slowing a launch
   // or interfering with the compression on the next landing.
   const y=body.position.y
   body.position.lerp(h.body,weight)
   body.position.y=clamp(body.position.y,y-.034,y+.061)
 }
 body.quaternion.slerp(h.turn,1-ease(t/.117))
}
export function easeHead(h,face){
 if(!h.fresh){
   const step=h.dt*4.83
   const gap=face.quaternion.angleTo(h.head)
   if(gap>step)face.quaternion.slerp(h.head,1-step/gap)
 }
 h.head.copy(face.quaternion)
}
export function easeHand(h,s,palm,ex,ey,ez){
 const a=s===1?h.right:h.left
 if(h.sudden){
   a.point.copy(palm.position);a.rot.copy(palm.quaternion)
   a.pole.copy(a.prev);a.since=h.begin
   a.duration=0
 }
 h.elbow.set(ex,ey,ez)
 return a
}
export function finishHand(h,s,a,palm){
 const progress=h.time-a.since
 const elbow=h.elbow
 if(a.since>=0){
   const end=palm.position
   if(!a.duration){
     const span=min(1,a.point.distanceTo(end))
     a.duration=h.air&&span<.11?.001:h.air?.172+.034*span:h.walk?.103+.099*span:.121+.138*span
     a.arc=.88*min(1,abs(end.y-a.point.y))
   }
   const remain=1-ease(progress/a.duration)
   if(remain>0){
     const arc=a.arc*remain*(1-remain)
     end.lerp(a.point,remain)
     end.z-=arc*.691
     end.x+=arc*.358*s
     elbow.lerp(a.pole,remain)
     palm.quaternion.slerp(a.rot,remain)
   }else a.since=-1
 }
 a.prev.copy(elbow)
 a.rate=h.fresh?0:(h.walk?16:9.71)*h.dt
}

// As a palm travels close past its shoulder two almost-equivalent
// elbow solutions can exchange sides. Carry the previous elbow around
// the new reach axis so the solver never snaps across that singularity.
const lateral=vec()
export function turnElbow(a,direction,bend){
 const u=a.bend
 if(a.rate){
   u.addScaledVector(direction,-direction.dot(u))
   if(u.lengthSq()>.0001){
     u.normalize()
     const along=bend.dot(u)
     if(along<Math.cos(a.rate)){
        const across=lateral.crossVectors(u,bend).dot(direction)
        const theta=clamp(atan2(across,along),-a.rate,a.rate)
        bend.copy(u).applyAxisAngle(direction,theta)
     }
   }
 }
 u.copy(bend)
}

// On a hoist the grip passes directly beneath the shoulder. Keep
// a separate pair of elbow directions for these inverted reaches.
export function climbingElbow(rig,p,s,dt,t,upper,lower,catching){
 const a=s>0?(rig.climbRight??={bend:vec()}):(rig.climbLeft??={bend:vec()})
 a.rate=p===a.p&&t>a.t&&t-a.t<.138?min(.9,dt*19):0
 if(!a.rate&&catching){
   a.bend.subVectors(lower.position,upper.position)
   a.rate=min(.78,dt*18)
 }
 a.p=p;a.t=t
 return a
}

// A catch can begin on either diagonal of a running leap. Use the
// actual last reach as the starting point, never a reconstructed frame
// from the new vertical velocity. Carry the crest into the first stride
// when the climber releases. All other gait frames remain procedural.
const joints=[core,head,...limbs.flatMap(l=>[l.hand,l.foot])]
export function catchPose(rig,p,t,dt,climbing){
 const a=rig.catchPose??={bones:[]}
 const root=rig.root.position
 const reset=a.person!==p||t-a.time>.149||!(t>a.time)||p.mode!=='foot'||!dt||
   abs(root.x-p.x)+abs(root.z-p.z)+abs(root.y-p.y)>1.68
 a.person=p;a.time=t
 if(reset)a.active=false
 else if(a.on!==climbing){
   for(const i of joints){
     const j=rig.bones[i],k=a.bones[i]??={at:vec(),rot:j.rotation.clone(),turn:new Quaternion()}
     k.at.copy(j.position);k.rot.copy(j.rotation);k.turn.copy(j.quaternion)
   }
   a.begin=t-min(.023,dt*.5);a.active=true
 }
 a.on=climbing
 if(!a.active)return
 a.weight=climbing?(p.climb.over>0?0:1-p.climb.grip):1-ease((t-a.begin)/.112)
 if(!(a.weight>0)){a.active=false;return}
 return a
}
