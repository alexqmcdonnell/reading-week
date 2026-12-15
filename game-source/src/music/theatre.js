// Wind the little island by turning its crank, nudging either stick
// direction or pressing the primary action. Each tooth of the ratchet
// lifts the curtain a fraction and plucks the selected roll.
import {uncover} from '../worklight.js'
import * as T from '../vendor/three.module.js'
import {smooth,mix,clamp} from '../shore.js'
import {mechanism} from './mechanism.js'
import {bell} from '../festival/route.js'
const {PI,sin,cos,atan2,hypot,floor,max,min,abs}=Math,TAU=2*PI
const house=[0,4,2,1,0,4,5,4,2,4,7,5,4,2,1,0]
function library(g){
  const own=g.profile?.notes?.single
  const tape=g.profile?.records?.['music.single']
  const list=[]
  if(typeof tape==='string'&&/^[1-4]{4,8}$/.test(tape))
    list.push({title:'Your tape',notes:tape.split('').map(n=>[0,2,4,7][Number(n)-1])})
  if(Array.isArray(own)&&own.length>=5&&own.length<=12&&own.every(k=>Number.isInteger(k)&&k>=0&&k<8))
    list.push({title:'Borrowed Time',notes:own.slice()})
  const encore=g.profile?.notes?.encore
  if(Array.isArray(encore)&&encore.length===7&&encore.every(k=>Number.isInteger(k)&&k>=0&&k<8))
    list.push({title:'Seven encores',notes:encore.slice()})
  list.push({title:'Loonlight',notes:house})
  return list
}
function lens(g,site){
 const c=g.camera
 if(!c)return null
 const v=g.view
 const prev={eye:c.position.clone(),turn:c.quaternion.clone(),fov:c.fov,lock:g.lockCamera,
   yaw:v.yaw,pitch:v.pitch,close:v.close}
 const cam=new T.PerspectiveCamera()
 const x=site.target.x,y=site.y,z=site.target.z-.734
 const target=new T.Vector3(x,y+1.513,z+.227)
 const centre=new T.Vector3(x+.684,y+.655,z+.738),b=new T.Vector3()
 g.lockCamera=true
 let fade=0
 const eye=(dt,leaving,age,show)=>{
   const tall=c.aspect<=1
   fade=clamp(fade+dt*(leaving?-2.56:1.86))
   const t=smooth(0,1,fade)
   const dist=2.669-.151*show
   const pan=show*.081*sin(age*.75)
   cam.position.set(x+pan,y+1.588+.079*show,z+dist)
   target.y=y+1.461+(tall?.094:.264)*show
   cam.lookAt(target)
   const w=tall?.912:.458,h=tall?.481:.937
   const size=max(1.094/(c.aspect*w),1.128/h)/(dist-.655)
   // Move a little closer once the crank has been wound.
   const f=2*Math.atan(size*(1-(tall?.067:.134)*show))*180/PI
   v.yaw=prev.yaw;v.pitch=prev.pitch;v.close=t>.33||prev.close
   c.fov=mix(prev.fov,f,t)
   c.position.lerpVectors(prev.eye,cam.position,t)
   c.quaternion.slerpQuaternions(prev.turn,cam.quaternion,t)
   c.updateProjectionMatrix()
   if(tall){
     c.projectionMatrix.elements[9]-=.327*t
     c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
   }
   c.updateMatrixWorld()
   return fade
 }
 const grip=()=>{
   b.copy(centre).project(c)
   const x=(1+b.x)*.5,y=(1-b.y)*.5
   b.copy(centre);b.y+=.142;b.project(c)
   return {x,y,r:abs(y-(1-b.y)*.5)}
 }
 const leave=()=>{
   c.position.copy(prev.eye);c.quaternion.copy(prev.turn);c.fov=prev.fov
   c.updateProjectionMatrix();c.updateMatrixWorld()
   g.lockCamera=prev.lock
   v.yaw=prev.yaw;v.pitch=prev.pitch;v.close=prev.close
 }
 return {eye,grip,leave}
}
export function theatre(g,room){
 const site=room.theatre
 const p=g.player
 const data=g.profile.records
 const q={open:.68,travel:2.17,turn:0,pulse:0,shine:0,index:-1,notes:library(g)[0].notes}
 let model,active,cam,updated=-5,touched,swipe=0,former=null
 const here=site.target
 const sound=(k,a=1)=>g.sound?.(k,undefined,undefined,a)
 const pressed=g.profile.stamps?.['music.theatre']===true||g.profile.stamps?.['music.theatre']===1
 let displayed=pressed
 function end(){
   if(!active)return
   active.leaving=true
   active.drag=null
 }
 function touch(x,y,phase){
   const a=active
   if(!a||a.leaving)return
   if(phase==='end'){touched=null;return}
   const v=cam?.grip()||{x:.7,y:.5,r:.07},sx=(x-v.x)*(g.camera?.aspect||1),sy=y-v.y
   const angle=atan2(sy,sx)
   if(phase==='start'){
     touched={x,y,angle,crank:hypot(sx,sy)<max(.112,v.r*3.1)}
   }else if(touched){
     const raw=angle-touched.angle
     const delta=touched.crank?atan2(sin(raw),cos(raw)):(x-touched.x)*11+(touched.y-y)*3
     swipe+=clamp(delta,-1.57,1.57)
     touched.angle=angle;touched.x=x;touched.y=y
   }
 }
 function start(){
   if(g.activity)return
   const list=library(g)
   const selection=Math.max(0,list.findIndex(s=>s.title===data['music.theatre.song']))
   const a={id:'theatre',title:'Loonlight',phase:'wind',tabletop:true,exclusive:true,noLook:true,noJump:true,freeze:true,
    amount:0,sign:1,velocity:0,push:0,age:0,time:0,show:0,brief:{},list,choice:selection,
    job:{touch},stop(){
      if(active!==a)return
      active=null;touched=null;swipe=0
      q.shine=0;q.index=-1;q.pulse=0
      cam?.leave();cam=null;former=null
    }}
   if(!g.begin(a))return
   active=a
   cam=lens(g,site)
   q.notes=list[a.choice].notes
   q.open=.367;q.wound=0;q.turn=0
   q.travel=1.53-.9*TAU;q.shine=0
   sound('studio',.63)
 }
 function change(){
   if(!active||active.phase!=='wind')return
   active.choice=(active.choice+1)%active.list.length
   q.notes=active.list[active.choice].notes
   data['music.theatre.song']=active.list[active.choice].title
   q.pulse=1;q.index=0
   sound('studio',.69)
   sound('key'+q.notes[0],.68)
 }
 function wind(){
   if(!active||active.leaving)return
   if(active.phase==='play'){active.still=!active.still;sound('studio',.58);return}
   if(active.phase==='end'){active.dwell=0;active.amount=0;active.phase='wind';active.time=0;active.still=false;active.show=0;active.push=0;active.velocity=0;q.index=-1;former=null}
   active.push=min(2.1,active.push+1.16)
 }
 function beginShow(a){
   a.phase='play';a.time=0;a.index=-1;a.show=0
   a.velocity=a.push=0
   a.startTravel=q.travel;a.startTurn=q.turn
   q.open=1;q.index=0;q.pulse=1
   sound('studio',.61);sound('ship',.57)
   data['music.theatre.song']=a.list[a.choice].title
 }
 function done(a){
   a.phase='end';a.time=12;a.still=false
   displayed=true
   q.index=-1;q.pulse=1
   sound('clap',.73)
   if(!g.profile.stamps?.['music.theatre']){
     g.award?.('music',50,6,'Loonlight · The paper island','music.theatre')
   }else sound('handclap',.69)
   g.save?.()
 }
 function winding(a,dt,h){
   const held=g.input?.actionHeld&&a.age>.31
   if(a.push>0)a.push=max(0,a.push-dt)
   const key=abs(h)>.15?h:held||a.push>0?1:0
   const pulse=abs(swipe)>.002
   const rate=pulse?clamp(swipe/max(.004,dt),-12.7,12.7):key*6.29
   a.velocity+=(rate-a.velocity)*(1-Math.exp(-(pulse?28:key?11:7.4)*dt))
   const old=a.amount
   const limit=2*TAU-old
   const step=clamp(pulse?swipe:a.velocity*dt,-limit,limit)
   a.amount=min(2*TAU,a.amount+abs(step))
   if(abs(step)>.001)a.sign=step>0?1:-1
   q.turn+=step
   q.travel+=step*.45
   const oldTooth=floor(old*6/TAU),next=floor(a.amount*6/TAU)
   if(oldTooth!==next){
     q.index=next-1;q.pulse=1
     sound('peg',.49)
     sound('key'+q.notes[q.index%q.notes.length],.493)
   }
   q.wound=next
   q.open=.286+.714*smooth(0,2*TAU,a.amount)
   if(a.amount>=2*TAU-.001)beginShow(a)
   const sub=g.touch?'Turn the handle or hold Wind':g.pad?'Left stick or hold A':'Hold E or turn with A / D'
   const song=a.list[a.choice]
   a.brief={title:song.title,sub,stat:next+' / 12'}
 }
 function concert(a,dt,h){
   const speed=a.still?abs(h)>.21?h*1.31:0:h<-.21?h*1.31:1+max(0,h)*.78
   a.time=clamp(a.time+dt*speed+swipe*.264,0,12)
   const f=a.time/12
   q.travel=a.startTravel+a.time*1.064
   q.turn=a.startTurn-a.sign*2*TAU*f
   q.open=1;q.wound=0
   q.shine=smooth(.16,1.138,a.time)
   const i=min(31,floor(a.time/.375))
   if(i!==a.index){
     const reversed=a.index>i
     a.index=i
     q.index=i;q.pulse=1
     const note=q.notes[i%q.notes.length]
     if(!reversed&&i%8===0)sound('crank'+floor(i/8),.68)
     sound('key'+note,reversed?.47:.762)
     if(i===9)sound('honk',.252)
     if(i===21)sound('loon',.334)
     if(i===28)sound('crankLight',.759)
   }
   a.show=smooth(0,1.21,a.time)*smooth(12,10.4,a.time)
   if(a.time>=12){done(a);return}
   const song=a.list[a.choice]
   const reverse=speed<0||swipe<-.02
   const still=a.still&&!speed&&abs(swipe)<=.02
   const sub=still?g.touch?'Swipe to scrub':g.pad?'Move stick to scrub':'A / D to scrub':
     reverse?'In reverse':g.touch?'Swipe to rewind':g.pad?'Left to rewind':'A to rewind'
   a.brief={title:song.title,sub,stat:still?'Ⅱ':reverse?'←':'♫'}
 }
 function task(dt){
   const a=active
   if(!a)return
   if(g.activity!==a||p.airborneRoof||p.gliding){if(g.activity===a)g.cancel();else a.stop();return}
   a.age+=dt
   if(a.phase==='end'){a.dwell=(a.dwell||0)+dt;if(a.dwell>19)end()}
   const h=(g.input?.x||0)||g.input?.z||0
   if(!a.leaving){
     if(a.phase==='wind')winding(a,dt,h)
     else if(a.phase==='play')concert(a,dt,h)
     else{
       q.shine=max(0,q.shine-dt*.411)
       a.brief={title:'Loonlight',sub:'Horseshoe Pier at 9 PM',stat:'Night flight'}
     }
   }
   swipe=0
   const fade=cam?.eye(dt,a.leaving,a.time,a.show)
   if(model&&cam)uncover(g,model.top,1.351,fade)
   if(a.leaving&&(!cam||fade<=0))g.finish()
 }
 function offer(){
   if(active){
     const a=active
     const ending=a.phase==='end'
     const swap=a.phase==='wind'&&a.list.length>1
     const playing=a.phase==='play'
     g.offer({id:'paper-curtain',label:ending?'Encore':playing?a.still?'Play':'Pause':'Wind',icon:playing&&!a.still?'pause':'note',priority:102,run:wind,
       secondary:ending?{label:'Find pier',icon:'map',run(){g.navigate?.(bell);end()}}:
         {label:swap?'Change tune':'Step out',icon:swap?'disc':'stop',run:swap?change:end}})
     return true
   }
   if(g.activity||p.mode!=='foot'||p.gliding||p.airborneRoof||p.loonRide)return false
   if(abs(p.x-site.x)>3.7||abs(p.z-site.z)>3.7)return false
   if((g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z))!==room.b)return false
   g.offer({id:site.id,label:'Paper theatre',icon:'stars',priority:23,x:here.x,y:here.y,z:here.z,r:2.48,run:start})
   return false
 }
 function update(dt){
   task(dt)
   q.pulse=max(0,q.pulse-dt*3.67)
   if(!g.scene||!globalThis.document?.createElement)return
   const v=g.camera?.position||p
   const d=hypot(v.x-here.x,v.y-here.y,v.z-here.z)
   if(!active&&d>43){if(model)model.top.visible=false;return}
   model??=mechanism(g,{...site,target:{...site.target,z:site.target.z-.734}})
   model.top.visible=true
   if(!active){
     if(g.time-updated<(d<10?.04:d<20?.096:.24))return
     q.travel+=clamp(g.time-updated,.0,.26)*(displayed?.223:.069)
     q.turn=.601+.37*sin(q.travel*.64)
     q.open=displayed?.96:.71;q.wound=0
     if(former!==data['music.single']){
       former=data['music.single'];q.notes=library(g)[0].notes
     }
   }
   model.pose(q);updated=g.time
 }
 return {offer,update,get active(){return !!active},get state(){return q}}
}
