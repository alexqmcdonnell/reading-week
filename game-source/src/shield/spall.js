// Frost breaks the face at the joints. Each flake is carved around
// surveyed stations so it can chip a silhouette without moving the grip.
// Talus fades into the grass in little runs below the long cracks.
import {random} from '../grove/leafprint.js'
const {PI,sin,cos,floor,max,min}=Math
export function spall(f,w,P,T,U,I){
 const r=random(8897+f.nx*43)
 const dark=f.rock==='diabase'||f.rock==='basalt'
 function vertex(a,y,v,q,top=0){
   const p=f.toWorld(a.u,a.v+v)
   P.push(p.x,y,p.z)
   U.push(a.u,max(0,top*v))
   T.push(y-a.base,Math.abs(a.top-y),top,q)
   return P.length/3-1
 }
 function sheet(a,b,c,d){
    I.push(a,b,c,c,d,a)
 }
 function shard(i,j,h,span,lean){
   const d=.086+.035*r()
   const relief=(r()-.64)*.09
   const start=r()*.236
   let old
   for(let k=i;k<=j;k++){
     const a=f.ridges[k]
     const side=k===i||k===j
     let y=h+(k-i)*lean
     if(k===i)y+=.12*span
     if(k===j)y+=start*span
     y+=.127*span*(r()-.5)
     const s=span*(.87+.123*r())*(side?.746:1)
     const q=side?-.026:d+.024*(r()-.5)
     const e={u:a.u,v:a.v,base:a.base,top:a.rows[0]}
     const row=[
       vertex(e,y-.23*s,.115,.171),
       vertex(e,y+.07*s,-q*.81,relief+.023),
       vertex(e,y+.86*s,-q,relief),
       vertex(e,y+s,.157,-.046)
     ]
     if(old){
       sheet(old[0],row[0],row[1],old[1])
       sheet(old[1],row[1],row[2],old[2])
       sheet(old[2],row[2],row[3],old[3])
     }
     old=row
   }
 }
 for(let i=1;i<f.nx-4;){
   const slope=(r()-.5)*.52
   const n=1+floor(r()*(dark?3:4))
   const j=min(i+n,f.nx-1)
   let h=-1e3,crest=1e3
   for(let k=i;k<=j;k++){
     const a=f.ridges[k],tilt=(k-i)*slope
     crest=min(crest,a.rows[0]-tilt-.21)
     h=max(h,a.base-tilt-.38)
   }
   while(h+.38<crest){
     const span=min(crest-h,.18+r()**1.29*(dark?1.67:.96))
     if(r()<.593||dark&&r()<.67)shard(i,j,h,span,slope)
     h+=span+.183+r()*(dark?.54:1.42)
   }
   i=j+floor(r()*1.17)
 }
 function boulder(u,dist,size){
   const a=f.edge(u)
   const t=a.v-dist
   const pos=f.toWorld(u,t)
   if(w.path(pos.x,pos.z)<size+.24)return
   const direction=r()*2*PI
   const H=size*(.143+.193*r())
   const B=.61+.311*r()
   const base=f.bed(u,t)
   const ring=[],n=size>.58?7:5
   for(let i=0;i<n;i++){
     const j=2*PI*(i+.34*r())/n
     const dx=cos(j+direction)*size*.94
     const dz=sin(j+direction)*size*B
     const v=f.edge(u+dx)
     const k=.641+.218*r()
     const w=f.edge(u+dx*k)
     const outer=t+dz
     const inner=t+dz*k
     const y=f.bed(u+dx*k,inner)+H*(.71+.21*r())
     const o=vertex(v,f.bed(u+dx,outer)-.14,outer-v.v,.061)
     const b=vertex(w,y,inner-w.v,-.019)
     ring.push([o,b])
   }
   const center=vertex(a,base+H*1.19,t-a.v,-.031)
   for(let i=0;i<n;i++){
     const [a,b]=ring[i],[c,d]=ring[(i+1)%n]
     sheet(a,c,d,b)
     I.push(b,d,center)
   }
 }
 for(let i=5;i<f.nx-5;i+=3+floor(7*r())){
    const a=f.ridges[i]
    const n=5+floor(3*r())
    for(let j=0;j<n;j++){
      const k=j/n
      boulder(a.u+(r()-.5)*3,.67+k*(1.26+1.84*r()),.079+(1-k)**2*(.53+r()*.394))
    }
 }
}
