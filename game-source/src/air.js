import {squall} from './squall.js'
// Lake Superior in the space of an October afternoon. The atmosphere,
// reflected sky and warm light in the buildings share the same clock.
import * as T from './vendor/three.module.js'
import {clamp,smooth,mix,rng} from './shore.js'
const {sin,cos,max,min,abs,pow,PI,round}=Math
const tau=2*PI
export function grainTexture(seed=31,n=256){
 const rand=rng(seed),arr=new Uint8Array(n*n*4)
 for(let i=0;i<arr.length;i++)arr[i]=rand()*256
 const t=new T.DataTexture(arr,n,n,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter
 t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
const glslSky=`
uniform sampler2D rwGrain;
uniform vec3 rwSun;
uniform vec3 rwEdge;
uniform vec3 rwBlue;
uniform vec3 rwMist;
uniform vec3 rwHalo;
uniform vec3 rwRay;
uniform float rwBright;
uniform float rwWarm;
uniform float rwCloud;
uniform float rwRain;
uniform float rwDamp;
uniform float rwGust;
uniform float rwBow;
uniform float rwSec;
float gr(vec2 p){return texture2D(rwGrain,(p+.5)/256.).r;}
float banks(vec2 p){
 float f=gr(p)*.54;
 p=mat2(1.75,1.26,-1.26,1.75)*p+13.;
 f+=.245*gr(p);
 p=mat2(1.75,1.36,-1.36,1.75)*p-9.;
 f+=.129*gr(p)+.061*gr(p*2.16)+.025*gr(p*4.84);
 return f;
}
vec3 dome(vec3 ray,float detail){
 float y=clamp(ray.y,0.,1.);
 float altitude=pow(y,.57);
 float sun=clamp(dot(rwSun,ray),0.,1.);
 float halo=pow(sun,5.)*.75+pow(sun,24.)*.43;
 vec3 col=mix(rwEdge,rwBlue,smoothstep(.0,.725,altitude));
 col+=rwHalo*halo*(1.05-y*.41);
 if(detail>.5){
   vec2 p=ray.xz/(max(y,.0)+.145);
   p=p*vec2(2.8,4.2)+vec2(-.027,.005)*rwSec;
   float v=banks(p);
   float l=gr(p*.39+vec2(4.8,.0));
   float e=v*.81+l*.19+rwCloud*.19;
   float clouds=smoothstep(.546,.721,e)*smoothstep(.026,.205,y);
   vec3 shade=mix(vec3(.047,.052,.106),mix(vec3(.66,.72,.83),vec3(.65,.252,.19),rwWarm),rwBright);
   vec3 lit=mix(vec3(.103,.12,.195),mix(vec3(1.58,1.49,1.29),vec3(1.88,.7,.26),rwWarm),rwBright);
   float rim=clamp((.73-e)*4.1+.35*(v-l),.0,1.);
   vec3 vapor=mix(shade,lit,rim+sun*.12);
   vapor+=rwHalo*pow(sun,11.)*(rim+.1);
   // Low, blue squall over the island. Let amber highlights through
   // the breaks in the cloud layer. The far edge is lit from behind.
   vec2 base=vec2(-2.1,.49)*rwSec*.022+p*.57;
   float low=gr(base+vec2(1.15,2.8))*.425+v*.575;
   float cover=smoothstep(.32,.63,low+rwRain*.23)*smoothstep(.018,.19,y);
   vec3 bank=mix(rwBlue*.36,rwMist*.79,rim*.79);
   col=mix(col,vapor,clouds*(.9-.21*rwCloud));
   col=mix(col,bank,rwRain*cover);
   if(rwBow>.01){
      // Colour is concentrated at a 42 degree radius from the anti-solar point.
      float radius=length(ray+rwSun);
      vec3 dispersion=(radius-vec3(.728,.711,.695))*69.;
      vec3 spectrum=exp(-dispersion*dispersion);
      vec3 light=vec3(1.,.71,.98)*spectrum;
      float rim2=exp(-6500.*(radius-.862)*(radius-.862));
      col+=rwBow*(.29*light+.036*rim2+vec3(.036)*smoothstep(.0,.09,.71-radius))*smoothstep(.01,.19,y);
   }
   if(rwBright<.32){
    vec2 field=ray.xz/(.12+y)*100.;
    vec2 st=fract(field)-.5;
    float h=texture2D(rwGrain,(floor(field)+.5)/256.).a;
    float particles=step(.979,h)*exp(-42.*dot(st,st));
    col+=particles*(.15+.08*sin(rwSec*.79+h*5100.))*(1.-smoothstep(.0,.32,rwBright))*smoothstep(.1,.4,y);
    float moon=length(-rwSun-ray);
    col+=vec3(1.1,1.25,1.44)*(.18*exp(-10.*moon)+1.3*(1.-smoothstep(.024,.026,moon)));
   }
 }
 col+=rwRay*(pow(sun,96.)*.18+pow(sun,490.)*.24+pow(sun,2200.)*.6+4.*(1.-smoothstep(.017,.020,length(rwSun-ray))));
 col=mix(rwMist,col,smoothstep(-.074,.075,ray.y));
 return col;
}
`
const fullVertex=`
 varying vec3 vDirection;
 void main(){
   vDirection=position;
   vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
   gl_Position=q.xyww;
 }
`
const fullFragment=glslSky+`
 varying vec3 vDirection;
 void main(){
   vec3 ray=normalize(vDirection);
   vec3 col=dome(ray,1.);
   // Parallel sheets of greenstone and diabase on the mainland.
   // Light drops away earlier on the north-facing shelves. The low
   // silhouettes slide past one another from a fast-moving overlook.
   vec2 rim=ray.xz/max(.01,length(ray.xz));
   vec2 back=normalize(rim+cameraPosition.xz*.000065);
   vec2 mid=normalize(rim+cameraPosition.xz*.00014);
   vec2 front=normalize(rim+cameraPosition.xz*.000235);
   float north=.038*smoothstep(-.47,.78,-ray.z);
   float h0=.019+.054*gr(back*4.75+16.)+.026*gr(back*18.2+13.)+.007*gr(back*50.)+.0025*gr(back*287.)+north;
   float h1=.008+.04*gr(mid*5.21+147.)+.014*gr(mid*41.)+.009*gr(mid*88.)+.0021*gr(mid*490.)+north*.65;
   float h2=-.006+.023*gr(front*6.04+31.)+.008*gr(front*55.+88.)+.005*gr(front*307.)+.003*gr(front*740.)+north*.26;
   float bank=1.-.54*rwRain-.12*rwCloud;
   float y=ray.y+.000035*cameraPosition.y;
   vec3 ice=mix(rwBlue,rwMist,.55);
   vec3 hill=mix(mix(rwBlue*.49,rwMist*.27,.58),rwMist,smoothstep(-.06,.09,y)*.34);
   col=mix(col,mix(ice,rwMist,.51),bank*(1.-smoothstep(h0-.001,h0+.0014,y)));
   col=mix(col,mix(ice*.65,rwMist,.29),bank*(1.-smoothstep(h1-.001,h1+.0013,y)));
   col=mix(col,hill,bank*(1.-smoothstep(h2-.0008,h2+.0012,y)));
   // A narrow ribbon of lake in the gap beyond the water mesh.
   vec3 sheet=mix(vec3(.071,.282,.386)*rwBright,rwMist,.41);
   col=mix(col,sheet,1.-smoothstep(-.0007,.0001,y));
   col=mix(col,rwMist,1.-smoothstep(-.09,-.048,ray.y));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
const waterVertex=`
 varying vec3 vPoint;
 void main(){
   vec3 pt=(modelMatrix*vec4(position,1.)).xyz;
   vPoint=pt;
   gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
 }
`
const waterFragment=glslSky+`
 uniform sampler2D rwBed;
 uniform vec3 rwBoat;
 uniform vec4 rwEcho;
 uniform vec3 rwHeading;
 varying vec3 vPoint;
 void main(){
   vec2 p=vPoint.xz;
   float wave=rwSec*.41;
   vec3 rd=normalize(vPoint-cameraPosition);
   float range=length(cameraPosition-vPoint);
   vec2 ripple=p*vec2(1.19,2.95)+vec2(.34,1.0)*wave;
   vec2 small=texture2D(rwGrain,(ripple+vec2(7.,32.))/256.).gb-.5;
   vec2 riff=texture2D(rwGrain,(p*vec2(4.8,10.2)-.95*wave+small*.65)/256.).ra-.5;
   vec2 swell=texture2D(rwGrain,(p*.21+wave*.23)/256.).ab-.5;
   vec2 xy=(swell*.12+small*.18+riff*.113)*vec2(.79,1.)/(1.+range*.009);
   xy*=1.+rwRain*.53+rwGust*.26;
   vec2 d=p-rwBoat.xz;
   float wake=max(.0,1.-length(d)*.28)*rwBoat.y;
   float aft=dot(d,rwHeading.xy),port=dot(d,vec2(rwHeading.y,-rwHeading.x));
   float seam=.93*abs(port)+.182*aft;
   float v=max(0.,1.-abs(seam-.58)*2.9)*smoothstep(-14.,-1.,aft)*(1.-smoothstep(-.8,.95,aft))*rwHeading.z;
   wake=max(wake,v);
   xy+=normalize(d+vec2(.001))*sin(length(d)*11.8-wave*11.)*wake*.19;
   vec3 n=normalize(vec3(xy.x,1.,xy.y));
   vec3 reflected=reflect(rd,n);
   vec3 sky=dome(vec3(reflected.x,abs(reflected.y),reflected.z),0.);
   float facing=max(.0,-dot(rd,n));
   float fres=.064+.82*pow(1.-facing,4.);
   vec3 source=rwSun.y<.0?-rwSun:rwSun;
   float alignSun=clamp(dot(reflected,source),0.,1.);
   float spark=pow(alignSun,234.)*.38+pow(alignSun,1650.)*2.6;
   float trail=pow(clamp(dot(normalize(reflected.xz+vec2(.00001)),normalize(source.xz)),0.,1.),149.);
   float strip=clamp(1.-3.4*abs(reflected.y-source.y),0.,1.);
   float glimmer=trail*strip*smoothstep(.297,.423,small.x*.431+riff.y*.71+swell.y*.31);
   vec2 coord=(p*0.7272727273+512.5)/1025.;
   float depth=max(.0,-texture2D(rwBed,coord+xy*.00037).r);
   if(max(abs(p.x),abs(p.y))>694.)depth=22.;
   float hollow=smoothstep(.0,4.9,depth+.65*swell.x);
   vec3 water=mix(vec3(.10,.45,.363),vec3(.012,.108,.148),hollow);
   water*=.8+.31*swell.x+.15*small.y;
   water*=rwBright*.94+.109;
   vec3 c=mix(water,sky,fres);
   float foam=(1.-smoothstep(.0,.24+small.y*.31,depth))*(.63+riff.y*.81);
   float front=depth-.357-small.x*.225-.11*sin(wave*2.8+swell.y*3.);
   foam+=(.12+.18*riff.y)*(1.-smoothstep(.0,.121,abs(front)))*smoothstep(-.39,.23,small.x+riff.x);
   c=mix(c,rwMist*.27+vec3(.69)*rwBright,clamp(foam+wake*(.43+riff.x),0.,.95));
   c+=(1.23*spark+glimmer*.94)*(rwRay+vec3(.265,.45,.78)*(1.-rwBright));
   if(rwEcho.w>.005){
      vec3 towards=rwEcho.xyz-vPoint;
      float reach=length(towards);
      float spot=clamp(dot(reflected,towards/max(.01,reach)),0.,1.);
      float mirror=pow(spot,43.)+.56*pow(spot,7.);
      float lamp=mirror*(1.1+riff.y)*(1.-smoothstep(8.,41.,reach));
      c+=vec3(1.,.486,.17)*rwEcho.w*(.123*max(.0,1.-reach*.049)+lamp);
   }
   vec3 distant=mix(vec3(.071,.282,.386)*rwBright,rwMist,.41);
   float halo=smoothstep(0.,.57,strip)*pow(alignSun,38.);
   distant+=rwRay*halo*.223;
   c=mix(c,distant,(1.-exp(-range*range*.00000073))*(.83+.17*rwBright));
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`
const C=h=>new T.Color(h)
const temp=new T.Color()
export function outdoors(g){
 const {scene,renderer}=g
 const sun=g.sun=new T.DirectionalLight(0xffdeb1,2.32)
 const sky=g.hemi=new T.HemisphereLight(0xe0eeff,0xac928b,1.92)
 const fill=new T.DirectionalLight(0xffdec9,.29)
 const fog=scene.fog=new T.FogExp2(0xa5c4cf,.0032)
 const dir=g.sunDir=new T.Vector3(-.73,.5,.34).normalize()
 const wind=g.wind=new T.Vector3(.71,.0,.32)
 scene.add(sun,sun.target,sky,fill)
 // One half-float per height sample. The surf, kelp and moving
 // sand sheet read the same signed elevations used by swimming physics.
 const raw=g.world.grid.samples
 const data=new Uint16Array(raw.length)
 for(let i=0;i<data.length;i++)data[i]=T.DataUtils.toHalfFloat(raw[i])
 const bed=new T.DataTexture(data,1025,1025,T.RedFormat,T.HalfFloatType)
 bed.minFilter=bed.magFilter=T.LinearFilter
 bed.needsUpdate=true
 const U={rwYear:{value:new T.Vector4(1,0,0,0)},rwSnow:{value:0},rwFall:{value:0},rwRain:{value:0},rwDamp:{value:0},rwGust:{value:0},rwBow:{value:0},rwSun:{value:dir},rwGrain:{value:grainTexture()},rwBed:{value:bed},
  rwBlue:{value:C(0x5e9fdb)},rwEdge:{value:C(0xffddce)},rwMist:{value:C(0xbcd4da)},rwHalo:{value:C(0xffcc99)},
  rwRay:{value:C(0xffecd4)},rwBright:{value:1},rwSec:{value:0},rwWarm:{value:0},rwCloud:{value:0},
  rwBoat:{value:new T.Vector3()},rwEcho:{value:new T.Vector4()},rwHeading:{value:new T.Vector3()}}
 const shower=squall(g,U)
 const dome=new T.Mesh(new T.SphereGeometry(1,24,14),new T.ShaderMaterial({vertexShader:fullVertex,fragmentShader:fullFragment,
   uniforms:U,side:T.BackSide,depthWrite:false,depthTest:true}))
 dome.frustumCulled=false;dome.renderOrder=450;dome.name='Ontario sky'
 const ocean=new T.Mesh(new T.PlaneGeometry(4200,4200).rotateX(-PI/2),new T.ShaderMaterial({
   uniforms:U,vertexShader:waterVertex,fragmentShader:waterFragment}))
 ocean.name='Lake Superior';ocean.renderOrder=25
 scene.add(ocean,dome)
 // Stabilise directional shadows on the texel grid, moving continuously
 // when the sun moves. Narrower range for the small screen.
 let quality=-1,start=false
 const pack=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),north=new T.Vector3(0,1,0)
 function configure(){
   quality=g.quality
   renderer.toneMapping=T.ACESFilmicToneMapping
   // Phones take the cheaper filtered PCF lookup; its radius widens the
   // penumbra to match. Larger screens keep the softer filter.
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=quality===0?T.PCFShadowMap:T.PCFSoftShadowMap
   sun.castShadow=true
   const r=[26,44,65][quality]
   const n=min(renderer.capabilities.maxTextureSize,[1024,2048,4096][quality])
   if(sun.shadow.map&&sun.shadow.map.width!==n){sun.shadow.map.dispose();sun.shadow.map=null}
   Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:3,far:245})
   sun.shadow.mapSize.set(n,n)
   sun.shadow.camera.updateProjectionMatrix()
   sun.shadow.bias=-.00019;sun.shadow.normalBias=.060;sun.shadow.radius=2
 }
 function update(){
   if(quality!==g.quality)configure()
   const p=g.player,cam=g.camera
   const angle=(g.hour-6.5)/24*tau
   const {autumn,winter,spring,summer}=g.season
   U.rwYear.value.set(autumn,winter,spring,summer)
   const snow=U.rwSnow.value=g.weather?.snow||0
   // Keep full light for outdoor activities. The angle of the rays,
   // the penumbra and the edge of blue hour follow the sun together.
   const alt=(.887+.085*summer-.276*winter)*sin(angle)+.072*summer-.065*winter,cloud=g.cloud||0
   const day=g.light=smooth(-.22,.2,alt)
   const warm=smooth(.69,.08,alt)
   const dusk=smooth(-.32,.0,alt)*warm
   const lit=smooth(-.09,.22,alt)
   dir.set(cos(angle),alt,.42+.06*cos(2*angle)+.21*winter-.07*summer).normalize()
   if(dir.y<-.105){dir.y=min(dir.y,-.125);dir.normalize()}
   const blend=(dest,dark,full,sunset)=>{
      dest.setHex(dark).lerp(temp.setHex(full),day).lerp(temp.setHex(sunset),dusk)
      return dest
   }
   const rain=U.rwRain.value=g.weather?.rain||0
   U.rwDamp.value=g.weather?.damp||0;U.rwGust.value=g.weather?.gust||0
   U.rwBow.value=(g.weather?.rainbow||0)*smooth(-.02,.09,alt)
   const mist=blend(U.rwMist.value,0x21395e,0xb3d8e4,0xffcca5)
   mist.lerp(temp.setHex(0x88a8c6),rain*day*.68)
   mist.lerp(temp.setHex(0xe6e2ee),day*winter*(.42+snow*.45))
   mist.lerp(temp.setHex(0xffabbe),dusk*winter*.26)
   blend(U.rwBlue.value,0x07122e,0x236dbe,0x4671a7)
    .lerp(temp.setHex(0x428bd8),day*spring*.51)
    .lerp(temp.setHex(0x316abd),day*summer*.49)
    .lerp(temp.setHex(0x9baad6),day*winter*(.25+snow*.64))
   blend(U.rwEdge.value,0x314c81,0xa5d6eb,0xffb072).lerp(temp.setHex(0xffb8b6),dusk*winter*.77)
   blend(U.rwHalo.value,0x030617,0xfce0af,0xff843b).multiplyScalar(.77-.56*cloud)
   blend(U.rwRay.value,0x331428,0xffedde,0xffb461).multiplyScalar(lit*(2.64-cloud*2))
   U.rwBright.value=day;U.rwSec.value=g.time;U.rwWarm.value=warm;U.rwCloud.value=cloud
   U.rwBoat.value.set(p.x,p.mode==='swim'?.93:p.mode==='canoe'?min(.8,p.speed*.3):0,p.z)
   U.rwHeading.value.set(sin(p.yaw),-cos(p.yaw),p.mode==='canoe'?min(1,p.speed*.26):0)
   fog.color.copy(mist)
   const open=smooth(28,52,cam.position.y)
   fog.density=mix(.0043,mix(.00299,.00187,open),day)+.00051*cloud+.0021*rain+.00285*snow+(quality===0?.00055:0)
   renderer.toneMappingExposure=mix(1.14,1.02,day)
   blend(sky.color,0x799bea,0xd3e7ff,0xffdfda)
   blend(sky.groundColor,0x686590,0xc09f96,0xcf8067).lerp(temp.setHex(0xbccbe6),winter*day*.88)
   sky.intensity=mix(.61,1.75,day)+.25*cloud+.17*rain
   fill.position.set(-dir.x,.39,-dir.z)
   fill.intensity=.13+.20*day
   blend(fill.color,0x829bff,0xffebdb,0xff9e77)
   blend(sun.color,0xa3bfff,0xffe2bb,0xff9c53).lerp(temp.setHex(0xffefff),winter*day*.29)
   sun.intensity=mix(.39,2.79,lit)*(1-cloud*.78)*smooth(.009,.14,abs(dir.y))
   const light=dir.y>=0?1:-1
   const delta=sun.shadow.camera.right*2/sun.shadow.mapSize.x
   const anchor=g.fly||g.menu||cam.position.distanceToSquared(pack)>4500
   if(anchor)pack.copy(cam.position).addScaledVector(cam.getWorldDirection(right),min(56,abs(cam.position.y)*.79))
   else pack.set(p.x,max(0,p.y)+1.3,p.z)
   right.crossVectors(dir,north).normalize();up.crossVectors(right,dir)
   const u=pack.dot(right),v=pack.dot(up)
   pack.addScaledVector(right,round(u/delta)*delta-u).addScaledVector(up,round(v/delta)*delta-v)
   sun.target.position.copy(pack)
   sun.position.copy(pack).addScaledVector(dir,light*127)
   wind.x=.7+.27*sin(g.time*.13);wind.z=.29+.34*sin(g.time*.045+2)
   wind.multiplyScalar(.74+1.07*(g.weather?.wind??.24))
   shower.update()
 }
 configure();update()
 return {update,U,dome,ocean,fill}
}
