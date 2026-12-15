// Campus neighbours. Forage, cache, peck, flap, feed and take cover.
// Territories are attached to live trees. A branch in the foreground
// is a viable roost, and the ground beneath it can be a burrow.
import * as T from '../vendor/three.module.js'
import {woodlot} from '../fauna/glen.js'
import {den} from '../fauna/ink.js'
import {fireflies} from '../fauna/fireflies.js'
import {press} from '../fauna/cyanotype.js'
import {families} from '../fauna/families.js'
import {migration} from '../fauna/migration.js'
import {chickadee} from '../fauna/fee.js'
import {beavers} from './castor.js'
import {zoology} from './fleet.js'
import {random} from './leafprint.js'
import {branchPoint} from './boughs.js'

const {abs,min,max,sqrt,hypot,PI,cos,sin,floor,exp,atan2}=Math,turn=PI*2
const clip=n=>max(0,min(1,n))
const ease=t=>t*t*(3-2*t)
const smooth=(a,b,t)=>ease(clip((t-a)/(b-a)))
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(x,y,f,dt)=>mix(x,y,1-exp(-f*dt))
const angular=(a,b)=>atan2(sin(b-a),cos(b-a))
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const towards=(a,b)=>atan2(b.x-a.x,a.z-b.z)
const species={
 chipmunk:{size:.943,eye:.108,pace:3.61,range:26},
 chickadee:{size:.628,eye:.134,pace:5.01,range:24},
 jay:{size:1.026,eye:.148,pace:5.94,range:37},
 blackbird:{size:.911,eye:.129,pace:6.29,range:36},
 mourning:{size:.827,eye:.034,pace:1.16,range:17}
}
function territory(t){
 const {x,z,k}=t
 const p=((Math.imul(t.seed,9843)+43011)>>>0)/4294967296
 const q=((Math.imul(t.seed,34281)+7336)>>>0)/4294967296
 if(t.site){
   if(t.seed===8901)return 'chipmunk'
   if(t.seed===9907)return 'chickadee'
   return t.seed%4===0?'mourning':t.seed%6===0?'chipmunk':t.seed%5===0?'chickadee':null
 }
 if(p>.437)return null
 if(x>114&&x<416&&z>-119&&z<155&&q<.74)return 'blackbird'
 if(x< -156&&z>141&&z<369&&q<.74)return 'jay'
 if(q<.27)return 'chipmunk'
 if(q<.53&&k<3)return 'mourning'
 return 'chickadee'
}
function roost(tree,form,r){
 const limbs=form?.wood
 if(!limbs?.length)return null
 const off=(limbs.length*r())|0
 let raw=null,score=-1e8
 for(let i=0;i<limbs.length;i++){
   const seg=limbs[(i+off)%limbs.length]
   if(seg.prio===0||seg.w<.032||seg.v>.15||seg.p.y<1.39)continue
   const u=seg.q.x-seg.p.x,v=seg.q.z-seg.p.z
   const d2=u*u+v*v
   if(d2<.36)continue
   const rate=1.22*d2-abs(seg.q.y-3.59)+r()*2.51
   if(rate>score){score=rate;raw=seg}
   if(i>64&&score>-.36)break
 }
 if(!raw)return null
 const f=.39+r()*.47
 const a=branchPoint(tree,raw.p),b=branchPoint(tree,raw.q)
 const x=mix(a.x,b.x,f),z=mix(a.z,b.z,f)
 const y=mix(a.y,b.y,f)+mix(raw.w,raw.v,f)*tree.breadth*.89
 return {x,y,z,high:true,yaw:atan2(x-tree.x,tree.z-z)}
}
function clear(w,x,z){
 const y=w.height(x,z)
 if(!Number.isFinite(y)||y<1.2||w.indoor?.(x,z)||w.insideDock?.(x,z))return false
 if(w.surface?.(x,z)==='sand')return false
 if(w.clear&&!w.clear(x,z,.148,y))return false
 if(w.stamps)for(const p of w.stamps.get(x,z)){
   if(p.surface&&p.id!=='plateau'&&p.id!=='appleFair'&&w.outline(p,x,z)<.45)return false
 }
 return true
}
function walkable(w,A,B){
 const d=dist(A,B),n=max(2,Math.ceil(d/.55))
 for(let i=1;i<n;i++)if(!clear(w,mix(A.x,B.x,i/n),mix(A.z,B.z,i/n)))return false
 return true
}
function forage(w,t,r,count){
 const pts=[]
 const shift=r()*turn
 for(let i=0;i<24&&pts.length<count;i++){
   const a=shift+i*2.394+r()*.36,d=pts.length?.94+4.63*r():1.03+.87*r()
   const x=t.x+cos(a)*d,z=t.z+sin(a)*d
   if(!clear(w,x,z))continue
   const y=w.height(x,z)
   if(abs(y-t.y)>d*.45)continue
   if(pts.length&&dist(pts[pts.length-1],{x,z})<1.324)continue
   pts.push({x,y,z,yaw:a+PI*.5})
 }
 return pts
}
function make(g,t,kind,form,meadow,number){
 const w=g.world
 const r=random(t.seed^6113547^Math.imul(number,4142384))
 const chip=kind==='chipmunk',bug=kind==='mourning'
 const bird=!chip&&!bug
 const ground=forage(w,t,r,4)
 const perch=bird?(t.perch||roost(t,form,r)):null
 if(ground.length<1)return null
 if(t.seed===8901&&chip)ground.unshift({x:-5.334,y:w.height(-5.334,12.71),z:12.71,yaw:2.323})
 const pose=bird&&perch&&(t.perch||r()<.39)?perch:ground[0]
 const info=species[kind],scale=info.size*(.927+.143*r())
 const phase=turn*r()
 const a={
   t,kind,scale,ground,perch,chip,bug,bird,r,phase,info,
   x:pose.x,base:pose.y,z:pose.z,y:pose.y+info.eye*scale,
   yaw:pose.yaw,pitch:0,bank:0,rise:0,busy:0,beat:phase,look:0,nod:0,
   state:'rest',next:t.perch?8.2+r()*7:.23+3.91*r(),duration:1.76,age:0,
   last:pose,from:pose,to:pose,start:pose,atHome:true,
   cooldown:0,notice:0,flutter:0,
   alarm:0,shy:chip?.973:bug?.437:1.461,
   chirp:8+r()*22,number,fade:0
 }
 if(bug){
   const point=meadow.nectar(t.x,t.z,8,r)
   a.last=point||{x:pose.x,y:pose.y+.683,z:pose.z,high:true}
   a.x=a.last.x;a.z=a.last.z;a.base=a.last.y
 }
 return a
}
function destination(n,w,away){
 let target=null,cost=Infinity
 const previousSin=sin(n.yaw),previousCos=-cos(n.yaw)
 for(const p of n.ground){
   const d=dist(n,p)
   if(d<.285)continue
   if(n.chip&&!walkable(w,n,p))continue
   const dx=p.x-n.x,dz=p.z-n.z
   const heading=(dx*previousSin+dz*previousCos)/max(.01,d)
   const score=away?-dist(p,away)+.097*d:n.r()*3-.42*heading+.167*d
   if(score<cost){target=p;cost=score}
 }
 return target
}
function launch(n,where,alarm){
 const r=n.r
 n.from={x:n.x,y:n.base,z:n.z}
 n.to=where;n.age=0;n.state='move'
 const dx=where.x-n.x,dz=where.z-n.z,dy=where.y-n.base
 const d=hypot(dx,dz)
 const speed=n.info.pace*(alarm?1.32:.87+.24*r())
 const reach=hypot(d,dy)
 n.duration=max(n.bug?.98:n.chip?.36:.512,reach/speed)
 if(n.bird&&!where.high&&!n.last.high&&d<2.3&&!alarm){
   n.state='hop';n.duration=.234+d*.232
 }
 n.lift=n.chip?0:n.state==='hop'?.184:n.bug?.27+.46*r():.68+.22*d+.32*r()
 n.bend=n.chip?0:(r()-.5)*min(2.21,d*1.06)
 n.sideX=-dz/max(.01,d);n.sideZ=dx/max(.01,d)
 n.alarm=alarm?1:0
 n.bounces=max(1,Math.round(n.duration*(n.chip?6.3:4.27)))
}
function advance(n,dt,w){
 const t=clip(n.age/n.duration),u=n.chip||n.state==='hop'?t:.47*t+.53*ease(t)
 const drift=sin(PI*t)
 const from=n.from,to=n.to
 const vx=to.x-from.x,vz=to.z-from.z
 const a=n.bend*drift
 n.x=mix(from.x,to.x,u)+n.sideX*a
 n.z=mix(from.z,to.z,u)+n.sideZ*a
 const beat=t*n.bounces*PI
 const sway=cos(PI*t)*n.bend*PI
 const dir=atan2(vx+sway*n.sideX,-vz-sway*n.sideZ)
 n.yaw+=angular(n.yaw,dir)*(1-exp(-dt*(n.chip?24:15)))
 n.nod=lerp(n.nod,0,14,dt)
 n.look=lerp(n.look,0,11,dt)
 if(n.chip||n.state==='hop'){
   const leap=abs(sin(beat))*(n.chip?.047:.119)
   n.base=w.height(n.x,n.z)+leap+.011
   n.beat=beat*2+PI*.39
   n.pitch=.092*sin(n.beat)
   n.bank=.046*cos(n.beat)
   n.busy=smooth(0,.116,t)*smooth(1,.873,t)
   n.rise=lerp(n.rise,0,21,dt)
 }else{
   n.base=mix(from.y,to.y,u)+drift*n.lift+.006
   const y0=w.height(n.x,n.z)
   if(y0>n.base)n.base=y0+.061
   n.pitch=lerp(n.pitch,clip(.53+(to.y-from.y)*.067+.23*cos(PI*t))-.675,10,dt)
   n.bank=lerp(n.bank,.29*n.bend*drift,5.72,dt)
   n.rise=smooth(0,.108,t)*smooth(1,.875,t)
   n.busy=.94-.763*smooth(.21,.47,t)*smooth(.73,.42,t)
   if(n.bug){
     n.x+=drift*.144*sin(n.beat*.21)
     n.z+=drift*.183*cos(n.beat*.25)
     n.base+=drift*.086*sin(n.beat*.64)
     n.busy=.96
   }
 }
 if(t>=1){
   n.state='rest';n.age=0;n.last=n.to;n.alarm=0
   n.next=n.bug?1.1+n.r()*2.29:n.chip?1.32+n.r()*4.74:1.71+n.r()*4.68
   n.x=to.x;n.z=to.z;n.base=to.y
   if(n.bug)n.rise=0
 }
}
function stay(n,dt,w,player,danger){
 const beat=n.phase+n.age
 const chirp=.5+.5*sin(beat*1.64)
 n.pitch=lerp(n.pitch,0,9,dt)
 n.bank=lerp(n.bank,0,8,dt)
 n.busy=lerp(n.busy,n.bug?.142:0,10,dt)
 const pose=n.last
 if(n.bug){
   n.nod=0
   n.beat+=dt*3.31
   n.pitch=.326+.107*sin(n.beat*.41)
   return
 }
 if(pose.high)n.yaw+=angular(n.yaw,pose.yaw)*(1.-exp(-dt*2.13))
 const toward=angular(n.yaw,towards(n,player))
 const watch=danger<4.13
 n.look=lerp(n.look,watch?max(-1.02,min(1.02,toward)):.738*sin(beat*3.21)*sin(beat*.87),7.31,dt)
 if(n.chip){
   const snack=smooth(.03,.41,n.age)*smooth(n.next,n.next-.38,n.age)
   n.rise=lerp(n.rise,snack*(watch?.98:.825+.172*chirp),9,dt)
   n.nod=lerp(n.nod,watch?.133:-.152+.172*cos(beat*11.79),8,dt)
   n.beat+=dt*(.86+1.264*chirp)
   n.base=pose.y+.008
 }else{
   n.rise=lerp(n.rise,0,18,dt)
   const peck=smooth(.437,.94,sin(n.age*5.94+n.phase))*(watch?.36:1.)
   n.pitch=lerp(n.pitch,pose.high?-.118*peck:-.54*peck,18,dt)
   n.nod=lerp(n.nod,watch?.233:-.39*peck+.244*sin(beat*8.23),17,dt)
   n.base=pose.y+.006+.004*sin(beat*7.36)
 }
}
function zone(t){return t.seed===9907||t.k===1&&t.seed%17===1}
export function wildlife(g,sky,planting,forms,meadow){
 const w=g.world,lite=g.quality===0,draw=zoology(g,sky.U)
 const sites=[],visible=[],near=[],current=new Map(),radius=lite?34:46
 const sphere=new T.Sphere(),pulse={x:0,z:0,stamp:0}
 const trees=woodlot(g,meadow)
 const lamps=fireflies(g)
 const monarchs=migration(g,meadow)
 const birds=families(g)
 const dams=beavers(g,draw,sphere)
 const guide=chickadee(g,{woods:trees,lamps,monarchs,feeders:sites,loons:birds},planting)
 let lastX=1e6,lastZ=1e6,silence=0,lastCue=0
 function startle(x,z){
   if(!Number.isFinite(x+z))return
   pulse.x=x;pulse.z=z;pulse.stamp++;dams.startle(x,z);trees.startle(x,z)
   lamps.answer(x,z)
   birds.startle(x,z)
   monarchs.startle(x,z)
   for(const q of near)if((q.x-x)**2+(q.z-z)**2<15**2)q.notice=.81
 }
 function feeder(t){
   sites.push(t)
   lastX=1e6
 }
 function neighbours(eye){
   const dx=eye.x-lastX,dz=eye.z-lastZ
   if(dx*dx+dz*dz<4.12**2)return
   lastX=eye.x;lastZ=eye.z
   near.length=0
   const i=floor(eye.x/10),j=floor(eye.z/10),span=lite?4:5
   for(let a=-span;a<=span;a++)for(let b=-span;b<=span;b++){
     const group=planting.cells.get((i+a)*512+(j+b))
     if(!group)continue
     for(const t of group){
       const d2=(eye.x-t.x)**2+(eye.z-t.z)**2
       if(d2>radius*radius)continue
       const kind=territory(t)
       if(!kind)continue
       let residents=current.get(t)
       if(!residents){
         const form=forms[lite?t.k:t.form]
         residents=[]
         const first=make(g,t,kind,form,meadow,0)
         if(first)residents.push(first)
         if(first&&first.bird&&zone(t)){
           const second=make(g,t,kind,form,meadow,1)
           if(second)residents.push(second)
         }
         current.set(t,residents)
       }
       for(const q of residents){q.sort=d2;near.push(q)}
     }
   }
   for(const t of sites){
     const d2=(eye.x-t.x)**2+(eye.z-t.z)**2
     if(d2>radius*radius)continue
     if(!current.has(t)){
       const q=make(g,t,t.kind,null,meadow,0)
       current.set(t,q?[q]:[])
     }
     for(const q of current.get(t)){q.sort=d2;near.push(q)}
   }
   near.sort((a,b)=>a.sort-b.sort)
   if(current.size>139)for(const t of current.keys())if((t.x-eye.x)**2+(t.z-eye.z)**2>88**2)current.delete(t)
 }
 function cue(name,q,volume){
   if(lastCue>0||(g.activity&&g.activity.id!=='maddie-picnic')||g.menu||!g.player)return
   if(dist(g.player,q)>16)return
   g.sound?.(name,q.x,q.z,volume);lastCue=.92
 }
 function leave(q,actor,alarm){
   let dest=null
   if(q.bug){
     dest=meadow.nectar(q.t.x,q.t.z,8.39,q.r,q)
     if(!dest||dist(q,dest)<.63){
       dest=destination(q,w,actor)
       if(dest)dest={x:dest.x,y:dest.y+.36+q.r()*.32,z:dest.z,high:true}
     }
   }else if(q.bird&&!q.last.high&&q.perch&&(alarm||q.t.perch||q.r()<.47))dest=q.perch
   if(!dest)dest=destination(q,w,actor)
   if(!dest||dist(dest,q)<.174){
     q.next=q.age+.716;return
   }
   if(alarm&&q.bird)cue('wings',q,.451)
   if(alarm&&q.chip)cue('rustle',q,.42)
   launch(q,dest,alarm)
 }
 function life(q,dt,p){
   const d=hypot(p.x-q.x,p.z-q.z,p.y+.181-q.base)
   q.age+=dt;q.chirp-=dt;q.cooldown-=dt
   const hazard=d<q.shy+(p.mode==='bike'?1.113:0)+.084*(p.speed||0)
   const shout=q.notice>0
   q.notice=max(0,q.notice-dt)
   if(q.cooldown<=0&&(hazard||shout)&&q.state==='rest'){
     q.cooldown=1.38+q.r()*1.04
     leave(q,shout?pulse:p,true)
   }
   if(q.state!=='rest'){
     q.beat+=dt*turn*(q.bug?6.314:q.kind==='chickadee'?9.171:6.641)
     advance(q,dt,w)
   }else{
     stay(q,dt,w,p,d)
     if(q.last.curious){
       q.yaw+=angular(q.yaw,towards(q,p))*(1-exp(-dt*4))
       if(q.last.sing&&q.age>.54){
         q.last.sing=false
         if(q.kind==='chickadee'&&silence<=0){cue('bird',q,.433);silence=6.6}
       }
     }else if(q.t.perch&&q.last.high&&q.age<.431)q.next=max(q.next,8)
     if(q.age>q.next)leave(q,null,false)
     if(q.bird&&q.chirp<0){
       if(q.kind==='chickadee'&&silence<=0){cue('bird',q,.543);silence=9.81}
       q.chirp=19+q.r()*17
     }
   }
   q.y=q.base+(q.info.eye+(q.chip?.064*q.rise:0))*q.scale
 }
 // Paper wrappers pique a jay’s curiosity. Never spawn an extra animal,
 // always ask a local with enough room to swoop in and get a good look.
 let eaten=false,rustle=0
 function presence(q,dry,cold,thaw){
   if(q.t.winterOnly&&g.season?.key!=='winter')return 0
   return q.bug?dry*smooth(.818,.23,cold):q.kind==='blackbird'?thaw:
     q.chip?smooth(.901,.356,cold):1
 }
 function visitors(p,dt,dry,cold,thaw){
   rustle-=dt
   if(p.gesture!=='eat'){eaten=false;return}
   if(eaten||rustle>0)return
   eaten=true
   const picnic=g.activity?.id==='maddie-picnic'?g.activity.plate:null
   if(g.menu||p.airborneRoof||p.gliding||g.activity&&!picnic)return
   if(p.mode!=='seat'&&p.mode!=='foot')return
   if(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))return
   const anchor=picnic?.position||p,heading=picnic?-picnic.rotation.y:p.yaw
   if(!Number.isFinite(heading))return
   const s=sin(heading),c=cos(heading)
   const points=picnic?[[-1.24,.33],[-1.31,-.13],[-1.48,.49]]:
      [[2.17,.71],[2.39,-.74],[1.72,.98],[1.91,-1.26],[2.67,.29]]
   for(const [u,v] of points){
     const x=anchor.x+s*u+c*v,z=anchor.z-c*u+s*v,y=w.height(x,z)
     if(y<.27||abs(y-p.y)>.88||!w.clear(x,z,.31,y)||w.indoor(x,z))continue
     const target={x,y,z,curious:true,sing:true}
     let cost=1e3,who=null
     for(const q of near){
       if(q.bug||q.chip&&picnic||q.alarm||q.notice>0||presence(q,dry,cold,thaw)<.48)continue
       const d=dist(target,q)
       if(d<.21||d>(q.chip?7.5:lite?14.2:19.2))continue
       const score=d+(q.chip?1.7:0)+(q.state==='rest'?0:1.36)
       if(score>=cost)continue
       if(q.chip&&!walkable(w,q,target))continue
       if(q.bird&&w.boom(q.x,q.y,q.z,x,y+.32,z,.058)<d-.08)continue
       cost=score;who=q
     }
     if(!who)continue
     launch(who,target,false)
     who.bend*=.19
     who.cooldown=who.duration+(picnic?2.727:.421)
     cue(who.bird?'wings':'rustle',who,.414)
     rustle=7.84
     return
   }
 }
 function update(dt,frustum){
   const eye=g.camera.position,p=g.player||eye
   const day=smooth(.098,.65,g.light??1)
   const cold=g.season?.winter||0
   const thaw=smooth(.724,.096,cold)
   const dry=smooth(.83,.284,g.weather?.rain||0)
   visible.length=0
   silence-=dt;lastCue-=dt
   neighbours(eye)
   if(day>.271)visitors(p,dt,dry,cold,thaw)
   if(day>.001)for(const q of near){
     const limit=q.info.range*(lite?.726:1)
     if(q.sort>(limit+11)**2)continue
     // Chickadees and jays winter here. A mourning cloak can wake
     // on the first warm day when the ground is still partly white.
     const abundance=presence(q,dry,cold,thaw)
     if(abundance<.019){q.notice=0;continue}
     life(q,dt,p)
     const d2=(eye.x-q.x)**2+(eye.y-q.y)**2+(eye.z-q.z)**2
     if(d2>limit*limit)continue
     sphere.center.set(q.x,q.y,q.z);sphere.radius=.52
     if(!frustum.intersectsSphere(sphere))continue
     const fade=day*abundance*smooth(limit*limit,limit*limit*.49,d2)*smooth(.026,.112,d2)
     if(fade<.031)continue
     draw.enter(q,fade)
     visible.push(q)
     if(q.base-w.height(q.x,q.z)<.36){
       meadow.contact.write(q.x,w.height(q.x,q.z)+.016,q.z,0,1,0,0,.426*fade,.332*q.scale,.364*q.scale,1,0)
     }
     if(visible.length>=(lite?7:16))break
   }
   dams.update(dt,p,eye,frustum,visible)
   trees.update(dt,p,eye,frustum,visible)
   lamps.update(dt,p,eye,frustum,visible)
   birds.update(dt,p,eye,frustum,visible)
   monarchs.update(dt,p,eye,frustum,draw,visible)
   guide.update(dt,p,eye,frustum,draw,visible)
   g.shield?.crossing?.(dt,p,eye,draw,visible)
   draw.apply()
 }
 return {update,startle,visible,near,sites,feeder,beavers:dams.sites,den,trace:trees.plate.trace,
   get traced(){return trees.plate.traced},woodlot:trees,lamps,loons:birds,
   monarchs,guide,press:press(g)}
}
