// Surveyed glades with space for a running goose and a clear reveal from
// one path. Prefer the same tree every term, even as the leaves change.
import {sin,cos,abs,atan2,TAU,clamp} from '../fauna/parts.js'
export const addresses=[
 [15.5,-77],[-32.5,130],[161,302],[260,.5],[-239,178],
 [278.5,370],[-227.5,505.5],[230,-447.5],[-402,303.5],[441,108.5]
]
function vacant(w,x,z){
 const y=w.height(x,z)
 if(y<.81||w.indoor(x,z)||!w.clear(x,z,3.1,y)||w.insideDock?.(x,z))return
 if(w.venues)for(const b of w.venues.get(x,z))if(w.outline(b,x,z)<8.5)return
 for(const p of w.spots||[])if((p.x-x)**2+(p.z-z)**2<90)return
 for(const q of w.lifeSlots||[])if((q.x-x)**2+(q.z-z)**2<51)return
 for(let i=0;i<8;i++){
   const a=i*TAU/8
   if(abs(y-w.height(x+1.1*sin(a),z-1.1*cos(a)))>.159)return
 }
 // w.path samples only the verge. These hollows are several bike
 // lengths beyond it, so sight along the true nearest trail instead.
 let d=21,trail
 for(const r of w.segments){
   const gap=w.segmentDistance(r,x,z)
   if(gap<11.5)return
   if(gap<d){d=gap;trail=r}
 }
 if(!trail)return
 const r=trail,k=clamp(((x-r.x)*r.u+(z-r.z)*r.v)*r.inv)
 const angle=atan2(r.x+k*r.u-x,z-r.z-k*r.v),s=sin(angle),c=cos(angle)
 let last=y
 for(let i=1;i<=d+1;i++){
   const a=x+s*i,b=z-c*i,h=w.height(a,b)
   if(h<.36||abs(h-last)>.32||w.indoor(a,b)||!w.clear(a,b,1.19,h))return
   last=h
 }
 // The little mobile hangs just behind and to one side of the bowl.
 const chimes={x:x-1.08*c-1.25*s,y:y+1.83,z:z-1.08*s+1.25*c}
 if(w.boom){
   const a=x+d*s,b=z-d*c,h=w.height(a,b)+1.7
   if(w.boom(a,h,b,chimes.x,chimes.y,chimes.z,.21)<Math.hypot(a-chimes.x,h-chimes.y,b-chimes.z)-.2)return
 }
 return {x,y,z,angle,chimes}
}
export function locate(g,f){
 const w=g.world,a=g.rng(14921+f.id)()*TAU
 // A new workshop or a planted tree can change a sight line. If so,
 // slide only this family along the same edge of the woods.
 for(let i=0;i<121;i++){
   const d=1.38*Math.sqrt(i)
   const site=vacant(w,f.u+d*cos(a+2.39996*i),f.v+d*sin(a+2.39996*i))
   if(!site)continue
   Object.assign(f,site)
   f.facing=f.angle
   for(const n of f.birds){
     const at=n.index?.093:1.584
     const direction=f.angle+.523+(n.index?2.31:0)
     n.x=f.x+sin(direction)*at;n.z=f.z-cos(direction)*at
     n.y=w.height(n.x,n.z)
     n.yaw=f.angle+(n.index?-.43:.98)
   }
   return
 }
 f.empty=true
}
