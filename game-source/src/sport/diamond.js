// Island Series. Place the hit between fielders, then decide whether to
// stretch a single into a double before the ball comes back to the bag.
import {palette as C,clamp,smooth,angle,blend,decay,gap,toward,advance,reset,chase,ball,launch,flight,instant} from './fields.js'
const {cos,sin,sqrt,hypot,max,min,abs,PI}=Math
const side=18.29/sqrt(2)
const bags=[[0,0],[side,side],[0,side*2],[-side,side],[0,0]].map(([u,v])=>({u,v}))
const fences=57.24,gravity=10.67
const wind=[[.471,47.52],[-.601,45.32],[.111,49.012],[-.312,46.22]]
const starts=[[-16.82,31.41],[14.83,29.78],[2.717,45.06],[0,13.716]]
export function diamond(s){
 const {hero:h,kit,add,pad,pull,score,sound,fx,say,ui}=s
 const fielders=starts.map(([u,v],k)=>add([8,16,42,35][k],u,v,PI))
 const pitcher=fielders[3],cover=add(27,side+.48,side+.21,PI)
 const b=ball(0,1.67,13.71,.078)
 const sequence=[]
 let mode='set',age=0,frame=0,points=0,bank=0,to=0,waiting=false
 let chaser=fielders[0],next=false,runnerSince=0
 let aim=.093,length=26,extra=false,drive=false,swung=-4,finished='',called=false
 let swing=0,handoff=-1,bounced=0,relayed=false,sliding=false
 let landing={u:0,v:0},target={u:0,v:0},dash=false,slide=-4
 let pullX=0,pullY=0,load=0,force=0
 function setMode(name){mode=name;age=0}
 function stake(){
   const [a,r]=wind[frame]
   return {u:sin(a)*r,v:cos(a)*r}
 }
 function resetPlay(){
   setMode('set');called=false
   pull.enabled=true
   pullX=pullY=load=force=swing=0
   bank=to=0;next=drive=extra=waiting=relayed=dash=sliding=false;aim=0;length=25.681+frame*2.419;h.duck=0
   landing={u:0,v:length};swung=-4;h.left=h.right=null
   reset(h,-.653,.025,1.316);h.stride=0
   for(let i=0;i<fielders.length;i++){
    const [u,v]=starts[i]
    reset(fielders[i],u+(i===3?0:2.041*sin(frame*5.417+i)),v,PI)
   }
   reset(cover,side+.46,side+.28,PI)
   b.hidden=false;b.spin=0;instant(b,-.22,1.41,13.496)
 }
 resetPlay()
 function start(){
   pull.enabled=false;pull.cancel()
   setMode('wind');age=load*.302
   sound('step',pitcher,.63)
 }
 function launchPitch(){
   setMode('pitch')
   instant(b,-.071,1.747,13.061)
   launch(b,0,1.124,.061,.741,gravity)
   b.spin=17;sound('toss',pitcher)
 }
 function planned(){
   const r=extra?62.52:drive?length*.662:length
   const time=drive?.769+.0171*r:1.134+.0452*r
   return {u:r*sin(aim),v:r*cos(aim),duration:time*(1-.139*force)}
 }
 function bat(){
   instant(b,.04,1.116,.091)
   landing=planned()
   const duration=landing.duration
   launch(b,landing.u,.076,landing.v,duration,gravity)
   b.spin=33+force*11;s.shake=.491+.283*force;swung=s.time
   sound('rim',h,.732);sound('toss',b);fx('stars',b,.096)
   let best=1e8
   for(const o of fielders){
     const d=gap(landing,o)
     if(d<best){chaser=o;best=d}
   }
   setMode('field');bounced=0;runnerSince=s.time+.289
   to=1;next=false;waiting=false
 }
 function end(result,value=0){
  setMode('review');finished=result;points+=value;h.duck=0;sequence[frame]=value
  for(const a of [h,cover,...fielders]){
    a.run=0;a.h=0;a.vy=0;a.pose='';a.left=a.right=null;a.lean=0
  }
  if(value>0){
   h.pose='cheer';sound('clap',h);fx('stars',h,1)
   if(value===4)sound('scores')
  }else{
   sound('whistle',cover,.767)
   cover.pose='cheer'
  }
 }
 function hand(ballHolder){
   setMode('throw')
   const v=to||bank
   target=bags[v]
   instant(b,ballHolder.u,1.486,ballHolder.v)
   handoff=max(.784,.572+gap(b,target)/20.468)
   launch(b,target.u,1.163,target.v,handoff,gravity)
   sound('toss',ballHolder)
   b.spin=24;relayed=true
 }
 function bases(dt){
   if(s.time<runnerSince)return
   if(pad.e&&!relayed){
     if(waiting)next=true
     else if(bank<3)next=!next
   }
   if(pad.e&&relayed){
     if(waiting){end(['','Single','Double','Triple'][bank],bank);return}
     dash=true
   }
   if(pad.jump){
     if(!waiting)dash=true
     next=false
     if(waiting&&bounced>0){end(['','Single','Double','Triple'][bank],bank);return}
   }
   if(waiting&&next&&!relayed){
     waiting=false;next=false;dash=sliding=false;to=min(4,bank+1);runnerSince=s.time
   }
   const bag=bags[to]
   if(!waiting){
    const d=gap(h,bag)
    if(!sliding&&dash&&d<5.287){
      sliding=true;slide=s.time;sound('skid',h,.637);fx('dust',h,.047)
    }
    const effort=sliding?smooth((5.287-d)*.423):0
    const speed=(7.847+2.79*effort)*s.form.pace
    h.angle+=angle(h.angle,toward(h,bag))*clamp(dt*18)
    h.duck=effort*1.47;h.run=speed
    const push=clamp(speed*dt/max(.003,d))
    h.u=blend(h.u,bag.u,push);h.v=blend(h.v,bag.v,push)
    h.lean=.096
    if(d<.226||push>=1){
      sound('step',h);bank=to
      h.run=0;h.lean=0;waiting=true;h.duck=0
      if(bank===4)end('Inside the park!',4)
    }
   }else{
    h.lean=h.run=0;h.angle+=angle(h.angle,toward(h,b))*clamp(dt*12)
   }
   const guard=bags[to]
   chase(cover,guard.u+.439,guard.v+.27,9.672,dt,undefined,9)
   cover.angle=toward(cover,b)
   cover.pose=gap(cover,b)<2.864?'hands':''
 }
 function field(dt){
   flight(b,dt,gravity)
   if(b.h<=b.r){
     b.h=b.r;b.dh=-b.dh*.422;b.du*=.819;b.dv*=.819
     if(bounced++<2)sound('bounce',b,.582)
   }
   if(bounced>0){
     b.du*=Math.exp(-1.04*dt);b.dv*=Math.exp(-1.04*dt)
   }
   const r=hypot(b.u,b.v)
   if(r>fences){
     if(b.h>1.027&&!bounced){end('Onto the hill!',4);return}
     b.u*=fences/r;b.v*=fences/r;b.dv*=-.319;b.du*=-.319
     sound('bump',b,.67)
   }
   for(const a of fielders){
     if(a===chaser&&age>(drive?.214:.388)){
       const lead=bounced?.116:.531
       const tx=bounced?b.u+lead*b.du:landing.u
       const tv=bounced?b.v+lead*b.dv:landing.v
       chase(a,tx,tv,4.362,dt)
     }else if(a!==chaser){
       const i=fielders.indexOf(a)
       const destU=blend(starts[i][0],b.u,.121),destV=blend(starts[i][1],b.v,.142)
       chase(a,destU,destV,2.189,dt)
     }
     a.angle=toward(a,b);a.pose='';a.right=a.left=null
     if(gap(a,b)<1.184&&b.h<2.07&&age>.561){
       a.pose='hands'
       if(!bounced){
         sound('catch',a);instant(b,a.u,1.285,a.v);end('Caught on the fly')
       }else hand(a)
       return
     }
   }
   if(age>10.926)hand(chaser)
 }
 function play(dt){
   age+=dt
   if(['set','wind','pitch'].includes(mode)){
    if(mode==='set'){
      const play=pull.read(dt,pad.e,pad.held)
      aim=clamp(aim+pad.x*dt*.756+pad.dx*.689+.721*(pull.x-pullX),-.711,.711)
      length=clamp(length+pad.z*dt*23.76+pad.dy*17+28.76*(pull.y-pullY),13,53.44)
      pullX=pull.x;pullY=pull.y
      if(!pull.loading&&!play)drive=false
      if(pad.jump)drive=!drive
      force=pull.power
      load=decay(load,pull.loading||play?1:0,8.33,dt)
      landing.u=length*sin(aim);landing.v=length*cos(aim)
      extra=gap(landing,stake())<3.17*s.form.grip
      if(!called&&age>1.624){
       const line=['Hit the gold for a ride over the hill.','We call that wind the Lake Superior Special.','My gran caught one here from a canoe.','Last pitch. Send it to Thunder Bay!']
       say(pitcher,line[frame]);called=true
      }
      if(play||pad.jump&&!pull.loading)start()
    }
    if(mode!=='pitch'){
      const t=mode==='wind'?age/.551:load*.548
      const lift=sin(PI*t)
      s.pose(pitcher,'pitch',.574*t)
      pitcher.right=[.279,1.48+.26*lift,-.153,.361]
      pitcher.angle=PI-.591*lift
      const palm=advance(pitcher,.279,.188)
      b.u=palm.u;b.h=1.506+.26*lift;b.v=palm.v
      if(mode==='wind'&&age>.525)launchPitch()
    }else{
      s.pose(pitcher,'pitch',.574+age*1.38)
      pitcher.right=[.187,1.411,-.556,.959];pitcher.angle=PI
      flight(b,dt,gravity)
      if(b.v<.19)bat()
    }
    swing=mode==='pitch'?smooth((age-.572)/.183):0
   }
   if(mode==='field'||mode==='throw'){
    bases(dt)
    if(mode==='field')field(dt)
    else if(mode==='throw'){
      flight(b,dt,gravity)
      if(age>=handoff){
       sound('catch',cover)
       instant(b,target.u,1.09,target.v)
       if(waiting)end(['','Single','Double','Triple','Home run'][bank],bank)
       else end('Out at '+['home','first','second','third','home'][to])
      }
    }
   }else if(mode==='review'&&(age>1.624||age>.29&&pad.e)){
     if(frame>=3)score(points,points>=8,points>=8?'Series honours':'Four at bats',points+' bases')
     else{frame++;resetPlay()}
   }
   if(sliding)s.pose(h,'slide',(s.time-slide)/.581)
   const heldBat=['set','wind','pitch'].includes(mode)||s.time-swung<.365
   if(heldBat){
     const a=s.time-swung
     const t=a<.365?1+.47*smooth(a/.358):swing
     const pull=load*(1-smooth(t))
     h.angle=1.321-.87*t+.361*pull
     h.duck=.573*pull
     h.right=[.199,1.246-.172*t+.106*pull,-.297-.136*t,1.42]
     h.left=[.089,1.203-.163*t+.106*pull,-.324-.131*t,1.49]
     h.lean=.1*sin(t*PI)
     h.bat=[-.284-t*1.02+.351*pull,.162,-.604-t*.197-.296*pull]
   }else h.right=h.left=null
   const running=mode==='field'||mode==='throw'
   const view=mode==='review'||running?smooth((s.time-swung-.027)/.894):0
   const u=blend(0,h.u*.569+b.u*.431,view),v=blend(0,h.v*.61+b.v*.39,view)
   const r=running||mode==='review'?clamp(gap(h,b),6,47):0
   if(mode==='set'){
     const p=planned()
     s.frameBall={u:p.u*.5,h:.595+.125*gravity*p.duration*p.duration,v:p.v*.5}
   }else s.frameBall=b
   // Align the camera with the sector of the field being aimed at.
   // This keeps home plate, the bat and both landing marks in a phone
   // frame. As the pitch comes in, sink low to watch the swing.
   const eye=blend(aim,wind[frame][0],s.g.camera.aspect<1?.412:.266)
   const tight=mode==='set'?.273*load:mode==='wind'?smooth(age*1.901):1
   const hold=mode==='set'?load:mode==='wind'?load*(1-smooth(age/.467)):0
   const back=blend(7.068,5.362,tight)-1.883*hold
   s.view(blend(-sin(eye)*back-.563,u*.925-.346,view),
     blend(4.752-2.29*tight-.874*hold,11.422+r*.263,view),
     blend(-cos(eye)*back,v-11.883-r*.441,view),
     blend(sin(eye)*6.25,u,view),
     blend(1.372+.184*tight+.777*hold,1.84+max(0,b.h-2)*.334,view),
     blend(cos(eye)*6.251,v+2.329,view),blend(52,64,view),10.53)
   let legend='Aim for the gap',cue='Swing'
   if(mode==='field'){
     legend=waiting?bounced?'Jump to bank':'Hang on the bag':next?'Extra base called':dash?'Sliding in':'Jump to slide'
     cue=next?'Hold base':'Run again'
   }else if(mode==='throw'){
     legend=waiting?'Safe at the bag':dash?'Digging in!':'Beat the throw'
     cue=waiting?'Bank':'Sprint'
   }
   else if(mode==='review'){legend=finished;cue='Next pitch'}
   else if(extra)legend='Tailwind · hit gold'
   else if(mode==='set')legend=drive?'Line drive':pull.loading?'Jump for a liner':'Hold · aim · release'
   if(pull.loading&&mode==='set')cue='Release'
   ui(points+' / 8  ·  '+(frame+1)+'/4',legend,cue)
 }
 function draw(){
   kit.ball(b)
   if(mode==='field'||mode==='throw')kit.wake(b,extra?C.gold:C.cream)
   if(h.right&&h.bat&&s.time-swung<.32||['set','wind','pitch'].includes(mode)){
    if(h.right)kit.gear(h,'bat',0,h.right,h.bat)
   }else if(mode==='field'||mode==='throw'){
    const stick=kit.piece('bat','dropped')
    s.f.xyz(-1.166,.081,-.153,stick.position);stick.rotation.set(.143,-s.f.yaw+.617,PI/2,'YXZ')
   }
   if(['set','wind','pitch'].includes(mode)){
    const gold=stake()
    const fill=extra?C.gold:C.white
    kit.accent(gold.u,.128,gold.v,3.142,C.gold)
    // Loose paper spirals up in the tailwind. Catch this gust and
    // the ball sails right over the cedar rails.
    for(let j=0;j<18;j++){
     const t=(j/18+s.time*.46)%1
     const turn=t*10.26+(j%2)*PI
     const r=1.74*(1.-t*.7)
     const u=gold.u+r*cos(turn)+.718*t,v=gold.v+r*sin(turn)
     kit.line(u,4.87*t+.163,v,u+.411*cos(turn),4.87*t+.321,v+.419*sin(turn),.138+.087*sin(PI*t),j%3?C.gold:C.cream)
    }
    kit.pennant(gold.u,4.783,gold.v,1.687,C.gold)
    const spot=planned()
    if(extra)kit.accent(gold.u,2.131,gold.v,1.379,C.gold,true)
    else kit.accent(spot.u,.172,spot.v,1.86,C.cream)
    for(let j=1;j<22;j++){
     const t=j/22
     const y=blend(1.116,.076,t)+.5*gravity*spot.duration**2*t*(1-t)
     kit.dot(spot.u*t,y,spot.v*t,.135*t+.039,j%3?fill:C.gold)
    }
   }else if(mode==='field'||mode==='throw'){
    const dest=bags[to]
    kit.accent(dest.u,.238,dest.v,.832,relayed?C.red:C.gold)
    kit.pennant(dest.u,.851,dest.v,.692,relayed?C.red:C.gold)
    for(let i=0;i<4;i++)kit.ring(bags[i].u,.165,bags[i].v,.456,i>0&&bank>=i?C.teal:C.white)
    if(next&&to<4)kit.ring(bags[to+1].u,.182,bags[to+1].v,.673,C.teal)
    kit.ring(h.u,.171,h.v,.533,C.gold)
    kit.ring(b.u,.121,b.v,.531,C.white)
   }
 }
 return {step:play,draw,sequence,get mode(){return mode},get points(){return points},get target(){return stake()},get aim(){return [aim,length]},b}
}
