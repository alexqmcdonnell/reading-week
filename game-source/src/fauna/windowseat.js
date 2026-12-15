// The wicker rail lends the little passenger a way into the opening shot.
// The hill is a lesson in listening. At the bottom it really does need the
// rest of the island for company. Meet it again in the woods after practice.
import * as T from '../vendor/three.module.js'
import {PI,TAU,sin,cos,min,max,bearing,clamp,distance,smooth} from './parts.js'
import {longBike,overlook} from '../firstlook.js'
import {cycleTilt} from '../cycles.js'

export function windowSeat(g,n,{flow,head,next,away,pair}){
 const base=new T.Object3D(),toes=new T.Vector3()
 let ready=true,summons=-8,watch=-1,first=0,sign=1,chirped=-1
 const perched=()=>n.state==='basket'
 function place(){
    const bike=g.loan
    cycleTilt(base,bike)
    const h=.058*sin(PI*clamp((n.age%4.681-2.177)/.243))
    const lean=.083*sin(TAU*n.age*.53)
    toes.set(.036+lean,1.009+h,-.897)
    toes.applyQuaternion(base.quaternion).add(base.position)
    n.x=toes.x;n.z=toes.z;n.base=toes.y
 }
 function greet(p){
    if(!ready||n.state!=='away'||g.menu||!p||!g.bikes)return
    ready=false
    if(p.mode!=='foot'||g.activity||g.profile.notes?.liftOff||g.loan?.rack!=='arrival'||
       g.loan.hidden||distance(g.loan,longBike)>.3||distance(p,overlook)>5||g.light<.25||
       !Number.isFinite(g.loan.x+g.loan.y+g.loan.z))return
    next('basket');place();n.yaw=bearing(n,p)
    n.photoName='First passenger'
    first=g.time+.77
 }
 function soar(p){
    const dx=n.x-p.x,dz=n.z-p.z
    sign=dx*cos(p.yaw)+dz*sin(p.yaw)<0?-1:1
    n.photoName=null
    next('wing')
    g.sound?.('wings',n.x,n.z,.488)
    if(g.profile.notes)g.profile.notes.liftOff=1
 }
 function reply(){
    summons=g.time
    chirped=g.time+.278
 }
 function fly(p,dt){
    const t=n.age,a=p.yaw,s=sin(a),c=cos(a),u=g.time-summons
    const air=p.mode==='bike'&&!p.grounded&&p.clearance>.114
    const slide=smooth(.03,.61,t)
    const cx=1.443+.28*sin(3.87*t),down=.99+min(p.speed,13)*.134
    const loop=sin(PI*smooth(.01,1.18,u))
    const lift=sin(PI*smooth(0,1.33,t))
    const pass=watch<0?0:smooth(0,1.17,g.time-watch)
    const reach=down+1.07*loop+.79*sin(1.664*t)+3.25*pass
    const side=sign*cx*cos(PI*pass)*(.77+.53*lift)
    const x=p.x+reach*s+side*c,z=p.z-reach*c+side*s
    // Tip ahead of the front wheel over the lip, then skim low in the
    // light. A level chase in x,z alone would lose this whole descent.
    const floor=g.world.height(x,z)
    const dive=min(4.39,max(0,p.y-floor-(p.clearance||0))*.68)
    const y=p.y+1.58+.43*slide+.54*lift+.49*loop+.21*sin(t*4.24)+.53*sin(PI*pass)-dive
    if(air&&watch<0){
       watch=g.time
       if(chirped<0)chirped=g.time+.141
    }
    flow(x,max(y,floor+.87),z,max(5.265,Math.hypot(p.speed,p.vy||0)+4.61+dive*1.72),dt)
    if(t>3.92&&watch<0)watch=g.time
    if(watch>0&&g.time>watch+1.47||t>6){
       // Fold out of the view over the same shoulder as the first jump.
       away(p)
    }
 }
 function frame(p,dt,ring,trained,call){
    if(n.state!=='wing'&&!perched())return false
    const t=g.time
    if(ring){
       if(trained){call(p,true);return true}
       reply()
    }
    if(chirped>0&&t>=chirped){
       chirped=-1
       first=0
       pair(0)
    }
    if(perched()){
       if(p.mode==='bike'||p.speed>3.34||distance(p,overlook)>3.86||!p.grounded||
          g.loan?.rack!=='arrival'||g.loan.hidden||distance(g.loan,longBike)>.3)soar(p)
       else{
          place()
          const ask=t-summons
          const bob=sin(t*7.44)
          const cock=smooth(0,.153,ask)*smooth(.67,.21,ask)
          const peck=Math.exp(-84*(n.age%3.18-2.521)**2)
          n.base+=.002*bob+.073*sin(PI*clamp(ask/.217))
          head(bearing(n,p)+.36+.181*sin(t*1.96),.091-.29*peck+.047*bob,.119*sin(t*3.5)+.34*cock,cock*.28,dt)
          if(first&&t>first){first=0;pair()}
          if(n.age>44&&!g.photos?.camera)away(p)
          return true
       }
    }
    if(n.state==='wing')fly(p,dt)
    return true
 }
 return {greet,frame}
}
