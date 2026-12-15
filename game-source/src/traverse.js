// Extra ways to use the same two contacts: a direction and Jump.
// There is no global combo meter. Each move leaves a brief physical
// opportunity for the next one, measured in seconds of simulation time.
const {sin,cos,abs,atan2,exp,hypot,min,max,sign,sqrt}=Math
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const blend=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt))
const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const wrap=x=>atan2(sin(x),cos(x))
const ahead=(p,q)=>p.vx*sin(q.heading)-p.vz*cos(q.heading)
const forward=p=>p.vx*sin(p.yaw)-p.vz*cos(p.yaw)
const sound=(g,p,id,n)=>g.sound?.(id,p.x,p.z,n)

export function stamp(g,key,title,n,skill='jump'){
  const id='traverse:'+key
  if(!g.activity&&!g.profile?.stamps?.[id])g.award?.(skill,n,0,title,id)
}

export function resetFlow(p,q){
  p.slide=p.bound=p.manual=p.whip=p.salute=p.longJump=0
  p.climb=p.slopeMove=null
  p.leadFoot=1
  q.rebound=q.sequence=q.span=q.skim=q.skimGrace=q.runout=q.fall=0
  q.rear=q.distance=q.pop=q.push=q.charge=0
  q.thrown=q.chime=q.caught=q.airmove=0
  q.rail=q.mountEdge=q.coping=null
  q.hang=null
  q.launching=q.stepOff=0
  q.ladderDelay=q.vaultDelay=0
}

// The club borrows a bicycle with all its tricks. Hold rewards for the line.
const canRide=(g,bike)=>!g.activity||bike&&g.activity.id==='derby'&&g.activity.go

// Before processing the next jump. Ground contact, a handful of steps,
// and the follow-through of a slide all count as a fair take-off.
export function launchFlow(g,p,q,bike){
  if(!canRide(g,bike)||p.wade>.09||p.dismount)return
  if(bike){
    if(q.pop>0&&forward(p)>3.7&&q.edge<=0){
      p.vy+=.86
      q.caught=q.distance
      sound(g,p,'release',.76)
    }else q.caught=0
    q.push=q.rear=q.pop=0
    return
  }
  q.launching=.762
  const spring=q.rebound>0&&q.mag>.48&&ahead(p,q)>3.52&&p.surface!=='indoor'
  const slide=spring&&q.skimGrace>0
  q.sequence=spring?1+q.sequence%3:1
  p.leadFoot=spring?-p.leadFoot:cos(p.stride)>0?1:-1
  p.bound=q.sequence-1
  p.longJump=slide?1:0
  q.rebound=q.skim=q.skimGrace=q.span=0
  q.airmove=1
  if(!spring)return
  // The third leap favours height. Leaving a slide favours distance.
  const extra=p.bound===2?1.92:1.02
  p.vy+=extra*(slide?.72:1)
  const kick=(slide?2.03:.96)+(p.bound===2?.54:0)
  q.span=clamp(p.speed+kick,0,slide&&p.slopeMove?max(p.speed,13.1):13.1)
  p.vx*=q.span/p.speed;p.vz*=q.span/p.speed;p.speed=q.span
}

// Aim with the stick while keeping take-off speed on a clean arc. A
// sharp turn or releasing the stick still provides the usual air brake.
export function strideTarget(p,q,ordinary,aligned){
  if(!q.span||p.grounded||q.mag<.36)return ordinary
  return max(ordinary,q.span*aligned*ease(.36,.87,q.mag))
}

function landFeet(g,p,q){
  q.span=0
  q.fall=p.air>.19?max(0,-p.vy):0
  const clean=q.mag>.42&&ahead(p,q)>3.94&&p.air>.173&&q.edge<=0&&p.surface!=='indoor'
  if(clean){
    if(p.bound===2&&q.airmove)stamp(g,'three','Three skips to class',26)
    else if(p.gliding&&q.airmove===2)stamp(g,'paper','From a slide to a glide',28)
    if(!q.airmove)q.sequence=1
    q.rebound=.294
    if(q.held&&q.jump<=0){
      q.skim=.558
      const speed=min(14,p.speed+.7),scale=speed/p.speed
      p.vx*=scale;p.vz*=scale;p.speed=speed
      sound(g,p,p.surface==='grass'||p.surface==='dirt'?'rustle':'cloth',.74)
      g.grove?.rustle?.(p.x,p.z,.68)
    }
  }else q.rebound=q.sequence=0
  p.bound=p.longJump=q.airmove=0
}

export function sliding(p,q,dt){
  if(p.gliding){
    if(p.longJump)q.airmove=2
    q.span=0
  }
  q.rebound=max(0,q.rebound-dt)
  q.skimGrace=max(0,q.skimGrace-dt)
  if(!p.grounded||p.wade>.06||!q.held||q.mag<.2||p.speed<3||q.edge>0||
     ahead(p,q)<1.7||p.surface==='indoor')q.skim=0
  const moving=q.skim>0
  if(!p.slopeMove)p.slide=blend(p.slide,moving?ease(0,.143,q.skim):0,moving?23:27,dt)
  if(!moving)return false
  q.rebound=q.skimGrace=.185
  const slope=clamp(q.grade,-.42,.42)
  q.skim=max(0,q.skim-dt*(1+1.48*slope))
  const direction=atan2(p.vx,-p.vz)
  const delta=wrap(q.heading-direction)
  const heading=direction+clamp(delta,-dt*3.28,dt*3.28)
  const loss=(p.surface==='sand'?4.3:2.81)+14*slope+1.25*abs(delta)
  const speed=clamp(p.speed-dt*loss,0,14)
  p.vx=sin(heading)*speed;p.vz=-cos(heading)*speed
  const angle=wrap(heading-p.yaw)
  p.turn=clamp(angle*19,-12,12)
  p.yaw=wrap(p.yaw+dt*p.turn);p.goalYaw=heading
  p.lean=blend(p.lean,clamp(delta,-.31,.31),11,dt)
  p.pitch=blend(p.pitch,0,14,dt)
  return true
}

function landBike(g,p,q){
  const good=p.air>.19&&forward(p)>4.25&&q.edge<=0&&abs(p.slip)<.55&&p.vy< -1.95&&p.surface!=='indoor'
  if(good){
    if(q.chime)stamp(g,'bell','Mid-air courtesy ding',27)
    else if(q.caught>=5)stamp(g,'pop','One wheel, then none',31,'pedal')
    else if(q.thrown>.56&&abs(p.slip)<.25)stamp(g,'whip','Kicked out and caught',23)
    if(q.held&&q.z>=-.17&&q.brake<.12&&abs(q.steer)<.74){
      // Let go of the pedals before touching down to balance on the rear
      // wheel. Accelerating rolls the front back down and drives the bike.
      if(q.z<=.22){
        q.rear=1
        q.distance=0
        sound(g,p,'release',.77)
      }else{
        const load=clamp((-p.vy-2.65)/4)
        q.charge=load*(.78+.27*q.thrown+.34*clamp(-q.grade*5))
        q.push=.173
        sound(g,p,'shift',.69)
      }
    }
  }
  q.chime=q.caught=q.thrown=0
}

// A held hop lets the rider move the *frame* under them. Travel and
// camera yaw are still the travel yaw. Predict tyre contact to square
// the bike up automatically before a landing, even on a short bunny hop.
export function tricks(g,p,q,dt){
  const free=canRide(g,true)&&!p.wade&&p.surface!=='indoor'&&(p.mount??1)>.95
  const air=free&&!p.grounded&&forward(p)>3.9&&q.edge<=0
  let swing=0,salute=0
  if(air){
    const contact=(p.vy+sqrt(p.vy*p.vy+37*max(0,p.clearance)))/18.5
    const lift=ease(.018,.171,p.air)*ease(.04,.205,contact)
    if(g.input?.bell&&contact>.14)q.chime=1
    if(q.held)swing=sign(q.x)*ease(.28,.88,abs(q.x))*lift
    if(q.chime)salute=lift
    q.thrown=max(q.thrown,abs(swing))
  }
  p.whip=blend(p.whip,swing,swing?22:34,dt)
  p.salute=blend(p.salute,salute,salute?24:36,dt)
  q.pop=max(0,q.pop-dt)
  if(!free||!p.grounded||forward(p)<3.46||q.edge>0||q.brake>.1){
    q.push=q.rear=0
  }else if(q.rear){
    const back=q.z<-.18||abs(q.steer)>.79
    if(!q.held||back||q.z>.22||q.distance>=52){
      if(q.z>.22&&!back){
        q.charge=.46+.34*clamp(q.distance/14)
        q.push=.173
        sound(g,p,'shift',.74)
      }
      q.rear=0
    }else{
      q.pop=.205
      q.distance+=dt*p.speed
      if(q.distance>=13&&q.distance-dt*p.speed<13)stamp(g,'rear','Thirteen metres on one wheel',32,'pedal')
    }
  }
  p.manual=blend(p.manual,q.rear,14+(q.rear?0:5),dt)
  if(q.push>0){
    if(q.z<.15||abs(q.steer)>.78){q.push=0;return}
    const push=q.charge*min(dt,q.push)/.173
    q.push-=dt
    const speed=min(25.5,p.speed+push),scale=speed/p.speed
    p.vx*=scale;p.vz*=scale;p.speed=speed
    p.pump=max(p.pump,clamp(q.push*5.2))
    p.carry=max(p.carry,q.charge*.71)
  }
}

export function touchFlow(g,p,q,bike,height){
  if(canRide(g,bike)&&height>-.05&&!p.dismount){
    if(bike)landBike(g,p,q)
    else landFeet(g,p,q)
  }else resetFlow(p,q)
}
