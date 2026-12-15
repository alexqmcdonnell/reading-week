// Read several metres of the ground the player is actually crossing.
// Grade is rise per horizontal metre. Sampling only the triangle under a
// shoe would catch thresholds, benches and single steps at the shoreline.
const {sin,cos,exp,abs,min,max,atan2,hypot,floor}=Math
const bound=(x,a=0,b=1)=>max(a,min(b,x))
const ease=(a,b,x)=>{x=bound((x-a)/(b-a));return x*x*(3-2*x)}
const blend=(x,y,k,dt)=>x+(y-x)*(1-exp(-dt*k))
const angle=x=>atan2(sin(x),cos(x))
const sound=(g,id,k)=>g.sound?.(id,g.player.x,g.player.z,k)
const loose=p=>p.surface==='grass'||p.surface==='dirt'

export function releaseSlope(p){
  if(!p.slopeMove)return
  p.slopeMove=null
  p.slide=0
}
function face(p,yaw,dt,k){
  const change=bound(angle(yaw-p.yaw)*(1-exp(-dt*k)),-18*dt,18*dt)
  p.goalYaw=yaw
  p.yaw=angle(p.yaw+change)
  p.turn=change/dt
  p.lean=blend(p.lean,0,15,dt)
}
function enter(g,p,q,kind,grade){
  const side=cos(p.stride)>0?1:-1
  const slide=kind==='slide'
  const m=p.slopeMove={kind,side,turn:0,grade,sideGrade:0,phase:0,roll:0,age:0,
    speed:p.speed,weight:slide?p.slide:0,drop:0,steep:0,exit:0,ground:g.world.height,
    glide:p.speed*hypot(1,min(grade,.61)),lastSpeed:p.speed}
  q.rebound=q.skim=q.skimGrace=q.span=q.sequence=q.runout=0
  p.leadFoot=side
  if(slide){
    sound(g,loose(p)?'rustle':'cloth',.68)
    g.grove?.rustle?.(p.x,p.z,.73)
  }else{
    p.slide=0
    sound(g,'cloth',.39)
  }
  return m
}

// A shoulder roll belongs on the apron, never halfway down a pitch.
// Check the runout against the same radius and clearance as a runner.
function room(w,p,x,z){
  for(let d=.24;d<p.speed*.67+.6;d+=.366){
    const u=p.x+x*d,v=p.z+z*d,h=w.height(u,v)
    if(h<.04||abs(h-p.y)>.43*d+.18||w.clear&&!w.clear(u,v,.34,h))return false
  }
  return true
}

function downhill(g,p,q,m,dt,gx,gz){
  const travel=p.speed>.1?atan2(p.vx,-p.vz):q.heading
  const delta=angle(q.heading-travel)
  const along=q.mag*cos(delta),steer=q.mag*sin(delta)
  const cross=-gx*cos(travel)-gz*sin(travel)
  const rolling=m.roll>0&&m.roll<1
  const brake=along<-.33||q.brake>.24
  if((brake||m.age>.12&&p.speed<.44||q.edge>0&&p.speed<1.84)&&!rolling){
    m.abort=true
    return false
  }
  // The fall line supplies the side force. Steering can cut across it
  // and carry onto a trail. A planted heel arrests a reversal.
  const curve=bound(cross*10/max(3.5,p.speed)+3.37*steer,-4.6,4.6)
  const yaw=travel+curve*dt*(rolling?.44:1)
  m.turn=blend(m.turn,curve/4.6,10,dt)
  const x=sin(yaw),z=-cos(yaw)
  const grade=-gx*x-gz*z
  // In a narrow gully tuck the legs under the body before the far
  // bank comes up. Never carry a downhill pose up the opposite wall.
  const lead=.79+p.speed*.128
  if(!rolling&&(grade<-.24||m.ground(p.x+x*lead,p.z+z*lead)-p.y>lead*.46)){
    m.abort=true
    return false
  }
  const falling=grade>.303&&!m.roll
  if(falling)m.exit=0
  else m.exit+=dt
  if(!m.roll&&m.exit>.038&&m.drop>=3.6&&m.steep>1.74&&p.speed>6.21&&
     q.edge<=0&&grade<.265&&abs(steer)<.66&&room(g.world,p,x,z)){
    m.roll=.001
    m.duration=bound(.608-.009*p.speed,.476,.55)
    sound(g,'cloth',.76)
  }
  if(m.roll>0&&m.roll<1){
    const old=m.roll
    m.roll=min(1,old+dt*(brake?1.64:1)/m.duration)
    if(m.roll>=.395&&old<.395)sound(g,'land',.49)
    if(m.roll>=.91&&old<.91)sound(g,'step',.6)
    if(m.roll===1)m.exit=.3
  }else if(m.exit>.3)return false

  // Tangential gravity, drag and the resistance of a carve. Keep speed
  // over a shallow dip, and let it dissipate on the flat after the toes
  // touch down. There is no forced auto-run at the end of the slide.
  const friction=(p.surface==='sand'?3.46:1.85)+1.04*abs(steer)
  const gravity=13.4*grade/hypot(1,grade)
  const drag=friction+.021*m.glide*m.glide
  const push=max(0,along)*(m.glide<4?9:1.6)
  const accel=m.roll?-(brake?21:5.8):falling?gravity-drag+push:min(0,gravity-drag-2.6)
  // Budget speed along the surface. Simply applying horizontal speed
  // to a near-vertical face would multiply the fall by the grade.
  if(p.speed<m.lastSpeed-.01)m.glide*=p.speed/m.lastSpeed
  m.glide=bound(m.glide+accel*dt,0,15.6)
  const speed=m.lastSpeed=m.glide/hypot(1,max(0,.59*grade+.41*m.grade))
  p.vx=x*speed;p.vz=z*speed
  face(p,yaw,dt,24)
  q.rebound=q.skimGrace=.185
  p.slide=m.weight=max(m.weight,ease(0,.178,m.age))*(m.roll?1:1-ease(.158,.427,m.exit))
  return true
}

function uphill(p,q,m,dt,gx,gz){
  if(q.mag)m.line=q.heading
  const yaw=m.line
  const x=sin(yaw),z=-cos(yaw)
  const grade=gx*x+gz*z
  if(grade<.334)return false
  // Specify pace along the rock. A metre of almost vertical climbing
  // takes as much effort as a whole metre of scrambling across a bank.
  const steep=ease(.47,1.49,grade)
  const pace=(2.64-.79*steep+(q.sprint?.68:0))*bound(q.boost,.8,1.24)
  const target=pace*q.mag/hypot(1,grade)
  const speed=min(5/hypot(1,grade),p.speed+bound(target-p.speed,-43*dt,23*dt))
  p.vx=x*speed;p.vz=z*speed
  // Across a traverse keep the chest turned into the face, while
  // respecting the player's exact intended path with the feet.
  const normal=atan2(gx,-gz)
  face(p,yaw+angle(normal-yaw)*.81*ease(.35,1.36,hypot(gx,gz)),dt,27)
  m.turn=blend(m.turn,bound(p.turn/6,-1,1),13,dt)
  m.weight=ease(0,.177,m.age)
  return true
}

// Called before the ordinary held-jump landing skim. A gentle approach
// stays a run. Even a long downhill coast still accepts the next jump.
export function hill(g,p,q,dt){
  let m=p.slopeMove
  const fall=q.land===0?q.fall:0
  q.fall=0
  if(!p.grounded||p.climb||p.wade>.055||p.gliding||p.airborneRoof||g.glider?.flying||
     p.sportPose||p.knots?.kind||p.surface==='indoor'||p.surface==='wood'||p.dismount||
     g.activity?.freeze||p.y<-.04){
    releaseSlope(p)
    return false
  }
  const dropped=!q.mag&&p.speed<1.35&&fall>9.5
  if(!m&&(!q.mag&&p.speed<1.35&&!dropped||q.edge>.15||q.brake>.24))return false
  const ground=g.world.height,x=p.x,z=p.z
  if(abs(ground(x,z)-p.y)>.081){
    releaseSlope(p)
    return false
  }
  const r=.58
  const gx=(ground(x+r,z)-ground(x-r,z))/(2*r)
  const gz=(ground(x,z+r)-ground(x,z-r))/(2*r)
  if(!m){
    // A long fall straight onto a bank still has momentum. Pick up
    // the fall line even if the player has let go of the stick.
    const yaw=dropped?atan2(-gx,gz):q.mag?q.heading:atan2(p.vx,-p.vz)
    const a=sin(yaw),b=-cos(yaw)
    const slope=gx*a+gz*b,grade=abs(slope)
    const up=slope>0
    if(grade<(up?.48:.412)||up&&!q.mag)return false
    if(!dropped&&(p.speed>1.1&&p.vx*a+p.vz*b<p.speed*.66||cos(yaw-p.yaw)<.73))return false
    // A real bank must extend across several campus mesh cells. Check
    // for exposure behind as well, so landing halfway down also works.
    const s=up?1:-1
    const near=(ground(x+1.25*a,z+1.25*b)-p.y)*s
    const far=(ground(x+2.95*a,z+2.95*b)-p.y)*s
    const back=(p.y-ground(x-1.94*a,z-1.94*b))*s
    if(near<.334||max(far,near+back)<(up?1.26:1.12)||max(far-near,back)<.46)return false
    if(grade>3||max(near,far-near,back)>4.8){
      // The island has continuous steep cuttings as well as true
      // vertical cliffs. Only the cliff handhold system can catch a lip.
      const f=ground(x+.5*a,z+.5*b),r=ground(x-.5*a,z-.5*b)
      if(abs(f-p.y)>3.4||abs(r-p.y)>3.4||abs(f+r-2*p.y)>1.86)return false
    }
    m=enter(g,p,q,up?'climb':'slide',grade)
    if(!up&&fall>0){
      m.glide=max(m.glide,min(10.5,fall*.74*grade/hypot(1,grade)))
      if(dropped){
        p.speed=m.lastSpeed=m.glide/hypot(1,grade)
        p.vx=p.speed*a;p.vz=p.speed*b
      }
    }
  }
  m.age+=dt
  const slide=m.kind==='slide'
  const active=!m.fading&&(slide?downhill(g,p,q,m,dt,gx,gz):uphill(p,q,m,dt,gx,gz))
  if(!active){
    if(!m.fading){
      m.fading=dt;m.last=m.weight
      if(slide&&!m.abort&&p.speed>5.6)q.runout=.49
    }
    else m.fading+=dt
    m.weight=m.last*(1-ease(0,m.abort?.091:.15,m.fading))
    if(slide)p.slide=m.weight
    if(m.weight<.001)releaseSlope(p)
    return false
  }
  return true
}

// Measure grip beats and exposure after collision resolution, including
// vertical travel. A climber resting on a handhold stays perfectly still.
export function foothold(g,p,d,dy,dt){
  const m=p.slopeMove
  if(!m)return
  if(!p.grounded||p.wade>.055){releaseSlope(p);return}
  if(m.fading)return
  const slide=m.kind==='slide',prev=m.phase
  m.phase+=hypot(d,dy)
  m.speed=(m.phase-prev)/dt
  const x=sin(p.yaw)*.36,z=-cos(p.yaw)*.36,h=m.ground
  const rise=(h(p.x+x,p.z+z)-h(p.x-x,p.z-z))/.72
  const cross=(h(p.x-z,p.z+x)-h(p.x+z,p.z-x))/.72
  m.grade=blend(m.grade,bound(slide?-rise:rise,0,5.5),34,dt)
  m.sideGrade=blend(m.sideGrade,bound(cross,-1.57,1.57),24,dt)
  if(slide){
    m.drop-=dy
    if(m.grade>=.625)m.steep+=d
    if(!m.roll&&floor(m.phase/5.36)>floor(prev/5.36)){
      sound(g,loose(p)?'rustle':'cloth',.21+.16*ease(3,12,p.speed))
      g.grove?.rustle?.(p.x,p.z,.44)
    }
  }else if(floor(m.phase*2)>floor(prev*2)){
    const beat=floor(m.phase*2)
    sound(g,beat%3?'step':'cloth',beat%2?.33:.45)
  }
}
