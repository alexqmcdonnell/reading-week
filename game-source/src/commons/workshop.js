import {fixedChannels} from '../residency.js'
// Bellwether metal shop. Fabricate in metres. The person approaching
// a sign stands in front of it, on the local -Z side.
import * as T from '../vendor/three.module.js'
const {sin,cos,sqrt,abs,min,max,floor,hypot,PI}=Math,tau=2*PI
export const colours={
  spruce:0x103f3d,port:0x902f36,honey:0xffbd35,cream:0xfff2d3,teal:0x206963,
  blue:0x2a5462,black:0x223434,iron:0x293839,shade:0x11262a,
  brass:0xc4984e,bright:0xe5bc71,copper:0x528876,ink:0x182c31,
  mahogany:0x713f29,oak:0xa8673e,cedar:0xbd7246,walnut:0x6a3f2c,
  binding:0x4d332d,linen:0xf8ddaa,sky:0x7faec6,red:0xc83830
}
const table=new Map()
const chan=c=>min(65535,Math.fround(c)*65535+.5)|0
const packed=k=>Math.round(Math.fround(k)*2048)
function pigment(key){
  let c=table.get(key)
  if(!c){
    const clr=new T.Color(key)
    c=[chan(clr.r),chan(clr.g),chan(clr.b)];table.set(key,c)
  }
  return c
}
export function offset(x,z,yaw,u,v){
  const c=cos(yaw),s=sin(yaw)
  return [x+u*c-v*s,z+u*s+v*c]
}
function ring(n){
  let a=ring.cache.get(n)
  if(!a){
    a=Array.from({length:n},(_,i)=>[cos(i*tau/n),sin(i*tau/n)])
    ring.cache.set(n,a)
  }
  return a
}
ring.cache=new Map()
const sides=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,4,7,3],[1,2,6,5]]
const cube=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]
function unit(x,y,z){
  const w=1/(sqrt(x*x+y*y+z*z)||1)
  return [x*w,y*w,z*w]
}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function tangent(A,B){
  const n=unit(B[0]-A[0],B[1]-A[1],B[2]-A[2])
  const t=abs(n[1])>.99?unit(n[1],-n[0],0):unit(n[2],0,-n[0])
  const b=cross(t,n)
  return [t,b]
}
function shift(p,a,t,x,b,z){
  p[0]=a[0]+t[0]*x+b[0]*z
  p[1]=a[1]+t[1]*x+b[1]*z
  p[2]=a[2]+t[2]*x+b[2]*z
}
const stencilUV=(id,u,v)=>[((id&7)+.02+u*.96)/8,((id>>3)+.02+v*.96)/8]
export class Workshop{
  // The source and uploaded mesh share their packed storage. Writing
  // in the final layout avoids a second full float mesh during startup.
  constructor(estimate=4096){
    this.vertexCount=this.length=0
    this.entries=[];this.inView=[]
    this.normal=[0,0,0]
    // Outline scratch belongs to a single call. Shape builders consume
    // all points before handing control to the next prop.
    this.rings=Array.from({length:2},()=>Array.from({length:36},()=>[0,0,0]))
    this.allocate(estimate)
    this.entry=null
    this.position(0,0,0,0)
  }
  allocate(capacity){
    const copy=(Type,n,source)=>{
      const a=new Type(n)
      if(source)a.set(source)
      return a
    }
    this.size=capacity
    this.xyz=copy(Float32Array,capacity*3,this.xyz)
    this.nrm=copy(Int8Array,capacity*3,this.nrm)
    this.rgb=copy(Uint16Array,capacity*3,this.rgb)
    this.finish=copy(Int16Array,capacity*3,this.finish)
    this.faces=copy(Uint32Array,Math.ceil(capacity*1.59),this.faces)
  }
  reserve(){
    if(this.vertexCount+24<this.size&&this.length+36<this.faces.length)return
    this.allocate(this.size*2)
  }
  position(x,y,z,yaw=0){
    this.x=x;this.y=y;this.z=z;this.yaw=yaw
    this.c=cos(yaw);this.s=sin(yaw)
    return this
  }
  world(u,v){return [this.x+this.c*u-this.s*v,this.z+this.s*u+this.c*v]}
  at(x,y,z,yaw=0,range=70,span=2,name='commons'){
    this.close()
    this.position(x,y,z,yaw)
    this.entry={x,y,z,r:span,range,first:this.length,name,count:0}
    return this
  }
  limit(range,span){
    if(!this.entry)return
    const e=this.entry
    this.close()
    this.entry={...e,r:span??e.r,range,first:this.length}
    return this
  }
  close(){
    if(this.entry&&this.length>this.entry.first){
      this.entry.count=this.length-this.entry.first
      this.entries.push(this.entry)
    }
    this.entry=null
  }
  shade(n){
    const a=this.normal
    a[0]=Math.fround(n[0]*this.c-n[2]*this.s)*127|0
    a[1]=Math.fround(n[1])*127|0
    a[2]=Math.fround(n[0]*this.s+n[2]*this.c)*127|0
  }
  vertex(p,n,f,uv,k){
    this.shade(n)
    this.corner(p,[chan(f[0]),chan(f[1]),chan(f[2])],uv,k)
  }
  corner(p,f,uv,k){
    const i=this.vertexCount++*3,a=this.xyz,b=this.nrm,c=this.rgb,d=this.finish,n=this.normal
    a[i]=this.x+p[0]*this.c-p[2]*this.s
    a[i+1]=this.y+p[1]
    a[i+2]=this.z+p[0]*this.s+p[2]*this.c
    b[i]=n[0];b[i+1]=n[1];b[i+2]=n[2]
    c[i]=f[0];c[i+1]=f[1];c[i+2]=f[2]
    d[i]=uv?Math.round(Math.fround(uv[0])*32767):-32767
    d[i+1]=uv?Math.round(Math.fround(uv[1])*32767):-32767
    d[i+2]=packed(k)
  }
  q(a,b,c,d,col,finish=0,tile=-1,uv){
    this.reserve()
    const A=b[0]-a[0],B=b[1]-a[1],C=b[2]-a[2],D=c[0]-a[0],E=c[1]-a[1],F=c[2]-a[2]
    const nx=B*F-C*E,ny=C*D-A*F,nz=A*E-B*D,f=pigment(col)
    const i=this.vertexCount
    const per=Array.isArray(finish)
    if(tile<0&&!per){
      // Most of the model consists of flat facets. Transform their
      // normal once, apply the same pigment, and avoid temporary UVs.
      const q=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
      const sn=this.s, cs=this.c
      const x=Math.fround(nx*q*cs-nz*q*sn)*127|0
      const y=Math.fround(ny*q)*127|0
      const z=Math.fround(nx*q*sn+nz*q*cs)*127|0
      const coat=packed(finish)
      const pos=this.xyz,nor=this.nrm,rgb=this.rgb,paint=this.finish
      const count=d?4:3
      const X=this.x,Y=this.y,Z=this.z
      const r=f[0],v=f[1],t=f[2]
      for(let j=0,k=i*3;j<count;j++,k+=3){
        const p=j<2?(j?b:a):j===2?c:d
        pos[k]=X+p[0]*cs-p[2]*sn
        pos[k+1]=Y+p[1]
        pos[k+2]=Z+p[0]*sn+p[2]*cs
        nor[k]=x;nor[k+1]=y;nor[k+2]=z
        rgb[k]=r;rgb[k+1]=v;rgb[k+2]=t
        paint[k]=-32767;paint[k+1]=-32767;paint[k+2]=coat
      }
      this.vertexCount+=count
    }else{
      this.shade(unit(nx,ny,nz))
      const u=tile<0?null:uv||[[0,0],[1,0],[1,1],[0,1]]
      this.corner(a,f,u&&stencilUV(tile,...u[0]),per?finish[0]:finish)
      this.corner(b,f,u&&stencilUV(tile,...u[1]),per?finish[1]:finish)
      this.corner(c,f,u&&stencilUV(tile,...u[2]),per?finish[2]:finish)
      if(d)this.corner(d,f,u&&stencilUV(tile,...u[3]),per?finish[3]:finish)
    }
    const idx=this.faces
    idx[this.length++]=i;idx[this.length++]=i+1;idx[this.length++]=i+2
    if(d){
      idx[this.length++]=i;idx[this.length++]=i+2;idx[this.length++]=i+3
    }
  }
  box(x,y,z,width,height,depth,col,yaw=0,tilt=0,bank=0,finish=0){
    const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt),cb=cos(bank),sb=sin(bank)
    const p=this.rings[0]
    for(let i=0;i<8;i++){
      const v0=cube[i],corner=p[i]
      const u=v0[0]*width*.5,v=v0[1]*height*.5,w=v0[2]*depth*.5
      const X=u*cb-v*sb,Y=v*cb+u*sb,Z=w*ct+Y*st
      corner[0]=x+X*cy-Z*sy;corner[1]=y+Y*ct-w*st;corner[2]=z+X*sy+Z*cy
    }
    for(const s of sides)this.q(p[s[0]],p[s[1]],p[s[2]],p[s[3]],col,finish)
  }
  beam(a,b,width,depth,col,finish=0){
    const [t,z]=tangent(a,b),w=width*.5,d=depth*.5
    const p=this.rings[0]
    for(let i=0;i<8;i++){
      const s=cube[i]
      shift(p[i],s[1]<0?a:b,t,s[0]*w,z,s[2]*d)
    }
    for(const s of sides)this.q(p[s[0]],p[s[1]],p[s[2]],p[s[3]],col,finish)
  }
  rod(a,b,r,R,col,n=7,cap=true,finish=0){
    const [t,z]=tangent(a,b)
    const arc=ring(n)
    const p=this.rings[0],q=this.rings[1]
    while(p.length<n){p.push([0,0,0]);q.push([0,0,0])}
    for(let i=0;i<n;i++){
      const v=arc[i]
      shift(p[i],a,t,v[0]*r,z,v[1]*r)
      shift(q[i],b,t,v[0]*R,z,v[1]*R)
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      if(R>.0001&&r>.0001)this.q(p[i],q[i],q[j],p[j],col,finish)
      else if(R>.0001)this.q(a,q[i],q[j],null,col,finish)
      else this.q(p[i],b,p[j],null,col,finish)
      if(cap&&i&&j){
        if(R>.0001)this.q(q[0],q[j],q[i],null,col,finish)
        if(r>.0001)this.q(p[0],p[i],p[j],null,col,finish)
      }
    }
  }
  post(x,y,z,height,r,R,col,n=8,cap=true,finish=0){
    if(height<=0||n>36){
      this.rod([x,y,z],[x,y+height,z],r,R,col,n,cap,finish);return
    }
    const p=this.rings[0],q=this.rings[1],arc=ring(n)
    for(let i=0;i<n;i++){
      const a=p[i],b=q[i],v=arc[i]
      a[0]=x+v[0]*r;a[1]=y;a[2]=z+v[1]*r
      b[0]=x+v[0]*R;b[1]=y+height;b[2]=z+v[1]*R
    }
    for(let i=0;i<n;i++){
      const j=i===n-1?0:i+1
      if(R>.0001&&r>.0001)this.q(p[i],q[i],q[j],p[j],col,finish)
      else if(R>.0001)this.q(p[0],q[i],q[j],null,col,finish)
      else this.q(p[i],q[0],p[j],null,col,finish)
      if(cap&&i&&j){
        if(R>.0001)this.q(q[0],q[j],q[i],null,col,finish)
        if(r>.0001)this.q(p[0],p[i],p[j],null,col,finish)
      }
    }
  }
  turn(x,y,z,profile,col,n=8,finish=0){
    // Lathe profile as [height,radius,optional colour for next band].
    for(let i=0;i<profile.length-1;i++){
      const a=profile[i],b=profile[i+1]
      this.post(x,y+a[0],z,b[0]-a[0],a[1],b[1],a[2]??col,n,false,finish)
    }
  }
  ball(x,y,z,r,h,col,n=7,finish=0){
    this.turn(x,y,z,[[-h,0],[-.59*h,.82*r],[.05*h,r],[.7*h,.74*r],[h,0]],col,n,finish)
  }
  plate(x,y,z,w,h,tile,yaw=0,finish=0,col=0xffffff){
    const a=cos(yaw)*w*.5,b=sin(yaw)*w*.5,u=y+h*.5,v=y-h*.5
    this.q([x+a,u,z+b],[x-a,u,z-b],[x-a,v,z-b],[x+a,v,z+b],col,finish,tile)
  }
  stencil(x,y,z,w,d,tile,angle=0,finish=0,col=0xffffff){
    const c=cos(angle),s=sin(angle),P=(a,b)=>[x+.5*(a*w*c-b*d*s),y,z+.5*(a*w*s+b*d*c)]
    this.q(P(1,1),P(-1,1),P(-1,-1),P(1,-1),col,finish,tile)
  }
  mount(g,material,label,shadow=true,reach=1){
    this.close()
    const count=this.vertexCount
    if(!count)return ()=>{}
    const geom=new T.BufferGeometry()
    const strip=a=>a.length>count*3.28?a.slice(0,count*3):a.subarray(0,count*3)
    const pos=strip(this.xyz),nor=strip(this.nrm),colours=strip(this.rgb),paint=strip(this.finish)
    geom.setAttribute('position',new T.BufferAttribute(pos,3))
    geom.setAttribute('normal',new T.BufferAttribute(nor,3,true))
    geom.setAttribute('color',new T.BufferAttribute(colours,3,true))
    geom.setAttribute('finish',new T.BufferAttribute(paint,3,true))
    const Type=count>65534?Uint32Array:Uint16Array
    const faces=Type===Uint32Array&&this.faces.length<this.length*1.21
      ?this.faces.subarray(0,this.length):new Type(this.faces.subarray(0,this.length))
    const dest=new Type(this.length)
    const index=new T.BufferAttribute(dest,1).setUsage(T.DynamicDrawUsage)
    geom.setIndex(index);geom.setDrawRange(0,0)
    if(g.reloadOnRestore)fixedChannels(geom,'position','normal','color','finish')
    this.xyz=this.nrm=this.rgb=this.finish=this.faces=null
    const mesh=new T.Mesh(geom,material)
    mesh.castShadow=shadow;mesh.receiveShadow=true
    mesh.matrixAutoUpdate=false;mesh.frustumCulled=false
    mesh.name=label;mesh.renderOrder=2;g.scene.add(mesh)
    const entries=this.entries
    let initial=true,end=0
    const update=(eye,frustum,q,sphere)=>{
      let n=0,changed=initial
      for(const t of entries){
        const a=t.x-eye.x,b=t.y-eye.y,c=t.z-eye.z
        const d=a*a+b*b+c*c
        const allowed=t.range*reach*q+t.r
        let show=d<allowed*allowed
        if(show&&(!shadow||d>2209)){
          sphere.center.set(t.x,t.y,t.z)
          sphere.radius=t.r+1.4
          show=frustum.intersectsSphere(sphere)
        }
        if(t.show!==show){changed=true;t.show=show}
        if(!show)continue
        if(changed)dest.set(faces.subarray(t.first,t.first+t.count),n)
        n+=t.count
      }
      initial=false;mesh.visible=n>0
      if(changed||n!==end){
        geom.setDrawRange(0,n)
        index.clearUpdateRanges()
        if(n){index.addUpdateRange(0,n);index.needsUpdate=true}
        end=n
      }
    }
    update.mesh=mesh
    return update
  }
}
