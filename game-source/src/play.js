import {pictures} from './press/leaf.js'
import {drawFlicker} from './playbook.js'
import {embers} from './embers.js'
import {migration} from './migration.js'
import {skating} from './skating.js'
import {cooperative} from './cooperative.js'
import {ripple} from './life/ripple.js'
import {chimes} from './music/chimes.js'
import {deep} from './deep.js'
import {outings} from './outings.js'
import {records} from './nest/records.js'
import {nest} from './nest.js'
import {loonlight} from './loonlight.js'
import {golden} from './golden.js'
import {glider} from './glider.js'
import {forecast} from './forecast.js'
import {standards} from './standards.js'
import {friends} from './friends.js'
import {clubhouse} from './clubhouse.js'
import {sport} from './sport.js'
import {orbit} from './orbit.js'
import {north} from './north.js'
import {kit} from './kit.js'
import {casting} from './casting.js'
import {wren} from './press/wren.js'
import {critics} from './life/critics.js'
import {derby} from './derby.js'
import {footprints} from './footprints/lesson.js'
import {directions} from './directions.js'
import {placeCue} from './placecue.js'
import {lake} from './lake.js'
import {photos} from './photos.js'
import {jubilee} from './jubilee.js'
import {belfry} from './belfry.js'
import {fieldwork} from './fieldwork.js'
import {pantry} from './pantry.js'
import {courier} from './courier.js'
import {movePlayer,resetMotion} from './motion.js'
import {follow,greeting} from './pursuit.js'
import {bicycles} from './bikes.js'
import {progression} from './journal.js'
import {stage} from './island.js'
import {clamp,smooth,mix} from './shore.js'
import {start} from './plan.js'
const {sin,cos,hypot,abs,min,max,atan2,PI,exp}=Math
// The browser lets the ferry advance between the heavier workshops.
// Headless simulations consume exactly the same generator synchronously.
export function play(g,book){
 const jobs=equip(g,book)
 let result
 do result=jobs.next();while(!result.done)
 return result.value
}
export function *equip(g,book){
 const {world:w,player:p,profile:pr}=g
 const ledger=progression(g,book)
 let playing=false,talker=null,talkAt=-10,wet=false,landing=null,daytime=0
 g.systems=[]
 g.standard=standards(g);g.systems.push(g.standard)
 g.glider=glider(g);g.systems.push(g.glider);yield 0.646
 g.lastOffer=null;g.activity=null;g.nav=null;g.speech=[];g.items=[]
 g.bikes=bicycles(g)
 g.offerers=[g.broadcast,g.commons,g.rooms]
 g.rooms.album=book
 let offer=null,best=-Infinity,other=null,next=-Infinity
 let share=null
 g.notice=(text,seconds=2.4)=>{
  g.message={text,until:g.time+seconds,start:g.time}
 }
 g.bark=(text,x,y,z,seconds=3.2)=>{
  g.speech.push({text,actor:{x,y,z,mode:'prop'},start:g.time,until:g.time+seconds})
  if(g.speech.length>4)g.speech.shift()
 }
 g.offer=o=>{
  if(!o?.label||typeof o.run!=='function')return
  let score=o.priority??0
  if(o.x!=null){
   const dx=o.x-p.x,dz=o.z-p.z,d=hypot(dx,dz),h=o.y??w.height(o.x,o.z)+1.25
   if(d>(o.r??2.65)||abs(h-p.y-1.2)>2.5)return
   if(!o.through&&w.boom(p.x,p.y+1.32,p.z,o.x,h,o.z,.055)<hypot(d,h-p.y-1.32)-.17)return
   const face=(dx*sin(g.view.yaw)-dz*cos(g.view.yaw))/max(.05,d)
   score+=clamp(1-d/4)*5+face*2.4
  }
  if(o.id&&!g.activity&&g.outings?.aiming===o.id)score+=18
  if(o.id===g.lastOffer?.id)score+=.64
  if(share)share(o,score)
  if(score>best){
   next=best;other=offer;best=score;offer=o
  }else if(score>next&&o.id!==offer?.id){next=score;other=o}
 }
 g.begin=act=>{
   if(g.activity||!act?.id)return false
   ledger.checkpoint(act.checkpoint)
   landing=null
   // Offers contain callbacks bound to the previous room or activity.
   // A guide selection or Escape can change that context between ticks.
   g.lastOffer=null
   g.activity=act;act.since=g.time
   if(!act.silent)g.sound('select')
   return true
 }
 function stop(reason){
   const a=g.activity
   if(!a)return
   g.activity=null;g.lastOffer=null
   a.stop?.(reason)
   g.save()
 }
 g.cancel=()=>stop('cancel')
 g.finish=()=>stop('finish')
 g.navigate=s=>{
   if(s&&(!Number.isFinite(s.x)||!Number.isFinite(s.z)))return
   const nav=s&&{name:s.name||s.label||'Marker',x:s.x,z:s.z,id:s.id}
   if(s)for(const field of ['racing','offshore','airmail','y','stamp','bike','friend','upstairs','ringNote']){
     if(s[field]!=null)nav[field]=s[field]
   }
   g.nav=nav
   if(g.nav)g.sound('stamp')
 }
 function relocate(pt,mode='foot'){
   landing=null;g.view.reveal=0
   const d=pt?.x!=null&&pt?.z!=null&&[pt.x,pt.z].every(Number.isFinite)&&hypot(pt.x,pt.z)<850?pt:start
   let x=d.x,z=d.z
   let level=(mode==='foot'||mode==='bike')&&Number.isFinite(d.y)?w.deck?.(x,z,d.y):undefined
   const rooftop=d.roof&&mode==='foot'&&Number.isFinite(d.y)?g.glider?.roofAt(x,z,d.y+.48):null
   const onRoof=Number.isFinite(rooftop)&&abs(rooftop-d.y)<.5&&rooftop>w.height(x,z)+1.95
   // Match motion.js on resume, including the different waterlines
   // for wading out and swimming back. Retain extra room for map stops.
   const bike=mode==='bike',savedLand=mode===d.mode&&Number.isFinite(level)
   const deep=h=>mode==='swim'?h<=-.94:savedLand?h< -1.01:h<-.97
   const swimming=mode!=='canoe'&&deep(level??w.height(x,z))
   const radius=savedLand?(bike?.36:.298):(bike?.48:.34)
   const height=savedLand?(bike?1.89:1.62):1.63
   // Swimmers can press their shoulders against a rock at the surface.
   const clearance=(a,b)=>w.clear(a,b,.298,-1.15,1.62)
   if(onRoof)level=rooftop
   else if(!(swimming?clearance(x,z):w.clear(x,z,radius,level,height))){
    const targetLevel=level
    level=undefined
    let found=false
    // A dive, or a shoreline saved before the map changed, may leave
    // the surface blocked. Look for a nearby pocket of open water first.
    if(swimming)for(let r=.08;r<=6&&!found;r+=.26)for(let i=0;i<14;i++){
      const h=i*PI/7,a=x+r*sin(h),b=z-r*cos(h)
      if(deep(w.height(a,b))&&clearance(a,b)){x=a;z=b;found=true;break}
    }
    for(let r=.52;r<=22&&!found;r+=.61)for(let i=0;i<14;i++){
      const h=i*PI/7,a=x+r*sin(h),b=z-r*cos(h)
      const alt=targetLevel==null?undefined:w.deck?.(a,b,targetLevel)
      if(targetLevel!=null&&(!Number.isFinite(alt)||abs(alt-targetLevel)>.65))continue
      if(w.clear(a,b,.52,alt)&&w.height(a,b)>-.1){x=a;z=b;level=alt;found=true;break}
    }
    if(!found){x=start.x;z=start.z}
   }
   const floor=level??w.height(x,z)
   if(deep(floor)||mode==='canoe'&&floor<-.115)mode=mode==='canoe'?'canoe':'swim'
   else if(!['foot','bike'].includes(mode))mode='foot'
   const yaw=Number.isFinite(d.yaw)?d.yaw:0
   Object.assign(p,{x,z,yaw,goalYaw:yaw,y:mode==='swim'?-1.15:mode==='canoe'?0:floor,
    grounded:mode==='foot'||mode==='bike',mode,speed:0,vx:0,vy:0,vz:0,air:0,lean:0,pitch:0,steer:0,turn:0,
    wade:mode==='swim'?1:0,stride:0,surface:w.surface(x,z),gesture:'',mount:1,touchdown:0,takeoff:0,roll:0})
   Object.assign(g.view,{yaw:Number.isFinite(d.view)?d.view:yaw,pitch:Number.isFinite(d.pitch)?clamp(d.pitch,-.78,.5):-.1})
   resetMotion(g)
   if(onRoof){p.airborneRoof=true;g.glider.catchEdge()}
   follow(g,0,true)
   talker=null;g.speech.length=0;g.nav=null;g.lastOffer=null
 }
 g.teleport=pt=>{
  g.cancel()
  g.glider?.reset()
  if(p.mode==='bike')g.bikes.leave()
  relocate(pt)
  g.fx('stars',p.x,p.y+.87,p.z)
  g.sound('page');g.save()
 }
 function neighbours(){
  const recent=talker&&g.time-talkAt<5.7&&hypot(p.x-talker.x,p.z-talker.z)<4&&talker.visible
  const n=recent?talker:g.life.near()
  if(!n)return
  const goose=n.mode==='goose'
  // Names are learned by meeting people, so the button never gives one away.
  const label=n.mode==='dog'?'Pat':goose?'Honk':'Talk'
  const act=g.life.join?g.life.join.choice(n):n.action
  const borrow=n.canBorrow&&p.mode==='foot'&&act?.kind!=='friend'
  const second=act?.label||(borrow?'Borrow':null)
  const priority=recent||!g.activity&&g.life.reunion?.chosen(n)?23:g.life.join?.asking(n)?22:
    n.friendID&&hypot(p.x-n.x,p.z-n.z)<1.76&&(n.x-p.x)*sin(g.view.yaw)-(n.z-p.z)*cos(g.view.yaw)>.28?21:7
  const card={id:'talk'+n.id,label,icon:goose?'wave':'talk',priority,
   // Leave the sight line at eye level and the prompt above the speaker.
   promptY:n.y+(n.mode==='dog'?1:goose?1.05:n.pose==='seat'||n.mode==='seat'?1.73:2.14),
   x:n.x,y:n.y+(n.mode==='dog'?.75:goose?.67:1.54),z:n.z,r:3.82,run:()=>{
    g.life.talk(n)
    greeting(g,n)
    talker=n;talkAt=g.time
    p.gesture='wave';p.gestureEnd=g.time+1.18
   },
   secondary:second&&{label:second,icon:borrow?'bike':act?.kind==='lead'?'map':act?.icon||'talk',run(){
    if(borrow&&n.canBorrow){
      // Borrowing from a person checks reach and line of sight. A rack's
      // accidental remount delay mustn't break an accepted handover.
      if(p.mode==='foot'&&p.grounded&&g.life.borrow(n))
        g.bikes.mount({x:n.x,y:n.y,z:n.z,yaw:n.yaw,seed:n.seed||0,owner:n.id},true)
    }else{
      const a=g.life.talk(n,1)
      if(a?.kind==='lead'){
         g.navigate(a.data)
         g.occasion?.receive(a.data,n)
         g.signs?.guide.receive?.(g.nav,n)
      }
    }
    talker=null;g.save()
   }}}
  g.offer(card)
  if(recent&&n.inviting&&!second)share=g.life.join?.seat(n,card,()=>{talker=null})
 }
 function prompt(){
  share=null
  best=-Infinity;offer=null;other=null;next=-Infinity
  if((p.climb||p.airborneRoof||g.glider?.flying)&&g.activity?.id!=='photos'){g.lastOffer=null;return null}
  if(!g.activity?.exclusive){
   g.bikes.offer()
   if(p.speed<4.9)neighbours()
  }
  for(const sys of g.offerers)sys?.offer?.()
  for(const sys of g.systems)sys.offer?.()
  share=null
  // Patio guests can sit and serve, and both stay within thumb reach.
  if(offer&&!offer.secondary&&!g.activity&&other&&p.mode==='foot'&&
    other.label!==offer.label&&(offer.icon==='seat'||other.icon==='seat'||other.id==='ride')&&other.x!=null&&offer.x!=null){
   offer={...offer,secondary:other}
  }
  if(offer?.id==='ride'&&!offer.secondary&&g.outings?.available()&&hypot(p.x-start.x,p.z-start.z)<5.77){
    offer={...offer,secondary:{label:'Outings',icon:'plane',run:()=>g.outings.open()}}
  }
  if(offer&&!offer.secondary&&!g.activity&&p.mode==='swim'&&offer.id?.startsWith('canoe:')&&w.height(p.x,p.z)<-2.68&&g.deep?.ready){
    offer={...offer,secondary:{label:'Dive',icon:'wave',run:g.deep.enter}}
  }
  g.lastOffer=offer
  return offer
 }
 function launch(resume=!!pr.position){
  if(playing)return
  playing=true;g.menu=false
  if(resume){
   g.day=max(1,pr.days||1);g.hour=Number.isFinite(pr.hour)?pr.hour:15.62
   relocate(pr.position,pr.position.mode)
   g.bikes.resume()
   g.signs?.journey?.resume()
  }else {
    landing={pitch:g.view.pitch,age:0,release:0}
    follow(g,0,true)
  }
  ledger.start();prompt()
 }
 function tick(dt){
   const input=g.input
   if(!g.menu&&g.race?.speedOfTime)dt*=clamp(g.race.speedOfTime(dt)??1,.1,1)
   const accel=g.fastTime?min(105,1+g.fastTime*g.fastTime*5):1
   g.time+=dt
   if(!g.menu&&!g.activity?.winding)g.hour+=dt*(24/900)*accel
   if(g.hour>=24){g.hour-=24;g.day++}
   forecast(g)
   if(g.menu){stage(g,dt);g.radio?.update(dt);return}
   if(p.gestureEnd&&g.time>p.gestureEnd){p.gesture='';p.gestureEnd=0}
   if(landing){
    landing.age+=dt
    if(abs(input.lookX)+abs(input.lookY)>.005){g.view.reveal=0;landing=null}
    else if(landing.release||abs(input.x)+abs(input.z)>.08||p.mode==='bike'){
      landing.release+=dt
      g.view.reveal=1-smooth(0,.96,landing.release)
      g.view.pitch=mix(landing.pitch,-.12,smooth(0,.96,landing.release))
      if(landing.release>.96)landing=null
    }
   }
   g.signs?.checkArrival()
   // A stop and an action can arrive together on two fingers or a pad.
   // Leave the next prompt to the end of this tick so it can't restart.
   const cancelled=input.cancel&&g.activity
   if(cancelled)g.cancel()
   if(input.use&&!g.activity?.exclusive&&pr.quick)g.pantry?.use(pr.quick)
   if(!landing&&g.view.reveal)g.view.reveal=0
   if(!g.lockPlayer&&!g.activity?.freeze&&p.mode!=='seat')movePlayer(g,dt)
   else{
    g.view.yaw+=input.lookX||0;g.view.pitch=clamp(g.view.pitch+(input.lookY||0),-1.02,.97)
   }
   if(g.lastOffer?.id&&input.action)g.lastOffer.run()
   else if(g.lastOffer?.secondary&&input.second)g.lastOffer.secondary.run()
   else if(input.second&&!cancelled&&!g.activity?.exclusive&&p.mode==='bike')g.bikes.ring()
   if(g.speech.length&&g.speech[0].until<g.time)g.speech.shift()
   ledger.update()
   for(const s of g.systems)s.before?.(dt)
   if(!g.lockCamera)follow(g,dt)
   stage(g,dt)
   for(const s of g.systems)s.update?.(dt)
   g.radio?.update(dt)
   prompt()
 }
 g.startGame=launch;g.tick=tick;g.prompt=prompt
 g.loonlight=loonlight(g);g.systems.push(g.loonlight);yield 0.679
 g.pantry=pantry(g);g.systems.push(g.pantry)
 g.fieldwork=fieldwork(g);g.systems.push(g.fieldwork);yield 0.715
 g.golden=golden(g);g.systems.push(g.golden)
 g.friends=friends(g);g.systems.push(g.friends);yield 0.733
 g.jubilee=jubilee(g);g.systems.push(g.jubilee)
 g.belfry=belfry(g);g.systems.push(g.belfry);yield 0.751
 g.lake=lake(g);g.systems.push(g.lake);yield 0.795
 g.north=north(g);g.systems.push(g.north);yield 0.809
 g.orbit=orbit(g);g.systems.push(g.orbit)
 g.photos=photos(g,book);g.systems.push(g.photos)
 g.kit=kit(g);g.systems.push(g.kit)
 g.cooperative=cooperative(g);g.systems.push(g.cooperative)
 g.clubs=clubhouse(g);g.systems.push(g.clubs);yield 0.844
 g.courier=courier(g);g.systems.push(g.courier)
 g.race=derby(g);g.systems.push(g.race);yield 0.86
 g.sport=sport(g);g.systems.push(g.sport);yield 0.887
 g.signs=directions(g);g.systems.push(g.signs)
 g.placeCue=placeCue(g);g.systems.push(g.placeCue)
 g.systems.push({offer:()=>g.life?.offer?.()})
 g.footprints=footprints(g);g.systems.push(g.footprints)
 g.chimes=chimes(g);g.systems.push(g.chimes)
 g.ensemble=ripple(g);g.systems.push(g.ensemble)
 if(g.shield)g.systems.push(g.shield)
 g.outings=outings(g);g.systems.push(g.outings)
 g.nest=nest(g,book);g.systems.push(g.nest)
 g.homeRecords=records(g,g.nest.b);g.systems.push(g.homeRecords)
 g.deep=deep(g);g.systems.push(g.deep)
 g.wren=wren(g);g.systems.push(g.wren)
 g.critics=critics(g);g.systems.push(g.critics)
 g.casting=casting(g);g.systems.push(g.casting)
 g.embers=embers(g);g.systems.push(g.embers)
 g.skating=skating(g);g.systems.push(g.skating)
 g.migration=migration(g);g.systems.push(g.migration)
 g.kine=pictures(g,drawFlicker);g.systems.push(g.kine)
 return {launch,tick,prompt,ledger}
}
