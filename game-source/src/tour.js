import * as T from './vendor/three.module.js'
import {mix,smooth,clamp} from './shore.js'
const {min,max,PI,sin,cos,atan,atan2,tan,hypot}=Math
const centre=new T.Vector3(-1.8,40.87,-30.91)
let titleMotion
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const from=(camera)=>({pos:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov,near:camera.near})
const to=(camera,o)=>{
  camera.position.copy(o.pos);camera.quaternion.copy(o.rot)
  camera.fov=o.fov;camera.near=o.near;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
// Pull back from the copper vane. The far shore and the tower are on the
// same bearing as the overlook. The camera can move hundreds of metres
// without ever losing sight of the invitation on the other side of the hill.
export function titleFlight(g){
 // In a reduced-motion view the campus still wakes up in the breeze.
 titleMotion??=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const c=g.camera,t=titleMotion?.matches?0:g.time
 const slim=smooth(1.23,.87,c.aspect)
 const angle=.934+.196*sin(t*.111-.27),radius=72.92+3.67*sin(t*.142)-slim*6
 const x=centre.x-sin(angle)*radius,z=centre.z-cos(angle)*radius
 const y=45.7+3.3*sin(t*.143)+slim*1.71
 const fov=mix(44,56,slim),s=tan(fov*PI/360)
 const yaw=PI-angle-atan(min(.68,s*c.aspect*.398)*(1-slim))
 const pitch=atan2(centre.y-y,radius)-atan(s*mix(.043,-.298,slim))
 c.fov=fov;c.position.set(x,y,z);c.rotation.set(pitch,-yaw,.009*sin(t*.23),'YXZ')
 c.updateProjectionMatrix();c.updateMatrixWorld()
 g.fly=true
 return from(c)
}
const shortest=(a,b)=>atan2(sin(b-a),cos(b-a))
const attitude=q=>new T.Euler().setFromQuaternion(q,'YXZ')
// The near plane opens horizontally along the marked floor of a saved
// room. No post effect or replacement interior, just the same projection
// sliced above the inhabitants' heads. Blend back before the eye gets
// there so the whole ceiling naturally returns around the player.
function openRoom(c,altitude,k){
 const cut=new T.Plane(new T.Vector3(0,-1,0),altitude)
 cut.applyMatrix4(c.matrixWorldInverse)
 const m=c.projectionMatrix.elements,normal=cut.normal
 const plane=new T.Vector4(normal.x,normal.y,normal.z,cut.constant)
 const corner=new T.Vector4(Math.sign(normal.x)||1,Math.sign(normal.y)||1,1,1).applyMatrix4(c.projectionMatrixInverse)
 const span=plane.dot(corner)
 if(span<.31)return
 plane.multiplyScalar(2/span)
 m[2]=plane.x*k;m[6]=plane.y*k
 m[10]=mix(m[10],plane.z+1,k);m[14]=mix(m[14],plane.w,k)
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
}
export function glide(g,resume){
 const c=g.camera,a=from(c)
 g.startGame(resume)
 const b=from(c),p=g.player
 const d=a.pos.distanceTo(b.pos)
 const duration=resume?clamp(2.18+d*.00451,2.4,4.05):4.37
 const s=attitude(a.rot),e=attitude(b.rot)
 const arcHeight=clamp(45+d*.224,55,152)
 const apex=max(a.pos.y+25,b.pos.y+arcHeight)
 const high1=a.pos.clone().lerp(b.pos,.493),high2=b.pos.clone()
 high1.y=apex
 high1.x-=resume?10:31
 high1.z+=resume?3:16
 high2.y=apex-5
 high2.x+=resume?sin(e.y)*d*.054:-17
 high2.z+=resume?cos(e.y)*d*.054:-12
 const rise=new T.CubicBezierCurve3(a.pos,high1,high2,b.pos)
 const landing=!p.airborneRoof&&g.world.indoor(p.x,p.z)
 const flightYaw=shortest(s.y,e.y)
 const plunge=resume?.357+.774*clamp(d/262):.276
 const shelf=vec(0,0,0),towards=vec(0,0,0),look=vec(0,0,0)
 g.menu=true
 function roll(t){
  const v=clamp(t/duration)
  if(v>=1){
    to(c,b);g.menu=false;g.fly=false;g.transition=0
    return true
  }
  const k=resume?v*v*v*(10+v*(6*v-15)):smooth(0,1,v)
  const sweep=sin(k*PI)
  rise.getPoint(k,shelf)
  const turn=smooth(0,.994,k)
  let pitch=mix(s.x,e.x,turn)-plunge*sweep*sweep-(resume?0:.171*sin(PI*smooth(.0,.34,k)))
  if(resume){
    const span=hypot(shelf.x-p.x,shelf.z-p.z)
    const pitchToGround=atan2(b.pos.y-shelf.y,max(2.87,span))
    pitch=mix(pitch,pitchToGround,smooth(.26,.86,k)*smooth(0,2.4,shelf.y-b.pos.y))
  }
  c.position.copy(shelf)
  c.rotation.set(pitch,s.y+flightYaw*turn,s.z*(1-k)+sweep*(resume?-.032*flightYaw:.027)*cos(k*PI),'YXZ')
  c.fov=mix(a.fov,b.fov,k)+sweep*(resume?11:5.4)
  // Come down through the roof like opening a doll's house. Cut the
  // foreground up to the room, never the floor, player, or their bicycle.
  if(resume){
    towards.subVectors(b.pos,shelf)
    const gap=towards.length(),entry=smooth(landing?43:24,landing?16:8,gap)
    const depth=max(gap*.92,towards.dot(c.getWorldDirection(look)))
    c.near=landing?b.near:max(b.near,entry*max(0,depth-1.08))
  }
  c.updateProjectionMatrix();c.updateMatrixWorld()
  if(resume&&landing){
    const altitude=max(b.pos.y+.205,p.y+2.06),h=shelf.y-altitude
    if(h>0&&h<19)openRoom(c,altitude,smooth(19,13,h)*smooth(0,1.04,h))
  }
  if(resume&&duration-t<.61)g.signs?.journey?.approach(duration-t)
  return false
 }
 roll(0)
 return {roll,duration}
}
