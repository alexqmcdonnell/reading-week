// Walk into the face to climb at your own pace, or catch it with a
// held jump. The collision profile is the handrail between cracks.
import {smooth,mix,clamp} from '../shore.js'
const {sin,cos,atan2,hypot,abs,min,max,exp,floor,PI}=Math
const wrap=t=>atan2(sin(t),cos(t))
const smoothing=(rate,dt)=>1-exp(-dt*rate)

const pitches={
 pencil:'Pencil Scar',redwing:'Redwing Bluff',mantle:'Second pitch',
 cirrus:'Cirrus Point',east:'Echo Cut · sunrise',west:'Echo Cut · sunset'
}
// A hand's breadth of terrain matters here. Don't snap the climber's
// shoulders to a different triangle normal at each vertex they pass.
function stone(f,u){
 const a=f.edge(u)
 const d=(f.edge(u+.41).v-f.edge(u-.41).v)/.82
 const offset=.397*hypot(1,d)
 const pos=f.toWorld(u,a.v-offset)
 return {...a,...pos,yaw:f.yaw-atan2(d,1),offset}
}

function catchStone(g,p,q,faces){
 const walk=!q.held
 if(walk&&(!p.grounded||q.mag<.42||g.lockPlayer||g.menu))return
 if((!p.grounded&&p.air<.014)||p.y<=0||p.climb||p.pullUp||
    p.mode!=='foot'||p.wade||p.dismount||p.gliding||p.glide||p.airborneRoof||
    p.dive||g.glider?.flying||g.activity||q.stoneDelay>0||q.rail||q.coping||q.mountEdge)return
 const heading=q.mag>.14?q.heading:p.yaw
 for(const f of faces){
   if(!f.nearby(p.x,p.z,1.12)||cos(heading-f.yaw)<(walk?.66:.18))continue
   const u=f.toU(p.x,p.z)
   if(abs(u)>f.A-1.1)continue
   const a=f.edge(u),dist=a.v-f.toV(p.x,p.z)
   if(dist<.145||dist>(walk?.60:.834)*hypot(1,a.slope)||p.y+.19>a.top||a.exposure<1.41)continue
   // A walk-in needs pressure against both the general line of the
   // cliff and the local facet. Leave the footbridge above it alone.
   if(cos(heading-a.yaw)<(walk?.57:-.19)||walk&&abs(p.y-a.base)>.55)continue
   const edge=stone(f,u)
   if(!g.world.clear(edge.x,edge.z,.199,p.y,1.62))continue
   const from=q.kick?.key
   const cross=!!from&&from!==f.key&&q.kick.linger>0
   // Preserve the player's original stick vector if the stone forces
   // a camera turn. Holding the same direction must never be mistaken
   // for a fresh command to spring off the wall.
   const reframe=abs(wrap(g.view.yaw-f.yaw))>.747&&q.mag>.14
   const carry=cross&&q.kick.carry||reframe&&{yaw:heading,x:q.x,z:q.z,grab:true,view:g.view.yaw}
   p.grounded=false
   p.climb={rock:true,ladder:true,f,u,t:0,grip:0,step:.36,phase:0,lip:a.top-p.y,
     over:0,load:0,beat:0,up:clamp(p.vy*.811,1.61,5.3),side:0,reach:0,pulse:0,
     ready:false,walk,axis:walk?heading:f.yaw,cross,carry,prev:p.y}
   p.glide=p.bound=p.longJump=p.slide=p.steer=p.lean=p.turn=p.pitch=0
   p.speed=p.vx=p.vz=p.run=p.takeoff=p.touchdown=0
   q.kick=null
   q.skim=q.rebound=q.skimGrace=q.sequence=q.jump=q.grace=q.span=q.airmove=q.edge=0
   g.sound?.('step',p.x,p.z,.77)
   if(cross)g.fx?.('spark',p.x,p.y+.73,p.z)
   return
 }
}

function release(g,p,q,kick){
 const c=p.climb,f=c.f
 const speed=kick?10.13+1.29*c.pulse:1.37
 const yaw=kick&&(!c.walk||q.mag>.25&&cos(q.heading-f.yaw)<-.58)?q.heading:f.yaw+PI
 p.vx=sin(yaw)*speed;p.vz=-cos(yaw)*speed
 p.speed=speed;p.vy=kick?7.79+1.14*c.pulse:-.7
 p.takeoff=kick?1:0
 if(kick){
   q.jump=0
   p.goalYaw=yaw
   p.longJump=1;p.air=0
   q.span=speed;q.airmove=1
   q.kick={key:f.key,linger:1.59,carry:null}
   if((f.key==='east'||f.key==='west')&&q.look<=0){
     const gap=wrap(yaw-g.view.yaw)
     q.kick.carry={yaw,t:0,from:g.view.yaw,gap:abs(gap)>3?PI:gap,x:q.x,z:q.z}
   }
 }
 p.climb=null;q.stoneDelay=.211
 g.sound?.(kick?'jump':'cloth',p.x,p.z,.78)
}

function climb(g,p,q,c,dt){
 const f=c.f
 if(!c.walk&&!q.held||g.activity){release(g,p,q,false);return}
 if(c.walk&&c.carry){
   // Reversing the approach stick should lower the climber even if
   // the camera swung around behind them during a rest.
   if(g.input?.lookX)c.carry=null
   else{
     c.carry.x=q.x;c.carry.z=q.z
     c.carry.yaw=q.heading=c.carry.view+atan2(q.x,q.z)
   }
 }else if(c.carry&&changed(c.carry,q))c.carry=null
 // Keep the approach direction as up. An oblique seam can face well
 // away from the whole cliff, enough to send a straight climb sideways.
 const turn=(c.carry?c.carry.yaw:q.heading)-c.axis
 const forward=q.mag*cos(turn)
 if(forward>.113||q.mag<.25)c.ready=true
 if(c.walk?q.jump>0:c.ready&&forward<-.584&&c.t>.16){release(g,p,q,true);return}
 // Only held jumps keep ascending without input. On a walk-in the
 // stick controls both axes and both hands can stay on the same holds.
 const rest=c.walk&&q.mag<.13
 const strafe=rest?0:sin(turn)*q.mag*smooth(.061,.266,abs(sin(turn)))
 const strong=q.sprint?.59:0
 const run=c.walk?(2.65+strong)*forward*smooth(.08,.28,abs(forward)):
   (3.19+.48*max(0,forward)+strong)*(1-.684*abs(strafe))
 const pulse=1+smooth(0,.79,c.pulse)*.976
 c.up=rest?0:mix(c.up,run*pulse,smoothing(c.walk?16:8.1,dt))
 c.side=rest?0:mix(c.side,(3.31+strong)*strafe*pulse,smoothing(9.9,dt))
 c.reach=mix(c.reach,strafe,smoothing(7.1,dt))
 let u=clamp(c.u+dt*c.side,-f.A+1.05,f.A-1.05)
 // Go round the anchor of the suspended footway instead of passing
 // straight through its boards with the crown of the cap.
 if(!rest&&f.crossing!=null&&c.lip<5&&abs(u-f.crossing)<1.13){
   c.outward??=c.u<f.crossing?-1:1
   const gap=max(0,1.12-(c.u-f.crossing)*c.outward)
   const aside=clamp(5.21*dt,0,gap)
   u=c.u+aside*c.outward
   c.reach=mix(c.reach,c.outward,smoothing(7.1,dt))
 }
 const a=stone(f,u)
 c.pulse=max(0,c.pulse-dt*1.18)
 const tack=smoothing(26,dt)
 const x=mix(p.x,a.x,tack),z=mix(p.z,a.z,tack)
 if(!g.world.clear(x,z,.16,p.y,1.61)){
   release(g,p,q,false)
   return
 }
 const old=p.y
 p.x=x;p.z=z
 p.vy=c.up
 // At the foot of a sloping bluff, the ground under the shoes can
 // be several inches below the base measured at the rock itself.
 const ground=c.walk?g.world.height(x,z):a.base
 p.y=c.up<0?old+dt*c.up:max(old,min(old+dt*c.up,a.top-1.09))
 if(c.walk&&p.y<=ground&&c.up<0){
   p.climb=null
   p.grounded=true;p.y=ground
   // An inside corner can fit the climber closer than the walking body.
   g.world.move(p,0,0,.298)
   p.y=g.world.height(p.x,p.z)
   p.vy=p.air=p.clearance=q.land=q.up=0
   q.grace=.093;q.stoneDelay=.211
   if(c.carry)q.lastHold={...c.carry,left:.57}
   p.touchdown=.21
   g.sound?.('step',x,z,.52)
   return
 }
 if(c.walk)p.y=max(ground,p.y)
 p.clearance=max(0,p.y-ground)
 c.phase+=(c.up<0?-1:1)*hypot(u-c.u,p.y-old)/c.step
 c.u=u
 c.lip=a.top-p.y
 c.grip=smooth(0,.134,c.t)
 p.goalYaw=a.yaw
 p.yaw=wrap(p.yaw+wrap(a.yaw-p.yaw)*smoothing(18,dt))
 // When crossing the cut the second wall is behind the lens. Ease it
 // around to a profile view instead of pressing into the rider's back.
 const v=g.view,r=wrap(v.yaw-f.yaw)
 if(abs(r)>.794&&(q.look<=0||abs(r)>1.33&&!g.input?.lookX)){
   const diff=(Math.sign(r)*.578-r)*smoothing(7.61,dt)
   v.yaw=wrap(v.yaw+clamp(diff,-6.85*dt,6.85*dt))
 }
 const beat=floor(c.phase*.5)
 if(beat!==c.beat){
   c.beat=beat
   g.sound?.(beat%3?'step':'cloth',p.x,p.z,beat%2?.44:.58)
 }
 if(c.lip>1.091||c.t<.095)return
 // Keep both feet outside the lip until the heels have cleared. Land
 // well beyond the collision strip on the real sloping rock, not air.
 const b=f.toWorld(u,a.v+1.137)
 const y=g.world.height(b.x,b.z)
 if(!g.world.clear(b.x,b.z,.31,y,1.69)||y>a.top+1.19){
   release(g,p,q,false)
   return
 }
 c.out={x:b.x,y,z:b.z,start:p.y,px:p.x,pz:p.z,top:a.top,t:0}
}

function mantle(g,p,q,c,dt){
 const f=c.f,o=c.out,t=c.over=clamp((o.t+=dt)/.479)
 const pull=smooth(0,.576,t),across=smooth(.314,1,t),plant=smooth(.6,1,t)
 const y=p.y
 const lip=max(o.y,o.top)+.335
 p.x=mix(o.px,o.x,across);p.z=mix(o.pz,o.z,across)
 p.y=mix(mix(o.start,lip,pull),o.y,plant)
 p.vy=(p.y-y)/dt
 p.clearance=max(0,p.y-o.y)
 c.lip=o.top-p.y
 c.load=across
 c.grip=1-smooth(.607,.991,t)
 if(t<1)return
 p.climb=null
 p.grounded=true
 p.vy=p.air=p.clearance=q.land=q.up=0
 q.grace=.093;q.stoneDelay=.268
 p.speed=3.74*clamp(q.mag*cos((c.carry?c.carry.yaw:q.heading)-f.yaw))
 p.vx=f.s*p.speed;p.vz=-f.c*p.speed
 p.touchdown=.364
 g.sound?.('step',p.x,p.z,.83)
 const stamp='shield.'+f.key
 const height=o.y-c.prev
 if(c.carry)q.lastHold={...c.carry,left:.57}
 if(c.cross&&!g.profile?.stamps?.['shield.echo']){
   if(!g.profile?.stamps?.[stamp])g.award?.('hike',0,0,pitches[f.key],stamp)
   g.award?.('jump',49,0,'Across the cut','shield.echo')
 }else if(height>1.1&&!g.profile?.stamps?.[stamp]){
   g.award?.('hike',f.key==='mantle'?45:32,0,pitches[f.key],stamp)
 }
}

function changed(k,q){
 return !k.grab&&q.look>0||abs(q.x-k.x)>.52||abs(q.z-k.z)>.52
}
// Follow the spring across the cleft, taking the camera off the rock it
// would otherwise hit. Keep a held direction stable through the turn.
// Manual camera input and fresh stick movement always take precedence.
function swing(g,q,k,dt){
 if(changed(k,q)){q.kick.carry=null;return}
 k.t+=dt
 q.heading=k.yaw
 g.view.yaw=wrap(k.from+k.gap*smooth(0,.597,k.t))
}

// A small correction keeps a forward thumb on the narrow research
// span. Intentional side steps, jumping off and standing still are free.
function balance(g,p,q,b){
 if(!p.grounded||!b||abs(p.x-b.a.x)>b.length+1.2||abs(p.z-b.a.z)>1.21)return
 const u=b.along(p.x,p.z),v=b.across(p.x,p.z)
 if(u<-.742||u>b.length+.742||abs(v)>.559||abs(p.y-b.height(u))>.33)return
 p.surface='wood'
 if(q.mag<.14)return
 const axis=atan2(b.ax,-b.az)
 const angle=g.view.yaw+atan2(q.x,q.z)-axis
 const side=sin(angle),sign=cos(angle)>0?1:-1
 const assist=smooth(.32,.16,abs(side))
 const aim=mix(side,.227*side-.542*v,assist)
 if(assist>0)q.heading=axis+atan2(aim,sign*Math.sqrt(max(0,1-aim*aim)))
}

export function handholds(g,faces){
 return function(p,q,dt){
   if(g.world.shield&&p.z< -373)balance(g,p,q,g.world.shield.bridge)
   if(q.stoneDelay>0)q.stoneDelay-=dt
   if(q.lastHold){
     const hold=q.lastHold
     if(changed(hold,q)||g.input?.lookX||(hold.left-=dt)<=0)q.lastHold=null
     else q.heading=hold.yaw
   }
   if(q.kick&&(p.grounded||(q.kick.linger-=dt)<=0))q.kick=null
   if(q.kick?.carry)swing(g,q,q.kick.carry,dt)
   if(!p.climb?.rock){
     catchStone(g,p,q,faces)
     if(!p.climb?.rock)return false
   }
   const c=p.climb
   c.t+=dt
   p.air+=dt
   p.touchdown=0
   if(c.out)mantle(g,p,q,c,dt)
   else climb(g,p,q,c,dt)
   return true
 }
}

// Riders can roll straight up to the talus. Brief bunny hops, glancing
// hits, freewheeling and parking on the trail never consume the loan.
export function pedalHandoff(g,faces){
 let holding=0
 return dt=>{
   const p=g.player
   const ok=p.mode==='bike'&&g.input?.jumpHeld&&!g.input.call&&!g.activity&&
     !g.menu&&!g.lockPlayer&&p.mount>.42&&p.wade<.08&&p.y>0
   if(!ok){holding=0;return}
   holding+=dt
   if(holding<.184||p.speed>3.53)return
   for(const f of faces){
     if(!f.nearby(p.x,p.z,1.26)||cos(p.yaw-f.yaw)<.573)continue
     const u=f.toU(p.x,p.z)
     if(abs(u)>f.A-1.71)continue
     const a=f.edge(u),dist=a.v-f.toV(p.x,p.z)
     if(a.exposure<2.19||dist<.19||dist>.771*hypot(1,a.slope)||a.top<p.y+1.37)continue
     if(cos(p.yaw-a.yaw)<.39||g.input.z<-.12)continue
     g.bikes.leave()
     p.vy=max(4.1,p.vy);p.grounded=false
     p.air=.023;p.takeoff=.59
     holding=0
     return
   }
 }
}
