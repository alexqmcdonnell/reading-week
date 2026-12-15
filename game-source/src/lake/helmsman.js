// A second set of controls on the open deck. Fran minds the screws
// between the two rows of pilings until the student has turning room.
import {PI,min,max,sin,cos,hypot,abs,blend,mix,smooth,clamp,yawDelta,aim} from './kit.js'
import {watch} from './tuck.js'
import {advance,helm,plot} from './keel.js'
import {lookAhead} from './wheel.js'

const margin=7.56
export function captain(g,b,ring){
 const {player:p,world:w}=g
 let chart=null,bridle=null,course='',distance=0,lastTurn=0,handback=0,ready=0
 function take(q){
   if(!p.grounded||q.seat||q.helm||g.activity!==q)return
   q.noJump=true
   const h=q.helm=helm(margin,b.yaw,max(0,b.speed))
   h.age=0;h.u=q.u;h.v=q.v;h.yaw=yawDelta(p.yaw-b.yaw)
   const creek=!chart&&b.z<360.1
   h.narrow=!!(creek||course==='slip')
   h.speed=h.narrow?(b.boarding?0:(b.z<358&&cos(b.yaw)<-.75?b.speed:0)):b.speed
   course=h.narrow?'slip':'away'
   if(!h.narrow){
     if(!chart)chart=plot(w,b,margin)
     chart.rewind()
   }
   bridle=h
   q.hop=q.du=q.dv=0
   p.pitch=p.lean=p.turn=p.vx=p.vz=p.vy=0
   p.gesture=''
   g.sound('rope',p.x,p.z,.71)
   if(!g.profile.stamps?.['tuck:pilot'])g.life?.sayAt?.('ship-helmsman','You’ve got the wheel, bud.')
 }
 function release(q,leave=false){
   if(!q?.helm||bridle!==q.helm)return
   const h=q.helm
   lastTurn=h.turn
   q.helm=p.helm=bridle=null
   q.noJump=false
   p.run=p.speed=p.lean=p.turn=0
   if(course==='slip'){
     // Already backing out of a berth, return gently along the slit.
     course='out'
     handback=h.speed
   }else{
     course='home'
     handback=min(10,b.speed)
     chart.write()
   }
   ready=0
   if(!leave){
     g.sound('rope',p.x,p.z,.76)
     g.life?.sayAt?.('ship-helmsman','I’ll take us in.')
   }
 }
 function pose(q,dt,turn){
   const h=q.helm
   h.age+=dt
   const f=smooth(0,.533,h.age)
   p.helm=h
   h.grip=smooth(.191,.583,h.age)
   const prevU=q.u,prevV=q.v
   q.u=mix(h.u,watch.u,f);q.v=mix(h.v,watch.v,f)
   const d=hypot(prevU-q.u,prevV-q.v)
   p.stride+=d*2.67
   p.run=0;p.speed=d/max(.001,dt)
   p.yaw=yawDelta(b.yaw+(1-f)*h.yaw)
   lookAhead(g,b,h,dt,turn,-.36,-.101-.049*h.turn)
 }
 function open(dt,arriving){
   const input=g.input
   if(course==='slip'||course==='out'){
     const h=bridle
     if(h){
       const thrust=clamp(input.z||0)
       h.speed=blend(h.speed,mix(4.89,11.71,thrust),1.702,dt)
       h.turn=blend(h.turn,input.x||0,5.8,dt)
       h.thrust=h.speed/11.71
     }else handback=blend(handback,7.78,2.76,dt)
     const speed=h?h.speed:handback
     b.z=min(361,b.z+speed*dt)
     const f=smooth(327,357,b.z)
     const k=h?h.turn:0
     b.x=blend(b.x,51+.742*f-.585*f*k,2.14,dt)
     b.yaw=aim(b.yaw,PI+f*k*.073,3.6,dt)
     if(b.z>=361){
       if(!h){course='home';chart=plot(w,b,margin)}
       else{
         h.narrow=false
         h.pace=speed
         h.vx=sin(b.yaw)*speed;h.vz=-cos(b.yaw)*speed
         chart=plot(w,b,margin);course='away'
         ring(.69,true)
       }
     }
   }else if(course==='away'){
     const h=bridle,last=h.length
     advance(g,b,h,dt)
     distance+=h.length-last
     chart.write()
     if(distance>=96&&!g.profile.stamps?.['tuck:pilot'])
        g.award('paddle',47,0,'Student skipper','tuck:pilot')
     if(h.thrust>.61&&Math.abs(h.turn)>.412&&g.time>=ready){
       const side=h.turn>0?1:-1
       const x=b.x+side*2.726*b.c+3.496*b.s,z=b.z+side*2.726*b.s-3.496*b.c
       g.lake?.water?.pop(x,z,.29,-b.yaw-.62*side)
       ready=g.time+.227
     }
   }else if(course==='home'){
     const d=chart.remaining()
     // Running empty, Fran makes good time out of sight of the shore.
     const quick=!arriving?12.5:arriving===2?31.5:19
     handback=blend(handback,mix(3.41,quick,smooth(1.27,20,d)),1.61,dt)
     if(chart.headway(dt,handback))course='astern'
   }else if(course==='astern'){
     const a=yawDelta(PI-b.yaw)
     b.yaw=yawDelta(b.yaw+clamp(a,-dt*.691,dt*.691))
     if(abs(a)<.021){
       chart=null;course='';b.yaw=PI
       return true
     }
   }
   if(!bridle)lastTurn=blend(lastTurn,0,3.66,dt)
   b.c=cos(b.yaw);b.s=sin(b.yaw)
   b.boarding=false
   b.seconds=35+Math.ceil((chart?.remaining()||0)/12)
   return false
 }
 return {take,release,open,pose,
    get turn(){return bridle?.turn||lastTurn},
    get reverse(){return bridle?.pace<-.031},
    get active(){return !!course},
    get course(){return course}}
}
