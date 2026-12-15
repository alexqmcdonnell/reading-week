// Bellwether locomotion. Yaw is clockwise from north. Body velocity is in
// world coordinates so a jump, a sideways landing and a skid share momentum.
import {resetFlow,launchFlow,touchFlow,strideTarget,sliding,tricks} from './traverse.js'
import {ledgeFloor,parkour} from './parkour.js'
import {offshore} from './lake/channel.js'
import {hill,foothold,releaseSlope} from './grades.js'
import {stepOff} from './scramble.js'
const {sin,cos,atan2,atan,abs,exp,hypot,max,min,PI,sqrt,sign}=Math
const TAU=PI*2
const clip=(x,lo=0,hi=1)=>min(hi,max(lo,x))
const angle=x=>atan2(sin(x),cos(x))
const blend=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt))
const pulse=(a,b,x)=>{x=clip((x-a)/(b-a));return x*x*(3-2*x)}
const approach=(v,t,d)=>v+clip(t-v,-d,d)
const states=new WeakMap()
const WHEEL=.345, BASE=1.112
const gear=(g,k)=>clip((g.mods?.[k]||1)*(g.flavour?.[k]||1),.65,1.45)
const FX=(g,p,id,k=1)=>g.sound?.(id,p.x,p.z,clip(k))
// Metres fallen from the top of a flight before a landing counts as big.
// Well above any jump on flat ground, even with spring-heeled boots.
const BIG_DROP=4
// The swimmer's hop: seconds up and down, and metres out of the water.
const HOP=.62,HOP_HEIGHT=.55
const deck=(w,p,x,z)=>w.deck?.(x,z,p.y)??w.height(x,z)
const floorAt=(g,x,z)=>g.glider?.flying?g.glider.ground(g.player,x,z):
  ledgeFloor(g.world,g.player,x,z,deck(g.world,g.player,x,z))
const underfoot=(w,p)=>p.mode==='canoe'||p.mode==='swim'||p.wade>.06?'water':p.airborneRoof?'stone':w.surface(p.x,p.z)

export function resetMotion(g){
  const p=g.player
  g.glider?.reset?.()
  g.lake?.sailing?.reset?.()
  p.honkedAt=-10
  p.sail=p.sheet=p.tack=0
  for(const k of ['yaw','vx','vy','vz','air','pitch','lean','steer','stride','wheel','pedal','touchdown','takeoff','wade','slip','cadence','turn','run','paddle','braking'])p[k]??=0
  p.speed=hypot(p.vx,p.vz)
  p.goalYaw=p.yaw
  p.stroke=1
  p.jolt=p.accel=p.pump=p.carry=0
  p.suspension=p.clearance=0
  p.soleX=p.soleZ=0
  p.pullUp=p.boardBoat=p.dive=0
  const q={mode:p.mode,prevX:p.x,prevZ:p.z,up:0,wheel:p.speed/WHEEL,
    look:0,settle:0,steer:0,grade:0,curve:0,
    grace:0,jump:0,impact:0,skid:0,edge:0,stroke:0,
    land:p.grounded?1:0,held:false,nudge:0}
  resetFlow(p,q)
  states.set(p,q)
  return q
}

// Rising out of a dive with jump held carries straight on into the
// swimmer's pop, a little higher for the speed coming up.
export function swimPop(g,scale=1.35){
  const p=g.player,q=states.get(p)
  if(!q||p.mode!=='swim'||q.hop>0)return
  q.hop=1e-4;q.hopScale=scale
  FX(g,p,'splash',.5)
}

// A short, real ballistic hop. Use the ordinary ground sweep and air
// steering so a tree catches you, a slope changes your landing and a
// quick turn can still save you. Never write a new position directly.
export function gooseHop(g,away,speed){
  const p=g.player
  resetMotion(g)
  p.honkedAt=g.time
  p.gesture='';p.gestureEnd=0
  p.yaw=p.goalYaw=angle(away+PI)
  p.vx=sin(away)*speed;p.vz=-cos(away)*speed;p.speed=speed
  p.vy=3.9;p.grounded=false;p.air=0;p.takeoff=.7
}

// Motion on foot stays camera relative even while the character turns to
// face a new direction. The visual turn never waits for velocity to reverse.
function walk(p,q,dt,swim){
  const speed=p.speed,ground=p.grounded||swim
  const strength=q.mag,canTurn=strength>.008
  const sx=sin(q.heading),sz=-cos(q.heading)
  if(canTurn)p.goalYaw=q.heading
  const old=p.yaw,t=angle(p.goalYaw-old)
  p.yaw=angle(old+clip(t*(1-exp(-29*dt)),-dt*(swim?7:23),dt*(swim?7:23)))
  p.turn=angle(p.yaw-old)/dt
  const factor=swim?1:p.surface==='indoor'?.73:p.surface==='sand'?.88:1
  const pace=swim?(q.sprint?5.15:3.45)*(p.goggles?1.105:1):(q.sprint?8.42:6.18)*(1-.46*p.wade)
  // Run a little taller down a grade. Only the component in the new
  // direction carries over when turning around on a hill.
  const aligned=clip((p.vx*sx+p.vz*sz)/max(1.24,speed))
  const hill=swim||p.surface==='indoor'?0:clip(q.grade,-.279,.29)*aligned
  const top=pace*factor*q.boost*(1-hill*(hill<0?.34:.157))
  const target=strideTarget(p,q,min(swim?6.7:13,top)*strength*(.78+.22*strength),aligned)
  // Air control remains active without erasing the launch velocity when
  // the player releases the stick to look around.
  let ax=sx*target-p.vx,az=sz*target-p.vz
  // Hold the extra speed for a few long strides on a clean exit.
  // A turn or a brake still has the normal immediate response.
  if(q.runout>0&&(!ground||swim||q.edge>0||p.wade||q.brake||canTurn&&aligned<.87))q.runout=0
  const coast=q.runout>0&&speed>target
  const onFoot=coast?(canTurn?10.9:21.3):(canTurn?39:36)
  const accel=swim?(canTurn?9.5:6.5):ground?onFoot*q.grip:canTurn?11.3:1.45
  const change=min(1,accel*dt/max(.0001,hypot(ax,az)))
  p.vx+=ax*change;p.vz+=az*change
  p.lean=blend(p.lean,clip(.024*p.turn,-.18,.18)*pulse(1,5,speed),10,dt)
  p.pitch=blend(p.pitch,0,14,dt)
  p.steer=p.slip=p.cadence=p.braking=0
}

function cycle(g,p,q,dt){
  let speed=p.speed
  const grounded=p.grounded,vx=p.vx,vz=p.vz
  const forward=vx*sin(p.yaw)-vz*cos(p.yaw)
  const reverse=forward<-.005
  if(reverse)speed=-speed
  const r=abs(speed)
  const sand=p.surface==='sand',turf=p.surface==='grass',indoor=p.surface==='indoor'
  const grip=q.grip*(sand ? .68:turf ? .87:p.surface==='dirt'?.92:1)
  const start=pulse(.05,2,r)
  q.steer=blend(q.steer,q.x*(.63+.37*abs(q.x)),grounded?23:11,dt)
  const hard=pulse(.80,1,abs(q.steer))*pulse(5,9,r)
  const skid=grounded?hard:0
  // Low speed steering still turns a bike that's balanced on the spot.
  // A smaller steering arc at speed keeps the fastest descents readable.
  const rate=2.13+.53*pulse(0,2.5,r)-1.43*pulse(3.8,18,r)
  const omega=q.steer*rate*(1+.11*skid)*(reverse?-1:1)
  p.turn=grounded?omega:omega*.51
  p.yaw=angle(p.yaw+p.turn*dt)
  p.goalYaw=p.yaw
  p.steer=blend(p.steer,atan(BASE*abs(omega)/max(2.4,r))*sign(q.steer),19,dt)
  // At full lock the rear tyre hangs out. Decay is fast enough that a
  // slalom can reverse its direction on the very next stroke.
  const before=r>.07?atan2(vx,-vz):p.yaw
  const heading=angle(p.yaw+(reverse?PI:0))
  let slip=angle(heading-before)
  if(grounded){
    const response=(25-19.3*skid)*grip
    slip=clip(slip*exp(-response*dt),-.68,.68)*(.25+.75*start)
  }else slip*=exp(-.65*dt)
  const travel=heading-slip
  p.slip=slip
  const lean=clip(atan(p.turn*speed/14),-.72,.72)*(grounded?1:.63)
  p.lean=blend(p.lean,lean,grounded?9.8:6.7,dt)
  const tuck=q.held?.91:.38
  const load=clip(.94*p.touchdown+q.curve*.69+abs(p.slip)*.55)
  p.pump=blend(p.pump,grounded?load:tuck*pulse(0,.135,p.air),grounded?18:11,dt)
  if(skid>.42&&q.skid<=0&&q.edge<.06){
    FX(g,p,'skid',pulse(4,15,r)*.8+.2)
    q.skid=.95
  }
  const braking=max(q.brake,q.z*speed<0?abs(q.z):0)
  p.braking=blend(p.braking,braking,19,dt)
  const effort=clip(q.z)*q.boost,back=clip(-q.z)
  if(grounded){
    const slopeForce=-10.7*q.grade/sqrt(1+q.grade*q.grade)
    // Momentum: a few seconds of steady pedalling lets the bike carry
    // more speed. Getting going feels the same; it's the top end that grows,
    // and more so downhill.
    q.flow??=0
    if(effort>.3&&r>3&&!indoor)q.flow=min(1,q.flow+dt/4.5)
    else q.flow=max(0,q.flow-dt/(braking>.1?.7:3.5))
    const downhill=clip(-q.grade*5)
    // Paths are the fast lines. Grass, sand and dirt cap the cruising
    // speed a little lower, but a downhill still lets anything run.
    const ground=sand?.74:turf?.84:p.surface==='dirt'?.93:1
    const top=(indoor?7.2:((q.sprint?18:13.8)+5*q.flow)*ground+6.5*downhill*(.4+.6*q.flow))*q.boost
    const push=effort*(q.sprint?11.4:9.7)*(1-.53*pulse(3,top,r))
    // Tucked on a descent the air lets go: gravity carries you to full pace.
    const loss=(.50+.042*r+.0178*(1-.32*q.flow)*r*r)*(sand?2.65:turf?1.65:p.surface==='dirt'?1.19:1)*(1-.62*downhill)
    const scrub=.0027*r*r*abs(q.steer)+skid*(1+.024*r*r)+p.wade*8
    // Opposing input stops then eases into a walking-speed backpedal.
    // When stationary the rider can put a foot down to hold the bike.
    const hold=(1-pulse(.06,1.4,r))*(!effort&&!back?1:0)
    const pedal=effort?push:back&&speed<=.04?-back*4.3:0
    const drive=pedal+slopeForce*(1-hold)
    const drag=loss+scrub+15.7*braking+6.8*hold
    speed=approach(speed+drive*dt,0,drag*dt)
    if(speed<0)speed=max(speed,-2.25)
    if(speed>top) speed=approach(speed,top,(speed-top)*(indoor?6:1.18)*dt)
    speed=min(25.5,speed)
    // Sign can change inside a slice. Apply travel direction to its
    // signed component, including the first frame of reversing.
    const stride=reverse?-speed:speed
    p.vx=sin(travel)*stride;p.vz=-cos(travel)*stride
    if(q.edge>.084)glide(p,q,vx,vz,abs(speed),dt)
    q.wheel=speed/WHEEL
    const leg=effort&&speed>.05?(4.7+min(7.8,.48*speed))*min(1,effort*2.2):0
    p.cadence=blend(p.cadence,leg,13,dt)
  }else{
    p.vx=sin(travel)*r;p.vz=-cos(travel)*r
    p.cadence=blend(p.cadence,0,7,dt)
    q.wheel*=exp(-.32*dt)
  }
  if(!grounded){
    const aim=clip(atan2(p.vy,max(r,5))*.58+.08,-.44,.47)
    p.pitch=blend(p.pitch,aim,8,dt)
    p.suspension=blend(p.suspension,0,15,dt)
  }
  p.pedal=(p.pedal+dt*p.cadence)%TAU
}

// The tyre keeps rolling along a wall instead of losing its sideways
// component once per simulation step. Turning away releases immediately.
function glide(p,q,vx,vz,speed,dt){
  const x=q.nx,z=q.nz
  if(p.vx*x+p.vz*z<=0)return
  const last=vz*x-vx*z,next=p.vz*x-p.vx*z
  if(last*next<=0||speed<.01)return
  const gain=speed-hypot(vx,vz)
  const keep=abs(last)*(1-1.4*dt)+gain*abs(next)/speed
  if(keep>abs(next)){
    const side=min(speed,keep)*sign(next)
    const straight=sqrt(max(0,speed*speed-side*side))
    p.vx=x*straight-z*side;p.vz=z*straight+x*side
  }
}

function canoe(g,p,q,dt){
  const rig=g.lake?.sailing
  const sail=rig?.trim(q,dt)||0
  const x=q.x,z=q.z,effort=max(abs(x)*.73,abs(z))*(1-sail)
  const vx=p.vx,vz=p.vz
  p.paddle=blend(p.paddle,effort,8,dt)
  const turn=x*(1.88-.78*pulse(1.3,6.7,p.speed)+sail*.163)
  p.turn=blend(p.turn,turn,6.3,dt)
  p.yaw=angle(p.yaw+p.turn*dt);p.goalYaw=p.yaw
  const sx=sin(p.yaw),sz=-cos(p.yaw)
  const fwd=vx*sx+vz*sz,side=(-vx*sz+vz*sx)*exp(-3.8*dt)
  // Alternate sides unless a turn asks for an outside stroke.
  const cycle=p.stride,advance=dt*p.paddle*TAU*(q.sprint?1.09:.86)
  p.stride=(cycle+advance)%TAU
  if(cycle<=4.48&&cycle+advance>4.48)p.stroke=abs(x)>.28?-sign(x):-p.stroke
  if(q.stroke<=0&&(p.stride<cycle||!q.active&&effort>.2)){
    FX(g,p,'paddle',.46+.42*p.paddle)
    q.stroke=.56
  }
  q.active=effort>.2
  let drive=z*(z>0?5.1:3.1)*(q.sprint?1.24:1)*q.boost*gear(g,'paddle')*(1+.24*cos(p.stride))-.11*fwd*abs(fwd)
  if(sail)drive+=sail*(rig.power(q,fwd)-drive)
  const speed=approach(fwd+dt*drive,0,dt*(.18+.14*abs(fwd)+4*q.brake))
  p.vx=sx*speed-sz*side;p.vz=sz*speed+sx*side
  const pitch=.021*cos(p.stride)*p.paddle+sail*(.023+.017*sin(g.time*6.43))
  p.pitch=blend(p.pitch,pitch,6.6,dt)
  const heel=-p.turn*(.048+.091*sail)+.034*p.stroke*sin(p.stride)*p.paddle+.122*p.tack*p.sheet
  p.lean=blend(p.lean,heel,7,dt)
  p.steer=p.cadence=p.slip=p.run=0;p.braking=q.brake
  p.y=0;p.vy=0;p.air=0;p.grounded=false
}

// A runner clipping the edge of an otherwise clear doorway gets a little
// help into the opening. Only move through places the ordinary body fits.
function guideDoor(w,p,q,dx,dz,r,dt){
  const d=hypot(dx,dz)
  if(d<1e-6||!w.clear||p.speed>8.9||q.mag<.3||!p.grounded)return
  const u=dx/d,v=dz/d
  const cx=p.x+u*.22,cz=p.z+v*.22
  const pref=q.nudge||1
  for(const side of [pref,-pref]){
    if(!w.clear(cx-v*.26*side,cz+u*.26*side,r,p.y))continue
    const ds=side*dt*2.45
    w.move(p,-v*ds,u*ds,r)
    q.nudge=side
    return
  }
}

// Resolve a long hull against dry rock at both ends. At a steep landing
// the bow passenger must stop at the beach, even if the stern is afloat.
// Probe bare terrain, leaving timber at the harbour to the pier solver.
const hullEnds=[[2.093,.061],[-2.093,.061],[1.318,-.036],[-1.318,-.036]]
function landCanoe(w,p,dt,r){
  const bed=w.land||w.height
  const dx=sin(p.yaw),dz=-cos(p.yaw)
  for(const [lead,limit] of hullEnds){
    const x=p.x+lead*dx,z=p.z+lead*dz,depth=bed(x,z)-limit
    if(depth<=1e-5)continue
    const u=bed(x-.126,z)-bed(x+.126,z),v=bed(x,z-.126)-bed(x,z+.126)
    const slope=hypot(u,v)
    if(slope<1e-5)continue
    const force=min(dt*20.7,depth*.252/slope+.00046)/slope
    w.move(p,force*u,force*v,r)
  }
}

function sweep(g,p,q,dt,r){
  const w=g.world,x=p.x,z=p.z
  let dx=p.vx*dt,dz=p.vz*dt
  // Outside the sheltered water, the lake carries a swimmer or a canoe
  // along the coast and gently back toward land. Apply the flow to travel
  // over the lake bed, leaving paddle speed relative to the water alone.
  if((p.mode==='canoe'||p.mode==='swim')&&w.shore){
    const off=offshore(w,x,z)
    if(off<95)q.offshore=false
    if(off>130){
      if(!q.offshore)g.notice?.('Superior’s current curls back to shore')
      q.offshore=true
      const k=pulse(130,162,off),radius=max(1,hypot(x,z)),a=x/radius,b=z/radius
      const out=max(0,p.vx*a+p.vz*b)
      const inward=(2.35+out)*k
      const across=(1.14*pulse(0,3,out)-.5*(p.vz*a-p.vx*b))*k
      dx-=dt*(a*inward+b*across)
      dz+=dt*(a*across-b*inward)
    }
  }
  if(dx*dx+dz*dz>1e-14){
    if(g.glider?.flying)g.glider.move(p,dx,dz,r)
    else w.move(p,dx,dz,r)
  }
  if(p.mode==='canoe'){
    // Let the hull glide along a bank. The player can beach and disembark
    // at any shallow edge using the ordinary action button.
    const h=w.height(p.x,p.z)
    if(h>-.12&&h>w.height(x,z)){
      const a=w.height(x+.16,z)-w.height(x-.16,z)
      const b=w.height(x,z+.16)-w.height(x,z-.16)
      const push=clip((a*dx+b*dz)/max(1e-6,a*a+b*b),0,50)
      p.x=x;p.z=z
      if(push>0)w.move(p,dx-a*push,dz-b*push,r)
      if(w.height(p.x,p.z)>max(-.12,w.height(x,z))+.001){p.x=x;p.z=z}
    }
    landCanoe(w,p,dt,r)
  }
  const ax=p.x-x,az=p.z-z,nx=dx-ax,nz=dz-az
  const block=hypot(nx,nz)
  if(block>1e-6){
    const impact=(nx*p.vx+nz*p.vz)/block
    if(impact>0){
      q.nx=nx/block;q.nz=nz/block
      p.vx-=impact*nx/block;p.vz-=impact*nz/block
      if(p.mode==='bike'&&impact>2){
        const glide=hypot(p.vx,p.vz)
        if(glide>1.25){
          const turn=angle(atan2(p.vx,-p.vz)-p.yaw)
          p.yaw=angle(p.yaw+clip(turn,-.23,.23))
        }
        if(q.impact<=0){
          FX(g,p,'bump',.17+.052*impact)
          p.jolt=max(p.jolt,clip(.062*impact))
          p.touchdown=max(p.touchdown,p.jolt)
          q.impact=.52
        }
      }
    }
    if(p.mode!=='canoe'&&!g.glider?.flying&&hypot(ax,az)<block*.23)guideDoor(w,p,q,dx,dz,r,dt)
  }else if(q.edge<=0)q.nudge=0
  if(block>.0004)q.edge=.18
  p.speed=hypot(p.vx,p.vz)
  return hypot(p.x-x,p.z-z)
}

function enterWater(g,p,q){
  resetFlow(p,q)
  if(p.mode==='bike'){
    const x=p.x,z=p.z
    g.dismount?.(p)
    p.x=x;p.z=z
  }
  p.mode=q.mode='swim';p.grounded=false;p.air=p.clearance=0;p.wade=1
  p.y=-1.15;p.vy=0;p.surface='water';p.stride=0
  p.takeoff=0;p.touchdown=.42
  q.jump=q.grace=q.up=q.grade=q.hop=0
  FX(g,p,'splash',.64+.038*p.speed)
  g.fx?.('splash',p.x,.06,p.z)
}

function vertical(g,p,q,dt,h,h0){
  const bike=p.mode==='bike',wasGround=p.grounded
  const step=h-h0
  if(wasGround){
    const previous=q.up
    let leave=step<-.39
    // Across the crest, release the tyres if the tangent trajectory
    // genuinely clears the road ahead. The lookahead rejects tiny ripples.
    if(bike&&p.speed>4.1&&q.land>.16&&q.edge<=0&&step<previous*dt-.15*dt){
      const lead=.105
      const next=deck(g.world,p,p.x+p.vx*lead,p.z+p.vz*lead)
      if(h+previous*lead-9.25*lead*lead>next+.075)leave=true
    }
    if(leave){
      p.vy=clip(previous,-6.2,7.55)
      p.grounded=false;q.grace=.093
    }else{
      q.up=blend(previous,clip(step/dt,-9,8.5),31,dt)
      p.y=h;p.vy=0;p.air=0;q.peak=null
      q.land+=dt
    }
  }
  if(!p.grounded){
    const gravity=p.gliding?0:bike?18.5:p.vy>0?(q.held?16:24.6):20
    const grav=gravity*(!bike&&q.held&&abs(p.vy)<1.15 ? .70:1)
    p.y+=dt*(p.vy-.5*dt*grav);p.vy-=dt*grav
    p.air+=dt
    // The highest point of this flight, for judging a real fall.
    q.peak=max(q.peak??p.y,p.y)
    // Keep a knitted cap clear of a ceiling beam, even with jump gear.
    // The outdoor sky and the higher lecture halls need no such limit.
    if(p.y-h>1.14&&!g.glider?.flying){
      const room=g.world.indoor(p.x,p.z)
      if(room){
        const ceiling=g.world.headroom?.(p.x,p.z,p.y,room)??(room.y+(room.ceiling||3.4))
        const limit=max(h,ceiling-1.94)
        if(p.y>limit){p.y=limit;p.vy=min(0,p.vy)}
      }
    }
    // Contact with rising ground lands a bike even if it was still
    // travelling upward. Follow the tangent rather than punching through.
    if(p.y<=h+1e-6&&(p.vy<=0||step>p.vy*dt)){
      const impact=clip((-p.vy+clip(step/dt,-6,6))*.098)
      // Project the landing velocity onto a descending trail. Compression
      // carries some vertical momentum forward. A flat hop produces none.
      if(bike&&p.air>.208&&p.speed>4.25&&p.vy< -2.4&&q.edge<=0&&p.vx*sin(p.yaw)-p.vz*cos(p.yaw)>0){
        const grade=step/max(.01,p.speed*dt)
        if(grade<-.032&&grade>-.74){
          const along=(p.vy-p.speed*grade)*grade/(1+grade*grade)
          const straight=1-pulse(.21,.66,abs(p.slip))
          const gain=min(1.19,max(0,along))*straight*(q.held?.97:.57)
          const next=min(25.5,p.speed+gain),scale=next/p.speed
          p.vx*=scale;p.vz*=scale;p.speed=next
          p.carry=clip(gain)
        }
      }
      if(p.air>.092&&impact>.08){
        FX(g,p,h<-.05?'splash':'land',.22+.78*impact)
        p.jolt=max(p.jolt,impact)
        p.touchdown=impact
      }
      // A big drop, from a roof or a cliff, not an ordinary jump: a heavy
      // thud you hear and feel through the camera. You keep your feet and
      // keep moving; nothing ever knocks you down.
      const drop=(q.peak??p.y)-h
      q.peak=null
      if(drop>BIG_DROP&&h>=-.05&&!p.gliding){
        const hard=clip((drop-BIG_DROP)/6)
        p.touchdown=1;p.slam=.6+.4*hard
        p.jolt=max(p.jolt,1)
        FX(g,p,'thud',.62+.38*hard)
      }
      // Measure across the gap between the actual substeps of takeoff
      // and touchdown. The artist's jump caption should agree on a phone
      // and a fast display. Interpolate back to the point of contact.
      if(bike&&p.air>.211&&Number.isFinite(q.launchX)){
        const before=max(0,p.clearance||0),over=max(0,h-p.y)
        const r=dt*over/max(.0001,before+over)
        p.landedAt=g.time;p.jumpSeconds=p.air-r
        p.jumpFromX=q.launchX;p.jumpFromZ=q.launchZ
        p.reach=hypot(p.x-r*p.vx-q.launchX,p.z-r*p.vz-q.launchZ)
      }
      touchFlow(g,p,q,bike,h)
      p.grounded=true;p.y=h;p.vy=0;p.air=0
      q.land=q.up=0
    }
  }
  if(h< -1.01&&p.y<-.47){enterWater(g,p,q);return}
  p.wade=p.grounded?clip(-h):0
  p.clearance=p.grounded?0:p.y-h
}

// Match the pitch and height of both axles to the terrain. The tyres
// respond faster than the filtered grade that drives gravity and chase
// framing. Limit the correction across a step or at the end of a dock.
function tyres(w,p,q,dt,d){
  const c=max(.58,cos(p.pitch)),sx=sin(p.yaw)*c,sz=-cos(p.yaw)*c
  const front=deck(w,p,p.x+.546*sx,p.z+.546*sz)
  const rear=deck(w,p,p.x-.566*sx,p.z-.566*sz)
  const slope=clip((front-rear)/(BASE*c),-.91,.91)
  q.curve=blend(q.curve,clip((slope-q.grade)*3.47)*pulse(4.2,10,p.speed),14,dt)
  q.grade=blend(q.grade,slope,18,dt)
  const support=clip((front*.566+rear*.546)/BASE-p.y,-.10,.13)
  const tilt=atan(slope)
  p.suspension=blend(p.suspension,support,115,dt)
  p.pitch=approach(p.pitch,blend(p.pitch,tilt,100,dt),dt*6.5)
  q.wheel=sign(q.wheel)*d*cos(p.slip)*sqrt(1+slope*slope)/(dt*WHEEL)
}

function strokes(g,p,q,dt,d){
  const swimmer=p.mode==='swim'
  if(swimmer){
    let pop=0
    if(q.hop>0){
      q.hop+=dt
      const u=q.hop/HOP
      if(u>=1){
        q.hop=0
        FX(g,p,'splash',.5)
        g.fx?.('splash',p.x,.06,p.z)
      }else pop=HOP_HEIGHT*(q.hopScale||1)*sin(PI*u)*(1-.25*u)
    }
    p.swimHop=min(1,pop/HOP_HEIGHT)
    p.y=-1.15+.027*sin(2*p.stride)*(1-p.swimHop)+pop
    p.air=p.vy=0;p.grounded=false;p.wade=1
  }
  if(p.mode==='bike'){
    if(p.grounded)tyres(g.world,p,q,dt,d)
    p.wheel=(p.wheel+dt*q.wheel)%TAU
    p.run=0
    return
  }
  if(p.mode==='canoe')return
  if(p.grounded&&!swimmer){
    const grade=clip(q.up/max(2.24,p.speed),-.42,.42)
    q.grade=blend(q.grade,grade,12.4,dt)
  }
  if(p.slide>.26||p.slopeMove?.kind==='climb'&&p.slopeMove.weight>.24)return
  const prev=p.stride
  // Phase zero and pi are right and left foot strikes. Animate and sound
  // from travel along the ground, so pressing on a wall is quiet.
  const v=swimmer?p.speed:d/dt
  const hz=swimmer?min(1.25,.21+.18*v):min(2.33,v*3,.90+.171*v)
  if(!swimmer&&v>.02){
    // Contact duration = heel-to-toe travel divided by stride length.
    // Shorten the support phase as speed rises to keep the planted shoe
    // still in world space instead of running on a treadmill.
    const travel=(.582+.182*p.run)*clip(v/1.52)
    p.stance=clip(travel*hz/v,.185,.58)
  }
  if(swimmer||p.grounded)p.stride=(prev+TAU*hz*dt)%TAU
  p.run=blend(p.run,pulse(1.45,4.45,p.speed),15,dt)
  if(v>.34&&(p.stride<prev||prev<PI&&p.stride>=PI)){
    const id=swimmer?'stroke':p.wade>.06?'splash':'step'
    FX(g,p,id,.22+.68*pulse(0,7.3,v))
  }
}

// The freeboard is higher than a swimmer's waist. Catch a plank and
// pull up in one motion rather than snapping two metres above the water.
function pullUp(g,p,q,dt){
  const a=q.haul,t=clip((a.t+=dt)/.39)
  p.pullUp=t
  const h=pulse(0,.86,t),run=pulse(.17,1,t)
  p.y=a.y+(a.target-a.y)*h+.119*sin(PI*t)
  p.railY=a.target-p.y
  p.air=.17+.19*t;p.vy=5.4-6.8*t;p.wade=1-h
  p.lean=p.run=p.turn=0
  const move=.61*(run-a.prev)
  if(move>0)g.world.move(p,move*a.sx,move*a.sz,.298)
  a.prev=run
  if(t>=1){
    q.haul=null;p.pullUp=0
    const floor=g.world.height(p.x,p.z)
    p.grounded=floor>.1;p.air=0;p.vy=0;p.wade=0
    if(p.grounded)p.y=floor
    p.touchdown=.28
    FX(g,p,'pier',.61)
  }
}

function tick(g,p,q,dt){
  const w=g.world
  for(const k of timers)if(q[k]>0)q[k]-=dt
  p.takeoff*=exp(-10*dt);p.touchdown*=exp(-14*dt);p.slam=(p.slam||0)*exp(-3.2*dt);p.carry*=exp(-4.92*dt)
  if(q.haul){pullUp(g,p,q,dt);return}
  g.glider?.tick?.(q,dt)
  const h=floorAt(g,p.x,p.z)
  if(p.mode==='seat'){
    p.speed=p.vx=p.vy=p.vz=p.air=p.lean=p.turn=p.pitch=p.run=0
    p.grounded=true
    return
  }
  const bike=p.mode==='bike',boat=p.mode==='canoe',swim=p.mode==='swim'
  if(bike&&p.grounded){q.launchX=p.x;q.launchZ=p.z}
  if(!swim&&!boat){
    if(p.grounded)q.grace=.093
    if(q.jump>0&&q.grace>0){
      const ascent=bike?clip(q.up*.89,-.61,4.28):clip(q.up*.61,-.42,2.65)
      p.vy=(bike?4.9:6.58)*q.lift+ascent
      launchFlow(g,p,q,bike)
      p.grounded=false;p.takeoff=1;p.air=0
      q.grace=q.jump=0
      FX(g,p,'jump',bike ? .56:.78)
    }
  }else{
    // Treading water, jump is a little pop up out of the water and back:
    // a water polo lift, not a leap.
    if(swim&&q.jump>0&&!(q.hop>0)){
      q.hop=1e-4;q.hopScale=1
      FX(g,p,'splash',.42)
      g.fx?.('splash',p.x,.06,p.z)
    }
    q.jump=q.grace=0
  }
  if(p.mode==='foot'&&parkour(g,p,q,dt)){releaseSlope(p);return}
  if(bike){
    tricks(g,p,q,dt)
    cycle(g,p,q,dt)
  }
  else if(boat)canoe(g,p,q,dt)
  else if((swim||!hill(g,p,q,dt))&&!sliding(p,q,dt)&&!p.gliding)walk(p,q,dt,swim)
  const d=sweep(g,p,q,dt,boat ? .57:bike ? .36:.298)
  const floor=floorAt(g,p.x,p.z)
  if(!bike&&!boat&&(swim||p.grounded)&&floor>h+.87&&floor>p.y+.88&&w.insideDock?.(p.x,p.z)){
    const speed=max(.01,p.speed)
    q.haul={t:0,prev:0,y:p.y,target:floor,sx:p.vx/speed,sz:p.vz/speed}
    p.mode=q.mode='foot';p.grounded=false
    p.speed=p.vx=p.vz=q.jump=q.grace=0
    FX(g,p,'splash',.59)
    pullUp(g,p,q,dt)
    return
  }
  if(!swim&&!boat)vertical(g,p,q,dt,floor,h)
  else if(swim&&floor>-.94){
    p.mode=q.mode='foot';p.grounded=true;p.y=floor;p.vy=0
    p.wade=clip(-floor);q.land=0
    FX(g,p,'splash',.49)
  }
  g.glider?.settle?.(q,dt,floor,d)
  if(p.slopeMove)foothold(g,p,d,floor-h,dt)
  strokes(g,p,q,dt,d)
  if(p.mode==='bike'||boat){
    if(p.speed>.34||abs(q.x)>.16)q.settle=.94
    if(q.look<=0&&q.settle>0){
      const v=g.view
      const a=angle(p.yaw-v.yaw)
      const back=boat?3.8:6.8
      v.yaw=angle(v.yaw+clip(a*(1-exp(-back*dt)),-dt*3.9,dt*3.9))
      const grade=boat?0:clip(atan(q.grade)*.43,-.21,.12)
      v.pitch=blend(v.pitch,(boat?-.16+.033*p.sail:-.135)+grade,3.8,dt)
    }
  }
}

// For a resting boot recover the plane from its two ordinary ground
// contacts and a third point just ahead. Discontinuities (steps,
// roof edges, doors and floors on different storeys) are not slopes.
// These two gradients affect the shoe models only, never motion.
function soles(g,p,q){
  const shoe=q.shoe??={x:0,y:0,z:0}
  g.shoeAnchor(p,-1,shoe)
  const lx=shoe.x,lz=shoe.z
  let left=floorAt(g,lx,lz)-p.y
  g.shoeAnchor(p,1,shoe)
  let right=floorAt(g,shoe.x,shoe.z)-p.y
  const resting=p.speed<.734
  const regular=Number.isFinite(left+right)&&abs(left)<=.133&&abs(right)<=.133
  if(!Number.isFinite(left)||resting&&abs(left)>.303)left=0
  if(!Number.isFinite(right)||resting&&abs(right)>.303)right=0
  p.groundL=clip(left,-.136,.17)
  p.groundR=clip(right,-.136,.17)
  if(!resting||!regular||p.interior||p.surface==='indoor'||p.airborneRoof||p.climb||g.glider?.flying)return
  const a=sin(p.yaw),c=cos(p.yaw),d=.214
  const front=floorAt(g,p.x+d*a,p.z-d*c)-p.y
  if(!Number.isFinite(front)||abs(front)>.163)return
  const x=shoe.x-lx,z=shoe.z-lz
  const across=x*c+z*a
  if(abs(across)<.081)return
  const v=-front/d,u=(right-left-v*(z*c-x*a))/across
  const err=left-((lx-p.x)*c+(lz-p.z)*a)*u-((lz-p.z)*c-(lx-p.x)*a)*v
  const fit=(1-pulse(.008,.029,abs(err)))*(1-pulse(.556,.838,hypot(u,v)))*(1-pulse(.087,.734,p.speed))
  p.soleX=u*fit;p.soleZ=v*fit
}

const timers=['grace','jump','impact','edge','look','settle','skid','stroke','launching','stepOff','runout']
export function movePlayer(g,dt){
  const {player:p,view:v,world:w}=g
  const input=g.input||{}
  // Keep the strongest contact in the whole frame for carried objects,
  // even when a short landing response spans multiple physics slices.
  p.jolt=0
  let q=states.get(p)
  // Restores, warp travel and bike handoffs all keep the same player
  // object. Clear stale easing and buffered actions across a discontinuity.
  if(!q||p.mode!==q.mode||abs(q.prevX-p.x)>1.25||abs(q.prevZ-p.z)>1.25)q=resetMotion(g)
  if(p.mode==='bike'){
    const yaw=stepOff(g,p,q,input,dt)
    if(yaw!=null){
      q=states.get(p)
      if(q.mode!=='foot')q=resetMotion(g)
      q.stepOff=.422;q.stepYaw=yaw
      if(p.grounded)q.jump=.127
      else{
        p.vy=max(4.26,p.vy);p.air=.029;p.takeoff=.61
        q.launching=.664
      }
    }
  }
  const x=q.x=clip(input.x||0,-1,1),z=q.z=clip(input.z||0,-1,1)
  q.mag=clip(hypot(x,z))
  if(q.mag<.016)q.mag=q.x=q.z=0
  q.brake=clip(+(input.brake||0))
  q.sprint=!!input.sprint
  q.boost=min(1.5,gear(g,'speed')*(q.sprint?gear(g,'sprint'):1))
  q.lift=gear(g,'jump');q.grip=gear(g,'grip')
  q.held=!!input.jumpHeld
  if(input.jump)q.jump=.127
  const dx=input.lookX||0,dy=input.lookY||0
  if(abs(dx)+abs(dy)>.00001)q.look=1.25
  v.yaw=angle((v.yaw??p.yaw)+dx)
  v.pitch=clip((v.pitch??-.13)+dy,-1.15,.84)
  q.heading=v.yaw+atan2(x,z)
  if(q.stepOff>0&&q.z>.239)q.heading=q.stepYaw
  p.speed=hypot(p.vx,p.vz)
  const old=p.speed
  p.surface=underfoot(w,p)
  g.glider?.input?.(q,dt)
  if(dt>0){
    const n=Math.ceil(dt*120-1e-8)||1
    for(let i=0;i<n;i++)tick(g,p,q,dt/n)
    p.accel=blend(p.accel||0,clip((p.speed-old)/dt,-25,14),11,dt)
  }
  p.surface=underfoot(w,p)
  p.soleX=p.soleZ=0
  if(p.mode==='foot'&&p.grounded&&g.shoeAnchor)soles(g,p,q)
  else p.groundL=p.groundR=0
  q.prevX=p.x;q.prevZ=p.z
}
