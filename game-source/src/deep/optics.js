// Light under a tea-coloured inland sea. The ceiling refracts the sun
// within Snell's window. A fine sand screen under the camera uses the
// very same elevation texture as the surf above.
import * as T from '../vendor/three.module.js'
import {rng,clamp,mix,smooth} from '../shore.js'
const {PI,round,max,min,floor,abs,sin,cos}=Math
const vertex=`
varying vec3 vertexAt;
void main(){
  vertexAt=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(vertexAt,1.);
}
`
const uniforms=`
uniform float rwSec,rwBright,density,glow,power,echo;
uniform vec3 falloff,lampOrigin,lampDir,sonar;
uniform sampler2D rwGrain;
varying vec3 vertexAt;
vec2 noise(vec2 coord){return texture2D(rwGrain,(coord+.5)/256.).rg;}
float wave(vec2 p,float t){
 vec2 w=noise(p*.34+t*.031)-.5;
 vec2 u=p+w*1.4;
 vec2 a=noise(u*.837+vec2(.219,.282)*t)-.5;
 vec2 b=noise(u.yx*1.14-a*.53-t*.17)-.5;
 vec2 f=a*.73+b*.48;
 return max(.0,1.-abs(f.x+.31*f.y)*5.);
}
const vec3 beam=vec3(-.27,.9,-.21);
vec3 water(vec3 ray,float d){
 float b=smoothstep(-.7,.96,ray.y+.12);
 float shafts=pow(clamp(dot(ray,normalize(beam)),.0,1.),16.);
 vec3 cool=falloff*(.36+.81*b);
 vec3 tone=vec3(.44,1.17,.78)*(.06*b+shafts*.123)*power;
 return cool+tone;
}
`
const floorVertex=`
  varying vec3 vertexAt;
  uniform sampler2D rwBed;
  uniform float rwSec;
  void main(){
     vec3 w=(modelMatrix*vec4(position,1.)).xyz;
     vec2 uv=(w.xz*.7272727273+512.5)/1025.;
     float y=texture2D(rwBed,uv).r;
     if(max(abs(w.x),abs(w.z))>704.)y=min(y,-15.);
     w.y=y-.06;
     vertexAt=w;
     gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
  }
`
const floorFragment=uniforms+`
uniform sampler2D rwLee;
uniform vec3 rwPatch;
void main(){
  vec3 delta=vertexAt-cameraPosition;
  float d=length(delta);
  vec3 ray=delta/max(.001,d);
  vec2 p=vertexAt.xz;
  vec3 slope=normalize(cross(dFdx(vertexAt),dFdy(vertexAt)));
  float deep=clamp(-vertexAt.y*.046,0.,1.);
  vec2 strata=noise(p*.172);
  vec2 cells=noise(p*1.592+strata*.25);
  vec2 bb=noise(p*7.47+cells*.531);
  vec2 silt=noise(p*33.41+bb*.21);
  vec2 ripple=p+noise(p*.51)*.36;
  float furrow=.5+.5*sin(27.*ripple.x+5.3*ripple.y+strata.x*12.);
  float surge=smoothstep(.12,.75,strata.x*.6+.4*cells.y);
  float warm=smoothstep(.0,.5,ripple.y*.003+strata.y-.21);
  vec3 sand=mix(vec3(.148,.24,.145),vec3(.548,.45,.285),warm);
  vec3 mineral=mix(vec3(.116,.188,.141),vec3(.059,.089,.103),cells.x);
  vec3 base=mix(sand,mineral,surge*.73);
  base*=.675+.21*bb.g+.12*silt.r+.057*furrow+.165*silt.y;
  vec2 tile=mat2(.854,.52,-.52,.854)*p*vec2(6.55,7.3)+cells*.95+bb*.48;
  vec2 chip=fract(tile)-.5;
  vec2 shape=noise(floor(tile));
  chip+=(noise(floor(tile)+81.)-.5)*.41;
  chip.x*=.78+shape.x*.47;
  float pebble=1.-smoothstep(.011,.048+.019*shape.y,dot(chip,chip));
  pebble*=.64*smoothstep(.60,.83,shape.r)*(1.-smoothstep(4.,16.,d));
  base=mix(base,mix(vec3(.08,.095,.081),vec3(.258,.206,.147),shape.y)*(.87+chip.y*1.2),pebble);
  float occlusion=texture2D(rwLee,(p-rwPatch.xy)*rwPatch.z+.5).r;
  base*=1.-.67*occlusion;
  float shade=.47+.51*abs(slope.y);
  float t=rwSec+2.*deep;
  vec2 focus=p+vertexAt.y*vec2(-.30,-.233);
  float net=wave(focus*.97,t);
  float waterline=pow(net,2.)*.517+.23*wave(focus*.63+17.,t*1.45);
  float bright=smoothstep(.01,.73,strata.g*.4+.6*cells.r);
  vec3 sun=mix(vec3(.25,.78,.7),vec3(.052,.39,.46),deep);
  vec3 light=vec3(.18,.368,.443)*(.94-.37*deep);
  light+=power*sun*(.42+waterline*1.69)*(.68+.36*bright);
  vec3 to=vertexAt-lampOrigin;
  float reach=length(to);
  float spot=clamp(dot(to/max(.001,reach),lampDir),0.,1.);
  float lamp=(smoothstep(.542,.998,spot)*.36+pow(spot,12.)*.84)*pow(1.-smoothstep(.76,14.,reach),2.);
  light+=vec3(1.47,.921,.43)*lamp*glow;
  vec3 albedo=base*light*shade;
  if(echo>0.){
    float al=abs(length(vertexAt-sonar)-echo);
    albedo+=vec3(.4,1.,.67)*(1.-smoothstep(.02,.47,al))*.74*(1.-smoothstep(9.,46.,echo));
  }
  float f=1.-exp(-density*density*d*d);
  gl_FragColor=vec4(mix(albedo,water(ray,d),f),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
const surfaceFragment=uniforms+`
void main(){
  vec3 ray=normalize(vertexAt-cameraPosition);
  float d=length(cameraPosition-vertexAt);
  vec2 w=vertexAt.xz;
  float sec=rwSec;
  vec2 slow=noise(w*.49+sec*vec2(.16,.24))-.5;
  vec2 surf=noise(w*vec2(1.26,3.01)-sec*.36)-.5;
  vec2 eddy=noise(w*vec2(5.62,9.72)+slow*.82+sec*.42)-.5;
  vec3 n=normalize(vec3(slow.x*.165+surf.x*.23+eddy.x*.141,-1.,slow.y*.154+surf.y*.19+eddy.y*.11));
  float angle=clamp(-dot(ray,n),0.,1.);
  float snell=smoothstep(.64,.691,angle);
  vec3 light=normalize(beam);
  vec3 outside=normalize(ray+n*vec3(.36,0.,.36));
  float k=clamp(dot(outside,light),0.,1.);
  vec3 glare=vec3(1.,.834,.411)*2.2*pow(k,111.)+vec3(.64,.96,.87)*pow(k,7.);
  vec3 ceiling=mix(vec3(.026,.32,.302),vec3(.39,.864,.877),snell);
  ceiling*=.67+.29*surf.x+.25*eddy.y+.18*slow.x;
  ceiling+=glare;
  ceiling*=power;
  float f=1.-exp(-density*density*d*d*.87);
  gl_FragColor=vec4(mix(ceiling,water(ray,d),f),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
const murkFragment=uniforms+`
void main(){
  vec3 ray=normalize(vertexAt-cameraPosition);
  gl_FragColor=vec4(water(ray,50.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`


// Wide, gently swaying shafts cross each other as the swimmer moves.
// They stop on real geometry and only light the suspended particles.
function flecks(g,U,root){
 const r=rng(41708),n=g.quality?1490:723
 const geo=new T.BufferGeometry()
 const dust=new Float32Array(n*3)
 for(let i=0;i<dust.length;i++)dust[i]=r()*28
 geo.setAttribute('position',new T.BufferAttribute(dust,3))
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:U,vertexShader:`
   uniform float rwSec,power;
   varying float amount;
   void main(){
      vec3 u=position;
      u.y+=rwSec*(.032+.002*position.x);
      u.x+=sin(rwSec*.83+u.y)*.16;u.z+=rwSec*.067;
      vec3 at=mod(u-cameraPosition,vec3(28.))-14.;
      vec3 p=cameraPosition+at;
      float d=length(at);
      amount=(.34+.24*sin(2.*rwSec+u.z))*(1.-smoothstep(6.,14.,d))*min(1.,d)*(.38+power*.46);
      vec4 m=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*m;
      gl_PointSize=clamp(18./d,1.16,5.);
      if(p.y>0.)amount=0.;
   }`,
   fragmentShader:`varying float amount;
   void main(){float q=length(gl_PointCoord-.5);
   gl_FragColor=vec4(.83,.99,.79,amount*(1.-smoothstep(.12,.5,q)));}
   `
 })
 const mesh=new T.Points(geo,material);mesh.frustumCulled=false;mesh.renderOrder=31
 root.add(mesh)
 const shafts=new T.BufferGeometry()
 const planes=[],uv=[],index=[]
 for(let j=0;j<41;j++){
    const x=r()*73-36,y=r()*73-36,w=1.51+3*r()
    const a=r()*PI
    for(const t of [0,1])for(const side of [-1,1]){
      const u=w*side*(1+t*1.64)
      planes.push(x+u*cos(a)+t*8.1,.036-29*t,y+u*sin(a)+t*6.31)
      uv.push(.5+.5*side,t)
    }
    const k=j*4;index.push(k,k+1,k+2,k+1,k+2,k+3)
 }
 shafts.setAttribute('position',new T.Float32BufferAttribute(planes,3))
 shafts.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shafts.setIndex(index)
 const rays=new T.Mesh(shafts,new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`
    uniform float rwSec;
    varying vec2 v;
    varying vec3 pt;
    void main(){
      v=uv;
      vec3 p=position;
      p.x+=sin(.41*rwSec+p.z*.19)*.82;
      pt=p+vec3(floor((cameraPosition.x-position.x)/72.+.5)*72.,0.,floor((cameraPosition.z-position.z)/72.+.5)*72.);
      gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
    }`,
    fragmentShader:`
      uniform float power,rwSec;
      varying vec2 v;
      varying vec3 pt;
      void main(){
        float d=length(pt-cameraPosition);
        float m=1.-smoothstep(.0,.48,abs(v.x-.5));
        m*=.77+.225*sin(42.*v.x+rwSec*.2);
        float alpha=(1.-smoothstep(4.,24.,d))*smoothstep(1.,4.,d);
        alpha*=m*power*(1.-smoothstep(.12,.91,v.y));
        gl_FragColor=vec4(.61,1.,.73,.103*alpha);
      }`
 }))
 // Keep an entire shaft in the same cell at the wrap. The seam is
 // outside our visible range.
 const cells=[]
 for(let j=0;j<41;j++)for(let k=0;k<4;k++)cells.push((planes[j*12]+planes[j*12+3])*.5,(planes[j*12+2]+planes[j*12+5])*.5)
 shafts.setAttribute('origin',new T.Float32BufferAttribute(cells,2))
 rays.material.vertexShader='attribute vec2 origin;\n'+rays.material.vertexShader.replace('cameraPosition.x-position.x','cameraPosition.x-origin.x').replace('cameraPosition.z-position.z','cameraPosition.z-origin.y')
 rays.material.forceSinglePass=true
 rays.renderOrder=24;rays.frustumCulled=false
 root.add(rays)
}

export function optics(g){
 const s=g.sky.U,cam=g.camera
 const U={
    rwBright:s.rwBright,rwGrain:s.rwGrain,rwSec:s.rwSec,rwBed:s.rwBed,
    rwLee:{value:null},rwPatch:{value:new T.Vector3()},density:{value:.062},falloff:{value:new T.Color(0x195763)},glow:{value:1},power:{value:1},
    lampOrigin:{value:new T.Vector3()},lampDir:{value:new T.Vector3()},
    sonar:{value:new T.Vector3()},echo:{value:0}
 }
 const root=new T.Group()
 root.visible=false;root.name='Below the ice line'
 const grid=g.quality?112:94
 const make=(name,geometry,v,f,side=T.FrontSide)=>{
   const mat=new T.ShaderMaterial({uniforms:U,vertexShader:v,fragmentShader:f,side})
   const obj=new T.Mesh(geometry,mat)
   obj.name=name;obj.frustumCulled=false;root.add(obj)
   return obj
 }
 const n=1.375*grid
 const sand=make('Superior · benthos',new T.PlaneGeometry(n,n,grid,grid).rotateX(-PI/2),floorVertex,floorFragment)
 const ceiling=make('Under the waves',new T.PlaneGeometry(152,152).rotateX(-PI/2),vertex,surfaceFragment,T.BackSide)
 const haze=make('Water column',new T.SphereGeometry(65,14,10),vertex,murkFragment,T.BackSide)
 sand.renderOrder=-1;haze.renderOrder=449;ceiling.renderOrder=1
 flecks(g,U,root)
 g.scene.add(root)
 const pale=new T.Color(0x2d9392),dark=new T.Color(0x092c3c)
 const {hemi,sun,player:p,sky}=g
 function set(d){
    const on=d.active&&cam.position.y<-.013
    root.visible=on
    sky.ocean.visible=sky.dome.visible=!on
    if(!on)return
    for(const t of g.ground.tiles)t.m.visible=false
    sand.position.set(round(cam.position.x/1.375)*1.375,0,round(cam.position.z/1.375)*1.375)
    ceiling.position.set(cam.position.x,.016,cam.position.z)
    haze.position.copy(cam.position)
    const y=-cam.position.y,a=smooth(0,19,y)
    const power=U.power.value=(.32+.68*g.light)*(.98-.28*a)
    const fog=g.scene.fog
    fog.density=d.fog=U.density.value=.048+.019*a+.003*(1-g.light)
    const skyTone=U.falloff.value.copy(dark).lerp(pale,(.46+.54*g.light)*(.86-.41*a))
    fog.color.copy(skyTone).multiplyScalar(.922)
    const lamp=g.hero.dive
    const forward=U.lampDir.value
    if(lamp?.lampDir)forward.copy(lamp.lampDir)
    else forward.set(sin(p.yaw)*cos(p.divePitch),sin(p.divePitch),-cos(p.yaw)*cos(p.divePitch))
    if(lamp?.lampOrigin)U.lampOrigin.value.copy(lamp.lampOrigin)
    else U.lampOrigin.value.set(p.x,p.y+1.48,p.z).addScaledVector(forward,.71)
    U.glow.value=p.diveKit
    U.sonar.value.copy(d.sonar);U.echo.value=d.echo
    hemi.color.setHex(0xb6f6fb);hemi.groundColor.setHex(0x627d87)
    hemi.intensity=.83+.82*power
    g.renderer.toneMappingExposure=1.18
    sky.fill.intensity=.31
    sun.position.set(cam.position.x-29,cam.position.y+97,cam.position.z-22)
    sun.target.position.set(cam.position.x,cam.position.y,cam.position.z)
    sun.color.setHex(0xbefcdd);sun.intensity=.71+1.32*power
 }
 return {root,U,set}
}


export {uniforms as seaGLSL}
