// The frustum grazing Wren Library should not submit every finial on the
// unseen west face. Keep each mesh batched, and pack just the selected
// triangles into its index buffer, preserving the original draw order.
// The sun has its own visibility set. Camera culling cannot cut a shadow.
import * as T from '../vendor/three.module.js'
const {min,max,abs,floor}=Math
const clip=new T.Frustum(),screen=new T.Matrix4()
const eye=new T.Vector3()
const address=new Uint16Array(7*16*16*16)
let scratch=new Float32Array(7*900)
let begins=new Uint16Array(900)
function expand(){
 const a=new Float32Array(scratch.length*2),b=new Uint16Array(begins.length*2)
 a.set(scratch);scratch=a
 b.set(begins);begins=b
}
function bin(source,tag,p,d,step){
 address.fill(0)
 let count=0
 for(let q=0,j=0;j<source.length;q++,j+=3){
  const i=source[j]*3,k=source[j+1]*3,h=source[j+2]*3
  const x=p[i],y=p[i+1],z=p[i+2],u=p[k],v=p[k+1],t=p[k+2],a=p[h],b=p[h+1],c=p[h+2]
  const ix=floor((x+u+a)*step),iy=floor((y+v+b)*step),iz=floor((z+t+c)*step)
  // Winding is measured on the final packed positions. The fluttering
  // banners and the shop bells remain two-sided for the CPU and rely on raster culling.
  const paint=d[source[j]*4]&31
  let normal=0
  if(paint!==10&&paint!==19&&paint<22){
   if(x===u&&x===a)normal=(v-y)*(c-z)>(t-z)*(b-y)?1:-1
   else if(y===v&&y===b)normal=(t-z)*(a-x)>(u-x)*(c-z)?2:-2
   else if(z===t&&z===c)normal=(u-x)*(b-y)>(v-y)*(a-x)?3:-3
  }
  // Coordinates fit in the same signed 64 metre cube as the fixed-point
  // geometry. A small grid avoids allocating and hashing a key per face.
  const key=(((ix+8)*16+iy+8)*16+iz+8)*7+normal+3
  let addr=address[key]
  if(!addr){
   addr=address[key]=++count
   if(count*7>scratch.length)expand()
   const j=(addr-1)*7
   scratch[j]=scratch[j+3]=x
   scratch[j+1]=scratch[j+4]=y
   scratch[j+2]=scratch[j+5]=z
   scratch[j+6]=normal
   begins[addr-1]=q
  }
  tag[q]=addr-1
  const k0=(addr-1)*7
  scratch[k0]=min(scratch[k0],x,u,a)
  scratch[k0+1]=min(scratch[k0+1],y,v,b)
  scratch[k0+2]=min(scratch[k0+2],z,t,c)
  scratch[k0+3]=max(scratch[k0+3],x,u,a)
  scratch[k0+4]=max(scratch[k0+4],y,v,b)
  scratch[k0+5]=max(scratch[k0+5],z,t,c)
 }
 return count
}
function book(mesh){
 const geo=mesh.geometry,attr=geo.attributes
 const p=attr.position.array,d=attr.detail.array
 const source=geo.index.array
 const tag=new Uint16Array(source.length/3)
 const step=mesh.scale.x/(9*3)
 const pad=(mesh.name.startsWith('bell ')?1.337:.236)/mesh.scale.x
 const count=bin(source,tag,p,d,step)
 const first=begins.slice(0,count)
 const data=scratch.slice(0,count*7)
 for(let j=0;j<data.length;j+=7){
  data[j]-=pad;data[j+1]-=pad;data[j+2]-=pad
  data[j+3]+=pad;data[j+4]+=pad;data[j+5]+=pad
 }
 // Two disjoint ranges in a single buffer allow static viewpoints to
 // reuse both orders without any memory traffic between passes.
 const main=mesh.userData.shell
 const stream=new Uint16Array(source.length*(main?2:1))
 const attrIndex=new T.BufferAttribute(stream,1).setUsage(T.DynamicDrawUsage)
 const pass=offset=>({
  offset,seen:new Uint8Array(count),length:0,cut:0,side:3,matrix:new T.Matrix4(),
  prefix:new Uint16Array(1+Math.ceil(source.length/192))
 })
 geo.userData.original=source
 geo.setIndex(attrIndex)
 return {source,stream,tag,data,first,inverse:mesh.matrixWorld.clone().invert(),color:pass(0),depth:main?pass(source.length):null,restore:source.length}
}
// The selected sets often differ by one thin detail or just a few of
// the farthest rows. Keep a prefix count for every 64 input triangles.
// Repack only from the first invalid block, and never upload a static one.
function update(data,first,seen,side,orthogonal,cut){
 let dirty=cut
 for(let i=0,j=0;j<data.length;i++,j+=7){
  const axis=data[j+6]*side
  let ok=1
  if(axis!==0){
   const k=abs(axis)-1,d=k===0?eye.x:k===1?eye.y:eye.z
   if(orthogonal?axis*d<-.0001:axis>0?d<data[j+k]:d>data[j+k+3])ok=0
  }
  if(ok){
   for(let n=0;n<6;n++){
    const p=clip.planes[n],{x,y,z}=p.normal
    if(x*data[j+(x>0?3:0)]+y*data[j+(y>0?4:1)]+z*data[j+(z>0?5:2)]+p.constant<0){ok=0;break}
   }
  }
  if(seen[i]!==ok){seen[i]=ok;dirty=min(dirty,first[i]*3)}
 }
 return dirty
}
function pack(index,set,source,stream,tag,cut,dirty){
 const {prefix,seen,offset}=set
 const block=floor(dirty/192)
 const start=offset+prefix[block]*3
 let out=start
 for(let i=block*64,j=i*3;j<cut;i++,j+=3){
  if((i&63)===0)prefix[i>>6]=(out-offset)/3
  if(!seen[tag[i]])continue
  stream[out++]=source[j];stream[out++]=source[j+1];stream[out++]=source[j+2]
 }
 if(cut%192===0)prefix[cut/192]=(out-offset)/3
 set.length=out-offset
 if(out>start&&dirty<cut){
  index.clearUpdateRanges()
  index.addUpdateRange(start,out-start)
  index.needsUpdate=true
 }
 set.cut=cut
}
function select(mesh,camera,material,shadow){
 const geo=mesh.geometry
 const rows=mesh.userData.regions??=book(mesh)
 const set=shadow?rows.depth:rows.color
 const cut=rows.restore=min(geo.drawRange.count,rows.source.length)
 screen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 screen.multiply(mesh.matrixWorld)
 const side=material.side===T.DoubleSide?0:material.side===T.BackSide?-1:1
 let dirty=min(set.cut,cut)
 if(set.side!==side||!set.matrix.equals(screen)){
  set.side=side;set.matrix.copy(screen)
  clip.setFromProjectionMatrix(screen)
  const ortho=camera.isOrthographicCamera
  if(ortho)eye.setFromMatrixColumn(camera.matrixWorld,2).transformDirection(rows.inverse)
  else eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(rows.inverse)
  dirty=update(rows.data,rows.first,set.seen,side,ortho,dirty)
 }
 if(dirty<cut||cut!==set.cut)pack(geo.index,set,rows.source,rows.stream,rows.tag,cut,dirty)
 geo.setDrawRange(set.offset,set.length)
}
function color(renderer,scene,camera,geo,mat){select(this,camera,mat,false)}
function depth(renderer,obj,camera,light,geo,mat){select(this,light,mat,true)}
function restore(){this.geometry.setDrawRange(0,this.userData.regions.restore)}
export function sections(mesh,shadow){
 if(mesh.geometry.index.count<1494)return
 mesh.userData.shell=shadow
 mesh.onBeforeRender=color
 mesh.onAfterRender=restore
 if(shadow){
  mesh.onBeforeShadow=depth
  mesh.onAfterShadow=restore
 }
}
