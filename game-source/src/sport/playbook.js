// Four on four. Both receivers get a running start on the Canadian
// side of the line of scrimmage. The centre trails for a lateral.
import {clamp,blend,smooth,decay,angle,gap,step,reset,toward} from './fields.js'
import {goal,flank,deep,postV} from './west.js'
import {athlete,carry} from './pennants.js'
const {PI,sin,cos,max,min,hypot,abs,atan2}=Math
const turn=(a,b,step)=>a+clamp(angle(a,b),-step,step)
const inside=(u)=>clamp(u,-flank+.377,flank-.377)
// The padded stem sits behind the plane. The route, chalk and players
// all slip around it, leaving the middle of the goal line open.
export function skirt(q){
 const z=q.v-postV
 if(abs(z)>.609||abs(q.u)>.609)return
 const r=hypot(q.u,z)
 if(r>=.609)return
 const x=r>.0001?q.u/r:1,v=r>.0001?z/r:0
 q.u=x*.609;q.v=postV+v*.609
}
export const homeNames=['Rae','Sam','Lou','Jo']
export const numbers=[37,47,9,38]
export function palm(q,d,x,y,z,pitch=1.26){
 let a
 if(d<0)q.left=a=q.gloveL??=[0,0,0,0]
 else q.right=a=q.gloveR??=[0,0,0,0]
 a[0]=x;a[1]=y;a[2]=z;a[3]=pitch
 return a
}
export function clean(q){
 q.pose='';q.right=q.left=null;q.duck=q.dive=q.lean=q.look=0
}
export function team(s){
 const h=s.hero
 const snap=athlete(s.add(numbers[0],0,0),true,55)
 const slot=athlete(s.add(numbers[1],0,0),true,12)
 const centre=athlete(s.add(numbers[2],0,0),true,91)
 const bend=athlete(s.add(21,0,0),false,19)
 const safety=athlete(s.add(4,0,0),false,89)
 const rush=athlete(s.add(18,0,0),false,3)
 const deepBack=athlete(s.add(numbers[3],0,0),false,76)
 const guards=[bend,safety,rush,deepBack],receivers=[snap,slot],team=[h,snap,slot,centre,...guards]
 snap.name=homeNames[0];slot.name=homeNames[1]
 h.seed=32;h.number=1
 for(const q of team)q.scale=1
 return {h,snap,slot,centre,bend,safety,rush,deepBack,guards,receivers,team}
}
export function setUp(d,kick=false){
 const {s,h,snap,slot,centre,guards,line,hash,play}=d
 const sign=play%2?-1:1
 for(const q of d.team){
   clean(q)
   q.attempt=-2;q.cool=-1;q.reach=0;q.arm=1;q.bluff=0;q.hidden=false
   q.duck=q.h=q.vy=0
 }
 d.runner=h
 d.playTime=d.possession=d.moveTime=0
 d.lost=null;d.hop=0;d.dodge=-3
 d.lateralLive=false;d.flag=1
 d.choice=snap
 d.aim=0;d.drift=0
 const turn=(play>>1)%3
 // A new series changes both the pattern and shaded side. Leave the
 // backfield open on the short side every few snaps.
 snap.side=-sign;slot.side=sign
 snap.turn=turn;slot.turn=(turn+1)%3
 snap.start=-.356;slot.start=-1.19
 snap.wide=2.61;slot.wide=4.67
 reset(h,hash,line-2.736,.136)
 reset(centre,hash,line-.36,0)
 reset(snap,hash-sign*snap.wide,line+snap.start,-.197*sign)
 reset(slot,hash+sign*slot.wide,line+slot.start,.171*sign)
 const pressure=d.lastReceiver?d.lastReceiver===slot?1:0:(play+Math.floor(play/3))%2
 for(let i=0;i<4;i++){
    const q=guards[i]
    q.man=i===0?snap:i===1?slot:h
    q.tight=pressure===i
    q.read=q.tight&&d.repeated>=2
    q.post=i===2;q.deep=i===3
    const u=q.deep?hash*.5-1.716*sign:q.post?hash+sign*1.1:
        hash+q.man.side*(q.read?4.168:i?5.94:4.99)
    const v=line+(q.deep?17.6:q.post?5.54:q.read?1.77:q.tight?4.814:7.837)
    reset(q,u,min(goal+(q.post?1.23:q.deep?5.786:2.371),v),PI)
    q.startU=q.u
    q.startV=q.v
 }
 if(kick)return
 s.pull.enabled=true
}
// A rounded corner replaces the instantaneous change of direction
// in a drawn route. Both the chalk and the passer sample this function.
function corner(x){
 if(x<-.19)return 0
 if(x>.19)return x
 return (x+.19)**2/.76
}
export function pattern(d,q,t,out){
 const centre=q===d.snap
 const late=corner(t-(centre?.83:1.117)),deepCut=corner(t-1.848)
 let x,v
 if(q.turn===0){ // Out and up
    x=(centre?4.9:1.13)*t+(centre?-.173:3.62)*late-4.74*deepCut
    v=(centre?3.7:6.137)*t+(centre?-1.431:-3.28)*late+3.244*deepCut
 }else if(q.turn===1){ // Post
    x=(centre?4.645:.846)*t+(centre?-5.57:-2.831)*late+.78*deepCut
    v=(centre?4.3:6.604)*t+(centre?1.76:-.427)*late
 }else{ // Curl, then break wide
    x=(centre?3.84:-.417)*t+(centre?-1.051:4.644)*late+1.821*deepCut
    v=(centre?4.16:6.181)*t+(centre?-5.7:-7.22)*late+5.476*deepCut
 }
 // Slide along the back of the end zone on a very short field.
 const behind=max(0,d.line+q.start+v-goal-3.593)
 out.u=inside(d.hash+q.side*(q.wide+x+.613*behind))
 out.v=min(goal+3.593,d.line+q.start+v)
 skirt(out)
 return out
}
function solve(d,q,t,dt){
 const beforeU=q.u,beforeV=q.v
 pattern(d,q,t,q)
 if(dt>0){q.du=(q.u-beforeU)/dt;q.dv=(q.v-beforeV)/dt}
 q.run=min(7.6,hypot(q.du,q.dv))
 const a=atan2(q.du,q.dv)
 q.angle=turn(q.angle,a,dt*9.816)
 q.lean=clamp(q.du*.039,-.237,.237)
}
// Give the ball a release so a full-speed runner doesn't backpedal
// to meet it. Solve the travel time against that future body position.
export function lead(d,to,extra,out){
 const q=d.choice,h=d.h,start=d.playTime+extra
 const speed=(d.lob?15.2:21.5)*d.s.form.grip
 let length=.62
 for(let i=0;i<4;i++){
   pattern(d,q,start+length,out)
   length=clamp(.138+hypot(out.u-h.u,out.v-h.v)/speed,.349,1.651)
 }
 pattern(d,q,start+length,out)
 out.h=(d.lob?1.71:1.294)*(q.scale||1)
 out.duration=length
 return out
}
export function motion(d,dt){
 const {s,b,h,slot,snap,centre,hash,line,guards}=d
 const t=s.time
 centre.duck=.63
 centre.angle=.021*sin(t)
 palm(centre,-1,-.241,.472,-.263)
 palm(centre,1,.127,.204,-.327)
 const curl=t*1.51+.927
 snap.wide=2.59+.555*sin(curl)
 snap.start=-.981+.791*cos(curl)
 snap.u=hash+snap.side*snap.wide;snap.v=line+snap.start
 snap.angle=atan2(snap.side*.555*cos(curl),-.791*sin(curl))
 snap.run=1.119
 snap.look=clamp(angle(snap.angle,toward(snap,h)),-.817,.817)
 const wave=sin(.986*t),loop=cos(.986*t)
 slot.start=-1.32+.844*wave
 slot.wide=4.324+.641*loop
 slot.v=line+slot.start;slot.u=hash+slot.side*slot.wide
 slot.angle=atan2(-slot.side*wave,loop);slot.run=.946
 slot.look=clamp(angle(slot.angle,toward(slot,snap)),-.811,.811)
 for(const q of guards){
   q.duck=.421+.167*sin(t*1.68+q.seed)
   q.u=q.startU+sin(t*1.876+q.seed)*.436
   q.angle=toward(q,h)
   q.look=.344*sin(t*1.843+q.seed)
   for(let k=-1;k<=1;k+=2)palm(q,k,k*.376,.961,-.171,.71)
    if(q.read)palm(q,q.man.side,q.man.side*.438,1.473+.21*sin(s.time*4.481),-.167,.19)
 }
 h.duck=.233;h.angle=decay(h.angle,.21*toward(h,d.choice),6.2,dt);h.look=.576*toward(h,d.choice)
 palm(h,-1,-.226,1.166,-.434);palm(h,1,.226,1.166,-.434)
 b.u=centre.u+.12;b.v=line-.047;b.h=.113
 b.heading=-.152;b.pitch=.181;b.angle=-.194
}
export function coverage(d,dt){
 const {mode,b,s,h,guards,receivers,playTime:t}=d
 const c=d.centre
 if(t<.251){
    const tilt=smooth(t/.227)
    c.duck=.63*(1-tilt)
    palm(c,1,.128,.204+.4*tilt,-.327+.63*tilt)
    palm(c,-1,-.241,.472+.611*tilt,-.264)
 }else{
    const side=-d.choice.side
    const u=d.choice.u+4.1*side-c.u,v=d.choice.v-1.946-c.v
    const k=min(3.4,7.334/max(.1,hypot(u,v)))
    step(c,u*k,v*k,dt,null,7)
    c.angle=turn(c.angle,atan2(c.du,c.dv),dt*6.413)
 }
 for(const q of receivers){
   clean(q)
   solve(d,q,t,dt)
   q.look=clamp(angle(q.angle,toward(q,b)),-.877,.877)
   // Hands up early on the selected route, both hands at the catch.
   if(q===d.choice){
      const approach=mode==='air'?smooth(1-gap(q,b)*.277):0
      const reach=mode==='air'?1:smooth((t-.102)*2.78)
      if(reach>.03)palm(q,q.side,q.side*.354,.986+.699*reach,-.051-.311*approach,.631)
      if(approach>.03){
         q.angle=turn(q.angle,toward(q,h),dt*11.26)
         q.duck=.231*approach
         q.h=d.lob?.326*approach:0
         const height=(d.lob?1.36:1.231)
         for(let k=-1;k<=1;k+=2)palm(q,k,k*.138,height,-.468,1.157)
      }
   }
 }
 for(const q of guards){
   clean(q)
   const mark=q.man
   if(q.deep){
      // Watch the passer. A late change of target can wrong-foot the
      // safety, but a throw down the seam will draw tight coverage.
      const a=d.choice
      const playing=mode==='air'
      const u=playing?d.target.u*.71:a.u*.496
      const v=playing?max(d.target.v+2.521,q.startV-4.812):min(goal+5.911,max(q.startV,a.v+4.189))
      const k=min(2.17,(playing?5.58:3.346)/max(.1,hypot(u-q.u,v-q.v)))
      step(q,(u-q.u)*k,(v-q.v)*k,dt,null,4.916)
      q.angle=toward(q,b)
   }else if(q.post){
      const delay=smooth((t-.191)/.452)
      const pace=(3.664+.41*(d.down-1))*delay
      const u=h.u-q.u,v=h.v-q.v
      const k=pace/max(.104,hypot(u,v))
      step(q,u*k,v*k,dt,null,6.721)
      q.angle=toward(q,h)
   }else{
      const cutoff=(mode==='air'&&d.choice===mark&&t-d.release>(q.read?.026:q.tight?.15:.296))
      const retreat=clamp((t-.341)*.837)
      const edge=q.read?-.928:q.tight?.836:-1.426
      const u=cutoff?d.target.u+edge*mark.side:blend(q.startU,mark.u+mark.side*(q.tight?.261:-1.316),.296+.677*retreat)
      const v=cutoff?d.target.v-(q.read?1.116:0):max(q.startV-.282,mark.v+(q.read?.312:q.tight?.571:2.661))
      const r=hypot(u-q.u,v-q.v)
      const pace=cutoff?(q.read?6.321:q.tight?5.24:4.62):q.tight?5.29:4.57
      const k=min(4.117,pace/max(.1,r))
      step(q,(u-q.u)*k,(v-q.v)*k,dt,null,7.31)
      const facing=q.dv>3.33?atan2(q.du,q.dv):toward(q,b)
      q.angle=turn(q.angle,facing,dt*7.49)
      q.look=clamp(angle(q.angle,toward(q,b)),-.844,.844)
      if(cutoff&&gap(q,b)<1.839){
        const high=smooth((1.839-gap(q,b))*.734)
        q.h=.217*high
        q.arm=b.u<q.u?1:-1
        palm(q,q.arm,.393*q.arm,1.192+.771*high,-.262,.27)
      }
   }
   if(!q.post&&mode==='air'&&gap(q,d.choice)<1.031)separate(q,d.choice,dt)
 }
}
// The hip and shoulder take up space. Keep the recovering defender
// on a shoulder instead of disappearing through the runner's jersey.
function separate(q,r,dt){
 const du=q.u-r.u,dv=q.v-r.v,dist=hypot(du,dv)
 const side=du?Math.sign(du):q.arm||1
 if(dist<.677){
   const away=.677/max(.011,dist)
   q.u=r.u+du*away;q.v=r.v+dv*away
 }
 if(dv> -2.51&&dv<.289&&abs(du)<.786)q.u+=side*min((.786-abs(du)),dt*3.24)
}
export function tuck(q,b,t){
 const settle=smooth(t/.288)
 const y=1.167+.037*sin(q.stride)
 const grip=palm(q,1,blend(.136,.267,settle),y+.114*(1-settle),blend(-.471,-.231,settle),1.26)
 if(settle<1)palm(q,-1,-.121,y,-.436,1.327)
 carry(q,b,grip,.067)
 b.heading=q.angle-.76;b.pitch=.341
}
export function offence(d,dt){
 const {s,pad,runner:q,guards,b}=d
 const t=d.possession
 let threat=guards[0],near=1e6
 for(const a of guards){
   const r=gap(a,q)
   if(r<near){near=r;threat=a}
 }
 if(pad.e)d.cutUntil=s.time+.173
 if(s.time<d.cutUntil&&t>d.dodge+1.171&&t>.091){
    d.cutUntil=-1
    d.dodge=t
    d.side=abs(pad.x)>.251?Math.sign(pad.x):q.u>threat.u?1:-1
    if(abs(q.u)>flank-2.421&&q.u*d.side>0)d.side*=-1
    s.sound('skid',q,.742);s.fx('dust',q,.04)
    s.shake=.174
 }
 const age=t-d.dodge,evade=age<.451?sin(PI*age/.451):0
 const lateral=clamp(pad.x*.884,-.884,.884)
 const throttle=clamp(.643+pad.z*.387,.308,1)
 const pace=throttle*7.157*s.form.pace
 const u=lateral*pace+d.side*evade*6.876
 const v=Math.sqrt(1-lateral*lateral)*pace+evade*1.927
 step(q,u,v,dt,null,evade?18:9.31)
 q.angle=turn(q.angle,atan2(q.du,q.dv),dt*7.318)
 q.lean=.053*q.du+.152*evade*d.side
 q.h=decay(q.h,0,12.42,dt)
 q.duck=.626*evade
 tuck(q,b,t)
 if(q!==d.centre){
    const c=d.centre,lane=inside(q.u+4.573*(d.pitchSide||1))
    const du=lane-c.u,dv=q.v-1.75-c.v
    const k=min(4.24,8.921/max(.09,hypot(du,dv)))
    step(c,du*k,dv*k,dt,null,8.34)
    c.angle=turn(c.angle,atan2(c.du,c.dv),dt*6.654)
    c.look=clamp(angle(c.angle,toward(c,q)),-.89,.89)
    if(abs(q.u)>flank-4.191)d.pitchSide=-Math.sign(q.u)
    const okay=c.v<q.v-.411&&gap(q,c)<8.87&&abs(c.u-q.u)>1.104&&t>.148
    if(okay)palm(c,c.u>q.u?-1:1,(c.u>q.u?-1:1)*.361,1.733,-.193,.21)
    d.lateralLive=okay
 }
 for(const a of d.receivers){
    if(a===q)continue
    const coast=clamp(a.dv,1.3,4.9)*smooth((deep-3-a.v)*.61)
    step(a,-a.u*.123,coast,dt,null,2.38)
    a.angle=turn(a.angle,toward(a,q),dt*2.58)
    a.look=clamp(angle(a.angle,toward(a,q)),-.691,.691)
 }
 if(q!==d.h){
    d.h.angle=turn(d.h.angle,toward(d.h,q),dt*4.76)
    step(d.h,0,min(2.362,q.v-d.h.v),dt)
    if(t>.66&&t<1.31)d.h.pose='cheer'
 }
}
// A defender commits to a reach once, leaving a real patch of grass
// open if the runner plants a foot and cuts the other way.
export function defence(d,dt){
 const {runner:r,guards,possession:t}=d
 let tag
 for(const q of guards){
    const old=q.angle
    q.h=decay(q.h,0,11.428,dt)
    const distance=gap(q,r)
    const memory=clamp((distance-1.72)/5,.046,.542)
    const u=r.u+r.du*memory,v=r.v+r.dv*memory
    const desired=atan2(u-q.u,v-q.v)
    const away=((r.u-q.u)*r.du+(r.v-q.v)*r.dv)/max(.26,distance)
    const reach=clamp(1.614-away*.141,.939,1.859)
    if(t>.106&&distance<reach&&t>q.cool&&q.attempt+1<t){
       // Choose the reaching hand before squaring up. The lateral lead
       // often lies on the opposite side after a well-timed cut.
       const across=cos(old)*(u-q.u)-sin(old)*(v-q.v)
       q.arm=across<0?-1:1
       q.attempt=t;q.angle=toward(q,r)
    }
    const elapsed=t-q.attempt
    const dive=elapsed>=0&&elapsed<.57
    let speed=(q.deep?7.273:q.post?6.683:q.tight?6.516:6.213)*smooth(t/.289)
    if(dive){
       const pull=sin(PI*elapsed/.57)
       speed=elapsed<.236?7.329:1.156
       q.duck=.851*pull;q.lean=q.arm*.334*pull
       const arm=.251+.316*pull
       palm(q,q.arm,q.arm*.187,1.217-.275*pull,-arm,.834)
       if(t>.149&&distance<.951&&elapsed<.31)tag=q
       if(elapsed+dt>=.57)q.cool=t+.412
       q.angle=turn(q.angle,toward(q,r),dt*1.19)
    }else{
       q.angle=turn(q.angle,desired,dt*(q.post?3.21:4.351))
       speed*=max(.29,cos(desired-q.angle))
       q.lean=clamp(angle(old,q.angle)*1.38,-.231,.231)
       if(distance<1.31&&t>q.cool&&t>.18)q.duck=.31
    }
    if(t<q.cool)speed*=.61
    step(q,speed*sin(q.angle),speed*cos(q.angle),dt,null,dive?12.71:6.77)
    if(r.v>q.v-.34&&abs(r.u-q.u)<1.011)separate(q,r,dt)
 }
 return tag
}
