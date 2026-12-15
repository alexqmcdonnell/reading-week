// Bellwether Field Club • waxed cotton, brass, enamel and boxwood.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
export {T,Sculpt}
export const {sin,cos,PI,abs,hypot,min,max,exp,atan2,sqrt}=Math
export const clip=(v,a=0,b=1)=>v>a?v>b?b:v:a
export const mix=(a,b,t)=>a+(b-a)*t
export const smooth=t=>(t=clip(t))*t*(3-2*t)
export const tau=PI*2
export const cs={green:0x0f4542,dark:0x123532,mint:0x62b697,ink:0x1b2338,paper:0xfff2ca,white:0xfffaf1,
  plum:0x611934,red:0xb72136,orange:0xe45b1d,gold:0xfbb632,copper:0xaf4e1b,brass:0xe89e3d,
  birch:0xd99452,cedar:0x824224,bark:0x4d2724,sea:0x127990}
export function add(parent,child,x=0,y=0,z=0){
  parent.add(child);child.position.set(x,y,z)
  return child
}
export const group=(parent,...xyz)=>add(parent,new T.Group(),...xyz)
export const put=(parent,geometry,material,...xyz)=>add(parent,new T.Mesh(geometry,material),...xyz)
export const paper=(color,props={})=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...props})
export const plastic=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.79,...props})
export function model(parent,build,mat){
  const m=new Sculpt()
  build(m)
  return put(parent,m.finish(),mat||plastic(0xffffff,{vertexColors:true}))
}
export function drop(root){
  if(!root)return
  root.removeFromParent()
  const fresh=new Set()
  root.traverse(part=>{
    for(const item of [part.geometry,part.material,part.material?.map]){
      if(!item||fresh.has(item)||item.userData?.kept)continue
      fresh.add(item);item.dispose?.()
    }
  })
}
export function canvas(w,h,draw){
  if(typeof document==='undefined'||!document.createElement)return null
  const page=document.createElement('canvas')
  page.width=w;page.height=h
  const ctx=page.getContext('2d')
  if(!ctx)return null
  draw(ctx,w,h)
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
export const hex=c=>'#'+(c>>>0).toString(16).padStart(6,'0')
export function flag(parent,width,height,map,...xyz){
  return put(parent,new T.PlaneGeometry(width,height),paper(0xffffff,{map,transparent:true,alphaTest:.3}),...xyz)
}
export function line(parent,count,tone){
  const pos=new T.Float32BufferAttribute(new Float32Array(count*3),3)
  pos.setUsage(T.DynamicDrawUsage)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',pos)
  const part=new T.Line(geo,new T.LineBasicMaterial({color:tone}))
  parent.add(part);part.frustumCulled=false
  function show(fn){
    for(let i=0;i<count;i++)pos.setXYZ(i,...fn(i/(count-1),i))
    pos.needsUpdate=true
  }
  return {part,show}
}
export const maple=[[-.03,-.85],[-.025,-.48],[-.44,-.52],[-.406,-.41],[-.81,-.07],[-.68,-.02],[-.78,.263],[-.512,.19],[-.45,.33],[-.246,.104],[-.364,.637],[-.185,.543],[0,.903],[.18,.543],[.364,.637],[.246,.104],[.45,.33],[.512,.19],[.78,.263],[.68,-.02],[.81,-.07],[.406,-.41],[.44,-.52],[.025,-.48],[.03,-.85]]
export function cutout(points,scale=1){
  return new T.ShapeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(scale*x,scale*y))))
}

// Only permanent art belongs here. Hold a single texture for matching
// orchard signs or a particular sail, generated on the first visible draw.
const printRun=new Map()
export function imprint(mesh,key,make){
  const show=()=>{
    let map=printRun.get(key)
    if(!map){
      map=make()
      if(!map)return
      map.userData.kept=true
      printRun.set(key,map)
    }
    mesh.material.map=map
    mesh.material.needsUpdate=true
    mesh.onBeforeRender=T.Mesh.prototype.onBeforeRender
  }
  if(printRun.has(key))show()
  else mesh.onBeforeRender=show
  return mesh
}
