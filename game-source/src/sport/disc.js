// Cider Press Disc Golf. Three independent holes and a practice green
// at every basket. Choose a line in your own time, play where it falls.
import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix,wrap,heading,gap,relative,flight,flightAt} from './flight.js'
import {halt,nearby,stance,pathTo,runner} from './fairway.js'
import {impact} from './earshot.js'
import {drawShot,throwDistance} from './draw.js'
import {hands,launchPoint,saucer} from './saucer.js'
const {cos,sin,min,max,exp,PI,hypot,abs,sqrt,round}=Math
const glide=(a,b,f,dt)=>mix(a,b,1-exp(-dt*f))
function lens(g){
 const c=g.camera,w=g.world,p=g.player
 const pos=new T.Vector3(),aim=new T.Vector3(),target=new T.Vector3(),eye=new T.Vector3()
 const pose=new T.Object3D()
 let started=false
 function shot(a,b,fov,dt,rate,guard){
   pos.set(a.x,a.y,a.z);aim.set(b.x,b.y,b.z)
   const h=guard||aim
   const d=hypot(pos.x-h.x,pos.z-h.z,pos.y-h.y)
   if(d>.351){
     const clear=w.boom(h.x,h.y,h.z,pos.x,pos.y,pos.z,.156)
     if(clear<d-.021){
       const f=clamp((clear-.133)/d,.269,1.)
       pos.set(mix(h.x,pos.x,f),mix(h.y,pos.y,f),mix(h.z,pos.z,f))
     }
   }
   pos.y=max(pos.y,w.height(pos.x,pos.z)+.422)
   pose.position.copy(pos);pose.lookAt(aim)
   pose.rotateY(PI)
   const k=started?1-exp(-dt*rate):1
   c.position.lerp(pos,k)
   c.quaternion.slerp(pose.quaternion,k)
   c.fov=mix(c.fov,fov,k)
   c.updateProjectionMatrix()
   started=true
 }
 function overShoulder(s,dt){
   const yaw=s.yaw,thin=c.aspect<1
   const draw=s.coil*.97
   const release=s.mode==='wind'?smooth(s.age/(s.windUp*(.56-s.coil))):0
   const narrow=clamp((.72-c.aspect)*3)
   const shoulder=(thin?.735-.333*narrow:.982)+(thin?.19:1.03)*draw+(thin?.313:1.157)*release
   const reach=(thin?3.19+.471*narrow:2.677)-(thin?.176:.46)*release
   const a=relative(p,yaw,shoulder,-reach)
   const ahead=mix(min(8,1.91+.687*s.range),.3,release)
   const b=relative(s.lie,yaw,.063,ahead)
   a.y=p.y+(thin?2.726:2.47)-.49*release-.41*draw
   const ratio=clamp((s.range-2.93)/21)
   b.y=mix(s.lie.y,w.height(b.x,b.z),.671)+mix(.893+.63*ratio,1.141,release)
   const guard=relative(p,yaw,0,.32)
   guard.y=p.y+1.451
   shot(a,b,thin?67:52,dt,s.age<.34?9.24:15.7,guard)
 }
 function chase(s,dt){
   const t=s.progress,q=flightAt(s.shot,t),course=s.row.basket
   const thin=c.aspect<1
   const d=gap(q,course)
   const yaw=s.yaw+wrap(heading(s.lie,course)-s.yaw)*smooth(t*.831)
   const gate=smooth((6.73-d)/5.06)
   const fall=s.mode==='fall'?smooth(s.age):0
   const result=s.mode==='result'?smooth(s.age*.638):0
   const az=yaw+.38*gate+.719*result-.24*fall
   const look=relative(q,yaw,0,1.36*(1.-gate))
   const cam=relative(q,az,mix(.169,.713,gate),-(thin?3.32:2.88)+gate*.45+result*.71-fall*.78)
   const ground=w.height(q.x,q.z)
   cam.y=max(ground+1.55,q.y+1.193+smooth(t*1.889)*.26)-.431*gate-.399*result+.691*fall
   const later=flightAt(s.shot,min(s.shot.end,t+.127))
   look.y=mix(q.y,later.y,.37)+.186+.201*gate+.097*result
   look.y=max(ground+.169,look.y)
   const guard={x:q.x,y:q.y+.218,z:q.z}
   const fov=(thin?72:57)-8*gate-7*result
   // Give the chains their own close-up, then widen into a two-shot.
   // Solve the included angle for this camera's actual horizontal field
   // of view. Portrait phones need more space around the centre post.
   const marshal=s.row.marshal
   if(result&&marshal?.visible){
     const centred=smooth((s.age-.357)/1.246)
     const radius=thin?clamp(1.629/c.aspect,2.351,3.894):1.997
     const from=yaw+.38*gate+.719*result-Math.atan2(.713,thin?2.87-.71*result:2.43-.71*result)
     const dir=heading(course,marshal),delta=wrap(dir-yaw-.716)
     const side=delta<0?-1:1
     const half=clamp(Math.atan(.417*c.aspect*Math.tan(fov*PI/360)),.097,.279)
     const full=half*2+Math.asin(clamp(radius/Math.max(.1,gap(course,marshal))*sin(half*2),0,.637))
     const arc=wrap(dir-from-side*full)
     if(abs(delta)<1.388&&centred>0){
       const a=from+arc*centred
       const centre={x:mix(q.x,course.x,centred),z:mix(q.z,course.z,centred)}
       const reach=mix(gap(cam,q),radius,centred)
       const perch=relative(centre,a,0,-reach)
       const glance=relative(perch,a+side*half*centred,0,reach)
       cam.x=perch.x;cam.z=perch.z
       look.x=glance.x;look.z=glance.z
       cam.y=max(cam.y,w.height(cam.x,cam.z)+.918)
     }
   }
   shot(cam,look,fov,dt,gate>.5?13:15,guard)
 }
 function followRun(s,dt){
   const mobile=c.aspect<1
   const a=relative(p,p.yaw,.337,-(mobile?4.117:4.83))
   const b=relative(p,p.yaw,.078,1.824)
   a.y=p.y+2.784;b.y=p.y+.842
   shot(a,b,mobile?72:61,dt,6.61,{x:p.x,y:p.y+1.411,z:p.z})
 }
 function fairArc(s){
   // A straight camera trip back can intersect the trunk the throw
   // just skirted. Find a shallow, clear arc on the played side.
   const q=s.arc,eye=q.from
   const destination=relative(p,q.yaw,.216,-4.301)
   const dx=destination.x-eye.x,dz=destination.z-eye.z
   const d=max(1,hypot(dx,dz)),nx=dz/d,nz=-dx/d
   const trees=[]
   for(const t of g.grove?.trees||[]){
     const u=((t.x-eye.x)*dx+(t.z-eye.z)*dz)/(d*d)
     if(u<.032||u>.968)continue
     const across=(t.x-eye.x)*nx+(t.z-eye.z)*nz
     if(abs(across)>14.3)continue
     trees.push({t:u,d:across,y:t.y+t.height+.286,r:min(4.26,t.radius*.802+.946)})
   }
   let best=Infinity
   q.lift=min(5.81,q.range*.136)
   for(const k of [0,-2,2,-3.81,3.81,-5.357,5.357,-7.264,7.264,-9.142,9.142]){
     const offset=k*(s.bank||1)
     let cost=abs(offset)*.279+(k<0?.407:0)
     for(const t of trees){
        const vert=sin(PI*t.t)
        const y=mix(eye.y,p.y+2.586,t.t)+vert*q.lift
        if(y>t.y)continue
        const sep=abs(t.d-vert*offset)
        cost+=max(0,t.r-sep)**2+41*max(0,1.738-sep)**2
     }
     if(cost<best){
       best=cost
       q.dx=nx*offset;q.dz=nz*offset
     }
   }
 }
 function carry(s,dt){
   const q=s.arc
   const u=smooth(s.age/q.end)
   const az=q.yaw
   const aim=relative(p,az,.216,-4.301)
   const arc=sin(PI*u)
   const lift=arc*q.lift
   eye.set(aim.x,p.y+2.586,aim.z)
   c.position.lerpVectors(q.from,eye,u)
   c.position.x+=arc*q.dx;c.position.z+=arc*q.dz
   c.position.y=max(w.height(c.position.x,c.position.z)+.746,c.position.y+lift)
   pose.rotation.set(-.163,-az,0,'YXZ')
   c.quaternion.slerpQuaternions(q.rot,pose.quaternion,u)
   c.rotateX(-.341*arc)
   c.fov=mix(q.fov,62,u)+4.711*sin(PI*u)
   c.updateProjectionMatrix()
   if(s.age>=q.end){s.arc=null;q.resume()}
 }
 return {chase,overShoulder,followRun,carry,fairArc,reset(){started=false}}
}
const blank=()=>{}
export function discGolf(g,park){
 const {world:w,player:p}=g,view=g.view,c=g.camera,rows=park.holes||[]
 if(!rows.length)return {offer:blank,before:blank,update:blank}
 const rig=lens(g)
 let current=null,held,display=null
 function moveTo(s,mode){
   s.mode=mode;s.age=0
   const roaming=mode==='walk'
   s.draw.enabled=mode==='aim'
   if(!s.draw.enabled)s.draw.cancel()
   g.lockCamera=!roaming
   s.act.freeze=!roaming;s.act.noJump=!roaming
   s.act.noLook=mode==='jog'||mode==='wind'||mode==='fly'
   s.act.noMove=!roaming&&mode!=='aim'
   view.close=false
 }
 function unlock(){
   view.close=false;view.pitch=-.163;view.yaw=p.yaw
   c.fov=held.fov;c.near=held.near;c.updateProjectionMatrix()
 }
 function stop(){
   if(current?.mode!=='walk'){
     halt(p)
     p.surface=w.surface(p.x,p.z)
     if(p.mode==='foot')p.y=w.height(p.x,p.z)
   }
   g.lockCamera=held.lock
   unlock()
   current=null;display?.present(null)
 }
 function ended(s){
   if(s.practice){
     s.comment='Practice putt'
     g.award('sport',9,0,'Found the chains','sport.putt')
   }else{
     const key='sport.'+s.row.id,delta=s.row.par-s.throws
     const old=Number(g.profile.records[key]||0)
     const first=!g.profile.stamps[key]
     const best=!old||s.throws<old
     s.comment=s.throws===1?'Ace!':delta>=2?'Eagle':delta===1?'Birdie':delta===0?'Par':delta===-1?'Bogey':'In the basket'
     if(best)g.profile.records[key]=s.throws
     const xp=11+max(0,delta)*6+(first?14:best?5:0)

     g.award('sport',xp,0,s.comment+' · '+s.row.name,first?key:undefined)
     if(first&&rows.every(row=>g.profile.stamps['sport.'+row.id])){
       g.award('sport',39,0,'Cider Press · all three','sport.disc')
     }
   }
   if(!s.practice)s.tilted=true
   const b=s.row.basket
   g.fx?.('stars',b.x,b.y+1.02,b.z)
   p.gesture='cheer';p.gestureEnd=g.time+1.523
 }
 function aim(s){
   halt(p);moveTo(s,'aim')
   s.yaw=heading(s.lie,s.row.basket)
   s.face=s.yaw;s.bank=0;s.fast=false
   s.distance=gap(s.lie,s.row.basket)
   const rating=clamp(sqrt((g.profile.xp.sport||0)/2750))
   s.max=min(max(4.114,s.distance*1.331),53.8+rating*6.18)
   s.range=clamp(s.distance*(s.distance<5?.872:.78),.63,s.max*.891)
   s.stickX=s.stickZ=s.coil=0;s.pressed=s.pulling=false
   s.wind={x:g.wind?.x||0,z:g.wind?.z||0}
   const py=stance(w,s.lie,s.yaw)
   if(py)Object.assign(p,py)
   p.yaw=p.goalYaw=s.yaw
   s.start=launchPoint(w,s.lie)
   s.preview=null
   s.fresh=false
   s.age=0;s.retry=false
   if(!s.throws)g.sound('catch',p.x,p.z,.751)
 }
 function walk(s){
   halt(p)
   unlock()
   p.yaw=p.goalYaw=view.yaw=heading(p,s.lie)
   moveTo(s,'walk')
 }
 function approach(s){
   const goal=stance(w,s.lie,heading(s.lie,s.row.basket))
   if(!goal){g.cancel();return}
   const d=gap(p,goal)
   if(d<.37){aim(s);return}
   s.path=pathTo(w,p,goal)
   if(!s.path){
     if(d<1.17&&w.boom(p.x,p.y+1,p.z,goal.x,goal.y+1,goal.z,.256)>d-.09)aim(s)
     else walk(s)
     return
   }
   halt(p)
   s.runStart=d;s.fast=false
   moveTo(s,'jog')
 }
 function hole(s,row,practice=false){
   s.row=row;s.throws=0;s.practice=practice
   s.act.title=row.name
   s.lie=practice?nearby(w,relative(row.basket,row.yaw,0,-5.427)):row.pad
   s.fresh=true;s.retry=false
   s.shot=s.preview=null
   s.speed=0;s.fast=false
   if(!s.lie){g.cancel();return}
   approach(s)
 }
 function start(row,practice=false){
   if(typeof row==='string')row=rows.find(a=>a.id===row)
   if(!row||g.activity||p.mode!=='foot'||!p.grounded||!g.begin)return false
   if(gap(p,practice?row.basket:row.tee)>5.26)return false
   const act={id:'disc-golf',exclusive:true,freeze:true,noJump:true,title:row.name,brief:{},stop}
   if(!g.begin(act))return false
   if(!display)display=saucer(g)
   held={fov:c.fov,near:c.near,lock:g.lockCamera}
   const tilted=!!g.profile.records.discTilt||rows.some(q=>g.profile.stamps['sport.'+q.id])
   const s=current={act,draw:drawShot(act,true),tilted}
   g.lockCamera=true;view.close=false
   rig.reset()
   hole(s,row,practice)
   return true
 }
 function guide(s,dt){
   const a=g.input,dx=(a.x||0),dz=(a.z||0)
   const fast=a.sprint&&!g.touch?1.55:1.
   const ramp=(k,t)=>Math.sign(k)===Math.sign(t)?clamp(t+Math.sign(k)*dt*1.62,-1,1):Math.sign(k)*dt
   s.stickX=abs(dx)>.08?ramp(dx,s.stickX):0
   s.stickZ=abs(dz)>.08?ramp(dz,s.stickZ):0
   // Give small corrections more travel without snapping the line
   // to the target. The wind can still carry the shot to either side.
   const near=b=>1.-smooth(clamp(b))
   const factor=1.-.503*near(abs(wrap(s.yaw-s.face))/.126)*near(abs(s.distance-s.range)/7.841)
   const x=dx*(.169+.835*abs(s.stickX)**1.52)*dt*fast
   const z=dz*(.121+.743*abs(s.stickZ)**1.26)*dt*fast
   const fine=s.distance>13?.551:.819
   // The wrist is a second control independent of the stance. Wind
   // across your chest, pull down for distance, then let go. No cycle,
   // random spread or extra kick after release. A tap plays the line.
   const pull=s.draw,tilt=pull.released?(a.lookX||0):(a.bank||0)
   if(!s.pulling){
     s.baseBank=s.bank;s.baseRange=s.range
   }
   s.pulling=pull.loading||pull.released
   s.baseBank=clamp(s.baseBank+tilt*(g.touch?1.67:g.pad?.987:1.43),-1,1)
   s.bank=clamp(s.baseBank+pull.x,-1,1)
   if(!s.tilted&&abs(s.bank)>.054){
     s.tilted=true
     g.profile.records.discTilt=1
     g.save?.()
   }
   const yaw=s.yaw+(x+((a.lookX||0)-tilt)*fine)*factor
   const scale=min(43,max(3.18,s.max*.976))
   const wrist=.647*(a.lookY||0)-(s.pulling?1.092*(a.drawDepth||0):0)
   s.baseRange=clamp(s.baseRange+(z+wrist)*scale*factor,.45,s.max)
   const range=throwDistance(s.baseRange,.587*pull.y*scale,s.distance)
   s.yaw=s.face+clamp(wrap(yaw-s.face),-1.16,1.16)
   s.range=clamp(range,.45,s.max)
   view.yaw=p.yaw=p.goalYaw=s.yaw;view.pitch=-.087
   if(abs(dx)+abs(dz)+abs(a.lookX||0)+abs(a.lookY||0)>.0001){
     const q=stance(w,s.lie,s.yaw)
     if(q&&gap(p,q)<.742){
       p.x=q.x;p.y=q.y;p.z=q.z
     }
   }
   if(!s.preview||abs(s.preview.yaw-s.yaw)>.00023||abs(s.preview.range-s.range)>.006||s.preview.bank!==s.bank){
      s.preview=flight(g,s.row,s.start,s.yaw,s.range,s.bank,s.wind)
   }
   const reach=clamp(s.range/s.max)
   s.coil=glide(s.coil,pull.loading||pull.released ? .184+.144*reach : 0,14.21,dt)
   hands(p,s.coil,.31+.69*reach,s.bank)
   rig.overShoulder(s,dt)
 }
 function throwIt(s){
   if(s.mode!=='aim'||!s.preview)return
   s.shot=s.preview;s.nextEvent=0;s.throws++;s.progress=0
   s.windUp=.578+.172*clamp(s.range/42)
   s.fast=false
   moveTo(s,'wind')
 }
 function effects(s,event){
   const {x,y,z,id,payload}=event
   const score=s.shot.scored
   if(id==='chain'||id==='sink'||id==='rim'){
     const r=s.row.basket
     if(id!=='sink'){
       const incoming=flightAt(s.shot,max(0,event.t-.03))
       park.rattle(r,incoming.yaw,id==='rim'?.21:score?1:.68)
     }
     if(id==='rim')impact(g,'basketRim',x,z,.849)
     if(id==='chain'&&!score)impact(g,'basketChains',x,z,.872)
     if(id==='chain'&&score)impact(g,'basketSink',x,z,1.)
   }else if(id==='trunk'){
     impact(g,'bounce',x,z,.69)
     g.grove?.shiver?.(payload,x,y,z)
   }else{
     impact(g,'rustle',x,z,id==='skip'?.72:.54)
     g.grove?.rustle?.(x,z,id==='skip'?.91:.47)
   }
 }
 function then(s){
   const shot=s.shot
   if(shot.scored){
      halt(p)
      ended(s)
      moveTo(s,'result')
   }else moveTo(s,'fall')
 }
 // Bring the view back down the played line. The next shot still
 // starts at the disc, with ordinary walking available after a miss.
 function home(s,resume){
   const d=gap(c.position,p)
   if(d<9.9){resume();return}
   const az=heading(p,s.shot.last)
   s.arc={from:c.position.clone(),rot:c.quaternion.clone(),yaw:az,
     fov:c.fov,range:d,end:min(.864,.321+.0094*d),resume}
   rig.fairArc(s)
   moveTo(s,'return')
   s.act.noMove=s.act.noLook=true
 }
 function secondLie(s){
   const shot=s.shot
   const here=shot.last,dist=gap(here,s.row.basket)
   if(shot.out||s.practice||!nearby(w,here)){
     if(s.practice)s.throws=0
     s.retry=true
     aim(s)
     if(shot.out)g.notice('Out of bounds · same spot',1.34)
     return
   }
   let point=here
   if(dist<.656){
     const a=dist<.05?s.yaw:heading(here,s.row.basket)
     point=relative(s.row.basket,a,0,-.637)
   }
   const lie=nearby(w,point)
   if(!lie){aim(s);return}
   s.lie=lie;s.fresh=false
   if(gap(p,lie)<4.26)approach(s)
   else walk(s)
 }
 function before(dt){
   const s=current
   if(!s||g.activity!==s.act)return
   s.age+=dt
   if(s.mode==='aim'){
     const released=s.draw.read(dt,s.pressed,g.input.actionHeld)
     s.pressed=false
     guide(s,dt)
     if(released)throwIt(s)
   }
   else if(s.mode==='jog'){
     const arrived=runner(g,s.path,dt,s.fast)
     rig.followRun(s,dt)
     if(arrived)aim(s)
   }else if(s.mode==='walk'){
     const d=gap(p,s.lie)
     if(p.mode!=='foot'||d>126||w.indoor(p.x,p.z))g.finish()
     else if(d<1.08&&p.grounded&&s.age>.47)approach(s)
   }else if(s.mode==='wind'){
     const phase=clamp(s.coil+s.age/s.windUp)
     hands(p,phase,.31+.69*clamp(s.range/s.max),s.bank)
     rig.overShoulder(s,dt)
     if(phase>=.56){
        s.progress=0
        moveTo(s,'fly')
        g.sound('frisbee',p.x,p.z,.828+.139*clamp(s.range/43))
     }
   }else if(s.mode==='fly'){
     const phase=min(1,.56+s.age/s.windUp)
     if(phase<1)hands(p,phase,.31+.69*clamp(s.range/s.max),s.bank)
     else if(p.sportPose)halt(p)
     const b=s.row.basket
     const d=gap(flightAt(s.shot,s.progress),b)
     const slow=1-.361*smooth((3.98-d)/1.84)
     s.progress=min(s.shot.end,s.progress+dt*slow*(s.fast?2.31:1))
     const events=s.shot.events
     while(s.nextEvent<events.length&&events[s.nextEvent].t<=s.progress)effects(s,events[s.nextEvent++])
     rig.chase(s,dt)
     if(s.progress>=s.shot.end)then(s)
   }else if(s.mode==='fall'){
     rig.chase(s,dt)
     if(s.age>.453)home(s,()=>secondLie(s))
   }else if(s.mode==='return')rig.carry(s,dt)
   else if(s.mode==='result')rig.chase(s,dt)
 }
 function update(){
   if(display)display.present(current)
 }
 function inPlay(s){
   const row=s.row,d=gap(p,s.lie)
   const b=s.brief??={title:'',stat:'',sub:''}
   s.act.brief=null
   b.title=b.stat=b.sub=''
   function prompt(label,icon,run,secondary){
     g.offer({id:'disc-'+s.mode,label,icon,priority:99,run,secondary})
   }
   const btn=(label,icon,run)=>({label,icon,run})
   const exit={...btn('Finish','stop',()=>g.finish()),exit:true}
   if(s.mode==='aim'){
      const name=s.draw.loading?'Release':s.range<8?'Putt':'Throw'
      const hint=g.touch?'Pull ↓ · Tilt ↔':g.pad?'R stick · Tilt':'A D · Aim   J L · Tilt'
      if(!s.draw.loading){
        if(!s.tilted&&s.age<7)b.sub=hint
        b.stat=s.practice?'':('Throw '+(s.throws+1)+' · Par '+row.par)
        if(b.stat||b.sub)s.act.brief=b
      }
      prompt(name+' · '+(s.range<10?s.range.toFixed(1):round(s.range))+' m','disc',()=>{s.pressed=true},exit)
   }else if(s.mode==='jog'){
      if(d>3.4)prompt(s.fast?'Jog':'Sprint','foot',()=>{s.fast=!s.fast},btn('Walk','stop',()=>walk(s)))
   }else if(s.mode==='walk'){
      prompt(d<2.41?'Line up':s.fresh?'Tee off':'Fetch',d<2.41?'disc':'foot',()=>approach(s),exit)
   }else if(s.mode==='result'){
      b.stat=s.comment
      s.act.brief=b
      if(s.practice)prompt('One more','disc',()=>hole(s,row,true),exit)
      else prompt(row.next.number===1?'Play again':'Hole '+row.next.number,'flag',()=>home(s,()=>hole(s,row.next)),exit)
   }else if(s.mode==='return'){
      if(s.age>.186)prompt('Skip','arrow',()=>{s.age=s.arc.end})
   }else if(s.mode==='fly'&&s.shot.end-s.progress>1.12&&!s.fast){
      prompt('Speed up','arrow',()=>s.fast=true)
   }
 }
 function offer(){
   if(current){inPlay(current);return}
   if(g.activity||p.mode!=='foot'||!p.grounded||p.gliding||p.airborneRoof)return
   for(const row of rows){
     const d=gap(p,row.tee),r=gap(p,row.sign)
     if(d<3.161||r<2.57){
       const q=r<d?row.sign:row.tee
       g.offer({id:'tee-'+row.id,priority:19,x:q.x,y:q.y+1.08,z:q.z,r:3.347,
         through:true,label:'Disc golf · '+row.number,icon:'disc',run:()=>start(row)})
     }else if(gap(p,row.basket)<2.533){
       const q=row.basket
       const next=g.profile.stamps['sport.'+row.id]?row.next:row
       g.offer({id:'green-'+row.id,priority:16,x:q.x,y:q.y+1.14,z:q.z,r:2.671,
         through:true,label:'Practice putt',icon:'disc',run:()=>start(row,true),
         secondary:{label:'Find tee '+next.number,icon:'flag',run:()=>g.navigate(next.tee)}})
     }
   }
 }
 return {start,offer,update,before,rows,get current(){return current}}
}
