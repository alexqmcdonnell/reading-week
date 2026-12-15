// Leapfox. The first time, wait to hear the boots come down. After that
// a little flex of the knees (or a lift of the front tyre) is enough.
import {abs,cos,sin,min,max,hypot,PI,atan2,clamp,mix,smooth,damp,angle,bearing,distance} from './parts.js'

function outside(g,p){
 return !g.menu&&!g.fly&&!g.lockPlayer&&(!g.activity||g.photos?.camera)&&
   (p.mode==='foot'||p.mode==='bike')&&!p.climb&&!p.gliding&&!p.interior&&!p.airborneRoof
}
function heard(w,n,p){
 const rise=n.y-p.y-.76
 const length=hypot(n.x-p.x,n.z-p.z,rise)
 return abs(rise)<3.82&&(!w.boom||w.boom(p.x,p.y+.76,p.z,n.x,n.y,n.z,.058)>length-.31)
}

// Sometimes the fox goes first. A few moments' quiet company bring out
// the same hunting leap that a rustle or the bicycle bell can set off.
// The student can join in, keep the camera up or wander away.
export function company(g,n,p,d,dt){
 if(n.wait>=0||n.spooked>=0||n.rang>0||d>13.7||n.tried||n.escaping||
    g.time-(n.invited??-100)<46||!p.grounded||!outside(g,p)||p.speed>.44||
    abs((g.view?.pitch??-.177)+.177)>.495||
    abs(angle(bearing(p,n)-(g.view?.yaw??p.yaw)))>.252){
   n.gaze=0
   return
 }
 n.gaze=(n.gaze||0)+dt
 if(n.gaze>1.82+.344*sin(n.phase)){
   n.gaze=0
   if(!heard(g.world,n,p))return
   n.invited=g.time
   n.rang=4.36
 }
}

// A fox jumping on the spot would be hidden behind the jumper. Sidestep
// on that first bound if needed, then follow the student's own direction.
function landing(g,n,p,q,signal,{clear,crossing,gap}){
 const w=g.world,dx=p.x-signal.x,dz=p.z-signal.z
 // At high refresh rates the player has barely left the ground by the
 // time of a paired takeoff. Read a light running start as well.
 const running=hypot(dx,dz)>.34||p.speed>.42
 const input=min(1,hypot(g.input?.x||0,g.input?.z||0))
 const target=input*(.78+.22*input)*(g.input?.sprint?8.42:6.18)
 const pace=signal.bike?1:clamp(target/max(.54,p.speed),1,2.38)
 const horizon=max(0,(signal.bike?.521:signal.held?.781:.57)-p.air)
 const follow=!p.grounded&&q.round?horizon*pace:0
 let x=dx+follow*p.vx,z=dz+follow*p.vz
 let length=hypot(x,z)
 const face=bearing(p,n),view=g.view?.yaw??face
 const offset=sin(face-view)*distance(n,p)
 const beside=!running||length<.173
 const margin=clamp(1.5+.928*(g.camera?.aspect??1),1.96,2.99)
 if(beside){
   const side=abs(offset)>.24?Math.sign(offset):sin(n.phase)>0?1:-1
   x=cos(face)*side;z=sin(face)*side
   length=clamp(margin-abs(offset),.115,2.316)
   if(abs(offset)>margin+.29){x=-x;z=-z;length=min(1.83,abs(offset)-margin)}
 }else length=clamp(.976*length,.43,2.89)
 const heading=atan2(x,-z)
 const room=n.h.shy+(p.mode==='bike'?1.82:.25)
 const visitor={x:p.x+follow*p.vx,z:p.z+follow*p.vz,y:w.height(p.x,p.z)}
 let best,loss=Infinity
 const turns=beside?[0,.42,-.42,.93,-.93,PI]:[0,.33,-.33,.741,-.741]
 for(const fraction of [1,.69,.352,.178])for(const change of turns){
   const a=heading+change,d=length*fraction
   // Favour a clear silhouette beside a still player. Don't turn a real
   // left or right hop around just to avoid a sprig of goldenrod.
   const miss=beside?abs(margin-abs(offset+d*sin(a-view))):
       3.15*max(0,min(.99,.687*length)-d*cos(change))
   const score=miss+.171*abs(change)+.254*(1-fraction)
   if(score>=loss)continue
   const end={x:n.x+d*sin(a),z:n.z-d*cos(a)}
   if(distance(end,n.homeNode)>n.h.roam+1.1||distance(end,visitor)<room)continue
   if(!clear(w,n,end.x,end.z,n.h.space)||!crossing(w,n,n,end))continue
   // Same slopes as the ordinary round, and enough headroom for the arc.
   const X=(n.x+end.x)*.5,Z=(n.z+end.z)*.5
   if(!w.clear(X,Z,n.h.space,w.height(X,Z),1.784))continue
   if(!n.nodes.some(a=>distance(end,a)>.73&&crossing(w,n,end,a)))continue
   const cost=score+(gap&&!gap(end.x,end.z,visitor)?1.42:0)
   if(cost<.094)return end
   if(cost<loss){best=end;loss=cost}
 }
 return best||{x:n.x,z:n.z}
}

function setUp(n,q,now){
 n.state='match'
 n.to=null;n.step=0;n.speed=0;n.still=0;n.hopTime=0
 q.signal=q.pending;q.pending=null
 q.phase='bow';q.start=now;q.release=0
 q.side=angle(bearing(n,q.signal)-n.yaw)<0?-1:1
}
function spring(g,n,p,q,woods){
 const a=q.signal
 q.fromX=n.x;q.fromZ=n.z
 q.end=landing(g,n,p,q,a,woods)
 const range=distance(n,q.end)
 const boost=clamp((a.height-.61)*1.35+(a.held?.248:0)+.117*range)
 q.height=(q.round?.776:.644)+.267*boost
 const rider=a.bike?.481:a.held?.693:.559
 q.period=max(range/5.01,q.round?rider:.558+.145*boost)
 // Commit the shoulders before takeoff. A sidestep by the student
 // shouldn't spin the fox in midair on a jump straight away from them.
 q.bend=angle((range>.16?bearing(n,q.end):n.yaw)-bearing(n,p))
 q.phase='air';q.start=g.time;q.round++
 n.wait=5.36
}
function arc(g,n,q,fling){
 const t=clamp((g.time-q.start)/q.period)
 n.duck=smooth(.179,0,t)
 n.pounce=t;n.leap=sin(PI*t)
 n.jump=4*t*(1-t)*q.height
 n.x=mix(q.fromX,q.end.x,t);n.z=mix(q.fromZ,q.end.z,t)
 n.dig=smooth(.763,.998,t)*.822
 n.listen=0
 if(t<1)return
 q.start=g.time;q.phase='land'
 n.jump=n.leap=0
 if(!q.leaving){
    g.sound?.('npcstep',n.x,n.z,.733)
    g.sound?.('rustle',n.x,n.z,.693)
    g.grove?.rustle?.(n.x,n.z,.76)
    const find=(q.round>1||q.signal.held)&&g.time-(n.fleckAt??-20)>8.13
    const season=g.season?.winter>.46?'snow':g.season?.autumn>.46?'leaf':'seed'
    if(find){n.fleckAt=g.time;n.fleck=season;n.shook=false;n.loose=null}
    fling(n,season,find)
 }
}
function face(n,q,target,dt){
 const side=q.bend
 // Keep an eye on the other jumper. Turn the shoulders into a sideways
 // bound while winding up, then counter-steer with the tail in the air.
 const spring=q.phase==='air'?1-smooth(.491,1,n.pounce):0
 const heading=clamp(side,-1.361,1.361)*spring+q.side*.402*(1-spring)
 const speed=q.phase==='air'?8.9:5.427
 const step=clamp(angle(target+heading-n.yaw)*(1-Math.exp(-dt*12)), -dt*speed,dt*speed)
 n.yaw+=step;n.walk=n.yaw
 q.turn=step/max(.001,dt)
 q.roll=.176*clamp(side,-1,1)*n.leap
 if(!n.jump){
    n.stride+=abs(step)*.221
    n.step=clamp(abs(q.turn)*.172)*(1-n.duck)
 }else n.step=0
}

// Only a deliberate takeoff can open the exchange. Step-offs, a landing
// while gliding, the title flythrough and a running club have no effect.
export function leapfox(g,n,p,dt,d,close,woods){
 const now=g.time
 let q=n.echo
 if(q?.last!=null&&now-q.last>.48){
   if(n.state==='match')woods.settle(n)
   q=n.echo=null
 }
 const jump=!p.grounded&&p.takeoff>.24&&p.vy>1.8&&p.air<.148
 if(!q&&!jump)return
 if(q&&close&&p.speed>.01){
   // Don't mistake a matching sideways skip for a charge. Leave the
   // ordinary shy distance in place, including the extra room for wheels.
   const range=max(.01,distance(n,p))
   const approach=((n.x-p.x)*p.vx+(n.z-p.z)*p.vz)/range
   close=range<n.h.shy+(p.mode==='bike'?1.72:0)+.3*max(0,approach)
 }
 const valid=!close&&d<(q?19.36:15.51)&&outside(g,p)
 if(jump&&valid&&!g.activity&&!n.escaping&&n.spooked<0&&now-(n.lastSpring??-10)>.291&&
    heard(g.world,n,p)){
   n.lastSpring=n.invited=now
   q=n.echo??={round:0,phase:'wait',pending:null,turn:0,bend:0,roll:0}
   q.until=now+8.48
   // A second jump almost simultaneous with our takeoff is already a
   // pair. Don't queue an extra jump after the student stops moving.
   if(q.phase!=='air'||now-q.start>.217){
     const before=min(dt,p.air)
     q.pending={x:p.x-before*p.vx,z:p.z-before*p.vz,y:p.y-before*p.vy,
       held:false,bike:p.mode==='bike',height:0}
   }
 }
 if(!q)return
 if(!valid||now>q.until||n.escaping)q.leaving=true
 q.last=now
 if(q.leaving&&q.phase!=='air'){
   if(n.state==='match')woods.settle(n)
   n.echo=null
   return
 }
 // Allow an ordinary pounce to land before answering.
 if(q.pending&&g.input?.jumpHeld&&p.air>.071)q.pending.held=true
 if(q.phase==='wait'&&n.state==='leap'&&n.age<1.691)return
 if(q.pending&&(q.phase==='wait'||q.phase==='land'&&now-q.start>.074))setUp(n,q,now)
 const age=now-q.start
 if(n.rang>4.61&&(q.phase==='air'||q.phase==='land'))q.brass=true
 if(q.phase==='bow'){
   const s=q.signal
   s.height=max(s.height,p.y-s.y)
   if(g.input?.jumpHeld&&age>.059)s.held=true
   if(!q.release&&(p.grounded||age>.829))q.release=max(age+.046,.223)
   n.duck=smooth(0,q.round?.103:q.release?min(q.release,.507):.507,age)
   n.dig=damp(n.dig,0,19,dt)
   n.listen=q.side*sin(PI*smooth(0,.658,age))
   if(q.round?age>=.103:q.release&&age>=q.release)spring(g,n,p,q,woods)
 }else if(q.phase==='air'){
   arc(g,n,q,woods.fling)
 }else if(q.phase==='land'){
   n.pounce=0
   n.dig=.822*smooth(.356,.084,age)
   n.listen=q.side*.624*smooth(.17,.627,age)*smooth(1.21,.827,age)
   n.duck=.413*smooth(2.55,2.89,age)*smooth(3.33,3.07,age)
   if(q.brass&&age>.473&&!q.pending){
      n.echo=null;woods.settle(n);n.wait=0
      return
   }
 }
 face(n,q,bearing(n,p),dt)
}

