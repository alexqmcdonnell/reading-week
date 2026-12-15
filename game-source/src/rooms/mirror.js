// The fitting glass is a real off-axis view through the back of the frame.
// Its room shares the live geometry, bones and materials of the customer
// and staff. Only the little slice of Second Hand can appear in this pass.
import * as T from '../vendor/three.module.js'
import {backing} from './atelier.js'
const {cos,sin,PI,abs,max}=Math
const {x,y,z,w,h}=backing
function proxy(scene,source){
 const copy=source.isSkinnedMesh?new T.SkinnedMesh(source.geometry,source.material):new T.Mesh(source.geometry,source.material)
 copy.matrixAutoUpdate=false
 if(source.userData.shell!=null){
   // The shell streams the triangles visible from each eye into one
   // shared index buffer. Ask it to draw from the reflected eye too.
   copy.onBeforeRender=(...args)=>source.onBeforeRender(...args)
   copy.onAfterRender=(...args)=>source.onAfterRender(...args)
 }
 if(source.isSkinnedMesh){
   copy.bind(source.skeleton,source.bindMatrix)
   copy.boundingSphere=source.boundingSphere
 }
 scene.add(copy)
 return copy
}
export function fitting(g,parent,b){
 const W=w*.5,H=h*.5,C=cos(b.rot),S=sin(b.rot)
 const root=new T.Group()
 root.position.set(b.x,b.y,b.z);root.rotation.y=b.rot
 root.name='Second Hand • dressing mirror'
 parent.add(root)
 const plane=new T.PlaneGeometry(w,h)
 const uv=plane.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
 const frame=new T.MeshBasicMaterial({color:0x86a39b,toneMapped:false})
 const mirror=new T.Mesh(plane,frame)
 mirror.position.set(x,y,z);root.add(mirror)
 const camera=new T.PerspectiveCamera()
 // Keep the entire virtual eye, including its linear projection, behind
 // the silver. The near plane is the glass itself.
 const scene=new T.Scene(),key=new T.DirectionalLight(0xffe2b9,1.37)
 key.position.set(-3.43,5.307,2.041)
 scene.background=new T.Color(0x88b7b3)
 scene.add(key,new T.HemisphereLight(0xffedcc,0xb68465,1.21))
 let target=null,entry=null,last=-1,active=false,watch=null
 const lastEye=new T.Vector3()
 let guest=null
 const paints=new Map()
 function collect(obj){
   let m=paints.get(obj)
   if(!m){m=proxy(scene,obj);paints.set(obj,m)}
   m.visible=true
   m.matrix.copy(obj.matrixWorld)
   m.matrixWorldNeedsUpdate=true
   m.geometry=obj.geometry;m.material=obj.material
 }
 function cast(obj){
   if(!obj.visible)return
   if(obj.isMesh)collect(obj)
   for(const child of obj.children)cast(child)
 }
 function guests(){
   for(const m of paints.values())m.visible=false
   cast(entry.root)
   const shell=g.college?.all?.find(o=>o.b===b)
   for(const mesh of [shell?.main,shell?.lining,shell?.trim,shell?.pane]){
     if(mesh?.visible)collect(mesh)
   }
   if(guest)cast(guest)
   if(g.hero?.root){
     const p=g.hero.root.position
     if(abs(p.x-b.x)<7&&abs(p.z-b.z)<6&&abs(p.y-b.y)<3.51){
       for(const child of g.hero.root.children)cast(child)
     }
   }
   watch??=g.scene.children.find(o=>o.name==='Bellwether • Residents')
   if(watch)for(const model of watch.children){
     const p=model.position
     if(model.visible&&abs(p.x-b.x)<6.23&&abs(p.z-b.z)<5.94&&abs(p.y-b.y)<2.51)cast(model)
   }
   for(const [source,m] of paints)if(!m.visible){
     m.removeFromParent()
     paints.delete(source)
   }
 }
 mirror.onBeforeRender=(renderer,outer,eye)=>{
   if(active||!entry||eye===camera||eye!==g.camera)return
   const v=eye.position,u=v.x-b.x,r=v.z-b.z
   const a=C*u-S*r-x,q=v.y-b.y-y,d=S*u+C*r-z
   if(d<.041||d>15.19)return
   const delay=d>8?.126:g.quality===0?.055:.022
   if(target&&g.time>=last&&g.time-last<delay&&lastEye.distanceToSquared(v)<.038)return
   last=g.time
   lastEye.copy(v)
   camera.position.copy(v)
   camera.position.x-=2*d*S;camera.position.z-=2*d*C
   camera.rotation.set(0,b.rot+PI,0)
   camera.near=d;camera.far=d+15.25
   camera.projectionMatrix.makePerspective(a-W,a+W,H-q,-H-q,d,camera.far)
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   camera.updateMatrixWorld()
   const width=[144,234,308][g.quality??1]
   if(width!==target?.width){
     target?.dispose()
     target=new T.WebGLRenderTarget(width,Math.round(width*h/w),{
       type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,
       minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false
     })
     frame.color.setHex(0xfff4e4);frame.map=target.texture;frame.needsUpdate=true
   }
   guests()
   const old=renderer.getRenderTarget(),cube=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
   const {shadowMap,info}=renderer,reset=info.autoReset,shadows=shadowMap.autoUpdate,clear=renderer.autoClear
   active=true
   try{
     shadowMap.autoUpdate=false;renderer.autoClear=true;info.autoReset=false
     renderer.setRenderTarget(target)
     renderer.render(scene,camera)
   }finally{
     renderer.setRenderTarget(old,cube,mip)
     shadowMap.autoUpdate=shadows;renderer.autoClear=clear;info.autoReset=reset
     active=false
   }
 }
 function release(){
   for(const m of paints.values())m.removeFromParent()
   paints.clear()
   target?.dispose();target=null
   frame.color.setHex(0x86a39b);frame.map=null;frame.needsUpdate=true
   last=-1
 }
 function update(model,display=null){
   const eye=g.camera?.position
   root.visible=!!(model?.root.visible&&eye&&g.renderer?.isWebGLRenderer)
   if(root.visible){
     const a=eye.x-b.x,r=eye.z-b.z
     const d=S*a+C*r-z
     root.visible=d>.082&&d<15.19&&abs(C*a-S*r)<6.49&&abs(eye.y-b.y)<4.03
   }
   // Hold the last reflection for a few steps beyond the door. Looking
   // back over a shoulder must not keep reallocating framebuffer storage.
   if(!root.visible&&target&&(!model||!eye||abs(eye.x-b.x)>24||abs(eye.z-b.z)>24))release()
   entry=root.visible?model:null
   guest=display
 }
 function dispose(){
   release();root.removeFromParent()
   plane.dispose();frame.dispose()
 }
 return {root,update,dispose,get target(){return target}}
}
