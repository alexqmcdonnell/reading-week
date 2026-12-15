// A player's own figure turns on the same sidereal axis as the catalogue.
// All marks share depth with the sky. A pine or the far shore can eclipse
// a star. The camera never needs to know the drawing is present.
import * as T from '../vendor/three.module.js'
import {cells,project,maxStars} from './figures.js'
const {min,max,floor,cos}=Math
const vertex=`
uniform mat3 equator;
uniform float preview,playback,cue,night,resolution,optic,seconds;
attribute vec3 shade,strike;
varying vec3 colour;
varying float alpha,across,heat;
void main(){
 vec3 p=equator*position;
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
 gl_Position=clip.xyww;
 float show=1.-step(.5,abs(preview-strike.x));
 float singing=1.-step(.5,abs(playback-strike.x));
 float solo=step(-.5,preview);
 float awake=mix(night*(1.-.77*optic),show,solo);
 float t=cue-strike.y;
 float lit=mix(1.,smoothstep(-.017,.077,t),show);
 heat=singing*smoothstep(-.03,.038,t)*(1.-smoothstep(.084,.616,t));
 float visible=smoothstep(.02,.18,p.y);
 alpha=awake*lit*mix(visible,1.,show);
 colour=mix(shade,vec3(1.),.23+.3*heat);
 across=strike.z;
 #ifdef DOTS
  float pulse=.93+.076*sin(seconds*2.3+strike.y*9.317);
  gl_PointSize=resolution*(11.4+9.2*show+14.*heat)*pulse;
  alpha*=pulse;
 #else
  alpha*=.37+.35*show+.29*heat;
 #endif
}
`
const fragment=`
varying vec3 colour;
varying float alpha,across,heat;
void main(){
 #ifdef DOTS
  vec2 uv=gl_PointCoord*2.-1.;
  float d=length(uv);
  float spike=exp(-28.*min(abs(uv.x),abs(uv.y)))*(1.-smoothstep(.04,.961,d));
  float core=2.57*exp(-57.*d*d)+.41*exp(-5.34*d*d)+(.512+.76*heat)*spike;
  float halo=heat*exp(-96.*(d-.58)*(d-.58))*.44;
  gl_FragColor=vec4(colour*(core+halo),alpha);
 #else
  gl_FragColor=vec4(colour,alpha*(1.-smoothstep(.14,1.,abs(across))));
 #endif
 #include <colorspace_fragment>
}
`
export function nocturne(g,sky,album){
 let start=-1000,now=-1,notes=[],count=0,preview=-1,expected=0
 const c=g.camera,front=new T.Vector3(),aim=new T.Vector3()
 let dots=null,wire=null
 const uniforms={...sky.skyUniforms,preview:{value:-1},playback:{value:-1},cue:{value:0},seconds:{value:0}}
 function object(stars){
   const n=4*maxStars*(stars?1:6)
   const geo=new T.BufferGeometry()
   for(const attr of ['position','shade','strike'])geo.setAttribute(attr,new T.BufferAttribute(new Float32Array(n*3),3))
   const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,depthWrite:false,depthTest:true,
    side:T.DoubleSide,forceSinglePass:true,transparent:true,blending:T.AdditiveBlending,toneMapped:false,defines:stars?{DOTS:1}:{}})
   const o=stars?new T.Points(geo,mat):new T.Mesh(geo,mat)
   o.visible=o.frustumCulled=false
   o.renderOrder=stars?455:454;o.name=stars?'The little northern lights':'The lacemaker’s table'
   g.scene.add(o)
   return o
 }
 const tune=n=>min(.374,2.779/n)
 function stitch(){
   if(!dots&&!album.plates.some(Boolean))return
   dots??=object(true);wire??=object(false)
   let n=0,m=0
   for(const {id,colour} of cells){
     const a=album.plates[id]
     if(!a)continue
     const points=project(id,a)
     const col=new T.Color(colour)
     const k=tune(points.length)
     const put=(o,i,v,f,w=0)=>{
       const z=o.geometry.attributes
       z.position.setXYZ(i,v.x,v.y,v.z)
       z.shade.setXYZ(i,col.r,col.g,col.b)
       z.strike.setXYZ(i,id,f*k,w)
     }
     const lit=new Set()
     for(let j=0;j<points.length;j++){
       const v=points[j],key=a.ink[j].join('/')
       if(!lit.has(key))put(dots,n++,v,j)
       lit.add(key)
       if(!j)continue
       const u=points[j-1]
       const d=u.clone().cross(v).setLength(.00225)
       const A=u.clone().sub(d),B=u.clone().add(d),C=v.clone().add(d),D=v.clone().sub(d)
       put(wire,m++,A,j-1,-1);put(wire,m++,B,j-1,1);put(wire,m++,C,j,1)
       put(wire,m++,A,j-1,-1);put(wire,m++,C,j,1);put(wire,m++,D,j,-1)
     }
   }
   for(const o of [dots,wire]){
     o.geometry.setDrawRange(0,o===dots?n:m)
     for(const attr of Object.values(o.geometry.attributes))attr.needsUpdate=true
   }
 }
 // Stars at the very top of the plate play the high G, a little lower
 // on the plate the open strings. Their rhythm follows the drawing order.
 function play(id,full){
   const plate=album.plates[id]
   if(!plate)return
   start=g.time+(full?.28:.22);now=id;notes=[];count=0
   const step=tune(plate.ink.length)
   for(let i=0;i<plate.ink.length;i++){
     const y=plate.ink[i][1]
     const name='ivory'+max(1,min(4,3-floor(y/500)-1))
     const delay=i*step
     if(i>0&&delay<notes[notes.length-1].delay+(full?.123:.246))continue
     if(!full&&notes.length===5)break
     notes.push({delay,name})
   }
 }
 function ring(){
   if(!dots||g.light>.29||g.activity||g.view.pitch<.176||g.time-start<5||g.world.indoor(g.player.x,g.player.z)&&!g.player.airborneRoof)return false
   c.getWorldDirection(front)
   let best=cos(.32),id=-1
   for(const q of cells)if(album.plates[q.id]){
     const dot=aim.copy(q.f).applyMatrix3(sky.matrix).dot(front)
     if(dot>best){best=dot;id=q.id}
   }
   if(id<0)return false
   play(id,false)
   return true
 }
 function show(id){
   sky.personal(id)
   preview=id
   if(id<0){notes=[];now=-1;start=-1e3}
   else play(id,true)
 }
 function update(){
   if(!dots)return
   const t=g.time-start
   const on=preview>=0||uniforms.night.value>.004
   dots.visible=wire.visible=on
   uniforms.preview.value=preview;uniforms.cue.value=t
   uniforms.playback.value=now;uniforms.seconds.value=g.time
   while(count<notes.length&&t>=notes[count].delay){
     const {name,delay}=notes[count++]
     if(on&&t-delay<.12&&g.time>=expected){
       g.sound(name)
       expected=g.time+.074
     }
   }
 }
 stitch()
 return {update,stitch,show,ring,get stars(){return dots},get lines(){return wire}}
}
