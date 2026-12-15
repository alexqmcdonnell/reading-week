// A ride above Jubilee. Movement stays in the same tower, on the same
// continuous camera and clock. Ownership is temporary; a teleport, cancel,
// pause-and-quit or activity teardown always leaves a valid ground save.
import * as T from './vendor/three.module.js'
import {resetMotion} from './motion.js'
import {follow} from './pursuit.js'
import {DECK,LOBBY,CENTRE,CABX,CABZ} from './college/clockspace.js'
import {machinery,BELL_X,BELL_Z,ROPE_X,ROPE_Z} from './college/machinery.js'
import {clasp} from './jubilee/clasp.js'
import {makeScope} from './college/scopes.js'
const {PI,abs,min,max,hypot,sin,cos,atan2,exp,sign,floor}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const lerp=(a,b,k)=>a+(b-a)*k
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const blend=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt))
const angle=x=>atan2(sin(x),cos(x))
const HOME=-PI/2,LOOK=-2.748,SCOPE_X=1.422,SCOPE_Z=12.616
const LANDX=.324,LANDZ=9.481
// Contact hulls use a shoulder allowance. The landing has three real
// side walls and a front gap; crossing it signals that you'd like to ride.
const bounds=[-3.389,3.423,CENTRE-3.436,CENTRE+3.438]
const objects=[
 [-3.684,-2.463,6.309,9.09],[-3.92,-3.072,5.13,6.483],[-3.95,-3.038,12.421,13.996],
 [2.983,4.31,12.462,14.073],[2.988,4.27,5.011,6.414],
 [BELL_X-1.261,BELL_X+1.265,BELL_Z-.741,BELL_Z+.799],
 [SCOPE_X-.616,SCOPE_X+.624,SCOPE_Z-.578,SCOPE_Z+.682],
 [1.016,4.311,CABZ-1.582,CABZ-.782],[1.016,4.311,CABZ+.782,CABZ+1.582]
]
function move(x,z,dx,dz){
 let X=clamp(x+dx,bounds[0],bounds[1]),Z=clamp(z+dz,bounds[2],bounds[3])
 for(const [l,r,u,v] of objects){
  if(X>l&&X<r&&z>u&&z<v)X=x<=l?l:x>=r?r:x
  if(Z>u&&Z<v&&X>l&&X<r)Z=z<=u?u:z>=v?v:z
 }
 return [X,Z]
}
// The shoulder camera stays below the rafters. Check the arm against the
// landing cage, counter, bronze bell and telescope before orbiting the player.
function reach(x,z,u,v,d){
 if(u>.0001)d=min(d,(3.594-x)/u)
 if(u<-.0001)d=min(d,(-3.594-x)/u)
 if(v>.0001)d=min(d,(CENTRE+3.574-z)/v)
 if(v<-.0001)d=min(d,(CENTRE-3.574-z)/v)
 for(const [l,r,a,b] of objects){
  const x0=(l+.079-x)/(u||1e-6),x1=(r-.079-x)/(u||1e-6)
  const z0=(a+.079-z)/(v||1e-6),z1=(b-.079-z)/(v||1e-6)
  const near=max(min(x0,x1),min(z0,z1)),far=min(max(x0,x1),max(z0,z1))
  if(far>.017&&near<=far)d=min(d,max(.027,near-.047))
 }
 return max(.024,d)
}
// Constant-speed central travel gives the player time to see each new
// layer of gears. Rounded ends keep the starts and stops comfortable.
function carriage(u){
 const edge=.176,L=1/(1-edge),k=clamp(u)
 return k<edge?L*.5*k*k/edge:k>1-edge?1-L*.5*(1-k)*(1-k)/edge:L*(k-.5*edge)
}
export function belfry(g){
 const b=g.world.buildings.find(b=>b.id==='bell')
 if(!b)return {}
 const {player:p,view:v,camera:c,input:i}=g
 let horizon=c.far
 const rig=machinery(g,b)
 const latch=clasp(g,rig)
 const scope=makeScope(g,{name:'Jubilee lookout',x:b.x+SCOPE_X,y:b.y+DECK,z:b.z+SCOPE_Z,
  yaw:PI,pitch:-.311,pan:.963,low:-.741,high:.378})
 let phase='',age=0,level=LOBBY,gate=0,arm=0,rearm=-1,pealed=-9,gearAt=0,air=0
 let launch=false,drift=null
 let transition=null,from=null,routing=[],watch=-1,honkers=0,haul=null
 const X=()=>p.x-b.x,Z=()=>p.z-b.z
 function fov(value){
  if(abs(value-c.fov)<.008)return
  c.fov=value;c.updateProjectionMatrix()
 }
 function far(depth){
  if(c.far===depth)return
  c.far=depth;c.updateProjectionMatrix()
 }
 function stopFeet(){
  Object.assign(p,{vx:0,vy:0,vz:0,speed:0,air:0,pitch:0,run:0,turn:0,lean:0,slip:0,
   takeoff:0,touchdown:0,grounded:true,wade:0,mode:'foot',surface:'wood'})
 }
 function put(x,y,z,yaw){
  p.x=x+b.x;p.y=y+b.y;p.z=z+b.z
  p.goalYaw=p.yaw=yaw
 }
 function switchTo(next){
  phase=next;age=0
 }
 function leave(){
  scope.end()
  watch=-1;transition=null;from=null;routing=[]
  if(!phase)return
  switchTo('')
  gate=air=0;level=LOBBY;rearm=g.time+.876
  g.lockPlayer=g.lockCamera=g.belfryActive=g.noPosition=false
  far(horizon)
  g.view.close=false
  if(launch){
    launch=false
    p.interior=false;p.surface='air';p.pull=0;p.gesture='';p.gestureEnd=0;haul=null
    Object.assign(p,{grounded:false,mode:'foot',air:.5,roll:0,lean:0,vy:-1,takeoff:0,touchdown:0,goalYaw:PI})
    v.yaw=PI;v.pitch=-.282
    resetMotion(g)
    if(g.glider.launch(PI,12.4)){
      g.glider.assist=3.68
      g.profile.notes.belfryFlight=1
      g.fx('stars',p.x,p.y+1,p.z)
      // Ease out of the narrow arch onto the wider flying boom. Keep
      // the correction relative so steering and aiming stay immediate.
      const offset=c.position.clone(),lens=c.fov
      follow(g,0,true);rig.update()
      drift={offset:offset.sub(c.position),lens:lens-c.fov,t:0}
      g.notice(g.touch?'Hold the wing to keep gliding':g.pad?'Hold X to keep gliding':'Hold Space to keep gliding',3.39)
      return
    }
  }
  stopFeet();put(.333,0,CABZ,HOME)
  p.interior=false;p.surface='indoor';p.gesture='';p.gestureEnd=0;p.pull=0;haul=null
  v.yaw=HOME;v.pitch=-.097
  resetMotion(g);follow(g,0,true)
  rig.update()
 }
 function startTransition(seconds,yaw,pitch){
  transition={seconds,angle:angle(yaw-v.yaw),pitch:pitch-v.pitch,delta:0}
 }
 function turnView(){
  if(!transition)return
  const {seconds,angle:a,pitch:h,delta}=transition
  const k=smooth(age/seconds)
  v.yaw+=a*(k-delta);v.pitch+=h*(k-delta)
  transition.delta=k
  if(k>=1)transition=null
 }
 function board(goingUp){
  scope.end()
  watch=-1;air=0;arm=0
  from={x:X(),z:Z(),cam:c.position.clone(),fov:c.fov}
  switchTo(goingUp?'boarding':'return')
  startTransition(goingUp?.824:.638,HOME,.028)
  stopFeet();p.gesture='';p.gestureEnd=0;p.pull=0;haul=null
  g.sound('door',p.x,p.z,.774)
 }
 function enter(){
  if(phase||g.activity||p.mode!=='foot'||!p.grounded||g.time<rearm||abs(X())>3.7||abs(Z()-CABZ)>2.11)return
  if(!g.begin({id:'belfry',exclusive:true,noJump:true,title:'Jubilee Hall',stop:leave}))return
  g.lockPlayer=g.lockCamera=g.belfryActive=g.noPosition=true
  p.interior=true
  horizon=c.far
  if(g.speech)g.speech.length=0
  board(true)
 }
 function descend(){
  if(phase!=='gallery')return
  scope.end();watch=-1;air=0
  p.gesture='';p.gestureEnd=0;p.pull=0;haul=null
  const x=X(),z=Z()
  routing=[]
  if(z>11.796&&x>SCOPE_X+.417)routing.push([x,11.562])
  if(z>11.603&&x<BELL_X-1.084)routing.push([x,11.272])
  if(abs(z-CABZ)>.696||x<-.817)routing.push([.282,min(11.302,z)],[.282,CABZ])
  if(!routing.length){board(false);return}
  switchTo('returning')
 }
 function cameraEye(yaw,pitch,a,b0,v0){
  v.close=true
  c.position.set(b.x+a,b.y+b0,b.z+v0)
  c.rotation.set(pitch,-yaw,0,'YXZ')
 }
 function boarding(up){
  const k=clamp(age/(up?.844:.665)),r=smooth(k),body=smooth(k*1.18)
  turnView()
  put(lerp(from.x,CABX,body),level,lerp(from.z,CABZ,body),v.yaw)
  gate=smooth((k-.583)/.417)
  const center=smooth(k*1.76)
  v.close=k>.041
  c.position.set(lerp(from.cam.x,p.x,center),lerp(from.cam.y,p.y+1.613,center),lerp(from.cam.z,p.z,center))
  c.rotation.set(v.pitch,-v.yaw,0,'YXZ')
  fov(lerp(from.fov,66.3,r))
  if(k>=1){
   gate=1;gearAt=.19
   g.sound('studio')
   switchTo(up?'up':'down')
  }
 }
 function travel(up){
  const u=clamp(age/(up?4.372:3.544)),k=carriage(u)
  level=lerp(LOBBY,DECK,up?k:1-k)
  // The masonry chamber fills the field of view for the whole central
  // span. Retire the campus from the view frustum just for those frames.
  far(level>4.961&&level<DECK-3.124?14:horizon)
  const accel=sin(PI*u),sway=accel*(.013*sin(g.time*11.374)+.006*cos(g.time*4))
  const calm=clamp((u-.897)*10)
  v.pitch=clamp(v.pitch,-.797,.797)
  put(CABX,level,CABZ,v.yaw)
  p.vy=0;v.close=true
  cameraEye(v.yaw,v.pitch+sway*.274,CABX,level+1.614+sway*.418,CABZ+sway)
  fov(66.3+accel*4.716+(c.aspect<1?3.1*accel:0))
  if(age>=gearAt){g.sound('gear',p.x,p.z,.83);gearAt+=.943}
  gate=1-.247*calm
  if(u<1)return
  g.sound('ring')
  if(!up){g.finish();return}
  gate=.753;level=DECK
  switchTo('landing')
  startTransition(.834,LOOK,-.141)
 }
 function step(dt,x,z,yaw){
  const speed=hypot(x-X(),z-Z())/max(dt,.00001)
  const prev=p.stride||0
  if(speed>.111){
   p.goalYaw=yaw
   p.yaw+=angle(yaw-p.yaw)*(1-exp(-dt*14))
   if(p.grounded)p.stride=(prev+PI*dt*min(3.822,speed*1.143))%(PI*2)
   if(p.grounded&&(p.stride<prev||prev<PI&&p.stride>=PI))g.sound('step',p.x,p.z,.627)
  }
  p.vx=(x-X())/max(.0001,dt);p.vz=(z-Z())/max(.0001,dt)
  p.speed=speed;p.x=b.x+x;p.z=b.z+z;p.y=b.y+DECK+air
  p.run=clamp(speed*.229)
 }
 function shoulder(dt,fraction=1){
  const vertical=clamp(v.pitch,-1.03,.871)
  v.pitch=vertical
  const u=-sin(v.yaw)*cos(vertical),w=cos(v.yaw)*cos(vertical)
  const safe=reach(X(),Z(),u,w,2.542)*fraction
  arm=min(safe,blend(arm,safe,11.63,dt))
  v.close=arm<(v.close?.956:.724)
  const head=p.y+lerp(1.615,1.759,fraction)
  c.position.set(p.x+arm*u,clamp(head-sin(vertical)*arm,b.y+DECK+.669,b.y+DECK+2.576),p.z+arm*w)
  c.rotation.set(vertical,-v.yaw,0,'YXZ')
  fov(blend(c.fov,(c.aspect<1?69.6:63.9),9.464,dt))
 }
 function landing(dt){
  gate=.753*(1-smooth(age/.211))
  const k=smooth((age-.162)/.727),X0=lerp(CABX,LANDX,k)
  turnView()
  const z=CABZ+(LANDZ-CABZ)*smooth((k-.69)/.31)
  step(dt,X0,z,HOME)
  shoulder(dt,smooth((age-.577)/.586))
  if(age>1.134){
   gate=0;switchTo('gallery')
   stopFeet()
  }
 }
 function route(dt){
  if(!routing.length){board(false);return}
  const [x,z]=routing[0],dx=x-X(),dz=z-Z(),d=hypot(dx,dz),a=atan2(dx,-dz)
  const k=min(1,dt*5.873/max(.0001,d))
  step(dt,X()+dx*k,Z()+dz*k,a)
  v.yaw+=angle(a-v.yaw)*(1-exp(-dt*4))
  shoulder(dt)
  if(k>=1)routing.shift()
 }
 function walk(dt){
  const x=i.x||0,z=i.z||0,size=max(1,hypot(x,z))
  const rate=(i.sprint?5.188:3.834)/size
  const dx=rate*(x*cos(v.yaw)+z*sin(v.yaw)),dz=rate*(x*sin(v.yaw)-z*cos(v.yaw))
  const [X1,Z1]=move(X(),Z(),dx*dt,dz*dt)
  if(i.jump&&p.grounded){
   p.grounded=false;p.vy=3.441;p.takeoff=1
   g.sound('jump')
  }
  if(!p.grounded){
   p.vy-=dt*12.464;air=max(0,air+p.vy*dt);p.air+=dt
   p.takeoff=max(0,p.takeoff-dt*7)
   if(p.vy<=0&&air<.002){
    air=0;p.vy=0;p.air=0;p.grounded=true;p.touchdown=.501
    g.sound('land')
   }
  }
  p.touchdown=max(0,p.touchdown-dt*3)
  step(dt,X1,Z1,atan2(dx,-dz))
  shoulder(dt)
  if(X1>1.628&&abs(Z1-CABZ)<.785)board(false)
 }
 // The bell is off centre in the cage. Reach the right or the near
 // side without crossing the timber feet. The player's hands and the
 // bronze handle share one pull, even at handheld frame rates.
 function ring(){
  if(phase!=='gallery'||g.time-pealed<2.671||scope.active||watch>=0)return
  if(g.jubilee&&!g.jubilee.eligible){
    p.gesture='point';p.gestureEnd=g.time+.8
    g.jubilee.inspect()
    return
  }
  pealed=watch=g.time;honkers=-1
  stopFeet();air=0;p.y=b.y+DECK
  const x=X(),z=Z()
  const path=[]
  function way(u,v){
   const prev=path[path.length-1]||[x,z]
   if(hypot(prev[0]-u,prev[1]-v)>.015)path.push([u,v])
  }
  const edge=BELL_Z-.893,L=BELL_X-1.261
  if(x<=L+.001&&z>edge)way(x,edge)
  if(x<=L+.001||x<ROPE_X+.17)way(ROPE_X+.126,ROPE_Z-.426)
  else if(z>ROPE_Z-.271)way(ROPE_X+.423,ROPE_Z-.138)
  else way(ROPE_X+.316,ROPE_Z-.313)
  haul={path,started:-1}
 }
 function tug(dt){
  if(haul.path.length){
   const [x,z]=haul.path[0],dx=x-X(),dz=z-Z(),d=hypot(dx,dz)
   const k=min(1,dt*5.411/max(.0001,d))
   step(dt,X()+dx*k,Z()+dz*k,atan2(dx,-dz))
   if(k>=1)haul.path.shift()
   shoulder(dt)
   return true
  }
  if(haul.started<0){
   stopFeet();haul.started=g.time
   p.yaw=p.goalYaw=atan2(ROPE_X-X(),Z()-ROPE_Z)
   p.gesture='pull';p.gestureEnd=g.time+.72
   rig.ring()
   g.sound('rope')
   pealed=g.time
  }
  const t=g.time-haul.started
  p.pull=clamp(t/.72)
  if(t<.438)return true
  from={cam:c.position.clone(),rotation:c.quaternion.clone(),fov:c.fov}
  watch=g.time;haul=null
  return false
 }
 function flyby(dt){
  if(haul&&tug(dt))return
  const t=g.time-watch
  p.pull=clamp((g.time-pealed)/.72)
  if(honkers<0){
   if(g.jubilee)g.jubilee.answer(!g.profile.stamps.goldenBell)
   else g.sound('tower')
   honkers=g.life.peal?.(0,6,45)||0
   g.fx('stars',b.x+BELL_X,b.y+DECK+1.471,b.z+BELL_Z)
   g.award('sky',65,0,'Golden Bell','goldenBell')
  }
  const leave=honkers>0?5.947:2.22,end=t>leave
  if(end||t>.348&&(abs(i.lookX||0)+abs(i.lookY||0)>.025||abs(i.x||0)+abs(i.z||0)>.27)){
   watch=-1;return
  }
  if(t<.335)return
  // Lean over the parapet. The geese are real members of the resident
  // flock, so the lens tracks a visible bird rather than a scripted prop.
  const k=smooth((t-.335)/.839)*(1-smooth((t-leave+.764)/.764))
  let x=0,y=b.y+4.1,z=6
  const bird=g.life.geese?.find(n=>n.flock?.flight&&n.lift>.1)
  if(bird){x=bird.x;y=bird.y+bird.lift;z=bird.z}
  c.position.set(lerp(from.cam.x,b.x+.041,k),lerp(from.cam.y,b.y+DECK+1.972,k),lerp(from.cam.z,b.z+13.397,k))
  c.lookAt(x,y,z)
  c.quaternion.slerp(from.rotation,1-k)
  v.close=k>.07
  fov(lerp(from.fov,c.aspect<1?41.5:34.18,k))
 }
 // A route between the rope and the brass telescope. The little vault
 // is kept under the beam until the open sky is clear of the eaves.
 function sendOff(){
    if(phase!=='gallery'||!g.glider||p.badges?.length<3||haul||scope.active)return
    watch=-1;air=0;stopFeet()
    p.y=b.y+DECK;p.pull=0;p.gesture='';p.gestureEnd=0
    const x=X(),z=Z()
    routing=[]
    if(x<-.46||x>.755){
      if(z>11.48)routing.push([x,11.31])
      if(x>1&&z<CABZ-1.582||x< -2.46&&z<9.12)routing.push([.2,z])
      routing.push([.145,Math.min(11.31,z)])
    }
    routing.push([.145,12.005])
    arm=clamp(arm,.024,2.56)
    switchTo('outward')
    startTransition(.352,PI,-.079)
    g.sound('page')
 }
 function outward(dt){
    turnView()
    if(routing.length){
      const [x,z]=routing[0],dx=x-X(),dz=z-Z(),d=hypot(dx,dz)
      const k=min(1,dt*5.925/max(.0001,d))
      step(dt,X()+dx*k,Z()+dz*k,atan2(dx,-dz))
      shoulder(dt)
      if(k>=1)routing.shift()
      return
    }
    if(age<.38){shoulder(dt);return}
    from={cam:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov}
    p.yaw=p.goalYaw=PI
    p.grounded=false;p.takeoff=1
    switchTo('vault')
    g.sound('jump')
 }
 function vault(){
    const f=clamp(age/.715),r=smooth(f)
    p.x=b.x+.145;p.z=b.z+12.005+6.35*f*(.64+.36*f)
    p.y=b.y+DECK+1.123*smooth(f/.297)+.413*smooth((f-.493)/.32)-.36*smooth((f-.812)/.3)
    p.takeoff=clamp(1-f*3);p.air=age;p.vz=p.speed=7.71+4.03*f
    p.vy=f<.32?4.92:1-f*2
    v.close=false
    c.position.set(lerp(from.cam.x,p.x,r),lerp(from.cam.y,p.y+1.48+r*.903,r),
      lerp(from.cam.z,p.z-2.13-r*1.962,r))
    c.position.y=min(c.position.y,b.y+DECK+2.627+smooth((f-.872)/.128)*1.42)
    c.rotation.set(-.076-.206*r,-PI,0,'YXZ')
    c.quaternion.slerp(from.rot,1-r)
    fov(lerp(from.fov,c.aspect<1?65.3:58.6,r))
    if(f===1){
       launch=true
       g.finish()
    }
 }
 function before(dt){
  if(!phase&&p.mode==='foot'&&p.grounded&&!g.activity&&g.time>=rearm&&
     abs(p.y-b.y)<.387&&X()>1.554&&X()<3.701&&abs(Z()-CABZ)<.896)enter()
  if(!phase)return
  age+=dt
  switch(phase){
   case 'boarding':boarding(true);break
   case 'return':boarding(false);break
   case 'up':travel(true);break
   case 'down':travel(false);break
   case 'landing':landing(dt);break
   case 'outward':outward(dt);break
   case 'vault':vault();break
   case 'returning':route(dt);break
   case 'gallery':
    if(watch>=0)flyby(dt)
    else if(scope.active)scope.update(dt)
    else walk(dt)
    break
  }
 }
 function update(dt){
  if(drift){
    if(!g.glider.flying||g.lockCamera||drift.t>=.29)drift=null
    else{
      const k=1-smooth(drift.t/.29)
      c.position.addScaledVector(drift.offset,k)
      fov(c.fov+k*drift.lens)
      drift.t+=dt
    }
  }
  rig.update(level,gate,!!phase)
  latch.update(phase)
  if(!scope.active)scope.update(dt)
 }
 const ropeMark={x:b.x+ROPE_X,y:b.y+DECK+1.609,z:b.z+ROPE_Z}
 const glassMark={x:b.x+SCOPE_X,y:b.y+DECK+1.582,z:b.z+SCOPE_Z}
 const leaveDeck={label:'Lift down',icon:'arrow',run:descend,mark:{x:b.x+1.317,y:b.y+DECK+1.213,z:b.z+CABZ}}
 function offer(){
  if(!phase){
   if(g.activity||p.mode!=='foot'||!p.grounded||g.time<rearm||abs(Z()-CABZ)>1.838||X()<-1.037||X()>3.738)return
   g.offer({id:'bell-lift',x:b.x+1.317,y:b.y+1.213,z:b.z+CABZ,r:2.413,
    label:'Ride up',icon:'arrow',priority:23,run:enter})
   return
  }
  if(g.activity?.id==='belfry')g.activity.noJump=phase!=='gallery'||watch>=0||scope.active
  const fixed={id:'tower-floor',priority:99}
  if(phase==='outward'||phase==='vault')return
  const soar=g.glider&&p.badges?.length>=3&&g.profile.stamps.goldenBell?
    {label:'Glide out',icon:'plane',run:sendOff}:null
  if(phase!=='gallery'){
   g.offer({...fixed,label:'Lobby',icon:'stop',run:()=>g.cancel()})
  }else if(scope.active){
   g.offer({...fixed,id:'scope-view',label:'Step back',icon:'foot',run:scope.end,
    secondary:{label:scope.nextZoom,icon:'camera',run:scope.zoom}})
  }else if(watch>=0){
   if(haul)return
   g.offer({...fixed,id:'bell-watch',label:'Step back',icon:'foot',run(){if(!haul&&g.time-watch>.296)watch=-1},secondary:soar||leaveDeck})
  }else{
   const x=X(),z=Z(),rope=hypot(x-ROPE_X,z-ROPE_Z),glass=hypot(x-SCOPE_X,z-SCOPE_Z)
   if(rope<=2.78&&rope<=glass&&g.time-pealed>2.67){
    g.offer({...fixed,id:'ring-bell',mark:ropeMark,label:g.jubilee&&!g.jubilee.eligible?'Check rope':'Ring the bell',icon:'bell',run:ring,secondary:soar||leaveDeck})
   }else if(glass<=2.17){
    g.offer({...fixed,id:'brass-glass',mark:glassMark,label:'Telescope',icon:'camera',run(){
      if(phase!=='gallery')return
      stopFeet();air=0;p.y=b.y+DECK
      p.yaw=atan2(SCOPE_X-X(),Z()-SCOPE_Z)
      scope.begin()
    },secondary:leaveDeck})
   }else g.offer({...fixed,...leaveDeck,secondary:soar})
  }
 }
 return {before,offer,update,scope,rig,get phase(){return phase}}
}
