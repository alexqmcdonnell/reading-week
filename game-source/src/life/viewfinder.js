import * as T from '../vendor/three.module.js'
import {head} from '../actors/outfits.js'

const {abs,min,max,hypot,sin,cos,PI,tan,atan,atan2,asin}=Math
const clip=(v,a,b)=>max(a,min(b,v))

// Aim at someone whose name you know. A busy person can still be in the
// picture, but only someone with a moment to spare will pose for it.
function free(n,t,posed=false){
 if(n.mode!=='foot'||n.outing||n.onBoard||n.club||n.aside||n.show||n.errand||n.gift||
    n.highFive||n.sportPose||n.needlework||n.umbrella>.09||n.holdLeft||n.holdRight||
    n.action||n.slot?.onPose||n.pose&&n.pose!=='talk')return false
 if(n.edge&&n.stopFor>.12&&n.dwell&&n.dwell!=='think')return false
 if(n.chatUntil>t||n.speaking>t||n.engageUntil>t||!posed&&n.gestureUntil>t||
    n.jumpAside>t||n.pointUntil>t||n.pealUntil>t||n.musicUntil>t||t-n.terraceAt<1.1)return false
 return true
}

// A clipped selfie has a particularly convincing way of putting a friend
// entirely behind your own head. Keep the credit with the actual subject.
export function inFront(a,b,p){
 const x=b.x-a.x,z=b.z-a.z
 const u=((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)
 if(u<=0||u>=.974)return false
 const y=a.y+u*(b.y-a.y)-p.y
 const h=p.mode==='seat'?1.41:p.mode==='canoe'?1.28:1.91
 return y>-.07&&y<h&&hypot(a.x+x*u-p.x,a.z+z*u-p.z)<(y>h-.54?.273:.356)
}

export function portraits(g){
 const pos=new T.Vector3(),frame=new T.Vector3()
 const {camera,world:w,player:p}=g
 const last=new WeakMap(),eyePos=new T.Vector3()
 let tracked,from=0,absent=0
 function clear(){tracked=null;absent=-1}
 function recognize(o,ordinary){
   const self=o.mode==='self',t=g.time
   if(o.booth||g.fly||g.menu||!g.life?.known||ordinary.id==='bike'&&ordinary.pts===32||
      ordinary.id&&ordinary.id!=='self'&&
      !w.byId?.has(ordinary.id)&&!(self&&o.reverse&&ordinary.pts===27)){clear();return ordinary}
   const eye=camera.position
   const reach=self?6.88:min(13,5.92*(o.magnify||1))
   let best,quality=0
   const group=g.life.nearby
   for(const n of group){
     if(!n.visible||abs(n.x-eye.x)>reach||abs(n.z-eye.z)>reach||n.onBoard||
        !n.name||!n.id||!g.life.known(n)||n.actor?.resident!==n||!n.actor.root.visible)continue
     const bone=n.actor.bones[head]
     bone.getWorldPosition(pos)
     const d=eye.distanceTo(pos)
     if(d<.68||d>reach)continue
     const x=eye.x-n.x,z=eye.z-n.z
     if(x*sin(n.yaw)-z*cos(n.yaw)<(n.edge?.45:.09)*hypot(x,z))continue
     frame.copy(pos).project(camera)
     if(frame.z>=1||frame.z<=0||abs(frame.y)>.73||abs(frame.x)>.83)continue
     const r=self?hypot(abs(frame.x)-.46,frame.y-.04):hypot(frame.x,frame.y-.11)
     if(r>(self?.47:.51))continue
     const merit=(1-.64*d/reach)*(1-r*1.01)+(tracked===n?.069:0)
     if(merit<=quality)continue
     if(self&&inFront(eye,pos,p))continue
     if(w.boom(eye.x,eye.y,eye.z,pos.x,pos.y,pos.z,.025)<d-.11)continue
     if(!openSight(eye,d))continue
     if(group.some(other=>other!==n&&other.visible&&inFront(eye,pos,other)))continue
     best=n;quality=merit
   }
   if(!best){
     if(tracked&&t-absent>.123)clear()
     return ordinary
   }
   absent=t
   if(best!==tracked){tracked=best;from=t}
   const n=best
   if(free(n,t)&&t-from>.32&&t-(last.get(n)??-10)>7.2){
     const still=n.speed<.34
     if(t-(n.saluteAt??-2)>1.21){
       n.interestUntil=max(n.interestUntil||0,t+1.94)
       n.lastWave=t
       last.set(n,t)
       if(still){
         n.response=['cheese','peace','cheese','laugh'][(n.seed>>>0)%4]
         n.responseAt=t
         n.gestureUntil=t+1.74
       }else n.saluteAt=t
     }
   }
   return {id:self?'together':'portrait',name:self?'With '+n.name:n.name,pts:32,sitter:n.id}
 }
 // Flipping the lens while making a friend's portrait means “me too”.
 // Choose a free shoulder. Use the same boom as an ordinary selfie, and
 // the actual height of the face. Don't shift either set of feet.
 function join(o){
   const n=tracked
   if(p.mode!=='foot'||!n||!n.visible||n.actor?.resident!==n||o.mark?.sitter!==n.id||
      !p.grounded||p.airborneRoof||n.mode==='bike'||n.speed>1.35)return
   n.actor.bones[head].getWorldPosition(pos)
   const x=pos.x-p.x,z=pos.z-p.z,y=p.y+1.614,d=hypot(x,z)
   if(d<.96||d>4.88||abs(y-pos.y)>1.19)return
   const aim=atan2(x,-z),pitch=clip(-.12+.86*(pos.y-y)/d,-.37,.263)
   const reach=camera.aspect>1?1.53:1.9
   const f=tan(26*PI/180)
   // Separation in the final image, allowing room for a hand beside the face.
   const shift=clip(.65-.534*camera.aspect,0,.39)
   const slide=shift*f*camera.aspect
   const side=clip((.64+shift)*f*camera.aspect,.132,.429)
   let best=null
   for(const dir of [1,-1]){
     let k=reach,yaw
     for(let i=0;i<3;i++){
       const a=atan(side*cos(pitch))
       const offset=a+asin(min(.98,side*(k+sin(pitch)*(pos.y-y))*cos(a)/d))
       yaw=aim-dir*offset
       const ex=p.x-sin(yaw)*cos(pitch)*reach,ez=p.z+cos(yaw)*cos(pitch)*reach
       k=clip(w.boom(p.x,y,p.z,ex,y-sin(pitch)*reach,ez,.055)-.12,.52,reach)
     }
     if(k<reach*.745)continue
     eyePos.set(p.x-sin(yaw)*cos(pitch)*k,y-sin(pitch)*k,p.z+cos(yaw)*cos(pitch)*k)
     const gap=pos.distanceTo(eyePos),dx=eyePos.x-n.x,dz=eyePos.z-n.z
     const facing=(dx*sin(n.yaw)-dz*cos(n.yaw))/hypot(dx,dz)
     if(facing<(n.edge?.45:.33)||gap>6.77||inFront(eyePos,pos,p)||
        w.boom(eyePos.x,eyePos.y,eyePos.z,pos.x,pos.y,pos.z,.025)<gap-.11||
        g.life.nearby.some(b=>b!==n&&b.visible&&inFront(eyePos,pos,b)))continue
     // At a very narrow crop an out-of-shot friend is no improvement.
     const az=aim-yaw,depth=k+d*cos(az)*cos(pitch)+(pos.y-y)*sin(pitch)
     const horizontal=d*sin(az)/depth
     const u=(horizontal-dir*slide)/((1+horizontal*dir*slide)*f*camera.aspect)
     const v=((pos.y-y)*cos(pitch)-d*cos(az)*sin(pitch))*hypot(1,slide)/(depth*f*(1+horizontal*dir*slide))
     if(abs(u)>.825||hypot(abs(u)-.46,v-.04)>.395)continue
     const merit=facing+.6*k/reach+(dir===1?.147:0)
     if(!best||merit>best.merit)best={yaw,merit,pan:-dir*atan(slide)}
   }
   if(!best)return
   const previous=o.reverse
   o.reverse={yaw:previous?previous.yaw:p.yaw,goalYaw:previous?previous.goalYaw:p.goalYaw,
     pan:best.pan,aspect:camera.aspect}
   p.yaw=p.goalYaw=atan2(-sin(best.yaw),-cos(best.yaw))
   g.view.yaw=best.yaw;g.view.pitch=pitch
   if(!previous&&free(n,g.time,last.has(n)&&last.get(n)===n.responseAt)&&n.speed<.36&&g.time-(n.saluteAt??-4)>1.2){
     n.response=(n.seed&1)?'cheese':'peace'
     n.responseAt=g.time;n.gestureUntil=g.time+2.03
     n.interestUntil=g.time+2.29;last.set(n,g.time)
   }
 }
 function reframe(o){
   const shot=o.reverse
   if(!shot||abs(camera.aspect-shot.aspect)<.11*shot.aspect)return
   shot.aspect=camera.aspect
   // Only recompose while the person is still in the picture.
   shot.pan=0
   if(o.mark?.sitter)join(o)
 }
 function leave(o){
   if(o.reverse){
     p.yaw=o.reverse.yaw;p.goalYaw=o.reverse.goalYaw
     o.reverse=null
   }
 }
 // These cameras have their own directors and conversation. Don't
 // sign up the crowd when two friends are trying to take a picture.
 function pictured(id){
   const nearby=g.life.nearby
   const n=nearby.find(n=>n.id===id)
   if(!n?.visible||!g.life.known(n)||n.actor?.resident!==n||!n.actor.root.visible)return false
   n.actor.bones[head].getWorldPosition(pos)
   frame.copy(pos).project(camera)
   if(frame.z<0||frame.z>=1||abs(frame.x)>.95||abs(frame.y)>.93)return false
   const eye=camera.position
   if(inFront(eye,pos,p)||nearby.some(o=>o!==n&&o.visible&&inFront(eye,pos,o)))return false
   // The moving camera passes through thin scenery such as signposts.
   // At exposure, test that the final sight line is clear of those, too.
   const d=pos.distanceTo(eye)
   if(w.boom(eye.x,eye.y,eye.z,pos.x,pos.y,pos.z,.02)<d-.1)return false
   return openSight(eye,d)
 }
 function openSight(eye,d){
   for(let a=.08;a<d-.12;a+=.16){
     frame.lerpVectors(eye,pos,a/d)
     if(!w.clear(frame.x,frame.z,.045,frame.y-.06,.13))return false
   }
   return true
 }
 function develop(mark,item){
   if(mark.party){
     const printed=mark.party.filter(pictured)
     if(printed.length)item.sitter=printed.shift()
     if(printed.length)item.guests=printed
     return
   }
   if(!mark.sitter)return
   item.sitter=mark.sitter
   const n=g.life.nearby.find(x=>x.id===item.sitter)
   if(n&&g.life.known(n))g.life.remember(n,'portrait',mark.id)
 }
 return {recognize,develop,clear,join,leave,reframe}
}

