import * as T from '../vendor/three.module.js'
import {ocular} from '../college/scopes.js'
const {min,max,PI,sin,cos,atan2,tan,atan,hypot,exp}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const angle=x=>atan2(sin(x),cos(x))
// A small pair of fly-line guides on the brass reticle. Points back
// toward the nearest uncharted contact if it is outside the eyepiece.
function guide(g){
 if(g.northGuide)return g.northGuide
 const triangles=new T.BufferGeometry(),positions=[-.055,-.029,0,.033,0,0,-.055,.029,0,-.05,-.015,0,-.161,0,0,-.05,.015,0]
 triangles.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const U={direction:{value:new T.Vector2()},zoom:{value:new T.Vector2()},gate:{value:0},tone:{value:new T.Color(0xffcf66)}}
 const mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:`
   uniform vec2 direction,zoom;
   uniform float gate;
   void main(){
    vec2 q=direction*(gate+position.x)+vec2(-direction.y,direction.x)*position.y;
    gl_Position=vec4(q*zoom,0.,1.);
   }`,fragmentShader:`
   uniform vec3 tone;
   void main(){
    gl_FragColor=vec4(tone,.96);
    #include <colorspace_fragment>
   }`,side:T.DoubleSide})
 const arrow=new T.Mesh(triangles,mat)
 arrow.visible=false;arrow.frustumCulled=false;arrow.renderOrder=2029
 arrow.name='Field guide'
 g.scene.add(arrow)
 const scratch=new T.Vector3(),inv=new T.Quaternion()
 g.northGuide=(dir,colour=0xffca54)=>{
  if(!dir){arrow.visible=false;return}
  const c=g.camera,aspect=c.aspect
  scratch.copy(dir).applyQuaternion(inv.copy(c.quaternion).invert())
  const r=hypot(scratch.x,scratch.y)
  const u=r>.000001?scratch.x/r:1,v=r>.000001?scratch.y/r:0
  const n=r/max(.001,-scratch.z)/tan(c.fov*PI/360)/min(1,aspect)
  arrow.visible=n>.138||scratch.z>0
  U.zoom.value.set(min(1,1/aspect),min(1,aspect))
  U.direction.value.set(u,v);U.gate.value=min(.87,n+.12)+.013*sin(4.61*g.time)
  U.tone.value.set(colour)
 }
 return g.northGuide
}
export function glass(g,spec){
 const v=g.view,c=g.camera,i=g.input,mask=ocular(g),pointer=guide(g)
 let yaw=spec.yaw??0,pitch=spec.pitch??0
 const position=new T.Vector3(spec.x,spec.y,spec.z)
 const forward=new T.Vector3(),eye=new T.Vector3(),begin=g.time
 const old={pitch:v.pitch,yaw:v.yaw,fov:c.fov}
 let recenter=null
 const pan=spec.pan??PI,home=yaw
 const halfTan=tan((spec.fov??43)*PI/360)
 function aim(dir){
  recenter={yaw:atan2(dir.x,-dir.z),pitch:atan2(dir.y,hypot(dir.x,dir.z))}
 }
 function move(dt){
  const rate=spec.rate??.787
  // The activity owns its own two angles. Parent look deltas on g.view
  // are replaced, never added twice. One stick is enough on touch.
  const dx=rate*((i.x||0)*dt/max(.43,cos(pitch))+(i.lookX||0)),dy=rate*((i.z||0)*dt*.842+(i.lookY||0))
  if(recenter&&hypot(dx,dy)>.001)recenter=null
  if(recenter){
   const a=angle(recenter.yaw-yaw),h=recenter.pitch-pitch
   const t=1-exp(-dt*5.452)
   yaw+=a*t;pitch+=h*t
   if(hypot(a,h)<.005)recenter=null
  }
  yaw=home+clamp(angle(yaw+dx-home),-pan,pan)
  pitch=clamp(pitch+dy,spec.low??-.969,spec.high??1.484)
  v.pitch=pitch;v.yaw=yaw;v.close=true
  forward.set(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
  eye.copy(position).addScaledVector(forward,spec.length||0)
  c.position.copy(eye);c.rotation.set(pitch,-yaw,0,'YXZ')
  const fov=2*atan(halfTan/min(1,c.aspect))*180/PI
  if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}
  g.magnification=max(1,tan(31*PI/180)/tan(c.fov*PI/360))
  mask.show(clamp((g.time-begin)*6.679,0,1))
 }
 function end(){
  v.pitch=old.pitch;v.yaw=old.yaw;v.close=false
  c.fov=old.fov;c.updateProjectionMatrix()
  g.magnification=1
  mask.show(0);pointer(null)
 }
 move(0)
 return {position,eye,forward,aim,move,end,pointer,get yaw(){return yaw},get pitch(){return pitch}}
}
