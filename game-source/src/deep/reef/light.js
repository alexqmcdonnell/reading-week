// Lake light is continuous across exposed quartz, stems and the sand below.
import * as T from '../../vendor/three.module.js'
import {seaGLSL} from '../optics.js'
const vertexShader=`
attribute vec3 mineral;
#ifdef HERO
attribute vec4 specimen;
varying vec3 matrixOfOre;
#endif
attribute vec4 anchor,measure,wash;
uniform float rwSec;
uniform vec4 diver;
varying vec3 vertexAt,albedo;
varying float band;
void main(){
#ifdef HERO
  vec3 w=position;
  matrixOfOre=specimen.yzw;
  albedo=mineral;
  band=specimen.x;
  if(specimen.y>8.5){
    float loose=clamp((-3.564-w.y)*.813,0.,1.);
    vec3 drift=w-diver.xyz;
    float drag=1.-smoothstep(.14,1.987,length(drift));
    vec2 current=vec2(.137*sin(rwSec*1.69)+.061,.044*sin(rwSec*1.211));
    vec2 line=(current+.49*drag*drift.xz)*loose;
    w.xz+=line;
    w.y+=.51*dot(line,line);
  }
#else
  vec3 q=position*measure.xyz;
  vec2 o=vec2(q.x*anchor.w+q.z*measure.w,q.z*anchor.w-q.x*measure.w);
  vec3 w=anchor.xyz+vec3(o.x,q.y+dot(o,wash.xy),o.y);
  band=position.y;
  albedo=mineral*vec3(wash.z,.76+.24*wash.z,1.81-.76*wash.z);
#ifdef GROW
  float tip=pow(max(0.,position.y),2.);
  float t=rwSec*1.66+w.x*.49+.73*w.z;
  vec2 sway=vec2(.157+.14*sin(t)+.042*cos(t*2.33+position.x),.096*sin(t*.677+position.z));
  vec3 p=w-diver.xyz;
  float influence=1.-smoothstep(.27,1.72,length(p));
  vec2 wake=p.xz*(.42+.48*diver.w)*influence;
  w.xz+=tip*min(measure.y,1.73)*(sway+wake);
  w.y-=tip*dot(wake,wake)*.57;
  albedo*=.59+min(.71,.71*band);
#endif
#endif
  vertexAt=w;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}
`
const fragmentShader=seaGLSL+`
varying vec3 albedo;
#ifdef HERO
varying vec3 matrixOfOre;
#endif
varying float band;
void main(){
  vec3 delta=vertexAt-cameraPosition;
  float d=length(delta);
  vec3 ray=delta/max(.001,d);
  vec2 p=vertexAt.xz;
  vec3 n=normalize(cross(dFdx(vertexAt),dFdy(vertexAt)));
  float deep=clamp(-vertexAt.y*.046,0.,1.);
  float t=rwSec+2.*deep;
  vec2 focus=p+vertexAt.y*vec2(-.30,-.233);
  float net=wave(focus*.97,t);
  float caustic=net*net*.517+.23*wave(focus*.63+17.,t*1.45);
  vec3 sun=mix(vec3(.25,.78,.7),vec3(.052,.39,.46),deep);
  vec3 base=albedo;
  vec3 light=vec3(.18,.368,.443)*(.94-.37*deep);
#ifdef GROW
  float scatter=clamp(dot(ray,beam)+.1,.0,1.);
  float shade=.60+.51*abs(dot(n,beam));
  base*=vec3(1.08,1.08,1.2)+vec3(.64,.79,.28)*scatter;
#else
  vec2 seam=p+vertexAt.y*vec2(-.73,.60);
  vec2 grain=noise(seam*2.6);
  vec2 dust=noise(seam*19.36+.47*grain);
  vec2 speck=noise(seam*53.78+dust*.14);
  float quartz=abs(fract(vertexAt.y*1.07+.248*p.x+.4*p.y+grain.x*.18+dust.x*.063)-.5);
  float vein=(1.-smoothstep(.004,.030,quartz))*smoothstep(.38,.71,grain.y);
  base=mix(base,vec3(.68,.57,.44),vein*.53);
  base*=.48+.33*grain.g+.25*dust.g+.43*speck.r+.16*speck.y;
  float algae=smoothstep(.33,.82,grain.x*.31+.28*dust.y+.42*n.y);
  base=mix(base,base.g*vec3(.82,1.22,.51),algae*.74);
  float shade=(.66+.46*max(.0,dot(n,beam)))*(.50+.50*smoothstep(-.15,.57,band));
#endif
#ifdef HERO
  float kind=matrixOfOre.x;
  vec2 lichen=noise((p*.548+vertexAt.y*vec2(1.68,-.687))*.81);
  if(kind<.5){
     float stain=smoothstep(.071,.714,.54*lichen.x+.36*grain.y+.095*speck.y);
     base*=.566+.62*stain;
     base=mix(base,vec3(.063,.111,.083),smoothstep(.436,.76,lichen.y*.729+dust.g*.27)*.58);
     float joint=abs(fract(1.83*vertexAt.y+p.y*.142+p.x*.071+lichen.x*.18+.049*grain.x)-.5);
     base*=.628+.372*smoothstep(.002,.031,joint);
  }
  vec2 cut=matrixOfOre.yz;
  if(kind>.5){
     float stain=.73+.25*grain.x+.17*speck.g;
     base=albedo*stain;
     if(kind<1.5){
       float layers=vertexAt.y+.072*seam.x+.116*seam.y+.057*grain.r;
       base*=.886+.103*sin(layers*48.+1.971*lichen.y)+.088*sin(layers*11.+grain.y*1.725);
       base=mix(base,vec3(.86,.61,.39),vein*.331);
     }else if(kind<2.5){
       // Iron, jasper and quartz precipitated in rings around an ancient void.
       vec2 q=cut*vec2(1.,1.218)+vec2(.088,-.039);
       float t=atan(q.y,q.x),d0=length(q);
       float l=d0*(.96+.051*sin(3.*t)+.032*sin(7.*t))+.005*grain.y;
       float a=sin(47.*l+.81*sin(14.*l));
       float e=smoothstep(.484,.873,sin(19.*l)+.153*a);
       vec3 jasper=mix(vec3(.39,.041,.018),vec3(.87,.208,.051),.52+.47*a);
       jasper=mix(jasper,vec3(.73,.53,.31),e);
       float ring=smoothstep(.81,.92,cos(117.*l));
       jasper=mix(jasper,vec3(.89,.66,.52),.62*ring);
       vec3 quartz=mix(vec3(.23,.204,.33),vec3(.93,.85,.79),.27+.71*dust.r);
       base=mix(quartz,jasper,smoothstep(.147,.282,l))*stain*(.81+.16*lichen.y);
     }else if(kind<3.5){
       base=mix(base,vec3(.28,.204,.212),.588*dust.x);
     }else if(kind<4.5){
       base=mix(base,vec3(.058,.29,.197),smoothstep(.59,.73,.47*grain.x+.525*dust.x));
     }else if(kind<5.5){
       vec2 bark=noise(cut*9.74+vertexAt.y*.327+.141*grain.x);
       base*=.217+.722*bark.y+.471*bark.x;
       base=mix(base,vec3(.091,.13,.067),min(.61,algae*.336+.277*lichen.x));
     }else if(kind<6.5){
       base*=.684+.151*sin(49.*(length(cut)+.076*grain.g));
     }else if(kind<7.5){
       float pore=smoothstep(.51,.738,speck.x+.18*dust.g);
       base*=1.158-.404*pore;
     }else if(kind<8.5){
       base*=.712+.317*sin(14.*length(cut));
     }else{
       base=albedo*(1.133+.389*sin(rwSec*1.633+vertexAt.y*34.));
     }
  }
  base*=.44+.648*band;
#endif
  light+=power*sun*(.51+caustic*1.75)*shade;
  vec3 to=vertexAt-lampOrigin;
  float reach=length(to);
  float spot=clamp(dot(to/max(.001,reach),lampDir),0.,1.);
  float lamp=(smoothstep(.542,.998,spot)*.36+pow(spot,12.)*.84)*pow(1.-smoothstep(.76,14.,reach),2.);
  light+=vec3(1.47,.921,.43)*lamp*glow*(.56+.61*abs(dot(n,lampDir)));
  vec3 c=base*light*(.55+.45*shade);
#ifdef HERO
  float gleam=pow(max(.0,dot(-ray,n)),9.)*.211;
  float amber=lamp*glow;
  if(kind>2.5&&kind<3.5){
     // The helmet lamp brings out brief orange islands in sodalite.
     float flake=smoothstep(.586,.71,dust.x*.459+grain.y*.47+speck.g*.117);
     float rim=smoothstep(.31,.787,dust.y*.51+grain.x*.5);
     c+=vec3(1.72,.48,.031)*(.046+.37*rim+1.131*flake)*pow(amber,.558);
     c+=vec3(.81,.332,.071)*flake*.083;
  }else if(kind>1.5&&kind<2.5){
     c+=vec3(.486,.371,.17)*(gleam+.237*amber+power*.093)*base;
  }else if(kind>3.5&&kind<4.5){
     c+=vec3(1.26,.674,.307)*base*(.131*power+.184*amber+gleam);
  }else if(kind>.5&&kind<1.5){
     c+=vec3(.21,.058,.038)*base*power;
  }else if(kind>8.5){
     c+=base*(vec3(.54,.403,.321)*(.61+amber)+vec3(.51,.64,.41)*gleam);
  }
#endif
  if(echo>0.){
    float al=abs(length(vertexAt-sonar)-echo);
    c+=vec3(.4,1.,.67)*(1.-smoothstep(.02,.47,al))*.74*(1.-smoothstep(9.,46.,echo));
  }
  float f=1.-exp(-density*density*d*d);
  gl_FragColor=vec4(mix(c,water(ray,d),f),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
export function palette(g){
 const uniforms={...g.deep.optics.U,diver:{value:new T.Vector4()}}
 const materials=[{}, {GROW:1}, {HERO:1}].map(defines=>new T.ShaderMaterial({
   vertexShader,fragmentShader,uniforms,defines,side:T.DoubleSide
 }))
 return {materials,diver:uniforms.diver.value}
}
