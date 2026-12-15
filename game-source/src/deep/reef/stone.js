// A common stone cutter for seven navigational marks. Local Z points
// offshore, away from the buoy. Resample real facets for floor and roof.
import * as T from '../../vendor/three.module.js'
import {rng} from '../../shore.js'
const {max,min,floor,abs,sin,cos,PI}=Math,TWO=PI*2
const angle=[2.03444,PI/2,1.837,1.19,.719,-.588,-2.159]
export function quarry(site,i,h){
 const R=rng(site.id)
 const dx=sin(angle[i]),dz=-cos(angle[i])
 const X=(x,z)=>site.x-dz*x+dx*z,Z=(x,z)=>site.z+dx*x+dz*z
 const earth=(x,z)=>h(X(x,z),Z(x,z))-.06
 // One landmark is present at a time. Write straight to packed attributes
 // so a large ghost forest needn't leave a duplicate CPU copy behind.
 const lookup=new Map(),spots=[],traces=[],beds=[],dyes=new Map(),tin=new T.Color()
 let count=0,capacity=3*[3096,4260,3096,7192,3630,5972,3140][i]
 let xyz=new Float32Array(capacity*3),inks=new Uint8Array(capacity*3),ore=new Float32Array(capacity*4)
 let gate=false
 function reserve(a){
   const b=new a.constructor(a.length*2)
   b.set(a);return b
 }
 function vertex(p,x,z,colour,kind){
   const i=count*3,j=count*4
   xyz[i]=x;xyz[i+1]=p[1];xyz[i+2]=z
   ore[j]=p[3]??1;ore[j+1]=kind;ore[j+2]=p[4]??0;ore[j+3]=p[5]??0
   inks[i]=colour[0];inks[i+1]=colour[1];inks[i+2]=colour[2]
   count++
 }
 function face(a,b,c,ink,kind=0,solid=true){
   if(count+3>capacity){
     capacity*=2;xyz=reserve(xyz);ore=reserve(ore);inks=reserve(inks)
   }
   let colour=dyes.get(ink)
   if(!colour){
     tin.set(ink)
     dyes.set(ink,colour=[min(255,tin.r*255+.5),min(255,tin.g*255+.5),min(255,tin.b*255+.5)])
   }
   const x=X(a[0],a[2]),z=Z(a[0],a[2]),x1=X(b[0],b[2]),z1=Z(b[0],b[2])
   const x2=X(c[0],c[2]),z2=Z(c[0],c[2])
   vertex(a,x,z,colour,kind);vertex(b,x1,z1,colour,kind);vertex(c,x2,z2,colour,kind)
   if(!solid)return
   const u=x1-x,v=z1-z,p=x2-x,q=z2-z,d=u*q-v*p
   if(abs(d)<1e-6)return
   const t={x,z,u,v,p,q,d:1/d,y:a[1],b:b[1]-a[1],c:c[1]-a[1],gate}
   const i0=floor(min(x,x1,x2)*2),i1=floor(max(x,x1,x2)*2)
   const j0=floor(min(z,z1,z2)*2),j1=floor(max(z,z1,z2)*2)
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const k=j*4096+i
     let list=lookup.get(k)
     if(!list)lookup.set(k,list=[])
     list.push(t)
   }
 }
 function quad(a,b,c,d,t,k,solid){
   face(a,b,c,t,k,solid);face(c,d,a,t,k,solid)
 }
 function span(a,b,t,k=0,solid=true){
   for(let j=0;j<a.length;j++){
     const z=(j+1)%a.length
     quad(a[j],a[z],b[z],b[j],typeof t==='function'?t(j):t,k,solid)
   }
 }
 function cap(row,q,t,k=0,solid=true){
   for(let j=0;j<row.length;j++)face(q,row[j],row[(j+1)%row.length],t,k,solid)
 }
 function shadow(x,z,a,b,sy){
   traces.push({id:1,x:X(x,z),z:Z(x,z),sx:a,sz:b,c:-dz,s:-dx,sy})
 }
 function mark(x,y,z,r=.5){spots.push({x:X(x,z),y,z:Z(x,z),r})}
 // Cleaved column with a foot flare, faded chisel joints and a chipped lip.
 function column(x,z,a,b,base,top,tints,k=0,n=7,turn=0,lean=.12,solid=true){
   const h=top-base,tip=min(.15,h*.103),foot=min(.31,h*.14)
   const inX=(R()-.5)*lean,inZ=(R()-.5)*lean,profile=[]
   for(let j=0;j<n;j++){
     const q=TWO*j/n+turn,rough=n===6?1:.87+.21*R()
     profile.push([sin(q)*a*rough,cos(q)*b*rough,R()-.5,.83+.16*R()])
   }
   function ring(t,s,d,amp=.04,high=.18){
     return profile.map(([u,v,r,c])=>[x+s*u+d*inX,t+r*min(high,h*.16),z+s*v+d*inZ,c*(.96+R()*amp),s*u/a,s*v/b])
   }
   const toe=ring(base,.96,0),lip=ring(base+foot,1.09,.11),head=ring(top-tip,1,.96),rim=ring(top,.86,1)
   toe.forEach(p=>p[3]*=.24)
   lip.forEach(p=>p[3]*=.48)
   const [u,v,w,q]=tints
   const faceTint=R()<.23?v:w
   span(toe,lip,u,k,solid)
   span(lip,head,j=>j%4===0?v:faceTint,k,solid)
   span(head,rim,q,k,solid)
   cap(rim,[x+inX,top+.081*tip,z+inZ,1,0,0],q,k,solid)
   if(gate)cap(toe,[x,base-.041,z,.16],u,k,solid)
   else if(solid)shadow(x,z,a,b,h)
   if(solid&&!gate&&a>.46)beds.push([x+inX,top+.06*tip,z+inZ,min(a,b)])
   return rim
 }
 // Eroded timber and crystalline copper needles share a tapered spine.
 function stem(a,b,r,R1,tint,k=0,n=6,solid=false){
   const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p).normalize()
   const x=new T.Vector3(0,abs(d.z)>.91?1:0,abs(d.z)>.91?0:1).cross(d).normalize()
   const z=d.clone().cross(x)
   let A=[],B=[]
   for(let j=0;j<n;j++){
     const t=TWO*j/n,u=sin(t),v=cos(t)
     const S=x.clone().multiplyScalar(u).addScaledVector(z,v)
     const s=.79+.21*R()
     A.push([...p.clone().addScaledVector(S,r).toArray(),.66*s,u,v])
     B.push([...q.clone().addScaledVector(S,R1).toArray(),s,u,v])
   }
   span(A,B,tint,k,solid)
   cap(B,[...b,1,0,0],tint,k,solid)
 }
 function under(x,z,y,ceiling=false){
   let H=ceiling?Infinity:-Infinity
   const bucket=lookup.get(floor(x*2)+floor(z*2)*4096)
   if(!bucket)return H
   // For a swimmer entering from the side, choose the lower passage
   // if the aim point is beneath the spring of the arch.
   const pass=y<(-2.68-.101*abs(z-207))
   for(let k=0;k<bucket.length;k++){
     const t=bucket[k]
     if((t.gate&&pass)!==ceiling)continue
     const u=x-t.x,v=z-t.z
     const a=(u*t.q-v*t.p)*t.d,b=(t.u*v-t.v*u)*t.d
     if(a<-.00001||a>1.00001||b<-.00001||a+b>1.00001)continue
     const Y=t.y+a*t.b+b*t.c
     H=ceiling?min(H,Y):max(H,Y)
   }
   return H
 }
 function finish(mat){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(xyz.subarray(0,count*3),3))
   geo.setAttribute('mineral',new T.BufferAttribute(inks.subarray(0,count*3),3,true))
   geo.setAttribute('specimen',new T.BufferAttribute(ore.subarray(0,count*4),4))
   const mesh=new T.Mesh(geo,mat)
   mesh.name=site.name
   return {mesh,site,under,traces,spots}
 }
 return {R,beds,earth,shadow,mark,face,quad,span,cap,column,stem,finish,bridge:flag=>{gate=flag}}
}
