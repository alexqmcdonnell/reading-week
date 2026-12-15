import {crest,roofCrest} from './toboggan.js'
// Chase rig. The moving shoulder and camera line are swept together so a
// doorway, cliff or tree can never slip between the player and the lens.
const {abs,min,max,cos,sin,hypot,atan2,exp,asin}=Math
const clip=(x,a=0,b=1)=>max(a,min(b,x))
const blend=(a,b,k,dt)=>a+(b-a)*(1-exp(-dt*k))
const pulse=(a,b,x)=>{x=clip((x-a)/(b-a));return x*x*(3-2*x)}
const rigs=new WeakMap()

function wall(w,x,y,z,u,v,r,d){
  const length=d*hypot(u,v,r)
  let hit=w.boom(x,y,z,x+d*u,y+d*v,z+d*r,.18,.374)
  if(w.boatBoom)hit=min(hit,w.boatBoom(x,y,z,x+d*u,y+d*v,z+d*r,.18))
  return hit<length-.0001?d*max(0,hit-.06)/length:d
}

function trace(w,x,y,z,u,v,r,d,roof){
  let length=wall(w,x,y,z,u,v,r,d)
  const low=t=>y+t*v<max(0,w.height(x+t*u,z+t*r),roof?roof(x+t*u,z+t*r):0)+.225
  for(let i=1;i<=6;i++){
    const t=i*length/6
    if(!low(t))continue
    let a=t-length/6,b=t
    for(let j=0;j<5;j++){
      const f=(a+b)*.5
      if(!low(f))a=f
      else b=f
    }
    return a
  }
  return length
}

// Predict the camera arc on approach so the arm retracts before a large
// obstruction. The current frame's actual clearance is always authoritative.
function anticipate(w,p,q,arm,ceiling,dx,dz,dy,distance,loft,drop){
  let reach=arm
  const side=q.bias/distance,back=cos(q.pitch)
  const across=abs(dx*cos(q.yaw)+dz*sin(q.yaw))+abs(q.rate)*distance
  // More probes only when a fast pan or sideways sprint sweeps the boom
  // across a thin pole. In ordinary forward motion five often suffice.
  if(!drop&&across<.42&&dx*sin(q.yaw)-dz*cos(q.yaw)>0)return arm
  const span=min(.47,distance/11.5+.036)
  const count=clip(5+Math.ceil(.95*across+(drop?min(8,abs(p.vy)):0)),5,44)
  const turn=p.mode==='bike'||p.mode==='canoe'?p.turn*.5:0
  for(let i=1;i<=count;i++){
    const t=i*span/count
    if(10.5*t-.18>=reach)break
    const yaw=q.yaw+q.rate*t,a=sin(yaw),b=cos(yaw)
    const arc=turn*t,c=cos(arc),s=sin(arc)
    const x=p.x+(dx*c-dz*s)*t,z=p.z+(dz*c+dx*s)*t
    // A leap down the well can cross a whole floor before the next
    // horizontal obstruction. Follow the arc until it meets the stairs.
    const y=min(ceiling,drop?max(w.deck(x,z,p.y+p.vy*t)+1.76,q.pivot+p.vy*t-10*t*t):q.pivot+clip(p.vy,-2,2)*t)
    const safe=wall(w,x,y,z,-a*back+b*side,dy,b*back+a*side,distance)
    // On a landing, shoulders can swing past a rail even though the
    // player's feet would stop against its solid base.
    if(!loft&&safe<.34&&w.clear&&!w.clear(x,z,.26,p.y))break
    reach=min(reach,safe+max(0,t*10.5-.18))
  }
  return reach
}

// Step around the player's shoulder just enough to see a neighbour's
// face. As soon as there's movement the ordinary rig takes over. Its
// heading always belongs to the player, even mid-conversation.
const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
export function greeting(g,n){
  if(still||g.activity||g.player.mode!=='foot')return
  const p=g.player,yaw=g.view.yaw
  const u=n.x-p.x,v=n.z-p.z,d=hypot(u,v)
  if(d<.35||d>3.76||!Number.isFinite(d)||abs(n.y-p.y)>1.54)return
  const angle=atan2(u*cos(yaw)+v*sin(yaw),u*sin(yaw)-v*cos(yaw))
  if(abs(angle)>1.42)return
  const side=angle<-.16?-1:1
  const a=clip(angle-.519*side,-.57,.57)
  const buddy=n.mode==='dog'||n.mode==='goose'||n.slot?.seat
  g.hello={n,at:g.time,side,a,buddy,weight:g.hello?.weight||0}
  p.goalYaw=atan2(u,-v)
}
function company(g,dt,snap){
  const k=g.hello
  if(!k)return 0
  const p=g.player,h=g.input
  if(snap){g.hello=null;return 0}
  if(g.time-k.at>4.21||g.time>=k.depart||g.lockCamera||g.activity||p.mode!=='foot'||!p.grounded||
     g.cinema||abs(p.speed)>1.21||k.n.visible===false||
     hypot(p.x-k.n.x,p.z-k.n.z)>3.96||abs(h?.lookX||0)+abs(h?.lookY||0)>.003||
     abs(h?.x||0)+abs(h?.z||0)>.053)k.done=true
  if(k.done)k.weight=blend(k.weight,0,8.2,dt)
  else k.weight=blend(k.weight,1,5.98,dt)
  if(k.done&&k.weight<.003){g.hello=null;return 0}
  return k.weight
}

export function follow(g,dt,snap=false){
  const {player:p,camera:c,view:v,world:w}=g
  let q=rigs.get(c)
  const bike=p.mode==='bike',boat=p.mode==='canoe',swim=p.mode==='swim',sit=p.mode==='seat'
  const canvas=boat?p.sail||0:0
  const sail=p.glide||0,flight=!!g.glider?.flying
  const inside=flight||p.airborneRoof?null:w.indoor(p.x,p.z)
  const climbing=p.climb?.ladder||p.climb?.gutter?p.climb.grip*(1-p.climb.over):0
  const speed=p.speed||0,run=pulse(.8,6.25,speed),fast=pulse(4.5,19,speed)
  const portrait=clip((1.19-c.aspect)*1.18)
  const indoors=inside&&Number.isFinite(inside.y)
  const ceiling=indoors?(w.headroom?.(p.x,p.z,p.y,inside)??(inside.y+(inside.ceiling||3.4)))-.33:Infinity
  const talk=company(g,dt,snap),other=g.hello
  const yaw=(v.yaw??p.yaw)+talk*(other?.a||0)*(1-.23*portrait)
  const bank=!still&&p.mode==='foot'&&!indoors?p.slopeMove:null
  const hike=bank?.kind==='climb'?bank.weight:0
  const slide=bank?.kind==='slide'?bank.weight:0
  const accel=clip(p.accel||0,-14,11)
  const carry=bike?clip(p.carry||0):0
  const tuck=bike?clip(p.pump||0):0
  const surge=bike?accel*.019+.224*carry+.112*fast*tuck:accel*.005
  const distance=(bike?4.95+.46*fast:boat?5.54+(1.04+.97*portrait)*canvas:swim?4.64:sit?4.02:4.35+.24*run)+portrait*.26-talk*(1.28-.32*portrait)
  const wingArm=max(6.42,1.56+3.91/max(.37,c.aspect))
  // Pull back just ahead of the folded tips. A portrait lens sees a
  // much narrower arc and needs the extra reach before the first bank.
  const opening=p.gliding?min(1,.27+1.44*sail):sail
  const vista=v.reveal||0
  const armTarget=indoors?min(distance,3.94):distance+opening*(wingArm-distance)+vista*(3.55+portrait*.92)-slide*.68-hike*.39
  const fov=(boat?60.5+3.74*canvas:bike?62.25:59.5)+2.75*run+4.1*fast+5.8*portrait+1.77*carry+.95*fast*tuck+sail*(2.1+2.3*fast)-vista*(9.55-6.6*portrait)
  const pose=bike?2.04+.141*(p.manual||0):boat?1.31+.49*canvas:swim?1.69:sit?1.38:1.87+.76*sail-.154*(p.slide||0)-.33*slide-.23*hike+vista*.64-talk*(other?.buddy?.717:.465)
  const a=sin(yaw),b=cos(yaw)
  // Look both ways along the camera path. Bring the shoulder in before
  // crossing a door so the actor, the lens and the sightline all fit.
  const trailing=flight?null:w.indoor(p.x-a*(distance+.96),p.z+b*(distance+.96))
  const room=inside||trailing||!flight&&w.indoor(p.x+2.1*a,p.z-2.1*b)
  const over=(g.glider?.inspect||0)*(.99-.56*portrait)
  const shoulder=room ? .015:(bike ? .1:boat ? .08-.84*canvas:.25)*(1-.46*portrait)*(1-sail)+over
  const bias=shoulder*(1-talk)+talk*(other?.side||1)*(.446-.138*portrait)
  const roll=bike?-.039*p.lean:boat?-.3*p.lean:-.107*(p.glideRoll||0)*sail
  if(!q||hypot(p.x-q.x,p.y-q.y,p.z-q.z)>8)snap=true
  if(snap){
    q={fov,arm:armTarget,pivot:p.y+pose,yaw,pitch:v.pitch??-.12,bias,rate:0,
      length:armTarget,roll:0,mode:p.mode,x:p.x,y:p.y,z:p.z,slope:0,manual:0}
    rigs.set(c,q)
  }
  dt=clip(dt,0,.1)
  const last=q.yaw
  q.yaw=yaw
  q.rate=dt>0&&!snap?clip(atan2(sin(yaw-last),cos(yaw-last))/dt,-7.35,7.35):0
  q.length=blend(q.length,armTarget+surge,p.gliding?11.3:7.2,dt)
  q.bias=blend(q.bias,bias,10,dt)
  q.fov=blend(q.fov,fov,7.2,dt)
  q.roll=blend(q.roll,roll,8.6,dt)
  // Let the rider compress on landing before the camera settles. A small
  // amount of vertical freedom is comfortable over kerbs and rolling roots.
  const jump=p.grounded===false&&(bike||p.mode==='foot')
  const desired=p.y+pose-.231*(p.touchdown||0)-.24*(p.slam||0)-.087*tuck
  q.pivot=blend(q.pivot,desired,jump?12:17,dt)
  q.pivot=max(swim||boat ? .35:p.y+pose-.69,min(q.pivot,p.y+pose+.74))
  q.pivot=min(q.pivot,ceiling-.12)
  const sight=(v.pitch??-.12)*(1-talk)+talk*(other?.buddy?-.455:-.236)
  // Frame a slope in the direction the camera is facing, even when
  // crossing the hill sideways. The player's look angle stays intact.
  q.manual=abs(g.input?.lookY||0)>.0003?.71:max(0,q.manual-dt)
  let grade=0
  const assist=p.mode==='foot'&&!room&&!flight&&p.grounded&&p.surface!=='indoor'&&!g.activity?.freeze
  if(assist&&speed>1.23&&q.manual<=0&&abs(sight+.13)<.249){
    const front=w.height(p.x+2.04*a,p.z-2.04*b)
    const rear=w.height(p.x-1.57*a,p.z+1.57*b)
    const slope=(front-rear)/3.61
    const blendIn=pulse(1.23,4.26,speed)*(1-pulse(.061,.249,abs(sight+.13)))
    grade=clip(.487*Math.atan(slope),-.234,.213)*blendIn
  }
  if(inside?.loft&&p.mode==='foot'&&p.grounded&&w.deck&&speed>.86&&q.manual<=0&&abs(sight+.13)<.239){
    const step=1.034
    const fall=w.deck(p.x+step*a,p.z-step*b,p.y)-w.deck(p.x-step*a,p.z+step*b,p.y)
    if(fall<-.092&&fall> -1.39&&(p.vx*a-p.vz*b)>.241)
      grade-=.159*pulse(.081,.669,-fall)*pulse(.96,2.75,speed)
  }
  if(climbing&&q.manual<=0)grade+=.109*climbing
  // Bring the next hold and the skyline into view as the pace slows.
  // Rotating around to watch a climb from above keeps the normal view.
  if(hike&&assist&&q.manual<=0){
    const align=pulse(.15,.95,cos(yaw-p.yaw))*(1-pulse(.061,.249,abs(sight+.13)))
    const rise=.13+.192*pulse(.49,1.87,bank.grade)
    grade+=hike*align*(rise-grade)
  }
  q.slope=blend(q.slope,grade,climbing?5.1:flight||room?14:assist&&q.manual<=0?5.64:3.75,dt)
  const pitch=sight+q.slope
  const dist=q.length
  // Keep a rising backslope out of the camera when traversing downhill.
  // If the player deliberately looks up we keep the requested angle.
  let aim=pitch
  const terrain=(bike||p.mode==='foot')&&!room&&!p.airborneRoof&&!flight&&!climbing&&p.y>.4&&!g.activity?.freeze
  const ride=crest(w,p,q,dt,pitch,pose,a,b,dist,terrain)
  if(terrain&&q.sled>.027)aim=ride
  else if(pitch<.15){
    const x=p.x-a*dist,z=p.z+b*dist
    const floor=!flight&&w.deck?w.deck(x,z,p.y):w.height(x,z)
    const limit=asin(clip((q.pivot-max(0,floor)-.38)/dist,-.72,1))
    aim=min(aim,limit)
  }
  // A low ceiling flattens the boom angle gradually during a jump.
  if(indoors)aim=max(aim,-asin(clip((ceiling-q.pivot)/dist)))
  if(room&&Number.isFinite(room.y)){
    // Stations and shops sit on a level sill even when their approach
    // runs uphill. Let the camera fall below the lintel while crossing.
    const sill=room.y+((room.ceiling||3.4)>4?2.80:2.50)
    if(inside!==trailing&&p.y<room.y+(room.ceiling||3.4)-1.31){
      const gap=w.outline?abs(w.outline(room,p.x,p.z)):dist
      const reach=min(dist,.81+gap*1.32)
      aim=max(aim,-asin(clip((sill-q.pivot)/reach,-.21,1)))
    }
  }
  const roof=flight&&!p.climb&&g.glider.roofAt
  let roofArm=dist
  if(roof&&p.airborneRoof&&!p.gliding||q.roofTime>0||q.roofTilt>.002){
    aim=roofCrest(w,p,q,dt,aim,pose,dist,!p.gliding&&roof,sight>0)
    roofArm=q.roofArm
  }
  q.pitch=aim
  const back=cos(aim),side=q.bias/dist
  const dx=-a*back+b*side,dz=b*back+a*side,dy=-sin(aim)
  let reach=trace(w,p.x,q.pivot,p.z,dx,dy,dz,dist,roof)
  if(dy>.0001&&indoors)reach=min(reach,(ceiling-q.pivot)/dy)
  const loft=inside?.loft&&p.mode==='foot'&&!!w.deck
  const drop=loft&&jump&&p.vy<1
  const moving=drop||speed>.21||abs(q.rate)>.05
  let target=reach
  if(moving&&!snap)target=anticipate(w,p,q,reach,ceiling,p.vx,p.vz,dy,dist,loft,drop)
  target=min(target,roofArm)
  const retract=clip(1.15*abs(q.rate)*dist,loft&&target<q.arm-.55?23:14,29.9)
  const sweep=p.gliding?8.1+12*portrait:6.4
  q.arm=snap?target:min(reach,clip(target<q.arm?target:blend(q.arm,target,p.gliding?21.27:6.75,dt),q.arm-dt*retract,q.arm+dt*sweep))
  if(!Number.isFinite(q.arm))q.arm=dist
  const d=q.arm=max(.025,q.arm)
  c.position.set(p.x+d*dx,q.pivot+d*dy,p.z+d*dz)
  c.rotation.set(aim,-yaw,q.roll,'YXZ')
  if(snap||abs(c.fov-q.fov)>.012){
    c.fov=q.fov
    c.updateProjectionMatrix()
  }
  v.distance=d
  v.close=d<(v.close?1.02:.72)
  v.roll=q.roll
  v.cameraPitch=aim
  q.x=p.x;q.y=p.y;q.z=p.z;q.mode=p.mode
}
