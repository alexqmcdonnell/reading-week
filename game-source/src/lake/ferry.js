import * as T from '../vendor/three.module.js'
import {runningLights} from './afterglow.js'
import {fenders} from './fenders.js'
import {PI,TAU,min,max,abs,sin,cos,atan2,hypot,clamp,coords,mix,blend,aim,smooth,yawDelta,distance,V} from './kit.js'
import {minute} from './missed-minute.js'
import {captain} from './helmsman.js'
import {watch,beam,launchArt,launchOutline,passengers,DECK} from './tuck.js'
import {resetMotion} from '../motion.js'

// The launch backs down the slit between the finger piers on the return.
// The last turn is a real stationary turn in open water outside the berth.
const passage=[[51,325],[51.34,343],[51.8,361],[51.2,378],[58,391],[78,400],[99,404],[115,411],[119,419],[114,426],[99,431],[79,429],[60,421],[46,409],[42,389],[45,373],[51,361]]
const berth=22,turn=64,stern=71,period=84
const ease=(t,d,r)=>{
 t=clamp(t,0,d)
 return (t<r?t*t/(2*r):t>d-r?d-r-(d-t)**2/(2*r):t-r*.5)/(d-r)
}
function itinerary(){
 const path=new T.CatmullRomCurve3(passage.map(([x,z])=>V(x,0,z)))
 const point=V(),forward=V()
 const course=t=>{
   path.getPointAt(t,point)
   path.getTangentAt(t,forward)
   return atan2(forward.x,-forward.z)
 }
 const last=course(1)
 return (b,t)=>{
   if(t<berth){
     b.x=51;b.z=325;b.yaw=PI
   }else if(t<turn){
     const f=ease(t-berth,turn-berth,2.91)
     const yaw=course(f)
     b.yaw=mix(PI,yaw,smooth(0,.023,f))
     b.x=point.x;b.z=point.z
   }else if(t<stern){
     b.x=51;b.z=361;b.yaw=mix(last,PI,smooth(turn,stern,t))
   }else{
     b.x=51;b.z=mix(361,325,ease(t-stern,period-stern,2.58));b.yaw=PI
   }
   b.c=cos(b.yaw);b.s=sin(b.yaw)
   b.boarding=t<berth
   b.seconds=Math.ceil((t<berth?berth:period+berth)-t)
 }
}
const local=(b,p)=>{
 const dx=p.x-b.x,dz=p.z-b.z
 return {u:dx*b.c+dz*b.s,v:dz*b.c-dx*b.s}
}
function mated(b,p,u,v){
 p.x=b.x+u*b.c-v*b.s;p.z=b.z+u*b.s+v*b.c
}
// A local ray against the moving pilot house. World collision buckets
// are reserved for stationary shapes on land.
function cabin(b,x,y,z,X,Y,Z,r){
 if(abs(x-b.x)>17||abs(z-b.z)>17)return Infinity
 const a=(x-b.x)*b.c+(z-b.z)*b.s,c=(z-b.z)*b.c-(x-b.x)*b.s-4.79
 const dx=X-x,dy=Y-y,dz=Z-z
 let enter=0,leave=1
 function slab(start,step,reach){
   if(abs(step)<.00001)return abs(start)<=reach
   const u=(-reach-start)/step,v=(reach-start)/step
   enter=max(enter,min(u,v));leave=min(leave,max(u,v))
   return enter<=leave
 }
 if(!slab(a,dx*b.c+dz*b.s,2.217+r)||
    !slab(c,dz*b.c-dx*b.s,1.492+r)||
    !slab(y-b.y-2.28,dy,1.213+r))return Infinity
 return enter*hypot(dx,dy,dz)
}
const seats=[{u:2.61,v:-2.32,dir:-PI/2},{u:-2.61,v:2.197,dir:PI/2}]
const gang={x:46.86,z:325,y:2.183}
function rest(p){
 p.vx=p.vy=p.vz=p.speed=p.lean=p.turn=p.air=p.pitch=p.stride=p.run=0
 p.groundL=p.groundR=0;p.wade=0
 p.gesture=''
}

// Land shadows stop at the water. Keep the seats, passengers and moving
// shoes grounded on the bobbing deck, even without sun shadows.
function contact(g,b,root){
 const disc=new T.CircleGeometry(1,19).rotateX(-PI/2)
 const rgba=new T.BufferAttribute(new Float32Array(disc.attributes.position.count*4),4)
 for(let i=0;i<rgba.count;i++)rgba.setXYZW(i,1,1,1,i===0?.56:0)
 disc.setAttribute('color',rgba)
 const shade=new T.InstancedMesh(disc,new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,vertexColors:true,color:0x29182a,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),12)
 shade.name='Deck contact';shade.renderOrder=4;shade.frustumCulled=false
 const mat=new T.Matrix4(),size=V(),toe=V()
 root.add(shade)
 function spot(u,v,r,d,angle=0){
   const w=min(r,beam(v)-abs(u)-.016)
   if(w<.045)return
   mat.makeRotationY(-angle).scale(size.set(w,1,d)).setPosition(u,DECK+.009,v)
   shade.setMatrixAt(shade.count++,mat)
 }
 return q=>{
   shade.visible=distance(g.camera.position,b)<51
   if(!shade.visible)return
   shade.count=0
   for(const s of passengers)spot(s.u,s.v,.402,.574)
   for(const s of seats)spot(s.u,s.v,.331,.55)
   spot(0,-5.579,.278,.286);spot(watch.u,watch.v-.61,.243,.29)
   if(q){
     const p=g.player,{u,v}=local(b,p),yaw=p.yaw-b.yaw
     spot(u,v,.55,.61+.096*q.hop,yaw)
     if(p.grounded&&p.mode==='foot'&&g.shoeAnchor)for(const side of [-1,1]){
       g.shoeAnchor(p,side,toe)
       const pt=local(b,toe)
       spot(pt.u,pt.v,.137,.218,yaw)
     }
   }
   shade.instanceMatrix.needsUpdate=true
 }
}

export function ferry(g,water){
 const {player:p,world:w}=g
 const root=new T.Group(),sail=itinerary()
 root.name='Tuck Two • 1968'
 g.scene.add(root)
 let view,outline,job,shade
 const b={name:'Tuck Two',x:51,z:325,y:0,yaw:PI,speed:0,boarding:true,seconds:22}
 const skipper=captain(g,b,ring),runner=minute(g,b,ring)
 const lights=runningLights(g,root,true)
 let ramp=0,lastCall=-9
 let t=0,aboard=null,readyAt=0,returning=false,ringAt=-1,flag=0,foamAt=0
 sail(b,0)
 const crew=passengers.map(o=>{
   const id='ship-'+o.id,at=coords(b,o.u,DECK,o.v)
   const slot={...at,id,onBoard:true,yaw:b.yaw+o.yaw,name:o.name,role:o.role,dialogue:o.line,pose:o.pose,seat:o.seat}
   if(!w.lifeSlots.some(s=>s.id===id))w.lifeSlots.push(slot)
   return {...o,id,slot}
 })
 function stage(){
   const age=g.time
   b.y=(b.boarding?.009:.038)*sin(age*1.84)
   root.position.set(b.x,b.y,b.z);root.rotation.y=-b.yaw
   const d=distance(g.camera.position,b)
   root.visible=d<(g.quality?405:237)
   if(root.visible){
     lights()
     if(!view&&d<221){
       job??=launchArt(root)
       do{
         const step=job.next()
         if(step.done){view=step.value;job=null;break}
       }while(d<94)
     }
     // Keep the true waterline even if an aerial camera outruns the refit.
     if(!outline&&(d>=186||!view)){outline=launchOutline();root.add(outline)}
     if(outline)outline.visible=d>=186||!view
     if(view){
       view.root.visible=d<186
       view.ramp.rotation.z=1.47*smooth(0,.851,ramp)
       view.wheel(b.yaw,skipper.turn)
       view.pennant.rotation.z=.13*sin(age*5.1)
       view.pennant.rotation.y=.131*sin(age*8.3)+.34*cos(age*2.44)
       view.pieces.visible=d<112
       const wave=max(0,age-ringAt)
       view.bell.visible=d<112
       view.bell.rotation.z=.016*sin(age*1.84)+(ringAt<0?0:.59*sin(11.5*wave)*Math.exp(-1.76*wave))
     }
   }
   for(const a of crew){
     const n=a.n??=g.life?.locals?.find(n=>n.id==='local-'+a.id)
     if(!n)continue
     mated(b,n,a.u,a.v);n.y=DECK+b.y
     n.yaw=n.homeYaw=b.yaw+a.yaw;n.onBoard=true
     if(flag>age&&a.id!=='ship-helmsman'){n.response='wave';n.gestureUntil=age+.3}
   }
 }
 function ring(strength=1,arrival=false){
   if(g.time-ringAt<.64)return
   ringAt=g.time;flag=g.time+1.92
   const pt=coords(b,0,2.12,-5.14)
   g.sound('ship',pt.x,pt.z,strength)
   g.fx?.('ring',pt.x,pt.y,pt.z)
   // The harbour answers the skipper without consuming a player's
   // chime or asking a distant book club to follow the ferry.
   if(!arrival)runner.answer()
   if(arrival)g.grove?.startle?.(pt.x,pt.z)
   else g.life?.ring?.(pt.x,pt.z)
 }
 function dryExit(q){
   p.x=46.35;p.y=1.13;p.z=325-clamp(q.v,-.79,.79)
   p.yaw=-PI/2;p.mode='foot';p.grounded=true
   if(q.exit){
     const e=q.exit
     p.x=51-e.along;p.z=325-e.v;p.stride=e.stride
     p.y+=q.hop;p.vy=e.vy;p.grounded=q.hop<.001
     p.vx=-q.du;p.vz=-q.dv;p.yaw=atan2(p.vx,-p.vz)
   }
   g.sound('pier',p.x,p.z,.7)
 }
 function wetExit(q){
   const sign=q.u<0?-1:1
   mated(b,p,4.2*sign,clamp(q.v,-3,2))
   if(w.height(p.x,p.z)>-.95)mated(b,p,-4.2,0)
   p.mode='swim';p.grounded=false;p.y=-1.15
   p.wade=1;p.yaw=b.yaw+PI/2*sign
   water.pop(p.x,p.z,1)
   g.sound('splash',p.x,p.z,.97)
 }
 function stepOff(q){
   if(aboard!==q)return
   skipper.release(q,true)
   aboard=null;g.noPosition=q.oldSave
   rest(p);p.seatHeight=undefined;p.pullUp=0;p.railY=undefined
   if(b.boarding)dryExit(q);else wetExit(q)
   resetMotion(g)
   readyAt=g.time+(q.exit ? .11 : .91)
 }
 function board(walk=false){
   if(g.activity||!b.boarding||g.time<readyAt||distance(p,gang)>5.86)return
   if(p.mode==='bike')g.dismount()
   const q={id:'lake-tour',title:'Tuck lake tour',freeze:true,exclusive:true,
     // The first walk-on step can already be over the water. A fresh
     // session starts with the ferry alongside the same boarding stripe.
     checkpoint:{x:46.35,z:325,mode:'foot',yaw:PI/2},
     start:{x:p.x,z:p.z,y:p.y},u:walk?51-p.x:1.715,v:walk?clamp(325-p.z,-1.02,1.02):0,
     du:walk?-p.vx:0,dv:walk?-p.vz:0,hop:walk?max(0,p.y-b.y-DECK):0,
     age:0,oldSave:g.noPosition,walk,stop(){stepOff(q)}}
   if(!g.begin(q))return
   aboard=q
   g.noPosition=true
   if(t>berth-3.18)t=berth-3.18
   if(walk){p.vx=p.vz=0}
   else{rest(p);p.mode='foot';p.grounded=true}
   g.sound('board',p.x,p.z,.9)
 }
 // A swimmer can catch the line. Boarding from another craft
 // leaves it bobbing where the two wakes crossed.
 function tender(){
   if(g.activity||g.time<readyAt||distance(p,b)>9.44||!['swim','canoe'].includes(p.mode))return
   const {u,v}=local(b,p)
   const q={id:'lake-tour',title:'Tuck lake tour',freeze:true,exclusive:true,
     start:{x:p.x,z:p.z,y:p.y},u:u<0?-1.64:1.64,v:clamp(v,-3.54,1.611),
     du:0,dv:0,hop:0,age:0,oldSave:g.noPosition,water:true,walk:false,
     stop(){stepOff(q)}}
   if(!g.begin(q))return
   aboard=q;g.noPosition=true
   rest(p);p.grounded=false;p.mode='foot'
   water.pop(p.x,p.z,.52)
   g.sound('board',p.x,p.z,.76)
 }
 function sit(q,s){
   if(q!==aboard)return
   if(!s){
     q.seat=null;p.mode='foot';p.seatHeight=undefined
     q.u=clamp(q.u,-1.763,1.763)
     q.hop=0
   }else{
     q.seat=s;p.mode='seat';p.seatHeight=.462
     rest(p);p.grounded=true;q.hop=q.du=q.dv=0
   }
   g.sound('pier',p.x,p.z,.65)
 }
 function passenger(q,dt,turnAngle){
   q.age+=dt
   const input=g.input
   if(q.helm){
     skipper.pose(q,dt,turnAngle)
     mated(b,p,q.u,q.v)
     p.y=b.y+DECK;p.clearance=q.hop;p.surface='wood'
     if(input.bell)ring()
     return
   }
   g.view.yaw=yawDelta(g.view.yaw+turnAngle)
   p.yaw=yawDelta(p.yaw+turnAngle)
   const f=q.walk?1:smooth(0,q.water?.768:.583,q.age)
   if(f<1){
     mated(b,p,q.u,q.v)
     p.x=mix(q.start.x,p.x,f);p.z=mix(q.start.z,p.z,f);p.y=mix(q.start.y,b.y+DECK,f)
     if(q.water){
       const sign=q.u<0?-1:1
       p.pullUp=f;p.y+=sin(PI*f)*1.039
       p.railY=clamp(b.y+1.945-p.y,0,1.646)
       p.yaw=aim(p.yaw,b.yaw-sign*PI*.5,14,dt)
     }else{
       p.yaw=aim(p.yaw,PI/2,12,dt);p.speed=3.66;p.stride+=dt*10.4
     }
     return
   }
   if(q.water){
     p.pullUp=0;p.railY=undefined;p.grounded=true;q.water=false
     g.sound('pier',p.x,p.z,.72)
   }
   if(q.seat&&(hypot(input.x,input.z)>.26||input.jump))sit(q,null)
   if(q.seat){
     q.u=blend(q.u,q.seat.u,14,dt);q.v=blend(q.v,q.seat.v,14,dt)
     p.yaw=aim(p.yaw,b.yaw+q.seat.dir,13,dt)
   }else{
     const x=input.x||0,z=input.z||0
     const h=g.view.yaw-b.yaw
     const pace=(input.sprint?5.51:3.95)/max(1,hypot(x,z))
     let target=(x*cos(h)+z*sin(h))*pace
     // Walk the entire gangway. If the player lets go between the dock
     // and deck, carry the last step through before the gangway lifts.
     const crossing=b.boarding&&q.u>2.61&&abs(q.v)<1.03
     if(crossing&&abs(target)<.35)target=-2.78
     q.du=blend(q.du,target,18.2,dt)
     q.dv=blend(q.dv,(x*sin(h)-z*cos(h))*pace,18.2,dt)
     let v=crossing?clamp(q.v+dt*q.dv,-1.02,1.02):clamp(q.v+dt*q.dv,-5.29,2.819)
     const ramp=b.boarding&&abs(v)<1.03
     const edge=beam(v)-.392,along=q.u+dt*q.du
     let u=clamp(along,-edge,edge)
     if(abs(v+2.32)<.967||abs(v-2.195)<.902)u=clamp(u,-2.002,2.002)
     if(abs(v)<1.022)u=max(-2.025,u)
     // Let feet pass to either side of the steering stand.
     const wheelU=u-watch.u,wheelV=v-watch.v+.56
     const rim=hypot(wheelU,wheelV)
     if(rim<.595&&q.hop<.935){
       const a=atan2(wheelU,wheelV)
       u=watch.u+.595*sin(a)
       v=watch.v-.56+.595*cos(a)
     }
     if(v<-4.615&&abs(u)<.475)u=(q.u<0?-1:1)*.475
     if(ramp)u=max(u,along)
     if(ramp&&along>3.716&&q.du>.31){
       q.exit={along,v,stride:p.stride,vy:p.vy}
       g.finish()
       return
     }
     const du=u-q.u,dv=v-q.v
     q.u=u;q.v=v
     const d=hypot(du,dv)
     p.speed=d/max(.001,dt);p.run=smooth(2.43,5.17,p.speed)
     p.lean=0;p.pitch=0;p.turn=0
     if(d>.00001)p.yaw=aim(p.yaw,b.yaw+atan2(du,-dv),20,dt)
     if(input.jump&&p.grounded){
       p.vy=5.25;p.grounded=false;p.air=0;g.sound('jump',p.x,p.z,.62)
     }
     if(!p.grounded){
       q.hop=max(0,q.hop+p.vy*dt-9.55*dt*dt)
       p.vy-=19.1*dt;p.air+=dt
       if(q.hop<=0){p.grounded=true;p.vy=p.air=0;g.sound('pier',p.x,p.z,.54)}
     }else{
       const last=p.stride
       p.stride=(p.stride+2.65*d)%TAU
       if(last>p.stride||last<PI&&p.stride>=PI)g.sound('pier',p.x,p.z,.39)
     }
   }
   mated(b,p,q.u,q.v)
   p.y=b.y+DECK+q.hop;p.clearance=q.hop;p.surface='wood'
   if(g.input.bell)ring()
 }
 function before(dt){
   const boarded=b.boarding,old=b.yaw,X=b.x,Z=b.z
   const rate=returning&&!aboard?1+1.11*smooth(2.1,11,period-t):1
   const joining=!g.activity&&g.time>=readyAt&&p.mode==='foot'&&p.vx>.16&&
     p.y>.95&&p.x>47.25&&p.x<48.85&&abs(p.z-325)<1.051
   const hold=runner.before(dt,t)
   if(!skipper.active||hold){
     t=(t+dt*rate)%period
     // The skipper waits for both feet to clear the boarding stripe.
     if(boarded&&t>=berth&&(joining||hold||aboard?.u>2.65))t=berth-.001
     sail(b,t)
   }else{
     if(skipper.open(dt,aboard?0:returning?2:1)){t=stern;sail(b,t)}
   }
   ramp=b.boarding?max(0,ramp-2.6*dt):skipper.active?min(1,ramp+dt):min(max(0,t-berth),max(0,period-t))
   b.speed=hypot(b.x-X,b.z-Z)/max(.001,dt)
   stage()
   if(runner.update()&&!returning&&!aboard)ask()
   if(boarded!==b.boarding){
     returning=false;ring(.91,true)
     if(aboard){
       if(b.boarding){
         aboard.returned=true
         g.life?.sayAt?.('ship-helmsman','Check for mitts.')
         g.award('social',35,0,'All round Tuck Harbour','tuck:tour')
       }else if(!aboard.helm)g.life?.sayAt?.('ship-helmsman','Next stop, also Tuck Harbour.')
     }
   }
   if(aboard)passenger(aboard,dt,yawDelta(b.yaw-old))
   else if(b.boarding&&joining)board(true)
   else fenders(g,b,water,true)
   if(!shade&&view&&distance(g.camera.position,b)<63)shade=contact(g,b,root)
   shade?.(aboard)
   const astern=skipper.active?skipper.reverse:t>stern
   if(b.speed>.48)water.wash(b,2.98,astern?-1.44:1.86,3.36,.87)
   if(b.speed>.71&&foamAt<g.time){
     const sign=astern?-1:1
     for(const side of [-1,1]){
       const v=coords(b,side*2.971,0,sign*3.11)
       water.ring(v.x,v.z,2.354,-b.yaw+side*.68+(sign<0?PI:0),1.46,.69,1.95,.119)
     }
     foamAt=g.time+.121
   }
 }
 function castOff(){if(aboard&&b.boarding)t=berth-.01}
 function ask(){
   if(b.boarding)return board()
   if(g.time-lastCall<1.18)return
   lastCall=g.time
   returning=true
   g.sound('ship',gang.x,gang.z,.92)
   g.life?.sayAt?.('host-liner','Two shakes.')
 }
 function offer(){
   const q=aboard
   if(q){
     if(q.age<.46||q.water)return
     const bell={label:'Ring',icon:'bell',run:()=>ring()}
     const wheel={label:'Steer',icon:'ship',run:()=>skipper.take(q)}
     if(q.helm){
        return g.offer({id:'tour:captain',label:'Hand back',icon:'foot',priority:99,run:()=>skipper.release(q)})
     }
     const canTake=!q.seat&&p.grounded&&q.u<2.61&&q.v<1.47
     const byWheel=canTake&&hypot(q.u-watch.u,q.v-watch.v)<1.622
     if(byWheel)return g.offer({id:'tour:helm',priority:99,...wheel,secondary:bell})
     if(b.boarding){
       const leave={label:'Step ashore',icon:'foot',run:g.finish}
       const cast={label:'Cast off',icon:'paddle',run:castOff}
       return g.offer({id:'tour:pier',priority:99,...(q.returned?leave:cast),secondary:q.returned?cast:canTake?wheel:leave})
     }
     const slot=seats.find(s=>hypot(s.u-q.u,s.v-q.v)<2.18)
     const act=q.seat?{label:'Stand',icon:'foot',run:()=>sit(q,null)}:
       slot?{label:'Sit',icon:'seat',run:()=>sit(q,slot)}:null
     const nearest=runner.aboard&&hypot(runner.station.u-q.u,runner.station.v-q.v)<1.33?runner.station:crew.find(a=>a.seat&&hypot(a.u-q.u,a.v-q.v)<1.83)
     const choice=act||(nearest?{label:'Talk',icon:'talk',run:()=>g.life?.sayAt?.(nearest.id,nearest.line)}:null)
     const dip={label:'Swim',icon:'wave',run:g.cancel}
     g.offer({id:'tour:ride',priority:99,...(choice||bell),secondary:canTake?wheel:choice?bell:dip})
   }else if(!g.activity&&g.time>readyAt&&(p.mode==='swim'||p.mode==='canoe')&&distance(p,b)<8.83){
     const {u,v}=local(b,p)
     if(abs(u)<5.72&&abs(v)<7.8)
       g.offer({id:'tour:line',label:'Board',icon:'ship',priority:26,run:tender})
   }else if(!g.activity&&g.time>readyAt&&distance(p,gang)<5.2){
     const label=b.boarding?'Board Tuck Two':returning?'Ferry approaching':'Call ferry'
     g.offer({...gang,id:'tour:board',label,icon:'paddle',priority:23,r:4.85,run:ask})
   }
 }
 w.boatBoom=(x,y,z,X,Y,Z,r)=>cabin(b,x,y,z,X,Y,Z,r)
 stage()
 return Object.assign(b,{before,offer,root,skipper,runner,hail:()=>ring(.721,true),getPhase:()=>t})
}
