// Finch House • the northeast window. The clock advances while the sun,
// weather and company continue their usual rounds. Free to get up early.
import * as T from '../vendor/three.module.js'
import {constellation} from '../rooms/starflight.js'
import {follow} from '../pursuit.js'
import {resetMotion} from '../motion.js'
import {mix,smooth,clamp} from '../shore.js'
const {sin,cos,PI,max,min,hypot,abs,floor}=Math
const vector=()=>new T.Vector3()
const dawn=7+16/60
const overnight=h=>h>=19||h<6.5

export function room(g,b){
 const {view:v,camera:c,player:p,input:i}=g
 const root=new T.Group()
 root.name='At the window'
 root.position.set(b.x,b.y,b.z)
 g.scene.add(root)
 let q=null,mobile
 const from=vector(),eye=vector(),target=vector()
 const rotation=new T.Quaternion()
 function accessible(){
   return !g.activity&&p.mode==='foot'&&p.grounded&&!p.gliding&&
     abs(p.y-b.y)<.35&&abs(p.x-b.x-10.83)<1.79&&p.z-b.z< -5.067&&p.z-b.z> -8.59
 }
 function begin(sleep){
   if(q||!accessible())return
   const book=!sleep&&g.profile.notes.book
   const night=overnight(g.hour)
   const duration=sleep?(night?4.92:2.94):Infinity
   const point={x:p.x,z:p.z,yaw:p.yaw,angle:v.yaw,pitch:v.pitch}
   const act={id:'window',exclusive:true,freeze:true,winding:sleep,stop}
   if(!g.begin(act))return
   q={sleep,book,duration,night,start:g.time,point,act,fov:c.fov,
      hour:g.hour,day:g.day,span:night?(dawn+24-g.hour)%24:2}
   g.lockCamera=g.lockPlayer=true
   from.copy(c.position);rotation.copy(c.quaternion)
   const yaw=sleep?PI*.5:book?PI:-.329
   const pose=book?'read':sleep?'':'hum'
   Object.assign(p,{x:b.x+(sleep?10.695:10.844),z:b.z-7.55,y:b.y,
     mode:'seat',seatHeight:.568,windowSeat:true,yaw,goalYaw:yaw,speed:0,
     vx:0,vy:0,vz:0,lean:0,pitch:0,run:0,turn:0,nap:0,stretch:0,
     gesture:pose,gestureEnd:0,lookPitch:0,lookYaw:0,grounded:true})
   v.close=false
   g.sound(book?'page':'cloth')
   return true
 }
 function stop(){
   if(!q)return
   const {point,fov}=q
   q=null
   c.fov=fov;c.updateProjectionMatrix()
   Object.assign(p,{x:point.x,z:point.z,y:b.y,yaw:point.yaw,goalYaw:point.yaw,
     mode:'foot',windowSeat:false,seatHeight:.459,nap:0,stretch:0,
     gesture:'',gestureEnd:0,lookPitch:0,lookYaw:0})
   v.yaw=point.angle;v.pitch=point.pitch
   g.lockCamera=g.lockPlayer=false
   resetMotion(g)
   follow(g,0,true)
 }
 function before(dt){
   if(!q)return
   const {sleep,book,start,duration,night}=q
   const age=g.time-start
   const remaining=duration-age
   if(age>.42&&(hypot(i.x,i.z)>.35||i.jump)){
     g.finish();return
   }
   if(sleep){
     const down=smooth(.079,.492,age),up=smooth(.561,1.043,remaining)
     p.nap=down*up
     p.stretch=sin(PI*smooth(.074,.704,remaining))
     const part=smooth(.343,duration-1.004,age)
     const hour=q.hour+part*q.span
     g.day=q.day+floor(hour/24);g.hour=hour%24
     if(remaining<.788&&!q.rang){
       q.rang=true
       g.sound(night?'ring':'page')
     }
     if(remaining<=0){g.finish();return}
   }else{
     if(q.turnAt!=null)p.yaw=mix(PI,2*PI-.329,smooth(0,.583,g.time-q.turnAt))
     p.lookPitch=book?-.043+.031*cos(age*1.01):.332+.1*cos(age*.422)
     p.lookYaw=book?.059*sin(age*.923):.378*sin(age*.581)
   }
   // A close, low angle keeps the quilt, face and ticking alarm in
   // frame with enough headroom for the morning stretch on a phone.
   const narrow=clamp((1.201-c.aspect)*1.421)
   const rise=smooth(.13,1.14,age)
   const wind=smooth(.18,duration===Infinity?5:duration,age)
   if(sleep){
     eye.set(11.978+.433*narrow-1.024*wind,2.084+.517*rise,-5.364+.623*narrow)
     target.set(10.572,.881+.359*(1-p.nap),-7.536)
   }else if(book){
     eye.set(12.368+.21*narrow-.781*wind,1.827+.21*rise,-5.747+.517*narrow)
     target.set(10.783,1.179,-7.455)
   }else{
     eye.set(11.921-.617*wind,1.716+.14*rise,-5.498+.581*narrow)
     target.set(10.414,2.175,-7.742)
   }
   eye.add(root.position);target.add(root.position)
   const enter=smooth(0,.516,g.time-(q.turnAt??q.start))
   c.position.copy(eye);c.lookAt(target)
   c.quaternion.slerp(rotation,1-enter)
   c.position.lerp(from,1-enter)
   c.fov=mix(q.fov2??q.fov,(sleep?44:book?44:61)+narrow*15,enter)
   c.updateProjectionMatrix()
 }
 function offer(){
   if(q){
     const secondary=q.sleep?null:{icon:'stars',label:q.book?'Daydream':'Spin',run(){
       if(!q)return
       if(q.book){
         q.book=null;q.turnAt=g.time
         from.copy(c.position);rotation.copy(c.quaternion);q.fov2=c.fov
         p.gesture='hum'
         g.sound('page')
       }else{
         mobile?.spin(6.3)
         g.sound('gear')
       }
     }}
     g.offer({id:'window-up',icon:'seat',label:q.sleep?'Wake up':'Get up',priority:36,run:g.finish,secondary})
   }else if(accessible()){
     const night=overnight(g.hour)
     g.offer({id:'finch-window',label:night?'Sleep till dawn':'Catnap · 2 h',icon:'clock',priority:12,
       x:b.x+10.806,y:b.y+.889,z:b.z-7.114,r:2.04,run:()=>begin(true),
       secondary:{label:g.profile.notes.book?'Read in bed':'Daydream',icon:g.profile.notes.book?'book':'stars',run:()=>begin(false)}})
   }
 }
 function update(dt=0){
   const eye=c.position
   root.visible=!!q||abs(eye.y-b.y)<7&&hypot(eye.x-b.x-10.33,eye.z-b.z+7.76)<17.6
   if(root.visible){
     mobile??=constellation(g,root)
     mobile.update(dt,q)
   }
 }
 return {root,update,before,offer,begin,get active(){return !!q}}
}
