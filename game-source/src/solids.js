// Bucket bounds are padded for a swept body. Height tests keep open
// doorways navigable while catching camera arms on the transom.
import {clamp} from './shore.js'
const {cos,sin,sqrt,abs,min,max,floor,ceil,hypot}=Math
export function index(cell=24){
 const inv=1/cell, grid=new Map(), empty=[]
 function insert(obj,minX,minZ,maxX,maxZ){
  for(let i=floor(minX*inv);i<=floor(maxX*inv);i++)for(let j=floor(minZ*inv);j<=floor(maxZ*inv);j++){
    const key=i*4096+j
    let l=grid.get(key)
    if(!l)grid.set(key,l=[])
    l.push(obj)
  }
 }
 function get(x,z){return grid.get(floor(x*inv)*4096+floor(z*inv))||empty}
 return {insert,get,cell,grid}
}
export function solids(height){
 const shapes=[],map=index(13)
 function enter(o,dx,dz){
   shapes.push(o);map.insert(o,o.x-dx-2,o.z-dz-2,o.x+dx+2,o.z+dz+2)
   return o
 }
 function box(x,z,width,depth,rot=0,bottom=-100,top=100,tag=''){
   const c=cos(rot),s=sin(rot),w=width*.5,d=depth*.5
   return enter({x,z,c,s,w,d,bottom,top,tag},w*abs(c)+d*abs(s),w*abs(s)+d*abs(c))
 }
 function disc(x,z,r,bottom=-100,top=100,tag=''){
   return enter({x,z,c:1,s:0,w:0,d:0,r,bottom,top,tag},r,r)
 }
 // A press against the side of a door can still slide into its opening.
 function clear(x,z,r=.33,y=height(x,z),h=1.63){
   for(const q of map.get(x,z)){
    if(q.hidden||q.tag==='ceiling'||y+min(.17,h*.42)>q.top||y+h<=q.bottom)continue
    const dx=x-q.x,dz=z-q.z
    if(q.r){if(dx*dx+dz*dz<(q.r+r)**2)return false}
    else{
     const a=max(0,abs(q.c*dx-q.s*dz)-q.w),b=max(0,abs(q.s*dx+q.c*dz)-q.d)
     if(a*a+b*b<r*r)return false
    }
   }
   return true
 }
 function move(p,dx,dz,r=.34){
   const n=max(1,ceil(max(abs(dx),abs(dz))/max(.1,r*.82)))
   const y=p.y??height(p.x,p.z),h=p.mode==='bike'?1.89:p.mode==='canoe'?.85:1.62
   let x=p.x,z=p.z,hit=false
   for(let i=0;i<n;i++){
    x+=dx/n; z+=dz/n
    const list=map.get(x,z)
    if(!list.length)continue
    for(let j=0;j<3;j++){
     let changed=false
     for(const q of list){
      if(q.hidden||q.tag==='ceiling'||y+.17>=q.top||y+h<=q.bottom)continue
      const a=x-q.x,b=z-q.z,u=a*q.c-b*q.s,v=a*q.s+b*q.c
      const d=r+(q.r||0)
      if(abs(u)>=q.w+d||abs(v)>=q.d+d)continue
      let nx=u-clamp(u,-q.w,q.w),nz=v-clamp(v,-q.d,q.d)
      const sq=nx*nx+nz*nz
      if(sq>=d*d)continue
      if(sq<1e-12){
       if(q.w-abs(u)<q.d-abs(v))nx=(u<0?-1:1)*(q.w+d+.0001)-u
       else nz=(v<0?-1:1)*(q.d+d+.0001)-v
      }else{
       const f=(d+.0001)/sqrt(sq)-1
       nx*=f;nz*=f
      }
      x+=nx*q.c+nz*q.s; z+=-nx*q.s+nz*q.c
      hit=changed=true
     }
     if(!changed)break
    }
   }
   p.x=x;p.z=z
   return hit
 }
 // Ray vs expanded oriented box and cylinder. Called for the current arm
 // and for predicted positions during fast turns.
 let visit=0
 function boom(x,y,z,toX,toY,toZ,r=.15,trim=0){
  const dx=toX-x,dy=toY-y,dz=toZ-z,len=hypot(dx,dy,dz)
  let fraction=1
  const n=ceil(len/2.8)||1,k=++visit
  for(let i=0;i<=n;i++){
    const t=i/n
    if(t>fraction+.05)break
    for(const q of map.get(x+t*dx,z+t*dz)){
     if(q.hit===k||q.hidden||q.tag==='soft')continue
     q.hit=k
     if(max(y,toY)+r<q.bottom||min(y,toY)-r>q.top)continue
     let start=0,end=fraction
     if(abs(dy)>1e-8){
       const a=(q.bottom-r-y)/dy,b=(q.top+r-y)/dy
       start=max(0,min(a,b));end=min(end,max(a,b))
       if(end<start)continue
     }
     const a=x-q.x,b=z-q.z
     if(q.r){
       const aa=dx*dx+dz*dz,cc=a*a+b*b-(q.r+r)**2
       if(aa<1e-12){if(cc>0)continue}
       else{
        const bb=a*dx+b*dz,det=bb*bb-aa*cc
        if(det<0)continue
        const root=sqrt(det)
        start=max(start,(-bb-root)/aa);end=min(end,(-bb+root)/aa)
       }
     }else{
       const u=a*q.c-b*q.s,v=a*q.s+b*q.c
       const du=dx*q.c-dz*q.s,dv=dx*q.s+dz*q.c
       const w=q.w+r,d=q.d+r
       if(abs(du)<1e-8){if(abs(u)>w)continue}
       else{
         const l=(-w-u)/du,h=(w-u)/du
         start=max(start,min(l,h));end=min(end,max(l,h))
       }
       if(end<start)continue
       // Local +Z is outside a wall. An approaching camera needs
       // clearance from the lamps and carved surrounds out there.
       // Keep the true jamb width, negative face and lintel height.
       const front=trim&&q.tag==='wall'&&v>d&&dv<0?d+trim:d
       if(abs(dv)<1e-8){if(v< -d||v>front)continue}
       else{
        const l=(-d-v)/dv,h=(front-v)/dv
        start=max(start,min(l,h));end=min(end,max(l,h))
       }
     }
     if(start<=end)fraction=min(fraction,start)
    }
  }
  return fraction*len
 }
 return {box,disc,clear,move,boom,shapes,nearSolids:map.get}
}
