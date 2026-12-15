// Modelled plants share the wind, seasons and light of the painted
// cards they replace. Each face carries one facet normal and its own
// corner colours; nothing is cut out of a texture.
import * as T from '../../vendor/three.module.js'
import {vertexIO,fragmentIO,finish} from '../light.js'
export const air=`
  float wind(vec3 p){
    float w=.61*sin(2.7*time+.39*p.x-.25*p.z)
          +.18*sin(3.5*time+.61*p.z+1.22*p.x)
          +.21*sin(1.84*time-.52*p.x);
    return w*(.73+cloud*.86);
  }
`
const vertex=vertexIO+air+`
  uniform vec3 lastBell;
  uniform vec3 meadowReach;
  uniform vec4 wake[8];
  attribute vec4 ink;
  varying float fadeOut;
  varying vec3 pigment;
  void main(){
    vec3 p=sprout.xyz;
    vec3 pos=position;
    // Height shades and frosts a plant. Flex is how far each corner
    // gives to wind and feet, which a stiff cane can turn down.
    float lift=smoothstep(-.03,.82,pos.y);
    float flex=ink.a;
    bool potted=tint.x< -2.;
    float winter=potted?0.:groveYear.y;
    float stand=float(sprout.w==7.||sprout.w==10.||(sprout.w>=17.&&sprout.w<=20.));
    float grown=mix(.38,1.,branch.w);
    pos.xz=mat2(branch.x,branch.y,-branch.y,branch.x)*pos.xz*grown;
    pos.y*=branch.z*branch.w;
    pos.y*=1.-winter*mix(.67,.18,stand);
    pos.xz+=winter*flex*breeze*.123*branch.z;
    pos.y+=dot(pos.xz,tint.yz)*mix(1.,.73,lift);
    vec2 d=p.xz-hero.xz;
    float shove=(1.-smoothstep(.22,1.21,length(d)))*(1.-smoothstep(.93,2.3,abs(hero.y-p.y)));
    float sway=wind(p)*flex;
    float shelter=clamp(tint.w,.31,1.);
    float wild=step(3.5,sprout.w);
    float gust=max(0.,sin(.769*time-.1*pos.x-.041*pos.z-.081*p.x-.038*p.z));
    sway+=gust*gust*gust*(.66+.49*cloud)*flex;
    if(tint.x<0.){
      vec2 aim=p.xz-lastBell.xy;
      float range=length(aim);
      float age=time-lastBell.z-range*.067-max(0.,.83-branch.z)*.19;
      if(age>=0.&&age<1.45&&range<17.){
        float bow=sin(10.2*age)*exp(-3.12*age)*flex*flex*(1.-smoothstep(7.,17.,range));
        pos.xz+=.48*bow*aim/max(.7,range);
        pos.y*=1.-.38*max(0.,bow);
      }
    }
    pos.xz+=breeze*(wild>.5?.127:.166)*branch.z*sway;
    for(int i=0;i<8;i++){
      vec4 s=wake[i];
      float age=time-s.z;
      if(age<0.||age>1.6)continue;
      vec2 off=p.xz-s.xy;
      float r=length(off);
      float touch=1.-smoothstep(.35,1.5,r);
      if(touch<=0.)continue;
      float wob=sin(age*11.)*exp(-age*3.4)*touch*s.w;
      pos.xz+=.2*wob*flex*branch.z*off/max(.25,r);
    }
    pos.xz+=d*(.63+.69*downdraft)*flex*shove;
    pos.y*=1.-.52*shove;
    worldPt=p+pos;
    float away=distance(p,cameraPosition);
    float edge=tint.x<0.?meadowReach.z:(sprout.w<4.?meadowReach.x:meadowReach.y);
    fadeOut=1.-smoothstep(edge*.78,edge,away);
    // The facet normal follows the plant's turn and its squash. Far
    // off, and edge-on to the sun, facets settle toward the rounded
    // shading of a whole tuft so a hillside never glitters.
    float breadth2=max(1e-4,dot(branch.xy,branch.xy));
    float tall=max(.02,branch.z*branch.w*(1.-winter*mix(.67,.18,stand)));
    vec2 turned=mat2(branch.x,branch.y,-branch.y,branch.x)*normal.xz/(breadth2*grown);
    vec3 facet=normalize(vec3(turned.x,normal.y/tall,turned.y));
    vec3 soft=normalize(vec3(pos.x,.33+.11*wild+.11*lift,pos.z));
    vec3 n=normalize(mix(facet,soft,mix(.3,.86,smoothstep(7.,26.,away))));
    float facing=dot(n,sun);
    float lit=daylight*(1.-.77*cloud)*shelter;
    float turning=dot(normalize(vec3(sun.x,.1,sun.z)),normalize(worldPt-cameraPosition));
    float through=max(0.,turning);
    vec3 diffuse=mix(vec3(.072,.113,.233),vec3(.435,.524,.665),daylight);
    vec3 direct=glow*lit*(.22+.7*max(0.,facing)+.086*sway);
    vec3 bounced=vec3(.87,.66,.31)*through*through*lit*lift*.62;
    vec3 sky=diffuse*(.76+.24*shelter)*(.84+.2*n.y);
    lightRGB=sky+direct+bounced;
    paint=vec4(abs(tint.x)-(potted?2.:0.),shelter,wild,lit);
    signal=vec4(branch.w,lift,through,potted?-1.:stand);
    pigment=ink.rgb;
    vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
    gl_Position=projectionMatrix*mvPosition;
    // A bed that has not been planted yet has nothing to show.
    if(branch.w<.04)gl_Position=vec4(2.,2.,2.,1.);
    #include <fog_vertex>
  }
`
const frag=fragmentIO+`
  varying float fadeOut;
  varying vec3 pigment;
  void main(){
    if(fadeOut<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fadeOut)discard;
    vec3 rgb=pigment;
    float lift=smoothstep(.035,.76,signal.y);
    float base=smoothstep(.0,.42,signal.y);
    float wild=paint.b;
    float meadow=1.-wild;
    float peak=smoothstep(.49,.92,signal.y);
    vec3 root=mix(vec3(.23,.27,.32),vec3(.37,.41,.46),meadow);
    vec3 age=mix(root,vec3(.96,.98,.95),lift);
    rgb+=meadow*vec3(.037,.039,.012)*(.32+.68*base);
    if(signal.w>=0.&&groveYear.x<.999){
      float warmth=groveYear.z+.71*groveYear.w;
      float green=1.-smoothstep(.052,.39,abs(rgb.r-rgb.g));
      vec3 spring=rgb*vec3(.763,1.162,.912)+vec3(.029,.057,.019);
      rgb=mix(rgb,spring,warmth*max(meadow,green));
      vec3 straw=rgb*vec3(.67,.51,.37)+vec3(.113,.073,.041);
      float rime=smoothstep(.23,.93,lift+rgb.g*.27-.13*signal.w);
      vec3 cool=mix(vec3(.421,.493,.578),vec3(.976,1.011,1.12),rgb.g);
      rgb=mix(rgb,mix(straw,cool,rime),groveYear.y*(1.-.21*signal.w));
    }
    vec3 rim=vec3(.031,.025,.009)*paint.w*peak*(1.+1.34*signal.z);
    gl_FragColor=vec4(rgb*lightRGB*paint.r*age+rim,1.);
    `+finish+`
  }
`
export function plantMaterial(U,brush){
  return new T.ShaderMaterial({
    uniforms:{...U,atlas:{value:null},brush},
    vertexShader:vertex,fragmentShader:frag,
    fog:true,side:T.DoubleSide,depthTest:true,depthWrite:true
  })
}
