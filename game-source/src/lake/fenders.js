// Convex waterlines. The paddle bow can brush along a hull without the
// swimmer or the whole canoe snapping sideways at a transom.
import {sin,cos,abs,max,hypot,clamp,distance} from './kit.js'
import {beam} from './tuck.js'

function frame(stations){
   const planes=[]
   const side=(x,z)=>{
      const length=hypot(x,z)
      if(length<1e-5)return
      x/=length;z/=length
      if(planes.some(q=>q.x*x+q.z*z>.9997))return
      let d=-100
      for(const [v,w] of stations)d=max(d,abs(w*x)+v*z)
      planes.push({x,z,d})
   }
   side(0,-1);side(0,1)
   for(let i=1;i<stations.length;i++){
      const [u,w]=stations[i-1],[v,h]=stations[i]
      for(const s of [-1,1])side(s*(v-u),w-h)
   }
   return {planes,stations}
}
const launch=frame([-7.12,-6.31,-5.71,-4.89,-4.1,-1,3.89,5.24,5.93,6.66].map(v=>[v,beam(v)]))
const school=frame([[-5.73,.068],[-4.56,.852],[-3.19,1.418],[-.73,1.789],[1.63,1.736],[3.42,1.449],[4.69,1.151]])

export function fenders(g,b,water,isFerry=false){
 const {player:p,world:w}=g
 const skiff=p.mode==='canoe'
 if(g.activity?.freeze||!skiff&&p.mode!=='swim'||distance(b,p)>(isFerry?10.4:8.21))return
 const f=isFerry?launch:school
 const c=cos(b.yaw),s=sin(b.yaw)
 const u=(p.x-b.x)*c+(p.z-b.z)*s
 const v=(p.z-b.z)*c-(p.x-b.x)*s
 const angle=p.yaw-b.yaw
 const a=cos(angle),h=sin(angle)
 let best=99,nx=0,nz=0
 function overlap(x,z,d){
    // Cambered capsule, an oar-width narrower at each end.
    const axial=abs(x*h-z*a)
    const margin=skiff?max(.52+.994*axial,.13+2.081*axial):.365
    const passage=d+margin-(u*x+v*z)
    if(passage<best){best=passage;nx=x;nz=z}
    return passage>0
 }
 for(const m of f.planes)if(!overlap(m.x,m.z,m.d))return
 if(skiff)for(const k of [-1,1]){
    let r=-100
    for(const [z,t] of f.stations)r=max(r,t*abs(a)+k*z*h)
    if(!overlap(k*a,k*h,r))return
 }
 const x=nx*c-nz*s,z=nx*s+nz*c
 const tx=p.x+x*(best+.002),tz=p.z+z*(best+.002)
 if(w.height(tx,tz)>-.14||!w.clear(tx,tz,.281,p.y))return
 p.x=tx;p.z=tz
 const strike=max(0,-x*p.vx-z*p.vz)
 if(strike>.01){
    p.vx+=strike*x*1.04;p.vz+=strike*z*1.04
    if(strike>1.8&&g.time>(b.glanced??-1)+.75){
      const scale=clamp(.224+strike*.032,.2,.65)
      b.glanced=g.time
      g.sound('rope',tx,tz,scale)
      water.pop(tx-.38*x,tz-.38*z,scale)
    }
 }
 if(skiff)g.lake?.boats?.trim?.()
}
