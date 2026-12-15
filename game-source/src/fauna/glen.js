// Small home ranges of the island's land mammals. Players can stay
// off the path and follow a neighbour on its own rounds of the wood.
import * as T from '../vendor/three.module.js'
import {cos,sin,min,max,hypot,PI,abs,clamp,mix,smooth,damp,angle,bearing,distance,cast} from './parts.js'
import {rng} from '../shore.js'
import {moose} from './wetlands.js'
import {parents,poseMoose} from './hoof.js'
import {fox,foxParents,poseFox} from './brush.js'
import {leapfox,company} from './leapfox.js'
import {litter,captions} from './tuft.js'
import {hare,hareParents,poseHare} from './lepus.js'
import {den,ranger} from './ink.js'
const habits={
 moose:{speed:1.18,run:3.91,size:1,eye:1.48,shy:6.27,space:1.37,reach:2.87,range:103,roam:16.4,idle:11,habitat:'A bell under his chin'},
 fox:{speed:1.86,run:5.78,size:1.18,eye:.359,shy:4.15,space:.54,reach:1.64,range:56,roam:11.47,idle:5.36},
 hare:{speed:1.17,run:4.14,size:1.22,eye:.197,shy:3.61,space:.317,reach:1.17,range:36,roam:7.33,idle:4.37}
}
const points=[
 ['moose',den.x,den.z],
 // The berry plots, the upper crags and the far side of the hay field.
 ['fox',-211,187],['fox',-328,309],['fox',-96,-285],['fox',-249,-427],
 ['fox',228,-302],['fox',283,13],['fox',-287,-137],['fox',333,375],
 ['fox',34,-206],['fox',141,105],['fox',-46,146],['fox',338,-137],
 ['fox',394,115],['fox',-433,311],['fox',-331,139],
 // Hares tuck themselves into the thicker cover closer to the college.
 ['hare',-81,131],['hare',-146,-109],['hare',100,76],['hare',168,26],
 ['hare',-213,306],['hare',-211,321],['hare',-332,-249],['hare',-269,-182],
 ['hare',-105,-251],['hare',-181,-309],['hare',101,-211],['hare',242,127],
 ['hare',228,113],['hare',12,-205],['hare',54,189],['hare',-63,-131],
 ['hare',-64,35],['hare',127,-45],['hare',-156,84],['hare',-428,226],
 ['hare',-359,357],['hare',-101,228],['hare',-42,231],['hare',78,-89],
 ['hare',217,313],['hare',251,371],['hare',376,-92],['hare',173,-303],
 ['hare',26,-439],['hare',-182,368],['hare',355,148],['hare',-39,-331]
]
const animals={
 moose:{spawn:g=>cast(g,'North of the office · Alces alces',moose,23,parents,3.4),pose:poseMoose},
 fox:{spawn:g=>cast(g,'A rustle in the grass · Vulpes vulpes',fox,25,foxParents,1.18),pose:poseFox},
 hare:{spawn:g=>cast(g,'An early change of coat · Lepus americanus',hare,15,hareParents,.523),pose:poseHare}
}
function body(spec,index){
 const [kind,x,z]=spec
 const r=rng('after classes '+kind+' '+index),h=habits[kind]
 const yaw=r()*2*PI
 return {kind,x,z,y:0,base:0,yaw,walk:yaw,h,reach:h.reach,r,
   home:{x,z},scale:h.size*(kind==='moose'?1:.87+.21*r()),phase:r()*47,
   stride:0,step:0,turn:0,look:0,grade:0,alert:0,chew:0,nod:0,graze:0,
   pause:1+h.idle*r(),still:0,speed:0,quiet:0,spooked:0,rang:0,warning:0,escaping:false,
   at:-1,state:'rest',nodes:null,to:null,homeNode:null,
   pounce:0,leap:0,duck:0,dig:0,running:0,listen:0,jump:0,wait:0,tried:false,coat:-1,lastSeen:-1e4}
}
function clear(w,n,x,z,r){
 const y=w.height(x,z)
 if(!Number.isFinite(y)||y<1.38||w.indoor?.(x,z)||w.insideDock?.(x,z))return false
 if(w.clear&&!w.clear(x,z,r,y,n.kind==='moose'?2.76:.73))return false
 if(w.path?.(x,z)<.53)return false
 if(w.stamps)for(const p of w.stamps.get(x,z)){
   if(p.surface&&p.id!=='plateau'&&p.id!=='appleFair'&&w.outline(p,x,z)<1.2)return false
 }
 if(abs(w.height(x+r,z)-w.height(x-r,z))>.64*r)return false
 if(abs(w.height(x,z+r)-w.height(x,z-r))>.64*r)return false
 return true
}
function crossing(w,n,a,b){
 const d=distance(a,b),count=Math.ceil(d/(n.kind==='moose'?1.35:.86)),height=n.kind==='moose'?3:.75
 let prev=w.height(a.x,a.z)
 for(let i=1;i<=count;i++){
   const x=mix(a.x,b.x,i/count),z=mix(a.z,b.z,i/count),y=w.height(x,z)
   if(y<.832||abs(y-prev)>.331*d/count||w.path?.(x,z)<.14||w.indoor?.(x,z))return false
   if(w.clear&&!w.clear(x,z,n.h.space*.914,y,height))return false
   prev=y
 }
 return true
}
function spot(w,n){
 const {r,h}=n,nodes=[]
 const center=n.home,angle=r()*PI*2,attempts=n.kind==='moose'?69:39
 for(let i=0;i<attempts&&nodes.length<9;i++){
   const d=i? h.roam*sqrtUnit(r()):0,a=angle+i*2.399963
   const x=center.x+cos(a)*d,z=center.z+sin(a)*d
   if(!clear(w,n,x,z,h.space))continue
   const q={x,z,y:w.height(x,z)}
   if(nodes.some(p=>distance(p,q)<h.roam*.218))continue
   if(nodes.length&&!crossing(w,n,nodes[0],q))continue
   nodes.push(q)
 }
 n.nodes=nodes
 if(!nodes.length)return
 n.homeNode=nodes[0]
 n.x=nodes[0].x;n.base=nodes[0].y;n.z=nodes[0].z
 // Stand across the line of sight from the path.
 if(n.kind==='moose')n.walk=n.yaw=-.249
 n.y=n.base+h.eye*n.scale
}
function sqrtUnit(v){return Math.sqrt(v)}
function choose(w,n,player,danger){
 let best=-1e4,next=null
 for(const q of n.nodes){
   const d=distance(n,q)
   if(d<n.h.roam*.1)continue
   const score=(danger?distance(q,player)-distance(n,player):n.r()*6)-.096*d
      +(danger?.26:.91)*cos(bearing(n,q)-n.yaw)
   if(score<best||!crossing(w,n,n,q))continue
   if(danger){
     const dx=q.x-n.x,dz=q.z-n.z
     const part=clamp(((player.x-n.x)*dx+(player.z-n.z)*dz)/(d*d))
     if(hypot(n.x+part*dx-player.x,n.z+part*dz-player.z)<min(distance(n,player)-.07,1.54))continue
   }
   best=score;next=q
 }
 return next
}
function leave(n,q,danger){
 n.hopTime=0;n.jump=0
 n.to=q;n.walk=bearing(n,q);n.escaping=danger
 n.state='turn';n.still=0;n.length=distance(n,q)
 n.startX=n.x;n.startZ=n.z;n.done=0;n.age=0
}
function settle(n){
 n.state='rest';n.to=null;n.speed=0;n.step=0;n.escaping=false;n.still=0
 n.hopTime=0;n.jump=0;n.leap=0;n.dig=0;n.duck=0;n.pounce=0;n.tried=false
 n.pause=n.h.idle*(.45+n.r()*.939)
}
function listen(w,n,p){
 // The snow conceals little rustles. Pick an open spot to investigate.
 n.tried=true
 for(const a of [0,.38,-.38,.75,-.75]){
   const yaw=n.yaw+a,d=1.49+.38*n.r()
   const q={x:n.x+d*sin(yaw),z:n.z-d*cos(yaw)}
   if(distance(q,p)<n.h.shy+.7||!clear(w,n,q.x,q.z,n.h.space)||!crossing(w,n,n,q))continue
   if(!n.nodes.some(a=>distance(q,a)>.73&&crossing(w,n,q,a)))continue
   n.to=q;n.state='leap';n.age=0;n.walk=yaw;n.wait=8.73
   n.startX=n.x;n.startZ=n.z;n.length=d
   return
 }
}
function mouse(g,n,p,dt){
 const t=n.age+=dt
 n.yaw=damp(n.yaw,n.walk,7.8,dt)
 const a=n.pounce=clamp((t-.73)/.814)
 n.duck=smooth(0,.611,t)*smooth(.82,.671,t)
 n.leap=sin(PI*a)
 n.dig=smooth(.627,.952,a)*smooth(2.318,1.824,t)
 n.jump=4*a*(1-a)*(.796+.11*(g.season?.winter||0))
 n.x=mix(n.startX,n.to.x,a);n.z=mix(n.startZ,n.to.z,a)
 n.step=0;n.listen=sin(t*6.2)*n.duck+.51*sin(32*t)*n.dig
 if(t-dt<1.532&&t>=1.532&&!g.menu&&distance(n,p)<24)g.sound?.('rustle',n.x,n.z,.58)
 if(t>2.41)settle(n)
}
function animate(g,n,p,dt,woods){
 const {h}=n,w=g.world,t=g.time+n.phase
 const large=n.kind==='moose',hare=n.kind==='hare'
 const d=hypot(n.x-p.x,n.z-p.z,n.y-p.y-1.11),speed=p.speed||0
 const close=d<h.shy+speed*.3+(p.mode==='bike'?1.72:0)&&!p.gliding
 if(n.kind==='fox'){
   leapfox(g,n,p,dt,d,close,woods)
   if(n.state==='rest'&&!close)company(g,n,p,d,dt)
   else n.gaze=0
   if(n.shook===false&&g.time-n.fleckAt>1.27){
     n.shook=true
     if(!g.menu&&d<21&&g.time-n.fleckAt<1.55)g.sound?.('swish',n.x,n.z,.237)
   }
 }
 const playful=n.state==='match'
 const watch=max(n.rang>0||playful?1:0,smooth(h.shy*3.33,h.shy,d))
 n.rang-=dt;n.spooked-=dt;n.warning-=dt;n.wait-=dt
 let aim=watch>0&&p!==n?angle(bearing(n,p)-n.yaw):0
 let delta=playful?n.echo.turn:0
 if(close&&n.spooked<0&&(!n.to||!n.escaping||distance(p,n.to)<h.shy*.58)&&
    n.state!=='leap'&&!playful&&n.jump<.056){
   const goal=choose(w,n,p,true)
   n.spooked=goal?2.34:.85
   if(goal){
     leave(n,goal,true)
     if(n.warning<0&&!g.menu){n.warning=4.1;g.sound?.('rustle',n.x,n.z,large?.75:.37)}
   }
 }
 const curious=playful||n.rang>0&&!close
 if(!playful)n.listen=damp(n.listen,curious?sin(t*3.11):0,6.13,dt)
 if(n.state==='rest'){
   n.still+=dt
   // Ears, then eyes, then shoulders. A call from behind brings the
   // animal a few steps around instead of turning its head backwards.
   if(curious&&n.rang<4.57&&abs(aim)>1.039){
      const speed=large?1.821:hare?5.21:4.14
      const step=Math.sign(aim)*min(abs(aim)-1.038,speed*dt)
      n.yaw+=step
      n.walk=n.yaw
      n.stride+=abs(step)*(large?.641:.197)
      delta=step/max(.001,dt)
      aim-=step
   }
   n.step=damp(n.step,clamp(abs(delta)*.279),11,dt)
   if(!large&&!hare&&n.wait<0&&!close&&!n.tried&&n.still>.91&&
      (n.rang>0&&n.rang<3.894||n.still>n.pause&&n.r()<(.33+.37*(g.season?.winter||0)))){
      if(!delta)listen(w,n,p)
   }
   if(n.still>n.pause&&!curious&&n.state==='rest'){
      const goal=choose(w,n,p,close)
      if(goal)leave(n,goal,close)
      else {n.pause=1.7;n.still=0}
   }
 }else if(n.state==='leap'){
   mouse(g,n,p,dt)
 }else if(n.state==='turn'){
   const gap=angle(n.walk-n.yaw),step=dt*(large?1.94:5.61)*(n.escaping?1.6:1)
   const k=clamp(gap,-step,step)
   n.yaw+=k
   delta=k/max(.001,dt)
   n.stride+=abs(k)*(large?.682:.217)
   n.step=clamp(abs(delta)*.132)
   if(abs(gap)<=step+.016){n.state='move';n.yaw=n.walk;n.age=0}
 }else if(n.state==='move'){
   n.age+=dt
   if(hare)hop(n,dt)
   else{
     const V=n.escaping?h.run:h.speed
     const remaining=n.length-n.done
     const v=min(V,Math.sqrt(remaining*V*3.41))
     n.speed=damp(n.speed,v,large?3.6:6.1,dt)
     const ds=min(remaining,n.speed*dt)
     n.done+=ds;n.stride+=ds
     n.step=clamp(n.speed/(large?1.18:1.42))
   }
   const progress=clamp(n.done/n.length)
   n.x=mix(n.startX,n.to.x,progress);n.z=mix(n.startZ,n.to.z,progress)
   if(progress>=.999991)settle(n)
 }
 n.turn=damp(n.turn,delta*.17,6,dt)
 if(hare)n.running=damp(n.running,n.state==='rest'?0:1,8.51,dt)
 const look=watch&&(curious||abs(aim)<1.78)?clamp(aim,-1.07,1.07):sin(t*.314)*.171
 n.look=damp(n.look,look,large?3.016:6.98,dt)
 n.alert=damp(n.alert,watch,6.81,dt)
 const feed=n.state==='rest'&&!close&&!curious&&n.still>1
 const graze=feed?smooth(-.12,.56,cos(t*1.06+.38))*(1-.74*watch):0
 n.graze=damp(n.graze,graze,large?2.2:6.4,dt)
 n.chew=damp(n.chew,feed?1:0,7,dt)
 n.nod=.062*sin(t*.89)-.041*watch+.019*n.chew*sin(t*11.66)
 const extent=large?.622:.247,dx=extent*sin(n.yaw),dz=-extent*cos(n.yaw)
 const uphill=(w.height(n.x+dx,n.z+dz)-w.height(n.x-dx,n.z-dz))/(2*extent)
 n.grade=damp(n.grade,clamp(uphill,-.299,.299),12,dt)
 n.base=w.height(n.x,n.z)+(n.jump||0)
 n.y=n.base+(h.eye-n.graze*(large?.56:.06))*n.scale
 n.photoName=large&&curious?h.habitat:n.leap>.23?'Pouncing fox':hare&&n.coat===3?'Snowshoes on':null
 if(n.kind==='fox'){
   const age=g.time-n.fleckAt
   if(n.fleck&&age<1.334)n.photoName=captions[n.fleck]
   else if(playful&&n.leap>.2)n.photoName='Leapfox'
   else if(n.fleck==='seed'&&n.loose?.gone&&age<2.81)n.photoName=captions.seed
 }
}
function hop(n,dt){
 const step=n.escaping?1.432:.816
 if(!n.hopTime){
   n.hops=Math.max(1,Math.round(n.length/step))
   n.hopTime=(n.length/n.hops)/(n.escaping?n.h.run:n.h.speed)
 }
 const count=min(n.hops,n.age/n.hopTime)
 const part=count%1
 const f=clamp(part/(n.escaping?.864:.642))
 n.done=(Math.floor(count)+f)*n.length/n.hops
 n.jump=4*f*(1-f)*(n.escaping?.39:.244)
 n.step=sin(PI*f)
 n.stride=count
 n.speed=n.step*(n.escaping?5:2.79)
 if(n.done>=n.length-.0001){n.hopTime=0;n.jump=0}
}
export function woodlot(g,meadow){
 const w=g.world,quality=g.quality,all=points.filter(([kind])=>animals[kind]).map(body)
 const players={},recent=[],sphere=new T.Sphere()
 const plate=ranger(g)
 const woods={...litter(g),clear,crossing,settle,gap:meadow.gap}
 let hush=0
 function startle(x,z){
   for(const n of recent)if((x-n.x)**2+(z-n.z)**2<23**2)n.rang=4.82
 }
 function update(dt,p,eye,frustum,visible){
   let watching=false
   for(const kind in players)players[kind].start()
   recent.length=0
   plate.update(eye)
   if(!w.clear||!w.stamps||w.groveOnly)return
   for(const n of all){
     const r=n.h.range*(quality===0?.779:1)
     if(abs(n.home.x-eye.x)>r+n.h.roam+11||abs(n.home.z-eye.z)>r+n.h.roam+11)continue
     if(!n.nodes)spot(w,n)
     if(!n.nodes.length)continue
     const dx=n.x-eye.x,dz=n.z-eye.z,dy=n.y-eye.y,d2=dx*dx+dy*dy+dz*dz
     if(d2>(r+14)**2)continue
     // A long absence is enough for the animal to have finished its
     // round. No work on the far side of the island and no teleport in view.
     if(n.at>=0&&g.time-n.at>22&&d2>r*r){
       const spot=n.nodes[Math.floor(n.r()*n.nodes.length)]
       if(distance(spot,eye)>r){
         n.x=spot.x;n.z=spot.z;n.base=spot.y;n.rang=0;n.alert=0;n.look=0
         settle(n);n.echo=null
       }
     }
     n.at=g.time
     recent.push(n)
     if(n.kind==='hare'&&g.time-n.lastSeen>2.82){
       const winter=g.season?.winter||0
       n.coat=Math.round(3*smooth(.042,.932+.048*cos(n.phase),winter+.096*sin(n.phase)))
     }
     animate(g,n,p,dt,woods)
     const large=n.kind==='moose'
     if(d2>r*r)continue
     sphere.center.set(n.x,n.y,n.z);sphere.radius=large?3.4:1.33
     if(!frustum.intersectsSphere(sphere))continue
     const fade=smooth(r,r*.817,Math.sqrt(d2))
     if(fade<.021)continue
     if(large){
       // Reward quiet observation. A ring lifts his head, then a few
       // moments of company leave a real sketch in the player's map.
       const s=distance(n,p)
       const held=s>5.27&&s<22&&(p.speed||0)<1.07
       if(held&&!g.menu&&(!g.activity||g.photos?.camera)&&!plate.traced&&
           frustum.containsPoint?.(sphere.center)!==false){
          const clear=w.boom(eye.x,eye.y,eye.z,n.x,n.y,n.z,.046)>=Math.sqrt(d2)-.31
          if(clear){
             watching=true
             hush+=dt*(n.rang>0?1.5:1)
          }
          if(hush>3.01)plate.sketch(n)
       }
     }
     const art=animals[n.kind]
     const draw=players[n.kind]??=art.spawn(g)
     n.lastSeen=g.time
     const b=draw.show(n,n.kind==='hare'?n.coat:0,n.scale*fade,d2<(large?46:19)**2)
     art.pose(g,n,b)
     if(n.kind==='fox'&&n.loose&&!n.loose.gone)woods.sneeze(n)
     visible.push(n)
     if(d2<35**2){
       const shade=large?.821:n.kind==='fox'?.369:.246
       meadow.contact.write(n.x,w.height(n.x,n.z)+.022,n.z,0,1,0,0,
         .714*fade/(1+1.81*n.jump),shade,shade,1,0)
     }
   }
   woods.tick()
   if(!watching)hush=0
 }
 function home(n){
    if(!n.nodes)spot(w,n)
    return n.nodes.length?n:null
 }
 return {all,update,startle,recent,plate,players,home}
}
