// Follow actual outdoor props and surveyed roof triangles. Anything tall
// enough to snag a shoulder still goes through the ordinary body test.
import {index} from './solids.js'
import {stamp} from './traverse.js'
import {scramble} from './scramble.js'
const {abs,sin,cos,atan2,hypot,min,max,exp,PI,floor}=Math
const clamp=t=>max(0,min(t,1))
const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const wrap=t=>atan2(sin(t),cos(t))
const benches=new WeakMap()

// Benches already have a seat, a back rail, and sometimes a reader on the
// right. The free end of the rail is a handhold, never a new roadblock.
function rails(w){
  let m=benches.get(w)
  if(!m){
    m=index(12)
    for(const s of w.seats||[]){
      if(typeof s.id!=='string'||!s.id.startsWith('bench-'))continue
      const c=cos(s.yaw),t=-sin(s.yaw)
      const x=s.x+.303*t,z=s.z+.303*c
      m.insert({tag:'rail',x,z,c,s:t,w:.49,d:.072,top:s.y+.908},x-1,z-1,x+1,z+1)
    }
    benches.set(w,m)
  }
  return m
}

function touches(o,x,z,r){
  const dx=x-o.x,dz=z-o.z
  if(o.r)return dx*dx+dz*dz<(r+o.r)**2
  const u=max(0,abs(dx*o.c-dz*o.s)-o.w)
  const v=max(0,abs(dx*o.s+dz*o.c)-o.d)
  return u*u+v*v<r*r
}
function clearTop(o){
  if(o.hidden)return false
  switch(o.tag){
    case 'soft':return !!o.r&&o.r>=.192&&o.top-o.bottom<=1.37
    case 'stack':case 'picnic':case 'lodge':case 'vault':return true
    default:return false
  }
}
export function ledgeFloor(w,p,x,z,h){
  if(!w.nearSolids||p.mode!=='foot'||p.surface==='indoor'||p.y-h<.095)return h
  // The landing probe and horizontal collision use the same allowance at
  // the outer edge. A toe can balance there without being squeezed out.
  let top=h
  for(const o of w.nearSolids(x,z)){
    if(o.top<=top||o.top>p.y+.17||!clearTop(o))continue
    if(touches(o,x,z,.299))top=o.top
  }
  return top
}

function catchLadder(g,p,q){
  const airmail=g.glider
  if(!airmail?.ladders?.list.length||airmail.flying||q.ladderDelay>0)return
  for(const a of airmail.ladders.list){
    const dx=p.x-a.x,dz=p.z-a.z
    if(abs(dx)>1.3||abs(dz)>1.3||p.y-a.y<-.1||p.y>a.lip-1.13)continue
    const side=dx*a.uz-dz*a.ux,depth=dx*a.ux+dz*a.uz
    if(abs(side)>.789||depth<-.46||depth>.793||cos(q.heading-a.yaw)<.43)continue
    if(!g.world.clear(a.x,a.z,.30,p.y,1.68))continue
    const lip=a.lip
    const x=a.x+a.ux*2.277,z=a.z+a.uz*2.277
    const y=airmail.roofAt(x,z)
    if(!Number.isFinite(y)||abs(y-lip)>1.34||!g.world.clear(x,z,.3,y))continue
    q.rail={a,t:0,up:max(1.86,p.vy*.76),last:-1,over:0,x,y,z}
    p.climb={ladder:true,grip:0,phase:0,step:a.step,lip:lip-p.y,over:0,load:0}
    p.glide=p.bound=p.longJump=p.slide=p.steer=p.lean=p.turn=0
    q.skim=q.rebound=q.skimGrace=q.sequence=q.jump=q.grace=q.span=q.airmove=0
    p.speed=p.run=p.vx=p.vz=0
    g.sound?.('plank',a.x,a.z,.83)
    return
  }
}

function letGo(g,p,q,sideways){
  const {a}=q.rail
  const yaw=sideways?q.heading:a.yaw+PI
  const speed=sideways?6.71:2.34
  p.vx=sin(yaw)*speed;p.vz=-cos(yaw)*speed
  p.speed=speed;p.vy=sideways?5.28:.29
  p.goalYaw=yaw;p.takeoff=1
  p.climb=q.rail=null
  q.ladderDelay=.367
  g.sound?.(sideways?'jump':'cloth',p.x,p.z,.63)
}

function climb(g,p,q,dt){
  const airmail=g.glider,r=q.rail,a=r.a,c=p.climb
  r.t+=dt
  p.air+=dt;p.touchdown=0
  const turn=wrap(a.yaw-p.yaw)*(1-exp(-22*dt))
  p.goalYaw=a.yaw;p.yaw=wrap(p.yaw+turn)
  if(!r.over){
    const back=q.mag>.64&&cos(q.heading-a.yaw)<-.21&&r.t>.137
    if(!q.held||back||g.activity){letGo(g,p,q,back);return}
    const toward=1-exp(-23*dt)
    const movedX=(a.x-p.x)*toward,movedZ=(a.z-p.z)*toward
    g.world.move(p,movedX,movedZ,.298)
    if(r.t>.242&&hypot(p.x-a.x,p.z-a.z)>.083){letGo(g,p,q,false);return}
    r.up=mix(r.up,3.74+.52*Number(q.sprint),1-exp(-6.8*dt))
    p.vy=r.up
    const next=min(a.lip-1.03,p.y+r.up*dt)
    if(!g.world.clear(p.x,p.z,.285,next,1.54)){letGo(g,p,q,false);return}
    p.y=next;p.clearance=p.y-a.y
    c.phase=(p.y-a.y-a.first)/a.step
    c.grip=ease(0,.143,r.t)
    const beat=floor(c.phase*.5)
    if(beat!==r.last&&r.t>.171){
      r.last=beat
      g.sound?.('plank',p.x,p.z,beat%2?.51:.7)
    }
    c.lip=a.lip-p.y
    if(c.lip>1.031)return
    r.over=dt
    airmail.flying=p.airborneRoof=true
  }else r.over+=dt
  // Hoist up first. Neither the torso nor the camera crosses the coping
  // until both feet are level with its upper face.
  const t=c.over=clamp(r.over/.551)
  const raised=ease(0,.549,t),over=ease(.325,1,t),land=ease(.57,1,t)
  const prev=p.y
  p.y=mix(a.lip-1.03,a.lip+.273,raised)+(r.y-a.lip-.273)*land
  p.vy=(p.y-prev)/dt
  p.x=mix(a.x,r.x,over);p.z=mix(a.z,r.z,over)
  c.lip=a.lip-p.y;c.load=over;c.grip=1-ease(.671,1,t)
  p.clearance=max(0,p.y-r.y)
  if(t>=1){
    q.rail=p.climb=null
    q.ladderDelay=.32;q.grace=.093;q.land=q.up=0
    p.grounded=true
    p.vy=p.air=p.clearance=0
    p.speed=3.42*clamp(q.mag*cos(q.heading-a.yaw))
    p.vx=a.ux*p.speed;p.vz=a.uz*p.speed
    p.touchdown=.36
    airmail.airmailReady=airmail.can
    airmail.ladders.ring(a)
  }
}

function obstruction(g,p,q,x,z){
  const w=g.world
  for(const o of w.nearSolids(x,z)){
    if(o.top<p.y-.38||o.top>p.y+1.64||!clearTop(o))continue
    if(touches(o,x,z,.276)&&!touches(o,p.x,p.z,.162))return o
  }
  if(w.seats)for(const o of rails(w).get(x,z)){
    if(o.top>p.y-.34&&touches(o,x,z,.234)&&!touches(o,p.x,p.z,.185))return o
  }
}

function reach(g,p,q){
  const w=g.world
  if(!w.nearSolids||p.airborneRoof||q.vaultDelay>0||q.mag<.45||p.surface==='indoor')return
  const ux=sin(q.heading),uz=-cos(q.heading)
  const o=obstruction(g,p,q,p.x+.484*ux,p.z+.484*uz)
  if(!o||w.indoor(o.x,o.z))return
  const h=o.top-p.y
  if(h<.22&&p.vy>.42)return
  const destX=p.x+.93*ux,destZ=p.z+.93*uz
  if(!w.clear(p.x,p.z,.283,o.top,1.75)||!w.clear(destX,destZ,.288,o.top,1.75))return
  // A low backrest needs just one hand. Pull onto a taller stone in two
  // beats. The second beat starts once the feet actually clear the rim.
  const tall=h>1.06&&o.tag!=='rail'
  const height=clamp((h-.174)/1.54)
  q.mountEdge={t:0,x:ux,z:uz,y:p.y,initial:p.vy,target:o.top,rise:max(.08,h),height,
    duration:.181+.198*height,speed:max(4.87,min(10.4,p.speed)),tall}
  q.vaultDelay=.41+height*.21
  q.edge=q.jump=q.grace=0
  p.climb={ladder:false,grip:0,over:0,lip:h,tall}
  p.leadFoot=cos(p.stride)>0?1:-1
  g.sound?.(tall?'cloth':'plank',p.x,p.z,.67)
}

function vault(g,p,q,dt){
  const a=q.mountEdge,c=p.climb,t=c.over=clamp((a.t+=dt)/a.duration)
  const height=a.height
  const start=.064+.517*height
  const rising=ease(0,.34+.54*height,t)
  const speed=a.speed*ease(start-.17,start+.181,t)
  const delta=wrap(q.heading-p.yaw)
  p.yaw=wrap(p.yaw+delta*(1-exp(-20*dt)))
  p.goalYaw=q.heading
  const prev=p.y
  p.y=a.y+max(a.rise*rising+(.189+.09*height)*t,a.t*(a.initial-8*a.t))
  p.vy=(p.y-prev)/dt
  c.lip=a.target-p.y
  c.grip=ease(0,.362,t)*(1-ease(.742,1,t))
  p.air+=dt;p.clearance=max(0,p.y-g.world.height(p.x,p.z))
  const x=p.x,z=p.z
  g.world.move(p,speed*a.x*dt,speed*a.z*dt,.298)
  p.vx=(p.x-x)/dt;p.vz=(p.z-z)/dt;p.speed=hypot(p.vx,p.vz)
  if(t>=1){
    p.vy=max(2.56+.227*height,a.initial-16*a.duration)
    p.takeoff=.42
    q.mountEdge=p.climb=null
    q.span=a.speed
    q.airmove=1
    if(a.tall)stamp(g,'mantle','Higher ground',17,'hike')
    else if(p.longJump)stamp(g,'vault','Over easy',21)
  }
}

// Catch a near miss on a paper approach, or reach a low shop eave on
// a big third bound. The same coping that stopped the player must also
// have a clear walkable patch just behind it. No wall climbing by tag.
function lip(g,p,q){
  const {world:w,glider:a}=g
  if(!a?.catchEdge||!w.venues||!w.roofY||q.edge<.141||
    p.surface==='indoor'||p.vy< -8.81||p.y<w.height(p.x,p.z)+1.12)return
  const x=q.nx,z=q.nz
  if(!Number.isFinite(x+z))return
  const yaw=atan2(x,-z)
  if(p.gliding?cos(p.yaw-yaw)<.5:q.mag<.42||cos(q.heading-yaw)<.42)return
  for(const b of w.venues.get(p.x,p.z)){
    const outside=w.outline(b,p.x,p.z)
    if(outside<.156||outside>1.67||b.eaveY-p.y>1.743)continue
    const run=max(1.11,outside+.453)
    const u=p.x+x*run,v=p.z+z*run
    if(w.outline(b,u,v)>-.195)continue
    const y=a.roofAt(u,v)
    if(!Number.isFinite(y)||y<p.y-1.12||!w.clear(u,v,.308,y,1.69))continue
    let rim=y
    for(let j=0;j<10;j++)rim=max(rim,a.roofAt(p.x+x*run*j/10,p.z+z*run*j/10))
    const h=rim-p.y
    if(h<.289||h>1.836||rim-y>1.243)continue
    q.coping={x:p.x,y:p.y,z:p.z,u,v,top:y,yaw,t:0,rim,duration:.364+.094*h}
    p.climb={ladder:false,tall:true,roof:true,grip:0,over:0,lip:h}
    q.jump=q.grace=q.rebound=q.skimGrace=q.span=q.airmove=q.sequence=0
    p.bound=p.slide=p.longJump=p.vx=p.vz=p.speed=p.run=p.turn=p.lean=0
    a.catchEdge()
    g.sound?.('plank',p.x,p.z,.73)
    return
  }
}

function mantle(g,p,q,dt){
  const a=q.coping,c=p.climb
  const t=c.over=clamp((a.t+=dt)/a.duration)
  const cross=ease(.413,1,t),prev=p.y
  p.yaw=wrap(p.yaw+wrap(a.yaw-p.yaw)*(1-exp(-21*dt)))
  p.goalYaw=a.yaw
  p.y=mix(a.y,a.rim+.204,ease(0,.568,t))+(a.top-a.rim-.204)*ease(.624,1,t)
  p.x=mix(a.x,a.u,cross);p.z=mix(a.z,a.v,cross)
  p.vy=(p.y-prev)/dt;p.air+=dt
  p.clearance=max(0,p.y-a.top)
  c.lip=a.rim-p.y;c.grip=ease(0,.23,t)*(1-ease(.686,1,t))
  if(t>=1){
    q.coping=p.climb=null
    p.grounded=p.airborneRoof=true
    q.grace=.093;q.land=q.up=p.air=p.vy=p.clearance=0
    p.touchdown=.29
    p.speed=3.32*clamp(q.mag*cos(q.heading-a.yaw))
    p.vx=p.speed*sin(a.yaw);p.vz=-p.speed*cos(a.yaw)
    g.glider.settle(q,dt,a.top,0)
    g.sound?.('step',p.x,p.z,.63)
  }
}

export function parkour(g,p,q,dt){
  if(g.shield?.move?.(p,q,dt))return true
  if(q.ladderDelay>0)q.ladderDelay-=dt
  if(q.vaultDelay>0)q.vaultDelay-=dt
  if(scramble(g,p,q,dt))return true
  if(!q.rail&&!q.coping&&!q.mountEdge&&q.held&&!p.grounded&&p.air>.014&&
    !p.dismount&&!g.activity&&!p.dive&&!p.wade&&p.mode==='foot'){
    const free=!p.gliding&&!p.glide&&q.mag>.21
    if(free)catchLadder(g,p,q)
    if(!q.rail)lip(g,p,q)
    if(free&&!q.rail&&!q.coping)reach(g,p,q)
  }
  if(q.rail)climb(g,p,q,dt)
  else if(q.coping)mantle(g,p,q,dt)
  else if(q.mountEdge)vault(g,p,q,dt)
  else return false
  return true
}
