import {movePlayer,resetMotion} from '../../motion.js'
import {max,min,hypot,abs,atan2,wrap,cos,sin,clamp} from '../walks.js'
import {across,down} from './line.js'

// The second bike gets its own inputs and its own copy of the ordinary
// riding physics. A crest can launch either bike. The newcomer can miss
// a turn and take a shorter line to catch up.
export function tandem(g,n,walk){
 const w=g.world,p=g.player
 const input={},solo={world:w,player:n,input,view:{yaw:n.yaw,pitch:-.1},mods:{speed:1.18},time:0}
 solo.sound=(key,x,z,volume)=>{
   if(key==='land'&&p.touchdown<.15)g.sound(key,x,z,volume*.39)
 }
 let shore=false,xDry=n.x,zDry=n.z
 let side=1,hop=-1,lastJump=-2,restore=false,caught=0,fileUntil=-1
 function reset(){
   shore=false;xDry=n.x;zDry=n.z
   n.speed=n.vx=n.vy=n.vz=0;n.grounded=true
   n.air=n.pitch=n.turn=n.steer=n.lean=0
   n.y=w.height(n.x,n.z);n.wade=0
   walk.reset(n);resetMotion(solo)
   caught=0;hop=-1;restore=false;fileUntil=-1
 }
 function remember(){
   // Park on the last patch of dry ground if the guide heads out for
   // a swim. Don't strand a loan bike at the bottom of the lake.
   if(n.mode!=='bike'||n.y<.03){
     n.x=xDry;n.z=zDry;n.mode='bike'
     reset();shore=true
   }else if(n.grounded){
     xDry=n.x;zDry=n.z
   }
 }
 function ride(dt){
   const speed=p.speed,d=hypot(n.x-p.x,n.z-p.z),t=g.time
   const aim=speed>.47?atan2(p.vx,-p.vz):p.yaw
   const u=sin(aim),v=cos(aim)
   const dx=p.x-n.x,dz=p.z-n.z
   const back=u*dx-v*dz,lateral=-v*dx-u*dz
   if(abs(lateral)>1.37&&d<4.5)side=lateral>0?1:-1
   const stuck=n.grounded&&d>4.9&&n.speed<2.47&&down(n)>20&&(speed>1.5||d>8.1)
   caught=clamp(caught+(stuck?dt:-dt),0,.79)
   if(n.grounded&&down(n)>18&&(d>11||caught>.6||restore&&d>4.5)){
     // Rejoin on the actual trail when a wall splits the pair. Never
     // propel the visitor through a door or a player's shortcut.
     restore=true
     walk.march(n,p,dt,{bike:true,pace:clamp(speed+5.4,5.7,18),reach:1.42})
     remember()
     return
   }
   if(restore){resetMotion(solo);restore=false;caught=0;walk.reset(n)}
   // The parked bike can be a length ahead of the person setting out.
   // Look beyond its own front wheel so it never turns into their line.
   const ahead=max(clamp(speed*.386,1.78,6.7),1.91-back)
   const lead=aim+clamp((p.turn||0)*.176,-.285,.285)
   const fx=sin(lead),fz=-cos(lead)
   const old=down(n)
   // Ride close together over the rock, taking the long way around the
   // birch at its foot. This also keeps the two bikes in a phone frame.
   const shoulder=clamp(min((old-27)/12,(63-old)/5,(1.49-abs(across(p)))*1.72),0,1)
   const early=clamp((37-old)*.115,0,1)
   const width=1.56+shoulder*1.13+.174*clamp((15-old)*.19,0,1)+.112*sin(t*1.62)
   let x=p.x+fx*ahead-fz*width*side,z=p.z+fz*ahead+fx*width*side
   // Enter single file while there is still room to brake before a
   // narrow passage. Let the leader round a blind corner first.
   if(old>21&&speed>2.45){
     const reach=clamp(speed*.77,3.1,12.3)
     const ax=p.x-fz*width*side,az=p.z+fx*width*side
     if(w.boom(ax,p.y+.86,az,ax+fx*reach,p.y+.86,az+fz*reach,.54)<reach-.02)
       fileUntil=t+.53
   }
   const ground=w.height(x,z)
   let tuck=.45+.84*sin(t*1.19+.61)+.37*sin(t*2.88)-.61*early
   if(fileUntil>t||!w.clear(x,z,.52,ground,1.99)||ground<.09){
     tuck=3.98
     const inch=clamp((4.2-back)*.38,0,.87)
     x=p.x+fx*ahead*.67-fz*width*side*inch
     z=p.z+fz*ahead*.67+fx*width*side*inch
   }
   const goal=atan2(x-n.x,n.z-z)
   const turn=wrap(goal-n.yaw)
   const pace=max(0,speed+clamp((back-tuck+.21)*1.56,-5.73,5.63))
   const wait=(speed<.52&&d<6.8)||pace<.1&&back<1.2&&n.speed<.24
   const error=pace-n.speed
   input.x=wait?0:clamp(turn*2.54-n.turn*.11,-1,1)
   input.z=wait||pace<.1?0:clamp(.096+.045*pace+(n.surface==='grass'?.24:0)+.346*error,0,1)
   input.brake=wait?1:clamp(max(-error*.126,d<4.5&&back<1.62?(p.braking||0)*.86:0),0,.94)
   input.sprint=pace>13.1||back>2.37
   if(p.takeoff>.64&&t-lastJump>1.2){hop=t+.247;lastJump=t}
   // The first-year learns the one-handed bell salute by watching.
   input.bell=p.mode==='bike'&&p.salute>.14
   input.jump=hop>0&&t>=hop&&speed>2.85&&n.grounded
   if(hop>0&&t>=hop)hop=-1
   solo.time=t
   movePlayer(solo,dt)
   // A stopped front wheel can be a surprise. Give way around it rather
   // than moving the other person, even when the leader turns around.
   const gap=hypot(n.x-p.x,n.z-p.z)
   if(n.grounded&&p.grounded&&gap<1.29&&abs(n.y-p.y)<1.43){
     const dx=n.x-p.x,dz=n.z-p.z
     const arm=dx*v+dz*u
     const pass=abs(arm)<.03?side:arm>0?1:-1
     const x=dx+v*pass*.84,z=dz+u*pass*.84
     const h=clamp(1.29-gap,0,dt*5.5)/hypot(x,z)
     w.move(n,x*h,z*h,.36)
     n.y=w.height(n.x,n.z)
   }
   remember()
 }
 function coast(dt){
   Object.assign(input,{x:0,z:0,brake:1,sprint:false,jump:false,bell:false})
   solo.time=g.time
   movePlayer(solo,dt)
   remember()
 }
 return {reset,ride,coast,get shore(){return shore}}
}
