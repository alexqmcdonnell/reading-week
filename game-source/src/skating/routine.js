// First you skate the astronomer's line. Then you teach her yours.
// No clock, penalty or count on screen. The last figure remains in
// the next morning's practice, even across a save and another winter.
import {resetMotion} from '../motion.js'
import {follow} from '../pursuit.js'
import {clamp,smooth,mix} from '../shore.js'
import {chart,engraving,trace,gap} from './figures.js'
import {blade,inside,local,memory,pad,radius,separate,site,travel,world,wrap} from './edge.js'
import {lens} from './lens.js'
import {chord} from './frost.js'
const {abs,PI,min,max,exp,sin,cos,hypot,atan2}=Math
const tune=[0,2,4,3,5,4,6,7]
const lead=[7,4,6,5,3,2,0]
const physical=['x','z','h','speed','push','land','lean','extent','tuck','leap','sweep','brake']
const mixMotion=(a,b,k)=>{
 for(const key of physical)a[key]=mix(a[key],b[key]||0,k)
 a.phase+=wrap(b.phase-a.phase)*k
 a.yaw+=wrap(b.yaw-a.yaw)*k
 a.twirl+=wrap((b.twirl||0)-a.twirl)*k
}
const grade=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function dress(a,n,scale=1){
 world(a.x,a.z,n);n.y=pad.y+.068*scale+a.h
 n.grounded=a.h<.012;n.speed=a.speed
 n.yaw=wrap(a.yaw+a.twirl-pad.yaw)
 n.goalYaw=n.yaw;n.skating=a
 n.sportPose='skate';n.sportStrength=1
 n.lean=n.turn=n.lookPitch=n.lookYaw=0
 n.gesture=''
}
export function session(g,club,effect){
 const p=g.player,a=club.lead,n=club.mara
 const ghost=blade(0,0),copy=blade(0,0)
 let q=null
 function start(){
   if(q||g.activity||p.mode!=='foot'||p.climb||p.airborneRoof||!p.grounded)return
   const act={id:'skating',exclusive:true,silent:true,freeze:true,stop}
   if(!g.begin(act))return
   const angle=pad.yaw
   const here=local(p.x,p.z)
   const old={pos:{x:p.x,y:p.y,z:p.z},yaw:p.yaw,view:{...g.view},near:g.camera.near,fov:g.camera.fov,
      locked:g.lockPlayer,lockCamera:g.lockCamera,noPosition:g.noPosition}
   const hero=blade(here.x,here.z,p.yaw+pad.yaw)
   inside(hero)
   q={act,old,hero,angle,pitch:0,started:g.time,shot:lens(g),lastPush:-10,lastStop:-10}
   g.lockPlayer=g.lockCamera=g.noPosition=true;g.view.close=false
   Object.assign(p,{vx:0,vy:0,vz:0,yaw:p.yaw,air:0,lean:0,pitch:0,steer:0,speed:0,
     touchdown:0,takeoff:0,gesture:'',gestureEnd:0,holdLeft:null,holdRight:null,lookYaw:0,lookPitch:0,
     run:0,turn:0,groundL:0,groundR:0,soleX:0,soleZ:0,stance:null,dismount:0})
   if(g.nav?.id==='skating')g.navigate(null)
   club.wear(true)
   g.sound('cloth',p.x,p.z,.437)
   begin()
 }
 function stop(){
   if(!q)return
   const {old}=q
   const v=g.view,c=g.camera
   const just=g.time-q.started<.263
   if(just)Object.assign(p,old.pos)
   const yaw=just?old.yaw:q.hero.yaw-pad.yaw
   Object.assign(p,{mode:'foot',skating:null,sportPose:'',sportPhase:0,sportStrength:0,
      x:p.x,z:p.z,y:g.world.height(p.x,p.z),yaw,gesture:'',gestureEnd:0,lookPitch:0,lookYaw:0,
      vx:0,vy:0,vz:0,lean:0,turn:0,speed:0,stride:0,grounded:true,run:0,pitch:0,surface:g.world.surface(p.x,p.z)})
   Object.assign(v,old.view)
   if(!just){v.yaw=q.angle-pad.yaw;v.pitch=-.241;v.reveal=0}
   c.fov=old.fov;c.near=old.near;c.updateProjectionMatrix()
   g.lockPlayer=old.locked;g.lockCamera=old.lockCamera;g.noPosition=old.noPosition
   club.wear(false);club.back()
   resetMotion(g);follow(g,0,true)
   g.sound('cloth',p.x,p.z,.317)
   q=null
 }
 function begin(){
   if(!q)return
   const notes=g.profile.notes.skating
   const form=chart(g.profile,notes?.count||0)
   // Start with the nearer end of a plate. The first light is tossed
   // out straight away. After that her leading blade cues the next.
   const here=[q.hero.x,q.hero.z]
   if(gap(here,form.stars.at(-1))+.34<gap(here,form.stars[0])){
     form.stars=form.stars.slice().reverse()
   }
   const path=trace([[a.x,a.z],...form.stars])
   const giver=g.occasion?.from(site.id)
   const opening=giver?'A friend of '+giver+'’s! Catch my stars.':form.home?'You drew this one. Catch the stars.':
      notes?['Found another. Follow my stars!','Your blades remember. Shall we?','Just like the sky, only colder.'][(notes.count||0)%3]:
      'Skate through my stars. Then you lead.'
   Object.assign(q,{form,path,d:0,read:0,flares:[],personal:[],ink:[],cuts:[],hops:[],leaps:0,first:g.time,copy:memory(),
      take:0,done:0,lastSpark:-10,count:0,bump:0,tip:0,pass:null,serve:null,applause:false})
   club.talk(n,opening,3.218,true)
   g.save()
 }
 function pen(a,note,gain=.764){
   const b=world(a.x,a.z)
   g.sound('iceNote',b.x,b.z,gain,{note})
 }
 function complete(){
   if(q.done)return
   const {leaps,ink}=q,book=g.profile.notes
   ink.push([q.hero.x,q.hero.z])
   q.done=g.time
   const prior=book.skating?.best??-1
   const count=(book.skating?.count||0)+1
   const hops=q.hops.map(b=>b.turn*(1+Math.round(999*b.index/(ink.length-1))))
   book.skating={best:max(0,prior,leaps),count,line:engraving(ink),hops}
   const first=count===1,record=leaps>prior&&leaps>0
   const memory=leaps?'We spun a constellation into the ice.':'She learned my figure by heart.'
   g.life.remember(n,'field',memory)
   club.commit()
   g.award('sport',first?36+min(leaps,6)*2:record?18:7,0,'MacLeod Ice')
 }
 function catchUp(){
   q.take=g.time;q.lastDraw=q.hero.length;q.takeoff={...a}
   q.personal.push({x:q.hero.x,z:q.hero.z})
   q.ink.push([q.hero.x,q.hero.z])
   q.lastMark=q.lastDraw
   q.copy.save(g.time,q.hero)
   club.talk(n,'Your turn! I’ll copy you.',2.837)
 }
 function pupil(dt){
   const t=g.time,hero=q.hero
   // Approach the first mark, then slip into the player's wake.
   // A moving lead stays half a second ahead. At rest the second
   // skater gets a blade of room to their left or right.
   if(t>q.take+.001)q.copy.save(t,hero)
   const delay=.561
   if(hero.launch&&!q.done){
     const last=q.hops.at(-1)
     if(!last||hero.length-last.length>1.739){
       q.hops.push({length:hero.length,index:q.ink.length-1,turn:hero.spin})
     }
   }
   const replay=q.copy.follow(t-delay,copy)
   if(!replay){
     Object.assign(copy,hero,q.personal[0],{h:0,speed:1.298,sweep:0,tuck:0,twirl:0,extent:0})
     copy.yaw=atan2(copy.x-q.takeoff.x,q.takeoff.z-copy.z)
   }
   let dx=copy.x-hero.x,dz=copy.z-hero.z
   const dist=hypot(dx,dz)
   if(dist<1.313){
     const f=smooth(1.313,.282,dist)
     const sign=hero.x*cos(hero.yaw)+hero.z*sin(hero.yaw)>0?-1:1
     dx=mix(dx,sign*1.016*cos(hero.yaw)-.324*sin(hero.yaw),f)
     dz=mix(dz,sign*1.016*sin(hero.yaw)+.324*cos(hero.yaw),f)
     copy.x=hero.x+dx;copy.z=hero.z+dz
     inside(copy)
   }
   const transfer=smooth(.005,.565,t-q.take)
   mixMotion(a,copy,min(transfer,1-exp(-dt*17.932)))
   if(!replay||q.done)return
   if(hero.length-q.lastDraw>.366){
     q.ink.push([hero.x,hero.z]);q.lastDraw=hero.length
   }
   // Draw a point every few strides. No pinching off progress if
   // somebody traces a very small circle with the analog stick.
   if(hero.length-q.lastMark>3.657){
     q.lastMark=hero.length
     q.personal.push({x:hero.x,z:hero.z,at:t})
     const note=lead[q.personal.length-2]
     pen(hero,note,.668)
     effect.burst(hero.x,hero.z,effect.hot,9,.094)
     if(q.personal.length===lead.length+1)complete()
   }
 }
 function teacher(dt){
   const {path,form,hero}=q,t=g.time,age=t-q.first
   const speed=3.735+sin(.37*q.d)*.42
   q.d+=speed*dt
   path.skate(q.d,speed,ghost)
   mixMotion(a,ghost,1-exp(-dt*8.897))
   const active=q.read<form.stars.length
   q.preview=active?form.stars[q.read]:null
   const due=q.read===0?age>.324:q.d>=path.stops[q.read+1]-2.614||q.count===q.read&&t-q.tip>.273
   if(active&&due&&(!q.serve||t-q.serve.at>.548)){
     const [x,z]=form.stars[q.read++]
     const side=(x-a.x)*cos(a.yaw)+(z-a.z)*sin(a.yaw)>0?1:-1
     q.serve={x,z,side,at:t,touched:0,fromX:a.x,fromZ:a.z,fromY:1.234}
     q.flares.push(q.serve)
     effect.burst(x,z,effect.clear,5,.093)
     q.tip=t
   }
   for(const b of q.flares){
     if(b.touched||t-b.at<.357||grade(b,hero)>1.059+.194*hero.h)continue
     b.touched=t;q.count++;q.tip=t
     const jump=hero.h>.139
     if(jump){q.leaps++;hero.grant=1;q.bump=t}
     pen(b,tune[q.count===form.stars.length?7:q.count-1])
     effect.burst(b.x,b.z,jump?effect.hot:effect.clear,jump?26:14,.522)
     if(q.count===form.stars.length){catchUp();break}
   }
   if(!q.take&&age>8&&q.tip&&t-q.tip>9.74){
     club.talk(n,q.leaps?'The gold ones are yours.':'Try a jump over the gold.',2.6)
     q.tip=t+37
   }
 }
 // If two edges meet, take the pupil's outside line. Pick one
 // shoulder on approach and stay on that side until both are clear.
 function pass(hero,dt){
   const dx=a.x-hero.x,dz=a.z-hero.z,d=hypot(dx,dz)
   if(d>=2.221){q.pass=null;return}
   if(!q.pass){
     const yaw=hero.speed<.69?a.yaw:hero.yaw
     let x=cos(yaw),z=sin(yaw)
     const toward=x*dx+z*dz
     const side=abs(toward)>.274?toward>0?1:-1:hero.x*x+hero.z*z>0?-1:1
     q.pass={x:x*side,z:z*side}
   }
   const lane=q.pass
   let sx=lane.x,sz=lane.z
   const bank=smooth(.689,.879,radius(hero.x,hero.z))
   if(bank>0){
     // Swing the line tangent to a crowded bank rather than sending
     // a partner through it or pinning the two skaters together.
     const x=hero.x/(pad.r*pad.r),z=hero.z/(pad.l*pad.l),m=hypot(x,z)
     const nx=x/m,nz=z/m
     const dot=sx*nx+sz*nz
     if(dot>-.083){
       const side=lane.side??=(sx*nz-sz*nx>0?1:-1)
       const turn=bank*smooth(-.083,.665,dot)
       sx=mix(sx,side*.98*nz-.199*nx,turn)
       sz=mix(sz,-side*.98*nx-.199*nz,turn)
     }else lane.side=null
   }
   const f=smooth(1.928,.71,d)
   const rate=(1-exp(-dt*12.347))*f
   a.x=mix(a.x,hero.x+sx*1.173,rate)
   a.z=mix(a.z,hero.z+sz*1.173,rate)
   inside(a)
   const gap=grade(a,hero)
   if(gap<.776){
     const den=max(.1,gap)
     const blend=smooth(.561,.719,gap)
     const x=mix(sx,(a.x-hero.x)/den,blend),z=mix(sz,(a.z-hero.z)/den,blend)
     separate(a,hero,x,z)
   }
 }
 function animate(dt){
   if(!q)return
   const hero=q.hero,i=g.input,t=g.time
   q.angle=wrap(q.angle+clamp(i.lookX||0,-.147,.147))
   q.pitch=clamp(q.pitch-(i.lookY||0)*.671,-.226,.396)
   const s=sin(q.angle),c=cos(q.angle)
   travel(hero,(i.x||0)*c+(i.z||0)*s,(i.x||0)*s-(i.z||0)*c,dt,i.jump,i.jumpHeld)
   dress(hero,p)
   const arrive=smooth(.024,.656,t-q.started)
   if(arrive<1){
     p.x=mix(q.old.pos.x,p.x,arrive);p.z=mix(q.old.pos.z,p.z,arrive)
     p.y=mix(q.old.pos.y,p.y,arrive)+.166*sin(PI*arrive)
   }
   if(hero.landed){
     if(q.take&&!q.done&&hero.speed>1.149)q.leaps++
     effect.burst(hero.x,hero.z,effect.clear,13,.04)
     g.sound('iceCarve',p.x,p.z,.853,{stop:true});q.lastPush=t
     if(hero.leap>.892)q.bump=t
   }else if(hero.brake>.694&&t-q.lastStop>.476){
     effect.burst(hero.x,hero.z,effect.clear,9,.063)
     g.sound('iceCarve',p.x,p.z,.587,{stop:true});q.lastStop=t
   }else if(hero.strike&&t-q.lastPush>.253){
     g.sound('iceCarve',p.x,p.z,.211+.276*hero.push,{push:hero.speed>3.38})
     q.lastPush=t
   }
   if(q.take)pupil(dt);else teacher(dt)
   pass(hero,dt)
   // A star leaves her actual mitten. She reaches first, opens the
   // elbow, then follows through. The arm can change at each corner.
   const arc=q.serve?t-q.serve.at:0
   a.send=q.serve?q.serve.side*smooth(0,.157,arc)*smooth(.566,.198,arc):0
   if(q.done){
     const age=t-q.done
     if(age>4.89)chord(q,a,t,pen,effect)
     if(age>.376&&age<2.123&&t-q.lastSpark>.197){
       const b=q.personal[clamp(Math.floor((age-.376)*4.53),0,7)]
       effect.burst(b.x,b.z,effect.hot,10,smooth(.21,2.165,age)*1.874)
       pen(b,tune[clamp(Math.floor((age-.376)*4.53),0,7)],.412)
       q.lastSpark=t
     }
     if(age>1.41&&!q.applause){
       q.applause=true
       const line=q.leaps>2?'That one’s going in my thesis.':
         g.profile.notes.skating.count>1?'That turn! Can I keep it?':'I’ll practise that one tomorrow.'
       club.talk(n,line,2.86)
     }
   }
   q.shot(q,a,dt)
 }
 function offer(){
   if(q?.done&&g.time>q.done+4.236&&q.hero.speed<.94)
     g.offer({id:'skate-more',icon:'stars',label:'Another figure',priority:87,run:begin})
 }
 return {start,offer,animate,get active(){return q}}
}
