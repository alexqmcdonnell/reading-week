// Survey instruments. The player looks through the actual eyepiece,
// with a narrow camera frustum and a ground reticle. The island remains
// rendered at normal scale, including the sky and the rest of the clock.
import * as T from '../vendor/three.module.js'
import {Sheet,WOOD,FLAT,releaseBench} from './fabric.js'
const {sin,cos,PI,hypot,max,min,exp,atan2,abs}=Math
const iron=0x21323a,bronze=0x875b2c,brass=0xd8a452,bright=0xffda77,
 black=0x11212c,teal=0x1b554d,wood=0x914e2b,glass=0x376f81
const TAU=PI*2,clamp=(v,l,h)=>min(h,max(l,v))
const angle=a=>atan2(sin(a),cos(a))
function objective(f){
 const n=20
 const shape=[[.12,.067,black],[.067,.068,brass],[.148,.113,iron],[.045,.149,bronze],
  [.064,.163,bright],[.167,.156,teal],[.716,.172,brass],[.059,.196,bright],
  [.04,.198,bronze],[.079,.213,brass],[.198,.215,teal],[.035,.223,bright],[.09,.239,iron]]
 let y=-.664,r=.081
 for(const [h,R,c]of shape){
  f.turn(0,y,0,r,R,h,n,c)
  y+=h;r=R
 }
 f.turn(0,y+.008,0,.206,.205,.027,n,glass)
 f.turn(0,y+.036,0,.176,.152,.016,n,black)
 for(let k=0;k<9;k++)f.turn(0,-.436+k*.012,0,.118,.118,.005,16,brass)
 f.turn(0,-.021,0,.176,.174,.129,20,iron)
 for(const q of [-1,1])f.turn(0,.042+q*.067,0,.181,.183,.022,n,bright)
 f.turn(0,.346,0,.189,.194,.063,20,teal)
 f.turn(0,.403,0,.192,.195,.042,20,bronze)
 for(let i of [-1,1]){
  f.face(0,0,PI*i*.5)
  f.round(0,.042,.209,.111,0,iron,14)
  f.round(0,.042,.224,.091,0,bronze,16)
  f.round(0,.042,.238,.072,0,bright,8)
  f.round(0,.042,.241,.038,0,black,6)
 }
}
function mount(f){
 for(let k=0;k<3;k++){
  f.face(0,0,k*TAU/3+.318)
  f.bar(.079,1.229,.443,.014,0,.097,.096,wood,WOOD)
  f.bar(.291,.513,.443,.015,0,.063,.113,brass)
  f.turn(.423,.011,0,.087,.086,.101,8,black)
  f.turn(.326,.41,0,.084,.084,.088,8,iron)
  f.bar(.339,.33,0,.468,0,.043,.058,bronze)
 }
 f.face()
 f.turn(0,1.087,0,.192,.182,.199,14,teal)
 f.turn(0,1.129,0,.204,.203,.058,14,bright)
 f.turn(0,1.233,0,.207,.215,.064,14,iron)
 f.turn(0,1.295,0,.089,.089,.073,14,brass)
}
function head(f){
 f.turn(0,-.247,0,.235,.243,.071,12,brass)
 for(const i of [-1,1]){
  f.box(.217*i,-.109,0,.042,.266,.089,brass)
  f.face(0,0,PI*i*.5)
  f.round(0,.042,.243,.109,0,bronze,13)
  f.round(0,.042,.247,.078,0,iron,12)
  f.round(0,.042,.259,.061,0,bright,8)
  f.face()
 }
}
export function ocular(g){
 if(g.ocular)return g.ocular
 const uniforms={aspect:{value:1},opacity:{value:0}}
 const ink=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,
  vertexShader:'varying vec2 v; void main(){v=position.xy;gl_Position=vec4(v,0.,1.);}',
  fragmentShader:`
   uniform float aspect,opacity;
   varying vec2 v;
   void main(){
    vec2 p=v*max(vec2(1.),vec2(aspect,1./aspect));
    vec2 a=abs(p);
    float r=max(.0001,length(p)),aa=max(fwidth(r),.00064);
    float fade=smoothstep(.58,.982,r);
    float rim=smoothstep(.944,.972,r);
    float patina=(1.-smoothstep(.986-aa,.986+aa,r))*smoothstep(.976-aa,.976+aa,r);
    float m=min(a.x,a.y),M=max(a.x,a.y);
    float crossbar=(1.-smoothstep(.0013,.0013+aa,m))*smoothstep(.036,.044,M)*(1.-smoothstep(.129,.148,M));
    float distant=(1.-smoothstep(.0018,.003+aa,m))*smoothstep(.587,.596,M)*(1.-smoothstep(.871,.879,M));
    float grade=(1.-smoothstep(.02,.023+aa,m))*(1.-smoothstep(.002,.002+aa,abs(fract(M*18.+.5)-.5)/18.))
      *smoothstep(.57,.59,M)*(1.-smoothstep(.869,.88,M));
    float ring=1.-smoothstep(.002,.002+aa,abs(r-.029));
    float reticle=max(ring,max(crossbar,max(grade,distant)));
    vec3 c=mix(vec3(.003,.007,.009),vec3(.48,.31,.109),patina*clamp(.65+.39*p.y,0.,1.));
    c=mix(c,vec3(1.,.706,.283),reticle);
    gl_FragColor=vec4(c,opacity*max(.914*reticle,max(.283*fade,rim)));
    #include <colorspace_fragment>
   }`
 })
 const mask=new T.Mesh(new T.PlaneGeometry(2,2),ink)
 mask.frustumCulled=false;mask.renderOrder=2024;mask.visible=false
 mask.name='Ground-glass reticle'
 g.scene.add(mask)
 g.ocular={show(amount){
  uniforms.aspect.value=g.camera.aspect;uniforms.opacity.value=amount;mask.visible=amount>.005
 }}
 return g.ocular
}
export function makeScope(g,spec){
 const material=g.college?.art?.mat||new T.MeshLambertMaterial({vertexColors:true})
 const {x,y,z,yaw:home=0,pitch:horizon=0,pan=PI,low=-.83,high=.87}=spec
 const root=new T.Group()
 root.position.set(x,y,z)
 const draw=fn=>{
  const f=new Sheet();fn(f)
  return new T.Mesh(f.geometry(),material)
 }
 const base=draw(mount),turret=draw(head),tube=draw(objective)
 root.add(base,turret);turret.add(tube)
 turret.position.y=1.582
 root.name=spec.name||'Brass field glass'
 g.scene.add(root)
 const v=g.view,c=g.camera,glass=ocular(g)
 const fovs=spec.fovs||[31,16,8.5]
 let active=false,level=0,start=0,fov=62,last=0,old={yaw:0,pitch:0},yaw=home,pitch=horizon
 function aim(yaw,pitch){
  turret.rotation.y=PI-yaw
  tube.rotation.x=PI*.5-pitch
 }
 function begin(){
  if(active)return
  active=true;start=g.time
  old.yaw=v.yaw;old.pitch=v.pitch
  v.yaw=yaw;v.pitch=pitch
  level=0;fov=c.fov
  g.sound('focus')
 }
 function end(){
  if(!active)return
  active=false
  glass.show(0);g.magnification=1
  v.yaw=old.yaw;v.pitch=old.pitch;v.close=false
  c.fov=fov;c.updateProjectionMatrix()
 }
 function zoom(){
  if(!active)return
  level=(level+1)%fovs.length
  g.sound('focus')
 }
 function update(dt){
  root.visible=active||hypot(c.position.x-x,c.position.z-z)<68
  if(!active)return
  const mode=g.input
  const speed=.784/(1+.611*level)
  const u=angle(v.yaw-yaw)*speed+(mode.x||0)*dt*speed*1.148
  const p=(v.pitch-pitch)*speed+(mode.z||0)*dt*speed*.792
  const turn=clamp(angle(yaw+u-home),-pan,pan)
  yaw=home+turn;pitch=clamp(pitch+p,low,high)
  if(g.time-last>.47&&(abs(u)+abs(p)>.0021)){
   g.sound('reel',x,z,.38);last=g.time
  }
  v.yaw=yaw;v.pitch=pitch;v.close=true
  aim(yaw,pitch)
  const length=1.347,C=cos(pitch)
  c.position.set(x+length*sin(yaw)*C,y+1.595+length*sin(pitch),z-length*cos(yaw)*C)
  c.rotation.set(pitch,-yaw,0,'YXZ')
  c.fov+=(fovs[level]-c.fov)*(1-exp(-dt*13.12))
  c.updateProjectionMatrix()
  g.magnification=Math.tan(31*PI/180)/Math.tan(c.fov*PI/360)
  glass.show(min(1,(g.time-start)*5.83))
 }
 aim(home,horizon)
 releaseBench()
 return {root,x,y,z,update,begin,end,zoom,get yaw(){return yaw},get pitch(){return pitch},get level(){return level},get active(){return active},
  get nextZoom(){return Math.round(Math.tan(31*PI/180)/Math.tan(fovs[(level+1)%fovs.length]*PI/360))+'×'}}
}
