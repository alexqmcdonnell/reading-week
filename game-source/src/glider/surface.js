// The climbing surfaces are the actual roof meshes. They sit above a
// walkable ground storey, so a single universal height field won't work.
import {abs,max,hypot} from '../lake/kit.js'

// Wren's portico and the ferry canopy project several metres beyond
// their doors. The architectural mesh, not a rectangular ledge, decides
// where to set a foot down within the search margin.
const apron=b=>b.id==='archives'?4.69:b.id==='ferry'?3.94:1.39

export function skyline(w){
 w.insidePlayer=p=>{
   if(p.airborneRoof||p.gliding)return null
   const b=w.indoor(p.x,p.z)
   return b&&p.y>(w.headroom?.(p.x,p.z,p.y,b)??(b.y+(b.ceiling||3.4)))?null:b
 }
 const query=(b,x,z)=>{
   const dx=x-b.x,dz=z-b.z
   return w.roofY(b,dx*b.cs-dz*b.sn,dx*b.sn+dz*b.cs)
 }
 function top(x,z,ceiling=Infinity){
   let y=-Infinity
   if(!w.roofY||!w.venues)return y
   for(const b of w.venues.get(x,z)){
      if(w.outline(b,x,z)>apron(b)||b.eaveY>ceiling+1.4)continue
      const h=query(b,x,z)
      if(h!=null&&h<=ceiling)y=max(y,h)
   }
   return y
 }
 function ground(p,x,z){
   const base=w.height(x,z)
   const h=w.shield?.deck?.(x,z,p.y,base)??base
   if(p.y<h+2.16)return h
   return max(h,top(x,z,p.y+.49))
 }
 // Probe the leading edge of the body, then try each component of the
 // movement separately. A ridge, chimney or chimney pot can be walked
 // around, and little parapets can be hopped or stepped over.
 function move(p,dx,dz,r){
    const x=p.x,z=p.z,y=p.y+.48
    w.move(p,dx,dz,r)
    dx=p.x-x;dz=p.z-z
    if(!w.venues)return
    for(const b of w.venues.get(p.x,p.z)){
      if(b.apexY<y||w.outline(b,p.x,p.z)>apron(b)+.32)continue
      if(!w.roofY){
        if(w.outline(b,p.x,p.z)<.39&&p.y<b.y+(b.ceiling||4.7)+24){
          p.x=x;p.z=z
        }
        continue
      }
      const hit=(u,v)=>{
        const d=hypot(u,v)
        if(d<1e-7)return false
        const a=x+u,c=z+v
        // On final approach don't let a folded player pass into the
        // upper storeys. At door height return control on the pavement.
        if(w.outline(b,a,c)<.37&&y<b.eaveY)return true
        const body=query(b,a,c)
        if(body!=null&&body>y)return true
        const edge=query(b,a+u*r/d,c+v*r/d)
        if(edge!=null&&edge>y){
          // A continuous steep slope is still traversable. Only block a
          // vertical rise across the footprint, not a nearby upper roof.
          const before=query(b,x+u*r/d,z+v*r/d)
          if(before==null||edge-before>.39||body==null)return true
        }
        return false
      }
      if(!hit(dx,dz))continue
      if(abs(dx)>abs(dz)){
        if(!hit(dx,0))p.z=z
        else if(!hit(0,dz))p.x=x
        else {p.x=x;p.z=z}
      }else{
        if(!hit(0,dz))p.x=x
        else if(!hit(dx,0))p.z=z
        else {p.x=x;p.z=z}
      }
    }
 }
 return {top,ground,move}
}
