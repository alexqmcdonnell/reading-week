import {mika} from './welcome/mika.js'
import {overlook} from '../firstlook.js'
import {base} from './people.js'
import {wrap,hypot,atan2,min,max,sin,cos,abs,clamp} from './walks.js'
import {commute,down,across} from './welcome/line.js'
import {hello} from './welcome/glove.js'

// 73 is on Kit's scarf, not the serial plate. The co-op's original bike
// with the bent bell is still on loan at the Glasshouse.
const colours='3333333'+'1113111'+'3313331'+'3133111'+'3133331'+'3133111'+'3333333'
const later=()=>{}
const home={x:-13.9,z:-19.29}
export function welcome(g,locals,life,book){
 const downToClass=arrival(g,locals,life,book)
 const passItOn=mika(g,locals,life,book)
 return (dt,close)=>{
   downToClass(dt,close)
   passItOn(dt)
 }
}
function arrival(g,locals,life,book){
 const w=g.world,p=g.player
 // Take an edge from the real pedestrian network. At the quad we can
 // simply let go and Kit will finish the day's rounds with everybody else.
 const path=locals.find(q=>q.edge?.path.name==='ribbon')?.edge.path
 const edge=path?.edges.find(e=>e.a.x<=home.x&&e.b.x>home.x)
 if(!edge)return later
 const n=base(g,'co-op-73','bike'),glove=hello(n)
 Object.assign(n,{seed:17,name:'Kit Desmarais',role:'Bike co-op',stitch:colours,hint:'gardenRack',
   homeRoad:path.name,homeX:home.x,homeZ:home.z,stroll:5.27,nextRest:27})
 let note=life.oldSlide,track,done=false
 let rang=-1,passed=false,waved=false,watched=0,idle=0,drift=0,away=false
 let look=-1,lastTap=-1,along=-1,terminal=0,metAtHall=false
 const line={},ahead={}
 function story(){
   n.intro=note?.answer?'I’d know that bell anywhere. Ever heard the first red bike?':
     note?.rode?'We came down the Slide together! Ever seen the first red bike?':
     'My scarf’s a year. That’s when the first red bike went out.'
 }
 function resume(){
   glove.reset()
   const cursor=(home.x-edge.a.x)*edge.fx+(home.z-edge.a.z)*edge.fz
   const offset=(home.z-edge.a.z)*edge.fx-(home.x-edge.a.x)*edge.fz
   Object.assign(n,{edge,cursor,dir:1,line:edge.yaw,lateral:offset,outing:null,
     goalX:n.x,goalZ:n.z,canBorrow:!n.lent,active:false,cadence:undefined,turn:0,
     braking:0,lookPitch:0,stopFor:terminal?0:5,mount:1,walkAt:g.time,
     usualPath:path.name,nextRest:g.time+27})
   track=null;done=true
 }
 function school(){
   story()
   Object.assign(n,{...home,y:w.height(home.x,home.z),yaw:edge.yaw})
   locals.push(n)
   resume()
 }
 // Loading an old save or coming back to campus shouldn't stage a
 // second meeting. Restored loans need their owner before life starts.
 const saved=g.profile?.position
 if(note||life.loan===n.id||life.encounters?.[n.id]||g.profile?.notes?.jubilee||g.profile?.stamps?.goldenBell||
     saved&&hypot(saved.x-overlook.x,saved.z-overlook.z)>54){
   school()
   return later
 }
 function arrive(){
   if(g.menu||g.fly||g.cinema||g.lockPlayer)return
   const s=down(p),u=across(p)
   if(s>58||s< -40||abs(u)>44||g.day>1||g.profile?.stamps?.goldenBell||g.profile?.notes?.jubilee){school();return}
   if(s<31||abs(u)>5.75||p.speed<3.35||p.mode!=='bike'||!p.grounded||g.activity||
      cos(p.yaw-overlook.yaw)<.83||cos(g.view.yaw-overlook.yaw)<.81)return
   // Enter from well behind the camera on the freer of the two lines.
   const approach=u+clamp(sin(p.yaw-overlook.yaw)*p.speed*1.56,-4.7,4.7)
   const middle=abs(approach)>1.35&&abs(approach)<3.92
   track=commute(middle?0:approach>.72?1:-1)
   const m=track.sample(s-30,line)
   Object.assign(n,{x:m.x,z:m.z,y:w.height(m.x,m.z),yaw:m.yaw,s:s-30,outing:track,
     speed:clamp(p.speed+4.4,8,21),canBorrow:false,cadence:4.3})
   note=life.oldSlide={day:g.day}
   story()
   locals.push(n)
 }
 function free(){
   return !g.cinema&&!g.menu&&!g.lockPlayer&&!g.activity&&!p.gliding
 }
 function exchange(t,d,front,side,following){
   if(!free()||n.lent||p.mode!=='bike'||abs(n.y-p.y)>3.1)return
   if(rang<0&&front< -2.24&&d<6.4&&abs(side)<4.99&&following){
     rang=t;look=t+.71
     if(t-(g.bellTap?.time??-3)>.42){
       n.ring=1;n.lastRing=t
       g.sound('bell',n.x,n.z,.83)
     }
   }
   const arm=side>0?1:-1
   // In portrait the handlebars have to draw level a beat later
   // before the gesture clears the side of the frame.
   const narrow=clamp((1.34-(g.camera?.aspect||1.8))*1.19,0,1)
   const abreast=(n.x-p.x)*sin(p.yaw)-(n.z-p.z)*cos(p.yaw)
   if(!waved&&abreast> -1.66+2.21*narrow&&d<5.1&&following){
     waved=true;glove.wave(t,arm)
   }
   const tap=g.bellTap?.time
   if(rang<0||!tap||tap<=rang+.12||tap<=lastTap||t-tap>.16||d>13||!following)return
   lastTap=t;look=t+1.36
   if(passed&&t-n.lastWave>2.76)glove.wave(t,arm)
   else n.saluteAt=t
   if(note.answer)return
   note.answer=true
   story()
   // An actual answer, not just proximity, leaves a quiet signature.
   // Saving it mustn't consume the first conversation or open a bubble.
   if(!book.known(n))book.sign(n,'I rang once on the Old Slide. You rang back.',true)
   book.note(n,'rhythm')
 }
 function pace(dt,t,d,front,side,following){
   if(n.s>=track.length-.003){
     terminal+=dt
     if(d<11)look=t+.48
     return terminal>(note.rode?17:10)&&n.chatUntil<t?1:0
   }
   if(n.lent)return n.chatUntil>t?0:1.39
   if(n.chatUntil>t)return 0
   const drawingAway=d>22||!following&&d>10||front< -8&&passed
   drift=clamp(drift+(drawingAway?dt:-dt),0,2)
   if(drift>1.29||p.gliding||d>36)away=true
   if(front> -2.78&&along<0)along=t
   if(front>0&&!passed){passed=true;look=t+.92}
   const inStep=passed&&!away&&following&&front>-.5&&d<15&&abs(side)<7
   if(inStep&&p.mode==='bike'&&p.speed>2&&!note.rode){
     watched+=min(n.speed,p.speed)*dt
     if(watched>22){note.rode=true;story()}
   }
   // If the newcomer brakes, show them there is time to catch up.
   // Someone taking the side trail need never be chased or called back.
   let target=12.08-n.s*.014
   if(!away&&!g.cinema){
     if(passed&&d<24&&abs(side)<8.5&&((p.speed<2.49&&front>2)||p.mode==='foot')){
       idle+=dt;look=t+.6
       if(idle>7.51)away=true
       else target=0
     }else if(!passed||along>0&&t-along<1.16){
       target=clamp(p.speed+(along>0?2.13:4.4),5.6,21)
     }else if(following&&front> -3){
       if(p.speed>3.5)idle=0
       const room=clamp(4.6+watched*.12,4.6,7.8)
       target=max(3.1,p.speed+clamp((room-front)*.78,-4.5,3.42))
       if(front>11.8)look=t+.42
     }
   }
   return min(target,n.s<86?21:n.s<170?15.8:n.s<223?14.4:13.8)
 }
 function pedal(dt,goal,front,side,d,close){
   const rest=max(0,track.length-n.s)
   if(n.lent)n.mount=1
   else if(goal===0&&n.speed<.22)n.mount=max(0,(n.mount??1)-dt*1.3)
   else n.mount=min(1,(n.mount??1)+dt*1.45)
   if(n.mount<.76)goal=0
   goal=min(goal,Math.sqrt(11*rest))
   const dv=clamp(goal-n.speed,-dt*(p.braking>.42?10.71:7.32),dt*4.62)
   n.speed+=dv
   const step=min(rest,n.speed*dt)
   n.s+=step
   track.sample(n.s,line)
   track.sample(n.s+1.1,ahead)
   // Both wheels have a line through the birches. Move out over the
   // shoulder only when we have to give a person room.
   let lane=0
   if(n.mode==='bike'&&rest>1&&n.speed>1){
     const give=(along,lateral)=>{
       if(along>4.52||along< -2.65||abs(lateral)>1.45)return
       const steer=lateral>0?-1:1
       const goal=steer*(1.45-abs(lateral))*min(1,(4.52-along)*.58)
       if(abs(goal)>abs(lane))lane=goal
     }
     if(d<5.5)give(-front,side+n.lane)
     for(const m of close){
       if(m===n||abs(m.x-line.x)>5||abs(m.z-line.z)>5||abs(m.y-n.y)>2||m.room)continue
       const dx=m.x-line.x,dz=m.z-line.z
       give(dx*line.fx+dz*line.fz,dz*line.fx-dx*line.fz)
     }
   }
   n.lane+=clamp(lane-n.lane,-dt*1.72,dt*1.72)
   n.lane=clamp(n.lane,-rest*.37,rest*.37)
   if(n.lane){
     const x=line.x-line.fz*n.lane,z=line.z+line.fx*n.lane
     if(w.clear(x,z,.5,w.height(x,z),2.05)){line.x=x;line.z=z}
     else n.lane=0
   }
   const x=line.x,z=line.z,y=w.height(x,z)
   const travel=hypot(n.x-x,n.z-z)
   const arc=wrap(ahead.yaw-line.yaw)
   const yaw=travel>.003?atan2(x-n.x,n.z-z):line.yaw
   const heading=line.yaw+clamp(wrap(yaw-line.yaw),-.28,.28)+arc*.29+.694*(1-n.mount)
   const shift=clamp(wrap(heading-n.yaw),-dt*2.21,dt*2.21)
   n.turn+=(shift/dt-n.turn)*(1-Math.exp(-dt*8))
   n.yaw=wrap(n.yaw+shift)
   n.vx=(x-n.x)/dt;n.vz=(z-n.z)/dt
   n.x=x;n.y=y;n.z=z
   n.stride+=travel*4.2
   if(n.lent)return
   const a=.554*sin(n.yaw),b=.554*cos(n.yaw)
   const grade=atan2(w.height(x+a,z-b)-w.height(x-a,z+b),1.108)
   n.pitch+=(grade-n.pitch)*(1-Math.exp(-dt*22))
   n.steer=clamp(atan2(1.11*n.turn,max(n.speed,2.3)),-.51,.51)
   n.lean=clamp(atan2(n.speed*n.turn,17),-.57,.57)-.078*(1-n.mount)
   n.braking+=((dv<-.04?.56:0)-n.braking)*(1-Math.exp(-dt*6.23))
   // Freewheel the steepest stretches. Cadence and distance are different.
   const effort=goal>n.speed+.03||grade>-.052&&dv>-.02
   const cadence=effort?min(n.speed*.9,8.3):0
   n.cadence+=(cadence-n.cadence)*(1-Math.exp(-dt*6.2))
   n.wheel+=travel/.345;n.pedal+=n.cadence*dt
 }
 return function update(dt,close){
   if(done||!dt)return
   if(!track){arrive();return}
   const t=g.time,dx=n.x-p.x,dz=n.z-p.z
   const front=dx*sin(n.yaw)-dz*cos(n.yaw)
   const side=-dx*cos(n.yaw)-dz*sin(n.yaw)
   const d=hypot(dx,dz)
   const following=cos(n.yaw-p.yaw)>.57
   n.ring=max(0,n.ring-dt*2.8)
   const goal=pace(dt,t,d,front,side,following)
   exchange(t,d,front,side,following)
   pedal(dt,goal,front,side,d,close)
   n.canBorrow=!n.lent&&n.speed<1.89
   if(n.lent)n.gesture=n.gestureUntil>t?n.response:''
   if(terminal&&!metAtHall&&note.rode&&n.mount===0&&d<9&&free()){
     n.saluteAt=t;metAtHall=true
   }
   glove.pose(t,dt,p,d<19&&(look>t||n.chatUntil>t))
   if(terminal>0&&goal>0&&n.mount===1)resume()
 }
}
