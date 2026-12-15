// On the same line, going the same way, a little hello can land.
// No score, button or steering correction. A wide pass is still a wave.
import {Group,Vector3} from '../vendor/three.module.js'
import {cycleTilt} from '../cycles.js'
import {abs,cos,hypot,min,max,sin,wrap,clamp} from './walks.js'

function ease(x){
  x=clamp(x,0,1)
  return x*x*(3-2*x)
}
function free(a){
  return a.mode==='bike'&&!a.dismount&&!a.lent&&(a.mount??1)>.98&&
    !a.sportPose&&!a.highFive&&!a.umbrella&&!a.onBoard
}
function steady(a){
  return a.speed>1.94&&a.grounded!==false&&abs(a.lean||0)<.235&&
    abs(a.manual||0)<.031&&abs(a.whip||0)<.03&&abs(a.steer||0)<.318
}
function pose(side){
  return {side,at:new Vector3(),lift:0,reach:0,look:0,beat:0,bounce:0}
}

// Measure between the tilted bikes, up at shoulder height. In particular
// two tyres on the same piece of pavement can have very different leans.
function frame(r,a,v){
  cycleTilt(r,a)
  v.set(0,1.784,-.093).applyQuaternion(r.quaternion).add(r.position)
}
function local(out,r,start,end,k){
  out.copy(start).lerp(end,k).sub(r.position).applyQuaternion(r.quaternion.invert())
}
const a=new Group(),b=new Group(),v=new Vector3(),u=new Vector3()
function aim(p,n,side,front,lag,dt){
  frame(a,p,v);frame(b,n,u)
  const reach=u.distanceTo(v)
  if(reach>2.36||reach<.951)return 0
  const margin=clamp(abs(lag)*dt*.58,.214,.389)
  const seconds=(abs(front)-margin)/max(1,abs(lag))
  const closing=ease((.226-seconds)/.226)
  if(!closing)return 0
  // Get a little more height when we're close. On hills, let the
  // shorter reach set the height so neither arm pulls out of a sleeve.
  const rise=clamp(.047-.42*max(0,reach-1.38)-.36*abs(u.y-v.y),-.183,.047)
  u.y+=rise;v.y+=rise
  // Meet at the skins of the palms. Save the exact last two local points
  // for the follow-through so they can move apart again at any speed.
  const k=.5-.041/reach
  local(p.rollingTap.at,a,v,u,k);local(n.rollingTap.at,b,u,v,k)
  if(p.rollingTap.at.x*side<.397||n.rollingTap.at.x*side>-.397)return 0
  return closing*ease((2.286-reach)/.599)
}

export function rolling(g,book,open){
  const p=g.player
  const seen=new WeakMap(),invited=new WeakSet()
  let pair,passing,trail,since,quiet=-1

  // A friend already riding with us can answer a bell by coming level.
  // Give the normal follower a place to aim for, never a velocity. The
  // same search and walking rules will drop them behind on narrow paths.
  function follow(t,dt){
    const q=g.friends?.current,n=q?.n
    if(q?.phase!=='walk'||!q.active||!free(n)||!steady(n)||!steady(p)||
       abs(p.y-n.y)>.63||hypot(n.x-p.x,n.z-p.z)>7||cos(p.yaw-n.yaw)<.78){
      trail=passing=null
      return
    }
    if(n!==trail){trail=n;since=t;passing=null}
    if(!passing&&!pair&&t>=quiet&&!(seen.get(n)>t)){
      const reply=t-q.ringAt<.26&&n.ring>.03
      if(reply||!invited.has(n)&&t-since>5.36){
        invited.add(n)
        passing={n,at:t,until:t+4.2}
        if(!reply&&t-n.lastRing>4.2){
          n.lastRing=t;n.ring=1
          g.sound('bell',n.x,n.z,.57)
        }
      }
    }
    if(!passing)return
    const {at,until}=passing
    if(t>=until){passing=null;return}
    const k=ease((t-at)/.58)*ease((until-t)/1.24)
    // The normal deceleration is 3.18 times remaining distance.
    passing.lead=-.51+k*(.65+p.speed*(1/3.18-dt))
    passing.wide=1.599-.24*k
  }
  function alongside(n){
    if(passing&&passing.n===n&&!g.activity&&g.friends?.current?.n===n)return passing
  }
  function cycle(n){
    return free(n)&&(!n.outing&&n.edge&&!n.club||g.friends?.current?.n===n&&
      (alongside(n)||pair?.n===n))
  }
  // A familiar bell doesn't shoo a friend already in a safe lane
  // onto the verge. Keep ordinary evasions for hazards and crossings.
  function room(n){
    if(g.activity||p.mode!=='bike'||!n.edge||n.outing||!steady(p)||!steady(n)||
        !book.known(n)||cos(p.yaw-n.yaw)<.973)return .71
    const side=(n.x-p.x)*cos(p.yaw)+(n.z-p.z)*sin(p.yaw)
    return clamp(1.403-abs(side)+abs(n.sidestep||0),0,.71)
  }
  function blocked(n,arm){
    // Kit can already be waving on a path the player taught them. Meet
    // that hand only. The other one stays on the bars at all times.
    if(!n.holdLeft&&!n.holdRight)return false
    return !n.edge?.worn||(arm>0?n.holdRight:n.holdLeft)
  }
  function find(close,t){
    if(t<quiet||!steady(p))return
    let best=Infinity,other,arm
    for(const n of close){
      if(n.mode!=='bike'||!cycle(n)||!steady(n)||n.distance>16||abs(n.y-p.y)>.41||
         n.chatUntil>t||n.speaking>t||n.stopFor>.03||!book.known(n))continue
      const diff=wrap(n.yaw-p.yaw),dx=n.x-p.x,dz=n.z-p.z
      if(abs(diff)>.44||abs(dx)+abs(dz)>10.4)continue
      // Going all the way to the docks together is still one pass.
      const later=seen.get(n)
      if(later>t){
        if(!n.outing&&later-t<2)seen.set(n,t+5)
        continue
      }
      const h=p.yaw+diff*.5
      const front=dx*sin(h)-dz*cos(h),side=dx*cos(h)+dz*sin(h)
      const gap=abs(side),rel=p.speed-n.speed
      if(gap<.87||gap>2.31||abs(rel)>10.21||blocked(n,side))continue
      const converging=front*rel>0
      if(abs(front)>.48&&(!converging||abs(front)>abs(rel)*.82+.17))continue
      if(abs(rel)>3.45&&(!converging||abs(front)<.24*abs(rel)))continue
      const score=abs(front)+abs(gap-1.37)*1.28
      if(score>=best||!open(p,n))continue
      other=n;arm=side<0?-1:1;best=score
    }
    if(!other)return
    p.rollingTap=pose(arm)
    other.rollingTap=pose(-arm)
    other.interestUntil=t+1.32
    other.lastWave=t
    seen.set(other,t+(other.outing?13.2:27))
    quiet=t+6.8
    pair={n:other,at:t,arm,press:0}
  }
  function stop(){
    if(pair){p.rollingTap=pair.n.rollingTap=null;pair=null}
  }
  function update(dt,close){
    if(!free(p)||g.menu||g.activity||g.lockPlayer||g.cinema||g.fly||
       g.friends?.active||g.friends?.phone||p.holdLeft||p.holdRight){
      stop();trail=passing=null;return
    }
    const t=g.time
    follow(t,dt)
    if(!pair){find(close,t);return}
    const {n,arm,at}=pair
    if(!cycle(n)||blocked(n,arm)||!p.rollingTap||!n.rollingTap){stop();return}
    const age=t-at,h=p.yaw+wrap(n.yaw-p.yaw)*.5,dx=n.x-p.x,dz=n.z-p.z
    const front=dx*sin(h)-dz*cos(h),side=arm*(dx*cos(h)+dz*sin(h))
    const lag=p.speed-n.speed
    if(!pair.end){
      const broken=!steady(n)||!steady(p)||cos(p.yaw-n.yaw)<.8||side<.76||
        abs(p.y-n.y)>.56||!open(p,n)
      const gone=abs(front)>.5&&front*lag<-.12
      const missing=broken||gone||side>2.56||age>1.26
      let near=missing?0:aim(p,n,arm,front,lag,dt)
      if(near>0){
        // A third rider or a post in the small space between the two
        // shoulders turns the greeting into an ordinary wave.
        const x=p.x+dx*.5,z=p.z+dz*.5,y=(p.y+n.y)*.5
        for(const m of close)if(m!==n&&abs(m.y-y)<1.51&&(m.x-x)**2+(m.z-z)**2<.274){near=0;break}
        if(near&&g.world.clear&&!g.world.clear(x,z,.135,y+1.21,.68))near=0
      }
      pair.press+=clamp(near-pair.press,-dt*9,dt*8.2)
      if(near===1&&pair.press>.998&&age>.295){
        pair.end=t;pair.hit=true
        g.sound('five',n.x,n.z,.84)
      }else if(missing){
        pair.end=t;pair.hurry=broken
      }
      if(pair.end&&passing?.n===n)passing.until=min(passing.until,t+1.44)
    }
    const out=pair.end?t-pair.end:0
    const duration=pair.hurry?.196:.586
    if(out>=duration){stop();return}
    const turn=ease(age/.214)*ease((duration-out)/min(.341,duration))
    const down=ease((duration-out)/(pair.hurry?.196:.384))
    const strike=pair.press*ease((.159-out)/.159)
    const joy=pair.hit?sin(out*17.41)*ease((.441-out)/.304):0
    for(const m of [n,p]){
      const q=m.rollingTap
      const local=age-(m===p?.064:0)
      q.lift=ease(local/.229)*down
      q.look=turn
      q.reach=strike
      q.bounce=joy
      q.beat=sin(12.6*(local-.298))
    }
  }
  return {update,alongside,room}
}
