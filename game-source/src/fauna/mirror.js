// A small patch at lake level, aligned to the sightline between each
// bird and the camera. Ray-cast its reflection against the real, moving
// locations of the breast and head. No duplicate scene or render target.
import * as T from '../vendor/three.module.js'
import {cos,sin,min,max,hypot,smooth} from './parts.js'
const vertex=`
 attribute vec4 bird;
 attribute vec4 crown;
 attribute vec3 heading;
 varying vec4 animal;
 varying vec4 head;
 varying vec3 body;
 varying vec3 lake;
 void main(){
    lake=position;animal=bird;body=heading;head=crown;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const fragment=`
 varying vec4 animal;
 varying vec4 head;
 varying vec3 body;
 varying vec3 lake;
 uniform float seconds;
 uniform float daylight;
 vec3 along(vec3 a,vec2 h){
   return vec3(dot(a.xz,h),a.y,dot(a.xz,vec2(h.y,-h.x)));
 }
 float image(vec3 ray,vec3 eye,vec3 centre,vec3 r){
   vec3 o=(eye-centre)/r;
   vec3 dir=normalize(ray/r);
   vec3 q=o-dir*min(0.,dot(o,dir));
   return 1.-smoothstep(.62,1.29,dot(q,q));
 }
 void main(){
    vec3 toLake=lake-cameraPosition;
    float d=length(toLake);
    vec3 ray=toLake/d;
    ray.y=abs(ray.y);
    float scale=animal.w;
    vec3 origin=along(lake-animal.xyz,body.xy)/scale;
    vec3 look=along(ray,body.xy);
    vec3 skull=along(head.xyz-animal.xyz,body.xy)/scale;
    // The fine wind chop breaks the reflection into little ink strokes.
    float chord=lake.x*1.71+lake.z*2.47;
    float wave=sin(5.3*chord+seconds*2.7)*.21;
    float narrow=dot(lake.xz-animal.xz,ray.xz);
    float h=sin(117.*narrow+wave+seconds*3.7);
    float u=cos(64.*narrow+1.3*chord+seconds*2.9);
    float v=sin(45.*narrow+1.9*chord-seconds*3.8);
    look.xz+=vec2(.048*h+.035*u,.036*v-.025*u);
    look.y=max(.016,look.y+.063*u+.043*h+.009*v);
    float breast=image(look,origin,vec3(0.,.005,-.008),vec3(.17,.17,.392));
    float hood=image(look,origin,skull,vec3(.093,.096,.128));
    vec3 collar=mix(vec3(0.,.0,.209),skull,.548);
    float throat=image(look,origin,collar,vec3(.094,.188,.119));
    float reflection=max(max(breast,hood),throat);
    float shape=length(origin.xz/vec2(.164,.364));
    float shade=1.-smoothstep(.81,1.65,shape);
    float lip=(1.-smoothstep(.013,.083,abs(shape-1.086-.041*h)))*.57;
    float alpha=body.z;
    float edge=smoothstep(.0,.46,look.y+.19);
    float k=max(reflection*(.396+.132*u+.044*h)*edge,.732*shade);
    k=max(k,lip);
    if(k*alpha<.015)discard;
    float pearl=clamp(.79*lip+.147*(h+1.)*throat+.167*breast*max(.0,u-.47),.0,.81);
    vec3 col=mix(vec3(.015,.022,.053),vec3(.847,.998,.952),pearl);
    gl_FragColor=vec4(col*(.246+.754*daylight),k*alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }
`
export function reflection(g){
 const count=8
 const quad=new T.BufferGeometry(),index=[]
 function data(name,k){
    const attr=new T.BufferAttribute(new Float32Array(count*k*4),k)
    attr.setUsage(T.DynamicDrawUsage)
    quad.setAttribute(name,attr)
    return attr
 }
 const pos=data('position',3),shape=data('bird',4),crown=data('crown',4),heading=data('heading',3)
 for(let i=0;i<count*4;i+=4)index.push(i,i+1,i+2,i+1,i+3,i+2)
 quad.setIndex(index)
 const uniforms={seconds:{value:0},daylight:{value:1}}
 const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,
  transparent:true,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 const sheet=new T.Mesh(quad,mat)
 sheet.visible=false;sheet.renderOrder=1;sheet.name='Ink in the narrows'
 sheet.frustumCulled=false
 g.scene.add(sheet)
 let used=0
 const crownPt=new T.Vector3(),breast=new T.Vector3()
 function write(eye,n,bone,d){
   if(used===count||d>32||eye.y<.041||n.under>.379)return
   const dx=eye.x-n.x,dz=eye.z-n.z
   const length=max(.131,hypot(dx,dz))
   const s=dx/length,c=dz/length
   const opacity=smooth(32,18,d)*smooth(.381,.091,n.under)*smooth(.037,.221,eye.y)
   const height=min(5.693,.71+length*.689/(eye.y+.412))
   bone[2].getWorldPosition(crownPt)
   bone[0].getWorldPosition(breast)
   const scale=n.scale
   for(let j=0;j<4;j++){
     const k=4*used+j
     const v=j<2?-.767:height,u=(j&1)?.71:-.71
     pos.setXYZ(k,n.x+c*u+s*v,.009,n.z-s*u+c*v)
     shape.setXYZW(k,breast.x,breast.y,breast.z,scale)
     crown.setXYZW(k,crownPt.x,crownPt.y,crownPt.z,0)
     heading.setXYZ(k,cos(n.yaw),sin(n.yaw),opacity)
   }
   used++
 }
 function flush(){
   sheet.visible=used>0
   if(!used)return
   uniforms.seconds.value=g.time%270
   uniforms.daylight.value=g.light??1
   quad.setDrawRange(0,6*used)
   pos.needsUpdate=shape.needsUpdate=crown.needsUpdate=heading.needsUpdate=true
   used=0
 }
 return {write,flush,sheet}
}
