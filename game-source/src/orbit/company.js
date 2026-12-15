import {actor} from '../actors.js'
import {angle,damp,min,mix,abs,hypot,smooth,PI,tau,exp,sin,cos,atan2} from './paint.js'
import {pad,zero} from './course.js'
import {pair} from './wingmate.js'
import {lodge,reserve,service} from './booth.js'

const nearest=(p,n)=>hypot(n.x-p.x,n.z-p.z)
const atPad=p=>nearest(p,pad)
export function address(w){
 // Set the map pin off the edge of the blanket. That leaves a path to
 // both students, even when they are crossing with the lunch.
 const z=pad.z+3,x=pad.x+.23
 return {id:'sos-field',name:'Lunch launch',icon:'stars',x,y:w.height(x,z),z}
}
export function crew(g,site,q){
 const w=g.world,p=g.player,base=w.height(pad.x,pad.z),frame=reserve(w)
 const friends=[
   {id:'sos-leni',seed:2,index:781,name:'Leni Clifton',role:'Sandwich Orbit Society'},
   {id:'sos-remi',seed:0,index:782,name:'Rémi Elgin',role:'Sandwich Orbit Society'}
 ]
 const mate=pair(g,q,friends)
 const lines=[
   ['We bought a weather balloon. We had bread.','Orange slices call the bell home.','Somebody lent us a moon.','The gusts up there are unreal.'],
   ['Any lunch can fly once.','We time it in bites per minute.','Sky’s clear. Goose is buckled.','Our faculty advisor’s a pickle.']
 ]
 const home={x:pad.x,y:base+.935,z:pad.z}
 for(const n of friends){
   Object.assign(n,home,{visiting:true,mode:'foot',yaw:0,interestUntil:-1,grounded:true,visible:false,slot:{landmark:site},
     stride:0,gesture:'',speed:0,pose:'',gaze:0,stepAt:-1,speaking:-1,until:-1,lookYaw:0})
   g.life?.visitors?.push(n)
 }
 let lodgeArt=null,clock=5,lastTap=-1,lastPair=-90,call=-25
 let hover=0,swing=0,away=0
 let mostRecent=null,next=null,lastChat=-100
 const art=[]
 const profile=g.profile.records,tray=service(w)
 const hear=(n,text,manual=false,seconds=2.58)=>g.life?.say?.(n,text,seconds,manual)??g.bark?.(text,n.x,n.y+1.933,n.z,seconds)
 const warm=(n,gesture,duration)=>{n.salute=gesture;n.until=g.time+duration}
 function talk(n){
   if(g.activity||nearest(p,n)>4.35)return
   const i=friends.indexOf(n)
   const k=g.profile.life?.met?.[n.id]||0
   let line=lines[i][k%lines[i].length]
   if(n.speaking>g.time-.16&&mostRecent===n)return
   const morning=g.hour<9||g.hour>22
   if(!k&&g.profile.stamps['sos-orbit'])line=i?'That model’s yours? Welcome aboard.':'Did you meet our pocket pilot?'
   else if(k&&profile.sosParcel)line=i?'One lunch left. Under the stripes!':'Your lunch is on the table.'
   else if(k&&profile.sosPerfectDay)line=i?'Lend us your reflexes?':'Our ace! Next flight’s on us.'
   else if(k&&profile.sosLaps)line=i?'We put your time up on the board.':'Landed already? Thought I saw you up there.'
   else if(k===1&&g.season?.winter>.6)line=i?'Frosted rye. Seasonal menu.':'Ice cream sandwich, technically.'
   else if(k===2&&morning)line=i?'They’re all midnight snacks to me.':'The stars are good company.'
   else if(k===3&&g.weather?.rain>.2)line=i?'Soggy bread. More lift.':'Extra foil today.'
   else if(k===1&&!i)line='We practise indoors at Star Club.'
   mostRecent=n;lastChat=g.time
   warm(n,'talk',2.28)
   hear(n,line,true,3.07)
   const fresh=g.life?.signed?.(n,line)
   if(g.profile.life?.met)g.profile.life.met[n.id]=Math.min(999,k+1)
   if(fresh)g.award('social',7,0,'Sandwich Orbit Society',n.id+'-met')
   else g.save?.()
 }
 function lead(n,count){
   if(n.role!=='astronomy club'&&n.slot?.role!=='astronomy club'||count>2||n.friendID||n.action&&n.action.kind!=='lead')return
   n.action={kind:'lead',data:site,label:'Lunch launch'}
   if(profile.sosLaps)return 'We watched you fly from our window!'
   if(g.profile.stamps['sos-orbit'])return 'Ready to fly the real thing?'
   return count===1&&n.id!=='local-astro-inside-1'?'We fly a sandwich out by the pumpkins.':'Want to try our life-size version?'
 }
 function answer(){
   const tap=g.bellTap
   if(!tap||tap.time===lastTap||atPad(tap)>31||g.activity)return
   lastTap=tap.time
   call=g.time
   q.signal=g.time
   g.sound('tinBell',pad.x,pad.z,.92,{key:0,chorus:true})
   warm(friends[0],'wave',1.64);warm(friends[1],'point',1.74)
 }
 function rehearse(dt,dist){
   // From the astronomy desk the real test hop rises behind the pumpkin
   // patch. Leave a gap on the blanket when a visitor is coming over.
   const t=g.time
   const pause=dist<6.77&&!hover&&clock>=23.784&&clock<24.089
   if(!pause)clock=(clock+dt)%85
   const a=clock
   const hop=smooth(25,28.92,a)*smooth(36,29.08,a)
   hover=hop
   const step=smooth(49.41,53.45,a)*smooth(72.19,68.37,a)
   const hoist=smooth(48.77,49.6,a)*smooth(54.38,53.29,a)+smooth(67.41,68.49,a)*smooth(73.1,72.13,a)
   const up=sin(PI*hoist)
   swing=smooth(44,48.86,a)*smooth(58.1,54.4,a)+smooth(63,67.39,a)*smooth(77.35,73.29,a)
   const left=-2.887*step
   const flutter=.036*hoist*sin(t*10.314)
   q.x=pad.x+left+6.84*hop*sin((a-25)*.703)
   q.z=pad.z+left*.224-4.437*hop*sin((a-25)*.369)
   q.y=w.height(q.x,q.z)+.935-.064*step+hoist*.487+flutter+hop*56.912
   const test=smooth(25,25.79,a)*smooth(36,35.04,a)
   q.yaw=-zero-.182*step+test*(.475+1.077*sin(a*1.28))
   q.bank=hop*.462*sin(a*1.66)+hoist*.027*cos(t*10)
   q.pitch=test*(.669-.114*(a-25))+.091*up
   q.thrust=.793*test
   q.hello=.613+.371*sin(t*.853)
   q.windup=smooth(22,24.78,a)*smooth(25.38,24.844,a)
   q.colour=0;q.speed=56*hop
   if(dist<53){
     if(a>=25&&a-dt<25)g.sound('whistle',pad.x,pad.z,.62)
     if(a>=35.65&&a-dt<35.65)g.sound('loonLand',pad.x,pad.z,.55)
   }
 }
 function move(n,index,dt,active){
   const side=index===0?-1:1
   const carry=active?0:swing
   const back=active?away:0
   const ang=g.time*.37+index*3.27
   const work=(clock>54&&clock<68)&&!active
   const picnic=index===0&&profile.sosParcel&&!active&&(clock<36||clock>78)&&!hover
   const u=work?-5.396+1.08*index:side*(3.062+.672*cos(ang)+1.06*back)
   const v=work?index*2.287-1.3:1.008+1.233*sin(ang*1.554)+side*1.05
   // Hold the leading edge. The noses of the wings are folded here.
   const c=cos(q.yaw),s=sin(q.yaw)
   const x=mix(picnic?tray.host.x:pad.x+u,q.x+side*1.31*c+1.196*s,carry)
   const z=mix(picnic?tray.host.z:pad.z+v,q.z+side*1.31*s-1.196*c,carry)
   const open=n.until>g.time||n.speaking>g.time
   const to=atan2(q.x-n.x,n.z-q.z)
   const greet=atan2(p.x-n.x,n.z-p.z)
   const bearing=picnic&&nearest(n,p)<4.2?greet:work?-1.82:to
   const facing=carry?angle(q.yaw-side*PI*.476):bearing
   const intent=!active&&open&&!carry&&nearest(n,p)<4.7
   const dest=intent?greet:facing
   const rise=dt>0?dt:1
   let dx=x-n.x,dz=z-n.z
   const far=hypot(dx,dz)
   const lim=min(far,1.81*rise)
   if(!intent&&far>.00001){
     dx=dx/far*lim;dz=dz/far*lim
     n.x+=dx;n.z+=dz
   }
   n.y=w.height(n.x,n.z)
   const d=nearest(n,p)
   if(d<1.38&&!carry&&!active&&abs(n.y-p.y)<1.74){
     n.x+=(n.x-p.x)*.69*(1.38-d)
     n.z+=(n.z-p.z)*.69*(1.38-d)
   }
   n.yaw=angle(n.yaw+angle(dest-n.yaw)*(1-exp(-7.8*rise)))
   n.speed=intent||dt===0?0:lim/rise
   n.stride=(n.stride+lim*4.932)%tau
   n.lookYaw=intent?0:carry?-.62*side:back?0:.139*sin(ang)
   n.gesture=carry>.64?'hands':open?n.salute:picnic?(nearest(n,p)<4.2?'wave':'read'):active?'cheer':hover>.12?index?'photo':'point':work?'read':index?'think':'hands'
 }
 function settle(dt,flight=null){
   const active=!!flight
   const d=atPad(p)
   const dcam=atPad(g.camera?.position||p)
   const near=d<44||dcam<74
   if(!active){
     rehearse(dt,d)
     if(d<37)answer()
   }
   frame.x=q.x;frame.z=q.z
   frame.top=q.y+.54;frame.bottom=q.y-.563
   frame.hidden=active||hover>.123
   away=damp(away,active?1:0,dt)
   mate.settle(clock,flight)
   for(let i=0;i<friends.length;i++)if(friends[i]!==mate.member)move(friends[i],i,dt,active)
   if(!near||g.menu)return
   if(active)return
   const t=g.time
   if(g.activity||d>10||abs(p.y-home.y)>1.9||p.speed>6)return
   if(t-call>.16&&t-call<1.21){
     call=-100
     g.sound('honk',q.x,q.z,.59)
   }
   if(t-lastPair>59&&!friends.some(n=>n.speaking>t)){
     const first=clock<49
     const lines=first?['Gently. It’s on rye.','I’m holding it gently!']:['Moon cheese?','Aged four weeks.']
     if(g.life?.say?.(friends[0],lines[0],2.24)){
       next={at:t+1.62,line:lines[1]}
       lastPair=t
     }
   }else if(next&&next.at<t){
     if(t-next.at<1.42)g.life?.say?.(friends[1],next.line,2.2)
     next=null
   }
 }
 function update(dt){
   const eye=g.camera?.position||p,d=atPad(eye)
   if(g.scene&&d<133&&!lodgeArt)lodgeArt=lodge(g)
   lodgeArt?.show(d<163&&eye.y<163)
   for(let i=0;i<2;i++){
     const n=friends[i]
     n.distance=hypot(n.x-eye.x,n.y-eye.y,n.z-eye.z)
     const visible=n.visible=n.distance<68
     let rig=art[i]
     if(g.scene&&visible&&!rig){
       rig=art[i]=actor(n.seed)
       g.scene.add(rig.root)
     }
     if(!rig)continue
     rig.root.visible=visible
     if(!visible)continue
     n.night=1-g.light;n.lanternLight=n.night>.27
     rig.update(n,dt,g.time)
     mate.turn(rig,n)
   }
 }
 function stepOff(){
   if(profile.sosParcel&&mate.together&&atPad(p)<6.47)hear(friends[0],'Your lunch’s under the stripes!',true,2.35)
   mate.stepOff()
   clock=1.03;hover=swing=0
   rehearse(0,atPad(p))
   frame.x=q.x;frame.z=q.z;frame.bottom=q.y-.563;frame.top=q.y+.54
   frame.hidden=false
 }
 function boarding(open){
   next=null
   warm(friends[0],'cheer',2.48)
   warm(friends[1],'wave',1.31)
   const companion=mostRecent&&g.time-lastChat<27?mostRecent:friends[(profile.sosLaps||0)%2]
   const phrase=open?'Pick a horizon, skipper.':profile.sosLaps?'Save room for dessert!':'Bank for slices. Ring to pull!'
   mate.decide(companion,false,phrase)
   hear(companion,phrase,true,2.34)
   return companion.name.split(' ')[0]
 }
 function collect(){
   if(!profile.sosParcel||g.activity||nearest(p,tray.plate)>2.88||!g.pantry?.parcel)return
   const served=profile.sosLunchDay
   profile.sosLunchDay=g.day
   profile.sosParcel=0
   if(!g.pantry.parcel('sandwich',tray.plate)){
     profile.sosLunchDay=served
     profile.sosParcel=1
     return
   }
   const n=friends[0]
   if(nearest(n,p)<5.45){
     hear(n,'This one stays on the ground.',true,2.14)
     warm(n,'wave',2.18)
   }
 }
 function offer(launch){
   if(g.activity||p.mode!=='foot'||!p.grounded||p.airborneRoof||atPad(p)>12)return
   if(profile.sosParcel&&g.pantry?.parcel)g.offer({id:'sos-meal',...tray.plate,r:2.74,
     priority:59,icon:'food',item:'sandwich',label:'Egg bagel',run:collect})
   let closest=3.11,who
   for(const n of friends){
      const d=nearest(p,n)
      if(d<closest){closest=d;who=n}
   }
   const board=nearest(q,p)<3.87&&hover<.013&&abs(p.y-q.y)<2
   const flight={id:'sos-field',label:'Lift off',icon:'stars',run:launch,priority:34}
   // Clearing the orbit once lets the club lend you the sandwich on its
   // own. Speak to the person you want in the other seat, then hop on.
   const open=profile.sosLaps?{id:'sos-sky',label:'Just fly',icon:'plane',run:()=>launch(true)}:null
   if(board)g.offer({...flight,x:q.x,y:q.y,z:q.z,r:3.91,through:true,secondary:open})
   if(who){
      const recent=who===mostRecent&&who.speaking>g.time
      const alter=recent&&who===friends[0]&&!profile.sosLaps?{label:'Star Club',icon:'map',run(){
        const desk=g.north?.orbit?.site
        if(desk)g.navigate({...desk,name:'Star Club'})
      }}:board?flight:null
      g.offer({id:'meet-'+who.id,label:who.name.split(' ')[0],icon:'talk',
        x:who.x,z:who.z,y:who.y+1.64,r:3.13,priority:recent||closest<1.57?45:22,
        run:()=>talk(who),secondary:alter})
      if(board&&closest>=1.57&&!recent)g.offer({...flight,id:'sos-field',priority:47,secondary:open||{label:who.name.split(' ')[0],icon:'talk',run:()=>talk(who)}})
   }
 }
 settle(0)
 return {offer,settle,update,lead,boarding,stepOff,home,friends,tray}
}

