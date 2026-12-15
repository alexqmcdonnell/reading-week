import {rng} from '../shore.js'
import {Workshop,offset} from './workshop.js'
import {varnish,glints} from './ink.js'
const {min,max,abs,sin,cos,hypot,PI,floor}=Math
export function location(g){
 const w=g.world,R=rng(837216)
 // Initial capacities for this campus, grown automatically on additions.
 const trim=[230400,373760,435200][g.quality??1]
 const m=new Workshop(166400),f=new Workshop(trim),v=new Workshop(192512),j=new Workshop(41472)
 const ink=varnish(g),lights=glints(g,ink.U)
 const seats=w.seats??=[],stations=w.stations??=[],slots=w.lifeSlots??=[]
 const claims=[],grid=new Map()
 const key=(x,z)=>floor(x*.2)*1024+floor(z*.2)
 function claim(x,z,r,tag){
  const o={x,z,r,tag}
  claims.push(o)
  for(let i=floor((x-r-2)*.2);i<=floor((x+r+2)*.2);i++)for(let k=floor((z-r-2)*.2);k<=floor((z+r+2)*.2);k++){
    const p=1024*i+k
    let list=grid.get(p)
    if(!list)grid.set(p,list=[])
    list.push(o)
  }
  return o
 }
 function clear(x,z,r=.4,own='',spotGap=1.21){
  const d=w.path(x,z)
  if(d<r+.12)return false
  if(!w.clear(x,z,r+.09)||w.height(x,z)<.04||w.indoor(x,z)||w.insideDock?.(x,z))return false
  const local=grid.get(key(x,z))
  if(local)for(const o of local)if((o.x-x)**2+(o.z-z)**2<(r+o.r)**2)return false
  for(const b of w.venues?.get(x,z)||[]){
    const margin=b.id==='archives'?3.84:.57
    if(w.outline(b,x,z)<r+margin)return false
  }
  for(const s of w.spots)if(s.id!==own&&(s.x-x)**2+(s.z-z)**2<(r+(s.kind==='rack'?1.38:spotGap))**2)return false
  for(const t of slots)if((x-t.x)**2+(z-t.z)**2<(r+.51)**2)return false
  return true
 }
 function find(x,z,r,own='',limit=4,spotGap){
   for(let k=0;k<=limit*2;k++){
    const d=.5*k
    for(let i=0;i<=(k?11:0);i++){
      const a=PI*i/6+.33*k,u=x+d*sin(a),v=z-d*cos(a)
      if(clear(u,v,r,own,spotGap))return [u,v]
    }
   }
 }
 function block(x,z,r,y,h,name='soft'){
   if(w.path(x,z)>r+.05)w.disc(x,z,r,y-.09,y+h,name)
 }
 function seat(id,x,z,yaw,name,extra={}){
  const s={id,x,y:w.height(x,z),z,yaw,name,...extra}
  seats.push(s);return s
 }
 function station(id,kind,name,x,z,yaw,extra={}){
  const s={id,kind,name,x,y:w.height(x,z),z,yaw,...extra}
  stations.push(s);return s
 }
 function bystander(id,x,z,yaw,pose,role,dialogue,extra={}){
   if(!w.clear(x,z,.34)||w.indoor(x,z))return
   if(slots.some(s=>(x-s.x)**2+(z-s.z)**2<1.1))return
   if(w.path(x,z)<.12)return
   const s={id,x,y:w.height(x,z),z,yaw,pose,role,dialogue,...extra}
   slots.push(s);return s
 }
 function shade(x,z,r=.7,y=w.height(x,z)){
   shadows.push({x,y,z,r})
 }
 const shadows=[]
 return {g,w,m,f,v,j,ink,lights,R,clear,find,claim,block,seat,station,bystander,shade,shadows,claims,seats,stations,slots}
}
