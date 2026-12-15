// Bellwether's residents navigate the artist's footpaths. Routes are
// stitched at shared survey points, so a cyclist can round a corner
// into another lane without walking through the intervening shops.
export const {hypot,sin,cos,atan2,min,max,abs,PI}=Math
export const clamp=(x,a,b)=>x<a?a:x>b?b:x
export function wrap(x){
  if(x>=-PI&&x<=PI)return x
  x%=2*PI
  return x<-PI?x+2*PI:x>PI?x-2*PI:x
}
const modulo=(v,d)=>v-d*Math.floor(v/d)
export function lanes(g){
  const all=[],joints=new Map()
  function joint(x,z){
    const id=Math.round(x*10)+','+Math.round(z*10)
    if(!joints.has(id))joints.set(id,{x,z,exits:[]})
    return joints.get(id)
  }
  for(const road of g.world.paths){
    if(road.entry)continue
    const path={name:road.id,surface:road.surface,w:road.width||3,len:0,edges:[]}
    path.shoulder=min(2.15,path.w*.5-.44)
    let prev=null
    for(const p of road.points){
      const node=joint(...p)
      if(prev&&prev!==node){
        const dx=node.x-prev.x,dz=node.z-prev.z,d=hypot(dx,dz)
        if(d>.085){
          const edge={path,a:prev,b:node,len:d,index:path.edges.length,from:path.len,
            fx:dx/d,fz:dz/d,yaw:atan2(dx,-dz)}
          path.edges.push(edge)
          path.len+=d
          prev.exits.push({edge,dir:1})
          node.exits.push({edge,dir:-1})
        }
      }
      prev=node
    }
    if(path.len<9)continue
    const c=path.edges[Math.floor(path.edges.length/2)]
    const x=c.a.x,z=c.a.z
    const populous=abs(x)<78&&(z>-62&&z<126||z>231&&z<300)
    const spacing=path.surface==='dirt'?106:populous?25:path.surface==='asphalt'?43:58
    path.desired=max(.62,path.len/spacing)*(path.name==='highStreet'?1.5:1)
    all.push(path)
  }
  const sum=all.reduce((s,r)=>s+r.desired,0)
  const scale=clamp(sum,146,324)/(sum||1)
  let count=0,due=0
  for(const path of all){
    due+=path.desired*scale
    path.slots=max(0,Math.round(due)-count)
    count+=path.slots
  }
  return all
}
function homeXY(n){
  const a=n.edge.a
  n.homeX=a.x+n.edge.fx*n.cursor
  n.homeZ=a.z+n.edge.fz*n.cursor
}
function choose(n){
  const old=n.edge
  const here=n.dir>0?old.b:old.a
  let dest=null,score=-Infinity
  const home=hypot(here.x-n.homeX,here.z-n.homeZ)
  // At the edge of a neighbourhood favour paths back toward home.
  for(const {edge,dir} of here.exits){
    if(edge===old||n.usualPath&&edge.path.name!==n.usualPath)continue
    const same=edge.path===old.path
    const straight=(old.fx*edge.fx+old.fz*edge.fz)*n.dir*dir
    const next=dir>0?edge.b:edge.a
    const distance=hypot(next.x-n.homeX,next.z-n.homeZ)
    const rate=n.mode==='bike'
    const wander=rate?186:94
    // A reversal and pause makes sense at a dead end or a long trailhead.
    if(distance>home+10&&home>1.41*wander&&next.exits.length>1)continue
    const stair=rate&&edge.path.surface==='dirt'
    // Finish an announced pass before turning across the other rider.
    const passing=n.passUntil>n.now&&straight>.78
    const cost=1.9*n.rand()+straight*.67+(same?.51:0)+(passing?6:0)
      +(home>wander?(home-distance)/max(edge.len,1)*3.5:0)
      +(rate&&edge.path.surface==='asphalt'?.54:0)-(stair?1:0)
    if(cost>score){score=cost;dest={edge,dir}}
  }
  if(!dest){
    n.dir*=-1
    n.stopFor=n.mode==='bike'?.58:1.16+n.rand()*1.7
    n.dwell='think'
  }else{
    n.edge=dest.edge
    n.dir=dest.dir
  }
  n.cursor=n.dir>0?0:n.edge.len
}
function stepAlong(n,metres){
  for(let i=0;i<12&&metres>0;i++){
    const d=n.dir>0?n.edge.len-n.cursor:n.cursor
    if(metres<d){
      n.cursor+=n.dir*metres
      break
    }
    metres-=max(d,0)
    choose(n)
    if(n.stopFor>0)break
  }
}
function sample(n,instant,dt){
  const e=n.edge
  const q=n.cursor
  const path=e.path
  const angle=e.yaw+(n.dir<0?PI:0)
  const width=path.shoulder
  const shrink=clamp((n.dir>0?q:e.len-q)*.55,.26,1)
  const offset=min(width,(n.mode==='bike'?.49:.87+n.lane*.41)*width)
  const target=offset*shrink
  if(instant){
    // Outside the working neighbourhood the lane tangent *is* the
    // actor's heading. Its perpendicular is already measured for us.
    n.lateral=target
    n.line=wrap(angle)
    const shift=clamp(target+n.sidestep+n.avoid+n.sweep,-width-.24,width+.72)*n.dir
    n.goalX=e.a.x+q*e.fx-e.fz*shift
    n.goalZ=e.a.z+q*e.fz+e.fx*shift
    return
  }
  const turnTime=1-Math.exp(-dt*5)
  n.lateral+=(target-n.lateral)*turnTime
  n.line=wrap(n.line+wrap(angle-n.line)*turnTime)
  const side=clamp(n.lateral+n.sidestep+n.avoid+n.sweep,-width-.24,width+.72)
  n.goalX=e.a.x+q*e.fx+cos(n.line)*side
  n.goalZ=e.a.z+q*e.fz+sin(n.line)*side
}
function safeAt(w,x,z,n){
  const y=w.height(x,z)
  if(y<.025||!w.clear(x,z,.315,y))return false
  if(hypot(x-1,z-18.5)<1.78||hypot(x-1.8,z-21)<2.4)return false
  n.x=x;n.z=z;n.y=y
  return true
}
export function placeOn(n,path,i,g){
  const {rand}=n
  n.dir=rand()>.5?1:-1
  n.lane=rand()-.5;n.lateral=0;n.line=0;n.sidestep=0;n.avoid=0;n.stuck=0
  n.stopFor=0;n.dwell='';n.stroll=n.mode==='bike'?4.3+rand()*3.9:1.01+rand()*.86
  n.nextRest=12+rand()*44
  n.grad=0
  const spacing=path.len/path.slots
  const first=path.name==='ribbonSouth'&&i===2?56.6:(i+.23+rand()*.54)*spacing
  const s=g.world
  for(let trial=0;trial<14;trial++){
    const t=modulo(first+(trial&1?1:-1)*Math.ceil(trial*.5)*2.13,path.len)
    const edge=path.edges.find(e=>e.from+e.len>=t)
    if(!edge)continue
    n.edge=edge;n.cursor=t-edge.from
    sample(n,true,0)
    n.yaw=n.line
    if(safeAt(s,n.goalX,n.goalZ,n)){
      homeXY(n)
      return true
    }
  }
  return false
}
// A clear patch is also clear for a smaller body anywhere inside
// its swept margin. Stay conservative over slopes and moving doors.
export function stepInLane(w,n,dx,dz,r,time){
  const x=n.x+dx,z=n.z+dz,y=n.y
  if(time<n.patchUntil&&n.patchMode===n.mode&&abs(y-n.patchY)<.039&&
      (x-n.patchX)**2+(z-n.patchZ)**2<.3588){
    n.x=x;n.z=z
    return
  }
  if(time>=n.patchNext&&dx*dx+dz*dz<.35){
    if(w.clear(n.x,n.z,r+.605,y-.042,n.mode==='bike'?1.99:1.72)){
      n.patchX=n.x;n.patchZ=n.z;n.patchY=y;n.patchMode=n.mode
      n.patchUntil=time+.476
      n.x=x;n.z=z
      return
    }
    n.patchUntil=0;n.patchNext=time+.238
  }
  w.move(n,dx,dz,r)
}
export function walk(n,g,dt,near,period){
  const {player:p,time}=g
  const ride=n.mode==='bike'
  const stop=n.chatUntil>time
  const rate=period==='night'?.87:period==='noon'?1.05:1
  n.stopFor=max(0,n.stopFor-dt)
  if(time>n.nextRest&&!stop&&!ride){
    const length=period==='noon'?1.42:3.63
    n.stopFor=length*(1+n.rand())
    n.nextRest=time+31+n.rand()*36
    n.dwell=['phone','photo','think','sip','read'][Math.floor(n.rand()*5)]
  }
  if(n.sweep||n.passUntil>time){
    const active=ride&&n.passUntil>time&&!stop
    const goal=active?n.passGoal:0
    // Critically damped movement into the passing lane and a gentler
    // return after the rear wheel clears the slower traveller.
    const rate=active?7.6:3.96,decay=Math.exp(-rate*dt)
    const distance=n.sweep-goal,velocity=n.sweepRate+rate*distance
    n.sweep=goal+(distance+velocity*dt)*decay
    n.sweepRate=(n.sweepRate-rate*velocity*dt)*decay
    if(!active&&abs(n.sweep)<.0001)n.sweep=n.sweepRate=0
  }
  const react=n.jumpAside>time&&n.passUntil<time
  const wait=n.stopFor>0
  if(react||n.sidestep){
    n.sidestep+=((react?n.stepDir:0)-n.sidestep)*(1-Math.exp(-dt*(react?10:3.1)))
    if(!react&&abs(n.sidestep)<.0001)n.sidestep=0
  }
  const pace=stop||wait?0:n.stroll*rate*(react?.74:1)*(n.yieldTo>time?.45:1)
  const smooth=1-Math.exp(-dt*(stop||wait?10:5.3))
  n.speed+=(pace-n.speed)*smooth
  if(!near){
    if(!wait&&!stop)stepAlong(n,n.speed*dt)
    sample(n,true,dt)
    n.x=n.goalX;n.z=n.goalZ;n.yaw=n.line
    n.avoid=0
    return
  }
  const w=g.world,x=n.x,z=n.z,y=n.y
  if(!wait&&!stop&&(n.goalX-x)**2+(n.goalZ-z)**2<1.8225)stepAlong(n,n.speed*dt)
  sample(n,false,dt)
  if(n.avoid)n.avoid=abs(n.avoid)<.0001?0:n.avoid*Math.exp(-dt*3.5)
  const dx=n.goalX-x,dz=n.goalZ-z,error=Math.sqrt(dx*dx+dz*dz)
  let yaw=n.line
  if(stop&&!ride&&error<.25)yaw=atan2(p.x-x,z-p.z)
  else if(n.engageUntil>time&&n.friend&&!ride&&n.stopFor>.2&&error<.33)yaw=atan2(n.friend.x-x,z-n.friend.z)
  else if(error>.08&&pace>.15){
    const dir=atan2(dx,-dz)
    yaw+=clamp(wrap(dir-yaw),-.71,.71)*(ride&&abs(n.sweepRate)>.09?.93:clamp(error,0,1))
  }
  const angular=clamp(wrap(yaw-n.yaw),-dt*6.2,dt*6.2)
  n.yaw=wrap(n.yaw+angular)
  // Never push the player. Stand to one side and let them through.
  const cap=(n.speed+(react?3.4:stop?.81:1.33))*dt
  const t=min(cap/max(.001,error),1)
  if(t>0&&error>.001)stepInLane(w,n,dx*t,dz*t,ride?.36:.29,time)
  const dist=Math.sqrt((n.x-x)**2+(n.z-z)**2)
  const ground=w.height(n.x,n.z)
  if(ground<.015||abs(ground-y)>max(.52,dist*.94)){
    n.x=x;n.z=z
    n.stuck+=dt
  }else{
    n.y=ground
    if(dist<dt*.15&&error>.5)n.stuck+=dt
    else n.stuck=max(0,n.stuck-dt*.39)
  }
  if(n.stuck>.59){
    n.dir*=-1
    n.stuck=0;n.lane=-n.lane
    // A door can close or a tree can sit on the outer edge of a bend.
    // Reproject to the footpath before turning back.
    const e=n.edge
    n.cursor=clamp((n.x-e.a.x)*e.fx+(n.z-e.a.z)*e.fz,0,e.len)
    n.goalX=n.x;n.goalZ=n.z
    n.avoid=-n.lateral
    return
  }
  if(ride){
    n.pitch+=(atan2(n.y-y,max(.06,dist))-n.pitch)*(1-Math.exp(-dt*7))
    const target=angular/max(dt,.001)
    n.steer+=(clamp(target*.21,-.39,.39)-n.steer)*smooth
    n.lean+=(clamp(target*.13,-.18,.18)-n.lean)*smooth
    n.pedal=modulo(n.pedal+dist*.94,2*PI)
    n.wheel=modulo(n.wheel+dist/.345,2*PI)
  }
  n.stride=modulo(n.stride+dist*4.2,2*PI)
}
export function avoid(n,m,dt){
  if(n===m||!n.edge||n.aside||n.chatUntil>n.now)return
  const dx=m.x-n.x,dz=m.z-n.z
  const ahead=dx*sin(n.yaw)-dz*cos(n.yaw)
  if(ahead<-.35||ahead>3.36)return
  const side=dx*cos(n.yaw)+dz*sin(n.yaw)
  if(abs(side)>1.1)return
  if(ahead<1.6&&abs(side)<.61&&cos(m.yaw-n.yaw)>.34){
    n.yieldTo=n.now+.47
  }
  const shift=(side>.02?-1:1)*max(.25,(1.1-abs(side)))*max(.17,(2.4-ahead))*2.22
  n.avoid=clamp(n.avoid+dt*shift,-1.45,1.45)
}
