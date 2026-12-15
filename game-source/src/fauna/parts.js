// The residents and the neighbours in the woods are drawn with the
// same gouges. Parts are rigid and meet at the centre of each joint.
import * as T from '../vendor/three.module.js'
import {skin,Sculpt,tint,blend} from '../actors/sculpt.js'
import {mix,smooth,clamp} from '../shore.js'
export {T,skin,Sculpt,tint,blend,mix,smooth,clamp}
export const {cos,sin,sqrt,abs,max,min,PI,hypot,atan2,exp}=Math
export const TAU=2*PI
export const distance=(a,b)=>hypot(b.x-a.x,b.z-a.z)
export const bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z)
export const angle=a=>atan2(sin(a),cos(a))
export const damp=(a,b,w,dt)=>a+(b-a)*(1-exp(-w*dt))
export const point=(x,y,z)=>new T.Vector3(x,y,z)
export const sides=[-1,1]
export const ink=0x151824,linen=0xffedc9,cream=0xfff8e2
// Small batches sleep entirely when invisible. Share a sculpt, only
// pose enough skeletons for the part of the island in view.
export function cast(g,name,build,size,parents={},radius=1.8){
 let used=0
 const models=[],shapes=[]
 function start(){
   for(let i=0;i<used;i++)models[i].root.visible=false
   used=0
 }
 function show(n,colour,scale,close=true){
   let rig=models[used]
   const shape=shapes[colour]??=build(colour)
   if(!rig){
     rig=skin(shape,size,'cloth',true)
     for(const child in parents)rig.bones[parents[child]].add(rig.bones[child])
     rig.root.name=rig.mesh.name=name
     rig.mesh.boundingSphere.center.set(0,radius*.44,0)
     rig.mesh.boundingSphere.radius=radius
     g.scene.add(rig.root)
     models.push(rig)
   }
   if(shape!==rig.shape||close!==rig.close){
      rig.shape=shape;rig.close=close
      rig.setGeometry(shape,close)
   }
   used++
   rig.root.position.set(n.x,n.base,n.z)
   rig.root.rotation.set(0,-n.yaw,0)
   rig.root.scale.setScalar(scale)
   rig.root.visible=true
   return rig.bones
 }
 return {start,show,models,shapes}
}
export function joint(b,x,y,z,pitch=0,heading=0,bank=0){
 b.position.set(x,y,z)
 b.rotation.set(pitch,-heading,bank,'YXZ')
}
export function eye(m,x,y,z,r,colour=0x44201a){
 for(const s of sides){
   m.oval(s*x,y,z,r*.72,r,r,colour,9)
   m.oval((x+r*.37)*s,y,z-r*.18,r*.52,r*.868,r*.86,ink,9)
   m.oval((x+r*.791)*s,y+r*.331,z-r*.44,r*.17,r*.245,r*.26,cream,7,4)
 }
}
// A sweep along Z. Rows [fore/aft, width, depth, height, colour] draw
// the belly, rump, broad nose and a white tip section by section.
export function sweep(m,c,rows,n=10,k=2){
 m.at(0,0,0,[PI*.5,0,0],()=>m.section(0,0,0,c,
  rows.map(([z,r,h,y=0,t=c,v=1])=>[z,r,h,-y,0,v,t]),n,k))
}
export function mark(m,pts,c){
 const a=point(...pts[0]),b=point(...pts[1]),d=point(...pts[2])
 const u=b.sub(a).cross(d.sub(a)).normalize(),n=m.v.length/3
 for(const p of pts)m.pt(...p,u.x,u.y,u.z,c)
 for(let i=2;i<pts.length;i++)m.index.push(n,n+i-1,n+i,n,n+i,n+i-1)
}
export function blink(t,seed){
 const k=(t+seed)%4.733
 return .138+.862*smooth(.003,.083,abs(k-.11))
}

