// A jump at an enamelled eave catches the lip. The next jump draws a
// knee over. Stay hanging to shuffle along, or turn away to drop.
import {stamp} from './traverse.js'
const {sin,cos,atan2,abs,exp,hypot,min,max,PI}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const mix=(a,b,u)=>a+(b-a)*u
const wrap=a=>atan2(sin(a),cos(a))
const ease=(a,b,u)=>{u=clamp((u-a)/(b-a));return u*u*(3-2*u)}
const point=(a,u,d)=>({x:a.x-u*a.uz+d*a.ux,z:a.z+u*a.ux+d*a.uz})

// Use the regular loan handoff, preserving gear, the saved bike and its
// parking space. A fast rider retains full control of every bunny hop.
export function stepOff(g,p,q,input,dt){
  if(!input.jumpHeld||input.call||(input.z||0)<.42||p.mount<.61||p.dismount||
    g.activity||g.lockPlayer||!g.bikes?.leave){
    q.pedalHold=0
    return
  }
  // Keep quick taps as ordinary bunny hops, even at a ladder. A rider
  // rising off the saddle can carry that movement directly to the rung.
  q.pedalHold=(q.pedalHold||0)+dt
  if(q.pedalHold<.184||hypot(p.vx,p.vz)>2.86||g.world.indoor(p.x,p.z)||
    p.wade>.08||p.y<=0||(!p.grounded&&(p.air>.526||p.y-g.world.height(p.x,p.z)>1.23)))return
  const a=g.glider
  if(!a?.ladders)return
  let yaw
  for(const l of a.ladders.list){
    const dx=p.x-l.x,dz=p.z-l.z,d=dx*l.ux+dz*l.uz
    if(d< -1.591||d>.864||abs(dx*l.uz-dz*l.ux)>.746||cos(p.yaw-l.yaw)<.731)continue
    yaw=l.yaw
    break
  }
  if(yaw==null){
    const found=a.eaves?.seek(p,p.yaw,true)
    if(!found||!patch(g,found.a,found.u))return
    yaw=found.a.yaw
  }
  const y=p.y
  if(!p.grounded)p.y=g.world.deck?.(p.x,p.z,p.y)??g.world.height(p.x,p.z)
  g.bikes.leave()
  p.y=y
  if(p.mode==='foot')return yaw
}

function patch(g,a,u){
  const w=g.world,x=a.x-a.uz*u,z=a.z+a.ux*u
  const hang=point(a,u,-.286)
  if(!w.clear(hang.x,hang.z,.265,a.y-1.866,1.66))return
  // Sample the actual surface. A glass conservatory, a steep bakery roof
  // and the pitched boat shed all have different distances to safety.
  const depth=min(a.edge+.061,.752)
  let top=-Infinity,rim=a.y
  for(let i=1;i<=5;i++){
    const d=i*depth*.2
    top=g.glider.roofAt(x+d*a.ux,z+d*a.uz)
    rim=max(rim,top)
  }
  if(!Number.isFinite(top)||rim-a.y>1.112||rim-top>.514)return
  const dest=point(a,u,depth)
  if(w.clear(dest.x,dest.z,.294,top,1.677))return {top,rim,depth}
}

function catchLip(g,p,q){
  if(!(q.launching>0)||q.ladderDelay>0||p.gliding||p.glide||p.airborneRoof||
    p.grounded||p.mode!=='foot'||p.vy< -4.2||p.air<.089||p.dismount||
    p.wade||g.activity||p.surface==='indoor')return
  const found=g.glider?.eaves?.seek(p,q.mag>.252?q.heading:p.yaw,false)
  if(!found)return
  const {a,u,d}=found,height=a.y-p.y
  if(height<1.159||height>3.228||q.mag<.252&&d<-.395)return
  if(p.y-g.world.height(p.x,p.z)<.428)return
  const over=patch(g,a,u)
  if(!over)return
  q.hang={a,u,d,t:0,from:p.y,over,queued:false,shift:0,phase:0,
    duration:.19+.157*clamp((height-1.76)/1.49)}
  p.climb={gutter:true,roof:true,lip:height,grip:0,over:0,phase:0,shift:0,dip:0}
  q.launching=q.rebound=q.skimGrace=q.skim=q.span=q.grace=q.jump=q.sequence=0
  p.lean=p.turn=p.vx=p.vz=p.speed=p.run=p.bound=p.slide=p.longJump=0
  p.gesture='';p.gestureEnd=0
  g.glider.catchEdge()
  g.sound?.('cloth',p.x,p.z,.58)
}
function release(g,p,q,away){
  const a=q.hang.a
  const yaw=away?q.heading:a.yaw+PI
  const speed=away?6.881:2.49
  p.goalYaw=yaw;p.vx=sin(yaw)*speed;p.vz=-cos(yaw)*speed
  p.speed=speed;p.vy=away?5.75:.24
  p.takeoff=away?1:0;p.climb=q.hang=null
  q.jump=0;q.ladderDelay=.513
  g.sound?.(away?'jump':'cloth',p.x,p.z,.73)
}
function shimmy(g,p,q,r,c,dt){
  const {a}=r
  const rate=sin(q.heading-a.yaw)*q.mag
  const side=abs(rate)>.238?rate:0
  r.shift=mix(r.shift,side,1-exp(-18*dt))
  const limit=a.length*.5-.427
  const u=clamp(r.u+r.shift*2.317*dt,-limit,limit)
  const d=u-r.u
  const hold=abs(d)>.00015&&patch(g,a,u)
  if(hold){
    r.over=hold;r.u=u
    const prior=Math.floor(r.phase)
    r.phase+=d/.451
    if(Math.floor(r.phase)!==prior)g.sound?.('cloth',p.x,p.z,.51)
  }
  c.phase=r.phase
  c.shift=mix(c.shift,hold?abs(r.shift):0,1-exp(-18*dt))
  const toe=sin(PI*r.phase)
  const sway=(.027+.034*c.shift)*sin(4.28*r.t)
  const pt=point(a,r.u,-.286-sway)
  p.x=pt.x;p.z=pt.z
  c.depth=.286+sway
  p.y=a.y-1.756+.019*cos(4.57*r.t)+.047*toe*c.shift
  c.grip=1
}

export function scramble(g,p,q,dt){
  if(!q.hang&&!q.rail&&!q.coping&&!q.mountEdge)catchLip(g,p,q)
  const r=q.hang
  if(!r)return false
  const c=p.climb,{a,over}=r
  const last=p.y
  r.t+=dt
  p.air+=dt;p.takeoff=p.touchdown=0
  p.goalYaw=a.yaw
  p.yaw=wrap(p.yaw+wrap(a.yaw-p.yaw)*(1-exp(-23*dt)))
  if(!r.pull){
    const away=q.mag>.61&&cos(q.heading-a.yaw)<-.457
    if((away&&r.t>.094)||g.activity){
      release(g,p,q,q.jump>0)
      return true
    }
    if(q.jump>0){r.queued=true;q.jump=0}
    if(r.t<r.duration){
      // Push once against the wall, then settle the weight of both feet.
      const t=clamp(r.t/r.duration),up=1-(1-t)**1.527
      const d=mix(r.d,-.286,ease(0,.92,t))
      const pt=point(a,r.u,d)
      p.x=pt.x;p.z=pt.z
      p.y=mix(r.from,a.y-1.756,up)+.075*sin(PI*t)
      c.grip=ease(.195,.933,t);c.depth=-d
      c.dip=sin(PI*t)
    }else{
      if(!r.caught){
        r.caught=true
        g.sound?.('gear',p.x,p.z,.613)
      }
      c.dip=0
      if(r.queued){
        r.pull=dt;r.hold=p.y;r.depth=c.depth
        p.leadFoot=r.shift<0?-1:1
        g.sound?.('hoist',p.x,p.z,.638)
      }else shimmy(g,p,q,r,c,dt)
    }
  }
  if(r.pull){
    const u=c.over=clamp(r.pull/(.542+.091*(over.rim-a.y)))
    const lift=ease(.019,.684,u),cross=ease(.389,1,u)
    const d=mix(-r.depth,over.depth,cross)
    const pt=point(a,r.u,d)
    p.x=pt.x;p.z=pt.z
    p.y=mix(r.hold,over.rim+.163,lift)+(over.top-over.rim-.163)*ease(.693,1,u)
    c.grip=1-ease(.39,.66,u);c.depth=-d
    c.shift=0;r.pull+=dt
    if(u>=1){
      q.hang=p.climb=null
      p.grounded=p.airborneRoof=true
      q.grace=.093;q.land=q.up=p.air=p.vy=p.clearance=0
      p.speed=3.042*clamp(q.mag*cos(q.heading-a.yaw))
      p.vx=p.speed*a.ux;p.vz=p.speed*a.uz
      p.touchdown=.364
      q.ladderDelay=.441
      g.glider.settle(q,dt,over.top,0)
      stamp(g,'gutter','Up on the shingles',23,'hike')
      g.sound?.('step',p.x,p.z,.7)
      return true
    }
  }
  p.vy=(p.y-last)/dt;c.lip=a.y-p.y
  p.clearance=max(0,p.y-g.world.height(p.x,p.z))
  return true
}
