// The lightkeeper's late watch. One short auroral display in the north
// and two or three fast meteors on a clear evening. Both use sky depth,
// so trees, the dome and the headframe can genuinely occlude the view.
import * as T from '../vendor/three.module.js'
const {max,min,sin,cos,floor}=Math
const fade=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const drape=`
uniform float phase;
varying vec2 cloth;
varying float warp;
void main(){
 // Fold the lower, bright edge into a receding wave. The upper light
 // follows the field lines into a taller purple fan.
 float a=(uv.x-.5)*2.392;
 float u=a+.046*sin(4.81*a+.51*phase)+.023*sin(13.19*a+.32*phase);
 float h=.172+.046*sin(u*5.34+.14*phase)+.061*sin(9.*u+.322*phase+1.1);
 h+=.016*sin(u*17.2-.413*phase)+.063*(1.-abs(a));
 float curtain=.29+.157*(.5+.5*sin(6.6*a+.185*phase+1.8));
 float y=h+curtain*(uv.y-.146);
 warp=u;
 cloth=uv;
 vec3 d=vec3(sin(a+.054*uv.y),y,-cos(a+.054*uv.y));
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*d,1.);
 gl_Position=clip.xyww;
}`
const fringe=`
uniform float phase,level;
varying vec2 cloth;
varying float warp;
void main(){
 float x=warp;
 float ray=.77+.12*cos(56.74*x+.616*phase)+.079*sin(129.*x-.772*phase);
 ray+=.063*cos(277.*x-.981*phase);
 float wave=.513+.251*sin(11.46*x-.29*phase)+.217*cos(5.31*x+.22*phase);
 float h=cloth.y-.024*ray-.018*sin(x*22.56-.142*phase);
 float base=smoothstep(.015,.177,h)*(1.-smoothstep(.174,.429,h));
 float fan=smoothstep(.086,.271,h)*(1.-smoothstep(.29,.947,h));
 float edge=1.-smoothstep(.251,.499,abs(cloth.x-.5));
 float bright=level*edge*ray*wave;
 vec3 c=vec3(.072,.711,.411)*base;
 c+=mix(vec3(.053,.474,.337),vec3(.274,.079,.428),smoothstep(.219,.536,h))*fan;
 gl_FragColor=vec4(c,bright);
}`
const course=`
uniform vec3 start,axis;
uniform float progress;
varying vec2 line;
void main(){
 float span=.037+progress*.316+.191*(uv.x-1.);
 vec3 right=normalize(cross(axis,start));
 vec3 p=start+axis*span+right*(uv.y-.5)*.015;
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
 gl_Position=clip.xyww;
 line=uv;
}`
const streak=`
uniform float progress,strength;
varying vec2 line;
void main(){
 float glow=(1.-smoothstep(.756,1.,progress))*smoothstep(.0,.235,progress);
 float d=abs(line.y-.5);
 float w=line.x*line.x;
 float soften=min(.29,max(.061,fwidth(line.y)*.48));
 float core=(1.-smoothstep(.0,soften+.081,d))*w;
 float head=smoothstep(.938,1.,line.x)*exp(-3.36*d);
 float tail=max(0.,.37-d)*w;
 gl_FragColor=vec4(vec3(1.,.913,.801)*core+vec3(.39,.718,1.)*(head+.376*tail),strength*glow);
}`
export function watch(g){
 const phase={value:0},level={value:0},progress={value:0},strength={value:0}
 const start={value:new T.Vector3()},axis={value:new T.Vector3()}
 function event(name,order,steps,vertexShader,fragmentShader,uniforms){
  const geo=new T.PlaneGeometry(1,1,steps,1)
  const light=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,
    depthWrite:false,depthTest:true,transparent:true,side:T.DoubleSide,forceSinglePass:true,
    blending:T.AdditiveBlending,toneMapped:false})
  const o=new T.Mesh(geo,light)
  o.frustumCulled=false;o.renderOrder=order;o.name=name;o.visible=false
  g.scene.add(o)
  return o
 }
 const curtain=event('North Head aurora',449,118,drape,fringe,{phase,level})
 const spark=event('Lake meteor',450,1,course,streak,{start,axis,progress,strength})
 function update(night,optic){
  const day=g.day||1,t=g.time,hour=g.hour
  const clear=night*(1-.613*(g.cloud||0))
  const k=(hour-(22+52/60))/(56/60)
  phase.value=day*4.89+t*.417
  level.value=.812*clear*fade(k*3.71)*fade((1-k)*4)*(optic?.46:1)
  curtain.visible=level.value>.002
  const loop=floor(t/73.31)
  const age=t-loop*73.31-7.15-6.81*sin(loop*11.59+4.374)*sin(loop*19.816)
  spark.visible=!optic&&night>.58&&age>=0&&age<.84
  if(!spark.visible)return
  const bearing=.669*sin(loop*19.37-.13)
  start.value.set(sin(bearing),.51+.185*cos(16.45*loop),-cos(bearing))
  axis.value.set(.853*(loop%2?-1:1),-.576,0).normalize()
  strength.value=clear
  progress.value=age/.84
 }
 return {update,get bright(){return level.value>.046}}
}
