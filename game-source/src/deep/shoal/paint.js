import * as T from '../../vendor/three.module.js'
import {Batch} from '../../grove/light.js'
import {atlas,names} from './taxonomy.js'
import {shape} from './shape.js'
const vert=`
 #include <fog_pars_vertex>
 attribute vec4 sprout;
 attribute vec4 tint;
 attribute vec4 branch;
 attribute vec4 physique;
 uniform float hour;
 uniform float tide;
 uniform vec3 fromSun, lampDir, lampOrigin;
 uniform float glow;
 varying vec4 pigment;
 varying vec4 detail;
 varying vec4 spot;
 varying vec4 diffusion;
 mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
   float key=physique.x;
   float beat=tint.w;
   float wave=branch.x;
   float angle=branch.y;
   float type=floor(branch.w);
   float variant=fract(branch.w);
   float t=position.z+.44;
   vec3 p=position,N=normal;
   // The wave travels from the shoulder towards the tail. The nose
   // counterbalances the peduncle, and the body follows a turning head.
   float hinge=clamp((t-.25)*1.37,0.,1.);
   float aft=hinge*hinge;
   float sway=beat-4.91*t;
   float arc=sin(sway)*wave;
   float side=sign(p.x);
   p.x+=.014*wave*sin(beat+.63)*(1.-hinge)+.168*arc*aft;
   p.z-=.041*wave*aft*abs(arc);
   p.x+=angle*(.015+.286*aft);
   mat2 bend=spin((.316*arc+.388*angle)*hinge-.438*aft*cos(sway)*wave);
   N.xz=bend*N.xz;
   if(key>2.5&&key<3.5){
      float e=physique.z;
      float flutter=cos(.542*beat+side*.213-4.*e);
      float reach=physique.w*e;
      p.x+=reach*side*.017*flutter;
      p.y+=reach*(.026*flutter-.021*angle*side-.006);
      p.x+=.0084*e*e*sin(beat+7.65*t);
      N.xy=spin(-side*reach*.167*flutter)*N.xy;
   }
   if(key>4.5&&key<5.5){
      float v=clamp((-p.y-.02)*25.,0.,1.);
      p.x+=v*.0059*sin(beat*.89+p.z*75.);
      p.z+=v*v*.007*cos(beat*.67+p.x*42.);
   }
   if(key>5.5)p.y-=.0026+.0021*sin(beat*.41);
   mat2 roll=spin(tint.z),pitch=spin(tint.y),yaw=spin(tint.x);
   p.xy=roll*p.xy;p.yz=pitch*p.yz;p.xz=yaw*p.xz;
   N.xy=roll*N.xy;N.yz=pitch*N.yz;N.xz=yaw*N.xz;
   vec3 world=sprout.xyz+p*sprout.w;
   vec3 eye=normalize(cameraPosition-world);
   vec3 sun=normalize(vec3(fromSun.x*.45,.862,fromSun.z*.45));
   float sf=max(dot(sun,N),0.);
   float depth=max(0.,-world.y);
   float day=.181+.819*hour;
   float band=sin(world.x*3.12+2.*world.z+tide*.761+sin(world.z*6.9+tide*.26)*1.012);
   float light=day*exp(-depth*.041);
   float caustic=.76+smoothstep(.468,.995,band)*.51;
   vec3 surface=vec3(.291,.46,.58)+vec3(.22,.28,.27)*N.y;
   vec3 sunward=vec3(.97,.962,.75)*sf*light*caustic;
   vec3 base=vec3(.124,.168,.221)+surface*(.32+.68*day);
   float shine=pow(max(0.,dot(N,normalize(eye+sun))),29.);
   float edge=pow(max(0.,1.-abs(dot(eye,N))),3.);
   vec3 cone=world-lampOrigin;
   float span=max(.012,length(cone));
   vec3 ray=cone/span;
   float torch=glow*smoothstep(.807,.949,dot(ray,lampDir))*exp(-span*.148);
   sunward+=vec3(1.172,1.037,.726)*torch*(.392+.618*max(0.,-dot(ray,N)));
   shine+=torch*pow(max(0.,dot(N,normalize(eye-ray))),17.);
   if(key>2.5&&key<3.5)sunward=mix(sunward,vec3(light*.551),.55);
   if(type>4.5)sunward+=vec3(.16,.137,.063);
   float glint=(.52*shine+.164*edge)*(.251+.749*light);
   diffusion=vec4(base+sunward,glint);
   pigment=vec4(color,key);
   spot=vec4(type,variant,physique.yz);
   detail=vec4(t,position.y,normal.y,branch.z);
   vec4 mvPosition=viewMatrix*vec4(world,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
 }
`
const frag=`
 #include <fog_pars_fragment>
 varying vec4 pigment;
 varying vec4 detail;
 varying vec4 spot;
 varying vec4 diffusion;
 float dotfield(vec2 p,float density){
   vec2 c=floor(p);
   float d=fract(sin(dot(c,vec2(71.83,129.46)))*3469.377);
   p=fract(p)-.5-.391*(vec2(fract(d*7.),fract(d*13.))-.5);
   return length(p)+step(density,d)*2.;
 }
 void main(){
   vec3 color=pigment.rgb;
   float key=pigment.w,k=spot.x;
   float s=detail.x,y=detail.y,v=detail.z;
   float side=1.-v*v;
   float seed=spot.y;
   float distant=clamp(fwidth(s)*25.,0.,1.);
   float shine=diffusion.w;
   if(key>.5&&key<1.5){
     vec2 uv=vec2(s,y);
     float tiny=smoothstep(.018,.079,fwidth(s));
     float body=smoothstep(.13,.256,s)*(1.-smoothstep(.731,.891,s));
     float scales=.5+.5*cos(213.*s+sin(y*113.))*cos(y*174.);
     float worm=sin(s*169.+sin(y*109.+sin(s*47.)*3.1)*1.76+seed*7.2);
     float etch=body*(1.-tiny)*smoothstep(.714,.931,worm);
     if(k<.5){
       float flash=1.-smoothstep(.016,.043,abs(y+.009-.01*cos(s*5.)));
       color=mix(color,vec3(.008,.177,.191),flash*side*.84);
       shine+=.152*flash*(1.-tiny);
     }else if(k<1.5){
       // Seven olive-black saddles run down the flanks of yellow perch.
       float q=(s+.009*sin(y*42.+seed*4.))*(10.727+seed*.84);
       float bar=abs(fract(q+.5)-.5);
       float depth=.11+.62*cos(floor(q+.5)*17.+seed)*.383;
       float mark=(1.-smoothstep(.123,.236,bar))*smoothstep(-.092,.023,y+depth*.126);
       color=mix(color,vec3(.019,.08,.044),mark*body*.883);
       color+=vec3(.41,.228,.014)*(.471+.529*scales)*side;
     }else if(k<2.5){
       // Char have pale vermiculations and little blue haloes around
       // the red spots. The warm belly is their October spawning dress.
       color+=vec3(.317,.185,.027)*etch*smoothstep(.033,.074,y);
       vec2 skin=(uv+vec2(seed,-seed))*vec2(19.,25.);
       float light=dotfield(skin,.678);
       float dark=dotfield(skin+vec2(18.5,33.8),.238);
       color=mix(color,vec3(.862,.691,.26),body*(1.-smoothstep(.093,.159,light))*(1.-distant));
       color=mix(color,vec3(.073,.313,.572),body*side*(1.-smoothstep(.169,.258,dark))*(1.-distant));
       color=mix(color,vec3(1.,.092,.021),body*side*(1.-smoothstep(.107,.143,dark))*(1.-distant));
     }else if(k<3.5){
       float stripe=exp(-156.*abs(y+.008*sin(s*4.)));
       color+=vec3(.287,.211,.118)*stripe*side;
       color+=vec3(.167,.192,.219)*(scales-.31)*side*(1.-tiny);
       shine+=.141*side*side;
     }else if(k<4.5){
       float marks=dotfield((uv+vec2(seed,seed))*vec2(19.,36.),.921);
       float d=(1.-smoothstep(.194,.292,marks))*body*side*(1.-tiny);
       color=mix(color,vec3(.644,.652,.204),d);
       color+=vec3(.162,.121,.031)*etch;
     }else{
       float stripe=exp(-193.*abs(v-.07));
       float old=sin(s*121.+cos(y*42.+sin(81.*s)*2.35));
       color+=vec3(.068,.053,.029)*(.28+.53*old*old)*side;
       color+=vec3(.096,.11,.053)*stripe*body;
       color=mix(color,vec3(.738,.644,.353),.13*etch);
     }
     color*=.961+.076*mix(scales,.5,tiny);
     color*=.907+.278*seed;
   }else if(key>1.5&&key<2.5){
     shine*=.071;
   }else if(key>2.5&&key<3.5){
     float rib=.5+.5*cos(6.283185*(spot.z+.071*sin(spot.w*4.)));
     color*=.587+.172*spot.w+.367*mix(rib,.5,distant);
     if(k>3.5&&k<4.5)color*=.79+.32*sin(spot.w*28.+spot.z);
     shine*=.27;
   }else if(key>3.5&&key<4.5){
     shine+=.091;
   }else shine*=.27;
   color=color*diffusion.rgb+vec3(.751,.937,1.)*shine;
   // A narrow flash follows each echo over the anal fin and lateral line.
   float streak=(1.-smoothstep(.006,.044,abs(y+.006)))*side;
   color+=vec3(.056,.137,.124)*detail.w*(.53+2.41*streak);
   // Reduce red light gently. The lake fog handles longer paths.
   color*=vec3(.91,1.,1.);
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   #include <fog_fragment>
 }
`
// Batch per species, independent of the number of schools, fins and eyes.
export function drawing(g,root){
 const U={...T.UniformsUtils.clone(T.UniformsLib.fog),hour:{value:1},tide:{value:0},fromSun:{value:g.sunDir||new T.Vector3(.2,.94,.32)}}
 const optics=g.deep?.optics?.U
 U.glow=optics?.glow||{value:0}
 U.lampDir=optics?.lampDir||{value:new T.Vector3(0,0,-1)}
 U.lampOrigin=optics?.lampOrigin||{value:new T.Vector3()}
 const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:U,
   vertexColors:true,side:T.DoubleSide,fog:true})
 const body={}
 for(const id of names){
   const f=atlas[id]
   const cap=f.k===5?2:f.k===4?8:f.group*4
   body[id]=new Batch({scene:root},shape(id),mat,cap,null,f.name)
 }
 const actors=Object.values(body)
 function enter(t,fade){
   const {x,y,z,yaw,pitch,roll,phase,length,beat,bend,light,kind,seed}=t
   body[kind].write(x,y,z,length*fade,yaw,pitch,roll,phase,beat,bend,light,atlas[kind].k+seed*.81)
 }
 function apply(){
   U.hour.value=g.light??1
   U.tide.value=(g.time||0)%1800
   for(const m of actors)m.apply()
 }
 return {body,enter,apply}
}
