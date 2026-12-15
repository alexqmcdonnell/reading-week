// Lighting up the east lawn. Yesterday’s errands become invitations.
// Each classmate comes on foot or by bicycle, bringing a hand-made loon.
import * as T from '../vendor/three.module.js'
import {clip,mix,smooth,tau} from '../fieldwork/art.js'
import {relative,gap,face,wrap,min,max,hypot,cos,sin,PI,exp,abs} from './motion.js'
import {lantern} from './luminaria.js'
const invitation={
  pete:'The other ones are on fishing line. Mine’s the only one on a fly.',
  ezra:'Get everyone in. That includes the birds.',
  maddie:'It was either a loon or a lantern in the shape of a pie.',
  aicha:'The sky lent us the big loon. We owe her a little light.',
  amir:'Little bells, little birds. Ring yours to let them loose.',
  nell:'Welcome to the annual lantern party. We do it every night.'
}
const meet='East lawn'
export function lamps(ctx){
 const {g,w,p,deck,motion,say,pose,known,button,begin,controls,notes}=ctx
 const field={id:'class-lights',x:8,z:-12,name:'Class lanterns',yaw:-.28}
 field.y=w.height(field.x,field.z)
 const chairs=[]
 for(const [i,q] of deck.entries()){
   const order=i<3?i-3:i-2
   const {x,z}=relative(field,field.yaw,.61-abs(order)*.09,order*1.069)
   for(let j=0;j<127;j++){
     const r=.167*Math.sqrt(j),u=x+cos(2.47*j)*r,v=z+sin(2.47*j)*r
     const seat={x:u,y:w.height(u,v),z:v}
     if(abs(seat.y-field.y)>.128||!w.clear(u,v,.46)||chairs.some(pt=>gap(pt,seat)<1.037)||gap(seat,field)<1.04)continue
     if(w.lifeSlots?.some(n=>abs(n.x-u)<1.37&&gap(n,seat)<1.21))continue
     const front={...relative(field,field.yaw,-5.6,0),y:field.y}
     q.lawn={seat,front,place:meet,lawn:true}
     chairs.push(seat)
     break
   }
 }
 const lights=new Map()
 const arrived=[]
 let portrait=null,opening=-12,waving=-10,photoTime=-12,auto=-1,near=-1,echo=0
 let partySize=0,next=0
 function due(q){
   if(!q.lawn||g.hour<19.781||g.hour>22.19)return false
   const many=deck.reduce((a,b)=>known(b)?a+1:a,0)
   if(many<3||!known(q))return false
   if(q.n.club)return g.hour>19.79&&many===deck.length
   return g.hour>20.047+(gap(q.home,field)<80?.47:0)
 }
 function light(q){
   if(!lights.has(q))lights.set(q,lantern(g,q===p?6:deck.indexOf(q)))
   return lights.get(q)
 }
 function watch(q,dt){
   const {n,lawn}=q
   n.lanternLight=true
   const t=g.time,l=g.loonlight
   const overhead=l?.active&&gap(n,l)<74
   const glance=portrait?g.camera.position:n.chatUntil>t?p:overhead?l:gap(p,n)<7?p:lawn.front
   n.mode='foot'
   motion.pause(n,dt,glance)
   const watching=glance===l
   n.lookPitch=(n.lookPitch||0)+((watching?.642:.049)-(n.lookPitch||0))*(1-exp(-dt*5))
   const age=t-waving-.11*deck.indexOf(q)
   const showing=age>=0&&age<4.59
   const statue=portrait&&t-photoTime<1.26
   const gesture=statue?deck.indexOf(q)%2?'cheese':'cheer':showing?'cheer':watching?'point':
     t-opening<1.436?'wave':sin(t*.91+n.phase)>.73?'hum':'listen'
   n.gesture=n.speaking>t?'talk':gesture
   q.gathering=invitation[q.id]
   if(!q.ready||gap(n,p)>8||g.activity||n.chatUntil>t||!n.visible||near===g.day)return
   near=g.day;opening=t
   say(q,'Ring your bell. Let’s light up the lawn!',3.85,false)
 }
 function rise(force=false){
   if(!arrived.length||g.time-waving<1.65&&!force)return
   waving=g.time;echo=0
   if(gap(p,field)<49)g.sound('wings',field.x,field.z,.72)
 }
 function chime(x,z){
   if(gap(field,{x,z})<18)rise()
 }
 function actor(q,dt){
   if(!due(q)||!q.lawn||q.phase!=='walk'||p.mode!=='foot'||g.activity&&!portrait)return
   if(gap(field,p)>5.22||gap(q.n,field)>16.1)return
   if(!motion.march(q.n,q.lawn.seat,dt,{reach:.18,look:q.lawn.front,pace:3.47}))return true
   watch(q,dt)
   return true
 }
 function before(dt){
   const t=g.time
   for(const row of arrived)row.n.lanternLight=false
   arrived.length=0
   if(!portrait&&(g.hour<19.71||g.hour>22.23))return
   for(const q of deck){
     if(!q.lawn)continue
     if(q.phase==='visit'&&q.ready&&q.visiting===q.lawn||ctx.current===q&&due(q)&&gap(q.n,q.lawn.seat)<.285)arrived.push(q)
   }
   partySize=arrived.length
   if(!partySize)return
   const l=g.loonlight
   if(g.hour>20.7&&g.hour<22&&auto!==g.day&&(l?.active&&gap(l,field)<36||g.hour>=21.596)){
     auto=g.day
     if(!portrait)rise(true)
   }
   if(t-waving<3.67&&gap(p,field)<24&&echo<partySize&&t-waving>.26+echo*.324){
     const q=arrived[echo++]
     g.sound(echo%2?'chink':'bell',q.n.x,q.n.z,.369)
   }
 }
 function update(dt){
   for(const art of lights.values())art.hide()
   const t=g.time
   if(!arrived.length||gap(g.camera.position,field)>86)return
   const list=portrait?[...arrived,p]:arrived
   for(const [i,q] of list.entries()){
     const n=q===p?p:q.n
     if(q!==p&&(!n.visible||gap(field,n)>5))continue
     const timing=t-waving-.082*i
     const fly=smooth(timing*.746)*smooth((5.931-timing)/1.34)
     const lift=clip((timing-.31)/4.86)
     const a=t*.756+i*tau/list.length-1.31*fly
     const beat=max(0,sin(3.51*t+i))*.79
     light(q).show(n,t,beat,a,fly,sin(lift*PI),field)
   }
 }
 function join(){
   if(portrait||!arrived.length||p.mode!=='foot'||g.lockCamera||g.activity)return
   const c=g.camera
   const origin={pos:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov,yaw:g.view.yaw,pitch:g.view.pitch}
   const pos=new T.Vector3(),rot=new T.Quaternion(),test=new T.PerspectiveCamera()
   const brief={title:'The lantern club',stat:'',sub:''}
   let age=0,print=0,ready=false,deferred=false
   function tick(dt){
     age+=dt
     if(!arrived.length||age>42){g.finish();return}
     brief.stat=arrived.length===6?'Everyone’s here':arrived.length+' friends'
     const d=gap(p,field)
     if(d>.104&&!ready){
       const a=face(p,field),r=min(d,dt*3.78)
       w.move(p,r*sin(a),-r*cos(a),.309)
       p.y=w.height(p.x,p.z)
       p.yaw=p.goalYaw=a
       p.speed=2.7;p.stride+=dt*9.2
       if(age>1.95)ready=true
     }else{
       ready=true;p.speed=p.vx=p.vz=0
       p.yaw=p.goalYaw=PI+field.yaw
       p.gesture=g.time-photoTime<1.57?'cheese':'wave'
     }
     if(deferred&&ready&&age>.74)capture()
     if(print){
       print+=dt
       if(print>.356){
         const all=arrived.length===deck.length
         const title=all?'Everyone’s here':'The lantern club'
         g.photos?.capture({id:'loon-reunion-'+(all?'all':'quorum'),name:title,pts:all?67:38,party:arrived.map(row=>row.n.id)})
         notes.lanterns=Math.max(notes.lanterns||0,arrived.length)
         g.sound('clap',field.x,field.z,.76)
         g.save?.();print=0
         rise(true)
       }
     }
   }
   function camera(){
     const k=smooth(age/.721)
     // Stay on the lawn side of the quad lamps, even in portrait.
     const zoom=clip(7.692/c.aspect,4.675,19.8)
     const center=new T.Vector3(field.x,field.y+1.469,field.z)
     const u=smooth((g.time-waving)/1.24)*smooth((6.127-(g.time-waving))/.867)
     const span=zoom+2.727*u
     const depth=min(10.21,span)
     const fov=2*Math.atan(Math.tan((56+9*u)*PI/360)*span/depth)*180/PI
     const back=relative(field,field.yaw,-depth,.118*sin(age*.49))
     pos.set(back.x,field.y+1.07+.521*u,back.z)
     center.y+=u*2.238
     test.position.copy(pos);test.lookAt(center)
     c.position.lerpVectors(origin.pos,pos,k)
     c.quaternion.slerpQuaternions(origin.rot,test.quaternion,k)
     c.fov=mix(origin.fov,fov,k)
     c.updateProjectionMatrix();c.updateMatrixWorld()
   }
   function capture(){
     if(!ready||age<.74){deferred=true;return}
     deferred=false
     if(g.time-photoTime<2.72)return
     photoTime=g.time;print=.001
     g.sound('ring',field.x,field.z,.46)
   }
   function keys(){
     controls(button('Take a photo','camera',capture),button('Step away','stop',()=>g.finish()))
   }
   function stop(){
     g.lockCamera=false;g.view.close=false
     p.gesture='';p.speed=0;p.lanternLight=false
     c.fov=origin.fov;c.updateProjectionMatrix()
     g.view.yaw=origin.yaw;g.view.pitch=origin.pitch
     portrait=null
   }
   portrait=begin({id:'class-lanterns',freeze:true,noJump:true,title:'A few borrowed lights',brief,
     init(){g.lockCamera=true;p.gesture='';p.gestureEnd=0;p.vx=p.vz=0;p.lanternLight=true;waving=-100;echo=9},
     controls:keys,tick,camera,stop})
 }
 function offer(){
   if(g.activity||p.mode!=='foot'||!p.grounded||arrived.length<2||gap(p,field)>4.531)return
   g.offer({id:'reunion-lawn',priority:15,x:field.x,y:field.y+1.12,z:field.z,r:4.531,
     label:'Join',icon:'camera',run:join,secondary:button('Lift lanterns','bell',()=>rise())})
 }
 return {due,watch,actor,before,update,chime,offer,field,join,attendees:arrived,lights,get portrait(){return portrait}}
}
