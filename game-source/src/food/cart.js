import {counterTop} from './pass.js'
import {uncover} from '../worklight.js'
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {smooth,clamp,mix} from '../shore.js'
import {matches,waiting} from './crokinole.js'
import {paintService} from './tickets.js'
const {tan,cos,sin,min,max,atan2,PI,hypot}=Math
const rim=0x813f26,brass=0xeeb051,edge=0x244442
export function setup(top){
 const assets=[]
 function keep(m){assets.push(m);return m}
 const mat=keep(new T.MeshLambertMaterial({vertexColors:true}))
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight+=diffuseColor.rgb*vec3(.44,.35,.27)*(.91+.09*normal.y);\n#include <opaque_fragment>')
 }
 mat.customProgramCacheKey=()=> 'bellwether lunch'
 function geo(fn){
   const a=new Sculpt()
   fn(a)
   const geo=a.finish()
   for(const id of ['uv','skinIndex','skinWeight'])geo.deleteAttribute(id)
   return keep(geo)
 }
 function mesh(geom,m=mat,holder=top){
   const part=new T.Mesh(geom,m)
   holder.add(part)
   return part
 }
 function make(fn,holder=top){return mesh(geo(fn),mat,holder)}
 function face(w,h,round=0){
   const canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   const ctx=canvas.getContext('2d')
   const tex=keep(new T.CanvasTexture(canvas))
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const finish=keep(new T.MeshBasicMaterial({map:tex}))
   const surface=round?new T.CircleGeometry(1,80):new T.PlaneGeometry(2,2*h/w)
   const item=mesh(keep(surface.rotateX(-PI/2)),finish)
   item.position.y=.0031
   return {ctx,item,tex}
 }
 function dispose(){
   top.removeFromParent()
   for(const entry of assets)entry.dispose()
   assets.length=0
 }
 return {geo,make,mesh,keep,face,top,mat,dispose}
}
// A folding cart and tabletop are kept in the actual room. The orbit
// blends in from the player's own view. The controls never leave WASD,
// sticks and the two actions. Escape or walking away restores the camera.
export function preview(g,s){
 if(!g.scene||!globalThis.document?.createElement)return null
 const top=new T.Group()
 top.position.set(s.target.x,s.target.y+.009,s.target.z)
 top.rotation.y=-s.yaw;top.scale.setScalar(.384)
 top.name='Crokinole • '+s.building
 const kit=setup(top)
 waiting(kit,s.building)
 g.scene.add(top)
 return (active)=>{
  const p=g.camera?.position||g.player
  top.visible=active!==s&&hypot(p.x-top.position.x,p.z-top.position.z)<(g.quality?48:31)
 }
}
export function cart(g,s,game,draw=paintService){
 if(!g.scene||!g.camera||!globalThis.document?.createElement)return null
 const p=g.player,c=g.camera
 const top=new T.Group()
 const kit=setup(top)
 const isBoard=game.type==='crokinole'
 const table=s.kind==='crokinole'
 // A low copper shade hangs directly over Mel's stand. Fit the smaller
 // workbench lens beneath it and beneath the sidewalk parasols.
 const compact=draw!==paintService&&!game.render||s.outside
 const scale=compact?.331:isBoard?.384:.443
 const dx=p.x-s.target.x,dz=p.z-s.target.z
 const d=hypot(dx,dz),a=table?-s.yaw:d>.13?atan2(dx,dz):-s.yaw
 const sx=sin(a),sz=cos(a),ahead=compact?.414:clamp(d-.48,.583,.842)
 const base=p.y+(compact?1.083:clamp(s.target.y-p.y+.102,1.076,1.408))
 const centred=table?new T.Vector3(s.target.x,s.target.y+.009,s.target.z):new T.Vector3(p.x-sx*ahead,base,p.z-sz*ahead)
 const prev={
   x:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov,
   yaw:g.view.yaw,pitch:g.view.pitch,close:g.view.close,lock:g.lockCamera
 }
 const next=new T.PerspectiveCamera()
 top.name='Kitchen • '+game.name
 g.scene.add(top)
 top.rotation.y=a
 const artist=isBoard?matches(kit,game):(game.render||draw)(kit,game)
 const pal=game.company?.model(kit,isBoard,game)
 const caster=new T.Raycaster(),mouse=new T.Vector2(),above=new T.Plane(new T.Vector3(0,1,0),0),point=new T.Vector3()
 function project(x,y,level=0){
   if(ended||leaving||age<.38)return
   top.updateWorldMatrix(true,false)
   mouse.set(2*x-1,1-2*y)
   caster.setFromCamera(mouse,c)
   above.constant=-top.position.y-level*top.scale.y
   if(!caster.ray.intersectPlane(above,point))return
   return top.worldToLocal(point)
 }
 const legs=(base-p.y)/scale
 if(game.company)counterTop(kit,game,legs)
 else if(!table)kit.make(m=>{
   m.block(0,-.165,0,1.48,.141,1.036,rim,.035)
   m.block(0,-.187,0,1.508,.039,1.071,brass,.014)
   m.block(0,-.287,0,.431,.281,.381,edge,.034)
   m.section(0,0,0,rim,[[-legs,.47],[-legs+.074,.43],[-legs+.157,.145],[-.421,.096],[-.292,.121]],13)
   m.section(0,0,0,brass,[[-.46,.111],[-.402,.113]],12)
 })
 let age=0,ended=false,leaving=false,fade=1,attention=0
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 const keepView=()=>{
  // The paper brief and controls have side gutters in landscape. In
  // portrait the entire lower third belongs to the thumb controls.
  const tall=c.aspect<=1
  const areaW=tall?(isBoard?.871:.852):(isBoard?.429:.405)
  const areaH=tall?.498:pal?.791:.818
  const exit=g.activity?.exit||0
  attention=!pal||still?0:Math.max(smooth(.972,.452,age),exit>0?smooth(1.152,.625,exit):0)
  const goalY=mix(tall?(pal?.396:.35):(pal?.533:.49),tall?.55:.651,attention)
  const half=Math.max((isBoard?1.249:1.091)*scale/(areaW*c.aspect),(isBoard?1.249:.842)*scale/areaH)
  const distance=compact?.936:clamp(half/tan((tall?68:58)*PI/360),1.213,1.492)
  const H=half/distance*(1+.277*attention)
  const vFov=360*Math.atan(H)/PI
  const arc=mix(isBoard?.26:.371,1.26,attention)
  next.position.set(centred.x+sx*distance*sin(arc),centred.y+cos(arc)*distance,centred.z+sz*distance*sin(arc))
  next.lookAt(centred)
  const q=leaving?smooth(0,1,fade):smooth(0,.54,age)
  g.view.yaw=prev.yaw;g.view.pitch=prev.pitch
  g.view.close=q>.47?true:prev.close
  c.position.lerpVectors(prev.x,next.position,q)
  c.quaternion.slerpQuaternions(prev.rot,next.quaternion,q)
  c.fov=mix(prev.fov,vFov,q)
  c.setViewOffset(c.aspect,1,0,(.5-goalY)*q,c.aspect,1)
  uncover(g,top,distance*.78,q)
  c.updateProjectionMatrix();c.updateMatrixWorld()
  top.position.copy(centred)
  if(!table)top.position.y-=.24*(1-q)
  top.scale.setScalar(scale*(table?1:.037+.963*q))
 }
 function before(dt){
   if(ended)return
   age+=dt
   if(leaving)fade=max(0,fade-dt/.413)
   keepView()
   artist.update?.(dt,age)
   pal?.(dt,age,attention)
 }
 function stop(){
   if(ended)return
   ended=true
   artist.dispose?.()
   kit.dispose()
   g.lockCamera=prev.lock
   g.view.close=prev.close;g.view.yaw=prev.yaw;g.view.pitch=prev.pitch
   c.position.copy(prev.x);c.quaternion.copy(prev.rot);c.fov=prev.fov;c.clearViewOffset()
   c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 g.lockCamera=true
 keepView()
 return {project,before,stop,change:(...args)=>artist.change?.(...args),leave(){leaving=true}}
}
