// North Head. Each sweep turns the actual optic in the lantern room.
// The contact point at sea follows the same bearing as the beam.
import * as T from '../vendor/three.module.js'
import {glass} from './view.js'
const {PI,sin,cos,hypot,min,max,atan2,abs,exp}=Math
const Z=new T.Vector3(0,0,1),V=new T.Vector3()
export function sweep(g,b){
 const L=b?.lantern
 if(!L)return ()=>{}
 const beamInk=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
  uniforms:{intensity:{value:0},flare:{value:0}},
  vertexShader:`
   varying float shaft,seam;
   void main(){
    vec4 eye=modelViewMatrix*vec4(position,1.);
    shaft=position.z;
    vec3 n=normalize(normalMatrix*normal);
    seam=1.-abs(dot(n,normalize(-eye.xyz)));
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying float shaft,seam;
   uniform float intensity,flare;
   void main(){
    float a=smoothstep(.01,.057,shaft)*pow(max(.0,1.-shaft),1.41)*intensity;
    a*=.86+.14*seam;
    gl_FragColor=vec4(mix(vec3(1.,.77,.389),vec3(.362,.897,1.),flare),a);
    #include <colorspace_fragment>
   }`})
 beamInk.forceSinglePass=true
 const beam=new T.Mesh(new T.CylinderGeometry(.599,7.672,1,20,1,true).translate(0,-.5,0).rotateX(-PI/2),beamInk)
 beam.position.set(b.x,L.y,b.z);beam.name='Sweep'
 const echo=beam.clone()
 const lamp=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({
   uniforms:{amp:{value:0},t:{value:0},hit:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 point;void main(){point=(uv-.5)*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    varying vec2 point;uniform float amp,t,hit;
    void main(){
     float r=length(point),disc=max(.0,1.-r*r),ripple=sin(33.*r-6.4*t);
     float power=disc*disc*(.52+.083*ripple)+.251*(1.-smoothstep(.013,.167,abs(r-.73)));
     vec3 col=mix(vec3(1.,.824,.454),vec3(.299,1.,.834),hit);
     gl_FragColor=vec4(col,power*amp);
     #include <colorspace_fragment>
    }`}))
 lamp.name='Lamp on water'
 beam.renderOrder=15;echo.renderOrder=15;lamp.renderOrder=14
 g.scene.add(beam,echo,lamp)
 function update(){
  const active=L.manual,d=1-g.light,c=g.camera.position
  const visible=active||d>.12&&hypot(c.x-b.x,c.z-b.z)<470
  beam.visible=echo.visible=visible;lamp.visible=!!active
  if(!visible)return
  echo.visible=!active
  const C=cos(L.pitch),a=sin(L.pitch),u=sin(L.yaw)*C,v=-cos(L.yaw)*C
  V.set(u,a,v)
  const len=min(219,L.y/max(.014,-a))
  beam.quaternion.setFromUnitVectors(Z,V)
  const hit=max(0,L.flash-g.time)
  const flare=hit>0?.621+.379*sin(hit*13.783):0
  beamInk.uniforms.intensity.value=active?.034:.168*d
  beamInk.uniforms.flare.value=flare
  beam.scale.set(.88,.88,len)
  echo.scale.copy(beam.scale)
  echo.quaternion.setFromUnitVectors(Z,V.set(-u,a,-v))
  if(active){
   const x=b.x+u*len,z=b.z+v*len
   const w=10+4.4*flare
   lamp.position.set(x,.179,z);lamp.rotation.y=-L.yaw
   lamp.scale.set(w,1,w/max(.44,-a))
   const q=lamp.material.uniforms
   q.amp.value=.69+.39*d+flare*.51;q.t.value=g.time;q.hit.value=flare
  }
 }
 update()
 return update
}
export function lens(g,b,ships,activity){
 const lamp=b.lantern
 const scope=glass(g,{x:b.x,y:lamp.y,z:b.z,yaw:.311,pitch:-.492,pan:1.086,low:-.841,high:-.157,
   length:5.834,fov:35,rate:.657})
 let current=0,ready=false,sent=0,next=0
 const target=new T.Vector3()
 lamp.manual=true
 function before(dt){
  scope.move(dt)
  lamp.yaw=scope.yaw;lamp.pitch=scope.pitch
  const at=ships[current]
  target.set(at.x-b.x,(at.y||0)+1.52-lamp.y,at.z-b.z).normalize()
  const dot=target.dot(scope.forward)
  ready=dot>cos(.0564)
  scope.pointer(ready||sent===3?null:target,current===0?0xffad6d:0x7bc8ff)
  activity.brief={title:sent===3?'Two lights home':at.hull+' · '+at.name,stat:(+!!(sent&1)+ +!!(sent&2))+' / 2'}
 }
 function signal(){
  if(g.time<next)return
  if(!ready){
   g.sound('focus')
   // A gentle nudge rather than a lock. The keeper has the last few
   // degrees to steer by eye, and the boats continue along their paths.
   const a=atan2(target.x,-target.z),h=atan2(target.y,hypot(target.x,target.z))
   if(abs(scope.yaw-a)>.284||abs(scope.pitch-h)>.235){
    const y=a+.139*Math.sign(scope.yaw-a)
    scope.aim(new T.Vector3(sin(y)*cos(h),sin(h),-cos(y)*cos(h)))
   }
   return
  }
  const at=ships[current]
  g.sound('studio');g.sound('ship',at.x,at.z,.53)
  at.signalUntil=g.time+5
  lamp.flash=g.time+1.74
  g.fx('stars',at.x,2.3,at.z)
  sent|=1<<current;next=g.time+1.068
  current=1-current
  if(sent===3){
   g.award('sky',68,11,'Two lights home','north-lights')
   g.profile.records.northSignals=(g.profile.records.northSignals|0)+1;g.save()
  }
 }
 function offer(){
  const exiting=sent===3
  g.offer({id:'north-light',priority:99,label:exiting?'Leave the light':ready?'Send signal':'Aim beam',
   icon:exiting?'foot':ready?'stars':'camera',run:exiting?g.finish:signal,
   secondary:exiting?{label:'Again',icon:'arrow',run(){sent=0;current=0;next=g.time}}:{label:'Step back',icon:'foot',run:g.finish}})
 }
 function stop(){lamp.manual=false;scope.end()}
 before(0)
 return {before,offer,stop,get lens(){return scope},get target(){return target},get sent(){return sent}}
}
