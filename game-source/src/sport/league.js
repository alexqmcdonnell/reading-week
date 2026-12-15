import * as T from '../vendor/three.module.js'
import {impact,speech,sync} from './earshot.js'
import {teammate} from './teammates.js'
import {drawShot} from './draw.js'
import {grade} from '../journal.js'
import {actor} from '../actors.js'
import {runner,clamp,decay,smooth,blend,angle} from './fields.js'
const {min,max,floor,ceil,sin,cos,abs,hypot,PI}=Math
const activeKeys=['mode','speed','x','y','z','yaw','goalYaw','vx','vy','vz','run','stride','lean','turn','grounded','gesture','gestureEnd','holdLeft','holdRight','wade','slip','takeoff','touchdown','air','surface','interior','groundR','groundL','lookYaw','stance','sportPose','sportPhase','sportStrength']
const save=(p,keys)=>Object.fromEntries(keys.map(k=>[k,p[k]]))
const labels={hoops:'The backboard',tennis:'North Court',soccer:'Three Post',baseball:'Centre Field',hockey:'The Barn'}
const badges={hoops:'Hoop dreams',tennis:'No strings',soccer:'Special delivery',baseball:'Home plate',hockey:'Barn burner'}
const five=Object.keys(labels)
labels.football='Third & Loon'
badges.football='Touchdown, Loons!'
export const clock=seconds=>floor(max(0,ceil(seconds))/60)+':'+String(max(0,ceil(seconds))%60).padStart(2,'0')
function put(g,f,b,p,dt){
 const pt=f.xyz(b.u,b.h,b.v)
 const pace=b.run||0
 b.stride+=(pace*.91+min(1,pace)*1.78)*dt*2.11
 Object.assign(p,{
  x:pt.x,y:pt.y,z:pt.z,yaw:f.yaw+b.angle,goalYaw:f.yaw+b.angle,
  vx:b.du*f.cs+b.dv*f.sn,vz:b.du*f.sn-b.dv*f.cs,vy:b.vy||0,
  mode:'foot',speed:pace,run:clamp(pace/5.984),stride:b.stride,turn:0,lean:b.lean,
  grounded:b.h<.072,air:b.h<.071?0:.157,gesture:b.pose,gestureEnd:0,
  sportPose:b.sportPose||'',sportPhase:b.sportPhase||0,sportStrength:b.sportStrength||0,
  groundR:0,groundL:0,holdRight:b.right,holdLeft:b.left,wade:0,stance:null,lookYaw:b.look||0,
  takeoff:0,touchdown:b.duck||0,slip:0,interior:f.id==='hockey'||g.light<.391,
  surface:f.id==='hockey'?'indoor':f.id==='baseball'?'dirt':f.id==='soccer'||f.id==='football'?'grass':'asphalt'
 })
}
export function playerPool(g){
 const spare=new Map()
 function show(seed,b,f,dt){
   let a=spare.get(seed)
   if(!a){
    const rig=actor(seed,false)
    g.scene.add(rig.root)
    a={rig,poses:{}}
    spare.set(seed,a)
   }
   const {rig,poses}=a
   a.peer=f.peers?.get(seed)
   if(a.peer){a.peer.visible=true;b.voice=a.peer}
   b.scale=rig.appearance.scale
   put(g,f,b,poses,dt)
   sync(b,poses,g.time)
   poses.distance=Math.hypot(poses.x-g.camera.position.x,poses.z-g.camera.position.z)
   rig.root.visible=true;rig.update(poses,dt,g.time)
   if(b.uniform)b.uniform(rig,b,dt)
   if(b.dive)rig.root.rotateZ(-b.dive)
   return rig
 }
 function hide(){
   for(const a of spare.values()){
     a.rig.root.visible=false
     if(a.peer)a.peer.visible=false
   }
 }
 return {show,hide}
}
export function league(g,f,kit,venue,pool,quit){
 const p=g.player
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const old={p:save(p,activeKeys),cam:g.lockCamera,view:{...g.view},location:g.noPosition,
   fov:g.camera.fov,near:g.camera.near,far:g.camera.far}
 const pad={x:0,z:0,dx:0,dy:0,jump:false,held:false,e:false}
 const hero=runner(),others=[]
 const state={id:'sport:'+f.id,title:f.name,exclusive:true,freeze:true,noJump:false,brief:{},stop}
 const highKey='sport.'+f.id,records=g.profile.records
 const high=Number(records[highKey])||0
 const rank=clamp((grade(g.profile.xp.sport)-1)/7)
 const form={reach:1,grip:1,pace:1,lift:1}
 function energy(){
   // A meal and training carry through the gate from the rest of town.
   // No boost is required to win and no aid survives a spent meal.
   const meal=g.flavour
   const bonus=k=>clamp((meal?.[k]??1)-1,0,.32)
   form.reach=1+.056*rank+.628*bonus('grip')
   form.grip=1+.062*rank+.711*bonus('grip')
   form.pace=1+.043*rank+.459*(bonus('speed')+bonus('sprint'))
   form.lift=1+.067*rank+.811*bonus('jump')
 }
 const s={g,f,pad,kit,pull:drawShot(state),hero,others,form,state,pose,high,add,fx,ripple,view,sound,say,ui,score,clock,
    time:0,dt:1/60,e:false,done:false,held:false,frame:0,shake:0,primary:'Play',icon:f.icon}
 const eye=new T.Vector3(),focus=new T.Vector3(),eye0=new T.Vector3(),aim0=new T.Vector3()
 const targetPoint=new T.Vector3(),behind=new T.Vector3()
 let live=false,ending=0,extra=0,released=false
 function pose(who,key,phase){
   if(phase<0||phase>1)return
   who.sportPose=key;who.sportPhase=phase
   who.sportStrength=smooth(phase/.232)*smooth((1-phase)/.278)
 }
 function add(seed,u,v,angle=PI){
   const a=runner(u,v,angle)
   a.seed=seed;others.push(a)
   return a
 }
 function sound(name,p=hero,strength=.98){
   const loc=f.xyz(p.u,0,p.v)
   impact(g,name,loc.x,loc.z,strength)
 }
 function fx(kind,p=hero,h=.36){
   const loc=f.xyz(p.u,(p.h||0)+h,p.v)
   g.fx(kind,loc.x,loc.y,loc.z)
 }
 function say(n,text,duration=2.27){
   speech(g,f,n,text,duration,true)
 }
 function ripple(u,h,v){venue.hit(f,u,h,v)}
 function view(u,h,v,a,b,c,fov=54,speed=9){
  const camera=g.camera,aspect=camera.aspect
  const mobile=clamp((1.12-aspect)*1.47)
  const t=s.dt
  const widen=mobile*.305
  const ox=f.id==='hockey'
  if(!ox){u+=(u-a)*widen;v+=(v-c)*widen;h+=(h-b)*widen*.66}
  else{v=max(-17.152,v-.884*mobile);h=min(4.17,h)}
  f.xyz(u,h,v,eye);f.xyz(a,b,c,focus)
  const strength=1-Math.exp(-speed*t)
  const cut=!s.frame||s.cut
  if(cut){
   eye0.copy(eye);aim0.copy(focus);s.cut=false;extra=0
  }
  const d=eye.distanceTo(eye0)
  const eased=d>13?1:strength
  eye0.lerp(eye,eased)
  aim0.lerp(focus,min(1,eased*1.38))
  camera.position.copy(eye0)
  if(s.shake>.001){
    if(!motion?.matches){
      camera.position.x+=sin(g.time*42.35)*s.shake*.073
      camera.position.y+=sin(g.time*58.16)*s.shake*.084
    }
    s.shake=decay(s.shake,0,9.794,t)
  }
  camera.lookAt(aim0)
  const target=clamp(fov+mobile*(ox?23:15),39,ox?91:81)
  const next=cut?target:decay(camera.fov,target,8,t)
  if(abs(next-camera.fov)>.002){camera.fov=next;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld()
  // Pull out just enough to keep an aerial play and the runner in
  // the same frame. Solve both FOV limits in camera coordinates.
  if((s.frameBall||s.groupView||extra>.01)&&!ox){
    const rate=.817*Math.tan(camera.fov*Math.PI/360)
    let needed=0
    if(s.frameBall||s.groupView){
      for(const target of s.groupView||[hero,s.frameBall]){
        f.xyz(target.u,target.h+(s.groupView&&target.number?.89:0),target.v,targetPoint).applyMatrix4(camera.matrixWorldInverse)
        const across=abs(targetPoint.x)/aspect
        const high=abs(targetPoint.y)
        needed=max(needed,targetPoint.z+max(across,high)/rate)
      }
    }
    extra=max(needed,decay(extra,0,4.817,t))
    if(extra>.01){
      behind.set(0,0,1).applyQuaternion(camera.quaternion)
      camera.position.addScaledVector(behind,min(58,extra))
      camera.updateMatrixWorld()
    }
  }
  s.frameBall=s.groupView=null
  g.view.yaw=f.yaw;g.view.pitch=-.19;g.view.close=false
 }
 function ui(stat,sub,primary,icon=f.icon,title=labels[f.id]){
   if(s.done)return
   Object.assign(state.brief,{title,stat,sub})
   s.primary=primary;s.icon=icon
 }
 function score(points,success,summary,detail=''){
   if(s.done)return
   s.done=true;ending=s.time;s.pull.enabled=false;s.pull.cancel()
   const first=!g.profile.stamps['sport.won.'+f.id]
   let xp=0
   if(points>0){
    records[highKey]=max(high,points)
    const wins=success?1:0

    xp=min(22,3+Math.round(points*.86))+5*wins
    if(first&&success){xp+=6;g.profile.stamps['sport.won.'+f.id]=1}
    const title=first&&success?badges[f.id]:points>high?'Personal best':labels[f.id]
    g.award('sport',xp,0,title)
    // The original five-letter award stays compatible with earlier terms.
    const completed=five.every(k=>g.profile.stamps['sport.won.'+k])
    if(completed)g.award('sport',32,0,'Five letter athlete','sport.champion')
   }
   if(success){
    fx('stars',hero,1.09);sound('clap')
    const place=f.xyz(hero.u,0,hero.v)
    g.life?.react?.('win',place.x,place.z)
   }
   else sound('whistle')
   for(const a of [hero,...others]){
     a.run=0;a.du=0;a.dv=0;a.h=0;a.vy=0;a.dive=0;a.lean=0;a.duck=0
     a.left=a.right=null;a.pose=a===hero&&success?'cheer':''
   }
   teammate(g,f,others,success)
   state.noJump=true
   state.brief={title:summary,stat:detail||String(points),sub:xp?xp+' Sport XP':'Try another round'}
   g.save()
 }
 function tick(dt){
   if(!live)return
   s.time+=dt;s.dt=dt;energy()
   const input=g.input
   const speed=max(1,hypot(input.x||0,input.z||0))
   pad.x=(input.x||0)/speed;pad.z=(input.z||0)/speed
   pad.dx=input.lookX||0;pad.dy=input.lookY||0
   pad.e=s.e;pad.jump=!!input.jump
   if(!input.actionHeld||s.e)released=true
   pad.held=released&&!!input.actionHeld;pad.jumpHeld=!!input.jumpHeld
   s.e=false
   kit.begin(f)
   hero.sportPose='';hero.sportPhase=hero.sportStrength=0
   for(const q of others){q.sportPose='';q.sportPhase=q.sportStrength=0}
   if(!s.done){
    s.game.step(dt)
    if(!s.done)s.game.draw?.(dt)
   }
   if(!live)return
   put(g,f,hero,p,dt)
   pool.hide()
   kit.body(hero)
   for(const b of others)if(!b.hidden){pool.show(b.seed,b,f,dt);kit.body(b)}
   kit.finish()
   s.frame++
 }
 function offer(){
   if(!live)return
   const finished=s.done
   g.offer({id:'west-active-'+f.id,label:finished?'Again':s.primary,icon:finished?'flag':s.icon,
      priority:99,run(){
        if(!live)return
        if(finished&&s.time-ending>.356)quit('again',f.id)
        else if(!finished)s.e=true
      },
      secondary:{label:'Leave',icon:'stop',exit:true,run(){quit('leave',f.id)}}})
 }
 function enter(start){
   if(!g.begin(state))return false
   live=true
   g.noPosition=true;g.lockCamera=true;g.view.close=false
   g.camera.near=.061;g.camera.updateProjectionMatrix()
   s.game=start(s)
   tick(0)
   return true
 }
 function stop(){
   if(!live)return
   live=false
   s.game?.stop?.()
   pool.hide();kit.begin(null)
   Object.assign(p,old.p);Object.assign(g.view,old.view)
   g.noPosition=old.location;g.lockCamera=old.cam
   const camera=g.camera
   camera.fov=old.fov;camera.near=old.near;camera.far=old.far;camera.updateProjectionMatrix()
   quit('stop',f.id)
 }
 return {state,ctx:s,tick,enter,offer,stop}
}
