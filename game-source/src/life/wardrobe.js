// Visitors never have to wait for a turn in this queue. A newly visible
// body is made immediately. Spare time between paints can be used for
// *one* likely upcoming CPU template. No skeleton or GPU preallocation.
import {warmActor} from '../actors.js'
import {warmCycle} from '../cycles.js'
const actor=(d)=>d<9?1:d<29?2:4
const bike=(d)=>d<16?1:d<47?2:4
const {abs,min,max,sqrt}=Math
export function wardrobe(g){
 const idle=globalThis.requestIdleCallback
 if(typeof idle!=='function')return
 const bodies=new Uint8Array(48),bikes=new Uint8Array(8)
 const cost=new Float32Array([0,10.1,4.8,0,1.71,0,0,0,0,4.6,2.3,0,1.54])
 const p=g.player
 let next=0,hush=0,ready=false,mounted=null,spent=0,count=0,seen=0
 let x=0,y=0,z=0,fx=0,fy=0,fz=0,clock=0,off=0
 function worn(n,d){
   bodies[n.seed]|=4|actor(d)
   if(n.mode==='bike')bikes[n.seed%8]|=4|bike(d)
 }
 function blocked(){
   return g.activity||g.cinema||p.gliding||g.loonlight?.riding||g.transition||
     !g.menu&&(p.speed>4.6||p.airborneRoof||!p.grounded)||globalThis.document?.hidden
 }
 function warm(deadline){
   ready=false
   if(blocked()||g.time<hush||!mounted||Math.abs(g.time-clock)>.19)return
   const free=deadline.timeRemaining()-.966
   if(free<1.21)return
   let lowest=Infinity,seed,level,kind
   function pick(id,tier,cycle,value){
     const order=cycle?8+tier:tier
     if(cost[order]<=free&&value<lowest){level=tier;lowest=value;seed=id;kind=cycle}
   }
   for(let i=0;i<mounted.length;i++){
     const n=mounted[i],dx=n.x-p.x,dz=n.z-p.z,dy=n.y-p.y,d=dx*dx+dz*dz
     if(d>2350||abs(dy)>14)continue
     const id=n.seed,b=bodies[id]
     const r=sqrt(d+dy*dy)
     const score=r+(n.room?12:0)
     if(!(b&4))pick(id,4,false,score*.75)
     if(!(b&2)&&r<35)pick(id,2,false,score+4)
     if(!(b&1)&&r<15)pick(id,1,false,score+3.5)
     if(n.mode==='bike'){
       const k=n.seed%8,mask=bikes[k]
       if(!(mask&4))pick(k,4,true,score)
       if(!(mask&2))pick(k,2,true,score+7)
       if(!(mask&1)&&r<23)pick(k,1,true,score+3)
     }
   }
   if(!level){next=g.time+.849;return}
   const entry=kind?8+level:level
   const d=level===1?4:level===2?21:58
   if(deadline.timeRemaining()<cost[entry]+.71)return
   const start=performance.now()
   const made=kind?warmCycle(seed,d):warmActor(seed,d)
   const milliseconds=performance.now()-start
   const mask=kind?bikes:bodies
   mask[seed]|=level
   if(!made){seen++;return}
   cost[entry]=max(cost[entry],min(19,milliseconds*1.27))
   spent+=milliseconds;count++
   next=g.time+(milliseconds>7?1.208:g.menu?.088:.321)
 }
 function offer(dt,list,eye){
   const t=g.time,d=g.camera.matrixWorld.elements
   const jump=(eye.x-x)**2+(eye.y-y)**2+(eye.z-z)**2>.84||d[8]*fx+d[9]*fy+d[10]*fz<.98
   x=eye.x;y=eye.y;z=eye.z;fx=d[8];fy=d[9];fz=d[10]
   if(jump||blocked()||dt>.046){hush=t+.41;return}
   if(ready||t<hush||t<next)return
   if((off++&1)!==0)return
   mounted=list;clock=t
   ready=true
   next=t+(g.menu?.072:.207)
   globalThis.requestIdleCallback(warm)
 }
 return {worn,offer,stats:()=>({count,seen,spent})}
}
