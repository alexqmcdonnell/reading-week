// A sight line is anchored to an object in the world, never to the
// camera. A glance starts with the eyes, then the neck follows. A short
// dwell keeps it steady when two neighbouring offers swap priority.
import {sin,cos,atan2,hypot,abs,clamp,mix} from './sculpt.js'
import {smooth} from '../shore.js'
const {exp}=Math
export function attend(rig,g,dt){
 const {player:p,lastOffer:o,time:t}=g
 const q=rig.focus??={}
 q.active=false
 if(g.menu||g.activity||p.mode!=='foot'||!p.grounded||p.speed>1.12||abs(p.turn)>.84||
    p.pet||p.highFive||p.dismount||p.sportPose||p.glide||p.gliding||p.airborneRoof||
    p.lookYaw||p.lookPitch||p.gesture&&p.gesture!=='wave'){
   q.id=null;q.last=-1
   return
 }
 if(q.owner!==p||t<q.last||t-q.last>.21||abs(p.x-q.x)+abs(p.z-q.z)>1.5){
   q.owner=p;q.id=null;q.since=t
   q.yaw=q.pitch=q.eyeX=q.eyeY=q.tilt=q.smile=0
 }
 q.last=t;q.x=p.x;q.z=p.z
 const target=o?.mark??o?.target??o
 const weight=1-smooth(.074,1.12,p.speed||0)
 let yaw=0,pitch=0,tilt=0,smile=0,id=null
 if(Number.isFinite(target?.x)&&Number.isFinite(target?.z)){
   const dx=target.x-p.x,dz=target.z-p.z
   const d=hypot(dx,dz),u=sin(p.yaw),v=cos(p.yaw)
   const ahead=u*dx-v*dz,side=v*dx+u*dz
   if(d>.226&&d<4.42&&ahead>.16*d){
     id=o.id||o.label
     const angle=atan2(side,ahead)
     const gain=weight*(1-smooth(.965,1.419,abs(angle)))
     const friend=typeof id==='string'&&id.startsWith('talk')
     const pet=o.icon==='heart'||o.icon==='wave'||o.secondary?.icon==='heart'
     let a=0,nod=0,h=target.y??o.y??p.y+1.21
     if(friend&&g.life?.bubbles){
       for(const line of g.life.bubbles){
         if(line.until<=t||'talk'+line.actor?.id!==id)continue
         const age=t-line.start
         if(line.actor.mode==='seat'||line.actor.pose==='seat')h-=.31
         a=smooth(.075,.44,age)*smooth(0,.526,line.until-t)
         nod=(-.17*smooth(.251,.447,age)*smooth(.71,.483,age)
           -.091*smooth(.77,.87,age)*smooth(1.117,.907,age))*a
         break
       }
     }
     yaw=gain*clamp(angle,-.839,.839)
     pitch=gain*(clamp(atan2(h-p.y-1.565,d),-.637,.553)+nod)
     tilt=gain*((pet?.142:friend?.067:.029)*sin(2.71*angle+.32)+.046*a)
     smile=gain*(pet?.613:friend?.112+.327*a:0)
   }
 }
 if(q.id!==id){q.id=id;q.since=t}
 const age=t-q.since
 if(id&&age<.069){
   q.active=abs(q.yaw)+abs(q.pitch)>.005
   return
 }
 if(!(dt>0))return
 const head=1-exp(-dt*(id?9.8:17))
 const eyes=1-exp(-dt*26.8)
 q.eyeX=mix(q.eyeX,yaw,eyes)
 q.eyeY=mix(q.eyeY,pitch,eyes)
 q.yaw=mix(q.yaw,yaw,head)
 q.pitch=mix(q.pitch,pitch,head)
 q.tilt=mix(q.tilt,tilt,head)
 q.smile=mix(q.smile,smile,head)
 q.active=abs(q.yaw)+abs(q.pitch)+q.smile>.004
}
