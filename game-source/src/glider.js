// The Sunday edition of The Daily Loon. A held second jump turns the
// paper into a wing. Ordinary walking and jumping still work on the roofs.
import {abs,sin,cos,atan2,min,max,hypot,round,TAU,blend,clamp,smooth,yawDelta} from './lake/kit.js'
import {skyline} from './glider/surface.js'
import {press} from './glider/paper.js'
import {columns,windfalls} from './glider/thermals.js'
import {airmail} from './glider/airmail.js'
import {roosts} from './glider/roosts.js'
import {gutters} from './glider/gutters.js'

const FX=(g,id,n)=>g.sound?.(id,g.player.x,g.player.z,n)

export function glider(g){
 const {player:p,world:w,view:v}=g
 const skylineData=skyline(w)
 const vents=columns(w)
 const art=press(g)
 const breeze=windfalls(g,vents)
 const mail=airmail(g)
 const ladders=roosts(g)
 const eaves=gutters(g)
 let time=0,speed=0,arm=0,act=0,age=0,grace=0,after=0,turn=0,stall=0
 let column=null,loops=0,entryY=0,twig=null,nextTwig=0,launched=false,offshore=false
 // One flight may include folding, free fall and opening again.
 let distance=0,record=0,launchY=0,heldAtRelease=false,releaseTime=-1,settleView=false
 let takeoffFloor=null,updraught=null
 const launchClearance=2.38
 let firstEdition=!g.profile?.notes?.paperWing
 const api={
    can:false,ready:false,active:false,flying:false,phase:0,distance:0,height:0,lift:0,state:'locked',
    input,tick,settle,reset,update,before,launch,resume,catchEdge,assist:0,inspect:0,vents,vent:0,ventSite:null,
    airmail:mail.list,airmailReady:false,ladders,eaves,
    ground:skylineData.ground,move:skylineData.move,roofAt:skylineData.top
 }
 function reset(){
    takeoffFloor=null
    time=speed=arm=act=age=grace=after=turn=stall=distance=0
    column=null;loops=0;twig=null;nextTwig=0;launched=offshore=false
    api.can=p.badges?.length>=3;api.state=api.can?'packed':'locked'
    api.star=p.glide=p.glidePitch=p.glideRoll=api.phase=api.lift=api.height=api.distance=0
    p.gliding=p.airborneRoof=api.active=api.flying=api.ready=false
    api.airmailReady=false;api.vent=0;api.ventSite=null
    api.assist=api.inspect=0;heldAtRelease=settleView=false;releaseTime=-1
    art.reset()
 }
 function available(){
    return api.can&&p.mode==='foot'&&!g.activity&&!g.lockPlayer&&!p.grounded&&!p.pullUp&&!p.climb&&
      !p.wade&&p.air>.024&&arm<=0&&p.y>.15&&(!w.insidePlayer(p))
 }
 function safe(wind){
    // Check the head, shoulders and the unfolding wing on both sides.
    // A nearby porch is allowed if the player is already above it.
    // Room for an actual glide, even if the player is stringing the
    // highest bounds together on the same stretch of level pavement.
    const level=!launched&&takeoffFloor!==null&&takeoffFloor-(p.y-api.height)<.69&&api.height<4.61
    if(api.height<launchClearance||level){
       // Rising seeds, a singing weather vane or the big bell can
       // open a wing even from the ground. Rain and sidewinds cannot.
       if(api.height<.395||(wind??rising())<.37)return false
    }
    const a=sin(p.yaw),b=cos(p.yaw)
    for(const s of [-1,0,1]){
       const dr=1.63*s,df=s?.08:1.22
       const x=p.x+a*df+b*dr,z=p.z-b*df+a*dr
       if(!w.clear(x,z,.29,p.y+1.5,.79)||skylineData.top(x,z)>p.y+1.62)return false
    }
    return w.clear(p.x,p.z,.43,p.y+1.37,1.01)
 }
 function input(q,dt){
    if(p.grounded)takeoffFloor=p.y
    api.can=p.badges?.length>=3
    // A springy third leap can clear the wooden shops even before the
    // wing is earned. Catch the exterior before a high arc crosses from
    // outside to inside and would be mistaken for an ordinary room jump.
    if(!api.flying&&p.mode==='foot'&&!g.activity&&!p.grounded&&!p.climb&&w.roofY&&w.venues&&
      p.y>w.height(p.x,p.z)+2.61&&!w.indoor(p.x,p.z)){
      for(const b of w.venues.get(p.x,p.z))if(b.eaveY<=p.y+.722&&w.outline(b,p.x,p.z)<1.28){
        api.flying=true
        break
      }
    }
    if(!api.can||p.mode!=='foot'||g.activity||g.lockPlayer){
      // Walking up to a roof is possible before earning the paper wing.
      // Keep its collision layer even while the brooch is locked.
      if(api.flying&&(api.active||p.mode!=='foot'))reset()
      return
    }
    if(p.climb){grace=0;return}
    if(api.active){
       // The same press that leaves an airship cannot accidentally pack
       // the wing again. Give the pilot a moment to find the controls.
       if(heldAtRelease&&!q.held)heldAtRelease=false
       if(g.input.jump&&!heldAtRelease&&g.time>releaseTime)api.assist=0
       q.jump=q.grace=grace=0
       return
    }
    if(g.input.jump&&q.held&&!p.grounded&&q.grace<=0&&!p.pullUp){
       // Let an early second press carry beyond a ledge.
       grace=.27
       // Near the bottom of an arc, give the wing first refusal. If the
       // ground arrives first the buffered press belongs to the next hop.
       if(p.vy>=0||p.clearance>.82)q.jump=0
    }
    if(!q.held||p.grounded)grace=0
 }
 function open(q,ride=false){
    if(!launched){
       launched=true
       if(!api.flying&&!ride)g.save?.()
       api.distance=distance=0
       record=g.profile?.records?.['glider:distance']||0
       launchY=p.y
       offshore=false
    }
    api.flying=api.active=p.gliding=true
    api.ready=false
    p.gesture='';p.gestureEnd=0
    if(q)q.jump=q.grace=0
    grace=stall=age=0
    speed=clamp(p.speed,4.5,19)
    if(p.speed>2){
       // Start along the actual jump rather than snapping to the camera.
       const wish=atan2(p.vx,-p.vz)
       p.yaw=yawDelta(p.yaw+clamp(yawDelta(wish-p.yaw),-.33,.33))
    }else p.yaw=v.yaw
    p.goalYaw=p.yaw
    turn=0
    FX(g,'unfold',.83)
 }
 function launch(direction=p.yaw,initial=hypot(p.vx,p.vz)){
    api.can=p.badges?.length>=3
    if(!api.can||api.flying||p.mode!=='foot'||p.grounded||g.activity||g.lockPlayer)return false
    if(!Number.isFinite(p.x+p.y+p.z+direction+initial+p.vy))return false
    const ground=max(0,w.height(p.x,p.z),skylineData.top(p.x,p.z))
    if(p.y-ground<1.85||!w.clear(p.x,p.z,.42,p.y,1.92))return false
    const pace=clamp(initial,4.5,19)
    p.yaw=yawDelta(direction)
    p.speed=pace;p.vx=pace*sin(p.yaw);p.vz=-pace*cos(p.yaw)
    p.wade=0
    api.height=p.y-ground
    open(null,true)
    api.assist=2.5
    api.state='open';releaseTime=g.time;heldAtRelease=!!g.input?.jumpHeld
    return true
 }
 function resume(){
    if(!api.active)return
    api.assist=max(api.assist,1.75)
    releaseTime=g.time;heldAtRelease=false
 }
 function fold(impacted=false){
    if(!api.active)return
    p.gliding=api.active=false;api.assist=0
    api.lift=0;loops=0;column=null;twig=null
    if(impacted)arm=.19
    FX(g,'fold',impacted?.66:.73)
 }
 function catchEdge(){
    fold()
    api.flying=true
    api.airmailReady=api.can
    api.ready=false
    grace=0
 }
 function mark(skill,xp,title,key){
    const stamp='glider:'+key
    if(g.profile?.stamps?.[stamp])return false
    return g.award?.(skill,xp,0,title,stamp)
 }
 function land(q,roof){
    const launchedHere=launched
    launched=false
    fold()
    api.flying=roof
    api.airmailReady=roof&&(api.airmailReady||launchedHere&&distance>6)
    if(!launchedHere)return
    const meters=round(distance)
    const best=g.profile?.records
    if(best&&meters>record)best['glider:distance']=meters
    const wet=p.mode==='swim'||p.wade>.14
    let earned=false
    // Students have unofficially marked three exposed skerries as the
    // shortest runways on Superior. Arriving by land doesn't count.
    if(!wet&&!roof&&meters>47&&w.skerries){
       const isle=w.skerries.find(s=>abs(s.y-p.y)<.43&&hypot(p.x-s.x,p.z-s.z)<s.r+.08)
       if(isle){
          earned=mark('jump',62,'One-rock runway','skerry')
          if(earned)FX(g,'loon',.81)
       }
    }
    if(wet&&meters>=135&&launchY>=35)earned=mark('jump',55,'Inland airmail · splashdown','splash')
    if(!earned&&meters>=240)earned=mark('jump',65,'Long weekend · 240 m','cross')
    if(!earned&&meters>=100)earned=mark('jump',30,'Paper route · 100 m','hundred')
    if(!earned){
       // A record gets a paper stamp. The underwater postmark is a
       // pitched instrument and requires sheet music from the wreck.
       if(meters>record+8&&meters>=42)FX(g,'stamp',.61)
       g.save?.()
    }
    speed=0
    if(p.grounded)q.land=0
 }
 function draft(){
    let next=null,k=0
    for(const t of vents){
       const dx=t.x-p.x,dz=t.z-p.z
       if(abs(dx)>=t.r||abs(dz)>=t.r)continue
       const strength=(1-smooth(t.r*.37,t.r,hypot(dx,dz)))*(1-smooth(t.top-13,t.top,p.y))
       if(strength>k){k=strength;next=t}
    }
    updraught=k<.07?null:next
    return k
 }
 function rising(){
    return max(draft(),g.shield?.lift?.(p)||0,g.jubilee?.lift?.()||0,g.cooperative?.lift?.(p)||0)
 }
 function climb(dt){
    const k=rising(),next=updraught
    if(!next||column!==next){
       loops=0;entryY=p.y
       if(next&&time>=after){
          FX(g,'thermal',.87)
          after=time+1.82
       }
    }else{
       // A single deliberate corkscrew gets its own stamp. The angle
       // is signed so quick steering wiggles can't stand in for a loop.
       loops+=p.turn*dt
       if(abs(loops)>=TAU-.08&&p.y-entryY>5){
         mark('jump',45,'Spiral notebook · 360°','spiral')
         loops-=Math.sign(loops)*TAU;entryY=p.y
       }
    }
    column=next
    return k
 }
 function brush(){
    if(!g.grove?.shiver||!g.grove.cells||time<nextTwig||api.height>29)return
    const x=Math.floor(p.x/10),z=Math.floor(p.z/10)
    const ox=cos(p.yaw),oz=sin(p.yaw)
    let near=null
    for(let a=x-1;a<=x+1;a++)for(let b=z-1;b<=z+1;b++){
        const list=g.grove.cells.get(512*a+b)
        if(!list)continue
        for(const t of list){
           const h=t.height,d=t.radius*.89
           const dy=(p.y+1.9-t.y-h*.702)/(h*(t.k===3?.445:.335))
           if(abs(dy)>=1)continue
           const rx=t.x-p.x,rz=t.z-p.z
           const s=clamp(rx*ox+rz*oz,-2.06,2.06)
           if((rx-ox*s)**2+(rz-oz*s)**2>d*d*(1-dy*dy))continue
           near=t
           if(t===twig)return
           g.grove.shiver(t,p.x+ox*s,p.y+1.77,p.z+oz*s)
           FX(g,'rustle',.56)
           nextTwig=time+.25
           twig=t
           return
        }
    }
    twig=near;nextTwig=time+.04
 }
 function airborne(q,dt){
    age+=dt
    // The inherited run input on a full thumbstick mustn't point the
    // unopened nose straight at the ground. Let the paper take its shape.
    const dive=clamp(q.z)*smooth(.13,.63,age),flare=max(q.brake,clamp(-q.z))
    const fast=q.sprint?dive*smooth(.63,1.47,age):0
    // Trimming the wing normally takes it farthest. Nose down to trade
    // range for speed. Bleed a little speed on the last bank to set down.
    const target=10.6+4.42*dive+3.88*fast-5.79*flare
    const delta=speed-target
    speed=blend(speed,target,delta>0?2.32:1.31,dt)
    const k=smooth(5.5,18.7,speed)
    const wind=g.weather?.gust||0
    let side=q.x*(.751+.249*abs(q.x))
    const off=w.shore?-w.shore(p.x,p.z):0
    // Read a little farther into the air over the two indented coves.
    // The radial shoreline can recede fast during a turn across a bay.
    const probe=off>53?-w.shore(p.x+22*sin(p.yaw),p.z-22*cos(p.yaw)):off
    const current=max(smooth(71,111,max(off,probe-14)),smooth(627,687,max(abs(p.x),abs(p.z))))
    if(current>0){
       const home=atan2(-p.x,p.z)
       const diff=yawDelta(home-p.yaw)
       side+=current*(clamp(diff*1.3,-1,1)-side)
       if(current>.64&&!offshore){
         offshore=true;g.notice?.('Lake breeze  ·  turning inland')
       }
    }else offshore=false
    turn=blend(turn,side,7.94,dt)
    p.turn=turn*(1.95-.87*k)
    p.yaw=yawDelta(p.yaw+p.turn*dt);p.goalYaw=p.yaw
    const bank=turn*(.437+.176*k)
    const lift=climb(dt)
    api.lift=blend(api.lift,lift,6.41,dt)
    // Catching a gust supports the wing immediately while the hanging
    // weight settles over several frames. A little flare can save a landing.
    const flareUp=flare*clamp(delta*.69,0,3.03)
    // Read the stars to keep a flatter trim after dark. Flare, dive,
    // landing and the initial drop work exactly as in daylight.
    const star=!g.mods?.starlight?0:g.mods.starlight*max(smooth(17.81,20.643,g.hour??12),smooth(7.93,5.68,g.hour??12))*
       smooth(2.6,7.2,api.height)*smooth(.62,2.12,age)*(1-fast)
    api.star=star
    const sink=1.33+.73*dive+1.94*fast+.42*flare+.54*abs(turn)-star
    const rise=api.lift*(6.74+.32*wind)+flareUp-sink
    const rescue=clamp((-p.vy-7)*.096)
    p.vy=blend(max(-10,p.vy),rise,4.2+7.98*rescue,dt)
    p.vx=speed*sin(p.yaw);p.vz=-speed*cos(p.yaw)
    p.speed=speed
    p.pitch=p.lean=p.slip=0
    p.steer=p.cadence=0;p.braking=flare
    p.glideRoll=blend(p.glideRoll,bank+.02*wind*sin(2.9*time),9.4,dt)
    const pitch=-.061-.107*dive-.084*fast+.193*flare+.071*api.lift+.04*smooth(.24,0,age)
    p.glidePitch=blend(p.glidePitch,pitch,7.7,dt)
    // Pulling back also lets a pilot see under the leading edge. The
    // higher the approach, the steeper the look down the wing. A touch on
    // the right stick or mouse always overrides this framing immediately.
    const inspect=q.look>0?0:flare*(1-.74*abs(turn))
    api.inspect=blend(api.inspect,inspect,6.7,dt)
    settleView=q.look<=0
    if(settleView){
      const dy=yawDelta(p.yaw-v.yaw)
      v.yaw=yawDelta(v.yaw+clamp(dy*(1-Math.exp(-6*dt)),-3.86*dt,3.86*dt))
      const reach=smooth(1,19,api.height)
      const cruise=-.157-.246*reach-.093*dive
      const land=-.282-.542*atan2(api.height,15)
      v.pitch=blend(v.pitch,cruise+inspect*(land-cruise),3.29+.89*inspect,dt)
    }
 }
 function tick(q,dt){
    if(!api.can&&!p.glide)return
    time+=dt
    arm=max(0,arm-dt)
    api.assist=max(0,api.assist-dt)
    if(api.active&&!q.held&&api.assist<=0)fold()
    if(!api.active&&q.held&&!p.grounded&&(grace>0||!launched&&p.air>=.155)){
       const pressed=grace>0
       grace=max(0,grace-dt)
       if(available()){
          // A full upward curl catches a sustained first jump. At the
          // very edge, the deliberate second press is still enough.
          const wind=rising()
          api.height=max(0,p.y-max(0,api.ground(p,p.x,p.z)))
          const drop=takeoffFloor!==null&&p.vy<-.7&&takeoffFloor-(p.y-api.height)>1.15
          if((pressed||drop||wind>.695)&&safe(wind)){
             if(wind>.37&&api.height<launchClearance){
                api.lift=wind*.75
                p.vy=max(p.vy,2.08+wind*1.4)
             }
             open(q)
          }
       }
    }
    // Reveal the brooch's trick a little more slowly the first time.
    // The paper takes the air the instant a real drop opens below.
    act=clamp(act+(api.active?dt/(firstEdition?.729:.46):-dt/(p.climb?.roof ? .129:.241)))
    if(firstEdition&&act>=1){
       firstEdition=false
       if(g.profile?.notes)g.profile.notes.paperWing=1
    }
    p.glide=api.phase=smooth(0,1,act)
    if(api.active)airborne(q,dt)
    else{
       p.glideRoll=blend(p.glideRoll,0,12.1,dt)
       p.glidePitch=blend(p.glidePitch,0,12.1,dt)
       if(q.look>0)settleView=false
       if(!api.flying||p.grounded||!settleView)api.inspect=blend(api.inspect,0,5.89,dt)
       if(settleView){
          const falling=api.flying&&!p.grounded
          const pitch=falling?-.17-(.36+.32*api.inspect)*atan2(api.height,12):-.157
          v.pitch=blend(v.pitch,pitch,falling?5.67:4.51,dt)
          if(!falling&&abs(v.pitch+.157)<.008)settleView=false
       }
    }
 }
 function settle(q,dt,h,d){
    if(p.grounded)grace=0
    if(!api.flying)return
    const base=w.height(p.x,p.z)
    const deck=w.shield?.deck?.(p.x,p.z,p.y,base)??base
    const roof=h>deck+1.95
    p.airborneRoof=roof
    api.height=max(0,p.y-max(h,0))
    if(api.active){
       distance+=d;api.distance=distance
       brush()
       if(d<speed*dt*.58||p.speed<2)stall+=dt
       else stall=max(0,stall-dt)
       if(stall>.035){
          fold(true);p.jolt=max(.34,p.jolt);FX(g,'bump',.44)
       }
    }
    if(p.grounded||p.mode!=='foot')land(q,roof)
 }
 function before(){
    api.can=p.badges?.length>=3
    if(!api.flying)api.height=api.can&&!p.grounded?max(0,p.y-max(api.ground(p,p.x,p.z),0)):0
    api.ready=!api.active&&available()&&safe()
    api.state=!api.can?'locked':api.active?'open':api.phase>0?'folding':api.ready?'ready':'packed'
    api.vent=0;api.ventSite=null
    if(api.can&&!api.flying&&(p.mode==='foot'||p.mode==='bike')&&!g.activity&&!w.insidePlayer(p)){
       for(const t of vents){
          if(abs(t.x-p.x)>25||abs(t.z-p.z)>25)continue
          const k=1-smooth(4,25,hypot(p.x-t.x,p.z-t.z))
          if(k>api.vent){api.vent=k;api.ventSite=t}
       }
    }
 }
 function update(dt){
    art.update(dt,api,act)
    breeze.update(dt,api)
    mail.update(api)
    ladders.update()
    eaves?.update()
 }
 reset()
 return api
}
