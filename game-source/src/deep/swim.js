import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix} from '../shore.js'
import {follow} from '../pursuit.js'
import {resetMotion,swimPop} from '../motion.js'
const {sin,cos,abs,min,max,atan2,hypot,PI,exp}=Math
const wrap=a=>atan2(sin(a),cos(a))
const vec=()=>new T.Vector3()
const approach=(x,y,rate,dt)=>mix(x,y,1-exp(-rate*dt))
export function swim(g,d){
 const p=g.player,w=g.world,c=g.camera,v=g.view
 const pivot=vec(),eye=vec(),start=vec(),ray=vec(),normal=vec(),origin=vec()
 const quat=new T.Quaternion(),from=new T.Quaternion(),angle=new T.Euler()
 let leap=0
 let launch,cooldown=0,last=0,fov=0,far=0,age=0,ascend=false,photoUntil=0
 function enter(){
   if(d.active||g.activity||p.mode!=='swim'||w.height(p.x,p.z)>-2.68||g.time<cooldown)return false
   if(!g.begin({id:'deep',passive:true,exclusive:true,freeze:true,stop}))return false
   const water=-w.height(p.x,p.z)
   start.copy(c.position);from.copy(c.quaternion)
   far=c.far;fov=c.fov
   g.lockPlayer=g.lockCamera=true
   Object.assign(d,{active:true,depth:.085,wet:0,echo:0})
   Object.assign(p,{flyingFins:!!g.profile.gear.fins,diveKit:.01,divePitch:0,vx:p.vx*.54,vy:0,vz:p.vz*.54,gesture:'',wade:1})
   launch=min(4.81,water-1.155)
   v.pitch=clamp(v.pitch,-.45,-.089);v.close=false
   ascend=false;last=g.time;photoUntil=0;age=0
   g.sound('diveIn',p.x,p.z,1)
   g.fx('splash',p.x,.07,p.z)
   return true
 }
 function stop(){
    if(!d.active)return
    d.active=false;d.depth=d.wet=d.echo=0;d.target=null
    d.hide()
    c.fov=fov;c.far=far;c.updateProjectionMatrix()
    Object.assign(p,{y:-1.15,grounded:false,wade:1,diveKit:0,divePitch:0,pitch:0,lean:0,vx:p.vx*.37,vy:0,vz:p.vz*.37})
    v.pitch=clamp(v.pitch,-.21,.17)
    g.lockPlayer=g.lockCamera=false
    resetMotion(g)
    follow(g,0,true)
    g.sound('diveOut',p.x,p.z,1)
    g.fx('splash',p.x,.07,p.z)
    cooldown=g.time+.65
 }
 function arc(){
   if(!leap)return
   if(g.time>leap||p.grounded||g.activity||p.mode!=='foot'||p.gliding){leap=0;return}
   if(p.y>1.85&&p.vy<1.4){
     if(g.input.jumpHeld)g.glider?.launch?.(p.yaw,13)
     leap=0
   }
 }
 function breach(){
    const yaw=v.yaw
    const x=sin(yaw),z=-cos(yaw)
    if(w.height(p.x,p.z)>-1.97||!w.clear(p.x,p.z,.53,0,3.4)||w.insideDock?.(p.x,p.z))return
    for(let j=1;j<6;j++){
       if(!w.clear(p.x+x*j,p.z+z*j,.55,j*.85,1.93)||w.insideDock?.(p.x+x*j,p.z+z*j))return
    }
    v.pitch=.102
    Object.assign(p,{mode:'foot',yaw,y:.04,vy:16.96,vx:11*x,vz:11*z,air:.04,grounded:false,wade:0,takeoff:1,flyingAt:g.time})
    g.sound('unfold',p.x,p.z,.87)
    g.fx('stars',p.x,.16,p.z)
    leap=g.time+1.31
    resetMotion(g);follow(g,0,true)
 }
 function surface(){
   ascend=true
   g.sound('diveIn',p.x,p.z,.21)
 }
 function cap(x,z,y){return d.reef?.ceiling?.(x,z,y)??Infinity}
 function step(dt,sway){
    const {input:i}=g
    const a=sin(v.yaw),b=cos(v.yaw)
    const s=min(1,hypot(i.x,i.z)),k0=1/max(1,hypot(i.x,i.z)),u=k0*i.x,z=k0*i.z
    const dx=z*a*cos(v.pitch)+u*b,dz=u*a-z*b*cos(v.pitch)
    const m=i.sprint?7.65:5.19
    let dy=z*sin(v.pitch)*m
    if(ascend)dy=10.1
    else if(i.jumpHeld)dy=max(dy,5.6)
    else if(age<1.6&&d.depth<launch)dy=min(dy,(d.depth-launch)*3.94)
    const k=8.23
    const shore=-w.shore(p.x,p.z)
    const back=smooth(125,158,shore),r=hypot(p.x,p.z)||1
    let vx=approach(p.vx,(ascend?.2:1)*dx*m-back*m*1.38*p.x/r,k,dt)
    let vz=approach(p.vz,(ascend?.2:1)*dz*m-back*m*1.38*p.z/r,k,dt)
    // Swim up from below the arch. Get into the
    // slipstream, then the last few kicks take us into open water.
    const end=ascend&&d.reef?.exit?.(p.x,p.z,-d.depth)
    if(end){
      const q=end.x-p.x,r=end.z-p.z,h=hypot(q,r)
      vx=approach(vx,6.43*q/max(h,.6),13,dt)
      vz=approach(vz,6.43*r/max(h,.6),13,dt)
      dy=0
    }
    let vy=approach(p.vy,clamp(dy,-8.2,10.1),age<1.55?7:6.34,dt)
    let x=p.x+vx*dt,z1=p.z+vz*dt
    // Sheet ice, wharf pilings and bedrock share one surface envelope.
    // A fast kick into a hull never teleports you on top of its deck.
    const oldY=-d.depth,h=d.bed(x,z1)
    if(cap(x,z1,oldY)<oldY+.42||h>oldY-.504||w.height(x,z1)>-1.73){
       const X=d.bed(p.x+.33,z1)-d.bed(p.x-.33,z1)
       const Z=d.bed(x,p.z+.33)-d.bed(x,p.z-.33)
       normal.set(-X,0,-Z)
       if(normal.lengthSq()<1e-6){x=p.x;z1=p.z;vx=vz=0}
       else{
         normal.normalize()
         const speed=min(0,vx*normal.x+vz*normal.z)
         vx-=normal.x*speed;vz-=normal.z*speed
         x=p.x+vx*dt;z1=p.z+vz*dt
         if(cap(x,z1,oldY)<oldY+.42||d.bed(x,z1)>oldY-.519||w.height(x,z1)>-1.73){x=p.x;z1=p.z;vx=vz=0}
       }
    }
    const bed=d.bed(x,z1)
    let pos=oldY+vy*dt
    if(pos<bed+.86){
       pos=max(oldY,pos)+min(.031,dt*2.87,bed+.864-max(oldY,pos))
       pos=max(pos,bed+.533)
       if(vy<0)vy*=.49
    }
    const lid=cap(x,z1,oldY)-.508
    if(pos>lid){
       pos=max(bed+.57,lid)
       if(age>.81&&i.jumpHeld&&d.reef?.exit?.(x,z1,oldY))ascend=true
       vy=min(0,vy)
    }
    if(!ascend){
      // The diver's eye reaches open air. Honour every swim stroke,
      // including a diagonal push, just as a deliberate rising kick.
      if(age>.53&&pos>=-.809&&lid>-.76&&(vy>.025||i.jumpHeld))ascend=true
      else if(age<=.53&&pos>-.807)pos=-.807
      if(!ascend)pos=min(pos,-.808)
    }
    d.depth=max(.074,-pos)
    p.x=x;p.z=z1;p.y=-d.depth-1.07+sway
    p.vx=vx;p.vz=vz;p.vy=vy
    p.speed=hypot(vx,vy,vz)
    p.stride+=dt*PI*(1.06+min(2,p.speed*.256))
    const horiz=hypot(vx,vz)
    const dir=horiz>.34||s>.1?atan2(vx,-vz):p.yaw
    p.turn=clamp(wrap(dir-p.yaw)*3,-2,2)
    p.yaw=wrap(p.yaw+wrap(dir-p.yaw)*(1-exp(-8.67*dt)))
    const pitch=clamp(atan2(vy,max(1.58,horiz)),-1.17,1.12)
    p.divePitch=approach(p.divePitch,pitch,6.3,dt)
    p.lean=approach(p.lean,-p.turn*.138,5.92,dt)
    p.diveKit=smooth(.01,.692,age)*(ascend?smooth(.024,.97,d.depth):1)
 }
 function camera(dt){
    const y=p.y+1.07,pitch=v.pitch,yaw=v.yaw
    const b=d.ship?.bell
    const dist=b?hypot(b.x-p.x,b.z-p.z):100
    const on=b?((b.x-p.x)*sin(yaw)-(b.z-p.z)*cos(yaw))/max(.01,dist):0
    const glance=(1-smooth(4.,14.,dist))*smooth(-.17,.73,on)
    const bias=mix(c.aspect<.69?.735:.846,1.821,glance)
    pivot.set(p.x+cos(yaw)*bias,y+.352+glance*.29,p.z+sin(yaw)*bias)
    const p0=pitch-.072,a=cos(p0)
    ray.set(-sin(yaw)*a,-sin(p0),cos(yaw)*a)
    const full=c.aspect<.69?4.17:3.58
    let len=full
    if(ray.y>.08)len=min(len,max(.25,(-.33-pivot.y)/ray.y))
    for(let l=.27;l<len;l+=.22){
      const x=pivot.x+ray.x*l,z=pivot.z+ray.z*l
      if(pivot.y+ray.y*l>=cap(x,z,y)-.18||pivot.y+ray.y*l<d.bed(x,z,y)+.19){len=max(.19,l-.22);break}
    }
    eye.copy(pivot).addScaledVector(ray,len)
    eye.y=min(-.146,cap(eye.x,eye.z,y)-.118,max(eye.y,d.bed(eye.x,eye.z,y)+.164))
    const f=smooth(.0,.666,age)
    c.position.lerpVectors(start,eye,f)
    angle.set(p0-.034*glance,-yaw+.236*glance,p.lean*.043,'YXZ')
    quat.setFromEuler(angle)
    c.quaternion.slerpQuaternions(from,quat,f)
    c.far=c.position.y<0?85:far
    c.fov=mix(fov,(c.aspect<.69?67.9:64)+min(3,p.speed*.42),f)
    c.updateProjectionMatrix();c.updateMatrixWorld()
    d.wet=smooth(.013,.95,-c.position.y)
    v.close=len<.94
 }
 function aim(dt){
    if(!d.active)return
    age=g.time-last
    const i=g.input
    v.pitch=clamp(v.pitch,-1.21,1.17)

    const count=max(1,Math.ceil(dt*105))
    const sway=.051*sin(g.time*1.98)
    for(let j=0;j<count;j++)step(dt/count,sway)
    if(ascend&&d.depth<.142){
      const fins=p.flyingFins&&i.jumpHeld,held=i.jumpHeld
      g.finish()
      if(fins)breach()
      // Still holding jump at the surface: break it in one motion.
      if(held&&p.mode==='swim')swimPop(g)
      return
    }
    camera(dt)
    if(i.camera&&g.time>photoUntil&&age>.7&&!ascend){
      photoUntil=g.time+.85;d.take()
    }
    if(age>1.44&&!g.profile.notes.deep){
       g.profile.notes.deep=1
       g.notice(g.touch?'Look down and swim · Hold ↑ to rise':g.pad?'Aim and swim · X to rise':'Aim and swim · Space to rise',3.14)
    }
 }
 return {enter,aim,arc,stop,surface,get age(){return age},get surfacing(){return ascend},get ready(){return g.time>=cooldown}}
}

