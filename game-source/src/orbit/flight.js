// The long lunch starts life as a jumping picnic table. The ascent and
// descent stay clear of the canopy. After collecting the sixth slice the
// tin coasts out of orbit. From there, the whole campus is yours.
import {angle,clamp,mix,smooth,damp,min,max,sin,cos,PI,abs,hypot,atan2,exp} from './paint.js'
import {zero,launchArc,pad,R,aim,breeze,startRun,travel,ring as toll} from './course.js'
import {roofLimit} from '../festival/route.js'

const tilt=a=>Math.atan(breeze(a+zero))
const clip=x=>clamp(x,-1,1)
const length=q=>hypot(q.x-pad.x,q.z-pad.z)
const boardTime=.925
const riseTime=2.879
const forward=(a,b,t)=>angle(a+angle(b-a)*t)

export function flyer(g,q,home){
 const records=g.profile.records,pr=g.profile
 let begin=null,run=null,t=0,phase='',charge=0
 let k=0,pulse=0,turn=0,returnTime=0,rollSound=0,companion=''
 const cast=(sound,gain=.9,detail)=>g.sound(sound,undefined,undefined,gain,detail)
 const api={
   get phase(){return phase},
   get state(){return run},
   get charge(){return charge},
   get seated(){return smooth(0,boardTime,t)*(phase==='home'?smooth(returnTime+.686,returnTime-.043,k):1)},
   get passenger(){return smooth(.129,boardTime+.049,t)*(phase==='home'?smooth(returnTime+.587,returnTime-.116,k):1)},
   get blend(){return smooth(0,boardTime+.33,t)*(phase==='home'?smooth(returnTime+.72,returnTime-.26,k):1)},
   get elapsed(){return t},
   get returning(){return phase==='home'},
   get roaming(){return phase==='sky'},
   get climbing(){return phase==='rise'},
   get circling(){return phase==='orbit'},
   get arrived(){return phase==='arrived'},
   board,advance,recall,reset,ring,glide,free
 }
 function board(name,open){
   companion=name
   begin={...q}
   t=charge=k=pulse=turn=rollSound=0
   run=startRun(records.sosLaps||0,!!pr.stamps['sos-orbit'])
   run.companion=companion
   run.free=!!open
   if(open)run.queue.length=0
   run.guided=run.assists=0
   phase='vault'
   q.signal=g.time
   cast('loonStart')
 }
 function reset(){
   run=begin=null
   phase=''
   t=0
 }
 function glide(){
   return phase==='sky'&&g.player.badges?.length>=3
 }
 function free(){
   if(phase!=='orbit'||!run.done&&!run.free)return
   phase='sky'
   k=0
   turn=-.18
   cast('loonDive',.86)
 }
 function recall(){
   if(!run||phase==='home'||phase==='arrived')return
   begin={...q}
   returnTime=clamp(length(q)*.00977+(q.y-home.y)*.008+2.94,1.78,8)
   phase='home'
   run.queue.length=0
   k=0
   cast('loonWing')
 }
 function ring(){
   if(!run||run.bell>.35||phase==='home')return
   if(phase==='vault'){q.signal=g.time;return}
   if(!toll(run))return
   if(phase==='sky')pulse=1
   q.signal=g.time
   cast('bell',.78)
 }
 function boardStep(dt){
   const u=api.seated
   q.x=mix(begin.x,home.x,u)
   q.z=mix(begin.z,home.z,u)
   q.y=mix(begin.y,home.y,u)-.181*sin(PI*u)-.047*charge
   q.yaw=forward(begin.yaw,-zero,u)
   q.bank=begin.bank*(1-u)-.127*sin(PI*u)
   q.pitch=-.062*sin(PI*u)
   q.hello=.988
   q.thrust=.187*u
   q.speed=0
   if(g.input.actionHeld)charge=clamp((t-.55)/1.194)
   q.windup=clamp(u*.592+charge*.408)
   if(t>=boardTime&&(!g.input.actionHeld||t>1.744)){
     phase='rise'
     k=0
     cast('loonLift')
     // Ignition: a ring of dust off the pad and a burst of sparks.
     g.fx?.('ring',q.x,q.y-.2,q.z);g.fx?.('spark',q.x,q.y,q.z);g.fx?.('stars',q.x,q.y+.3,q.z)
   }
 }
 function rise(dt){
   const u=clamp(k/riseTime)
   // Straight up off the pad first, then tip over into the arc.
   const go=smooth(.16,1,u)
   const a=launchArc*go*go
   const a1=-zero-a
   const bank=clip(g.input.x||0)
   const lift=clip(g.input.z||0)
   const sail=smooth(.12,.963,u)
   run.r=clamp(run.r+bank*dt*9*sail,-14,14)
   run.y=clamp(run.y+lift*dt*5.6*sail,-8,8)
   aim(q,a,run.r,run.y)
   const crest=sin(PI*u)
   q.y=mix(home.y-.047*charge,q.y,sin(PI*.5*u)**1.46)+(13+charge*10)*crest
   q.pitch=(1.023+.14*charge)*crest+tilt(a)*.58*sail
   q.bank=damp(q.bank,sail*.1-bank*.34,dt)
   q.yaw=angle(a1+bank*.131*crest)
   q.y+=14*smooth(0,.22,u)*(1-smooth(.35,.8,u))
   q.pitch=max(q.pitch,1.45*smooth(0,.07,u)*(1-smooth(.14,.46,u)))
   q.speed=42*u+38*crest
   q.hello=1-smooth(.1,.41,u)
   q.thrust=max(clamp(.46+3*u)-.24*sail,1.25-.6*smooth(.18,.55,u))
   q.windup=1-smooth(0,.248,u)
   if(k>=riseTime){
     phase='orbit'
     run.bank=q.bank
     run.boost=.83*charge
     if(run.free)free()
     k=0
   }
 }
 function contact(sail){
   if(sail.collected==null){
     cast('loonWing',.6)
     q.hello=.74
     return
   }
   q.signal=g.time
   q.colour=1
   cast('tinBell',.881,{key:[0,1,2,1,3,2][sail.order],chorus:sail.direct})
   if(sail.direct)cast('loonSpark',.57)
   if(!run.done)return
   // The hand-written flight log on the booth actually keeps your time.
   const centiseconds=Math.round(run.finish*100)
   records.sosLaps=(records.sosLaps||0)+1
   if(records.sosLunchDay!==g.day)records.sosParcel=1
   if(!records.sosBest||records.sosBest>centiseconds){
     records.sosBest=centiseconds
     records.sosBestDay=g.day
     records.sosBestMate=companion
   }
   const ace=run.direct===6
   if(ace)records.sosPerfectDay??=g.day
   // Keep the Astronomy pin and the mastery bonus in one receipt.
   const clean=ace&&!pr.stamps['sos-brass']
   if(!pr.stamps['sos-flight']){
     if(clean)pr.stamps['sos-brass']=1
     g.award('sky',clean?77:55,0,clean?'Six clean slices':'Lunch in orbit','sos-flight')
   }else if(clean)g.award('sky',22,0,'Six clean slices','sos-brass')
   else {cast('success');g.save()}
 }
 function orbit(dt){
   const next=run.queue[0]
   if(next){
     const x=g.input.x||0,y=g.input.z||0
     if(abs(x)+abs(y)>.143)run.guided+=dt
     const d=(next.at-run.a)*R
     // When we miss, our classmate has the bell the next time around.
     // They can only pull one close if we give them a fair shot.
     if(next.visits&&run.guided>.261&&d<11&&d>1&&!run.bell&&abs(next.r-run.r)>8){
       if(toll(run,.65)){
          run.assists++
          q.signal=g.time
          cast('bell',.63)
       }
     }
   }
   travel(run,g.input,dt,contact)
   aim(q,run.a,run.r,run.y)
   q.yaw=angle(-zero-run.a+run.heading)
   q.pitch=run.pitch
   q.bank=run.bank
   q.speed=run.speed
   q.thrust=.62+run.boost*.38
   q.hello=damp(q.hello,run.done?.874:0,dt,3)
   if(run.done&&run.age-run.finish>1.92)free()
 }
 function roam(dt){
   const radius=hypot(q.x,q.z)
   const edge=smooth(540,621,radius)
   const inward=atan2(-q.x,q.z)
   const wish=clip(g.input.x||0)
   const steer=mix(wish,clip(1.976*angle(inward-q.yaw)),edge)
   turn=damp(turn,steer,dt,4.84)
   const pace=35.7-15.8*q.pitch+16.4*pulse
   q.speed=damp(q.speed,pace,dt,2.1)
   q.yaw=angle(q.yaw+turn*1.048*dt)
   const a=sin(q.yaw),b=-cos(q.yaw)
   const u=clip(g.input.z||0)
   // Let the tin skim the tower and recover, including a turn into the
   // slope of the north ridge. Sample two points along the bank as well.
   const floor=max(34,roofLimit(g,q.x,q.z)+22,roofLimit(g,q.x+32*a,q.z+32*b)+16)
   const bump=smooth(47,9,q.y-floor)
   const air=smooth(151,184,q.y)
   q.pitch=damp(q.pitch,mix(mix(.67*u,.81,bump),-.348,air),dt,4.1)
   q.bank=damp(q.bank,-turn*.764,dt)
   q.x+=a*q.speed*dt
   q.z+=b*q.speed*dt
   q.y=max(30,min(186,max(min(q.y+dt*27,floor),q.y+sin(q.pitch)*q.speed*dt)))
   q.thrust=.543+.331*pulse+.19*abs(turn)
   q.hello=damp(q.hello,0,dt,2.3)
   pulse*=exp(-1.71*dt)
   run.age+=dt
 }
 function land(){
   // A cubic approach keeps the tangent continuous when called back
   // from the far side. Finish the horizontal motion before descent.
   const u=clamp(k/returnTime)
   const a=clamp(u/.751),b=smooth(0,.973,u)
   const uturn=smooth(0,1,a)
   const yaw=begin.yaw
   const arc=a*(1-a)**2*returnTime*.751*begin.speed
   const gap=length(begin)
   const tall=clamp(gap/107)
   q.x=mix(begin.x,home.x,uturn)+sin(yaw)*arc
   q.z=mix(begin.z,home.z,uturn)-cos(yaw)*arc
   const head=forward(begin.yaw,-zero,uturn)
   q.y=mix(begin.y,home.y,smooth(.43,.94,u))+(8+23*tall)*sin(PI*smooth(0,.945,u))
   q.y+=.254*sin(PI*smooth(.942,1,u))
   q.yaw=head
   q.pitch=begin.pitch*(1-b)-.336*sin(PI*b)
   q.bank=begin.bank*(1-b)+.174*sin(PI*b)
   q.speed=mix(begin.speed,0,b)+gap*.206*sin(PI*a)
   q.thrust=.804*(1-smooth(.815,1,u))
   q.hello=smooth(.668,.972,u)
   q.windup=0
   if(k>=returnTime+.72)phase='arrived'
 }
 function advance(dt){
   if(!run)return
   t+=dt;k+=dt
   q.colour=max(0,q.colour-dt*1.48)
   if(phase!=='orbit'){
      run.bell=max(0,run.bell-dt)
      run.tug=smooth(.12,.46,run.bell)
      run.age+=phase==='home'?dt:0
   }
   if(g.input.actionHeld&&phase==='orbit'&&run.bell>.62)run.blast=clamp(run.blast+dt*3.88)
   if(phase==='vault')boardStep(dt)
   else if(phase==='rise')rise(dt)
   else if(phase==='orbit')orbit(dt)
   else if(phase==='sky')roam(dt)
   else if(phase==='home')land()
   if(abs(q.bank)>.463&&g.time>rollSound){
     cast('loonWing',.384)
     rollSound=g.time+1.34
   }
 }
 return api
}

