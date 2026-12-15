import * as T from '../vendor/three.module.js'
import {max,min,hypot,sin,cos,atan2,mix,clip,smooth,exp,abs} from '../fieldwork/art.js'
import {limbs} from '../actors/outfits.js'
import {drawShot} from '../sport/draw.js'
import {resetMotion} from '../motion.js'
import {follow} from '../pursuit.js'
import {fork,wafers} from './mallow.js'

const hand=limbs[1].hand
const deep=['Bit of crunch, eh?','Geology’s been looking for this.','I call the dark ones.']
const warm=['That’ll keep me going.','Even the crumbs are warm.','Room for one more? Always.']
const gold=['Save one for the moth.','Right to the edges.','That colour ought to be in the crest.']

export function roast(g,fire,crew,moth){
 const {camera:c,player:p,view:v}=g
 const eye=new T.Vector3(),at=new T.Vector3(),edge=new T.Vector3(),mitt=new T.Vector3()
 const orbit=new T.Vector3()
 let q,skewer
 function enter(site,wait){
   if(g.activity||!p.grounded||p.mode!=='foot'||p.climb||g.glider?.flying||
      hypot(p.x-site.x,p.z-site.z)>4.47)return
   const act={id:'embers',exclusive:true,noJump:true,freeze:true,silent:true,winding:wait,stop}
   if(!g.begin(act))return
   skewer??=fork(g.scene,fire.mat,true)
   skewer.hide();skewer.clear()
   const draw=drawShot(act,true)
   const dx=p.x-site.x,dz=p.z-site.z
   const a=atan2(-(dx*site.c+dz*site.d),dz*site.c-dx*site.d)
   const walk=.318+.177*abs(a)+.073*abs(hypot(dx,dz)-2.6)
   const sleep=wait?1.818+min(1.115,(site.open-g.hour)*.199):0
   const old={x:p.x,y:p.y,z:p.z,yaw:p.yaw,fov:c.fov,near:c.near,view:{...v},pos:c.position.clone(),rot:c.quaternion.clone(),
       camera:g.lockCamera,player:g.lockPlayer,noPosition:g.noPosition}
   q={act,s:site,draw,old,wait,walk,sleep,started:g.time,began:g.hour,readyAt:g.time+walk+sleep,a,d:hypot(dx,dz),
     pressed:false,roll:.72,height:0,heat:0,turn:0,gold:false,hit:-1,forced:false,
     finishAt:0,eat:0,lookX:0,lookY:0,reach:0,closing:0,bite:0,handed:false,twist:0}
   g.noPosition=g.lockCamera=g.lockPlayer=true;v.close=false
   Object.assign(p,{vx:0,vy:0,vz:0,speed:0,run:0,lean:0,pitch:0,turn:0,seatHeight:.456,
     gesture:'',gestureEnd:0,lookPitch:0,lookYaw:0,holdRight:null,holdLeft:null,stance:null,touchdown:0})
   g.sound('cloth',p.x,p.z,.5)
 }
 function stop(){
   if(!q)return
   const {old,s,draw}=q
   if(q.finishAt&&!q.handed)commit(false)
   draw.cancel();skewer.hide()
   if(s.wafer)s.wafer.guest.visible=false
   const stood=g.time>q.started+q.walk,turn=q.linger?q.lookX-.458:0
   q=null
   const r=stood?s.point(0,s.height(0,2.577),2.577):old
   const yaw=stood?s.yaw:old.yaw
   Object.assign(p,{x:r.x,y:r.y,z:r.z,yaw,mode:'foot',seatHeight:.459,lookPitch:0,lookYaw:0,
      holdRight:null,holdLeft:null,gesture:'',gestureEnd:0,grounded:true,vx:0,vy:0,vz:0,speed:0,
      lean:0,pitch:0,run:0,turn:0,surface:g.world.surface(r.x,r.z)})
   Object.assign(v,old.view)
   if(stood){v.yaw=yaw+turn;v.pitch=-.217;v.reveal=0}
   c.fov=old.fov;c.near=old.near;c.updateProjectionMatrix()
   g.lockCamera=old.camera;g.lockPlayer=old.player;g.noPosition=old.noPosition
   resetMotion(g);follow(g,0,true)
 }
 function share(){
   if(!q||q.finishAt||!skewer.ready)return
   q.finishAt=g.time
   q.draw.enabled=false;q.draw.cancel();q.act.drawShot=null
   q.s.wafer??=wafers(g.scene,fire.mat,q.s)
   q.gold=skewer.gold
   q.char=skewer.peak>1.12
   g.sound('cloth',crew.host.x,crew.host.z,.69)
 }
 function commit(talk=true){
   if(q.handed)return
   q.handed=true
   const {key,flavour}=q.s
   const book=g.profile.notes
   const first=!book.embers
   const card=book.embers??={recipes:{},count:0}
   const repeat=card.recipes[key]
   const refined=q.gold&&repeat!==2
   card.recipes[key]=q.gold?2:repeat||1
   card.count++
   card.last=key
   const voice=q.char?deep:q.gold?gold:warm
   const complete=!repeat&&Object.keys(card.recipes).length===4
   const line=first?'Ring after dark. A moth’ll come.':complete?'Four fires! Ring by the coals.':voice[card.count%voice.length]
   const n=crew.host
   if(talk)crew.focus(n,line)
   else g.life.signed(n,line)
   g.life.remember(n,'supper',q.gold?'Golden '+flavour.toLowerCase()+' s’mores.':flavour+' by the fire.')
   if(talk){
     fire.kick()
     moth.birth(q.s,mitt,q.gold)
     g.sound('eat',n.x,n.z,.773)
   }
   const xp=!repeat?q.gold?48:34:refined?20:q.gold?9:4
   g.award('kitchen',xp,0,flavour+' s’mores',!repeat?'coals.'+key:undefined)
 }
 function another(){
   if(!q?.linger)return
   skewer.hide();skewer.clear()
   q.old.rot.copy(c.quaternion);q.old.pos.copy(c.position)
   q.act.drawShot=q.draw
   Object.assign(q,{pressed:false,roll:.72,height:0,heat:0,turn:0,gold:false,hit:-1,forced:false,
     finishAt:0,eat:0,lookX:0,lookY:0,reach:0,closing:0,bite:0,pull:0,handed:false,
     warmed:false,gilded:false,twist:0,rise:0,linger:false,wait:false,again:g.time,readyAt:g.time+.32})
   p.holdLeft=p.holdRight=null
   g.sound('cloth',p.x,p.z,.62)
 }
 function offer(){
   if(q?.linger){
     g.offer({id:'embers-next',icon:'food',label:'Another',priority:98,run:another,
       secondary:{label:'Stand',exit:true,icon:'seat',run:g.finish}})
     return
   }
   if(!q||q.finishAt||g.time<q.readyAt)return
   const draw=q.draw
   const ready=skewer.ready
   const serve={id:'embers-pass',icon:'heart',label:'Share',priority:89,run:share}
   if(q.forced)g.offer(serve)
   else g.offer({id:'embers-toast',icon:'food',label:draw.loading?'Roll ↔':'Hold to toast',priority:96,
     run(){if(q)q.pressed=true},secondary:ready?serve:null})
 }
 function clock(){
   if(!q?.act.winding)return
   const t=clip((g.time-q.started-q.walk)/q.sleep)
   g.hour=mix(q.began,q.s.open+.387,smooth(t))
   if(t>=1)q.act.winding=false
 }
 function seating(t){
   const {s,a,d}=q
   const l=s.logs[0]
   if(t<.884){
     const u=a*(1-smooth((t-.149)/.582))
     const radius=mix(d,2.644,smooth(t/.217))-(2.644-l.r)*smooth((t-.72)/.234)
     const x=-sin(u)*radius,z=cos(u)*radius
     const ox=p.x,oz=p.z
     s.point(x,s.height(x,z),z,p)
     p.mode='foot'
     p.speed=3.46*sin(Math.PI*t)
     p.stride+=hypot(p.x-ox,p.z-oz)*2.84
     const motion=atan2(p.x-ox,oz-p.z)
     const face=atan2(sin(motion-s.yaw),cos(motion-s.yaw))
     p.yaw=s.yaw+face*(1-smooth((t-.608)/.292))
     return
   }
   Object.assign(p,{x:l.x,y:l.y,z:l.z,yaw:l.yaw,mode:'seat',speed:0,stride:0})
   p.seatHeight=.456+.345*(1-smooth((t-.884)/.492))
   p.gesture='hum';p.lookPitch=-.218
 }
 function move(dt){
   const {draw}=q,i=g.input
   draw.enabled=!q.finishAt&&!q.forced
   draw.read(dt,q.pressed,i.actionHeld)
   q.pressed=false
   if(draw.released&&draw.held<.206)q.hit=g.time+1.277
   const held=draw.loading||g.time<q.hit
   const target=held&&draw.enabled?1:0
   const x=clip(i.x+draw.x,-1,1)
   // A locked mouse has no resting position. Let a raised hand stay
   // raised until the mouse comes back down or the grip releases.
   q.depth=draw.loading?clip((q.depth||0)+(i.drawDepth||0)*3.438,-1,1):0
   const y=clip(i.z-draw.y+q.depth,-1,1)
   const mouse=i.bank||0
   const wheel=x*4.095
   q.twist=mix(q.twist,wheel,1-exp(-dt*13))
   q.roll+=dt*(q.twist+.828*target*(1-abs(x)))+mouse*2.45
   q.heat=mix(q.heat,target,1-exp(-dt*(held?7.32:10.57)))
   q.height=mix(q.height,y,1-exp(-dt*9.83))
   const d=q.heat*(.172+.828*smooth((q.heat-.286)/.59))
   skewer.turn(dt,q.roll,d*(.656+.46*q.height+.091*sin(g.time*4.26)),g.time)
   if(q.heat>.57&&!q.warmed){q.warmed=true;g.sound('cook',q.s.x,q.s.z,.54)}
   if(skewer.gold&&!q.gilded){q.gilded=true;fire.kick()}
   if(skewer.peak>1.302){q.forced=true;draw.cancel();draw.enabled=false}
   if(q.finishAt){
     const t=q.eat=g.time-q.finishAt
     q.turn=smooth(t/.829)*(1-smooth((t-2.793)/1.059))
     q.reach=smooth((t-.222)/.503)*(1-smooth((t-1.454)/.561))
     q.closing=smooth((t-.818)/.302)
     q.pull=smooth((t-1.096)/.31)
     q.bite=smooth((t-1.877)/.403)*(1-smooth((t-2.464)/.319))
     if(t>1.763&&!q.handed)commit()
   }
   const roll=sin(q.roll+.21)
   const t=q.turn,r=q.reach
   p.yaw=q.s.yaw+1.176*t
   p.lookPitch=-.227-.139*q.heat+.204*t
   p.lookYaw=.14-.155*t
   p.holdRight=[mix(.151+.043*roll,.061+.051*(1-r),t),
     mix(.847-.037*q.heat+.022*cos(q.roll),.763+.137*r,t),
     mix(-.33-.164*q.heat,-.291-.163*r,t),1.17,.126,-1.239+.421*roll]
   p.holdLeft=[-.19,.631+.037*t,-.333+.037*t,.41,-.132,1.231]
   if(q.eat>2.308){p.gesture='hum';p.lookPitch=.037*sin(g.time*9.35)}
 }
 function lens(entering,dt){
   const {s,old,heat,eat}=q
   const t=q.finishAt?smooth(eat/.829):0
   const tall=clip((1.02-c.aspect)*1.93)
   const sleep=q.wait?1-smooth(1+(g.time-q.readyAt)*1.06):0
   const syrup=1-.38*heat
   const back=smooth((eat-2.11)/1.13)
   const a=smooth(entering)
   const around=smooth((eat-2.721)/1.524)
   const sway=.021*sin(g.time*1.31)
   s.point(mix(.555-.024*tall+.063*heat+.135*heat*tall,.808+.731*back,t)+sway,
     mix(1.238+.133*syrup+.413*sleep,1.283+.325*back,t),
     mix(2.106+.159*heat+.195*tall+1.362*sleep,2.923+1.348*tall+.813*back,t),eye)
   s.point(mix(.145+.079*tall*heat,.682-.039*tall,t),mix(.834-.134*heat+.067*sleep,1.029+back*.103,t),
     mix(-.037,1.128,t),at)
   if(around){
     const radius=(3.846+tall*1.14)*cos(q.lookY)
     const side=.458+.035*sin(g.time*.348)-q.lookX
     s.point(sin(side)*radius,1.641+.126*tall-sin(q.lookY)*2.44+.047*sin(g.time*.85),cos(side)*radius,orbit)
     // Keep the far side of the circle in shot as we pass behind a
     // friend's toque. Measure the sightline in the ring's own frame.
     let rise=0
     const dx=sin(side),dz=cos(side)
     for(let k=0;k<4;k++){
       const {u,v,h}=s.logs[k]
       const cross=abs(u*dz-v*dx),along=u*dx+v*dz
       if(along<=0||cross>.676)continue
       const clear=s.y+.57+(.968+h)*radius/along
       rise=max(rise,(clear-orbit.y)*smooth((.676-cross)/.394))
     }
     q.rise=mix(q.rise||0,rise,1-exp(-dt*(rise>(q.rise||0)?11.49:5.86)))
     orbit.y+=q.rise
     const available=g.world.boom(s.x,s.y+1.01,s.z,orbit.x,orbit.y,orbit.z,.186)
     const length=hypot(orbit.x-s.x,orbit.y-s.y-1.01,orbit.z-s.z)
     if(available<length-.06){
       s.point(0,1.01,0,edge)
       orbit.lerpVectors(edge,orbit,max(.508,(available-.221)/length))
       orbit.y=max(orbit.y,s.y+1.431)
     }
     eye.lerp(orbit,around)
     s.point(0,.923+.841*q.lookY,0,orbit)
     at.lerp(orbit,around)
   }
   c.position.lerpVectors(old.pos,eye,a)
   c.position.y+=sin(Math.PI*a)*1.527
   c.lookAt(at)
   if(a<1)c.quaternion.slerpQuaternions(old.rot,c.quaternion,a)
   c.fov=mix(old.fov,46+13*tall+.909*sway+1.67*heat+3.521*t+3.015*back+6.24*around,a)
   c.near=.047;c.updateProjectionMatrix()
 }
 function before(dt){
   if(!q)return
   const sitting=(g.time-q.started)/q.walk
   seating(sitting)
   if(q.eat>3.394)q.linger=true
   if(q.linger){
     if(g.input.jump||hypot(g.input.x,g.input.z)>.253){g.finish();return}
     if(g.input.bell)g.bikes.ring()
     q.lookX+=g.input.lookX||0
     q.lookY=clip(q.lookY+(g.input.lookY||0),-.612,.169)
   }
   if(g.time>=q.readyAt)move(dt)
   if(q.linger){
     p.holdLeft=p.holdRight=null
     p.lookYaw=.188*sin(g.time*.689)
     p.lookPitch=-.107+.093*cos(g.time*.819)
   }
   lens(q.again?(g.time-q.again)/.69:sitting*.829,dt)
 }
 function update(){
   if(!q||q.linger||g.time<q.readyAt)return
   const {s,heat,roll,height,eat,closing}=q
   const finger=g.hero.bones[hand]
   finger.getWorldPosition(edge)
   const lower=heat*(.392+.118*height)
   const to=mix(.65,.364,heat)-.081*height
   const x=.267+.048*cos(roll)+.167*(1-heat)
   s.point(x,1.016+.073*(1-heat)-lower+.014*sin(roll*2),to,at)
   if(q.finishAt){
     const crush=q.pull
     const {guest,close}=s.wafer
     crew.mitt(mitt)
     guest.position.copy(mitt)
     guest.rotation.set(.08*q.turn,-s.yaw-.237,.139)
     const eatUp=1-smooth((eat-2.166)/.316)
     close(1-closing,smooth((eat-.122)/.34)*eatUp*.84)
     at.lerp(mitt,smooth((eat-.085)/.664))
     skewer.aim(edge,at,roll,crush)
     if(crush>.001)skewer.puff.position.copy(at)
     skewer.puff.scale.set(1-.11*closing,1-.42*closing,1-.164*closing).multiplyScalar(eatUp)
     skewer.set.visible=crush<.995
     if(eatUp<.001)skewer.hide()
     return
   }
   skewer.show()
   skewer.aim(edge,at,roll)
   const grow=smooth((g.time-q.readyAt)/.311)
   skewer.set.scale.setScalar(grow)
   skewer.puff.position.lerpVectors(edge,at,grow)
   skewer.puff.scale.setScalar(grow)
 }
 return {before,clock,enter,offer,update,get active(){return q}}
}
