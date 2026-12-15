import {uncover} from '../worklight.js'
import * as T from '../vendor/three.module.js'
import {follow} from '../pursuit.js'
import {resetMotion} from '../motion.js'
import {clamp,smooth,mix} from '../shore.js'
const {min,max,atan,PI,hypot,sin,cos}=Math
export const ink='#113c3b',oat='#fff1d2',gold='#ffbd34',brick='#a83035',wood='#733c28',sky='#5e9eae'
export const col=(k)=>new T.Color(k)
export const position=(x,y,z)=>new T.Vector3(x,y,z)
// Small objects put on tables during play. Dispose temporary art together,
// without touching the furniture in this room or the actor's own materials.
export function sceneKit(g,s,anchor=s.target||s){
 const group=new T.Group(),depot=[],paints=new Map()
 group.position.set(anchor.x,anchor.y,anchor.z)
 group.rotation.y=-s.yaw
 group.name=s.label||s.kind
 g.scene.add(group)
 function keep(asset){depot.push(asset);return asset}
 function paint(color,luminous=false){
   if(color?.isMaterial)return color
   const id=String(color)+'@'+luminous
   if(paints.has(id))return paints.get(id)
   const opts={color}
   const m=keep(luminous?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial({...opts,roughness:.63,metalness:.08}))
   paints.set(id,m);return m
 }
 function mesh(geo,color,x=0,y=0,z=0,owner=group){
   const q=new T.Mesh(geo,paint(color))
   q.position.set(x,y,z)
   owner.add(q)
   return q
 }
 let cube,disc,ball,plate
 function box(x,y,z,w,h,d,color,owner){
   const q=mesh(cube??=keep(new T.BoxGeometry()),color,x,y,z,owner)
   q.scale.set(w,h,d)
   return q
 }
 function coin(x,y,z,r,h,color,owner){
   const q=mesh(disc??=keep(new T.CylinderGeometry(1,1,1,32)),color,x,y,z,owner)
   q.scale.set(r,h,r)
   return q
 }
 function round(x,y,z,xr,yr,zr,color,owner){
   const q=mesh(ball??=keep(new T.SphereGeometry(1,20,13)),color,x,y,z,owner)
   q.scale.set(xr,yr,zr);return q
 }
 function face(x,y,z,w,h,res=512,high=512,horizontal=false,alpha=false){
   const pic=document.createElement('canvas')
   pic.width=res;pic.height=high
   const tex=keep(new T.CanvasTexture(pic))
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   const material=keep(new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:alpha,alphaTest:alpha?.04:0}))
   const obj=mesh(plate??=keep(new T.PlaneGeometry()),material,x,y,z)
   obj.scale.set(w,h,1);if(horizontal)obj.rotation.x=-PI*.5
   const ctx=pic.getContext('2d')
   return {obj,pic,ctx,tex,draw(fn){fn(ctx,res,high);tex.needsUpdate=true}}
 }
 function spot(u,y,z){
   const {x,y:h,z:v}=group.position,a=-s.yaw
   return position(x+cos(a)*u+sin(a)*z,h+y,v-sin(a)*u+cos(a)*z)
 }
 function dispose(){
   group.removeFromParent()
   for(const q of depot)q.dispose()
   depot.length=0;paints.clear()
 }
 return {keep,group,spot,paint,mesh,box,coin,round,face,dispose}
}
export const choice=(label,icon,run)=>({label,icon,run})
export function action(g,s,create,variant=0){
 const {player:p,view:v,camera:c}=g
 if(g.activity||p.mode!=='foot'||!p.grounded||g.lockCamera)return
 const before={pos:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov,pitch:v.pitch,yaw:v.yaw,close:v.close}
 const a={id:'club-'+s.id,station:s,noLook:true,noMove:true,noJump:true,exclusive:true,tabletop:true,freeze:true,brief:{},since:g.time}
 const eye=new T.PerspectiveCamera()
 let job=null,ending=false
 function stop(reason){
   job?.dispose?.(reason);job=null
   g.lockCamera=false;g.noPosition=false
   p.gesture='';p.gestureEnd=0
   Object.assign(v,{yaw:before.yaw,pitch:before.pitch,close:before.close})
   c.fov=before.fov;c.clearViewOffset();c.updateProjectionMatrix()
   follow(g,0,true)
 }
 a.stop=stop
 if(!g.begin(a))return
 g.noPosition=true;g.lockCamera=true;v.close=true
 Object.assign(p,{speed:0,vx:0,vz:0,vy:0,turn:0,lean:0,pitch:0})
 resetMotion(g)
 function camera(from,to,fov,lift=null){
  const u=smooth(0,.39,g.time-a.since)
  if(a.work)uncover(g,a.work,from.distanceTo(to)*.64,u)
  eye.position.copy(from);eye.lookAt(to)
  c.position.lerpVectors(before.pos,from,u);c.quaternion.slerpQuaternions(before.rot,eye.quaternion,u)
  c.fov=mix(before.fov,fov,u)
  const offset=lift??(c.aspect<=1?.135:0)
  if(offset>.001)c.setViewOffset(c.aspect,1,0,offset*u,c.aspect,1)
  else if(c.view?.enabled)c.clearViewOffset()
  c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 function frame(k,width,depth,angle=.388,y=0,z=0,d=1.39){
  const narrow=c.aspect<=1
  const extent=max(width/(c.aspect*(narrow?.85:.49)),depth/(narrow?.5:.81))
  a.work=k.group
  const toward=k.spot(0,y,z)
  const from=k.spot(0,y+d*cos(angle),z+d*sin(angle))
  const f=2*atan(extent/(2*d))*180/PI
  camera(from,toward,clamp(f,12,85))
 }
 function finish(time=.72){if(!ending)ending=g.time+time}
 function reward(skill,amount,wage,text,alt,again=0){
  const id='club.'+(alt||s.id),first=!g.profile.stamps[id]
  if(first||again)g.award(skill,first?amount:again,first?wage:0,text,first?id:null)
  else {g.notice(text);g.sound('clap')}
  g.life?.react('score',p.x,p.z)
  return first
 }
 const ctx={g,p,s,c,v,a,variant,camera,frame,finish,reward}
 try{job=create(ctx)}catch(e){g.cancel();throw e}
 if(!job){g.cancel();return}
 a.job=job
 a.run=dt=>{
   if(ending&&g.time>=ending){g.finish();return}
   if(g.time-a.since>.385&&!ending)job.update?.(dt)
   job?.camera?.()
 }
 a.controls=()=>{
  if(ending)return
  const [first,second]=job.controls?.()||[]
  if(!first)return
  g.offer({id:'club-active',priority:99,...first,secondary:second})
 }
 return a
}
export function labels(c,text,x,y,font='26px Barlow',colour=ink,width,align='center'){
 c.font=font;c.textAlign=align;c.textBaseline='middle';c.fillStyle=colour
 if(width)c.fillText(text,x,y,width)
 else c.fillText(text,x,y)
}
export function disc(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
}
export function wire(c,x0,y0,x1,y1,width,color){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()
}

