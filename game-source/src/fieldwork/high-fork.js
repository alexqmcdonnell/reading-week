// The 1957 woods crew used the second bucket to bring someone else
// back down. All lengths here also drive the ropes, nets and sheaves.
import {clip,mix,smooth,cos,sin,atan2,hypot,abs,exp,PI,min,max} from './art.js'
import {leg as span,watch} from './knot-plan.js'
const {asin,sqrt}=Math
const angle=a=>atan2(sin(a),cos(a))
const ease=(a,b,v)=>smooth((v-a)/(b-a))
export const damp=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt))
export function point(a,d,y=a.y,side=0){
  return {x:a.x+d*a.dx-side*a.dz,y,z:a.z+d*a.dz+side*a.dx}
}
export function sailHeight(a,u){
  return mix(a.y,a.end.y,smooth((u-.122)/.878))+1.38*sin(PI*u)
}
export function plan(route){
  const dock=route[1],end=route[3]
  const [perch,low]=watch(dock)
  const high={...low,y:low.y+20.48}
  const air=span(high,end)
  const swings=[span(dock,perch),span(perch,low)]
  for(const [i,s] of swings.entries()){
    s.mid=s.length/2
    s.eye=s.y+7.86
    s.arm=hypot(s.mid-.88,6.063)
    s.start=-asin((s.mid-.88)/s.arm)
    s.net=s.y-2.236
  }
  // Kites are on real strings, moored at opposite ends of the cut.
  const kites=[.258,.536,.814].map((u,i)=>{
    const side=i===1?-1:1
    return {...point(air,u*air.length,sailHeight(air,u)+1.46,side*1.46),u,side}
  })
  return {swings,air,low,high,kites}
}
export function takeFork(run,plan,p){
  run.alternate=true
  run.fork={kind:'take',i:0,t:0,x:p.x,y:p.y,z:p.z,yaw:plan.swings[0].yaw,
    u:0,lift:0,side:0,speed:0}
  p.knots.kind='reach'
}
export function swingAt(s,theta,lean){
  const fall=s.arm*cos(theta)
  const d=s.mid+s.arm*sin(theta)
  const hand=point(s,d,s.eye-fall*cos(lean),fall*sin(lean))
  hand.d=d
  return hand
}
export function forkAction(a){
  if(a.kind==='lift')return 'Haul'
  if(a.kind==='sail')return 'Swoop'
  if(a.kind==='net')return 'Spring'
  if(a.kind==='swing')return 'Let go'
  return 'Swing'
}
function place(p,pt,yaw,dt){
  const dx=pt.x-p.x,dz=pt.z-p.z,dy=pt.y-p.y
  p.speed=hypot(dx,dz)/dt
  p.vy=dy/dt
  p.x=pt.x;p.y=pt.y;p.z=pt.z
  p.yaw=angle(p.yaw+angle(yaw-p.yaw)*(1-exp(-14*dt)))
  p.goalYaw=p.yaw
}
function handoff(g,r,a){
  if(r.hanky)return
  r.hanky=true
  r.passed=r.t
  g.fx?.('ring',a.x,a.y+1.43,a.z)
  g.sound?.('rustle',a.x,a.z,.87)
  g.sound?.('bird',a.x,a.z,.94)
}
function change(a,kind){
  a.kind=kind
  a.t=0
}
function dip(s,d){
  return .13*sin(PI*clip(d/s.length))
}

export function forkTick(g,plan,r,dt,press,held=g.input.jumpHeld){
  const p=g.player,k=p.knots,a=r.fork
  const {low,high,air}=plan,s=plan.swings[a.i]
  const gas=clip(g.input.z||0,-1,1),side=clip(g.input.x||0,-1,1)
  const push=max(0,gas)
  a.t+=dt
  p.gesture='';p.run=0
  p.air+=dt;p.grounded=false
  const cue=(name,v=.72)=>g.sound?.(name,p.x,p.z,v)
  if(a.kind==='take'){
    const t=smooth(a.t/(a.i?.34:.49))
    const pt=point(s,.88)
    a.yaw=s.yaw
    k.kind='reach';k.grab=t;k.bend=k.fold=k.flip=0
    place(p,{x:mix(a.x,pt.x,t),y:mix(a.y,pt.y,t)+sin(PI*t)*.16,z:mix(a.z,pt.z,t)},s.yaw,dt)
    if(t>=1){
      change(a,'swing')
      a.theta=s.start;a.omega=.142;a.lean=0;a.roll=0
      a.bar=swingAt(s,a.theta,0)
      cue('catch');cue('rope',.52)
    }
  }else if(a.kind==='swing'){
    // The pivot is fixed. Lean adds motion in the transverse plane.
    // Push in the direction the body is travelling to feed a bigger arc.
    const omega=a.omega
    const pump=gas*omega>=0?.538:.221
    const torque=-22.8/s.arm*sin(a.theta)-.172*omega+pump*gas
    a.omega=clip(omega+torque*dt,-1.32,1.32)
    a.theta=clip(a.theta+a.omega*dt,-.724,.724)
    if(abs(a.theta)>=.723)a.omega*=-.56
    a.roll+=(side*4.56-a.lean*27-a.roll*6.91)*dt
    a.lean=clip(a.lean+a.roll*dt,-.218,.218)
    const hand=a.bar=swingAt(s,a.theta,a.lean)
    a.speed=a.omega*s.arm
    a.u=hand.d/s.length
    k.kind='swing';k.grab=1;k.bend=a.theta;k.bank=a.lean
    k.tuck=abs(gas)*.72+.22*abs(a.omega)
    const body=point(s,hand.d-.144-.15*sin(a.theta),hand.y-1.792+.054*k.tuck,
      s.arm*cos(a.theta)*sin(a.lean))
    p.lean=a.lean
    place(p,body,s.yaw,dt)
    if(omega>0&&a.omega<=0)cue('rope',.55)
    if(omega<0&&a.omega>=0)cue('chain',.48)
    // A rider holding forward has a safe release just short of the
    // landing. Jump earlier to keep more horizontal speed and save time.
    if((press&&a.t>.091)||(a.theta>.315&&a.omega>.02&&gas>=-.18)){
      a.depart=a.theta
      a.d=hand.d-.144-.15*sin(a.theta)
      a.v=max(.45,a.speed*cos(a.theta))+.74
      a.vy=4.69+a.speed*sin(a.theta)*.76
      // Let a well released bar give the last few centimetres of height
      // needed to clear the other side, including at coarse touch rates.
      if(a.theta>=.031&&a.omega>.1)
        a.vy=max(a.vy,sqrt(36*max(0,s.end.y+.187-p.y)))
      a.side=s.arm*cos(a.theta)*sin(a.lean)
      a.across=a.side
      a.y=p.y
      a.bar=null
      a.fallAngle=a.theta;a.fallSpeed=a.omega;a.released=r.t
      a.activeSpan=a.i
      change(a,'free')
      p.takeoff=.69;cue('jump',.92)
    }
  }else if(a.kind==='free'||a.kind==='net'){
    k.kind='fly';k.grab=0;k.bend=0
    const net=a.kind==='net'
    const prev=a.y
    if(net){
      const u=clip(a.t/.284)
      const sink=sin(PI*u)
      a.y=s.net-dip(s,a.d)-.668*sink
      a.d=min(s.length-.719,a.d+dt*.61)
      k.bend=sink
      a.sag=sink
      if((press||held)&&u>.26)a.pump=true
      if(u>=1){
        a.sag=0
        change(a,'free')
        a.sprung=true
        a.vy=a.pump?11.96:10.81
        if(a.pump){
          // The repaired net has enough spring for a full tucked turn.
          // The body rotates about its own mass. The lens stays steady.
          a.spin=(side<-.37?-1:1)
          r.flips++
          g.sound?.('tinBell',p.x,p.z,.76,{key:1+a.i*2,chorus:r.flips===2})
          g.fx?.('ring',p.x,p.y+.17,p.z)
        }
        a.pump=false
        a.v=(s.length-a.d)/.89
        p.takeoff=1;cue('jump')
      }
    }else{
      if(a.spin){
        const u=ease(.028,.878,a.t)
        k.flip=2*PI*u*a.spin
        k.fold=sin(PI*u)
      }
      a.y+=a.vy*dt-9*dt*dt;a.vy-=18*dt
      a.v=min(10.15,a.v+push*dt*2.49)
      // Approach the net between its real end lashings. If we are
      // already dropping below deck height never snap back into it.
      const low=a.vy<=0&&prev<s.end.y-.06
      const limit=low?max(a.d,s.length-1.346):s.length
      a.d=clip(a.d+a.v*dt,.04,limit)
      a.side=damp(a.side,side*(a.sprung?.29:.65),3,dt)
    }
    const ready=a.d>s.length-1.389&&a.y<=s.end.y+.044&&a.vy<0
    if(ready&&prev>=s.end.y-.06){
      if(!a.sprung&&a.depart<.209)r.quick++
      p.touchdown=.65;p.air=0;p.grounded=true
      a.y=s.end.y
      const where=point(s,a.d,a.y,a.across)
      place(p,where,s.yaw,dt)
      a.x=p.x;a.z=p.z;a.y=p.y;a.side=0
      a.sprung=false;a.u=a.spin=k.flip=k.fold=0
      if(a.i===0){a.i=1;change(a,'take')}
      else{
        a.force=0;a.yaw=air.yaw
        change(a,'lift')
      }
      cue('board',.65)
      return false
    }
    if(!net&&a.y<=s.net-dip(s,a.d)){
      a.y=s.net-dip(s,a.d)
      a.vy=0
      r.bounces++
      change(a,'net')
      cue('rope');cue('brake',.52)
    }
    p.lean=damp(p.lean,0,8,dt)
    a.across=damp(a.across,a.side*smooth((s.length-a.d)/3),16,dt)
    place(p,point(s,a.d,a.y,a.across),s.yaw,dt)
    a.u=a.d/s.length
  }else if(a.kind==='lift'){
    // Counterweight travels the equal and opposite distance. A hand over
    // hand pull accelerates it, holding forward alone is always enough.
    if(press&&a.t>.16){
      a.force=min(9.15,a.force+2.57)
      cue('hoist')
    }
    const prev=a.lift
    const edge=1-ease(.886,.998,a.lift)*.83
    const target=gas<-.39?-3.39:3.25+2.83*push
    a.force=damp(a.force,target,a.force>target?1.29:4.14,dt)
    a.lift=clip(a.lift+a.force*dt*edge/(high.y-low.y))
    const u=smooth(a.t/.38)
    p.grounded=true;p.air=0;p.speed=0
    a.yaw=air.yaw
    k.kind='lift';k.grab=u*(1-ease(.922,1,a.lift));k.bend=a.lift*PI*18
    const lift=mix(low.y,high.y,a.lift)
    const body={x:mix(a.x,low.x,u),y:lift,z:mix(a.z,low.z,u)}
    place(p,body,air.yaw,dt)
    if((prev*16|0)!==(a.lift*16|0))cue('gear',.43)
    if(a.lift>.26&&!r.hanky)handoff(g,r,p)
    if(a.lift>.395&&a.lift<.599){
      const reach=clip(side*1.69)
      k.hi=damp(k.hi||0,reach,17,dt)
      if(abs(a.lift-.5)<.034&&reach>.39&&!r.five){
        r.five=true
        cue('clap')
        g.fx?.('spark',p.x-.774*air.dz,p.y+1.526,p.z+.774*air.dx)
      }
    }else k.hi=damp(k.hi||0,0,18,dt)
    if(a.lift>=1){
      change(a,'sail')
      a.dist=0;a.u=0;a.side=0;a.speed=3.19
      a.roll=a.lean=a.boost=a.dive=0
      p.grounded=false;p.takeoff=.9
      cue('unfold',.93);cue('thermal',.65)
    }
  }else{
    // The old sail flares over the cedar landing. Work across the cut
    // to touch the kites. Diving can trade a wider turn for a faster time.
    if(press&&a.t>.21&&a.boost<.31){a.boost=1;cue('hoist',.78)}
    a.boost=max(0,a.boost-dt*1.41)
    a.dive=damp(a.dive,a.boost,12.7,dt)
    a.speed=damp(a.speed,5.34+2.23*gas+3.86*a.boost,4.1,dt)
    a.roll=damp(a.roll,side*7.2,8.5,dt)
    const old=a.u
    a.dist=min(air.length,a.dist+dt*a.speed)
    a.u=a.dist/air.length
    a.side=clip(a.side+dt*a.roll,-2.49,2.49)
    const close=smooth((1-a.u)/.184)
    const cross=a.side*close
    const pt=point(air,a.dist,sailHeight(air,a.u)-.36*a.dive*close,cross)
    p.lean=damp(p.lean,.318*side*close,8.41,dt)
    k.kind='sail';k.grab=ease(0,.226,a.t)*close;k.bank=p.lean;k.bend=a.dive
    place(p,pt,air.yaw,dt)
    for(let i=0;i<plan.kites.length;i++){
      const knot=plan.kites[i]
      if(old<knot.u&&a.u>=knot.u&&abs(cross-knot.side*1.46)<.846){
        r.kites|=1<<i
        g.fx?.('ring',knot.x,knot.y,knot.z)
        g.sound?.('tinBell',knot.x,knot.z,.82,{key:3-i,chorus:r.kites===7})
      }
    }
    if(a.u>=1){
      p.touchdown=.639;p.air=p.vy=p.speed=0
      p.grounded=true;p.lean=0
      k.kind=''
      cue('fold',.68);cue('land',.81)
      return true
    }
  }
  return false
}
