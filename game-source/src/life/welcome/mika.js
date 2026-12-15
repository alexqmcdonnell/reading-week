import {base} from '../people.js'
import {clamp,abs,max,min,sin,cos,wrap,hypot} from '../walks.js'
import {companionMotion} from '../../friends/motion.js'
import {hello} from './glove.js'
import {tandem} from './tandem.js'
import {creases} from './crease.js'

// Once you've rung Jubilee, the next first-year steps off at the very
// same overlook. A bell is an offer. You can keep the map folded up.
const perch={x:-236.72,z:-193.58,yaw:1.54}
const lawn={x:9.4,z:15.98}
const badge='4444444'+'4442444'+'4422244'+'4422244'+'4222224'+'4441444'+'4444444'
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function engaged(g){
 const {life,friends,player:p}=g
 const ride=life?.ride,dog=life?.pal?.dog?.phase
 return g.menu||g.fly||g.cinema||g.lockPlayer||g.lockCamera||g.activity||g.race?.active||
   friends?.active||friends?.current||friends?.phone||g.outings?.key||g.outings?.composing||g.fieldwork?.active||
   ride?.joined||ride?.leading||ride?.queued||life?.rookery?.active||
   dog==='follow'||dog==='visit'||p.airborneRoof||p.climb||p.gliding||
   (p.mode!=='foot'&&p.mode!=='bike')
}

export function mika(g,locals,life,book){
 const {world:w,player:p,profile:pr}=g
 const road=locals.find(q=>q.edge?.path.name==='ribbonSouth')?.edge.path
 const edge=road?.edges.find(e=>e.a.x<=lawn.x&&e.b.x>lawn.x)
 let n,glove,walk,atlas,pair
 let phase='',open=1,along=0,blink=-1,lastTap=-1,depart=0,answered=0
 let parked=0,back=0,returning=false,next=0,raised=-3
 let attention=0,question=-1,prompted=false,asked=false
 let record=life.wayDown
 function join(){
   const s=(lawn.x-edge.a.x)*edge.fx+(lawn.z-edge.a.z)*edge.fz
   const offset=(lawn.z-edge.a.z)*edge.fx-(lawn.x-edge.a.x)*edge.fz
   Object.assign(n,{...lawn,y:w.height(lawn.x,lawn.z),yaw:edge.yaw,pitch:0,
     homeX:lawn.x,homeZ:lawn.z,homeRoad:road.name,usualPath:road.name,
     goalX:lawn.x,goalZ:lawn.z,cursor:s,lateral:offset,dir:1,line:edge.yaw,
     edge,stroll:4.82,lean:0,steer:0,cadence:undefined,turn:0,braking:0,
     stopFor:4.11,nextRest:g.time+32,walkAt:g.time,active:false,outing:null,
     canBorrow:!n.lent,mount:1,speed:0,lookPitch:0,run:undefined,air:0,
     intro:'I gave directions today. Imagine!',hint:'arrival'})
   if(!n.visible&&!n.stitch)n.stitch=record.patch
   phase='home'
   glove.reset()
   atlas.dispose()
 }
 function wait(){
   phase='read'
   n.outing='overlook'
   n.canBorrow=true
   n.mount=0;n.takeoff=n.touchdown=0
   attention=0;question=-1;prompted=asked=false
   n.intro='Is that Jubilee? Ring if you’re going that way.'
   n.hint='first'
   n.cadence=0
   pair.reset()
 }
 function start(){
   n=base(g,'first-week','bike')
   Object.assign(n,{seed:20,name:'Mika Tran',role:'First year',...perch,y:w.height(perch.x,perch.z)})
   locals.push(n)
   glove=hello(n);atlas=creases(g,n);walk=companionMotion(g)
   pair=tandem(g,n,walk)
   if(record){returning=true;join()}
   else wait()
 }
 if(edge&&(pr?.stamps?.goldenBell||record))start()
 function familiar(t,dt,d){
   if(!n.visible&&!n.stitch)n.stitch=record.patch
   if(d>37)returning=true
   if(t-raised<1.94){
     glove.pose(t,dt,p,true)
     return
   }
   if(raised>=0){glove.reset();raised=-3}
   if(!returning||t<next||d>8.48||!n.visible||n.mode!=='bike'||n.outing||
      n.chatUntil>t||abs(n.y-p.y)>2.7||engaged(g))return
   if(w.boom(p.x,p.y+1,p.z,n.x,n.y+1,n.z,.07)<d-.14)return
   returning=false;next=t+74
   n.stopFor=max(n.stopFor,1.76)
   raised=t
   const side=(p.x-n.x)*cos(n.yaw)+(p.z-n.z)*sin(n.yaw)
   glove.wave(t+.14,side<0?-1:1)
   if(t-n.lastRing>6){
     n.lastRing=t;n.ring=1
     g.sound('bell',n.x,n.z,.59)
   }
 }
 function arrive(t){
   // A friend's own colours are already a keepsake. If the player has
   // embroidered a scarf by now, let Mika learn that exact stitch.
   const original=p.stitch&&/^[0-6]{49}$/.test(p.stitch)
   record=life.wayDown={day:g.day,patch:original?p.stitch:badge}
   if(!book.known(n))book.sign(n,original?'I followed your scarf all the way down.':'My first map was the back of your jacket.',true)
   book.note(n,'field','Showed Mika the way to campus.')
   g.save?.()
   n.intro='You made that hill look easy.'
   n.hint='arrival'
   phase='thanks';answered=t
   glove.wave(t+.18,(p.x-n.x)*cos(n.yaw)+(p.z-n.z)*sin(n.yaw)<0?-1:1)
   if(t-n.lastRing>.96){
     n.ring=1;n.lastRing=t
     g.sound('bell',n.x,n.z,.78)
   }
 }
 function ordinary(dt,d){
   n.canBorrow=!n.lent&&n.mode==='bike'&&n.speed<1.46
   back+=dt
   n.mount=1
   if(n.chatUntil>g.time){walk.pause(n,dt);return}
   if(walk.march(n,lawn,dt,{bike:!n.lent,pace:n.lent?1.38:5.47,reach:.27})||
     back>29&&!n.visible&&d>53&&gap(p,lawn)>54)join()
 }
 function consider(t,dt,near){
   // The first note can be ours or theirs. A passing rider needn't hear
   // anything. Wait for a glance and a pause, then ask once at most.
   const a=g.view.yaw
   const glance=(n.x-p.x)*sin(a)-(n.z-p.z)*cos(a)>-.23
   if(near&&glance&&n.visible&&p.speed<1.96&&n.chatUntil<t)attention+=dt
   else {attention=0;question=-1}
   if(!prompted&&attention>1.61){
     question=t;prompted=true
   }
   if(question<0)return 0
   const q=t-question
   if(q>.337&&!asked){
     n.ring=1;n.saluteAt=t
     asked=true
     g.sound('bell',n.x,n.z,.49)
   }
   const f=clamp(min(q/.32,(1.44-q)/.55),0,1)
   return f*f*(3-2*f)
 }
 return function update(dt){
   if(!edge||!dt)return
   if(!n){
     if(!pr?.stamps?.goldenBell)return
     start()
   }
   const t=g.time,d=gap(n,p)
   if(phase==='home'){familiar(t,dt,d);return}
   if(n.lent){
     // With a borrowed bicycle the real owner stays to take it back.
     glove.reset();atlas.hold(0);n.outing=null;phase='lent'
     return
   }
   if(phase==='lent'){
     if(record){n.outing='overlook';phase='rounds';return}
     wait()
   }
   if(phase==='rounds'){ordinary(dt,d);return}
   const free=!engaged(g)
   const tap=g.bellTap?.time
   const ring=tap!=null&&tap>lastTap&&t-tap<.18
   if(ring)lastTap=tap
   n.ring=max(0,n.ring-dt*2.8)
   if(phase==='read'){
     if(d>78&&gap(p,perch)>83&&!n.visible&&gap(n,perch)>6){
       Object.assign(n,perch)
       pair.reset()
     }
     if(d>29||g.menu){
       prompted=asked=false;attention=0;question=-1
       if(d>57)atlas.dispose()
       else atlas.hold(0)
       return
     }
     const facing=(n.x-p.x)*sin(p.yaw)-(n.z-p.z)*cos(p.yaw)
     const near=free&&d<9.2&&abs(n.y-p.y)<3.4&&(facing>0||d<4.7)&&
       w.boom(p.x,p.y+1,p.z,n.x,n.y+1,n.z,.06)>d-.15
     if(near&&ring){
       phase='pair'
       n.chatUntil=-1;n.action=null;n.saluteAt=t
       depart=t;along=parked=0
       g.sound('page',n.x,n.z,.44)
     }else{
       open=min(1,open+dt*1.8)
       const ask=consider(t,dt,near)
       glove.pose(t,dt,p,near&&(ask>0||n.chatUntil>t||t%5.3>4.26))
       atlas.hold(open,ask)
       return
     }
   }
   open=max(0,open-dt*3.85)
   if(phase==='pair'){
     if(!free||d>37||p.y<.06||w.indoor(p.x,p.z)||pair.shore)phase='stop'
     else if(t-depart>.62&&d<16&&p.speed>1.37){
       const before=along
       along+=min(p.speed,n.speed)*dt
       if(before<34&&along>=34){blink=t+.94;n.saluteAt=t}
       if(along>29&&d>1.14&&d<8.1&&p.grounded&&n.grounded&&abs(p.x)<32&&p.z> -25&&p.z<38)arrive(t)
     }
   }
   if(phase==='thanks'&&(!free||t-answered>1.92)){
     if(!n.grounded){pair.coast(dt);return}
     n.pump=n.salute=n.touchdown=n.takeoff=n.slip=n.suspension=n.braking=0
     glove.reset();atlas.dispose();phase='rounds';back=0;walk.reset(n)
     return
   }
   if(phase==='stop'){
     pair.coast(dt)
     if(n.grounded&&n.speed<.08){
       n.mount=max(0,n.mount-1.48*dt)
       if(!n.mount)wait()
     }
   }else{
     parked=(phase==='pair'&&p.speed<.4&&d<6.8||n.chatUntil>t)?parked+dt:0
     if(open<.47)n.mount=clamp(n.mount+dt*(parked>1.2&&n.speed<.11?-1.35:1.72),0,1)
     if(n.mount>0&&t-depart<.51){
       n.yaw+=clamp(wrap(p.yaw-n.yaw),-1.98*dt,1.98*dt)
     }
     if(n.mount>.63){
       if(n.chatUntil>t)pair.coast(dt)
       else pair.ride(dt)
     }
     if(ring){blink=t+.94;n.saluteAt=t}
   }
   n.canBorrow=n.speed<1.48&&n.grounded
   glove.pose(t,dt,p,d<9&&(t<blink||t-depart<1.38||parked>.6))
   atlas.hold(open)
 }
}
