// One transparent draw for all the vapour from the boilers, bakery flues,
// drinking chocolate stands and the odd wood stove on a crisp island day.
import * as T from '../vendor/three.module.js'
import {offset,rng} from '../shore.js'
const {max,min,sin,PI}=Math
export function draught(g,buildings){
 const P=[],pattern=[]
 for(const {b,vents} of buildings){
  const R=rng('october chimney '+b.id)
  if(!['cafe','pub','bakery'].includes(b.kind)&&b.id!=='works'&&b.id!=='bush'&&R()>.27)continue
  for(const [u,y,v,volume=1] of vents){
   const [x,z]=offset(b,u,v)
   const n=volume>1?11:8
   const seed=R()*24
   for(let i=0;i<n;i++){
    P.push(x,b.y+y,z);pattern.push(i/n,R()*6,seed,volume)
   }
  }
 }
 if(!P.length)return
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('eddy',new T.Float32BufferAttribute(pattern,4))
 const uniforms={air:{value:g.wind||new T.Vector3(.7,.05,.31)},t:{value:0},sun:{value:1},size:{value:600}}
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,vertexShader:`
 attribute vec4 eddy;
 uniform vec3 air;
 uniform float t;
 uniform float size;
 varying float amount;
 varying float grain;
 void main(){
   float a=fract(eddy.x+t*.172-.12*eddy.z);
   float billow=sin(t*1.27+eddy.z);
   float w=eddy.w;
   float lift=(1.+.09*billow)*a;
   vec3 wobble=vec3(cos(eddy.y),0.,sin(eddy.y))*a*.91;
   vec3 p=position+w*(wobble+air*lift*lift*7.7+vec3(0.,lift*3.97,0.));
   vec4 view=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*view;
   float d=max(1.,-view.z);
   float diameter=(.187+2.97*a)*w;
   gl_PointSize=clamp(diameter*size*projectionMatrix[1][1]*.5/d,1.,88.);
   float burst=.61+.39*sin(t*1.61+eddy.z-a*7.);
   amount=(1.-smoothstep(80.,200.,d))*min(a*9.,1.)*pow(1.-a,1.42)*burst*.372;
   grain=eddy.y+t*.51;
 }`,fragmentShader:`
 varying float amount;
 varying float grain;
 uniform float sun;
 void main(){
   vec2 p=gl_PointCoord*2.-1.;
   float a=dot(p,p);
   if(a>=1.||amount<.002)discard;
   float f=(.853+.147*cos(p.x*6.+grain)*sin(p.y*8.-grain))*(1.-a)*(1.-a);
   gl_FragColor=vec4(mix(vec3(.216,.232,.312),vec3(1.,.947,.874),sun),amount*f);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`})
 const steam=new T.Points(geo,mat)
 steam.name='Wood smoke';steam.renderOrder=2;g.scene.add(steam)
 return ()=>{uniforms.t.value=g.time;uniforms.sun.value=g.light??1;uniforms.size.value=g.renderer?.domElement?.height||584}
}
