import * as T from '../vendor/three.module.js'
import {specimens} from './reef/forms.js'
import {relief} from './reef/lee.js'
import {galleries} from './reef/sites.js'
import {palette} from './reef/light.js'
import {tile,postscript,width} from './reef/garden.js'
import {clamp} from '../shore.js'
const {floor,abs,min,max,sqrt}=Math
const ids=['granite','diabase','shelf','bandedIron','','wildCelery','pondweed','stonewort','milfoil']
function bed(form,limit,mat,root){
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(form.pos,3))
 geo.setAttribute('mineral',new T.BufferAttribute(form.ink,3,true))
 const varying=name=>{
   const attr=new T.InstancedBufferAttribute(new Float32Array(4*limit),4)
   geo.setAttribute(name,attr.setUsage(T.DynamicDrawUsage))
   return attr
 }
 const A=varying('anchor'),S=varying('measure'),W=varying('wash')
 const mesh=new T.Mesh(geo,mat)
 mesh.name=form.name;mesh.visible=false;mesh.frustumCulled=false
 root.add(mesh)
 let n=0
 function show(v){
   if(n>=limit)return
   A.setXYZW(n,v.x,v.y,v.z,v.c)
   S.setXYZW(n,v.sx,v.sy,v.sz,v.s)
   W.setXYZW(n,v.dx,v.dz,v.hue,0)
   n++
 }
 function finish(){
   geo.instanceCount=n;mesh.visible=n>0
   if(n)for(const t of [A,S,W]){
     t.clearUpdateRanges();t.addUpdateRange(0,n*4);t.needsUpdate=true
   }
   n=0
 }
 return {show,finish}
}
export function reef(g){
 const root=new T.Group()
 root.name='Glacial garden'
 g.scene.add(root)
 const {camera:cam,world:w,player:p}=g,h=w.height
 const {materials,diver}=palette(g),forms=specimens()
 const shade=relief(g.deep.optics.U)
 const museum=galleries(g,root,materials[2])
 const caps=[310,280,98,96,220,610,484,680,420]
 const beds=forms.map((s,i)=>bed(s,caps[i],materials[s.type===1?1:0],root))
 const bins=new Map(),tiles=new Map(),wreck=postscript(h,forms),chunks=[]
 let i0=Infinity,j0=Infinity
 function edges(items,retire=false){
    let X=Infinity,Y=Infinity,Z=Infinity,U=-Infinity,V=-Infinity,W=-Infinity
    for(let k=0;k<items.length;k++){
      const q=items[k]
      if(!retire){
        const r=q.pad,y=q.y+.48*q.sy
        X=min(X,q.x-r);Y=min(Y,y-r);Z=min(Z,q.z-r)
        U=max(U,q.x+r);V=max(V,y+r);W=max(W,q.z+r)
      }
      if(q.id>3||q.sy<.146)continue
      const x0=floor((q.x-q.rad)/4),x1=floor((q.x+q.rad)/4)
      const z0=floor((q.z-q.rad)/4),z1=floor((q.z+q.rad)/4)
      for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
        const key=i+1024*j
        let list=bins.get(key)
        if(retire){
          if(list.length===1)bins.delete(key)
          else{
            const idx=list.indexOf(q),last=list.pop()
            if(idx<list.length)list[idx]=last
          }
        }else{
          if(!list)bins.set(key,list=[])
          list.push(q)
        }
      }
    }
    if(!retire)items.bounds=new T.Box3(new T.Vector3(X,Y,Z),new T.Vector3(U,V,W))
 }
 function shift(x,z){
   const X=floor(x/width),Z=floor(z/width)
   if(X===i0&&Z===j0)return
   i0=X;j0=Z;chunks.length=0
   if(abs(x+250)<72&&abs(z-618)<59)chunks.push(wreck)
   for(const [k,t] of tiles)if(abs(X-t.x)>4||abs(Z-t.z)>4){
     edges(t.items,true)
     tiles.delete(k)
   }
   // Near cells have first pick of the instance pool.
   for(let r=0;r<=4;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
     if(abs(i)!==r&&abs(j)!==r)continue
     const x=X+i,z=Z+j,k=x+z*512
     let t=tiles.get(k)
     if(!t){
        t={x,z,items:tile(h,forms,x,z)}
        edges(t.items)
        tiles.set(k,t)
     }
     if(t.items.length)chunks.push(t.items)
   }
   const marks=museum.prepare((X+.5)*width,(Z+.5)*width)
   if(marks)chunks.push(marks)
   shade((X+.5)*width,(Z+.5)*width,chunks)
   if(marks)chunks.pop()
 }
 function surface(x,z,H=-g.deep.depth){
   let y=museum.floor(x,z,H)
   const list=bins.get(floor(x/4)+1024*floor(z/4))
   if(!list)return y
   for(let i=0;i<list.length;i++){
     const v=list[i],u=x-v.x,q=z-v.z
     if(u*u+q*q>v.rad*v.rad)continue
     const top=forms[v.id].top((u*v.c-q*v.s)/v.sx,(q*v.c+u*v.s)/v.sz)
     y=max(y,v.y+v.dx*u+v.dz*q+v.sy*top)
   }
   return y
 }
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere()
 const passing=[]
 function update(dt){
    const e=cam.position
    shift(e.x,e.z)
    cam.updateWorldMatrix(true,false)
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    diver.set(p.x,p.y+1.03,p.z,clamp((p.speed||0)*.19))
    passing.length=0
    const maxD=min(44,2.024/g.deep.fog),mid=g.quality?34:25
    for(let k=0;k<chunks.length;k++){
     const items=chunks[k]
     if(items.bounds&&!frustum.intersectsBox(items.bounds))continue
     for(let i=0;i<items.length;i++){
       const q=items[i]
       const x=q.x-e.x,z=q.z-e.z,y=q.y+.48*q.sy-e.y,d2=x*x+y*y+z*z
       const range=min(maxD,q.id===4?mid*.73:q.pad<.87?mid*.82:q.pad<1.8?mid*1.18:46)+q.rad
       if(d2>range*range)continue
       sphere.center.set(q.x,q.y+.48*q.sy,q.z);sphere.radius=q.pad
       if(!frustum.intersectsSphere(sphere))continue
       beds[q.id].show(q)
       if(q.id!==4&&d2<246&&q.sy>.32)passing.push(q)
     }
    }
    for(let i=0;i<beds.length;i++)beds[i].finish()
 }
 function photo(view,eye){
    const rare=museum.rare(view,eye)
    if(rare)return rare
    let best=null,score=.9684
    for(let i=0;i<passing.length;i++){
      const q=passing[i],dy=q.id>4?.636:.982
      const x=q.x-eye.x,y=q.y+dy*q.sy-eye.y,z=q.z-eye.z,d=sqrt(x*x+y*y+z*z)
      const cos=(view.x*x+view.y*y+view.z*z)/d
      const rate=cos-.0014*d+.003*min(1.5,q.sy)
      if(rate<score||d<.54||d>14.6)continue
      let seen=true
      for(let s=.14;s<d-min(1.15,q.rad*.58);s+=.38){
        const t=s/d
        if(eye.y+y*t<g.deep.bed(eye.x+t*x,eye.z+t*z,eye.y+y*t)-.069||eye.y+y*t>museum.ceiling(eye.x+t*x,eye.z+t*z,eye.y+y*t)+.047){seen=false;break}
      }
      if(!seen)continue
      score=rate
      best={id:ids[q.id],name:forms[q.id].name,pts:q.id===3?38:q.id===0?18:26}
    }
    return best
 }
 shift(p.x,p.z)
 return {root,update,floor:surface,photo,ceiling:museum.ceiling,exit:museum.exit,rare:museum.rare}
}

export {gardens} from './reef/sites.js'
