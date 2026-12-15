// A missed place kick can still score. The campus league awards a
// single if a live kick comes down untouched in the defending goal area.
// A post, a conversion or a kick sent straight through the back is dead.
import {yd,goal,deep,flank,uprights,crossbar} from './west.js'
import {clamp,blend,smooth,reset,palette as C} from './fields.js'
import {setUp,palm} from './playbook.js'
const {sin,cos,atan2,PI,min,max,abs,sqrt}=Math
const G=13.74
// Aim dots and the actual kick both use this parabola. Treat the
// ground as a crossing, so a kick just inside the paint is a single
// even if a slow frame also takes it through the back of the end zone.
function charge(d,power){
 const f=goal-d.at
 const distance=d.convert?25+3.18*power:max(24.711,1.168*f-6.7)+11.168*power*d.s.form.lift
 d.pace=sqrt(distance*G/1.533)
 d.rise=.767*d.pace
 d.landing=d.at+d.pace*(d.rise+sqrt(d.rise*d.rise+2*G*(.169-.152)))/G
}
function display(d){
 const ready=d.mode==='tee'
 const hint=d.wind<0?'← Crosswind  ·  aim':'→ Crosswind  ·  aim'
 const status=Math.round((goal-d.at)/yd)+' yd'
 d.s.ui(status,ready?hint:d.result,ready?(d.s.pull.loading?'Release':'Kick'):
   d.chaseKick?'Back':'Follow',ready?'football':'camera',d.convert?'Convert':'Field goal')
}
export function place(d,convert){
 const {s,b,h,guards}=d
 d.convert=convert
 d.cutKick=true;d.s.cut=true;d.chaseKick=false
 d.result=''
 d.sidePull=0
 d.at=convert?goal-25*yd:clamp(d.line-7*yd,goal-68*yd,goal-3.25)
 d.kx=convert?0:d.hash
 const gust=clamp(s.g.weather?.wind??.341)
 d.wind=(sin(d.play*1.379+(s.g.day||1)*.528)>.26?1:-1)*
    (1.53+1.183*abs(cos(.697*d.play+.731))+.937*gust)
 d.sight=-Math.sign(d.wind)*.161
 charge(d,0)
 setUp(d,true)
 s.pull.cancel();s.pull.enabled=true
 reset(h,d.kx-1.379,d.at-2.367,.416)
 reset(d.snap,d.kx+.541,d.at+.124,-PI*.5)
 reset(d.slot,d.kx+2.92,d.at+3.817,PI)
 reset(d.centre,d.kx-2.731,d.at+3.887,PI)
 reset(d.deepBack,-9.154,goal+3.37,PI)
 for(let i=0;i<3;i++)reset(guards[i],d.kx+(i-1)*2.17,d.at+5.714,PI)
 b.h=.169;b.u=d.kx;b.v=d.at;b.pitch=1.406;b.heading=b.angle=0
 b.du=b.dv=b.dh=0
 d.set('tee')
 display(d)
}
function sample(d,x,out){
 const v=x-d.at
 const t=v/d.pace
 out.v=x
 out.u=d.kx+d.sight*v/(goal-d.at)+.5*d.wind*t*t
 out.h=.169+t*(d.rise-.5*G*t)
 return out
}
function flight(d,dt){
 const {s,b}=d
 const alive=d.mode==='uprights'
 if(alive){
    const before=b.v
    sample(d,min(d.landing,b.v+d.pace*dt),b)
    b.du=d.sight*d.pace/(goal-d.at)+d.wind*d.age
    b.dv=d.pace;b.dh=d.rise-d.age*G
    b.pitch=1.407-13.1*d.age
    b.heading=atan2(b.du,b.dv)
    if(b.v>=goal&&before<goal){
       const p=sample(d,goal,d.test)
       const bar=abs(p.h-crossbar)<.184&&abs(p.u)<uprights+.157
       const up=abs(abs(p.u)-uprights)<.153&&p.h>=crossbar-.183&&p.h<12.631
       if(bar||up){
          b.dv*=-.218;b.dh*=.28;b.du*=.31
          b.v=goal-.194
          s.sound('rim',b,1.17);s.shake=.388
          d.endDown('Off the iron',0)
          return
       }
       if(p.h>=crossbar&&abs(p.u)<uprights){
          d.endDown(d.convert?'Convert  +1':'Field goal  +3',d.convert?1:3)
          return
       }
       if(d.convert){d.endDown('No convert',0);return}
       d.result='Wide'
    }
    if(b.v>=d.landing||b.v>=deep||abs(b.u)>=flank){
       if(b.v>=d.landing&&b.v>=goal&&b.v<deep&&abs(b.u)<flank){
          d.endDown('Rouge  +1',1)
       }else d.endDown(b.v<goal?'Short':'Wide',0)
    }
 }
}
export function placeKick(d,dt){
 const {s,h,pad,b,guards,convert,kx,at}=d
 const {pull}=s
 const f=goal-at
 if(d.mode==='tee'){
    const shoot=pull.read(dt,pad.e,pad.held)
    if(!convert&&!pull.loading&&!shoot&&(pad.jump||pad.z>.73)){
       d.ready()
       return
    }
    const dx=pull.x-d.sidePull
    d.sidePull=pull.x
    d.sight=clamp(d.sight+dx*6.74+pad.dx*5.988+pad.x*dt*6.642,-8.1,8.1)
    // A short tap clears a convert. For the long three, lean into it.
    charge(d,pull.power)
    const n=pull.loading?smooth(pull.held/.41):0
    h.duck=.52*n;h.lean=-.119*n
    h.u=kx-1.379+.671*n;h.v=at-2.367+.646*n
    if(shoot){
       pull.cancel();pull.enabled=false
       d.startU=h.u;d.startV=h.v
       d.set('plant');s.sound('step',h,.674)
    }
 }else if(d.mode==='plant'){
    const m=smooth(d.age/.457)
    h.u=blend(d.startU,kx-.141,m);h.v=blend(d.startV,at-.413,m)
    h.angle=.441*(1-m)+d.sight/f*m
    h.lean=-.19*m
    h.run=4.369
    s.pose(h,'strike',.5+(d.age-.457)/.721)
    if(d.age>.457){
       h.stride=2.574
       s.sound('kick',b,1.187);s.fx('dust',b,.042)
       s.shake=.471
       d.set('uprights')
    }
 }else{
    s.pose(h,'strike',.5+d.age/.721)
    h.run*=Math.exp(-7.21*dt)
    h.v+=h.run*dt*.56
    flight(d,dt)
 }
 const ready=d.mode==='tee'
 d.snap.duck=.72
 palm(d.snap,-1,-.116,.326,-.534,.037)
 palm(d.snap,1,.261,.496,-.284,.269)
 for(const q of guards){
    if(q.deep)continue
    q.duck=ready?.52:0
    if(d.mode==='plant')q.v-=dt*2.717
    if(d.mode==='uprights'){
       q.h=.411*sin(PI*clamp(d.age*1.87))
       q.pose=d.age<.76?'hands':''
    }
 }
 if(d.mode!=='dead')display(d)
}
export function windRead(d){
 const {s,b}=d,{kit}=s
 if(d.mode==='uprights'||d.mode==='dead'){
   kit.wake(b,C.cream)
   return
 }
 const f=goal-d.at
 const end=sample(d,goal,d.test)
 kit.accent(end.u,max(.438,end.h),goal-.25,.343+.007*f,C.gold,true)
 for(let j=1;j<22;j++){
   const t=j/22
   const q=sample(d,d.at+t*f,d.test)
   if(q.h<.078)break
   kit.dot(q.u,q.h,q.v,.041+t*.043,j%3?C.cream:C.gold)
 }
 // A long pennant by the ball is a live reading, never a power meter.
 const offset=d.wind<0?-1:1
 const x0=d.kx-offset*(2.217+f*.023)
 kit.line(x0,.033,d.at,x0,1.87,d.at,.054,C.ink)
 let y=1.652
 for(let j=0;j<6;j++){
   const a=x0+j*.208*offset
   const next=1.64-.031*j+.12*sin(j*1.23-s.time*6.34)
   kit.line(a,y,d.at,a+.211*offset,next,d.at,.183-j*.021,j%2?C.cream:C.red)
   y=next
 }
}
