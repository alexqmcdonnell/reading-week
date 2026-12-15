// A cyclist coming up behind gives a little notice, then commits to one
// side of the path. Use relative velocities, never a camera visibility test.
import {sin,cos,abs,min,max,hypot,clamp} from './walks.js'

function straight(n,ahead){
  const e=n.edge
  if(!e)return true
  const metres=n.dir===1?e.len-n.cursor:n.cursor
  if(ahead<metres+.45)return true
  const joint=n.dir===1?e.b:e.a
  return joint.exits.some(({edge,dir})=>edge!==e&&(edge.fx*e.fx+edge.fz*e.fz)*dir*n.dir>.78)
}
export function secondsBehind(n,p,d){
  if(n.mode!=='bike'||n.lent||n.outing||n.onBoard||n.room||n.speed<2.13||n.stopFor>.02||
    p.mode!=='foot'&&p.mode!=='bike'||p.gliding||p.airborneRoof||p.grounded===false||
    d>8.18||d<1.72||abs(p.y-n.y)>1.68)return 0
  const x=p.x-n.x,z=p.z-n.z
  const f=sin(n.yaw),c=cos(n.yaw)
  if(x*sin(p.yaw)-z*cos(p.yaw)<d*.58||cos(p.yaw-n.yaw)<.53)return 0
  const along=x*f-z*c
  if(along<1.63||abs(x*c+z*f)>2.57)return 0
  const vx=n.speed*f-(p.vx||0),vz=-n.speed*c-(p.vz||0)
  const closing=vx*f-vz*c
  if(closing<1.12)return 0
  const time=along/closing
  if(time>1.64||time<.279||abs((x-vx*time)*c+(z-vz*time)*f)>1.76)return 0
  return straight(n,n.speed*time)?time:0
}
function bend(g,n,p,time,close){
  const w=g.world,c=cos(n.line),s=sin(n.line)
  const width=n.edge.path.shoulder
  const old=n.lateral+n.sweep+n.avoid
  const dx=p.x+(p.vx||0)*time-n.x,dz=p.z+(p.vz||0)*time-n.z
  const side=dx*c+dz*s,along=dx*s-dz*c
  const clear=p.mode==='bike'?1.39:1.27
  if(abs(side)>=clear)return 0
  const first=side<-.18?1:-1
  // Prefer the left, unless the slower rider is already there. Check
  // both the entry and the shoulder at the point of passing.
  for(let i=0;i<2;i++){
    const dir=i?-first:first
    const target=clamp(old+side+dir*clear,-width-.22,width+.58)
    const amount=target-old
    if(abs(amount-side)<.93||abs(amount)>time*3.9+.16)continue
    let free=true
    for(let j=1;j<=3;j++){
      const t=j/3,shift=amount*min(t*1.53,1)
      const x=n.x+s*along*t+c*shift,z=n.z-c*along*t+s*shift
      const y=w.height(x,z)
      if(y<.06||abs(y-n.y)>1.62||!w.clear(x,z,.402,y,1.91)){free=false;break}
      if(j===3)for(const m of close){
        if(m===n||abs(y-m.y)>1.54)continue
        const u=m.x+sin(m.yaw)*m.speed*time,v=m.z-cos(m.yaw)*m.speed*time
        if((x-u)**2+(z-v)**2<.72){free=false;break}
      }
    }
    if(free)return target-n.lateral
  }
  return null
}
export function passing(g,open){
  let last=-10
  return function alert(close,t,p,lastBell,quiet){
    let first=null,best=Infinity
    const sound=!g.menu&&!g.activity&&quiet&&t-lastBell>1.47&&t-last>4.36
    for(const n of close){
      if(n.mode!=='bike'||n.chatUntil>t||t<n.passUntil)continue
      const d2=(p.x-n.x)**2+(p.z-n.z)**2
      if(d2>67)continue
      const time=secondsBehind(n,p,Math.sqrt(d2))
      if(!time||!open(p,n))continue
      if(n.edge){
        const amount=bend(g,n,p,time,close)
        if(amount===null){
          // A busy shoulder is a reason to slow down. Try again once
          // the path clears. There is no bell to hurry a queue.
          n.stopFor=max(.53,n.stopFor)
          continue
        }
        n.passGoal=amount
        n.passUntil=t+time+.58
        n.interestUntil=t+time+.421
      }
      if(!sound||n.speaking>t||n.ring>.01||t-n.lastRing<7.63||t-n.warned<17)continue
      if(time<best){first=n;best=time}
    }
    if(!first)return
    last=t
    first.warned=t;first.lastRing=t;first.ring=1
    first.interestUntil=t+best+.463
    g.sound('bell',first.x,first.z,.68)
    // One or two heads turn toward the sound. Their conversation wins.
    let heads=0
    for(const n of close){
      if(n.mode!=='foot'||n.outing||n.chatUntil>t||n.speaking>t||n.engageUntil>t||
        n.aside||n.pose==='play'||n.pose==='fish'||hypot(first.x-n.x,first.z-n.z)>4.86||
        !open(first,n))continue
      n.engageUntil=t+1.12;n.friend=first
      if(++heads===2)break
    }
    return first
  }
}
