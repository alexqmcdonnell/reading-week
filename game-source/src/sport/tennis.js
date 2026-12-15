import {palette as C,clamp,blend,smooth,decay,step,chase,reset,ball,launch,flight,instant} from './fields.js'
const {min,max,abs,sin,cos,sqrt,sign,PI,hypot}=Math
const home=[-5.78,5.78,-13.63,-1.651],away=[-5.77,5.77,2.328,13.38]
const gravity=10.864
export function tennis(s){
 const {g,pad,pull,hero:h,kit,fx,add,sound,say,ui,score}=s
 const rival=add(31,0,11.47),b=ball(0,.99,-11.88,.072)
 let mode='ready',us=0,them=0,dir=1,age=0,called=false,lob=false,aim=0
 let hops=0,rally=0,longest=0,reason='',target=0,bounceV=0,bounceU=0
 let lastH=-3,lastR=-3,fore=1,side=-1,delay=0,turn=1,spin=0,calledAt=-2
 let serving=true,goWide=1
 let force=0,slice=false,coil=0,kick=0,wrist=false,aimX=0,serveTo=null
 function setRacket(){
   force=0;slice=wrist=false;aimX=coil=0
   pull.enabled=true;pull.cancel()
 }
 function backswing(dt){
   const released=pull.read(dt,pad.e,pad.held)
   if(pull.loading||released){
     force=pull.power
     if(Math.abs(pull.x)>.071)wrist=true
     if(wrist)aim=clamp(aim+pull.x-aimX,-1,1)
     aimX=pull.x
     slice=pull.y<-.313
   }
   coil=decay(coil,pull.loading?.63+.37*force:0,11.9,dt)
   return released
 }
 function setMode(name){mode=name;age=0}
 function resetServe(){
   serveTo=null;serving=(us+them)%4<2
   const flank=(us+them)%2===0?1:-1
   reset(h,serving?.912*flank:.996*flank,-11.848)
   reset(rival,serving?-.676*flank:-1.013*flank,11.826,PI)
   rally=hops=0;called=false;aim=0;lob=false;turn=1
   instant(b,0,1,-11.875);b.hidden=false
   setMode('ready')
   setRacket();pull.enabled=serving
 }
 resetServe()
 function intent(serve,high){
   // At rest, the racket aims into open court. Before the strike the
   // same target that will drive the actual shot is painted on court.
   const open=abs(rival.u)>.41?-sign(rival.u):-goWide
   const direct=abs(aim)>.127?aim:abs(pad.x)>.12?pad.x:open*.682
   const v=serve?5.985:high?10.7:slice?4.283:8.42+.847*pad.z+force*.956
   const spread=serve?2.692:high?3.9:3.74
   const u=clamp(direct*(spread+force*.156),-3.972,3.972)
   return {u,v}
 }
 function arcTime(v,height,target,mine,high){
   const reach=abs(target-v)
   const len=reach/(high?12.28:mine?18.2+force*4.83:16.4)
   const k=clamp(-v/(target-v),.019,.981)
   const top=high?3.83*(mine?s.form.lift:1):mine?1.42-.212*force:1.42
   const lower=sqrt(max(.001,(top-height*(1-k)-k*b.r)*2/(gravity*k*(1-k))))
   return max(len,lower)
 }
 function fire(mine,high=false){
   dir=mine?1:-1
   hops=0;rally++;longest=max(longest,rally);called=false
   setMode('flight')
   const player=mine?h:rival,serving=rally===1
   const hitX=b.u,dx=hitX-player.u
   if(mine){
     lastH=s.time;fore=dx>=0?1:-1
     pull.cancel();coil=0
     // Let a player run to the return, then aim with the final movement.
     // Pulling back adds loft. Open space is a useful default direction.
     const play=serving&&serveTo||intent(serving,high)
     bounceU=play.u;bounceV=play.v
     if(abs(rival.u)<=.41)goWide*=-1
     delay=.216+.177*abs(dx)+.083*(rally%3)
   }else{
     lastR=s.time;side=dx<0?1:-1
     const intent=(us+them+rally)%3===1?1:-1
     const open=abs(h.u)>1.32?-sign(h.u):intent
     const wide=min(3.69,1.182+.417*us+.187*rally)
     bounceU=rally>=10?open*4.703:open*wide
     bounceV=serving?-6.14:-min(10.21,7.651+.493*(rally%5))
     lob=false;aim=0;called=calledAt>s.time-.264
     if(!pull.loading)setRacket()
   }
   const t=arcTime(b.v,b.h,bounceV,mine,high)
   launch(b,bounceU,b.r,bounceV,t,gravity)
   // A slice floats short, a fully wound drive kicks forward on the
   // bounce. A prepared swing is always playable without a timing test.
   kick=mine&&!high?(slice?-1:force):0
   b.spin=dir*23*(!mine?1:slice?-1:1+force*.427)
   sound('racket',b,mine?.876+.19*force:.76)
   if(mine)s.shake=.111+.12*force
   fx('stars',b,.027)
 }
 function point(winner,why){
  if(mode==='point')return
  if(winner)us++;else them++
  reason=why
  if(winner){sound('clap');fx('stars',h,1)}
  else sound('sweep',rival,.68)
  setMode('point');pull.enabled=false;pull.cancel()
 }
 function inPlay(dt){
   const prev=b.v
   flight(b,dt,gravity)
   if(prev*b.v<=0&&b.h<.963+.143*(b.u/6.48)**2){
    s.ripple(b.u,b.h,0)
    sound('bump',b);b.dv*=-.22;b.du*=.35;b.dh=.55
    point(dir<0,'Net')
    return
   }
   if(b.h<b.r&&b.dh<0){
    hops++
    b.h=b.r;b.dh=abs(b.dh)*(.757+min(0,kick)*.263);b.du*=.818;b.dv*=.768+.203*kick
    sound('bounce',b,.691)
    if(hops===1&&(abs(bounceU)>4.116||abs(bounceV)>11.89)){
      point(dir<0,'Out');return
    }
    if(hops>1){point(dir>0,'Second bounce');return}
   }
   const receiver=dir>0?rival:h
   const behind=(b.v-receiver.v)*dir
   const dx=abs(b.u-receiver.u)
   if(behind>-.67&&behind<.578&&b.h<2.164&&b.h>.131&&dx<1.252*(dir<0?s.form.reach:1)){
     if(dir>0||called||pad.held||pad.jumpHeld){
       fire(dir<0,dir<0&&(lob||pad.jumpHeld||pad.z<-.439));return
     }
   }
   if(behind>1.76||abs(b.v)>14.6){
     point(dir>0,dir>0?'Down the line':called?'Reach the bounce':'Hold swing to return')
   }
 }
 function move(dt){
  const active=mode==='flight'
  const targetH=bounceU+b.du*.76*max(0,abs((11.48-abs(bounceV))/(b.dv||1)))
  if(active){
    pull.enabled=true
    const off=backswing(dt)
    if(off||pad.e||pad.jump||pad.held||pad.jumpHeld){
     called=true
     if(pad.jump||pad.jumpHeld)lob=true
     if(!wrist&&abs(pad.x)>.12)aim=pad.x
     calledAt=s.time
    }
    aim=clamp(aim+pad.dx*1.464,-1,1)
    // Centre the feet lightly on a slow nearby ball. Stick input always wins.
    let assist=0
    if(abs(pad.x)<.074&&dir<0&&b.v<2){
      const t=clamp((h.v-b.v)/(b.dv||1),0,.671)
      const need=b.u+b.du*t-h.u
      if(abs(need)>.669)assist=clamp(need*2,-1.31,1.31)
    }
    step(h,pad.x*6.6*s.form.pace+assist,pad.z*4.616*s.form.pace,dt,home,20*s.form.grip)
    const wait=dir>0&&age<delay
    const dest=dir<0?0:clamp(targetH,-4.93,4.93)
    const pace=dir>0?max(1.241,min(3.892,2.979+.338*us)-.212*rally):1.689
    if(wait)step(rival,rival.du*.461,0,dt,away)
    else chase(rival,dest,dir>0?10.53:11.438,pace,dt,away)
  }else{
    step(h,0,0,dt,home);step(rival,0,0,dt,away)
    if(mode!=='ready')return
    aim=clamp(aim+pad.dx*1.436,-1,1)
    if(!wrist&&abs(pad.x)>.157)aim=pad.x
  }
 }
 function ready(dt){
   const a=serving?h:rival,sign=serving?1:-1
   if(mode==='ready'){
     const hit=serving?backswing(dt):pad.e
     instant(b,a.u-sign*.31,1.019-.153*coil,a.v+.279*sign)
     if(pad.jump&&pull.loading)lob=!lob
     if(hit||pad.jump&&!pull.loading){
       setMode('toss');sound('toss',a,.571)
       lob=lob||pad.jump;slice=false
       if(serving)serveTo=intent(true,lob)
       b.dh=5.47+.31*coil
       pull.enabled=false;pull.cancel()
     }
   }else{
     flight(b,dt,9.733)
     b.u=a.u+sign*blend(-.31,.076,clamp(age/.565))
     if(age>.565){
       b.h=2.302
       fire(serving,serving&&lob)
     }
   }
 }
 function prep(q,who){
  const mine=q===h,lift=s.time-(mine?lastH:lastR)
  const hit=1-smooth(lift/.412)
  const waits=mode==='ready'||mode==='toss'
  const toss=mode==='toss'&&mine===serving
  const reach=!waits&&((mine&&dir<0)||(!mine&&dir>0))
  const hand=hit>.134?(mine?fore:side):reach&&((b.u-q.u)*(mine?1:-1))<-.121?-1:1
  const over=toss?smooth(age/.471):0
  const gesture=mode==='point'&&(mine?us>them:us<them)
  q.h=.161*over
  q.left=q.right=null
  const load=mine?coil*(toss?1-over:reach||serving&&waits?1:0):0
  q.duck=load*.682
  const k=[hand*(.337+.087*hit+.112*load),1.05+.16*hit+.431*over+.144*load,-.324-.107*hit+.587*load,1.559,0,-.749*hand]
  if(hand<0)q.left=k;else q.right=k
  if(waits&&serving===mine)q.left=[-.281,1.07+.445*over-.154*load,-.26,1.49]
  q.angle=(mine?0:PI)+hand*(.364-.71*hit+.217*load)
  q.lean=clamp(q.du*.058,-.311,.311)
  q.racket={k,rot:[-.418+.731*hit+.741*load,-.371*hand,-hand*(1.193-.711*hit-.421*load)*(1-over)]}
 }
 function tick(dt){
  age+=dt
  move(dt)
  if(mode==='ready'||mode==='toss')ready(dt)
  else if(mode==='flight')inPlay(dt)
  else{
   flight(b,dt,gravity)
   if(b.h<b.r){b.h=b.r;b.dh*=-.6;b.dv*=.46;b.du*=.46}
   if(age>.966){
    if(us>=5||them>=5){
      score(2*us+(us>=5?5:0),us>=5,us>=5?'Game, set, loon':'North Court',us+' – '+them)
    }else resetServe()
   }
  }
  prep(h);prep(rival)
  const msg=mode==='ready'?(serving?'Serve · first to five':'Receive · first to five'):mode==='point'?reason:
    rally>3?rally+' shot rally':called?'Aim for space':'Hold swing to return'
  const serve=mode==='ready'&&serving
  const word=serve?pull.loading?'Release':'Serve':mode==='ready'?'Ready':'Swing'
  const tip=serve&&!pull.loading?'Hold · aim · release':pull.loading&&slice?'Drop shot':msg
  ui(us+'   –   '+them,tip,word)
  const view=serving&&(serve||mode==='toss')?.414+.586*coil:0
  s.view(h.u*.639+.986*view,5.294-2.164*view,h.v-7.91+3.496*view,
   h.u*.132,1.073+.479*view,h.v+5.428,52-6.17*view,10.27)
 }
 function draw(){
  kit.ball(b)
  if(mode==='flight')kit.wake(b,dir>0?0xf5ff8e:C.cream)
  for(const q of [h,rival])kit.gear(q,'racket',q===h?'home':'away',q.racket.k,q.racket.rot)
  if(mode==='flight'&&dir<0){
    const time=clamp((h.v-b.v)/(b.dv||1),0,2)
    const x=clamp(b.u+b.du*time,-5.2,5.2)
    kit.accent(x,.043,h.v,.716,called?C.gold:C.cream)
    if(!hops)kit.ring(bounceU,.031,bounceV,.314,C.cream)
  }
  if((mode==='ready'||mode==='toss')&&serving||dir<0&&mode==='flight'){
    const mark=mode!=='flight'&&serveTo||intent(mode!=='flight',lob||pad.jumpHeld||pad.z<-.439)
    kit.accent(mark.u,.051,mark.v,.671,C.gold)
    kit.pennant(mark.u,.133,mark.v,.53,C.gold)
    if(serving&&(mode==='ready'||mode==='toss')){
      // Draw from the contact point of the impending serve, not the
      // hand at rest. The dashed line clears the canvas net.
      const u=h.u+.076,v=h.v+.279,y=2.302
      const duration=arcTime(v,y,mark.v,true,lob)
      for(let j=1;j<20;j++){
       const t=j/20
       const h=blend(y,b.r,t)+.5*gravity*duration*duration*t*(1-t)
       kit.dot(blend(u,mark.u,t),h,blend(v,mark.v,t),.037+.034*t,j%3===0?C.gold:C.white)
      }
    }
  }
 }
 return {step:tick,draw,b,rival,get mode(){return mode},get dir(){return dir},get tally(){return [us,them]}}
}
