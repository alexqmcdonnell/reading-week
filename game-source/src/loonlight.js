import * as T from './vendor/three.module.js'
import {smooth,mix,clamp} from './shore.js'
import {lantern} from './festival/bird.js'
import {procession} from './festival/glow.js'
import {jetty} from './festival/pier.js'
import {home,bell,processionPath,wrap,roofLimit} from './festival/route.js'
import {resetMotion} from './motion.js'
import {follow} from './pursuit.js'
const {PI,min,max,abs,hypot,sin,cos,exp,atan2}=Math
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const damp=(a,b,n,dt)=>mix(a,b,1-exp(-n*dt))
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const within=(x,v)=>Math.sign(x)*min(abs(x),v)
const speak=[
  'On loan from the sky. Please return by morning.',
  'The wait list is measured in club pins.',
  'The loon flies at nine. Best seats are outside.',
  'No reading required. Six pins and you’re aboard.'
]
// An alumni society got a waiver for one aircraft. The scale, wing beat,
// location at any hour and appearance belong to the same craft whether
// you are walking underneath, watching from a canoe or in the saddle.
export function loonlight(g){
 const {view:v,camera:c,player:p,profile:pr}=g
 const bird=lantern(g),lamps=procession(g,bird)
 const pier=jetty(g,bird.skin)
 const k=bird.root.position
 const api={active:false,phase:'asleep',riding:false,count:0,speed:0,glow:.27,finale:0,pitch:0,turn:0,bell,...home,
    age:0,offer,before,update,bird,pier,ride,glide,free,signal,photo}
 const seat=vec(),pivot=vec(),direction=vec(),eye=vec()
 const approach={from:vec(),to:vec(),yaw:0,t:0,end:0,mode:''}
 let played=-1,elapsed=-1,attempt=0,boarding=-1,leaving=false
 let saved=null,tryFree=false,heading=0,tilt=0,first=0
 let oldWing=-1,wing=.86,cooldown=0,linger=0,evoke=0
 let cameraYaw=0,arm=0
 const strike=(key,level=1)=>g.sound(key,k.x,k.z,level)
 function photo(q,eye){
    if(!bird.root.visible)return null
    const d=eye.distanceTo(k)
    if(d>291||d<3)return null
    q.copy(k).project(c)
    const w=g.world
    if(q.z<0||q.z>=1||hypot(q.x,q.y)>.546)return null
    for(let j=2;j<d-3;j+=max(.96,d*.018)){
       const u=j/d,x=mix(eye.x,k.x,u),y=mix(eye.y,k.y,u),z=mix(eye.z,k.z,u)
       if(w.height(x,z)>y||g.glider?.roofAt(x,z)>y)return null
    }
    return api.active?{id:'flight',name:'Flight of the Loon',pts:64}:{id:'lantern',name:'Loonlight',pts:26}
 }
 function signal(){
   pier.strike();strike('loonStart')
   cooldown=g.time+1.67
   if(api.riding){
      evoke=1
      g.fx('stars',p.x,p.y+.73,p.z)
      g.life?.react('score',p.x,p.z)
      return
   }
   g.sound('ring',bell.x,bell.z)
   g.fx('stars',bell.x,bell.y+1.51,bell.z)
   attempt++
   if(!api.active&&api.count>=6){ride();return}
   if(!api.active){
    elapsed=0
    g.bark('Loonlight · Ride at six pins',bell.x,bell.y+2.34,bell.z,3.88)
    g.award('sky',31,0,'Called the night flight','loonlight.firstCall')
   }else g.bark(speak[(attempt+1)%speak.length],bell.x,bell.y+2.34,bell.z,3.72)
 }
 function ride(){
   if(api.riding||g.activity||api.count<6||p.mode!=='foot'||!p.grounded)return false
   const prev={x:p.x,y:p.y,z:p.z,yaw:p.yaw,view:v.yaw,pitch:v.pitch,fov:c.fov,from:c.position.clone(),rot:c.quaternion.clone()}
   if(!g.begin({id:'loonlight',exclusive:true,freeze:true,noJump:true,noMove:api.count<9,stop:deplane}))return false
   saved=prev
   if(g.nav?.id===bell.id)g.nav=null
   api.riding=true;api.phase='boarding';api.active=true
   boarding=0;elapsed=0;tryFree=false;evoke=0;heading=0;linger=0;first=0;tilt=.009
   cameraYaw=home.yaw;arm=18;leaving=false
   g.lockPlayer=g.lockCamera=true
   g.noPosition=true
   v.close=false
   Object.assign(p,{mode:'seat',seatHeight:.489,loonRide:true,wade:0,grounded:false,lean:0,pitch:0,speed:0,vx:0,vy:0,vz:0,gesture:'wave',gestureEnd:g.time+1.88})
   resetMotion(g)
   strike('loonStart')
   return true
 }
 function free(){
   if(api.count<9||!api.riding||tryFree||elapsed<3.2)return
   tryFree=true;api.phase='free'
   heading=wrap(v.yaw-api.yaw)
   strike('loonNote')
   g.notice(g.touch?'Left stick · Turn and climb':g.pad?'Left stick · Turn and climb':'A D · Steer    W S · Climb or dive')
 }
 // Call the same lantern back instead of teleporting a second one down
 // to the platform. Walk away while it circles and it will wait for you.
 function recall(pickup){
    if(approach.mode==='pickup'&&pickup)return
    const r=approach
    r.mode=pickup?'pickup':'return'
    r.from.copy(k)
    r.yaw=api.yaw
    r.t=0
    r.to.set(home.x,home.y,home.z)
    const d=r.from.distanceTo(r.to)
    r.end=pickup?clamp(d/54,1.1,6.2):clamp(d/34,1.83,28)
    r.hump=min(89,d*.265)
    r.course=atan2(r.to.x-k.x,k.z-r.to.z)
    tryFree=false
    elapsed=-1
    if(pickup){
      g.bark('Right away, bud.',bell.x,bell.y+2.32,bell.z,2.5)
      cooldown=g.time+r.end-.068
    }
 }
 function recover(dt){
   const r=approach
   r.t+=dt
   const v=clamp(r.t/r.end),u=smooth(0,1,v)
   k.copy(r.from).lerp(r.to,u)
   k.y+=r.hump*sin(v*PI)
   api.phase='approach'
   api.yaw=wrap(r.yaw+wrap(r.course-r.yaw)*smooth(0,.23,v)+wrap(home.yaw-r.course)*smooth(.76,1,v))
   api.pitch=.28*cos(PI*v)*smooth(1,.79,v)
   api.turn=damp(api.turn,.12*sin(PI*2*v),3.7,dt)
   api.speed=(6*v-6*v*v)*r.from.distanceTo(r.to)/r.end
   if(v===1){
     const pickup=r.mode==='pickup'
     r.mode=''
     if(pickup&&gap(bell,p)<3.62)ride()
   }
 }
 function deplane(){
   const point=saved
   api.riding=false;g.lockPlayer=g.lockCamera=g.noPosition=false
   const drift=leaving&&p.y>6.5&&g.glider?.launch
   Object.assign(p,{mode:'foot',grounded:!drift,turn:0,roll:0,bank:0,birdSeat:0,loonRide:false,seatHeight:0,lean:0,gesture:'',gestureEnd:0,mount:1})
   c.fov=point.fov;c.updateProjectionMatrix()
   v.close=false;cooldown=g.time+.85
   const fly=api.yaw
   let ok=false
   if(drift){
     const speed=min(18,max(10,api.speed))
     const cross=fly+1.237
     Object.assign(p,{x:k.x+1.25*sin(cross),y:p.y+2.89,z:k.z-1.25*cos(cross),
      yaw:cross,vx:sin(cross)*speed,vz:-cos(cross)*speed,vy:3.47,air:.16})
     v.yaw=cross;v.pitch=-.254
     resetMotion(g)
     ok=g.glider.launch(cross,speed)
     if(ok){
       strike('loonDive')
       g.award('jump',44,0,'A very high five','loonlight.glider')
     }
   }
   if(!ok){
     Object.assign(p,{x:point.x,y:point.y,z:point.z,yaw:point.yaw,grounded:true,vx:0,vy:0,vz:0,air:0})
     v.yaw=point.view;v.pitch=point.pitch;resetMotion(g)
     g.sound('land',p.x,p.z)
   }
   follow(g,0,true)
   if(tryFree)recall(false)
   if(elapsed>=60)elapsed=-1
   boarding=-1;saved=null;leaving=false;heading=0
 }
 function glide(){
    if(!api.riding||elapsed<2.25)return
    leaving=true;g.finish()
 }
 function steering(dt){
   const dx=g.input.x||0,dy=g.input.z||0
   const radius=hypot(k.x,k.z)
   const inward=atan2(-k.x,k.z)
   let turn=clamp(dx,-1,1)
   if(radius>591){
     const toward=within(wrap(inward-api.yaw)*1.8,1)
     turn=mix(turn,toward,smooth(591,647,radius))
   }
   api.turn=damp(api.turn,turn,4.8,dt)
   api.yaw=wrap(api.yaw+dt*api.turn*.911)
   api.speed=damp(api.speed,(g.input.sprint?37.6:26.74)-api.pitch*8.23,1.47,dt)
   const u=sin(api.yaw),v=-cos(api.yaw)
   const x=k.x+dt*u*api.speed,z=k.z+dt*v*api.speed
   const height=max(roofLimit(g,x,z),roofLimit(g,x+u*33,z+v*33))
   const floor=max(9,height+13,g.world.height(x,z)+16)
   const lift=clamp((floor+5-k.y)/13)
   const rise=dy*.42*(1-.86*lift)+lift*.656
   api.pitch=damp(api.pitch,clamp(rise,-.42,.669)*smooth(178,161,k.y),2.14,dt)
   const eye=k.y+sin(api.pitch)*dt*api.speed
   k.set(x,min(177,max(eye,min(floor,k.y+dt*20.8))),z)
   first+=api.speed*dt
   if(first>548&&!pr.stamps['loonlight.pilot'])g.award('sky',77,0,'Pilot’s wings','loonlight.pilot')
 }
 function feast(t){
   if(api.count===12)return max(smooth(46,50,t)*smooth(59.74,56,t),smooth(.32,.84,evoke))
   return (api.count>5?.45:.159)*smooth(48,51,t)*smooth(56,53,t)
 }
 function animation(dt,menu=false){
   const t=g.time
   if(api.riding&&g.hour>=21&&g.hour<22.6)played=g.day
   api.count=p.badges?.length||0
   if(!api.riding&&!approach.mode&&g.day!==played&&g.hour>=21&&g.hour<22.6&&!menu){
     played=g.day
     if(elapsed<0)elapsed=(g.hour-21)*37.5
   }
   if(!api.riding&&elapsed>=60)elapsed=-1
   if(api.riding&&boarding<2.47)boarding=min(2.47,boarding+dt)
   else if(elapsed>=0&&!tryFree)elapsed+=dt
   const travelling=elapsed>=0||!!approach.mode
   api.active=travelling
   api.age=max(0,elapsed)
   if(approach.mode)recover(dt)
   else if(tryFree){
     api.phase='free';steering(dt)
   }else if(travelling){
      api.phase=boarding>=0&&boarding<2.47?'boarding':elapsed<2.4?'approach':elapsed>55?'landing':'tour'
      processionPath(api,elapsed,k)
   }else{
      api.phase='asleep';api.pitch=0;api.turn=0;api.speed=0
      k.set(home.x,home.y+.286*sin(t*.73),home.z)
      api.yaw=home.yaw+.069*sin(t*.47)
   }
   const b=1-g.light
   evoke=max(0,evoke-.136*dt)
   const fade=tryFree||approach.mode?1:smooth(.0,4,elapsed)*smooth(60,58,elapsed)
   const speed=1.42+1.56*fade+evoke*.44
   wing+=dt*speed
   const cycle=Math.floor(wing/(PI*2))
   if(cycle>oldWing&&api.active&&c.position.distanceToSquared(k)<21025)strike('loonWing',.74)
   oldWing=cycle
   api.glow=.23+.63*b+.16*fade+.1*evoke+.034*sin(t*3.7)
   api.finale=tryFree?api.count===12?smooth(.28,.62,evoke):0:feast(elapsed)
   api.x=k.x;api.y=k.y;api.z=k.z
   const o=bird.root
   o.visible=api.riding||c.position.distanceToSquared(k)<728*728
   o.rotation.set(api.pitch*.72,-api.yaw,-api.turn*.474,'YXZ')
   const move=sin(t*1.41)*.018
   o.rotation.z+=move
   bird.pose(wing,fade,api.glow,api.turn,sin(t*.427)*.092+api.turn*.162)
   o.updateMatrixWorld()
   seat.copy(bird.seat).applyMatrix4(o.matrixWorld)
   if(api.riding){
     const u=smooth(0,2.19,boarding)*(tryFree?1:smooth(60,58.12,elapsed))
     p.bank=o.rotation.z;p.pitch=o.rotation.x;p.birdSeat=u
     p.x=mix(saved.x,seat.x,u);p.z=mix(saved.z,seat.z,u)
     p.y=mix(saved.y,seat.y,u)+sin(u*PI)*3.23
     p.yaw=api.yaw
     p.speed=api.speed
   }
   // Lake reflection follows the real airship, including when piloted.
   g.sky.U.rwEcho?.value.set(k.x,k.y,k.z,api.glow)
 }
 function view(dt){
    const t=elapsed
    if(!api.riding)return
    const aspect=c.aspect,broad=aspect>1
    if(abs(g.input.lookX)+abs(g.input.lookY)>.001){
      heading=wrap(heading+g.input.lookX)
      tilt=clamp(tilt+g.input.lookY,-.498,.589)
      linger=g.time+3.14
    }
    if(linger<g.time){
      tilt=damp(tilt,0,1.96,dt)
      heading=damp(heading,0,1.77,dt)
    }
    const side=tryFree?0:1-smooth(2.37,9,t)
    const slide=side*(.83+.38*cos(t*.67))
    cameraYaw=wrap(cameraYaw+wrap(api.yaw+slide+heading-cameraYaw)*(1-exp(-6.309*dt)))
    const dive=sin(.412*t)*.029
    const pitch=clamp(.374-api.pitch*.33+side*.084+dive-tilt,-.126,1.03)
    const fov=broad?59.2+clamp(api.speed/36)*4:min(87,73+14*clamp((.77-aspect)*2.45))
    const reach=clamp(13.64/(Math.tan(fov*.5*PI/180)*max(.36,aspect)),20.73,39.2)
    arm=damp(arm,reach-.31*abs(api.turn),2.7,dt)
    direction.set(sin(cameraYaw)*cos(pitch),-sin(pitch),-cos(cameraYaw)*cos(pitch))
    pivot.set(k.x+sin(api.yaw)*2.63,k.y+2.16-api.pitch,k.z-cos(api.yaw)*2.63)
    eye.copy(pivot).addScaledVector(direction,-arm)
    c.position.copy(eye)
    c.lookAt(pivot)
    c.rotateZ(-api.turn*.061)
    const blend=smooth(0,2.11,boarding)
    const land=tryFree?0:smooth(58.29,60,t)
    const f=blend*(1-land)
    c.position.lerp(saved.from,1-f);c.quaternion.slerp(saved.rot,1-f)
    v.yaw=cameraYaw
    v.pitch=-pitch
    c.fov=mix(saved.fov,fov,f)
    c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 function before(dt){
    const was=elapsed
    animation(dt)
    if(api.riding){
      if(was<.56&&elapsed>=.56)strike('loonLift')
      if(was<10.7&&elapsed>=10.7)strike('loonDive')
      if(was<20.6&&elapsed>=20.6){
        strike('loonNote')
        if(!pr.stamps['loonlight.quad'])g.award('sky',33,0,'Aloft at Jubilee','loonlight.quad')
      }
      if(!tryFree&&was<50.5&&elapsed>=50.5){strike('loonSpark')}
      if(!tryFree&&elapsed>=60){
        strike('loonLand')
        g.award('sky',56,0,'Night school','loonlight.landing')
        g.finish()
      }else if(elapsed>2.25&&g.input.jump)glide()
      else{
        g.activity.brief=elapsed<3.16?{title:'Loonlight',sub:'Bellwether Lantern Society'}:null
        view(dt)
      }
    }
 }
 function offer(){
    if(api.riding){
      if(g.time<cooldown||elapsed<=2.25)return
      const control=api.count>=9&&!tryFree&&elapsed>3.2
      g.offer({id:'sky-cruise',priority:62,icon:control?'arrow':'bell',
        label:control?'Take the reins':tryFree&&api.count>=12?'Light the sky':'Ring',run:control?free:signal,
        secondary:{label:'Glide off',icon:'plane',run:glide}})
      return
    }
    if(g.activity||p.mode!=='foot'||!p.grounded||p.airborneRoof||g.time<cooldown||gap(bell,p)>3.45)return
    const available=api.count>=6
    const label=available?(api.active?'Call Loonlight':'Ride Loonlight'):api.active?'Pier bell':'Ring for Loonlight'
    g.offer({id:bell.id,x:bell.x,y:bell.y+1.47,z:bell.z,icon:available?'plane':'bell',priority:24,r:3.19,label,run:()=>{
       if(available){
        pier.strike()
        if(api.active&&k.distanceToSquared(approach.to.set(home.x,home.y,home.z))>.36)recall(true)
        else{approach.mode='';ride()}
       }else signal()
    }})
 }
 function update(dt){
   if(bird.root.visible)lamps.update(dt,api)
   else lamps.pins.visible=false
   pier.update()
 }
 animation(0,true)
 return api
}
