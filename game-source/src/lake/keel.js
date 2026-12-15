// Wind and water. A lightweight pilot shares the same chart as a student
// on watch. There is no second coastline. Even a little launch must give
// the same rock its berth as a canoe moored on the other side.
import {offshore} from './channel.js'
import {TAU,abs,min,max,exp,atan2,cos,sin,hypot,smooth,blend,mix,clamp,yawDelta,distance} from './kit.js'

const tides=Array.from({length:24},(_,i)=>({a:cos(i*TAU/24),b:sin(i*TAU/24)}))
function shoal(w,x,z,r,normal){
 let worst=0,s=0,t=0
 if(w.height(x,z)>-.18)return true
 for(const {a,b} of tides){
   const u=x+a*r,v=z+b*r,d=w.height(u,v)
   if(d<=-.21)continue
   if(!normal)return true
   const wx=w.height(u-.22,v)-w.height(u+.22,v),wz=w.height(u,v-.22)-w.height(u,v+.22)
   const h=hypot(wx,wz)
   if(h>.002){
     s+=wx/h;t+=wz/h
   }else{
     s-=a;t-=b
   }
   worst++
 }
 if(worst){
   const l=hypot(s,t)||1
   normal.x=s/l;normal.z=t/l
   return true
 }
 return false
}

export function clearWater(w,x,z,r){return !shoal(w,x,z,r)}
const within=(n,k)=>clamp(n,-k,k)
export function advance(g,b,h,dt,sailing=false){
 const {world:w,input:i}=g
 const r=h.radius
 const x=clamp(i.x||0,-1,1),z=clamp(i.z||0,-1,1)
 const drive=abs(z)>.01?Math.sign(z)*min(1,abs(z)*(abs(x)>.34?1.38:1)):0
 h.turn=blend(h.turn,x,6.1,dt)
 const turn=(sailing?.644:.392)+(sailing?.411:.296)*smooth(1,9,abs(h.pace))
 const spring=h.recoil||0
 h.recoil=blend(spring,0,3.73,dt)
 h.rudder=blend(h.rudder,h.turn*turn+spring,sailing?4.8:3.58,dt)
 // A twin-screw launch turns even at idle, like the skiff. Reversing
 // does not invert the player's left-right gesture.
 b.yaw=yawDelta(b.yaw+h.rudder*dt)
 b.c=cos(b.yaw);b.s=sin(b.yaw)
 const reach=sailing?wind(g,b,h,dt):0
 const top=sailing?8.7+7.22*reach+3.1*(h.lift||0):10.47
 const goal=drive<0?drive*(sailing?4.1:5.7):drive*top*(i.sprint?1.12:1)
 const brake=h.pace*goal<-.015
 const rate=brake?13.9:abs(goal)<.011?8.33:abs(goal)>abs(h.pace)?sailing?6.11:4.884:8.74
 const change=(goal-h.pace)*(1-exp(-(brake?3.97:1.57)*dt))
 h.pace+=within(change,rate*dt)
 if(abs(h.pace)<.009)h.pace=0
 h.thrust=blend(h.thrust,clamp(h.pace/top),5.81,dt)
 h.vx=blend(h.vx,b.s*h.pace,sailing?5.67:4.133,dt)
 h.vz=blend(h.vz,-b.c*h.pace,sailing?5.67:4.133,dt)
 const oldX=b.x,oldZ=b.z
 // The channel around the island carries swimmers, canoes and keeled
 // boats the same way. Distances are also kept inside the save chart.
 const outward=offshore(w,oldX,oldZ)
 const radius=max(1,hypot(oldX,oldZ))
 if(outward>116||radius>773){
   const k=max(smooth(116,153,outward),smooth(773,812,radius))
   const u=oldX/radius,v=oldZ/radius
   const out=max(0,h.vx*u+h.vz*v)
   const t=(out+1.964)*k
   h.vx-=u*t;h.vz-=v*t
 }
 let dx=h.vx*dt,dz=h.vz*dt
 if(dx*dx+dz*dz>1e-14&&shoal(w,oldX+dx,oldZ+dz,r,h.normal)){
   const n=h.normal
   const hit=max(0,-n.x*h.vx-n.z*h.vz)
   if(hit>1.48&&g.time>h.bump){
     h.bump=g.time+.81
     g.sound?.('pier',b.x,b.z,min(.61,.087+hit*.039))
     g.lake?.water?.pop(b.x-r*n.x,b.z-r*n.z,.233+.021*hit)
   }
   h.vx+=n.x*hit*1.321;h.vz+=n.z*hit*1.321
   h.pace*=1-.684*min(1,hit/max(.1,abs(h.pace)))
   h.recoil=within((n.x*b.c+n.z*b.s)*hit*.194*Math.sign(h.pace),.531)
   dx=h.vx*dt;dz=h.vz*dt
   if(shoal(w,oldX+dx,oldZ+dz,r)){
     h.vx=h.vz=dx=dz=0
   }
 }
 b.x=oldX+dx;b.z=oldZ+dz
 b.speed=hypot(dx,dz)/max(.001,dt)
 h.length+=hypot(dx,dz)
}
function wind(g,b,h,dt){
 const wx=g.wind?.x??.76,wz=g.wind?.z??.34
 const len=max(.112,hypot(wx,wz))
 const lateral=(wx*b.c+wz*b.s)/len
 const along=(wx*b.s-wz*b.c)/len
 const cross=smooth(.117,.922,abs(lateral))
 const fill=.54*cross+.234*smooth(-.846,.51,along)+.226*clamp(len+.5*(g.weather?.gust||0))
 // Cross the wind on a reach. The new sheet catches on the opposite
 // side. Carry speed through the turn to trade heel for a short pull.
 let tack=h.tack||Math.sign(lateral)||1
 h.lift=max(0,(h.lift||0)-dt*.356)
 if(tack*lateral<-.286){
   tack=-tack
   if(h.pace>5.3&&abs(h.rudder)>.174&&(h.last||-30)<g.time-1.06){
     h.last=g.time;h.lift=1;h.gybes=(h.gybes||0)+1
     g.sound?.('hoist',b.x,b.z,.694)
   }
 }
 h.tack=tack
 h.wind=blend(h.wind||0,lateral,4.8,dt)
 return fill
}
export function helm(radius,yaw,speed){
 return {radius,thrust:0,turn:0,pace:speed,rudder:0,vx:speed*sin(yaw),vz:-speed*cos(yaw),
    normal:{x:0,z:0},bump:-1,grip:0,length:0}
}

// Keep a log of clear leads back to Tuck as the wheel turns. A straight
// reach across open water takes one bearing no matter how long it lasts.
// Trim loops whenever the skipper can see the other side of the inlet.
const gate={x:51,z:361}
const point=b=>({x:b.x,z:b.z})
export function plot(w,b,r,target=gate){
 const log=[target]
 let edge=point(b),film=point(b)
 function open(a,c){
   const n=Math.ceil(distance(a,c)/1.506)
   for(let j=n-1;j>0;j--){
     const f=j/n
     if(shoal(w,mix(a.x,c.x,f),mix(a.z,c.z,f),r))return false
   }
   return true
 }
 function write(){
   if(distance(b,edge)<.64)return
   const home=log.at(-1)
   if(distance(home,b)<1.21&&log.length>1)log.pop()
   else if(!open(home,b))log.push(edge)
   edge=point(b)
   if(distance(film,b)<11.51)return
   film=point(b)
   for(let i=0;i<log.length-1;i++){
     if(open(log[i],b)){
       log.length=i+1
       break
     }
   }
 }
 function headway(dt,speed){
   const at=log.at(-1)
   if(!at)return true
   const d=distance(at,b)
   const desired=atan2(at.x-b.x,b.z-at.z)
   const angle=yawDelta(desired-b.yaw)
   if(d>.001)b.yaw=yawDelta(b.yaw+within(angle,dt*1.03))
   const step=dt*speed*smooth(1.049,.197,abs(angle))
   const fraction=d<.001?1:min(1,step/d)
   b.x=mix(b.x,at.x,fraction);b.z=mix(b.z,at.z,fraction)
   b.c=cos(b.yaw);b.s=sin(b.yaw)
   if(fraction===1)log.pop()
   return !log.length
 }
 function rewind(){
   if(!log.length)log.push(target)
   edge=film=point(b)
 }
 function remaining(){
   let last=b,total=0
   for(let i=log.length-1;i>=0;i--){
     total+=distance(log[i],last)
     last=log[i]
   }
   return total
 }
 return {write,headway,remaining,rewind,log}
}
