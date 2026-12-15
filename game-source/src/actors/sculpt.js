// Hand-built sections. Each part lives in its joint's own coordinate frame.
// The rigid influences share one skin draw for the entire articulated model.
import * as T from '../vendor/three.module.js'
export const {sin,cos,abs,PI,min,max,sqrt,atan2,hypot}=Math
export const tau=PI*2,up=new T.Vector3(0,1,0)
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
export const mix=(x,y,t)=>x+(y-x)*t
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const between=(a,b,t)=>vec().lerpVectors(a,b,t)
export function hash(n){
 n|=0;n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b)
 return (n^n>>>16)>>>0
}
export function random(n){
 let i=n|0
 return ()=>hash(i+=0x9e3779b9)/4294967296
}
const colours=new Map()
function ink(i){
 if(typeof i==='object')return i
 if(!colours.has(i))colours.set(i,new T.Color(i))
 return colours.get(i)
}
export const tint=(i,s)=>ink(i).clone().multiplyScalar(s)
export const blend=(a,b,s)=>ink(a).clone().lerp(ink(b),s)
const point=vec(),normal=vec(),delta=vec()
const circle=new Map()
function ring(n,k){
 const key=n*100+k
 let c=circle.get(key)
 if(c)return c
 c=[]
 const power=x=>Math.sign(x)*Math.pow(abs(x),2/k)
 for(let j=0;j<n;j++){
   const a=j*tau/n,x=power(cos(a)),z=power(sin(a))
   const nx=Math.sign(x)*Math.pow(abs(x),k-1),nz=Math.sign(z)*Math.pow(abs(z),k-1)
   c.push([x,z,nx,nz])
 }
 circle.set(key,c)
 return c
}
const axisZ=vec(0,0,1),trans=new T.Matrix4()
const uvOff=(x,y,z)=>x*2.31+y*3.47+z*5.95
export class Sculpt{
 constructor(lod=0){
   this.lod=lod
   this.col=[];this.v=[];this.n=[];this.index=[];this.joints=[];this.uv=[]
   this.id=0
   this.matrix=new T.Matrix4()
 }
 joint(id){this.id=id;return this}
 at(x,y,z,rotation,fn){
   const prev=this.matrix
   const q=rotation?.isQuaternion?rotation:rotation?new T.Quaternion().setFromEuler(new T.Euler(...rotation)):new T.Quaternion()
   this.matrix=prev.clone().multiply(trans.makeRotationFromQuaternion(q).setPosition(x,y,z))
   fn()
   this.matrix=prev
 }
 pt(x,y,z,nx,ny,nz,colour,light=1){
   const p=point.set(x,y,z).applyMatrix4(this.matrix)
   const n=normal.set(nx,ny,nz).transformDirection(this.matrix)
   this.v.push(p.x,p.y,p.z)
   this.n.push(Math.round(32767*n.x),Math.round(32767*n.y),Math.round(32767*n.z))
   const c=ink(this.paint?this.paint(x,y,z,colour,light):colour)
   light*=65535
   this.col.push(clamp(c.r*light+.5,0,65535),clamp(c.g*light+.5,0,65535),clamp(c.b*light+.5,0,65535))
   this.joints.push(this.id,0,0,0)
   this.uv.push((p.x+.48*p.z)*8.1+this.id*.14,(p.y-.61*p.z)*8.1)
 }
 // rows from bottom to top, each [height, x radius, z radius, dz, dx, multiplier, tint]
 section(x,y,z,colour,rows,sides=12,k=2){
   const nr=rows.length,arc=ring(sides,k)
   for(let i=0;i<nr;i++){
     const [dy,rx,rz=rx,oz=0,ox=0,mul=1,c=colour]=rows[i]
     const a=rows[max(i-1,0)],b=rows[min(i+1,nr-1)]
     const vx=b[1]-a[1],vy=b[0]-a[0],vz=(b[2]??b[1])-(a[2]??a[1])
     const dx=(b[4]||0)-(a[4]||0),dz=(b[3]||0)-(a[3]||0)
     const base=this.v.length/3
     for(let j=0;j<sides;j++){
       const [u,v,g,h]=arc[j]
       const nx=g*max(rz,.00001),nz=h*max(rx,.00001)
       this.pt(x+ox+rx*u,y+dy,z+oz+rz*v,nx*vy,-((vx*u+dx)*nx+(vz*v+dz)*nz),nz*vy,c,mul)
       if(i){
         const a=base+j,b=base+(j+1)%sides
         this.index.push(a-sides,a,b,a-sides,b,b-sides)
       }
     }
   }
 }
 oval(x,y,z,rx,ry,rz,c,n=9,r=max(4,Math.round(n*.58)),k=2){
   const rows=[]
   for(let i=0;i<=r;i++){
     const a=(i/r-.5)*PI,s=cos(a)
     rows.push([ry*sin(a),rx*s,rz*s,0,0,.95+.05*sin(a)])
   }
   this.section(x,y,z,c,rows,n,k)
 }
 block(x,y,z,w,h,d,c,bevel=.01,n=12,k=6){
   const a=w/2,b=h/2,f=d/2,u=min(bevel,b*.49,a*.99,f*.99)
   this.section(x,y,z,c,[[-b,0,0],[-b,a-u,f-u],[-b+u,a,f],[b-u,a,f],[b,a-u,f-u],[b,0,0]],n,k)
 }
 // Round tubing, optionally tapering toward point b. Oriented normal along +Y.
 rod(a,b,r,c,n=6,r2=r,closed=false){
   delta.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
   const len=delta.length()
   if(len<1e-7)return
   const q=new T.Quaternion().setFromUnitVectors(up,delta.divideScalar(len))
   this.at(...a,q,()=>{
     const rows=closed?[[0,0],[0,r*.96],[r*.09,r],[len-r2*.09,r2],[len,r2*.96],[len,0]]:[[0,r],[len,r2]]
     this.section(0,0,0,c,rows,n)
   })
 }
 // Mitered curved tubing. Cross sections follow the tangent, allowing varying radius.
 pipe(points,r,c,n=6,ref=axisZ){
   const arc=ring(n,2),t=vec(),w=vec(),h=vec(),p=vec()
   const last=points.length-1
   for(let i=0;i<=last;i++){
     const [x,y,z,a=r]=points[i],u=points[max(0,i-1)],v=points[min(last,i+1)]
     t.set(v[0]-u[0],v[1]-u[1],v[2]-u[2]).normalize()
     if(!i){
       h.crossVectors(ref,t)
       if(h.lengthSq()<.0001)h.crossVectors(up,t)
     }else h.crossVectors(w,t)
     h.normalize();w.crossVectors(t,h).normalize()
     const base=this.v.length/3
     for(let j=0;j<n;j++){
       const [ax,az]=arc[j]
       p.copy(w).multiplyScalar(ax).addScaledVector(h,az)
       this.pt(x+a*p.x,y+a*p.y,z+a*p.z,p.x,p.y,p.z,c)
       if(i){
         const a=base+j,b=base+(j+1)%n
         this.index.push(a-n,a,b,a-n,b,b-n)
       }
     }
   }
 }
 // A tyre, ring, hand grip or chain wheel rotating around local +X.
 ring(x,y,z,R,r,c,n=32,m=6,start=0,extent=tau,ratio=1){
   const arc=ring(m,2)
   for(let i=0;i<=n;i++){
     const a=start+i/n*extent,s=sin(a),q=cos(a),base=this.v.length/3
     for(let j=0;j<m;j++){
       const [u,v]=arc[j]
       this.pt(x+r*u*ratio,y+(R+r*v)*q,z+(R+r*v)*s,u/ratio,v*q,v*s,c)
       if(i){
         const a=base+j,b=base+(j+1)%m
         if(extent>0)this.index.push(a-m,b,a,a-m,b-m,b)
         else this.index.push(a-m,a,b,a-m,b,b-m)
       }
     }
   }
 }
 finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(this.v,3))
   g.setAttribute('normal',new T.Int16BufferAttribute(this.n,3,true))
   g.setAttribute('color',new T.Uint16BufferAttribute(this.col,3,true))
   g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
   g.setAttribute('skinIndex',new T.Uint8BufferAttribute(this.joints,4))
   const weights=new Uint8Array(this.joints.length)
   for(let i=0;i<weights.length;i+=4)weights[i]=255
   g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
   g.setIndex(this.index)
   g.computeBoundingBox();g.computeBoundingSphere()
   return g
 }
}
// Working memory for the small library of immutable cast and bicycle
// templates. Reuse the typed channels between builds instead of growing
// and copying six JS number arrays whenever a new student walks into view.
// All pieces have exactly one rigid influence. WebGL fills unused joint
// channels from its attribute defaults and their weights are zero.
let arena
class Channels{
 constructor(n=16384){
   this.count=n
   this.v=new Float32Array(n*3)
   this.normal=new Int16Array(n*3)
   this.colour=new Uint16Array(n*3)
   this.uv=new Float32Array(n*2)
   this.joint=new Uint8Array(n)
   this.index=new Uint16Array(n*6)
   const weights=new Uint8Array(n*4)
   for(let i=0;i<weights.length;i+=4)weights[i]=255
   this.weights=new T.BufferAttribute(weights,4,true)
 }
 grow(){
   const fresh=new Channels(this.count*2)
   for(const k of ['v','normal','colour','uv','joint','index'])fresh[k].set(this[k])
   return fresh
 }
}
class Faces{
 constructor(){this.length=0}
 push(a,b,c,d,e,f){
   const k=this.length
   if(k+6>arena.index.length)arena=arena.grow()
   const idx=arena.index
   idx[k]=a;idx[k+1]=b;idx[k+2]=c
   if(d!=null){
     idx[k+3]=d;idx[k+4]=e;idx[k+5]=f
     this.length=k+6
   }else this.length=k+3
 }
}
export class Template extends Sculpt{
 constructor(lod,textured){
   super(lod)
   arena??=new Channels()
   this.index=new Faces()
   this.textured=textured
   this.v={length:0}
 }
 pt(x,y,z,nx,ny,nz,colour,light=1){
   const k=this.v.length,i=k/3
   if(i>=arena.count)arena=arena.grow()
   const a=arena,m=this.matrix.elements
   const u=m[0]*x+m[4]*y+m[8]*z+m[12],v=m[1]*x+m[5]*y+m[9]*z+m[13],w=m[2]*x+m[6]*y+m[10]*z+m[14]
   a.v[k]=u;a.v[k+1]=v;a.v[k+2]=w
   this.v.length=k+3
   const n=normal.set(nx,ny,nz).transformDirection(this.matrix)
   a.normal[k]=Math.round(32767*n.x);a.normal[k+1]=Math.round(32767*n.y);a.normal[k+2]=Math.round(32767*n.z)
   const c=ink(this.paint?this.paint(x,y,z,colour,light):colour)
   light*=65535
   a.colour[k]=clamp(c.r*light+.5,0,65535);a.colour[k+1]=clamp(c.g*light+.5,0,65535);a.colour[k+2]=clamp(c.b*light+.5,0,65535)
   a.joint[i]=this.id
   if(this.textured){
     a.uv[2*i]=(u+.48*w)*8.1+this.id*.14
     a.uv[2*i+1]=(v-.61*w)*8.1
   }
 }
 finish(){
   const g=new T.BufferGeometry(),a=arena,k=this.v.length,n=k/3
   g.setAttribute('position',new T.BufferAttribute(a.v.slice(0,k),3))
   g.setAttribute('normal',new T.BufferAttribute(a.normal.slice(0,k),3,true))
   g.setAttribute('color',new T.BufferAttribute(a.colour.slice(0,k),3,true))
   if(this.textured)g.setAttribute('uv',new T.BufferAttribute(a.uv.slice(0,n*2),2))
   g.setAttribute('skinIndex',new T.BufferAttribute(a.joint.slice(0,n),1))
   g.setAttribute('skinWeight',a.weights)
   g.setIndex(new T.BufferAttribute(a.index.slice(0,this.index.length),1))
   // The rig sets a fixed animated bound across all levels of detail.
   return g
 }
}
let fibre,metal,far
// Warm reflected light with the local clothing and skin colour preserved.
// Each pooled rig reuses a scalar for each of its two materials. All
// residents still share the same shader and the same cloth texture.
function underLamp(mat){
 const lit=mat.clone(),power={value:1}
 lit.onBeforeCompile=shader=>{
   shader.uniforms.glowLevel=power
   shader.fragmentShader='uniform float glowLevel;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float bounce=.82+.17*normal.y+.10*abs(normal.x);
     outgoingLight+=diffuseColor.rgb*vec3(.398,.277,.2)*bounce*glowLevel;
     #include <opaque_fragment>
   `)
 }
 lit.customProgramCacheKey=()=> 'bellwether-lamplight'
 return {lit,power}
}
function cloth(){
 if(fibre)return fibre
 const randomizer=random(6433),n=64,noise=new Uint8Array(4*n*n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=(x+n*y)*4
   const twill=((x+y)%6<3?1:-1)*((x&1)===0?11:-11)
   const v=clamp(234+27*(randomizer()-.5)+twill,0,255)
   noise[i]=noise[i+1]=noise[i+2]=v;noise[i+3]=255
 }
 const map=new T.DataTexture(noise,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter;map.needsUpdate=true
 fibre=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.84})
 return fibre
}
// Residents stay in their pool while off camera. Three still walks every
// invisible skeleton in scene.updateMatrixWorld(). Skip that work only on
// pooled roots. Explicit getWorldPosition() continues through updateWorldMatrix.
function updateVisible(force){
 if(this.visible)T.Group.prototype.updateMatrixWorld.call(this,force)
}
export function skin(geometry,count,colourType='cloth',pooled=false){
 let material=colourType==='cloth'?cloth():(metal??=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.1}))
 const root=new T.Group(),mesh=new T.SkinnedMesh(geometry,material)
 if(pooled)root.updateMatrixWorld=updateVisible
 const bones=Array.from({length:count},()=>new T.Bone())
 mesh.add(...bones)
 mesh.boundingSphere=new T.Sphere(vec(0,.85,0),1.7)
 mesh.boundingBox=new T.Box3(vec(-1.15,-.48,-1.18),vec(1.15,2.3,1.17))
 mesh.bind(new T.Skeleton(bones))
 mesh.castShadow=mesh.receiveShadow=true
 root.add(mesh)
 let base=material,warm=null,strength=0
 function light(){
   if(strength<.001){mesh.material=base;return}
   warm??=new Map()
   if(!warm.has(base))warm.set(base,underLamp(base))
   const beam=warm.get(base)
   beam.power.value=strength
   mesh.material=beam.lit
 }
 function setLamp(enabled,pool=0){
   const next=enabled?1:clamp(pool||0)
   if(strength===next)return
   strength=next
   light()
 }
 function setGeometry(geometry,near){
   base=near?material:(far??=new T.MeshLambertMaterial({vertexColors:true}))
   light()
   mesh.geometry=geometry;mesh.castShadow=mesh.receiveShadow=near
 }
 function dispose(){
   if(warm)for(const a of warm.values())a.lit.dispose()
   mesh.skeleton.dispose()
   root.removeFromParent()
 }
 return {root,mesh,bones,setGeometry,setLamp,dispose}
}
