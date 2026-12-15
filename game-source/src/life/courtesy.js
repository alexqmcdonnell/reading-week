// A quick sidestep consists of planted, alternating shoes. Predict the
// crossing point, choose actual empty ground and remember the point on the
// path. The actor and the render rig share the same step fractions.
import {abs,min,max,cos,sin,hypot,clamp} from './walks.js'

function room(g,n,dx,dz){
  const w=g.world
  for(const part of [.24,.5,.75,1]){
    const x=n.x+dx*part,z=n.z+dz*part,y=w.height(x,z)
    if(y<.07||abs(y-n.y)>.27*part+.061||!w.clear(x,z,.32,y))return false
  }
  const x=n.x+dx,z=n.z+dz
  for(const other of g.life?.locals||[]){
    if(other===n||abs(n.y-other.y)>1.54)continue
    const dodge=other.aside
    const u=dodge?dodge.x+dodge.dx:other.x,v=dodge?dodge.z+dodge.dz:other.z
    if((x-u)**2+(z-v)**2<.54)return false
  }
  return true
}

// A path crossing at right angles can mean a step back, or two hurried
// steps forward. Head-on and overtaking passes usually yield sideways.
export function anticipate(g,n,p,d,speed,open){
  if(n.aside||n.mode!=='foot'||p.mode!=='bike'||speed<1.46||p.grounded===false||
    n.outing||n.room||n.onBoard||n.club||n.chatUntil>g.time||n.asideAfter>g.time||
    n.pose==='play'||n.pose==='fish'||n.pose==='garden'||n.highFive||abs(n.y-p.y)>1.52||
    d>speed*1.12+1.57)return false
  const x=n.x-p.x,z=n.z-p.z,c=cos(n.yaw),s=sin(n.yaw)
  const vx=(p.vx||0)/speed,vz=(p.vz||0)/speed
  const front=x*vx+z*vz,side=-x*vz+z*vx
  if(front<.02||abs(side)>2.47)return false
  const u=(p.vx||0)-n.speed*s,v=(p.vz||0)+n.speed*c
  const time=(x*u+z*v)/max(.01,u*u+v*v)
  if(time<0||time>1.066||hypot(x-u*time,z-v*time)>1.16)return false
  if(!open(p,n))return false
  const ground=g.world.height(n.x,n.z)
  if(abs(ground-n.y)>.081)return false
  let direction=abs(side)>.125?Math.sign(side):Math.sign(-vz*c+vx*s)||1
  let shift=0,dx=0,dz=0
  // If we were about to walk in front of someone, simply stopping to
  // let them by may already give them most of the space they need.
  for(const scale of [1,.76,.51]){
    for(let k=0;k<2;k++){
      const sign=k?-direction:direction
      const amount=clamp(1.29-side*sign,.19,1.44)*scale
      if(k&&abs(side)>.38||abs(side+sign*amount)<.62)continue
      dx=-vz*amount*sign;dz=vx*amount*sign
      if(room(g,n,dx,dz)){
        shift=amount
        break
      }
    }
    if(shift)break
  }
  if(!shift)return false
  const localX=dx*c+dz*s,localZ=-dx*s+dz*c
  const lead=abs(localX)>.07?Math.sign(localX):Math.sign(localZ)||1
  const pairs=shift>.76?2:1
  const seconds=clamp(.85*time,.22+pairs*.093,.34+pairs*.185)
  const now=g.time
  n.aside={
    x:n.x,y:n.y,z:n.z,dx,dz,localX,localZ,lead,shift,pairs,seconds,
    start:now,wait:now+max(seconds+.23,time+.14),back:0,
    phase:0,progress:0,left:0,right:0,liftL:0,liftR:0,blendL:0,blendR:0,
    speed:n.speed,run:n.run,stride:n.stride,ground:g.world.height,
    urgency:clamp((speed-3.5)/7,.14,1),bark:false,beat:0
  }
  // Let a passing conversation break naturally, then resume the old route.
  n.engageUntil=-1
  n.interestUntil=now+max(1.25,time+.51)
  n.jumpAside=now+max(seconds+.23,time+.21)
  n.speed=0
  return true
}

function ease(t){
  const a=clamp(t,0,1)
  return a*a*(3-2*a)
}
function shoe(d,i){
  const slot=(i===d.lead?0:1)
  const t=d.phase-slot
  const k=clamp(Math.floor(t/2),0,d.pairs-1)
  const u=clamp(t-k*2,0,1)
  const distance=(k+ease(u))/d.pairs
  const lift=sin(u*Math.PI)
  if(i===1){d.right=distance;d.liftR=lift;d.blendR=ease(t)}
  else{d.left=distance;d.liftL=lift;d.blendL=ease(t)}
}
export function stepAside(g,n){
  const d=n.aside
  if(!d)return false
  if(n.outing||n.mode!=='foot'){
    n.aside=null
    return false
  }
  const t=g.time,p=g.player
  const delay=d.back||d.start
  const duration=d.back?.32+.24*d.pairs:d.seconds
  const fraction=clamp((t-delay)/duration,0,1)
  const ratio=d.back?1-fraction:fraction
  d.phase=ratio*2*d.pairs
  shoe(d,-1);shoe(d,1)
  d.progress=.46*ratio+.27*(d.left+d.right)
  n.x=d.x+d.dx*d.progress;n.z=d.z+d.dz*d.progress
  n.y=d.ground(n.x,n.z)
  const beat=Math.floor(d.phase)
  if(d.beat!==beat&&hypot(n.x-p.x,n.z-p.z)<4.27){
    g.sound('npcstep',n.x,n.z,d.back?.26:.31+.15*d.urgency)
  }
  d.beat=beat
  if(d.back&&fraction>=1){
    n.aside=null;n.asideAfter=t+.66;n.y=d.y
    n.speed=0;n.stride=d.stride
    return true
  }
  if(!d.back&&fraction===1&&t>d.wait){
    if(n.chatUntil>t||hypot(d.x-p.x,d.z-p.z)<1.94&&abs(p.y-d.y)<1.72){
      d.wait=t+.21
      return true
    }
    // Walk the same footprints in the opposite direction to pick up the path.
    d.back=t
    d.speed=0;d.run=0
  }
  return true
}
