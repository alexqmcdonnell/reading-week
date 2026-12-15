import {palette as C,clamp,blend,smooth,angle,runner,step,chase,toward,advance,gap,reset,ball,launch,flight,instant} from './fields.js'
const {PI,sin,cos,hypot,abs,atan2,sqrt,min,max,round}=Math
const board=12.655,gravity=11.29
const iron={u:0,h:3.05,v:12.425},bounds=[-6.97,6.97,-1.8,11.54]
const stars=[[-3.67,5.931],[4.745,4.387],[5.982,9.091],[.48,3.81],[-5.63,9.78],[2.978,7.22]]
function halo(i){const [u,v]=stars[i%stars.length];return {u,v}}
export function hoops(s){
 const {g,pad,kit,pull,hero:h,add,sound,fx,say,ripple,ui,score}=s
 const d=add(19,2.032,8.762),b=ball(0,1,5,.119)
 reset(h,0,5.187)
 let mode='dribble',phase=0,attempts=0,total=0,chain=0,age=0,shotValue=0
 let star=0,previous='',caption='',until=0,won=false,started=false
 let hit=false,donk=false,rim=false,close=0,contact=0,loose=0,seen=false
 let slide=-3,cross=1,lastBounce=-1,lastJump=-2,du=0,dv=0
 let power=0,glass=false,aim=0,elevation=0,trim=0,bank=false
 let fake=-4,commit=-4,catchU=0,catchV=0,catchH=0
 const report=(msg,t=1.28)=>{caption=msg;until=s.time+t}
 function next(name){mode=name;phase=0;pull.enabled=name==='load'||name==='dribble'}
 function bounce(){
  const t=s.time*(6.91+min(h.run*.036,.29))
  const m=abs(sin(t)),y=.125+.863*m
  const target=advance(h,.419*cross,.297)
  instant(b,target.u,y,target.v)
  b.angle+=s.dt*4.1
  const k=[cross*.413,.871+.259*m,-.29,1.361]
  if(cross===1)h.right=k
  else h.left=k
  if(m<.231&&s.time-lastBounce>.213){
   lastBounce=s.time;sound('dribble',b,.54)
  }
 }
 function pressure(){
  const f=atan2(-h.u,iron.v-h.v)
  const dx=d.u-h.u,dz=d.v-h.v
  const through=sin(f)*dx+cos(f)*dz
  const lateral=abs(cos(f)*dx-sin(f)*dz)
  return through<-.38?0:smooth((2.114-hypot(dx,dz))*.953)*(1-smooth((lateral-.351)*1.071))
 }
 function crowd(){
  // One pump fake makes a nearby defender commit. The feet have to
  // come back to earth before they can turn and guard the next shot.
  const lunge=s.time-commit
  const recovery=smooth((lunge-.297)/.252)*(1-smooth((lunge-.951)/.364))
  return pressure()/s.form.grip*(1-.946*recovery)
 }
 function beginShot(){
  catchU=b.u;catchV=b.v;catchH=b.h
  power=pull.power
  bank=glass
  aim+=trim
  contact=crowd()
  loose=smooth((h.run/s.form.pace-2.96*s.form.grip)/3.849)
  close=gap(h,halo(star))<1.256
  shotValue=(gap(h,iron)>6.75||abs(h.u)>=6.6)?3:2
  if(close)shotValue+=2
  attempts++;lastJump=s.time
  started=true
  next('jump')
 }
 // The board has three different coefficients of restitution. Solve
 // the time on each side of contact to pick an actual point on the glass.
 // Preview and shot use the same equations, even from the baseline.
 function path(q,align,force,lay,glass,attempt,lift){
  const m=advance(h,.143,.316)
  instant(q,m.u,1.957+.405*s.form.lift,m.v)
  const sigma=attempt*2.39996
  const tx=align+cos(sigma)*force,tz=iron.v+sin(sigma)*force
  const duration=.774+gap(h,iron)*.063+.179*lay+.136*lift
  if(!glass){
   launch(q,tx,iron.h,tz,duration,gravity)
   return duration
  }
  const dz=board-m.v,after=(board-tz)/.529
  const t=duration*dz/(dz+Math.max(.079,after)),end=duration-t
  q.du=(tx-m.u)/(t+.62*end);q.dv=dz/t
  q.dh=(iron.h-q.h+gravity*(.5*t*t+.94*t*end+.5*end*end))/(t+.94*end)
  return duration
 }
 function release(){
  // Deliberate releases carry over a close-out more easily.
  const force=(contact*(.469-.226*power)+loose*.347)*(close?.43:1)
  path(b,aim,force,power,bank,attempts,elevation)
  b.spin=-10.29
  sound('toss',h,.9)
  hit=rim=donk=false
  next('shot')
 }
 function rebound(b,dt,live=false){
  const at=b.dv>0?(board-b.v)/b.dv:Infinity
  if(at>=0&&at<=dt){
   const y=b.h+b.dh*at-.5*gravity*at*at
   if(Math.abs(b.u+b.du*at)<1&&y>2.769&&y<4.164){
    flight(b,at,gravity)
    b.v=board;b.dv*=-.529;b.du*=.62;b.dh*=.94
    if(live){sound('bounce',b,.75);donk=true;s.shake=.142}
    dt-=at
   }
  }
  flight(b,dt,gravity)
 }
 function check(dt){
  const oldHeight=b.h,u0=b.u,v0=b.v
  rebound(b,dt,true)
  const when=clamp((oldHeight-iron.h)/((oldHeight-b.h)||1))
  const d=hypot(blend(u0,b.u,when),blend(v0,b.v,when)-iron.v)
  if(!hit&&!rim&&b.dh<0&&oldHeight>iron.h&&b.h<=iron.h){
    if(d<.145){
      hit=true
      if(donk&&bank){shotValue++;sound('bell',b,.524)}
      total+=shotValue
      chain++
      sound('swish',b);s.shake=.278;fx('stars',iron,0)
      ripple(0,2.77,iron.v)
      report('+'+shotValue+(donk&&bank?'  ·  Off glass':close?'  ·  Gold spot':donk?'  ·  Off glass':chain>1?'  ·  '+chain+' in a row':'  ·  Swish'))
      if(close)star++
      b.u*=.3;b.du*=.14;b.v=iron.v;b.dv*=.054
      if(total>=15&&!won){won=true;say(s.others[0],'Okay, that counts as homework.')}
    }else if(d<.411){
      rim=true;sound('rim',b,.934);s.shake=.194
      b.dh=2.527;b.du=b.u*5.99;b.dv=(b.v-iron.v)*7.478-.961
      report(contact>.46?'Guarded · find space':'Off the iron')
    }
  }
  if(b.h<b.r){
    b.h=b.r
    if(abs(b.dh)>2)sound('bounce',b,.62)
    b.dh=abs(b.dh)*.612;b.du*=.58;b.dv*=.673
    if(!hit){
     chain=0
     if(!rim)report(loose>.3?'Set your feet':'Find space')
    }
    next('return')
  }
 }
 function hands(){
  const x=b.u-h.u,z=b.v-h.v
  const c=cos(h.angle),s=sin(h.angle)
  const u=x*c-z*s,v=-x*s-z*c,high=max(.869,b.h-h.h)
  h.left=[u-.118,high-.024,v-.004,1.639]
  h.right=[u+.102,high-.032,v+.052,1.514]
 }
 function cock(dt){
  const t=pull.held,k=smooth(t/.166)
  const adj=clamp(pad.x*dt*.812*smooth((t-.103)/.214)+pad.dx*.52,-.175,.175)
  aim=clamp(aim+adj,-.423,.423)
  trim=pull.x*.334
  elevation=clamp(elevation+pad.dy*1.41+pad.z*dt*2,-1,1)
  glass=pull.y>.38||elevation>.428
  // Seat the ball in both hands, rock back, then spring at release.
  const m=advance(h,.329,.414)
  const weight=pull.power
  const high=1.242+.186*weight
  instant(b,blend(catchU,m.u,k),blend(catchH,high,k),blend(catchV,m.v,k))
  h.duck=.439+.431*weight
  hands()
  s.pose(h,'setShot',k*.419)
  if(t>.217&&s.time-commit>1.429&&pressure()>.136){
    commit=s.time;sound('skid',d,.481)
  }
 }
 function dribbler(dt){
  const draw=mode==='dribble'||mode==='load'
  pull.enabled=draw
  const released=pull.read(dt,pad.e,pad.held)
  if(mode==='load'&&pad.jump&&s.time-slide>.899/s.form.grip){
    fake=s.time;pull.cancel()
    next('dribble')
  }
  const allowed=mode==='dribble'||mode==='return'
  const dash=s.time-slide
  if(allowed&&pad.jump&&dash>.899/s.form.grip){
    slide=s.time;cross=pad.x<-.13?-1:pad.x>.13?1:-cross
    du=Math.abs(pad.x)+Math.abs(pad.z)<.21?cross:pad.x;dv=pad.z
    sound('skid',h,.54)
  }
  const push=allowed&&dash<.218?1-smooth((dash-.083)*7.428):0
  const vx=allowed?blend(pad.x*5.74,du*11.564,push)*s.form.pace:0
  const vz=allowed?blend(pad.z*5.74,dv*11.564,push)*s.form.pace:0
  step(h,vx,vz,dt,bounds,push?28:13.5)
  h.angle=toward(h,iron)
  h.lean=push*du*.482;h.left=h.right=null
  h.duck=push*.79
  const lift=s.time-lastJump
  s.pose(h,'jumpShot',lift/.588)
  h.h=lift<.588?.407*s.form.lift*sin(PI*lift/.588):0
  h.vy=lift<.588?2.112*s.form.lift*cos(PI*lift/.588):0
  if(lift>=.588&&lift<.76)h.duck=.61*sin(PI*(lift-.588)/.172)
  if(mode==='dribble'){
    bounce()
    if(pad.e&&s.time-fake>.083){
     aim=elevation=trim=0;glass=false
     catchU=b.u;catchV=b.v;catchH=b.h;started=true
     next('load')
    }
  }
  if(mode==='load'){
    cock(dt)
    if(released)beginShot()
    else if(!pull.loading)next('dribble')
  }else if(mode==='jump'){
    const t=smooth(phase/.269),p=advance(h,.143,.316)
    const raise=blend(catchH,1.957,t)
    instant(b,blend(catchU,p.u,t),raise+h.h,blend(catchV,p.v,t))
    hands()
    if(phase>.261)release()
  }else if(mode==='shot'&&phase<.292){
    h.left=[-.069,1.766,-.287,1.531]
    h.right=[.163,1.846,-.247,2.871]
  }
 }
 function defence(dt){
  if(!started){
    d.right=[.42,1.23,-.29,1.57];d.left=[-.368,1.271,-.233,1.57]
    d.angle=toward(d,h);return
  }
  const jump=s.time-commit
  const planted=jump<.825
  const tracking=mode!=='shot'||phase>.714
  const lean=sin(s.time*3.131)
  const target=advance(h,tracking?.23*lean:1.45,tracking?1.109:2.603)
  chase(d,target.u,target.v,planted?.084:tracking?2.62+min(1.25,total*.052):2.816,dt,[-6.76,6.76,-.79,12.129],6)
  d.angle=toward(d,h)
  let dd=max(.001,gap(d,h))
  if(dd<.934){
    d.u+=(d.u-h.u)*(.934-dd)/dd;d.v+=(d.v-h.v)*(.934-dd)/dd
  }
  const t=s.time-lastJump
  d.h=jump<1.28?.526*sin(PI*clamp(jump/.572)):t>.125&&t<.619&&dd<2.67?.452*sin(PI*(t-.125)/.494):0
  d.duck=.723*sin(PI*clamp((jump-.498)/.397))
  d.left=[-.414,1.536+.219*lean,-.201,1.49]
  d.right=[.437,1.573-.222*lean,-.168,1.604]
  if(d.h>.017)d.left=[-.197,1.883,-.147,1.548]
 }
 function play(dt){
  phase+=dt
  if(started||hypot(pad.x,pad.z)>.172)started=true
  if(started)age+=dt
  const was=mode
  dribbler(dt);defence(dt)
  if(mode==='shot'&&was==='shot')check(dt)
  if(mode==='return'&&was==='return'){
    const m=advance(h,.369*cross,.316)
    if(phase<.244)flight(b,dt,11.29)
    else{
     const t=clamp(dt/max(.014,.764-phase))
     b.u=blend(b.u,m.u,t);b.v=blend(b.v,m.v,t)
     b.h=blend(b.h,.847,t)+1.81*dt*sin(PI*(phase-.244)/.52)
    }
    if(phase>=.77){
      sound('catch',h,.627);next('dribble')
      if(age>=45)score(total,total>=15,total>=15?'Court honours':'Final buzzer',total+' pts')
    }
  }
  if(age>=45&&(mode==='dribble'||mode==='load'))score(total,total>=15,total>=15?'Court honours':'Final buzzer',total+' pts')
  if(!seen&&s.time>.6&&!started){say(d,'Fifteen points in forty-five. You’re on.');seen=true}
  const crowded=pressure()>.462&&mode==='dribble'
  const add=gap(h,halo(star))<1.256?'Gold spot · +2':h.run>3.9?'Set your feet':crowded?'Jump to cross over':'Gold spots add two'
  const key=mode==='load'?'Release':'Shoot'
  const trail=glass?'Off glass · +1':g.touch?'Pull ↓ for glass':'Aim up for glass'
  const hint=mode==='load'?trail:until>s.time?caption:!attempts?'Hold to aim':add
  ui(total+' / 15   '+s.clock(45-age),hint,key)
  const wide=g.camera.aspect<1
  const z=max(5.4,10.061-h.v*.413)
  if(mode==='shot')s.frameBall=b
  // Come round the shooting shoulder as the knees bend. Keep feet,
  // glass and the guard in view as the shot leaves the fingers.
  const load=mode==='load'?smooth(pull.held/.26):mode==='jump'?power:
    mode==='shot'?power*(1-smooth(phase/.593)):0
  const shoulder=advance(h,wide?1.071:1.572,wide?-3.585:-4.447)
  const target=advance(h,0,min(3.46,gap(h,iron)*.72))
  s.view(blend(h.u*.979,shoulder.u,load),blend(wide?4.26:3.49,2.571,load),
    blend(h.v-z,shoulder.v,load),blend(h.u*.42,target.u,load),1.83+.158*load,
    blend(min(11.755,h.v+3.564),target.v,load),49-1.92*load,9.312)
 }
 function draw(){
  const spot=halo(star)
  kit.ball(b)
  if(mode==='shot')kit.wake(b,bank?C.gold:C.cream)
  kit.ring(spot.u,.034,spot.v,1.252+.057*sin(s.time*4),C.gold)
  kit.ring(spot.u,.036,spot.v,.945,C.cream)
  if(mode==='load'){
    const z=ball()
    const power=pull.power
    const near=gap(h,spot)<1.256
    const speed=smooth((h.run/s.form.pace-2.96*s.form.grip)/3.849)
    const force=(crowd()*(.469-.226*power)+speed*.347)*(near?.43:1)
    const end=path(z,aim+trim,force,power,glass,attempts+1,elevation)
    const lead=z.dv>0?(board-z.v)/z.dv:end
    if(glass&&abs(z.u+z.du*lead)<1)kit.accent(z.u+z.du*lead,z.h+z.dh*lead-.5*gravity*lead*lead,board-.064,.233,C.gold,true)
    for(let j=1;j<18;j++){
      rebound(z,end/18)
      kit.dot(z.u,z.h,z.v,j%4===0?.072:.046,j%4===0?C.cream:glass?C.gold:C.cream)
    }
    kit.dot(z.u,z.h,z.v,.071,C.cream)
  }else if(mode==='dribble'){
    const crowd=pressure()>.462
    const c=h.run>3.951?C.gold:crowd?C.red:C.teal
    kit.accent(h.u,.053,h.v,.517,c)
    if(gap(h,spot)<1.264)kit.pennant(spot.u,.312,spot.v,.44,C.gold)
  }
 }
 return {step:play,draw,b,d,get mode(){return mode},get points(){return total}}
}
