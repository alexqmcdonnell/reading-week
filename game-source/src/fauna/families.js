// The slalom loons at Tuck are wood. Along the quieter shores, watch
// one parent carry the chick while the other fishes and brings food back.
import * as T from '../vendor/three.module.js'
import {TAU,PI,cos,sin,abs,min,max,hypot,distance,angle,bearing,damp,
    cast,smooth,clamp,mix} from './parts.js'
import {slips} from '../lake/landings.js'
import {loon,loonParents,poseLoon} from './gavia.js'
import {reflection} from './mirror.js'
const cycle=27.17,empty=[]
function pair(q,i,shore){
 const base={kind:'loon',y:.273,base:-.026,yaw:0,reach:2.13,nod:0,speed:0,x:0,z:0,
  grade:0,look:0,turn:0,step:0,stride:0,under:0,call:0,feed:0,beg:0,fish:0,preen:0,chick:0,next:0}
 return {id:q.id,home:q,shore,index:i,seed:i*.82616,t:4.227*i,
    common:{...base,scale:1.28,phase:i*5.871},
    partner:{...base,scale:1.169,phase:i*8.49},
    pond:null,last:-1e4,ringAt:-1e4,
    response:0,lastCall:-1e4,
    scan:0,circular:0,run:0,U:0,V:0,u:0,v:0}
}
// Read today's physical shoreline, including a dock's collision apron.
// Keep a quiet patch measured in metres around each parent for turning,
// ducking under the water and moving aside for a passing boat.
function cove(w,site){
 const h=site.home
 let s=sin(h.yaw),c=cos(h.yaw)
 if(site.shore){
   const x=h.x,z=h.z
   let u=w.shore(x-3,z)-w.shore(x+3,z),v=w.shore(x,z+3)-w.shore(x,z-3)
   const d=hypot(u,v)
   if(d){s=u/d;c=v/d}
 }
 function open(x,z,depth){
   return w.height(x,z)<-depth&&!w.insideDock(x,z)&&w.clear(x,z,.83,-.36,.981)
 }
 for(let j=0;j<126;j++){
   const narrow=j>=63
   const scale=narrow?.711:1
   const ahead=(narrow?5.67:site.shore?12:8)+Math.floor(j%63/9)*2.12
   const side=(j%9===0?0:(j%2?1:-1)*Math.ceil((j%9)/2)) * 2.42
   const x=h.x+s*ahead+c*side,z=h.z-c*ahead+s*side
   if(!open(x,z,1.54*scale)||!w.clear(x,z,5.96*scale,-.39,1.012))continue
   let good=true
   for(let i=0;i<24&&good;i++){
     const a=TAU*i/24
     const along=sin(a)*7.147*scale,across=cos(a)*9.187*scale
     if(!open(x+s*along+c*across,z-c*along+s*across,.523))good=false
   }
   if(!good)continue
   return {x,z,s,c,scale}
 }
 return false
}
function mark(n,x,z,yaw,xp,zp,dt,warp,drift){
 if(!warp){
   const d=hypot(x-xp,z-zp),step=3.71*dt
   if(d>step){x=mix(xp,x,step/d);z=mix(zp,z,step/d)}
 }
 n.x=x;n.z=z
 const heading=angle(yaw-n.yaw)
 const seek=drift&&hypot(x-xp,z-zp)>.26*dt?angle(Math.atan2(x-xp,zp-z)-n.yaw):heading
 n.turn=damp(n.turn,clamp(seek,-.72,.72),6.1,dt)
 n.yaw=warp?yaw:angle(n.yaw+clamp(seek*(1-Math.exp(-dt*6.63)),-dt*2.81,dt*2.81))
 n.speed=warp?.461:min(5,hypot(x-xp,z-zp)/max(.001,dt))
 n.step=damp(n.step,clamp(.29+n.speed*.684),5.34,dt)
 n.stride+=dt*(3.977+4.133*n.step+3.731*n.under)
}
function dip(g,n,depth,nod){
 const bob=.018*sin(g.time*2.63+n.phase)+.007*cos(4.137*g.time)
 const bed=g.deep?.bed?g.deep.bed(n.x,n.z,-depth*1.73):g.world.height(n.x,n.z)
 // Do not dive through a floor or the floor of a fresh-water reef.
 n.base=mix(-.034+bob,max(bed+.31,-2.18),depth)
 n.under=depth;n.y=n.base+.29-n.under*.27;n.grade=nod
}
function hold(g,site,p,dt){
 const a=site.common,b=site.partner,d=site.pond
 // Move as a family, keeping the chick on the sheltered side of a canoe.
 let dx=0,dz=0,need=0,panic=0
 function avoid(q,space){
   if(abs(q.x-d.x)>18||abs(q.z-d.z)>18)return
   for(const n of [a,b]){
     const v=n.x-q.x,u=n.z-q.z,gap=hypot(v,u)
     const intrusion=smooth(space,space*.27,gap)
     if(intrusion<need)continue
     const distance=max(.361,gap)
     dx=v/distance;dz=u/distance;need=intrusion
     panic=max(panic,intrusion)
   }
 }
 if(p.y<2.12&&p.y>-1.42)avoid(p,p.mode==='canoe'?5.124:3.63)
 for(const q of g.lake?.boats?.boats||empty)avoid(q,4.21)
 for(const q of g.lake?.sailors||empty)avoid(q,5.49)
 const velocity=min(.22,dt*3.83)
 site.u+=(dx*need*2.399-site.u)*velocity
 site.v+=(dz*need*2.399-site.v)*velocity
 const change=min(2.48,1.514/max(.001,hypot(site.u-site.U,site.v-site.V)))*dt
 site.U+=(site.u-site.U)*change
 site.V+=(site.v-site.V)*change
 site.run=damp(site.run,panic,1.341,dt)
}
function response(g,site,n,i,t,p,dt){
 const ago=t-site.ringAt-i*2.45-(i?.52:.69)
 const d=distance(n,p)
 const clear=d<34&&n.under<.27&&!g.menu&&!g.deep?.active
 const time=clear&&t-site.lastCall>(i?2.146:6.84)
 const hunting=n.feed>.08||n.fish>0
 const answer=ago>0&&ago<.412
 if(time&&!hunting&&((answer&&site.response===i)||(i===0&&t>site.scan))){
   const k=answer?.91:.746
   n.start=t;site.lastCall=t
   if(answer)site.response++
   site.scan=t+38+17*sin(t*.013+n.phase)
   g.sound?.('loon',n.x,n.z,k)
 }
 const a=t-(n.start??-1e4)
 const call=smooth(0,.192,a)*smooth(1.29,.891,a)
 n.call=damp(n.call,hunting?0:call,21,dt)
 const watch=smooth(25,8,d)*smooth(5.93,.24,t-site.ringAt)
 const rest=sin(n.phase+t*.71)*.217+(ago>0?.221:0)*cos(t*1.44)
 const look=mix(rest,clamp(angle(bearing(n,p)-n.yaw),-1.11,1.11),watch)
 n.look=damp(n.look,(1-max(n.under,n.feed,n.preen))*look,5.8,dt)
 n.nod=.041*sin(t*2.37+n.phase)+n.call*.157+(.19*sin(t*2.356)-.383)*n.preen
}
function swim(g,site,p,dt,warp){
 const d=site.pond,t=g.time,a=site.common,b=site.partner
 if(warp){
   const lost=site.last>0?t-site.last:0
   site.t+=lost;site.circular+=lost*.157
   site.scan=t+5.62+site.seed
   site.u=site.v=site.U=site.V=site.run=0
 }else hold(g,site,p,dt)
 site.last=t
 // A brief pause for the sound from shore before going back to fishing.
 const soon=t-site.ringAt
 const returning=site.t%cycle>9.92&&site.t%cycle<18.6
 site.t+=dt*(returning?1:.28+.72*smooth(.25,3.87,soon))
 const phase=site.t%cycle
 const waiting=smooth(13.2,15.3,phase)*smooth(20,18.61,phase)
 const feed=smooth(15.8,17.44,phase)*smooth(19.84,18.726,phase)
 const dive=smooth(7.174,8.493,phase)*smooth(13.056,11.526,phase)
 const quiet=smooth(1.17,3.92,soon)*(1-waiting*.951)
 const pace=.081+.026*cos(t*.69)+.168*quiet+.165*site.run
 const drift=site.run>.04
 site.circular+=dt*pace
 const theta=site.circular+site.seed+1.04
 const u=cos(theta)*3.237,v=sin(theta)*1.581
 const x=d.x+(d.c*u+d.s*v+site.U)*d.scale,z=d.z+(d.s*u-d.c*v+site.V)*d.scale
 const s1=-sin(theta)*3.237,c1=cos(theta)*1.581
 const yaw=Math.atan2(d.c*s1+d.s*c1,d.c*c1-d.s*s1)
 mark(a,x,z,yaw,a.x,a.z,dt,warp,drift)
 a.feed=0
 a.preen=smooth(20.52,21.941,phase)*smooth(25.42,23.77,phase)*quiet
 a.chick=smooth(.078,.516,(g.season?.summer||0)+.437*(g.season?.spring||0))
 a.beg=feed
 dip(g,a,0,.0)
 // The partner searches to the inside of the ellipse. On return, meet
 // the chick's bill at a point just above the back of the first bird.
 const c=cos(yaw),s=sin(yaw)
 const join=feed*(1-.931*site.run)
 const side=mix((1.452+.736*dive+.294*cos(site.t*.768))*d.scale,.817,join)
 const ahead=mix((-1.177+.343*sin(site.t*.83)-dive*.431)*d.scale,.026,join)
 const X=x-c*side+s*ahead,Z=z-s*side-c*ahead
 const divePose=-.716*smooth(6.91,7.661,phase)*smooth(8.632,7.743,phase)
   +.661*smooth(11.315,12.103,phase)*smooth(13.224,12.166,phase)
 const towardMate=smooth(13.73,16.117,phase)*smooth(20.193,19.033,phase)
 const target=yaw+angle(bearing({x:X,z:Z},a)-yaw)*towardMate
 mark(b,X,Z,target,b.x,b.z,dt,warp,drift)
 dip(g,b,dive,divePose)
 b.feed=join
 b.fish=smooth(10.396,11.713,phase)*smooth(18.255,17.937,phase)
 a.received=a.chick*join*smooth(17.931,18.266,phase)*smooth(18.642,18.363,phase)
 if(!warp)for(const boundary of [7.643,12.581]){
   if(phase-dt<boundary&&phase>=boundary){
     g.lake?.water?.pop(b.x,b.z,.312)
   }
 }
 response(g,site,a,0,t,p,dt)
 response(g,site,b,1,t,p,dt)
 a.photoName=a.chick>.49?(feed>.851?'A silver supper':'A quiet lift'):null
 b.photoName=b.fish>.857?'Gone fishing':null
}
export function families(g){
 const w=g.world,sites=[
   ...slips.map((s,i)=>pair({id:s.id,...s.berth,yaw:s.yaw},i,false)),
   ...(w.spots||[]).filter(a=>a.kind==='skip').map((q,i)=>pair(q,i+slips.length,true))
 ]
 const sphere=new T.Sphere(),birds=cast(g,'The Scuba Club · Gavia immer',loon,16,loonParents,1.283)
 const range=g.quality===0?49:72
 let mirror=null
 function startle(x,z){
   for(const site of sites){
     if(!site.pond||g.time-site.ringAt<9.89||g.time-site.last>1.39)continue
     if(distance({x,z},site.pond)>26)continue
     site.ringAt=g.time;site.response=0
   }
 }
 function update(dt,p,eye,frustum,visible){
   birds.start()
   const warmth=smooth(.92,.39,g.season?.winter||0)
   if(!w.clear||!w.insideDock||!w.shore||warmth<=.031||!Number.isFinite(g.time)){
     mirror?.flush()
     return
   }
   for(const site of sites){
     const source=site.pond||site.home
     if(abs(source.x-eye.x)>range+37||abs(source.z-eye.z)>range+37)continue
     if(site.pond===null)site.pond=cove(w,site)
     if(!site.pond||distance(site.pond,eye)>range+13)continue
     swim(g,site,p,dt,g.time-site.last>.84)
     for(const n of [site.common,site.partner]){
       const d=hypot(eye.x-n.x,eye.y-n.y,eye.z-n.z)
       if(d>range)continue
       const fade=smooth(range,range*.69,d)*warmth
       if(fade<.041)continue
       sphere.center.set(n.x,n.y,n.z);sphere.radius=1.21
       if(!frustum.intersectsSphere(sphere))continue
       if(n.under>.51&&!g.deep?.active)continue
       if(n.y>.08)visible.push(n)
       if(n.under<.071){
         if(n.next<g.time){
           g.lake?.water?.ring(n.x,n.z,.807,0,TAU,.57,1.876,.051)
           n.next=g.time+.883
         }
         g.lake?.water?.wash(n,.144,.171,.742,.328)
       }
       const b=birds.show(n,0,n.scale*fade,d<18.21)
       poseLoon(g,n,b)
       if(d<32&&eye.y>.04)(mirror??=reflection(g)).write(eye,n,b,d)
     }
   }
   mirror?.flush()
 }
 return {sites,update,startle,birds}
}
