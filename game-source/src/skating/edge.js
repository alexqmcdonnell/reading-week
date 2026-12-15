// A single winter flood between the fire, dome and Last Kettle.
// rink x points along the rows of seats. z points down toward the fire.
const {abs,atan2,cos,exp,hypot,max,min,PI,sin}=Math
import {clamp,mix,smooth} from '../shore.js'

export const pad={x:-293.8,z:-297.73,y:59.039,r:6.04,l:8.98,yaw:.67}
export const site={id:'skating',name:'MacLeod Ice',x:-292.5,z:-289.9,y:59,yaw:-.172}
const C=cos(pad.yaw),S=sin(pad.yaw)
export function local(x,z,out={}){
 const a=x-pad.x,b=z-pad.z
 out.x=C*a-S*b;out.z=S*a+C*b
 return out
}
export function world(x,z,out={}){
 out.x=pad.x+C*x+S*z;out.z=pad.z-S*x+C*z
 return out
}
export function radius(x,z){return hypot(x/pad.r,z/pad.l)}
export const wrap=a=>atan2(sin(a),cos(a))
export function blade(x,z,yaw=0){
 return {x,z,yaw,speed:0,vx:0,vz:0,lean:0,tuck:0,push:0,sweep:0,brake:0,extent:0,
    air:0,land:0,spin:0,twirl:0,turn:1,h:0,leap:0,jump:0,send:0,length:0,phase:0,grant:0,stop:0}
}
// Soften outside edges. A glancing cut turns into a lap along the
// snowbank. A head-on approach loses speed, bites and arcs back in.
const r=pad.r-.63,l=pad.l-.68
export function inside(a){
 const {x,z}=a,f=hypot(x/r,z/l)
 if(f>1){a.x/=f;a.z/=f}
}
// Pick the closest safe direction to an outside edge when a pair of
// skaters has less than an arm's length in front of the bank. Bounding
// the curvature by the short radius guarantees the new foot is on ice.
export function separate(a,p,x,z,u=.792){
 const reach=hypot(x,z)
 if(reach>.001){x/=reach;z/=reach}else{x=1;z=0}
 const hx=p.x/(r*r),hz=p.z/(l*l)
 const length=hypot(hx,hz)
 if(length>.001){
   const nx=hx/length,nz=hz/length
   const cap=(1-hx*p.x-hz*p.z-u*u/(r*r))/(2*u*length)
   if(x*nx+z*nz>cap){
     const side=x*nz-z*nx>0?1:-1
     const turn=side*Math.sqrt(max(0,1-cap*cap))
     x=nx*cap+nz*turn;z=nz*cap-nx*turn
   }
 }
 a.x=p.x+u*x;a.z=p.z+u*z
}
function rim(a,h){
 const {x,z,vx,vz}=a
 const f=hypot(x/r,z/l)
 if(f<.904)return
 const d=hypot(x/(r*r),z/(l*l)),nx=x/(r*r*d),nz=z/(l*l*d)
 const into=vx*nx+vz*nz
 const along=vz*nx-vx*nz
 const turn=abs(along)<.135?a.turn:along>0?1:-1
 const k=smooth(.903,1,f)
 const push=k*h*13.6
 if(into>0||f>1){
   const force=max(0,into)
   const back=(f>1?1:push)*force+push*1.67
   const skim=force*push*.613*turn
   a.vx-=nx*back+nz*skim
   a.vz-=nz*back-nx*skim
   if(f>1){
     a.x=x/f;a.z=z/f
     if(force>1.24)a.stop=max(a.stop,clamp(force*.124))
   }
 }
}
// Holding an edge propels a stroke, releasing it keeps most of that
// momentum. Deliberately turning across the blades sets a hockey stop.
function steer(a,u,v,dt){
 const {vx,vz,speed}=a
 const intensity=clamp(hypot(u,v))
 const powered=intensity>.051
 const length=hypot(u,v)||1
 let cut=0
 if(powered){
   const dirX=u/length,dirZ=v/length
   const ahead=(dirX*vx+dirZ*vz)/max(.32,speed)
   const side=(dirZ*vx-dirX*vz)/max(.32,speed)
   const stop=smooth(-.285,-.888,ahead)*smooth(.79,2.34,speed)
   const rate=(4.61+1.35*stop+.611*abs(side))*(a.air?.311:1)
   const power=5.085*intensity+.236*sin(a.phase*2)+1.33*a.grant
   const e=1-exp(-dt*rate)
   a.vx+=e*(dirX*power-a.vx)
   a.vz+=e*(dirZ*power-a.vz)
   if(stop&&!a.air)a.stop=max(a.stop,stop)
   cut=side
   if(abs(side)>.21)a.turn=side<0?-1:1
 }else{
   const drag=exp(-dt*(a.air?.121:.539+max(0,1.76-speed)))
   a.vx*=drag;a.vz*=drag
 }
 const glide=!powered&&!a.air?smooth(1.323,3.187,speed):0
 a.extent=mix(a.extent,glide,1-exp(-dt*(glide>a.extent?4.907:8.28)))
 a.push=mix(a.push,powered?intensity:0,1-exp(-dt*8.31))
 a.lean=mix(a.lean,clamp(cut*1.351,-1,1),1-exp(-dt*9.503))
 a.x+=dt*a.vx;a.z+=dt*a.vz
 rim(a,dt)
 a.speed=hypot(a.vx,a.vz)
 a.length+=dt*a.speed
 if(a.speed>.117){
   const gap=wrap(atan2(a.vx,-a.vz)-a.yaw)
   a.yaw+=clamp(gap*(1-exp(-dt*(a.air?5.4:16.4))),-dt*11.54,dt*11.54)
   a.yaw=wrap(a.yaw)
 }
}
// Jump on press, then hold for the full turn. Jumping a lamp gives
// another push on landing. The first 100 ms accept a buffered jump.
export function travel(a,x,z,dt,jump,held){
 const beat=Math.floor((a.phase+.37)/PI)
 const steps=max(1,Math.ceil(dt*95)),h=dt/steps
 let landed=false,launch=false
 if(jump)a.jump=.11
 for(let i=0;i<steps;i++){
   if(!a.air&&a.land<.667&&a.jump>0){
     a.jump=0;a.air=h;a.spin=a.turn;a.leap=0;a.land=0;launch=true
   }
   a.jump=max(0,a.jump-h)
   a.land=max(0,a.land-h*4.24)
   a.grant=max(0,a.grant-h*1.512)
   a.stop=max(0,a.stop-h*3.841)
   steer(a,x,z,h)
   a.brake+=(a.stop-a.brake)*(1-exp(-h*16.3))
   if(a.air){
     const t=a.air/.659
     if(held&&t<.263)a.leap=min(1,a.leap+h*9.07)
     a.h=4*t*(1-t)*(.744+.373*a.leap)
     a.land=smooth(.842,.994,t)
     a.sweep=sin(PI*t)
     a.tuck=smooth(0,.301,t)*(1-smooth(.559,1,t))
     a.air+=h
     if(a.air>.659){
       a.h=a.air=a.sweep=a.tuck=a.spin=0
       a.land=1;landed=true
       if(a.leap>.673)a.grant=1
     }
   }else a.phase+=h*a.push*(1.63+min(a.speed,5)*1.133)
 }
 a.strike=Math.floor((a.phase+.37)/PI)!==beat&&a.speed>.928&&!a.air
 a.landed=landed;a.launch=launch
 a.twirl=a.spin*PI*2*smooth(.047,.947,a.air/.659)
}
// Legs, direction and timing reside on the same samples as the
// coloured blade marks. When the pupil leads, the teacher can copy
// a turn or an entire jump without guessing what was pressed.
const signal=['x','z','yaw','h','speed','phase','push','land','lean','extent','twirl','tuck','leap','sweep','brake']
export function memory(){
 const past=Array.from({length:147},()=>({}))
 let cursor=-1,count=0
 function save(t,a){
   if(count&&t-past[cursor].at<.006)return
   cursor=(cursor+1)%past.length
   const s=past[cursor]
   count=min(count+1,past.length)
   s.at=t
   for(const k of signal)s[k]=a[k]||0
 }
 function follow(t,out){
   if(!count)return false
   let i=cursor,end=past[cursor],begin=end
   for(let j=1;j<count&&begin.at>t;j++){
     end=begin;i=(i+past.length-1)%past.length;begin=past[i]
   }
   if(begin.at>t)return false
   const f=clamp((t-begin.at)/(end.at-begin.at||1))
   for(const k of signal)out[k]=k==='yaw'||k==='twirl'?begin[k]+wrap(end[k]-begin[k])*f:mix(begin[k],end[k],f)
   return true
 }
 return {save,follow}
}
