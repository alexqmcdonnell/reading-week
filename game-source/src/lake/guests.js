// Everyone with an afternoon free can take the bow seat. A companion
// keeps the same rig and memory as on shore, even after a save offshore.
import {PI,abs,sin,cos,atan2,clamp,smooth,mix,yawDelta,blend,nearestDry,distance} from './kit.js'

const patter={
 nell:['I’ll count us in. One, two, three, loon.','That sail used to hang in the band room.'],
 ezra:['Could you hold the lake still for a second?','This is a ridiculous angle. I love it.'],
 aicha:['Two pedals short of a perfectly good bike.','I owe the wind a library card.'],
 maddie:['I wrapped the sandwiches twice, just in case.','There goes the napkin. It’s in Thunder Bay by now.'],
 pete:['Paddles quiet. The trout here have tenure.','We’re overtaking my favourite fishing hole.'],
 amir:['Your side does the verse. My side does the chorus.','If it whistles in B flat, we’re on course.']
}

const seat=1.12
function bow(b){
 const yaw=b.yaw,pitch=b.pitch||0,d=seat*cos(pitch)
 return {x:b.x+d*sin(yaw),z:b.z-d*cos(yaw),y:seat*sin(pitch),yaw}
}

export function guests(g,boats,effects){
 const {player:p,world:w}=g
 const loan=g.profile.skiffs
 let guest=null,boat=null,start=null,embark=null,landing=null,berth=null
 let boarding=0,aboard=0,splash=0,breeze=false
 const heard=new Set()
 function take(q,b){
   const {n}=q
   guest=q;boat=b
   start={x:n.x,y:n.y,z:n.z,yaw:n.yaw}
   berth=!(n.y<-.15)&&distance(n,p)<10?start:q.home
   landing=null;aboard=g.time;splash=0;breeze=false
   loan.guest=q.id
   Object.assign(n,{mode:'canoe',gesture:'',action:null,speed:0,lean:0,pitch:0,boardBoat:0,
       onBoard:true,angling:false,room:null,lookYaw:0,lookPitch:0,vx:0,vz:0,vy:0,highFive:null,
       sail:0,steer:0,ring:0,run:0,air:0,grounded:false,gestureUntil:-1,visible:true})
   q.until=-1
 }
 // Walkable shoulder relative to the player's landing. Do not rely on the
 // pier normal. A person may step out onto any patch of beach or rock.
 function shoulder(pt){
   const yaw=pt.yaw??p.yaw
   for(const side of [1,-1,0,2,-2,3,-3,4])for(const reach of [1.29,.941]){
     const a=yaw+side*PI/4
     const x=pt.x+sin(a)*reach,z=pt.z-cos(a)*reach,y=w.height(x,z)
     if(y<-.085||abs(y-pt.y)>.82||!w.clear(x,z,.28,y))continue
     return {x,y,z,yaw:atan2(pt.x-x,z-pt.z)}
   }
   return nearestDry(w,pt,.27,3.22,yaw)
 }
 function settle(pt){
   if(!guest)return
   const {n}=guest
   Object.assign(n,pt||berth,{mode:'foot',onBoard:false,gesture:'',lookYaw:0,lookPitch:0,
     speed:0,pitch:0,lean:0,turn:0,paddle:0,air:0,angling:false,boardBoat:0,grounded:true})
   guest.lastMove=g.time
   n.room=w.indoor(n.x,n.z)
   delete loan.guest
   guest=boat=start=embark=landing=berth=null
 }
 function release(q){
   if(q!==guest)return
   settle(nearestDry(w,q.n,.34,5.9,q.n.yaw))
 }
 function follow(q){
   const a=g.activity
   if(guest&&q!==guest)release(guest)
   if(!guest){
     if(a?.id==='embark'&&a.to&&!a.b.crew&&distance(q.n,a.b)<8.86){
       take(q,a.b)
       embark=a
     }else if(p.mode==='canoe'&&loan.guest===q.id){
       // Restoring the same two people at sea doesn't require a walkable
       // path across water from the friend's usual address.
       const b=boats.active||boats.boats.find(b=>b.id===loan.current)
       if(b)take(q,b)
     }
   }
   return q===guest
 }
 function crossing(a){
   const n=guest.n
   if(a!==embark){
     embark=a
     if(!a.to&&a.s.mode==='foot'&&a.s.y>-.19){
       start=bow(boat)
       landing=shoulder(a.s)
     }
   }
   if(!a.to&&!landing||a.to&&distance(start,boat)>10)return ride(boat)
   const f=clamp(a.age/a.span),t=smooth(0,1,f)
   const end=a.to?bow(boat):landing
   n.mode='foot';n.boardBoat=a.to?f:1-f;n.speed=0;n.air=a.age
   n.x=mix(start.x,end.x,t);n.z=mix(start.z,end.z,t)
   n.y=mix(start.y,end.y,t)+.442*sin(PI*f)
   n.yaw=yawDelta(start.yaw+t*yawDelta(end.yaw-start.yaw))
 }
 function say(id){
   const key=guest.id+id
   if(heard.has(key)||g.activity||g.time-guest.said<5.2)return false
   const line=patter[guest.id]?.[id]
   if(!line||!g.friends?.say?.(guest,line,3.65,false))return false
   heard.add(key)
   return true
 }
 function ride(at,dt=0){
   const n=guest.n
   const aboard=at===p,lean=at.lean||0
   Object.assign(n,bow(at))
   n.mode='canoe';n.onBoard=true;n.boardBoat=0
   n.pitch=at.pitch||0;n.lean=lean;n.speed=at.speed||0;n.turn=at.turn||0
   n.vx=at.vx||0;n.vz=at.vz||0;n.sail=0
   n.stride=at.stride||0;n.paddle=at.paddle||0
   // In pairs the blades enter on opposite sides in the same cadence.
   // Park the forward blade to port while the sail pulls us along.
   n.stroke=at.sail>.54?-1:-(at.stroke||1)
   n.angling=false;n.gesture='';n.action=null
   const target=aboard?.27*sin(g.time*.77)+n.turn*.28:yawDelta(atan2(p.x-n.x,n.z-p.z)-n.yaw)
   n.lookYaw=blend(n.lookYaw||0,clamp(target,-.83,.83),5,dt)
   if(n.paddle>.22&&n.stride<splash){
     effects.pop(n.x+.835*cos(n.yaw)*n.stroke+.61*sin(n.yaw),n.z+.835*sin(n.yaw)*n.stroke-.61*cos(n.yaw),.364)
   }
   splash=n.stride
 }
 function before(dt){
   if(!guest)return
   const a=g.activity
   if(a?.id==='embark'&&boat===a.b){
     crossing(a)
     return
   }
   if(a?.id==='sloop'&&a.tender===boat){
     ride(boat,dt)
     return
   }
   if(p.mode==='canoe'&&boat===boats.active){
     landing=embark=null
     ride(p,dt)
     if(g.time-aboard>1.21){
       if(p.sail>.95&&p.speed>11)breeze=say(1)||breeze
       else if(!breeze&&p.speed>.5&&g.time-aboard<11)say(0)
     }
   }else if((p.mode==='swim'||p.mode==='foot'&&p.y<-.18)&&boat){
     // The friend minds the boat while the player takes a dip.
     ride(boat,dt)
     start=bow(boat)
   }else{
     const cancelled=embark?.to&&distance(p,embark.from)<.53
     settle(cancelled?start:landing||shoulder(p))
   }
 }
 return {before,follow,release,get active(){return guest},get passenger(){return guest?.n}}
}
