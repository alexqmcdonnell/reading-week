import * as T from './vendor/three.module.js'
import {shares,stands} from './loanways.js'
import {cycle,wheelRadius} from './cycles.js'
import {resetMotion} from './motion.js'
import {clamp,smooth,mix} from './shore.js'
const {sin,cos,atan2,abs,PI,min,max,hypot}=Math
const wrap=a=>atan2(sin(a),cos(a))
const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const roll=(x,z,yaw,seed)=>({x,z,yaw,seed,lean:-.097,wheel:PI*.61,speed:0,steer:0})
// The parent backs up with the basket (or rear rack) in its bill, then
// swings the frame sideways on the grass. The nest survey reserves a
// clear circle of radius 3.1 m. Keep the wheels out of the chimes, too.
function gooseTow(g,f,n){
 const w=g.world,here=f.stash||g.player
 const out=atan2(here.x-f.x,f.z-here.z)
 const start=g.time,root=g.bike.root,p=g.player
 const visible=root.visible&&dist(p,root.position)<1.8
 const from=visible?root.position.clone():{x:p.x,y:p.y,z:p.z}
 const heading=visible?-root.rotation.y:p.yaw
 const lean=visible?-root.rotation.z:p.lean,pitch=visible?root.rotation.x:p.pitch,steer=p.steer
 const rear=cos(heading-out)>0,face=rear?0:PI
 let end,side
 for(const turn of [0,.55,-.55,1.26,-1.26]){
   side=wrap(heading-out-turn-face)>0?1:-1
   const radial=out+turn+.32*side,yaw=out+turn+side*PI/2+face
   const x=f.x+2.31*sin(radial),z=f.z-2.31*cos(radial)
   if(f.chimes&&hypot(x-f.chimes.x,z-f.chimes.z)<1.46)continue
   end={...roll(x,z,yaw,g.loan.seed),y:w.height(x,z),pitch:0,pedal:g.player.pedal,wheel:g.player.wheel}
   break
 }
 let last=from,chimed=false
 function pose(){
   const t=g.time-start,grab=smooth(0,.27,t),drop=smooth(.92,1.52,t)
   const tug=grab*(1-drop),beat=sin(n.stride||0)
   // The far tyre remains on the ground. Pitch about it, so the
   // near end follows the goose's little hops twice as high as the hub.
   const lift=tug*(.015+.023*abs(beat)+.46*(n.lift||0)+.11*(1-(n.flare||0)))
   const bill=(n.yaw??out)+(n.glance||0)*.47,reach=.56+.39*(n.flare||0)
   const swing=.27*side+.11*beat
   const u=n.x+reach*sin(bill)+.768*sin(out+swing)
   const v=n.z-reach*cos(bill)-.768*cos(out+swing)
   const x=mix(mix(from.x,u,grab),end.x,drop),z=mix(mix(from.z,v,grab),end.z,drop)
   const yaw=heading+wrap(out+swing+face-heading)*tug+wrap(end.yaw-heading)*drop
   const spin=((x-last.x)*sin(yaw)-(z-last.z)*cos(yaw))/wheelRadius
   end.wheel+=spin
   if(!chimed&&t>1.37){
     chimed=true
     // The little accidental ding is audible but isn't the player's
     // signal to the flock. A three-ring truce still has to be earned.
     g.sound('bell',x,z,.63)
     g.fx('ring',x+.48*sin(yaw),end.y+1.1,z-.48*cos(yaw))
   }
   last={x,z,yaw,y:mix(from.y,w.height(x,z),grab)+lift+.07*sin(PI*grab),
     pitch:pitch*(1-grab)+(rear?-1:1)*lift*1.48,lean:mix(lean,end.lean,grab)+side*(.16*tug*beat+.31*sin(PI*drop)),
     steer:steer*(1-grab)-side*(.13*tug+.49*sin(PI*drop)),pedal:end.pedal,wheel:end.wheel,ring:chimed?clamp((1.65-t)*4):0}
   return last
 }
 return {end,pose,until:start+1.65}
}
function shadows(g){
 const N=84
 const c=document.createElement('canvas')
 c.width=c.height=128
 const ctx=c.getContext('2d')
 const v=ctx.createRadialGradient(64,64,0,64,64,64)
 v.addColorStop(0,'rgba(255,255,255,.77)');v.addColorStop(.38,'rgba(255,255,255,.48)');v.addColorStop(1,'rgba(255,255,255,0)')
 ctx.fillStyle=v;ctx.fillRect(0,0,128,128)
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:0x130e19,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),mat,N)
 mesh.frustumCulled=false;mesh.renderOrder=4;mesh.name='Underfoot'
 const obj=new T.Object3D(),normal=new T.Vector3(),up=new T.Vector3(0,1,0)
 const h=g.world.height,toe=new T.Vector3()
 g.scene.add(mesh)
 function place(x,z,yaw,w,d,alpha){
  if(mesh.count>=N||alpha<=0)return
  const y=h(x,z)
  if(y<-.02)return
  obj.position.set(x,y+.032,z)
  obj.scale.set(w,d<1?d:1,d)
  normal.set(h(x-.35,z)-h(x+.35,z),.7,h(x,z-.35)-h(x,z+.35)).normalize()
  obj.quaternion.setFromUnitVectors(up,normal);obj.rotateY(-yaw);obj.updateMatrix()
  mesh.setMatrixAt(mesh.count++,obj.matrix)
 }
 function tyre(b){
  if(b.hidden||b.distance>60)return
  place(b.x,b.z,b.yaw,.48,1,1)
  const x=sin(b.yaw)*.55,z=-cos(b.yaw)*.55
  for(const k of [-1,1])place(b.x+k*x,b.z+k*z,b.yaw,.19,.36,1)
 }
 function render(player,active,racks){
  mesh.count=0
  mat.opacity=.75+g.light*.15
  const height=h(player.x,player.z)
  if(player.mode!=='canoe'&&player.mode!=='swim'&&!player.airborneRoof&&!player.skating&&!player.loonRide&&!g.glider?.flying){
   const w=.65+.075*clamp((player.y-height)*2)
   place(player.x,player.z,player.yaw,w,w*1.1,1)
   if(player.mode==='bike'&&player.grounded)tyre(player)
   else if(player.grounded&&player.mode==='foot'&&abs(player.y-height)<.08){
     for(const side of [-1,1]){
       g.shoeAnchor(player,side,toe)
       place(toe.x,toe.z,player.yaw,.156,.268,1)
     }
   }
  }
  if(active)tyre(active)
  for(const r of racks)if(r.root?.visible)tyre(r.state)
  mesh.instanceMatrix.needsUpdate=true
 }
 return render
}
export function bicycles(g){
 const p=g.player,w=g.world,pool=new Map(),racks=[],shadow=shadows(g)
 const deck=(x,z,y)=>w.deck?.(x,z,y)??w.height(x,z)
 const get=seed=>{
   seed=abs(seed|0)%16
   if(!pool.has(seed)){
    const a=cycle(seed)
    g.scene.add(a.root);pool.set(seed,a)
   }
   return pool.get(seed)
 }
 pool.set(0,g.bike)
 const first=w.spots.find(s=>s.id==='arrival')||w.spots.find(s=>s.id==='first')
 const saved=g.profile.position?.loan
 const opening=g.camera.aspect<.85
 g.loan={...g.loan,x:first.x,z:first.z,seed:0,yaw:opening?1.37:first.yaw,rack:first.id}
 if(saved&&[saved.x,saved.z,saved.yaw].every(Number.isFinite)){
  const y=deck(saved.x,saved.z,saved.y)
  // A mounted bike can still roll through shallows where we wouldn't park.
  if(y>-.52||g.profile.position.mode==='bike'&&y>=-1.01)
    Object.assign(g.loan,saved,{y,rack:saved.owner||saved.hidden?null:saved.rack??first.id})
 }
 let pendingPark=null,flight=null,coasting=null,tow=null,bellTime=-10,disarmed=-1,echo=-1
 const network=shares(w),parked=g.profile.notes.parked??={}
 for(const node of network.all){
   const {x,z,yaw,seed,pitch=0,id:rack}=node,s=node.s||node
   const home={...roll(x,z,rack==='first'?1.21:yaw,seed),pitch,y:w.height(x,z),rack}
   const state={...home}
   const b=parked[rack]
   if(b&&[b.x,b.z,b.yaw].every(Number.isFinite)&&w.height(b.x,b.z)>-.21&&w.clear(b.x,b.z,.37,deck(b.x,b.z,b.y))){
     Object.assign(state,{x:b.x,z:b.z,y:deck(b.x,b.z,b.y),yaw:b.yaw,pitch:0})
   }
   racks.push({state,seed,s,home})
 }
 const drawStands=stands(g,racks)
 // A co-op bike remains where you left it, including on a return visit.
 // The overnight crew rebalances racks out of sight, never the active one.
 function parkedLoan(next){
   const before=g.loan
   if(!before?.rack||before.hidden||next.rack===before.rack)return
   const r=racks.find(r=>r.state.rack===before.rack)
   if(!r)return
   if(dist(before,r.home)>1.45&&before.y>-.34&&w.clear(before.x,before.z,.29,before.y)){
      parked[before.rack]={x:before.x,y:before.y,z:before.z,yaw:before.yaw,day:g.day}
      Object.assign(r.state,{...parked[before.rack],y:deck(before.x,before.z,before.y),pitch:0})
   }
 }
 function safeRing(distance){
   for(const r of [distance,distance*.72,1.03,.5])for(const a of [1.35,-1.35,.81,-.81,2.2,-2.2,3.14,0]){
     const x=p.x+r*sin(p.yaw+a),z=p.z-r*cos(p.yaw+a),y=deck(x,z,p.y)
     if(abs(y-p.y)>.6||y<-.26||!w.clear(x,z,.53,y))continue
     if(w.boom(p.x,p.y+.7,p.z,x,y+.7,z,.29)<r-.09)continue
     if(!w.clear(x+.57*sin(p.yaw),z-.57*cos(p.yaw),.22,y)||!w.clear(x-.57*sin(p.yaw),z+.57*cos(p.yaw),.22,y))continue
     return {x,y,z}
   }
 }
 function reserve(state){
   const owner=state.owner,seed=owner||state.rack==='gardenRack'?state.seed||0:g.profile.gear?.style??state.seed??0
   g.loan={...state,owner,seed,hidden:false}
   g.bike.root.visible=false;g.bike=get(seed)
   g.bike.root.visible=true
 }
 function ring(){
   if(g.time-bellTime<(p.mode==='foot'?.17:.36))return
   p.ring=1;bellTime=g.time
   g.bellTap={x:p.x,z:p.z,time:g.time,hand:true}
   if(g.profile.gear?.bell)echo=g.time+.228
   g.sound('bell',p.x,p.z)
   g.life?.ring(p.x,p.z)
   g.chimes?.ring(p.x,p.z)
   g.jubilee?.parade?.call()
   g.ensemble?.ring()
   g.shield?.ring()
   g.north?.ink?.ring?.()
   g.grove?.rustle(p.x,p.z,1)
   g.fx('ring',p.x,p.y+1.1,p.z)
   g.ping?.(p)
 }
 // Find points to a real, stationary, unlocked bike. It can never move one.
 function closest(from=p,limit=Infinity,visible=false){
   let best=null
   function consider(b){
     if(!b||b.hidden)return
     const d=dist(from,b)
     if(d>limit||abs((from.y??b.y)-b.y)>max(3,.67*d))return
     if(visible&&(abs((from.y??b.y)-b.y)>1.19||w.boom(from.x,(from.y??b.y)+.94,from.z,b.x,b.y+.86,b.z,.077)<d-.12))return
     best=b;limit=d
   }
   if(p.mode!=='bike')consider(g.loan)
   for(const r of racks)if(r.state.rack!==g.loan.rack)consider(r.state)
   return best
 }
 // A rack is a stop along the way. Put the previous slip under the
 // bike map. Reaching a rack, accepting a cyclist's loan or pocketing
 // the bike map all uncover it. Picking a new destination forfeits it.
 const under=new WeakMap()
 function find(b=closest()){
   if(!b||g.nav?.bike)return
   const prior=g.nav
   g.navigate({x:b.x,z:b.z,y:b.y,id:'loan.'+b.rack,name:'Borrow a bicycle',bike:true})
   if(g.nav&&prior&&dist(b,prior)>1.86&&g.signs?.journey?.divert)
     under.set(g.nav,g.signs.journey.divert(g.nav,prior))
 }
 function endSearch(){
   const back=under.get(g.nav)
   if(back)back(true)
   else if(g.nav?.bike)g.navigate(null)
 }
 // In the air the same button changes the rider's mind. Keep a request
 // for a whole drop, even when a hill makes it longer than a normal hop.
 function requestPark(){
   if(p.mode!=='bike'||g.activity?.exclusive||g.menu)return
   if(pendingPark)pendingPark=null
   else if(p.grounded)park()
   else pendingPark={activity:g.activity}
 }
 function call(){
   if(p.mode==='bike'){
     if(!p.grounded||g.activity?.exclusive)return requestPark()
     if(!hop)hop={at:g.time}
     return
   }
   if(p.mode!=='foot')return
   if(p.airborneRoof||p.climb||g.glider?.flying||!p.grounded){
     if(g.nav?.bike)endSearch()
     return
   }
   const b=nearest()
   if(b)return mount(b)
   if(g.nav?.bike)return endSearch()
 }
 function borrowAt(start){
   if(p.mode==='bike')return true
   const direct=closest(p,4,true)
   const loan=direct||closest(start,6.3,true)
   if(!loan||dist(loan,p)>8.7){find();return false}
   return mount(loan,true)
 }
 function mount(state,force=false){
   if(p.mode!=='foot'||!p.grounded||(!force&&disarmed>g.time))return false
   if(tow&&state===g.loan&&tow.until>g.time)return false
   if(!state||state.hidden||dist(state,p)>(force?8.8:4.14))return false
   if(!state.owner&&state!==g.loan&&!racks.some(r=>r.state===state&&r.state.rack!==g.loan.rack))return false
   parkedLoan(state)
   if(state.rack)delete parked[state.rack]
   tow=null
   delete g.profile.notes.gooseBike
   reserve(state)
   if(g.nav?.bike)endSearch()
   const {x,y,z,yaw}=g.loan
   // The rider keeps their heading. The step-through swings in under
   // the saddle, including when the offered bike faces the other way.
   flight={at:g.time,dir:-1,now:{x,y,z,yaw},dyaw:wrap(yaw-p.yaw)}
   coasting=pendingPark=null;p.dismount=0;p.parkPose=null
   p.mode='bike';p.mount=0;p.pitch=p.roll=p.lean=p.wheel=p.steer=p.pedal=p.air=0
   p.yaw=p.goalYaw??p.yaw;p.goalYaw=p.yaw
   p.speed=max(0,p.vx*sin(p.yaw)-p.vz*cos(p.yaw))
   p.vx=p.speed*sin(p.yaw);p.vz=-p.speed*cos(p.yaw)
   resetMotion(g)
   g.life?.react('borrow',p.x,p.z)
   g.sound('mount');g.fx('spark',x,y+.65,z)
   g.save();return true
 }
 function leave(){
   if(p.mode!=='bike')return
   pendingPark=null
   let pos=tow?.end||safeRing(1.04)
   if(!pos&&w.height(p.x,p.z)<-.45){
    for(let m=.38;m<=9;m+=.34){
     const x=p.x-m*sin(p.yaw),z=p.z+m*cos(p.yaw),y=w.height(x,z)
     if(y>-.28&&w.clear(x,z,.3,y)){pos={x,y,z};break}
    }
   }
   pos??={x:p.x,y:deck(p.x,p.z,p.y),z:p.z}
   reserve({...g.loan,...roll(pos.x,pos.z,p.yaw,g.loan.seed),...pos})
   p.mode='foot';p.lean=p.steer=p.pitch=0;p.mount=1
   const cap=min(1,4/(p.speed||1))
   p.vx*=cap;p.vz*=cap;p.speed*=cap
   g.sound(tow?'release':'dismount');flight=null;disarmed=tow?.until??g.time+.42
   resetMotion(g)
   g.save()
 }
 function confiscate(f,n){
   if(p.mode!=='bike')return false
   tow=gooseTow(g,f,n)
   g.profile.notes.gooseBike=true
   // Save the destination now. Closing mid-tug restores the same
   // loan, with its owner, custom paint and rack assignment intact.
   leave()
   return true
 }
 // Only a deliberate Hop off gets the long parking flourish. Gameplay
 // always regains the player's feet immediately, including scripted exits.
 function park(quick=false){
   const animate=p.mode==='bike'&&p.grounded&&p.mount>.75
   const prev=animate?{quick,x:p.x,y:p.y,z:p.z,yaw:p.yaw,steer:p.steer||0,lean:p.lean||0,pitch:p.pitch||0,
       pedal:p.pedal||0,wheel:p.wheel||0,speed:p.speed||0,time:g.time}:null
   leave()
   if(!prev)return
   const dx=g.loan.x-prev.x,dz=g.loan.z-prev.z
   if(hypot(dx,dz)>1.61)return
   prev.side=dx*cos(prev.yaw)+dz*sin(prev.yaw)<0?-1:1
   g.loan.pedal=prev.pedal;g.loan.wheel=prev.wheel+.376
   prev.end=g.loan
   coasting=prev;p.parkPose=prev;p.dismount=1
 }
 function resume(){
   if(p.mode==='bike')reserve(g.loan)
 }
 function give(n){
   if(g.loan.owner!==n.id||tow&&tow.until>g.time)return false
   if(p.mode==='bike')leave()
   delete g.profile.notes.gooseBike
   Object.assign(g.loan,{owner:null,hidden:true,rack:null})
   g.bike.root.visible=false
   g.sound('return')
   return true
 }
 let doors=null,inCrease=true,hop=null,strain=0
 function crease(){
   if(!doors){
     doors=[]
     for(const b of w.buildings||[])for(const side of b.doors||[]){
       const ux=side==='left'?-1:side==='right'?1:0,uz=side==='front'?1:side==='back'?-1:0
       const end=ux?b.w*.5:b.d*.5
       const [x,z]=w.offset(b,ux*end,uz*end),[a,c]=w.offset(b,ux*(end+1),uz*(end+1))
       const [ix,iz]=w.offset(b,ux*(end-.8),uz*(end-.8))
       if(!w.indoor(ix,iz))continue
       doors.push({x,z,ox:a-x,oz:c-z})
     }
   }
   for(const d of doors){
     const dx=p.x-d.x,dz=p.z-d.z
     if(dx*dx+dz*dz>16)continue
     const v=dx*d.ox+dz*d.oz,u=abs(-dx*d.oz+dz*d.ox)
     if(v>-.6&&hypot(max(0,u-1.25),max(0,v))<2.5)return d
   }
   return null
 }
 function nearest(){
   if(g.time<disarmed)return null
   return closest(p,3.67,true)
 }
 function offer(){
   if(p.mode==='bike'){
    // A real interaction always wins over this shortcut. If a controller
    // sends both bindings on one frame, handle the request only once.
    g.offer({id:'park',priority:-5,label:pendingPark?'Ride':'Dismount',icon:pendingPark?'bike':'foot',
      run(){if(!g.input.call)requestPark()}})
   }else if(p.mode==='foot'&&p.grounded){
    const bike=nearest()
    const reclaim=bike===g.loan&&g.profile.notes.gooseBike
    if(bike)g.offer({id:'ride',x:bike.x,z:bike.z,y:bike.y+1.12,r:3.72,icon:'bike',label:reclaim?'Reclaim':'Borrow',run:()=>mount(bike),priority:reclaim?24:16})
   }
 }
 function update(dt){
   if(echo>0&&echo<g.time){echo=-1;g.sound('ring',p.x,p.z,.63)}
   const c=g.camera.position
   p.mount=clamp(p.mount+dt*1.98);p.ring=max(0,p.ring-2.86*dt)
   if(!g.activity?.exclusive&&!g.menu&&g.input.bell&&p.mode==='bike')ring()
   const usingOffer=g.input.action&&g.lastOffer?.id!=='park'||g.input.second&&g.lastOffer?.secondary
   if(pendingPark&&(p.mode!=='bike'||g.activity!==pendingPark.activity||g.activity?.exclusive||usingOffer||g.input.cancel))pendingPark=null
   // Bikes stay outside. Every enterable doorway has a crease in front of
   // it, like the one round a hockey goal. Rolling into it hops you off
   // once; you can still get back on inside it and ride away.
   if(p.mode==='bike'){
     const c=crease()
     if(c&&!inCrease&&p.grounded&&p.mount>.75&&!pendingPark&&!hop&&!g.activity&&!g.menu&&!g.nav?.racing)park()
     inCrease=!!c
   }else inCrease=true
   // Too fast into too tight a turn: a spill.
   if(p.mode==='bike'&&p.grounded&&!g.activity&&!g.life?.autopilot&&!g.nav?.racing){
     const side=abs((p.turn||0)*(p.speed||0))
     strain=side>21&&p.speed>11?strain+dt:max(0,strain-dt*2)
     if(strain>.25){strain=0;g.life?.bail?.()}
   }else strain=0
   // Tap to hop off. Hold to swing both legs to one side and coast on the
   // pedal, steering a little; let go to step off.
   if(hop){
     if(p.mode!=='bike'){hop=null;p.glideOff=0}
     else if(!g.input.callHeld){
       const quick=!p.glideOff
       hop=null;p.glideOff=0
       park(quick)
     }else if(g.time-hop.at>.24&&p.grounded){
       p.glideOff=1
       const k=Math.exp(-.42*dt);p.vx*=k;p.vz*=k;p.speed*=k
       if(p.speed<.45){hop=null;p.glideOff=0;park()}
     }
   }
   if(!g.activity?.exclusive&&!g.menu){
     if(g.input.call&&!usingOffer&&!g.input.cancel)call()
     if(pendingPark&&p.grounded)park()
   }
   const riding=p.mode==='bike'
   let b=riding?p:g.loan
   if(tow){
     if(riding||g.time>=tow.until){
       if(!riding)b.wheel=tow.end.wheel
       tow=null
     }
     else b=tow.pose()
   }
   if(coasting){
     const a=coasting,u=clamp((g.time-a.time)/(a.quick?.26:.476))
     if(u===1||riding||g.loan!==a.end||p.mode!=='foot'||g.activity||hypot(p.x-a.x,p.z-a.z)>2.7){
       coasting=null;p.parkPose=null;p.dismount=0
     }else{
       p.dismount=1-u
       const f=smooth(.077,1,u),wave=sin(PI*f),side=a.side
       const yaw=mix(a.yaw,b.yaw,f)
       const arc=.079*wave
       b={...b,x:mix(a.x,b.x,f)+arc*sin(yaw),z:mix(a.z,b.z,f)-arc*cos(yaw),
         y:mix(a.y,b.y,f)+.044*wave,yaw:yaw+.071*side*wave,
         lean:mix(a.lean,b.lean,f)-.125*side*wave,pitch:a.pitch*(1-f),
         steer:a.steer*(1-f)+.362*side*wave,pedal:a.pedal,
         wheel:a.wheel+wrap((b.wheel||0)-a.wheel)*f}
     }
   }
   if(flight){
    const age=g.time-flight.at
    if(flight.dir===-1&&riding){
     const f=smooth(0,.275,age)
     b={...p,mount:mix(1,p.mount,f),x:mix(flight.now.x,p.x,f),y:mix(flight.now.y,p.y,f)+.141*sin(f*PI),
        z:mix(flight.now.z,p.z,f),yaw:p.yaw+flight.dyaw*(1-f),lean:p.lean-.133*sin(PI*f)}
     if(f>=1)flight=null
    }else flight=null
   }
   if(!flight||riding)g.bike.root.scale.setScalar(1)
   const q=hypot(c.x-b.x,c.z-b.z)
   g.bike.root.visible=riding?!g.view.close:!b.hidden&&q<109
   if(g.bike.root.visible)g.bike.update({...b,distance:q,upgrades:g.profile.gear},dt,g.time)
   drawStands(c)
   for(const r of racks){
     const b=r.state,dx=c.x-b.x,dz=c.z-b.z,d2=dx*dx+dz*dz
     if(d2>10609){
       if(r.root)r.root.visible=false
       const old=parked[b.rack]
       if(old&&g.day>old.day&&dist(r.home,c)>115){delete parked[b.rack];Object.assign(b,r.home)}
       continue
     }
     const d=r.state.distance=Math.sqrt(d2)
     if(r.state.rack===g.loan.rack||d>(r.s.kind==='entry'||r.s.kind==='path'?58:96)){if(r.root)r.root.visible=false;continue}
     if(!r.rig){r.rig=cycle(r.seed);r.root=r.rig.root;g.scene.add(r.root)}
     r.root.visible=true;r.rig.update(r.state,dt,g.time)
   }
   shadow(p,riding?null:b,racks)
 }
 Object.assign(g,{dismount:leave,returnBike:give})
 function style(seed){
   g.profile.gear.style=seed
   if(!g.loan.owner&&!g.loan.hidden&&g.loan.rack!=='gardenRack')reserve({...g.loan,seed})
   g.save?.()
 }
 if(g.loan.seed&&!g.loan.hidden){g.bike.root.visible=false;g.bike=get(g.loan.seed)}
 return {mount,leave,call,ring,nearest,endSearch,resume,offer,update,racks,style,closest,borrowAt,find,confiscate,
   get parking(){return !!pendingPark}}
}
