// Every sport uses the same small set of local measurements. U runs to
// the player's right, V toward the far goal, H up from the playing surface.
import * as T from '../vendor/three.module.js'
const {sin,cos,PI,hypot,abs,min,max}=Math
const E=PI*.5
export function grounds(g){
 const w=g.world
 const barn=w.buildings.find(b=>b.id==='arena')
 function field(id,kiosk,name,icon,x,z,yaw,lateral,longitudinal,rise=.048){
  const a=cos(yaw),b=sin(yaw),height=w.height(x,z)+rise
  function xyz(u,h,v,out=new T.Vector3()){
    return out.set(x+u*a+v*b,height+h,z+u*b-v*a)
  }
  function local(px,pz){return {u:(px-x)*a+(pz-z)*b,v:(px-x)*b-(pz-z)*a}}
  function inside(px,pz){
    let {u,v}=local(px,pz)
    return typeof longitudinal==='number'?abs(u)<lateral&&abs(v)<longitudinal:
      v>-1.2&&abs(u)<v+2&&hypot(u,v)<52
  }
  const mark=w.spots.find(s=>s.id===kiosk)
  const spots=id==='hockey'?barn.stations?.filter(s=>s.kind==='hockey')||[]:[mark]
  return {g,id,kiosk,name,icon,x,y:height,z,yaw,xyz,local,inside,mark,spots,cs:a,sn:b}
 }
 // The sideline tables serve the west half of a shared field. Keep
 // Luc's penalty spot and the centre circle on the soccer invitation.
 const football=field('football','rouge','Third & Loon','football',-291,72,-E,30.89,30.72,.024)
 football.inside=(x,z)=>x< -274&&x> -321.7&&Math.abs(z-72)<30.82
 return {
   hoops:field('hoops','foul','Around the horn','ball',-219,-103,E,7.89,14.61,.021),
   tennis:field('tennis','serve','North Court','ball',-260,-104,E,6.33,14.81,.021),
   soccer:field('soccer','net','Three Post Challenge','goal',-269,72,E,30.78,52.44,.024),
   football,
   baseball:field('baseball','home','Island Series','ball',-346,18,-PI*.25,0,null,.021),
   hockey:field('hockey','hockey','Barn hockey','goal',barn.x,barn.z,0,7.834,16.777,.061)
 }
}
export const palette={spruce:0x103f3d,sea:0x17625a,port:0x902f36,red:0xe14934,cream:0xfff1d0,
  gold:0xffba31,white:0xfffff8,blue:0x28618a,night:0x1c313c,green:0x2e7c43,teal:0x40c7c6,
  silver:0xb6c3c8,ink:0x142329,apricot:0xff7950,beige:0xd2b87d,wood:0x945931}
export const clamp=(x,a=0,b=1)=>max(a,min(b,x))
export const blend=(a,b,x)=>a+(b-a)*x
export const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)}
export const decay=(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t))
export const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const unit=(u,v)=>{const d=Math.hypot(u,v)||1;return {u:u/d,v:v/d}}
export const toward=(a,b)=>Math.atan2(b.u-a.u,b.v-a.v)
export const gap=(a,b)=>Math.hypot(b.u-a.u,b.v-a.v)
export function runner(u=0,v=0,angle=0){
 return {u,v,du:0,dv:0,h:0,angle,run:0,stride:0,pose:'',left:null,right:null,lean:0}
}
export function step(q,du,dv,dt,bounds,gain=15){
 q.du=decay(q.du,du,gain,dt);q.dv=decay(q.dv,dv,gain,dt)
 q.u+=dt*q.du;q.v+=dt*q.dv
 if(bounds){
   const [a,b,c,d]=bounds
   if(q.u<a||q.u>b){q.u=clamp(q.u,a,b);q.du=0}
   if(q.v<c||q.v>d){q.v=clamp(q.v,c,d);q.dv=0}
 }
 q.run=hypot(q.du,q.dv)
}
export function chase(q,u,v,speed,dt,bounds,gain=11){
 const d=hypot(u-q.u,v-q.v)
 const k=min(speed/max(.005,d),gain*.627)
 step(q,(u-q.u)*k,(v-q.v)*k,dt,bounds,gain)
}
export function ball(u=0,h=0,v=0,r=.081){
 return {u,h,v,r,du:0,dh:0,dv:0,spin:0,angle:0,hidden:false}
}
export function launch(q,tu,th,tv,duration,gravity=9.81){
 q.du=(tu-q.u)/duration;q.dv=(tv-q.v)/duration
 q.dh=(th-q.h)/duration+gravity*duration*.5
}
export function flight(q,dt,gravity=9.81){
 q.u+=q.du*dt;q.v+=q.dv*dt
 q.h+=q.dh*dt-.5*gravity*dt*dt;q.dh-=gravity*dt
 q.angle+=q.spin*dt
}
export function instant(q,u,h,v){
 q.u=u;q.v=v;q.h=h;q.du=q.dv=q.dh=0
 return q
}
export function reset(q,u,v,angle=0){
 q.u=u;q.v=v;q.du=q.dv=q.h=q.run=q.lean=0;q.left=q.right=null;q.pose='';q.angle=angle
}
export function advance(q,u,v){
 const c=cos(q.angle),s=sin(q.angle)
 return {u:q.u+c*u+s*v,v:q.v-s*u+c*v}
}
