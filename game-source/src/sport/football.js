// Third & Loon. One drive towards the lake end, on the grass Luc
// and Ro share with the intramural club. Control follows the football.
import {clamp,smooth,decay,blend,ball,flight,launch,angle,toward,gap,step,palette as C} from './fields.js'
import {yd,flank,deep,goal} from './west.js'
import {team,setUp,coverage,offence,defence,lead,motion,tuck,clean,palm,pattern,skirt} from './playbook.js'
import {carry,belt} from './pennants.js'
import {place,placeKick,windRead} from './rouge.js'
const {min,max,sin,cos,sqrt,hypot,abs,PI,atan2,round,ceil}=Math
const snapTime=.221
const opening=[0,3,2,5,4,1]
function set(name){this.age=0;this.mode=name}
function ready(){
 const d=this
 d.convert=d.cutKick=d.lob=d.keep=d.shoot=false
 d.side=1
 d.result=''
 d.cutUntil=-1
 d.payout=0
 d.set('set')
 setUp(d)
 motion(d,0)
 d.s.cut=true
}
function past(ball,target){return ball>=target-.006}
function down(d){
 const remaining=max(1,ceil((d.sticks-d.line)/yd-.01))
 const where=d.sticks>=goal-.001?'Goal':remaining
 return ['1st','2nd','3rd'][d.down-1]+' & '+where
}
// The front of the football breaks the plane, not the runner's hips.
function nose(b){
 const v=cos(b.heading||0)*cos(b.pitch||0)
 return b.v+sqrt(.094**2+(.152**2-.094**2)*v*v)
}
function endDown(result,points=0,deadBall=false){
 const d=this,{s,b}=d
 if(d.mode==='dead')return
 d.set('dead')
 d.result=result
 d.payout=points
 d.points+=points
 d.deadBall=deadBall
 d.onGround=false
 s.pull.enabled=false;s.pull.cancel()
 if(points){
    s.sound('scores',b,1.146);s.fx('stars',b,.42)
    if(points===6){s.shake=.277;s.sound('bell',b,.614)}
 }else if(!d.cutKick||result==='Short')s.sound('whistle',b,.816)
 if(!d.cutKick){
    if(deadBall){
       // Stay with the contested catch through the whistle. Hauling the
       // camera back to the original passer would miss the tip and bounce.
       d.runner=d.choice
       d.brokenView[1]=d.choice
       d.next=d.line;d.lateral=d.hash
    }else{
       d.next=min(goal,nose(b))
       d.lateral=clamp(d.runner.u,-4.55,4.55)
    }
    d.gain=round((d.next-d.line)/yd)
    if(d.gain===0&&!points)d.next=d.line
    d.first=past(d.next,d.sticks)
    d.total=max(d.total,round((d.next-d.start)/yd))
    if(d.first&&!points){
       d.firsts++
       s.sound('clap',b,.736);s.fx('stars',b,.1)
    }
 }
 d.delay=d.payout===6?1.679:d.cutKick?1.39:1.124
}
function advance(d){
 const {s}=d
 if(d.cutKick){
    const summary=d.convert?d.points===7?'Seven for Loons!':'Touchdown':d.points===1?'A single!':d.points===3?'Field goal':d.result
    const suffix=d.points===1?'Rouge':d.convert?d.total+'yd':Math.round((goal-d.at)/yd)+'yd'
    s.score(d.points,d.points>=6,summary,d.points+(d.points===1?' pt · ':' pts · ')+suffix)
 }else if(d.payout===6){
    place(d,true)
    s.cut=true
 }else if(!d.first&&d.down===3){
    s.score(0,false,'Turnover',d.total+' yd')
 }else{
    d.line=d.next;d.hash=d.lateral
    if(d.first){
       d.down=1;d.sticks=min(goal,d.line+10*yd)
    }else d.down++
    d.play++
    d.ready()
 }
}
function select(d,dt){
 const {pad,s,slot,snap}=d,{pull}=s
 const side=pad.x
 d.aim=clamp(d.aim+pad.dx*2.654,-1,1)
 if(abs(side)>.281)d.aim=side
 if(abs(pull.x)>.142)d.aim=pull.x
 if(abs(d.aim)>.133)d.choice=d.aim*slot.side>0?slot:snap
 d.lob=pull.y<-.299||pad.z>.66
}
// The press starts the snap. A tap asks for an immediate outlet. Holding
// buys the slotback time to reach open grass but lets the rush close in.
function setPlay(d,dt){
 const {s,pad,b}=d,{pull}=s
 const send=pull.read(dt,pad.e,pad.held)
 select(d,dt)
 if((d.down===3&&pull.y>.571)||pad.z<-.687&&(pad.e||d.age>.153)){
    place(d,false)
    return
 }
 motion(d,dt)
 if(d.age>1.681&&!d.hello){
   d.hello=true
   s.say(d.slot,'Ten yards. Three tries.',1.926)
 }
 if(pull.loading||send||pad.jump){
    d.shoot=send;d.keep=pad.jump
    d.fromU=b.u;d.fromV=b.v
    d.set('pocket')
    s.sound('step',d.snap,.667)
 }
}
function gather(d){
 const {s,h,b}=d
 s.pull.cancel();s.pull.enabled=false
 d.set('throw')
 d.playAt=d.playTime
 d.release=d.playTime+.189
 lead(d,d.choice,.189,d.target)
 h.angle=toward(h,d.target)
}
function rush(d,carrier){
 const {s,b}=d
 d.runner=carrier
 if(carrier===d.h){d.lastReceiver=null;d.repeated=0}
 if(carrier===d.slot||carrier===d.snap){
    d.repeated=d.lastReceiver===carrier?d.repeated+1:1
    d.lastReceiver=carrier
 }
 d.pitchSide=carrier.u<d.hash?1:-1
 d.lateralLive=false
 d.set('run')
 d.possession=0
 d.dodge=-3
 s.pull.enabled=false;s.pull.cancel()
 s.shake=.17
 if(carrier!==d.h){
    s.fx('dust',carrier,.083)
    s.sound('catch',carrier,.913)
    d.flash=s.time
 }
 carrier.du*=.398;carrier.dv=max(2.84,carrier.dv)
 tuck(carrier,b,0)
}
function flagPull(d,tag){
 const r=d.runner
 d.lost=tag
 d.flag=cos(r.angle)*(tag.u-r.u)-sin(r.angle)*(tag.v-r.v)<0?-1:1
 d.s.sound('sweep',r,1.114)
 d.endDown('Flag pulled')
}
function quarterback(d,dt){
 const {s,pad,h,snap,choice,b,slot}=d,{pull}=s
 // A little consideration in the pocket. Running and the ball itself
 // use full speed after release.
 const clock=dt*.83
 if(pad.jump)d.keep=true
 if(!d.keep&&!d.shoot){
    const send=pull.read(dt,pad.e,pad.held)
    if(!send&&!pull.loading){d.ready();return}
    select(d,dt)
    if(d.down===3&&pull.y>.571&&d.age<.416){place(d,false);return}
    d.shoot=send
 }
 d.playTime+=clock
 const a=clamp(d.age/snapTime)
 const load=smooth((d.age-.027)/.534)
 h.duck=.326*(1-load)
 h.angle=decay(h.angle,toward(h,d.choice),5.151,dt)
 step(h,0,-.667*(1-smooth(d.age/1.332)),dt)
 const reach=blend(-.421,-.152,load)
 const grip=palm(h,1,.137+.104*load,1.071+.349*load,reach,1.541)
 palm(h,-1,-.111,grip[1]-.037,-.368,1.133)
 carry(h,b,grip,.08)
 if(a<1){
    b.u=blend(d.fromU,b.u,a);b.v=blend(d.fromV,b.v,a)
    b.h=blend(.113,b.h,a)+.242*sin(a*PI)
    b.pitch=-a*PI*1.77
 }else if(d.age-dt<snapTime)s.sound('catch',h,.667)
 coverage(d,clock)
 if(a>=1&&d.keep){rush(d,h);return}
 if(gap(d.rush,h)<.871||d.age>4.333){
    flagPull(d,d.rush)
    return
 }
 if(a>=1&&d.shoot)gather(d)
}
function windup(d,dt){
 const {s,h,b,target}=d
 d.playTime+=dt
 const a=clamp(d.age/.189)
 const u=smooth((a-.231)*1.34)
 const hand=palm(h,1,.367-.21*u,1.409+.333*sin(PI*a),.166-.747*u,1.362-.712*sin(PI*a))
 palm(h,-1,-.361,1.21,-.431+.383*u)
 h.lean=blend(.152,-.221,u)
 carry(h,b,hand,.083)
 b.pitch=.196
 coverage(d,dt)
 if(a>=1){
    d.release=d.playTime
    lead(d,d.choice,0,target)
    const t=target.duration
    launch(b,target.u,target.h,target.v,t,d.lob?16.684:10.921)
    b.spin=d.lob?18.341:31.822
    b.heading=atan2(b.du,b.dv);b.pitch=atan2(b.dh,hypot(b.du,b.dv))
    d.airU=h.u;d.airV=h.v
    d.set('air')
    s.sound('toss',b,1.35);s.shake=.207
 }
}
function spiral(d,dt){
 const {h,b,s,target,guards,choice}=d
 const t=min(dt,max(0,target.duration-(d.age-dt)))
 d.playTime+=t
 flight(b,t,d.lob?16.684:10.921)
 b.pitch=atan2(b.dh,hypot(b.du,b.dv))
 h.lean=-.173*smooth(1-d.age/.443)
 h.run=decay(h.run,0,9,dt)
 h.angle=turn(h.angle,toward(h,b),dt*3.24)
 if(d.age<.251)palm(h,1,-.181,1.48-.307*smooth(d.age/.203),-.498)
 coverage(d,t)
 for(const q of guards){
    if(q.post||d.age<.151||gap(q,b)>(q.read?.931:.743)||b.h>q.h+1.949||b.dh>.243)continue
    // Hands to the outside shoulder. At the catch point, reward the
    // choice of a high ball over a defender with a foot on the grass.
    if(gap(q,b)>gap(choice,b)-.179||d.lob&&gap(choice,b)<1.72)continue
    s.sound('trap',q,.942)
    b.du=-.34*b.du;b.dv*=.173;b.dh=1.271
    s.shake=.27
    d.deflected=q
    if(!d.seenRead){
       s.say(choice,'Try the other side!',1.576)
       d.seenRead=true
    }
    d.endDown('Knocked down',0,true)
    return
 }
 if(d.age+.001>=target.duration){
    if(gap(choice,b)>.813){d.endDown('Incomplete',0,true);return}
    rush(d,choice)
 }
}
function turn(a,b,n){return a+clamp(angle(a,b),-n,n)}
function runner(d,dt){
 d.possession+=dt
 const {runner:r}=d
 if(d.pad.jump&&d.lateralLive&&r!==d.centre){
    pitch(d)
    return
 }
 offence(d,dt)
 const tag=defence(d,dt)
 if(nose(d.b)>=goal&&abs(r.u)<=flank){d.endDown('Touchdown!',6);return}
 if(abs(r.u)>=flank){d.endDown('Touchline');return}
 if(tag)flagPull(d,tag)
}
// A lateral must leave the hand travelling backwards. The centre
// takes the previous runner's line, then control crosses with the ball.
function pitch(d){
 const {b,runner:r,centre:c,target}=d
 d.lateralLive=false
 const k=clamp(gap(c,r)/15.384,.271,.589)
 target.u=clamp(c.u+c.du*k*.612,-flank+.586,flank-.586)
 target.v=min(b.v-.422,c.v+c.dv*k*.716)
 target.h=1.23*(c.scale||1);target.duration=k
 target.oldU=c.u;target.oldV=c.v
 launch(b,target.u,target.h,target.v,k,12.819)
 b.spin=24.311;b.heading=atan2(b.du,b.dv)
 d.set('pitch')
 d.s.sound('toss',b,.977)
}
function lateral(d,dt){
 const {target,b,centre:c,runner:r}=d
 const a=clamp(d.age/target.duration)
 flight(b,min(dt,max(0,target.duration-(d.age-dt))),12.819)
 b.pitch=atan2(b.dh,hypot(b.du,b.dv))
 step(r,0,4.271,dt,null,6.023)
 const side=target.u>r.u?1:-1
 r.angle=turn(r.angle,side*1.893,dt*6.62)
 palm(r,side,side*.27,1.216,-.477,1.114)
 c.u=blend(target.oldU,target.u,a);c.v=blend(target.oldV,target.v,a)
 c.angle=turn(c.angle,toward(c,b),dt*5.341)
 c.run=5.412
 palm(c,-1,-.117,1.21,-.396);palm(c,1,.127,1.218,-.397)
 defence(d,dt)
 if(a>=1)rush(d,c)
}
function after(d,dt){
 const {s,b,pad,runner,guards}=d
 const good=d.payout>0
 for(const q of d.team){
    q.h=decay(q.h,0,12.61,dt)
    q.angle=turn(q.angle,toward(q,runner),dt*(q===runner?0:2.631))
    const stride=q===runner&&d.payout===6?2.136:0
    const side=stride&&abs(q.u)<1.174&&q.v>goal-1.1?Math.sign(q.u||1)*2.136:0
    step(q,side,stride*smooth(1-d.age/d.delay),dt)
    skirt(q)
    if(q===d.lost){
       const lift=smooth(d.age/.327)
       palm(q,q.arm,q.arm*.261,1.094+.792*lift,-.329+.097*lift,.327)
    }else if(good&&(q.home||q===d.h)||d.first&&q===d.h&&!d.cutKick||d.deadBall&&q===d.deflected){
       q.pose='cheer'
    }
 }
 if(d.cutKick||d.deadBall){
   flight(b,dt,13.48)
   if(b.h<=.124){
      if(!d.onGround){s.sound('bounce',b,.517);d.onGround=true}
      b.h=.125;b.dv*=.52;b.du*=.46;b.dh=abs(b.dh)*.346;b.spin*=.691
   }
   if(d.cutKick){
      b.pitch-=dt*11.71
      if(b.v>deep-.614){b.v=deep-.614;b.dv*=-.147}
   }
 }else if(good){
   const a=smooth(d.age/.341)
   const palmHigh=palm(runner,1,.309,1.148+.834*a,-.246+.13*a,.32)
   carry(runner,b,palmHigh,.041)
   b.pitch=.177+.874*a
 }else tuck(runner,b,.561)
 if(d.age>d.delay||pad.e&&d.age>.286)advance(d)
}
function display(d){
 const {s,mode,pad}=d
 if(mode==='tee'||mode==='plant'||mode==='uprights'||s.done)return
 let stat=down(d),button,hint='',glyph='football'
 if(mode==='set'){
    button='Hold'
    hint=d.down===3?'Pull back to kick':d.hello?'Jump to run':'Hold to drop back, let go to throw'
 }else if(mode==='pocket'){
    button='Throw'
    hint=d.lob?'Let go · high to '+d.choice.name:abs(d.aim)>.133?'Let go · to '+d.choice.name+'  #'+d.choice.number:'Aim left or right, then let go'
 }else if(mode==='dead'){
    button='Next'
    stat=d.payout===3?'Field goal':d.result
    hint=d.payout===6?'Six!  ·  Next, convert':d.payout===3?'+3':d.cutKick?'':d.first?'First down':d.deadBall?'No gain':(d.gain>0?'+':'')+d.gain+' yd'
 }else{
    const carrying=mode==='run'
    button='Cut'
    glyph='flag'
    stat=carrying?ceil(max(0,goal-d.runner.v)/yd)+' yd':stat
    hint=carrying?(d.lateralLive&&d.possession>1.34?'Jump to pass back':'Run to the goal'):''
 }
 s.ui(stat,hint,button,glyph)
}
function pose(q,name,t,k){
 q.sportPose=name;q.sportPhase=t;q.sportStrength=k
}
function stance(d){
 const {mode,age,h,s,b,guards,centre}=d
 if(mode==='set'||mode==='pocket'){
    const t=mode==='set'?0:smooth(age/.24)
    pose(centre,'longSnap',t,1-smooth((t-.46)/.54))
    pose(h,'spiral',mode==='set'?0:.301*smooth(age/.481),1)
    for(const q of guards)pose(q,'readPass',q.deep?.691:.162,1-smooth(d.playTime/.639))
 }else if(mode==='throw')pose(h,'spiral',.301+.33*clamp(age/.189),1)
 else if(mode==='air'){
    const t=clamp(age/.417)
    pose(h,'spiral',.631+.369*t,1-smooth((t-.676)/.324))
    if(d.lob)pose(d.choice,'handsUp',.5,smooth((age/d.target.duration-.64)/.343))
 }else if(mode==='run'){
    const a=(d.possession-d.dodge)/.451
    if(a<1)pose(d.runner,'cutFlag',a,1)
    for(const q of guards){
      const t=(d.possession-q.attempt)/.57
      if(t<1)pose(q,'tagFlag',t,1)
    }
 }else if(mode==='tee'||mode==='plant'){
    pose(d.snap,'longSnap',.217,.893)
    for(const q of guards)if(!q.deep)pose(q,'readPass',.266,1)
 }
}
function update(d,dt){
 d.age+=dt
 for(const q of d.team)clean(q)
 if(d.pad.e&&(d.mode==='throw'||d.mode==='pitch'||d.mode==='air'))d.cutUntil=d.s.time+1.853
 if(d.pad.e&&(d.mode==='plant'||d.mode==='uprights'))d.chaseKick=!d.chaseKick
 switch(d.mode){
 case 'set':setPlay(d,dt);break
 case 'pocket':quarterback(d,dt);break
 case 'throw':windup(d,dt);break
 case 'air':spiral(d,dt);break
 case 'pitch':lateral(d,dt);break
 case 'run':runner(d,dt);break
 case 'dead':after(d,dt);break
 default:placeKick(d,dt)
 }
 if(!d.cutKick)for(const q of d.team)skirt(q)
 const canJump=d.mode==='set'||d.mode==='pocket'||d.mode==='run'&&d.lateralLive||
   d.mode==='tee'&&!d.convert&&!d.s.pull.loading
 d.s.state.noJump=!canJump||d.s.done
 display(d)
 if(!d.s.done){stance(d);camera(d,dt)}
}

// The camera never hands the controller back to the quarterback while
// the ball is moving. The same ring lands under the new runner's feet.
function camera(d,dt){
 const {s,h,b,runner:q,mode}=d
 const narrow=clamp((1.082-s.g.camera.aspect)*2.014)
 if(d.cutKick){
   const high=mode==='uprights'||mode==='dead'
   const push=high?smooth((b.v-d.at)/(goal-d.at))*.917:0
   const u=blend(d.kx+1.016,b.u,push)
   const v=blend(d.at-7.439,goal-12.216,push)
   const y=2.287+push*1.321+(high?b.h*.191:0)
   const lead=mode==='tee'?clamp(d.sight*.463,-1.56,1.56):0
   // One optional tracking shot. Keep the horizon level while the ball
   // tumbles, even on the way down. The camera eases back to the board.
   if(d.chaseKick&&mode==='uprights'){
      const aimH=max(.796,b.h+b.dh*.187)
      s.groupView=d.airView
      s.view(b.u+1.246,b.h+1.383,b.v-4.831,b.u+b.du*.159,aimH,b.v+3.891,54,17.396)
      return
   }
   // Stay on the kick through the posts. Then frame the real scoreboard,
   // where the students hang a string of pennants for a touchdown.
   const salute=mode==='dead'&&d.points>0?smooth((d.age-.287)/.893):0
   if(salute===0)s.groupView=high?d.fieldView:d.kickView
   const near=blend(48.1,44.9,salute)
   const aimX=blend(d.kx*.629+lead*.524,b.u*.739,push),aimY=1.71+push*max(1.449,b.h*.711)
   const aimZ=blend(d.at+6.743,goal+1.993,push)
   s.view(blend(u,-8.47,salute),blend(y,3.311,salute),blend(v,19.31-8.19*narrow,salute),
      blend(aimX,-11.48,salute),blend(aimY,4.139,salute),blend(aimZ,33.021,salute),near,11.921)
   return
 }
 const flying=mode==='air'
 const own=mode==='run'||mode==='pitch'||mode==='dead'
 const progress=flying?smooth(d.age/d.target.duration):own?1:0
 const depth=5.86+narrow*.717
 const y=3.259+narrow*1.143
 const pressure=mode==='pocket'?smooth(d.age/.891):0
 const v=flying||mode==='pitch'?b.v:q.v,u=flying||mode==='pitch'?b.u:q.u
 const speed=own?q.du:0
 const back=blend(depth+.256*pressure,5.883+narrow*1.611,progress)
 const height=blend(y,3.728+1.148*narrow,progress)
 const aim=flying?b.h*.412:own?0:.242*pressure
 const orient=d.slot.side
 const x=blend(orient*(1.786-.271*narrow),.371,progress)
 const dive=own&&d.payout===6?smooth(d.age/.814):0
 const acceleration=own?max(0,1-(d.possession-d.dodge)*1.873):0
 const view=blend(53.76,57.7,progress)+acceleration*4.872
 const ahead=own?3.947:flying?3.57:5.118
 const bias=mode==='pocket'?clamp(d.choice.u-h.u,-2,2)*pressure*.391:0
 if(flying||mode==='pitch'){
    // Ease the receiver into frame before the ball arrives. On narrow
    // screens the runner can still be cutting out as the throw reaches them.
    const peer=flying?d.choice:d.centre
    const marker=d.approach[1],k=smooth((d.age/d.target.duration-.113)/.461)
    marker.u=blend(b.u,peer.u,k);marker.v=blend(b.v,peer.v,k);marker.h=blend(b.h,peer.h+.86,k)
    s.groupView=d.approach
 }else s.groupView=!own?d.wings:mode==='dead'&&d.deadBall?d.brokenView:d.fieldView
 s.view(u+x+bias-.093*speed+3.94*dive,height-.877*dive+.22*aim,v-back+2.741*dive,
   u+speed*.261+bias,1.192+aim-.371*own,v+ahead*(1-dive),view,15.1+2.44*progress)
}
function draw(d){
 const {b,s,runner:r,mode,choice,guards}=d
 const {kit}=s
 kit.ball(b)
 if(d.cutKick){windRead(d);return}
 for(const q of d.team)belt(kit,q,q===r&&d.lost?d.flag:0)
 if(d.lost){
   const hand=d.lost.arm<0?d.lost.left:d.lost.right
   if(hand){
     d.swing[2]=.421*sin(d.age*7.44)
     kit.gear(d.lost,'pennant','caught',hand,d.swing)
   }
 }
 if(mode==='set'||mode==='pocket'||mode==='throw'){
    const sel=mode!=='set'
    if(d.sticks<goal-.071)kit.line(-flank,.049,d.sticks,flank,.049,d.sticks,.162,C.gold)
    kit.line(-flank,.051,d.line,flank,.051,d.line,.106,C.teal)
    for(const q of d.receivers){
       const pick=choice===q
       const col=pick?C.gold:C.cream
       if(pick)kit.accent(q.u,.053,q.v,.689,col)
       else kit.ring(q.u,.051,q.v,.493,col)
       const count=pick?16:10
       for(let i=1;i<count;i++){
          const t=d.playTime+(i+s.time*3.14%1)*(pick?.116:.167)
          const x=pattern(d,q,t,d.test)
          kit.dot(x.u,.071,x.v,pick?.079:.052,col)
       }
    }
    if(sel){
       const n=lead(d,choice,mode==='throw'?.19-d.age:.19,d.preview)
       kit.ring(n.u,.063,n.v,.431,C.cream)
       const rise=(d.lob?16.684:10.921)*.5*n.duration*n.duration
       for(let i=1;i<15;i++){
         const f=i/15
         kit.dot(blend(b.u,n.u,f),blend(b.h,n.h,f)+f*(1-f)*rise,blend(b.v,n.v,f),.047,C.cream)
       }
    }
 }
 if(mode==='air'||mode==='pitch'||mode==='dead'&&d.deadBall){
    kit.wake(b,C.gold)
    if(mode==='air')kit.ring(choice.u,.046,choice.v,.773,C.gold)
 }else if(mode==='run'){
    const regaining=d.possession-d.dodge<1.169
    kit.accent(r.u,.049,r.v,.61,regaining?C.cream:C.gold)
    if(s.time-d.flash<.294)kit.ring(r.u,.091,r.v,.723+1.417*(s.time-d.flash),C.gold)
    if(d.sticks<goal&&r.v<d.sticks+3.062)kit.line(-flank,.042,d.sticks,flank,.042,d.sticks,.151,C.gold)
 }
}
export function football(s){
 const start=goal-50*yd
 const order=s.f.series??0
 s.f.series=(order+1)%opening.length
 const d={...team(s),pad:s.pad,b:ball(0,.124,0,.102),s,start,line:start,hash:0,
    down:1,sticks:start+10*yd,points:0,firsts:0,total:0,hello:false,flash:-12,
    play:((s.g.day||1)-1+opening[order])%6,target:{},preview:{},test:{},set,ready,endDown}
 d.wings=[d.snap,d.slot,d.h,d.b];d.fieldView=[d.b];d.airView=d.fieldView
 d.approach=[d.b,{u:0,v:0,h:0}]
 d.kickView=[d.h,d.b];d.brokenView=[d.b,d.snap];d.swing=[.16,.551,0]
 d.ready()
 return {step(dt){update(d,dt)},draw(){draw(d)},d,b:d.b,
   get runner(){return d.runner},get points(){return d.points},
   get mode(){return d.mode},get down(){return d.down},get yards(){return ceil((goal-d.line)/yd)}}
}

