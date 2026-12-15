// A face in these drawings looks towards +Z. Its local x axis is
// horizontal along the facade. All details are batched as they are cut.
import * as T from '../vendor/three.module.js'
const {sin,cos,PI,abs,hypot,round}=Math
const shades=new Map()
export function colour(ink){
 let a=shades.get(ink)
 if(!a){
  const c=new T.Color(ink)
  a=[round(c.r*255),round(c.g*255),round(c.b*255)]
  shades.set(ink,a)
 }
 return a
}
export const
STONE=0,BRICK=1,SLATE=2,SEAM=3,WOOD=4,BOARD=5,ASHLAR=6,PARQUET=7,
WINDOW=8,DIAL=9,STANDARD=10,ORNAMENT=11,LIVERY=12,SIGN=16,FLAT=17,VINTAGE=18
const freq=[1/5.4,1/3,1/4.4,1/5,1/4,1/3.48,1/5,1/4.5,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
const full=[0,0,1,0,1,1,0,1]
// Each row of the workbench is reused for the next building. Avoid millions
// of transient object allocations from arbitrary-length JS number lists.
function room(capacity){
 return {capacity,P:new Float32Array(3*capacity),N:new Int8Array(3*capacity),
   C:new Uint8Array(3*capacity),tier:new Uint8Array(capacity*2/3+1),T:new Uint8Array(2*capacity),U:new Float32Array(2*capacity),I:new Uint16Array(2*capacity)}
}
const pool=[]
// About a third of a pixel in the mobile view. Never swap whole façades.
// Bucket every primitive by the thickness across its narrowest dimension.
const bands=[0,.036,.048,.062,.076,.092,.112,.137,.16,.19,.233,.28,.34,.413,.48,.59,.8]
export function drawTo(mesh,pitch){
 const {geometry:geo}=mesh
 const ends=geo.userData.ends
 let d=0
 while(d<bands.length-1&&pitch>=bands[d+1])d++
 geo.drawRange.count=ends[d]
}

// A box is the common case for mullions, masonry, books and furniture.
// Corners are encoded as XYZ bits. Keep order identical to q(), including
// winding, UVs and the exact same distance buckets for every triangle.
const faces='fbrltu'
const corner=[4,5,7,6,1,0,2,3,5,1,3,7,0,4,6,2,6,7,3,2,0,1,5,4]
function drawBox(s,l,r,L,H,a,b,col,t,sides,light){
 if(s.v+24>s.capacity){
  const R=room(Math.max(32,s.capacity*2))
  for(const k of ['P','N','C','T','U','I','tier'])R[k].set(s[k])
  Object.assign(s,R)
 }
 const {P,N,C,T,U,I,tier}=s,rgb=colour(col),f=freq[t]||1,li=round(255*light)
 const w=r-l,h=H-L,d=b-a
 let idx=s.v,i=s.j
 for(let j=0;j<6;j++){
  if(!sides.includes(faces[j]))continue
  const u=j===2||j===3?d:w,v=j>3?d:h
  const area=u*v,mag=Math.sqrt(area*area)
  if(mag<.000001)continue
  const nx=j===2?area:j===3?-area:0,ny=j===4?area:j===5?-area:0,nz=j===0?area:j===1?-area:0
  const x0=round((nx*s.c+nz*s.s)*127/mag),y0=round(ny*127/mag),z0=round((nz*s.c-nx*s.s)*127/mag)
  let n=idx*3,m=idx*2
  for(let k=0;k<4;k++,n+=3,m+=2){
   const code=corner[j*4+k],x=code&1?r:l,y=code&2?H:L,z=code&4?b:a
   P[n]=s.x+s.c*x+s.s*z;P[n+1]=y;P[n+2]=s.z-s.s*x+s.c*z
   C[n]=rgb[0];C[n+1]=rgb[1];C[n+2]=rgb[2]
   N[n]=x0;N[n+1]=y0;N[n+2]=z0
   T[m]=t;T[m+1]=li
   U[m]=(j===2||j===3?-z:x)*f;U[m+1]=(j>3?-z:y)*f
  }
  const thin=mag/Math.sqrt(Math.max(.00000001,u*u+v*v))
  let bucket=0
  while(bucket<bands.length-1&&thin>bands[bucket+1])bucket++
  tier[i/3]=bucket;tier[i/3+1]=bucket
  I[i++]=idx;I[i++]=idx+1;I[i++]=idx+2
  I[i++]=idx;I[i++]=idx+2;I[i++]=idx+3
  idx+=4
 }
 s.v=idx;s.j=i
}
export class Sheet{
 constructor(count=2048){
  let n=pool.findIndex(r=>r.capacity>=count)
  Object.assign(this,n<0?room(count):pool.splice(n,1)[0])
  this.v=0;this.j=0;this.institutional=false;this.lastPattern=0
  this.c=1;this.s=0;this.x=0;this.z=0
 }
 face(x=0,z=0,rot=0){
  this.x=x;this.z=z;this.c=cos(rot);this.s=sin(rot)
  return this
 }
 q(a,b,c,d,col,t=FLAT,uv,light=0){
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
  const i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2]
  const A=v*k-w*j,B=w*i-u*k,C=u*j-v*i
  const L=Math.sqrt(A*A+B*B+C*C)
  if(L<.000001)return
  const nx=round((A*this.c+C*this.s)*127/L),ny=round(B*127/L),nz=round((-A*this.s+C*this.c)*127/L)
  const idx=this.v,ink=colour(col)
  if(idx+4>this.capacity){
   const R=room(this.capacity*2)
   for(const k of ['P','N','C','T','U','I','tier'])R[k].set(this[k])
   Object.assign(this,R)
  }
  const H=abs(B)>abs(C)&&abs(B)>abs(A),V=!H&&abs(A)>abs(C)
  const f=freq[t]||1
  const count=d?4:3
  let n=idx*3,m=idx*2,j0=this.j
  const li=round(255*light)
  for(let k=0;k<count;k++,n+=3,m+=2){
   const p=!k?a:k===1?b:k===2?c:d,X=p[0],Y=p[1],Z=p[2]
   this.P[n]=this.x+this.c*X+this.s*Z;this.P[n+1]=Y;this.P[n+2]=this.z-this.s*X+this.c*Z
   this.N[n]=nx;this.N[n+1]=ny;this.N[n+2]=nz
   this.C[n]=ink[0];this.C[n+1]=ink[1];this.C[n+2]=ink[2]
   this.T[m]=t;this.T[m+1]=li
   this.U[m]=uv?uv[k*2]:(V?-Z:X)*f
   this.U[m+1]=uv?uv[k*2+1]:(H?-Z:Y)*f
  }
  this.I[j0++]=idx;this.I[j0++]=idx+1;this.I[j0++]=idx+2
  if(d){this.I[j0++]=idx;this.I[j0++]=idx+2;this.I[j0++]=idx+3}
  const sA=u*u+v*v+w*w,sB=i*i+j*j+k*k
  const thin=L/Math.sqrt(Math.max(.00000001,sA,sB,(i-u)**2+(j-v)**2+(k-w)**2))
  let bucket=0
  while(bucket<bands.length-1&&thin>bands[bucket+1])bucket++
  this.tier[this.j/3]=bucket;if(d)this.tier[this.j/3+1]=bucket
  this.v+=count;this.j=j0
 }
 panel(x,y,z,w,h,col,t=FLAT,light=0,uv){
  const a=x-w*.5,b=x+w*.5,c=y-h*.5,d=y+h*.5
  if(t===STANDARD){
   // The integer blocks select a faculty's loom. The local 0..1
   // coordinates remain available to the cloth deformation.
   const k=Number.isInteger(uv)?uv:0,X=(k%8)*2,Y=k>=8?2:0
   for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    const u=i/6,v=j/7,r=(i+1)/6,s=(j+1)/7
    this.q([a+u*w,c+v*h,z],[a+r*w,c+v*h,z],[a+r*w,c+s*h,z],[a+u*w,c+s*h,z],
      col,t,[X+u,Y+v,X+r,Y+v,X+r,Y+s,X+u,Y+s],light)
   }
   return
  }
  if(t===WINDOW&&!uv){
   const hash=round(sin((this.x+x)*5.687+(this.z+z)*9.184+y*1.772)*43091.386)&31
   let seed=hash&7
   if((seed&3)===2&&(hash>=18||this.institutional))seed=hash<19?1:5
   if((this.lastPattern&3)===(seed&3))seed=seed%2?4:5
   this.lastPattern=seed
   const left=seed*2
   uv=[left,0,left+1,0,left+1,1,left,1]
  }
  this.q([a,c,z],[b,c,z],[b,d,z],[a,d,z],col,t,uv||full,light)
 }
 box(x,y,z,w,h,d,col,t=FLAT,sides='fblrtu',light=0){
  if(w<.001||d<.001||h<.001)return
  const l=x-w*.5,r=x+w*.5,L=y-h*.5,H=y+h*.5,a=z-d*.5,b=z+d*.5
  if(this.q===Sheet.prototype.q)return drawBox(this,l,r,L,H,a,b,col,t,sides,light)
  const p=[l,L,b],q=[r,L,b],s=[r,H,b],o=[l,H,b],P=[l,L,a],Q=[r,L,a],S=[r,H,a],O=[l,H,a]
  if(sides.includes('f'))this.q(p,q,s,o,col,t,null,light)
  if(sides.includes('b'))this.q(Q,P,O,S,col,t,null,light)
  if(sides.includes('r'))this.q(q,Q,S,s,col,t,null,light)
  if(sides.includes('l'))this.q(P,p,o,O,col,t,null,light)
  if(sides.includes('t'))this.q(o,s,S,O,col,t,null,light)
  if(sides.includes('u'))this.q(P,Q,q,p,col,t,null,light)
 }
 // A quadrilateral prism seen from the front. Points in the X,Y plane.
 cut(a,b,c,d,z,depth,col,t=FLAT,ends=true){
  const l=z-depth/2,r=z+depth/2
  const A=[a[0],a[1],r],B=[b[0],b[1],r],C=[c[0],c[1],r],D=d&&[d[0],d[1],r]
  this.q(A,B,C,D,col,t)
  if(depth<=0)return
  const p=[A[0],A[1],l],q=[B[0],B[1],l],s=[C[0],C[1],l],o=D&&[D[0],D[1],l]
  if(ends)this.q(o||s,o?s:q,o?q:p,o?p:null,col,t)
  this.q(p,q,B,A,col,t);this.q(q,s,C,B,col,t)
  if(o)this.q(s,o,D,C,col,t)
  this.q(o||s,p,A,D||C,col,t)
 }
 bar(x,y,a,b,z,w,d,col,t=FLAT){
  const k=w*.5/(hypot(a-x,b-y)||1),p=(b-y)*k,q=(x-a)*k
  this.cut([x+p,y+q],[a+p,b+q],[a-p,b-q],[x-p,y-q],z,d,col,t,true)
 }
 // Rotationally turned items and pyramidal spires. Closed at top.
 turn(x,y,z,low,high,rise,n,col,t=FLAT,start=0,top=true,light=0){
  const k=2*PI/n
  let p=[x+low*sin(start),y,z+low*cos(start)],q=[x+high*sin(start),y+rise,z+high*cos(start)]
  for(let i=1;i<=n;i++){
   const S=sin(start+k*i),C=cos(start+k*i)
   const u=[x+low*S,y,z+low*C],v=[x+high*S,y+rise,z+high*C]
   this.q(p,u,v,high>.001?q:null,col,t,null,light)
   if(top&&high>.001)this.q([x,y+rise,z],q,v,null,col,t,null,light)
   p=u;q=v
  }
 }
 // Ring and disc in a vertical face. Used on clocks, lunettes & cast crests.
 round(x,y,z,r,inner,col,segments=24,t=FLAT,light=0,from=0,to=2*PI){
  const k=(to-from)/segments
  for(let i=0;i<segments;i++){
   const a=from+i*k,b=a+k,u=cos(a),v=sin(a),U=cos(b),V=sin(b),j=.5*inner/r
   this.q([x+r*u,y+r*v,z],[x+r*U,y+r*V,z],[x+inner*U,y+inner*V,z],inner>.001?[x+inner*u,y+inner*v,z]:null,col,t,
    [.5+.5*u,.5+.5*v,.5+.5*U,.5+.5*V,.5+j*U,.5+j*V,.5+j*u,.5+j*v],light)
  }
 }
 geometry(compact=false,plan=null){
  const {capacity,P,N,C,T:detail,U,I,tier,v,j}=this
  if(v>65535)throw new Error('Exceeded one architectural section')
  if(pool.length<5)pool.push({capacity,P,N,C,T:detail,U,I,tier})
  if(!v)return null
  const geo=new T.BufferGeometry()
  if(compact){
   const packed=new Int16Array(v*3)
   for(let k=0;k<v*3;k++)packed[k]=round(P[k]*512)
   geo.setAttribute('position',new T.BufferAttribute(packed,3))
  }else geo.setAttribute('position',new T.BufferAttribute(P.slice(0,3*v),3))
  geo.setAttribute('normal',new T.BufferAttribute(N.slice(0,3*v),3,true))
  geo.setAttribute('color',new T.BufferAttribute(C.slice(0,3*v),3,true))
  const features=new Uint8Array(v*4),uv=new Int16Array(v*2)
  const W=plan?round(plan.b.w*4):0,D=plan?round(plan.b.d*4):0
  const floors=plan?32*((plan.big?4:0)+plan.upper):0
  for(let i=0,k=0;i<2*v;i+=2,k+=4){
   const mat=detail[i],f=mat===SIGN||mat===VINTAGE?32767:2048
   features[k]=mat+floors;features[k+1]=detail[i+1]
   features[k+2]=W;features[k+3]=D
   uv[i]=round(U[i]*f);uv[i+1]=round(U[i+1]*f)
  }
  geo.setAttribute('detail',new T.BufferAttribute(features,4))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  const sorted=new Uint16Array(j),ends=new Uint32Array(bands.length)
  for(let k=0;k<j/3;k++)ends[tier[k]]+=3
  let cursor=0
  for(let k=bands.length-1;k>=0;k--){const n=ends[k];ends[k]=cursor;cursor+=n}
  for(let k=0;k<j;k+=3){
   const band=tier[k/3],idx=ends[band]
   sorted[idx]=I[k];sorted[idx+1]=I[k+1];sorted[idx+2]=I[k+2];ends[band]+=3
  }
  geo.userData.ends=ends
  geo.setIndex(new T.BufferAttribute(sorted,1))
  geo.computeBoundingSphere()
  return geo
 }
}
export function releaseBench(){pool.length=0}
