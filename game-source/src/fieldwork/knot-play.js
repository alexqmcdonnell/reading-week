// Three ways across the cedar cut. Stay on the green boards, bound
// between swinging rounds, or take the 1957 equipment on the right.
import {clip,mix,smooth,cos,sin,atan2,hypot,abs,PI,min,max} from './art.js'
import {damp,point,takeFork,forkTick,forkAction} from './high-fork.js'
import {ropePose} from './rope-poses.js'
import {chase} from './knot-view.js'
import {resetMotion} from '../motion.js'
const warp=a=>atan2(sin(a),cos(a))

function safeGround(w,p,home){
  for(let i=0;i<8;i++)for(let j=0;j<(i?12:1);j++){
    const x=p.x+i*.427*cos(j*PI/6),z=p.z+i*.427*sin(j*PI/6)
    const y=w.height(x,z)
    if(!w.clear(x,z,.409,y)||w.indoor(x,z))continue
    p.x=x;p.y=y;p.z=z
    return
  }
  Object.assign(p,{x:home.x,y:w.height(home.x,home.z),z:home.z})
}

export function traverse(ctx,course){
  const {g,w,p,prize,collect,done,begin,controls,act}=ctx
  const {route,plan,ropes,crew,gear,timber,high,lift}=course
  const gate=route[0],finish=route[4].end
  if(g.activity||!p.grounded||p.mode!=='foot')return
  const oldLock=g.noPosition
  const from={x:p.x,y:p.y,z:p.z}
  const intro=clip(hypot(p.x-gate.x,p.z-gate.z)/7.3,.285,1.17)
  const r={
    i:0,t:0,d:0,entered:0,turn:0,speed:0,auto:false,arm:0,
    step:0,hop:false,sprung:false,zip:false,tuck:0,ribbons:0,lean:0,offset:0,
    alternate:false,fork:null,hanky:false,quick:0,bounces:0,kites:0,bells:0,strike:[],
    skips:0,reach:0,reachSide:0,passed:null,flips:0,five:false
  }
  const k={pose:ropePose,kind:'',bend:0,bank:0,tuck:0,grab:0,hi:0,side:0,reach:0}
  const camera=chase(g,route,r,plan)
  const sound=(id,n=.71)=>g.sound?.(id,p.x,p.z,n)
  const nearFork=()=>r.i===1&&!r.fork&&r.d<1.62
  let command=false,grip=false,waiting=-1,footstep=0,arc=0,airTime=.5,flight=0
  let leanRate=0,angle=0,skid=-3,lastReel=-1,zipSpeed=0
  let start=0,target=0,skip=false,rest=0,lastStep=-1,reachTime=-2

  function stepSound(dt,d){
    p.speed=d/dt
    p.run=clip((p.speed-3.6)*.38)
    p.stride=((p.stride||0)+d*(r.i===0?4.69:3.85))%(2*PI)
    footstep+=d
    if(footstep>.71){
      footstep%=.71
      sound(r.i===3?'rope':'board',r.i===3?.36:.49)
    }
  }
  function place(pt,yaw){
    p.x=pt.x;p.y=pt.y;p.z=pt.z;p.yaw=yaw;p.goalYaw=yaw
  }
  function ground(){
    p.grounded=true;p.vy=p.air=0
  }
  function split(i){
    r.i=i;r.entered=r.t
    r.d=r.step=r.speed=r.lean=r.offset=0
    r.turn=i===1?.578:.426
    r.fork=null
    r.hop=false
    if(i===2||i===4)r.auto=false
    angle=leanRate=arc=flight=rest=0
    k.kind='';k.bend=k.bank=k.hi=k.tuck=k.grab=k.side=0
    ground()
    p.lean=0
    sound('unlock',.58)
  }
  function beginFork(){
    takeFork(r,plan,p)
    waiting=-1
    r.hop=false
    p.gesture='';p.air=0
    sound('chain',.69)
  }
  function passSignal(){
    if(r.hanky)return
    r.hanky=true;r.passed=r.t
    sound('bird',.85)
  }
  function reach(side){
    r.reachSide=side
    reachTime=r.t
  }
  function land(){
    place(point(route[4],route[4].length,w.height(finish.x,finish.z)),route[4].yaw)
    const record=g.profile.records??={}
    const key=r.alternate?'field.signal-run':'field.big-knots'
    const t=Math.round(1000*r.t)
    r.best=!record[key]||t<record[key]
    if(r.best)record[key]=t
    crew.finish(r)
    collect('big-knots')
    if(r.ribbons===3)collect('signal-flags')
    if(r.hanky)collect('club-relay')
    if(r.alternate)collect('signal-tower')
    if(r.kites===7)collect('sky-loops')
    if(r.bells===7)collect('wire-chimes')
    if(r.flips===2)collect('two-turns')
    // Keep all the journal marks while making just one sound and one
    // receipt. The first visit is worth a pin and rarer feats add to it.
    const earned=[]
    function mark(yes,key,name,s,xp){
      if(yes&&!g.profile.stamps?.['field.'+key])earned.push({key,name,s,xp})
    }
    mark(true,'big-knots','Across the canopy','jump',60)
    mark(r.kites===7,'sky-loops','Thread the sky','jump',35)
    mark(r.bells===7,'wire-chimes','The last three notes','music',30)
    mark(r.flips===2,'two-turns','Off the spring nets','jump',22)
    mark(r.alternate,'signal-tower','Over the pines','jump',25)
    mark(r.ribbons===3,'signal-flags','Semaphore','hike',24)
    mark(r.five,'passing-wave','High five, quite literally','social',19)
    mark(r.hanky,'club-relay','Pass it on','social',17)
    mark(r.quick===2&&!r.bounces,'swing-pair','Two clean releases','jump',16)
    mark(r.skips>=3,'skip-three','Two at a time','jump',16)
    if(earned.length){
      const [first,...extra]=earned
      for(const e of extra)prize(e.key,e.name,e.s,0)
      prize(first.key,first.name,first.s,earned.reduce((xp,e)=>xp+e.xp,0))
    }else if(r.best)g.award?.('jump',13,0,'New course time')
    sound('land',.83)
    if(r.hanky)sound('clap',.83)
    g.life?.react?.('win',p.x,p.z)
    done()
    // Keep looking down the finishing lane, even on a repeat from the
    // return gate where the initial camera used to point the other way.
    g.view.yaw=p.yaw;g.view.pitch=-.163
    g.save?.()
  }
  function onFoot(dt,l,gas,side,pressed,bypass,free,yaw){
    const i=r.i
    if(nearFork()&&(r.arm>.443||bypass)){
      beginFork()
      return
    }
    if(gas<-.2)r.auto=false
    if(bypass||pressed&&abs(gas)<.11&&!r.hop){
      r.auto=!r.auto
      pressed=false
    }
    if(pressed){
      if(!r.hop&&free){
        r.hop=true;flight=0
        airTime=i===3?.532:.464
        r.speed+=1.53
        sound('jump',.78);p.takeoff=1
      }else waiting=r.t+.173
    }
    const power=r.auto&&gas>=0?1:gas
    const desired=power*(i===0?4.17:i===1?5.16:3.62)*(g.input.sprint?1.29:1)
    r.speed=damp(r.speed,desired,r.hop?2.43:8.31,dt)
    const u=sin(PI*clip(r.d/l.length))
    const gust=(sin(r.d*.5-r.t*.87)+sin(r.t*1.62+r.d*.18)*.53)*u
    const sway=i===3?.54:i===1?.34:.06
    leanRate+=dt*(gust*sway*21+r.arm*17-angle*24-leanRate*5.75)
    angle=clip(angle+leanRate*dt,-1.19,1.19)
    const lurch=smooth((abs(angle)-.56)*2.07)
    const past=r.d
    if(free)r.d=clip(r.d+dt*r.speed*(1-(r.hop?.14:.596)*lurch),0,l.length)
    if(abs(angle)>.86&&r.t-skid>.85){sound('rope');skid=r.t}
    const width=clip((i===1?.294:i===3?.051:.252)*angle,-.41,.41)
    const pt=timber(l,r.d,g.time,r.d,r.d/l.length*l.count)
    if(i===0){
      pt.x=l.x+r.d*l.dx;pt.z=l.z+r.d*l.dz
      pt.y=mix(l.y,l.end.y,clip(r.d/(l.length-1.34)))
      pt.roll=0
    }
    if(r.hop){
      flight+=dt
      const t=clip(flight/airTime)
      arc=sin(t*PI)*(i===3?.757:.539)
      p.grounded=false;p.air=flight;p.vy=cos(t*PI)*4.19
      if(t>=1){
        r.hop=false;ground();p.touchdown=.59
        sound(i===3?'rope':'board',.78)
      }
    }else{arc=0;ground()}
    p.lean=angle*(i===3?.89:.51)+pt.roll
    p.gesture=i&&arc<.1?'balance':''
    k.kind=i===3?'reach':''
    k.grab=0;k.bend=0
    place({x:pt.x-l.dz*width,y:pt.y+.022+arc,z:pt.z+l.dx*width},yaw)
    stepSound(dt,abs(r.d-past))
    if(i===3)for(const flag of ropes.ribbons){
      const gap=abs(r.d-mix(1.24,l.length-1.24,flag.t))
      if(flag.found||gap>1.21||r.arm*flag.k<.263)continue
      flag.found=true
      r.ribbons++
      reach(flag.k)
      g.fx?.('spark',p.x-l.dz*flag.k*.88,p.y+1.31,p.z+l.dx*flag.k*.88)
      sound('rustle',.84);sound('chink',.54)
      if(r.ribbons===3)passSignal()
    }
    if(r.d>=l.length-.001&&!r.hop)split(i+1)
  }

  function rounds(dt,l,gas,side,pressed,held,free,yaw){
    const n=l.count,end=n+1
    const at=j=>j<=0?0:j>=end?l.length:mix(1.24,l.length-1.24,j/end)
    const pos=j=>timber(l,at(j),g.time,r.d,j)
    if(r.hop&&pressed){if(r.t-start>.193)waiting=r.t+.323}
    else if(!r.hop){
      rest+=dt
      if(free&&(pressed||gas>.63&&rest>.424||held&&rest>.071)){
        start=r.t;target=r.step+1;skip=false
        p.takeoff=1;r.hop=true
        waiting=-1;rest=0
        sound('jump',.81)
      }
    }
    if(r.hop&&!skip&&target<end&&r.t-start>=.103&&r.t-start<.188&&
      held&&(g.input.sprint||gas>.803||abs(side)>.467)){
      target++
      skip=true
      sound('rustle',.54)
    }
    const duration=skip?.773:.603
    const u=r.hop?clip((r.t-start)/duration):0
    const a=pos(r.step),b=pos(r.hop?target:r.step)
    const travel=skip?smooth((u-.103)/.897):u
    const d=skip?mix(at(r.step),at(target-1),u)+
      (at(target)-at(target-1))*travel:mix(at(r.step),at(target),u)
    const width=r.arm*(.178+.267*sin(PI*u))
    const old=r.d
    r.d=d
    const interp=clip((d-at(r.step))/max(.01,at(target)-at(r.step)))
    arc=sin(u*PI)*(skip?1.597:1.169)
    place({x:mix(a.x,b.x,interp)-l.dz*width,y:mix(a.y,b.y,interp)+arc+.021,
      z:mix(a.z,b.z,interp)+l.dx*width},yaw)
    p.speed=abs(r.d-old)/dt;p.run=sin(PI*u)
    p.lean=r.arm*.32+a.roll
    p.grounded=!r.hop;p.air=duration*u
    p.vy=r.hop?cos(PI*u)*PI*(skip?1.597:1.169)/duration:0
    p.gesture=r.hop?'':'balance';k.kind=r.hop?'fly':''
    k.bend=0;k.bank=r.arm
    if(u>=1){
      r.step=target;r.hop=false
      if(skip)r.skips++
      ground();p.run=p.speed=0;p.touchdown=.721
      sound('board',.77)
      if(skip){
        g.fx?.('spark',p.x,p.y+.23,p.z)
        sound('chink',.47)
      }
      if(r.step===end){waiting=-1;split(3)}
    }
  }

  function cable(dt,l,gas,pressed,free,yaw){
    const length=l.length-2.48
    const u=clip((r.d-1.24)/length)
    const z=clip(gas)
    if(!r.zip){
      const last=r.d
      r.d=min(1.138,r.d+dt*3.71)
      if(free&&(pressed||gas>.61&&r.t-r.entered>.821)){
        r.zip=true;zipSpeed=3.25
        sound('catch',.93)
      }
      p.lean=damp(p.lean,0,9,dt)
      p.gesture='';k.kind='reach';k.grab=smooth(r.d/1.138)
      ground();stepSound(dt,r.d-last)
    }else{
      if(pressed&&r.t-lastStep>.749){
        r.tuck=1;lastStep=r.t;zipSpeed+=1.39
        sound('release',.85)
      }
      r.tuck=max(0,r.tuck-dt*1.47)
      const slope=(l.y-l.end.y+l.slack*PI*cos(u*PI))/length
      const pull=1.19*z+2.78*r.tuck-1.63*clip(-gas)
      zipSpeed=clip(zipSpeed+dt*(14.18*slope-zipSpeed*.062+pull),2,21.1)
      r.d=min(l.length,r.d+dt*zipSpeed*(1-.743*smooth((u-.92)*12)))
      r.speed=zipSpeed
      const gravity=sin(PI*u)
      leanRate+=dt*(r.arm*61.72-82*r.lean-11.18*leanRate)
      r.lean=clip(r.lean+leanRate*dt,-.95,.95)
      r.offset=.746*r.lean*gravity
      k.kind='zip';k.bank=r.lean;k.grab=1;k.tuck=r.tuck;k.offset=r.offset
      p.gesture=''
      p.speed=zipSpeed;p.vy=-slope*zipSpeed;p.air=0;p.grounded=false;p.run=0
      p.lean=r.lean
      if(r.t-lastReel>.334){sound('reel',.72);lastReel=r.t}
      for(const [i,bell] of gear.chimes.entries()){
        const gap=abs(bell.d-r.d)
        if(gap>1.37||r.bells&(1<<i)||r.arm*bell.side<.48||r.offset*bell.side<.112)continue
        r.bells|=1<<i
        r.strike[i]=r.t
        reach(bell.side)
        g.fx?.('ring',bell.x,bell.y-.32,bell.z)
        g.sound?.('tinBell',bell.x,bell.z,.86,{key:i,chorus:r.bells===7})
      }
    }
    const y=high(l,clip((r.d-1.24)/length))
    place(point(l,r.d,y+.123*r.offset*r.offset,r.offset),yaw)
    lift.visible=true
    const grip=point(l,max(1.24,r.d+.102),y+1.855)
    lift.position.copy(grip)
    lift.rotation.y=-l.yaw
    if(r.d>=l.length-.001)land()
  }
  function sim(dt,press,call){
    r.t+=dt;r.turn=max(0,r.turn-dt)
    const free=r.turn<=.109
    const side=clip(g.input.x||0,-1,1),gas=clip(g.input.z||0,-1,1)
    r.arm=damp(r.arm,side,12.8,dt)
    p.takeoff=damp(p.takeoff,0,12,dt);p.touchdown=damp(p.touchdown,0,13,dt)
    // Holding Hop or Spring is the same physical gesture as holding
    // Jump. A thumb still resting on Cross or Let go doesn't count.
    const rebound=r.i===2||r.fork?.kind==='net'
    grip=!!(rebound&&g.input.actionHeld&&(grip||call))
    const held=grip||g.input.jumpHeld
    if(r.fork){
      if(forkTick(g,plan,r,dt,press||call,held))split(3)
      return
    }
    const l=route[r.i]
    const yaw=warp(p.yaw+warp(l.yaw-p.yaw)*(1-Math.exp(-dt*10.37)))
    const bypass=call&&r.i!==2&&r.i!==4
    // Hop and Zip are already on the button while the landing turns
    // us toward the next span. Keep one tap through that turn, even
    // if the thumb has lifted before the feet are free to move.
    const contact=press||call&&!bypass
    if(!free&&contact)waiting=r.t+r.turn
    if(bypass)waiting=-1
    const prior=waiting>=r.t&&free&&!r.hop
    if(prior)waiting=-1
    const pressed=prior||free&&contact
    if(r.i===2)rounds(dt,l,gas,side,pressed,held,free,yaw)
    else if(r.i===4)cable(dt,l,gas,pressed,free,yaw)
    else onFoot(dt,l,gas,side,pressed,bypass,free,yaw)
    r.arc=arc
    k.reach=r.reach=smooth((r.t-reachTime)/.112)*smooth((.473+reachTime-r.t)/.249)
    k.side=r.reachSide
    if(r.t<intro){
      const u=smooth(r.t/intro)
      p.x=mix(from.x,p.x,u);p.y=mix(from.y,p.y,u);p.z=mix(from.z,p.z,u)
    }
  }
  function tick(dt){
    if(dt<=0)return
    const n=max(1,Math.ceil(dt*120-.00001))
    for(let j=0;j<n&&g.activity;j++)sim(dt/n,!j&&!!g.input.jump,!j&&command)
    command=false
  }
  function dispose(reason){
    course.session=null
    lift.visible=false
    if(reason!=='finish')safeGround(w,p,gate)
    Object.assign(p,{grounded:true,mode:'foot',air:0,speed:0,lean:0,run:0,turn:0,vy:0,vx:0,vz:0,
      gesture:'',stance:.42,goalYaw:p.yaw,knots:null})
    resetMotion(g)
    g.noPosition=oldLock
    for(const s of ropes.ribbons)s.found=false
  }
  const activate=()=>{command=true}
  const spec=begin({
    id:'big-knots',title:'The Big Knots',brief:{},noJump:false,holdAction:true,tick,camera,dispose,
    init(){
      g.noPosition=true
      g.save?.()
      resetMotion(g)
      p.knots=k
      p.groundL=p.groundR=p.vy=p.air=p.wade=p.takeoff=p.touchdown=0
      p.stance=.39;p.gestureEnd=0
      g.view.close=false
    },
    controls(){
      const zip=r.i===4
      const name=r.fork?forkAction(r.fork):zip?r.zip?'Tuck':'Zip':r.i===2?'Hop':
        nearFork()?'Swings':r.auto?'Hold up':'Cross'
      controls(act(name,zip?'arrow':r.i===2||r.fork||nearFork()?'jump':'foot',activate))
    },
    progress(){return r}
  })
  if(spec)course.session=spec
}
