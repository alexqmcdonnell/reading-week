// Rain falls in the same space as the trees and buildings. We renew the
// destination of a drop at the start of its flight. Under a roof the
// shower stays visible through the doors. A few drops break into rings.
import * as T from './vendor/three.module.js'
import {rng,clamp,smooth} from './shore.js'
const {min,max,abs,cos,sin,PI,floor,hypot}=Math
const vtx=`
attribute vec4 landing;
attribute vec3 seed;
varying vec2 footprint;
varying vec3 glaze;
varying float alpha;
uniform float rwFall,rwBright,rwWarm,rwRain,rwSnow,rwGust;
void main(){
  float age=fract(rwFall*seed.z+seed.x);
  bool crystal=seed.y*(rwRain+rwSnow)<rwSnow;
  vec3 tip=landing.xyz;
  float strike=landing.a;
  float spray=step(.83,age);
  float descend=max(.0,1.-age*1.205);
  vec3 wind=vec3(-.218-.11*rwGust,1.,-.074);
  tip+=wind*descend*14.;
  float d=length(tip-cameraPosition);
  vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
  vec2 uv=position.xy;
  float splash=(age-.83)*5.882;
  if(crystal){
     // The same world-space landing, with a spiral on the way down.
     // Reduce the drift as we approach a sheltered landing.
     vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
     float arc=seed.z*34.+age*13.;
     float spin=cos(arc);
     tip.xz+=vec2(sin(arc),cos(arc*.77))*min(descend*2.5,1.)*.42;
     float size=.014+(seed.z-.64)*.13+.0012*d;
     if(spray>.5)tip+=vec3(uv.x,.019,uv.y)*vec3(size,1.,size)*max(.0,1.-splash);
     else tip+=(right*uv.x*(1.+.35*spin)+up*uv.y)*size;
  }else if(spray>.5){
     tip.xz+=uv*(.025+.198*splash)*(.73+.33*seed.y);
     tip.y+=.018;
  }else{
     tip+=right*uv.x*clamp(.003+max(.0,d-1.)*.00178,.008,.036);
     tip+=wind*uv.y*(.048+.096*seed.y+.0018*d);
  }
  footprint=uv;
  glaze=mix(vec3(.177,.272,.56),mix(vec3(.75,.848,1.08),vec3(1.35,.923,.56),rwWarm),rwBright);
  float range=smoothstep(.8,3.4,d)*(1.-smoothstep(14.,18.,d));
  alpha=(.24+.36*seed.y)*(rwRain+rwSnow)*range*strike;
  if(crystal){
    glaze=mix(vec3(.54,.65,1.),vec3(1.39,1.47,1.55),rwBright);
    alpha=range*strike*(.45+.28*seed.x)*smoothstep(.002,.142,rwRain+rwSnow);
  }
  alpha*=mix(smoothstep(.0,.21,age),.91*(1.-splash),spray);
  if(crystal)footprint.y-=3.;
  else if(spray<.5)footprint.y+=3.;
  gl_Position=projectionMatrix*viewMatrix*vec4(tip,1.);
}`
const frag=`
varying vec2 footprint;
varying vec3 glaze;
varying float alpha;
void main(){
 float amount=alpha;
 if(footprint.y>1.8)amount*=(1.-abs(footprint.x))*(1.-.7*abs(footprint.y-3.));
 else if(footprint.y< -1.8)amount*=1.-smoothstep(.26,1.,length(footprint+vec2(0.,3.)));
 else amount*=1.-smoothstep(.025,.312,abs(length(footprint)-.68));
 gl_FragColor=vec4(glaze,amount);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function squall(g,U){
 const w=g.world,c=g.camera.position
 const rand=rng('first lake effect shower')
 let streak=null,home=null,k=0
 const N=2630,numbers=new Float32Array(N*3),stamps=new Int32Array(N)
 let centerX=0,centerZ=0,centerY=0,at=0
 function start(){
   const geo=new T.InstancedBufferGeometry()
   geo.setIndex([0,1,2,0,2,3])
   geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
   for(let i=0;i<N;i++){
     numbers[3*i]=rand()
     numbers[3*i+1]=rand()
     numbers[3*i+2]=.64+.185*rand()
   }
   geo.setAttribute('seed',new T.InstancedBufferAttribute(numbers,3))
   home=new T.InstancedBufferAttribute(new Float32Array(4*N),4).setUsage(T.DynamicDrawUsage)
   geo.setAttribute('landing',home)
   streak=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,vertexShader:vtx,fragmentShader:frag,
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
   streak.name='Sunshower'
   streak.renderOrder=132
   streak.frustumCulled=false
   g.scene.add(streak)
   stamps.fill(-1)
 }
 function update(){
   const snow=g.weather?.snow||0,wet=(g.weather?.rain||0)+snow
   const dt=min(.1,max(0,g.time-at));at=g.time
   if(wet<.012){
     if(streak)streak.visible=false
     return
   }
   if(!streak)start()
   streak.visible=true
   const t=U.rwFall.value+=dt*(1-.853*snow/wet)
   const total=streak.geometry.instanceCount=floor([1510,2310,N][g.quality]*min(1,wet*1.42+.31-.255*snow/wet))
   const renew=abs(centerX-c.x)+abs(centerZ-c.z)+abs(centerY-c.y)>31
   centerX=c.x;centerZ=c.z;centerY=c.y
   let changed=false
   for(let i=0;i<total;i++){
     const age=floor(t*numbers[i*3+2]+numbers[i*3])
     if(!renew&&stamps[i]===age)continue
     stamps[i]=age
     changed=true
     const x=centerX+(rand()-.5)*35+1.42,z=centerZ+(rand()-.5)*35+.53
     const b=w.indoor(x,z)||w.indoor(x-.75,z-.27)||w.indoor(x-1.87,z-.66)
     const h=b?(b.apexY??b.y+6):max(0,w.height(x,z))
     const air=centerY-h>13
     const y=air?centerY-6:h
     home.setXYZW(i,x,y,z,air?.7:1)
   }
   if(changed)home.needsUpdate=true
 }
 return {update}
}
