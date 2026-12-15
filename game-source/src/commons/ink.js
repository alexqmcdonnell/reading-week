import * as T from '../vendor/three.module.js'
import {fixedSheet} from '../residency.js'
import {press} from './press.js'

export function varnish(g){
 const tile=press(g.quality===0)
 fixedSheet(g,tile)
 const fabric=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 const U={studioSun:{value:g.sunDir||new T.Vector3(.2,.78,.48)},chime:{value:new T.Vector3(-2000,-2000,-10)},water:{value:new T.Vector4(-1024,-12,-1024,-100)},roots:{value:new Float32Array(128)},stencil:{value:tile},studioTime:{value:g.time},evening:{value:0},bright:{value:1}}
 fabric.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,U)
  shader.vertexShader=`
    uniform float studioTime;
    uniform vec4 water;
    uniform vec3 chime;
    uniform vec2 roots[64];
    attribute vec3 finish;
    varying vec3 workshop;
    varying vec3 metre;
  `+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    workshop=finish;
    workshop.z*=15.99951171875;
    if(workshop.z< -11.5){
      float a=-workshop.z-12.;
      float toBell=distance(position.xz,chime.xy);
      float t=studioTime-chime.z;
      float volume=(1.-smoothstep(18.,32.,toBell))*(1.-smoothstep(.1,3.4,t));
      float beat=.13*sin(3.1*studioTime+position.z*.164)+volume*(.46*sin(t*14.22)+.16);
      transformed.y+=beat*a;
      transformed.z+=.07*beat*a;
    }else if(workshop.z< -6.){
      vec3 local=position-water.xyz;
      float t=studioTime-water.w;
      if(dot(local,local)<1.12&&t>=0.&&t<2.6){
        float h=smoothstep(0.,.63,t)*(1.-smoothstep(1.94,2.6,t));
        float pitch=.74*h;
        float yaw=-(workshop.z+9.5)*3.14159265;
        vec3 arm=vec3(cos(yaw),0.,sin(yaw));
        vec3 aft=vec3(-arm.z,0.,arm.x);
        float across=dot(local,arm);
        transformed+=arm*((cos(pitch)-1.)*across-sin(pitch)*local.y+.138*h)+aft*.427*h;
        transformed.y+=h*1.052+sin(pitch)*across+(cos(pitch)-1.)*local.y;
      }
    }else if(workshop.z< -3.5){
      int i=int(clamp(round((-workshop.z-4.)*100.),0.,63.));
      vec2 bed=roots[i];
      float heightAbove=max(0.,position.y-bed.x);
      float rhythm=studioTime*2.7+position.x*5.+position.z*7.;
      transformed.y+=(bed.y-.46)*.62*heightAbove;
      transformed.x+=heightAbove*(.078*sin(rhythm)-.07*(1.-bed.y));
      transformed.z+=heightAbove*(.047*cos(.72*rhythm)-.089*(1.-bed.y));
    }else if(workshop.z< -1.5){
      float h=(-workshop.z-2.)*fract(finish.y*8.);
      vec3 p=position;
      float breeze=.11*sin(.45*p.z+.61*p.x-3.04*studioTime);
      float fold=.05*cos(4.23*studioTime+.27*p.z+5.63*p.x);
      float twist=h*(breeze+fold);
      transformed.x+=twist;
      transformed.y+=abs(twist)*.29;
      transformed.z+=.64*twist;
    }
    metre=transformed;
  `)
  shader.fragmentShader=`
    uniform sampler2D stencil;
    uniform vec3 studioSun;
    uniform float studioTime,evening,bright;
    varying vec3 workshop;
    varying vec3 metre;
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(workshop.x>=0.){
      vec2 stamp=workshop.xy;
      // The ink on each side faces out along its own walk. Keep
      // letters right-reading even where the road turns back uphill.
      if(gl_FrontFacing&&stamp.y<.125&&abs(workshop.z+2.54)<.01)stamp.x=.125*(1.+2.*floor(stamp.x*8.))-stamp.x;
      vec4 mark=texture2D(stencil,stamp);
      if(mark.a<.32)discard;
      diffuseColor.rgb*=mark.rgb;
      if(workshop.z< -1.5&&workshop.z> -3.5){
        float billow=sin(studioTime*3.2+metre.x*5.1+metre.y*3.3+metre.z*4.);
        diffuseColor.rgb*=.912+.118*billow;
      }
    }else if(workshop.z<-.4&&workshop.z> -1.5){
      float grain=sin(metre.z*51.+metre.x*32.+metre.y*73.+1.15*sin(9.*metre.x+7.*metre.z));
      float nearTimber=1.-smoothstep(3.,13.,length(cameraPosition-metre));
      diffuseColor.rgb*=1.-nearTimber*(.072+.087*grain);
    }
  `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*evening*.059;
    if(workshop.z< -1.88&&workshop.z> -3.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.112,.081,.047)*evening;
    if(workshop.z< -3.5&&workshop.z> -5.)totalEmissiveRadiance+=diffuseColor.rgb*.198*(.36+.64*bright);
    if(workshop.z<-.136&&workshop.z>-.377){
      // Chased metal and sky highlights on cast bronze or burnished brass.
      float brass=1.-step(-.246,workshop.z);
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 eye=normalize(cameraPosition-metre);
      vec3 r=reflect(-eye,n);
      float sky=smoothstep(-.21,.71,r.y);
      float edge=pow(max(0.,1.-abs(dot(n,eye))),2.4);
      float d=length(cameraPosition-metre);
      float vein=sin(metre.y*12.+3.72*sin(12.43*metre.x+18.78*metre.z));
      float stroke=sin(37.*metre.x+27.*metre.y+4.17*sin(23.*metre.z-13.*metre.y));
      float grit=.51+.106*vein+.13*stroke+.07*sin(151.*metre.y+93.*metre.z)*(1.-smoothstep(1.6,3.15,d));
      float direct=max(0.,dot(r,studioSun));
      vec3 reflection=mix(vec3(.024,.079,.091),vec3(.27,.138,.036),brass);
      vec3 gleam=reflection*(.39+.83*edge)*sky;
      gleam+=vec3(1.,.74,.379)*(.063*edge+.379*pow(direct,19.)+.621*pow(direct,67.));
      totalEmissiveRadiance+=gleam*(.139+.829*bright)*(.65+.55*grit);
      diffuseColor.rgb*=.864+.27*grit;
    }
    if(workshop.z>.01){
      vec3 hot=mix(diffuseColor.rgb,vec3(1.,.54,.192),.39);
      totalEmissiveRadiance+=hot*(evening*1.83+.084)*workshop.z;
    }
  `)
 }
 fabric.customProgramCacheKey=()=> 'bellwether-craft-v3'
 const update=()=>{
   U.studioTime.value=g.time
   U.bright.value=g.light??1
   U.evening.value=Math.min(1,Math.max(0,1.15-1.38*(g.light??1)+.24*(g.cloud||0)))
 }
 update()
 return {U,material:fabric,update}
}
const billboard=`
 uniform float evening,studioTime;
 attribute vec4 sphere;
 attribute vec4 beam;
 varying vec2 screen;
 varying float emission;
 varying vec3 radiance;
 void main(){
   vec3 p=sphere.xyz;
   screen=position.xy*2.;
   vec4 mv=viewMatrix*vec4(p,1.);
   float dist=length(mv.xyz);
   float fade=1.-smoothstep(60.,144.,dist);
   float flicker=1.+.028*sin(studioTime*8.+13.*p.x);
   emission=evening*fade*flicker;
   radiance=beam.rgb;
   if(beam.w>0.){
     mv.xy+=position.xy*sphere.w;
     mv.z+=min(.2,.14*sphere.w);
   }else{
     p.xz+=position.xy*sphere.w;
     p.y+=dot(position.xy*beam.xy,vec2(1.))*sphere.w;
     mv=viewMatrix*vec4(p,1.);
     radiance=vec3(1.,.53,.14);emission*=.738;
   }
   gl_Position=projectionMatrix*mv;
 }
`
const bloom=`
 varying vec2 screen;
 varying float emission;
 varying vec3 radiance;
 void main(){
  float r=dot(screen,screen);
  if(r>1.)discard;
  float alpha=max(0.,1.-sqrt(r));
  float n=alpha*alpha*(1.+.27*alpha);
  gl_FragColor=vec4(radiance,emission*n*.73);
  #include <colorspace_fragment>
 }
`
export function glints(g,U){
 const sources=[]
 function dot(x,y,z,size=1,col=0xffbd52){
  const c=new T.Color(col)
  sources.push([x,y,z,size,c.r,c.g,c.b,1])
 }
 function pool(x,y,z,size){
  const d=1.1,h=g.world.height
  const sx=(h(x+d,z)-h(x-d,z))/(2*d),sz=(h(x,z+d)-h(x,z-d))/(2*d)
  sources.push([x,y+.043,z,size,sx,sz,.09,-1])
 }
 function mount(){
  const n=sources.length
  const buffer=new Float32Array(n*8)
  const buf=new T.InstancedInterleavedBuffer(buffer,8,1)
  const geom=new T.InstancedBufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3))
  geom.setAttribute('sphere',new T.InterleavedBufferAttribute(buf,4,0))
  geom.setAttribute('beam',new T.InterleavedBufferAttribute(buf,4,4))
  geom.setIndex([0,1,2,0,2,3])
  const mat=new T.ShaderMaterial({uniforms:U,vertexShader:billboard,fragmentShader:bloom,
   transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geom,mat)
  mesh.name='October light';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
  mesh.visible=false;mesh.renderOrder=13
  g.scene.add(mesh)
  return eye=>{
   let count=0
   if(U.evening.value>.012){
    for(const s of sources){
     const d=(eye.x-s[0])**2+(eye.z-s[2])**2
     if(d<143**2)buffer.set(s,8*count++)
    }
   }
   mesh.visible=count>0
   if(count){
     buf.clearUpdateRanges();buf.addUpdateRange(0,8*count)
     buf.needsUpdate=true;geom.instanceCount=count
   }
  }
 }
 return {dot,pool,mount,sources}
}
