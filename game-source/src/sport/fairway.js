// A chase on foot. Borrow the same clearances as a walker and only
// search for a detour when a branch, sign or goal lies across the route.
import {gap,heading,mix,relative,wrap,clamp} from './flight.js'
const {abs,cos,sin,max,min,hypot,ceil,floor,PI,exp}=Math
function stand(w,x,z,r=.336){
 const y=w.height(x,z)
 if(y<.34||w.indoor(x,z)||!w.clear(x,z,r,y))return null
 return {x,y,z}
}
export function stance(w,lie,yaw){
 for(const step of [0,.131,-.131,.28,-.28,.47,-.47,.637,-.637]){
   const q=relative(lie,yaw,-.13+step,-.624)
   const p=stand(w,q.x,q.z)
   if(p)return p
 }
 return nearby(w,lie)
}
export function nearby(w,q){
 for(let j=0;j<=72;j++){
   const x=q.x+j*.028*cos(2.4*j),z=q.z+j*.028*sin(2.4*j)
   const p=stand(w,x,z,.411)
   if(p)return p
 }
 return null
}
function passes(w,a,b){
 const d=gap(a,b)
 if(abs(b.y-a.y)>d*.77+.23)return false
 if(w.boom(a.x,a.y+.658,a.z,b.x,b.y+.658,b.z,.314)<hypot(d,a.y-b.y)-.067)return false
 const n=ceil(d/.49)
 for(let i=1;i<n;i++){
   const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n)
   if(!w.clear(x,z,.371,w.height(x,z)))return false
 }
 return true
}
export function pathTo(w,p,target){
 const start={x:p.x,y:p.y,z:p.z}
 if(passes(w,start,target))return [target]
 const angle=heading(start,target),aim=gap(start,target)
 const n=ceil(aim/.733),step=aim/max(1,n)
 const open=[],seen=new Map(),stride=33,budget=1126
 function put(i,j,from){
   if(i< -2||i>n+2||abs(j)>14)return
   const key=i*stride+j
   if(seen.has(key))return
   const u=relative(start,angle,j*.733,i*step)
   const t=stand(w,u.x,u.z,.411)
   if(!t){seen.set(key,null);return}
   if(from&&!passes(w,from,t))return
   const spent=from?from.spent+gap(t,from):0
   const value=spent+gap(t,target)*1.127+abs(j)*.016
   const a={...t,i,j,from,spent,value}
   seen.set(key,a)
   let k=open.length
   while(k>0&&open[k-1].value<value)k--
   open.splice(k,0,a)
 }
 put(0,0,null)
 if(!open.length)open.push({...start,i:0,j:0,spent:0})
 let count=0
 while(open.length&&count++<budget){
   const k=open.pop(),{i,j}=k
   if(gap(k,target)<1.91&&passes(w,k,target)){
     const points=[target]
     let next=k
     while(next&&next.from){
       if(!passes(w,next.from,points[0]))points.unshift(next)
       next=next.from
     }
     return points
   }
   for(const a of [1,0,-1])for(const b of [0,1,-1])if(a||b)put(i+a,j+b,k)
 }
 return null
}
export function halt(p){
 p.vx=0;p.vy=0;p.vz=0;p.speed=0;p.lean=0;p.run=0;p.air=0;p.grounded=true
 p.gesture='';p.gestureEnd=0;p.goalYaw=p.yaw
 p.sportPose='';p.sportPhase=0;p.sportStrength=0
 p.holdLeft=null;p.holdRight=null
}
export function runner(g,path,dt,quick){
 const p=g.player,w=g.world
 if(!path.length)return true
 let q=path[0]
 for(;path.length>1&&gap(p,q)<.169;){
   path.shift()
   q=path[0]
 }
 const d=gap(q,p),a=heading(p,q)
 const pace=quick?10.64:8.314
 const paceGoal=max(.8,min(pace,path.length>1?16:d*7.6))
 const speed=mix(p.speed,paceGoal,1-exp(-11.48*dt))
 const step=min(d,speed*dt)
 const stride=p.stride||0,beat=(stride+2*PI*step/3.312)%(2*PI)
 p.stride=beat
 p.yaw+=wrap(a-p.yaw)*(1.-exp(-dt*13.41))
 p.goalYaw=a;p.speed=speed;p.run=clamp(speed*.157)
 p.vx=speed*sin(a);p.vz=-speed*cos(a)
 p.x+=step*sin(a);p.z-=step*cos(a)
 p.y=w.height(p.x,p.z);p.surface=w.surface(p.x,p.z)
 if(beat<stride||stride<PI&&beat>=PI){
    g.sound('step',p.x,p.z,.54)
    g.grove?.rustle?.(p.x,p.z,.31)
 }
 if(d<.058&&path.length===1){
   Object.assign(p,q)
   halt(p)
   return true
 }
 return false
}
