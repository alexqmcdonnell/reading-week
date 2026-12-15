import * as T from '../vendor/three.module.js'
import {random} from './leafprint.js'
import {builder} from './arbor.js'
import {Batch,vertexIO,fragmentIO,finish} from './light.js'
import {gardenTexture} from './wildflowers.js'
import {impression} from './press.js'
import {windrows} from './windrows.js'
import {tend} from './glasshouse.js'
import {plantBatches} from './flora/index.js'
import {air} from './flora/shader.js'
const {sin,cos,PI,min,max,abs,sqrt,floor,hypot}=Math
const tau=PI*2
const V=(x,y,z)=>new T.Vector3(x,y,z)
const clamp=x=>max(0,min(1,x))

function weed(){
  const out=builder()
  let j=0
  for(const angle of [.26,1.908]){
    const c=cos(angle),s=sin(angle),k=j++===0?1:-1
    const b=out.count()
    for(let i=0;i<4;i++){
      const x=i/3-.5,z=(.07+.09*sin(3.3*i+k))*k+.24*x*x
      for(let v=0;v<=1;v++){
        const h=v===1?.78+.12*cos(i*5.27+k):-.14
        const dx=c*x+s*z,dz=-s*x+c*z
        out.pt(V(dx,h,dz),V(dx,.62,dz).normalize(),i/3,1-v,0,0,1,0)
      }
      if(i<3){
        const a=b+i*2
        out.indices.push(a,a+2,a+3,a,a+3,a+1)
      }
    }
  }
  return out.finish()
}
const stemsVertex=vertexIO+air+`
  uniform vec3 lastBell;
  uniform vec3 meadowReach;
  uniform vec4 wake[8];
  varying float fadeOut;
  void main(){
    float col=mod(sprout.w,4.0);
    float row=floor(sprout.w*.25);
    vec3 p=sprout.xyz;
    vec3 pos=position;
    float lift=smoothstep(-.03,.82,pos.y);
    // The potted student cuttings keep their colour under glass. Outside
    // the snow line bends grass and low flowers into the bank. Older
    // cedar, sedge and sumac stand above it as winter cover.
    bool potted=tint.x< -2.;
    float winter=potted?0.:groveYear.y;
    float stand=float(sprout.w==7.||sprout.w==10.||(sprout.w>=17.&&sprout.w<=20.));
    pos.xz=mat2(branch.x,branch.y,-branch.y,branch.x)*pos.xz*mix(.38,1.,branch.w);
    pos.y*=branch.z*branch.w;
    pos.y*=1.-winter*mix(.67,.18,stand);
    pos.xz+=winter*lift*breeze*.123*branch.z;
    pos.y+=dot(pos.xz,tint.yz)*mix(1.,.73,lift);
    vec2 d=p.xz-hero.xz;
    float shove=(1.-smoothstep(.22,1.21,length(d)))*(1.-smoothstep(.93,2.3,abs(hero.y-p.y)));
    float sway=wind(p)*lift;
    float shelter=clamp(tint.w,.31,1.);
    float wild=step(3.5,sprout.w);
    float gust=max(0.,sin(.769*time-.1*pos.x-.041*pos.z-.081*p.x-.038*p.z));
    sway+=gust*gust*gust*(.66+.49*cloud)*lift;
    // A little wave travels out through the tended beds when the bell
    // rings. The tall row bows first and the daisies spring back last.
    if(tint.x<0.){
      vec2 aim=p.xz-lastBell.xy;
      float range=length(aim);
      float age=time-lastBell.z-range*.067-max(0.,.83-branch.z)*.19;
      if(age>=0.&&age<1.45&&range<17.){
        float bow=sin(10.2*age)*exp(-3.12*age)*lift*lift*(1.-smoothstep(7.,17.,range));
        pos.xz+=.48*bow*aim/max(.7,range);
        pos.y*=1.-.38*max(0.,bow);
      }
    }
    pos.xz+=breeze*(wild>.5?.127:.166)*branch.z*sway;
    // Where the player has just walked or ridden, stems spring back
    // with a short damped sway rather than snapping upright.
    for(int i=0;i<8;i++){
      vec4 s=wake[i];
      float age=time-s.z;
      if(age<0.||age>1.6)continue;
      vec2 off=p.xz-s.xy;
      float r=length(off);
      float touch=1.-smoothstep(.35,1.5,r);
      if(touch<=0.)continue;
      float wob=sin(age*11.)*exp(-age*3.4)*touch*s.w;
      pos.xz+=.2*wob*lift*branch.z*off/max(.25,r);
    }
    pos.xz+=d*(.63+.69*downdraft)*lift*shove;
    pos.y*=1.-.52*shove;
    worldPt=p+pos;
    // Plants are always full size. At the edge of the draw distance they
    // dissolve in, too far away to catch the eye.
    float edge=tint.x<0.?meadowReach.z:(sprout.w<4.?meadowReach.x:meadowReach.y);
    fadeOut=1.-smoothstep(edge*.78,edge,distance(p,cameraPosition));
    tile=vec2(col,row)+uv*.934+.033;
    vec3 n=normalize(vec3(pos.x,.33+.11*wild+.11*lift,pos.z));
    float facing=dot(n,sun);
    float lit=daylight*(1.-.77*cloud)*shelter;
    float turning=dot(normalize(vec3(sun.x,.1,sun.z)),normalize(worldPt-cameraPosition));
    float through=max(0.,turning);
    vec3 diffuse=mix(vec3(.072,.113,.233),vec3(.435,.524,.665),daylight);
    vec3 direct=glow*lit*(.26+.62*max(0.,facing)+.086*sway);
    vec3 bounced=vec3(.87,.66,.31)*through*through*lit*lift*.62;
    vec3 sky=diffuse*(.76+.24*shelter);
    lightRGB=sky+direct+bounced;
    paint=vec4(abs(tint.x)-(potted?2.:0.),shelter,wild,lit);
    signal=vec4(branch.w,lift,through,potted?-1.:stand);
    vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`
const stemsFrag=fragmentIO+`
  varying float fadeOut;
  void main(){
    if(fadeOut<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fadeOut)discard;
    vec2 st=tile*vec2(.25,.1666667);
    vec4 p=textureGrad(atlas,st,clamp(dFdx(st),-.012,.012),clamp(dFdy(st),-.012,.012));
    if(p.a<.285||signal.x<.04)discard;
    vec3 rgb=p.rgb/max(p.a,.41);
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
function diecut(){
  const kit=builder()
  kit.panel(V(0,0,0),V(.5,0,0),V(0,0,.5),V(0,1,0),0,0,1,0)
  return kit.finish()
}
// Soft flecks of plant shade. They conform to the slope independently
// from the bending foliage above. No large dark planes across trails.
function shade(g,U){
  const vertexShader=vertexIO+`
    void main(){
      vec2 p=position.xz*branch.xy;
      vec3 centre=sprout.xyz;
      vec2 xz=mat2(branch.z,branch.w,-branch.w,branch.z)*p;
      worldPt=centre+vec3(xz.x,.026+dot(xz,tint.yz),xz.y);
      tile=position.xz*2.;
      paint=vec4(tint.w);
      vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
      gl_Position=projectionMatrix*mvPosition;
    }
  `
  const fragmentShader=`
    varying vec2 tile;
    varying vec4 paint;
    void main(){
      float r=max(0.,1.-dot(tile,tile));
      gl_FragColor=vec4(.018,.01,.017,r*r*paint.a);
      #include <colorspace_fragment>
    }
  `
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:U,
    side:T.DoubleSide,transparent:true,depthTest:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1.47,polygonOffsetUnits:-2})
  material.forceSinglePass=true
  const shadow=new Batch(g,diecut(),material,1024,null,'Soft grass shade')
  shadow.mesh.renderOrder=-2
  return shadow
}
const leafVertex=vertexIO+air+`
  uniform vec4 brush;
  void main(){
    vec3 p=sprout.xyz;
    vec3 local=position;
    float size=branch.x;
    float seed=branch.y;
    bool needle=tint.w==4.;
    bool blossom=tint.w==5.;
    if(needle)local.x*=.118;
    float initial=sprout.w;
    float tilt=0.,yaw=seed,pitch=0.;
    vec2 off=p.xz-brush.xy;
    float ring=clamp(1.-length(off)*.148,0.,1.)*brush.w;
    float age=clamp((time-brush.z)*1.115,0.,1.);
    float pulse=sin(age*3.14159)*ring;
    if(initial<0.){
      tilt=branch.z;pitch=branch.w;
    }else if(initial>0.0){
      // The final meter of each flutter flattens into the leaf litter.
      bool mapleKey=tint.w==3.;
      float cycle=fract(time*(.088+.023*sin(seed))+seed);
      float h=initial*(1.-cycle);
      float drift=smoothstep(0.,1.4,h);
      p.y+=h+.089*sin(4.57*time+seed)*drift;
      float ease=(.72+.42*cloud)*cycle*drift;
      p.xz+=ease*(breeze*3.71+vec2(cos(time*1.93+seed)*.94,sin(time*.98+seed)*1.124));
      tilt=1.57*sin(3.13*time+seed)*drift;
      pitch=1.31*cos(5.1*time+seed)*drift;
      yaw=seed+time*2.36;
      if(mapleKey){
        // A pair of sugar maple keys whirls like a small helicopter.
        tilt=.84+.39*sin(3.13*time+seed);
        pitch=.78*cos(4.7*time+seed);
        yaw+=time*10.26;
      }
      size*=smoothstep(.0,.143,cycle)*smoothstep(0.,.48,h);
    }else{
      vec2 u=p.xz-hero.xz;
      // Follow the wheel: a kick of leaves trails the moving bicycle,
      // and the same leaves fall back where they were after it passes.
      float speed2=dot(wheel,wheel);
      float age=clamp(-dot(u,wheel)/max(speed2,1.),0.,.69);
      vec2 across=u+wheel*age;
      float wake=(1.-smoothstep(.24,1.27,length(across)))*(1.-smoothstep(1.,2.31,abs(hero.y-p.y)));
      float spill=(.07+.93*downdraft)*wake;
      float arc=sin(.19+age*4.17)*smoothstep(.02,.19,downdraft)*spill;
      float drift=arc*(.76+.24*sin(time*5.4+seed));
      // The fronts of gusts travel diagonally down the lane. The
      // loose edges of a windrow lift first, then settle into the lee.
      float phase=time*.752-.084*p.x-.053*p.z+sin(seed)*.52;
      float swell=smoothstep(.82,.999,sin(phase));
      float eddy=swell*(.46+.77*cloud)*smoothstep(.05,.82,sin(7.74*seed));
      float lift=eddy*(.61+.39*sin(time*6.5+seed));
      p.y+=1.12*drift+.59*lift;
      p.xz+=arc*(across*1.23+vec2(.61*sin(time*3.+seed),.48*cos(time*2.32+seed)));
      p.xz+=lift*(breeze*1.23+vec2(.84*cos(time+seed),.38*sin(time*5.6+seed)));
      tilt=8.4*drift+lift*3.98;pitch=5.*drift+lift*5.78;
      yaw+=.055*wind(p)+5.*drift+3.31*eddy;
      local.y=local.x*branch.z+local.z*branch.w;
    }
    p.xz+=pulse*(off*.24+vec2(sin(seed),cos(seed))*.45);
    p.y+=pulse*(1.85+.72*cos(seed));
    tilt+=7.24*pulse;yaw+=4.6*pulse;
    local.yz=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*local.yz;
    local.xy=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*local.xy;
    local.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*local.xz;
    size*=smoothstep(.85,2.35,length(cameraPosition-p));
    // The same walk glows orange in October, catches a faint drift of
    // white petals in spring and is swept almost bare by midsummer.
    if(groveYear.x<.999&&initial>=0.&&!needle){
      float wait=fract(seed*7.14837);
      float keep=groveYear.x+groveYear.z*(blossom?.922:.139)+groveYear.w*.056;
      if(initial==0.)keep+=.056*groveYear.y;
      size*=smoothstep(wait*.91,wait*.91+.089,keep);
      size*=1.-.338*groveYear.z;
    }
    worldPt=p+local*size;
    float column=needle?1.:blossom?mix(0.,1.,step(.41,groveYear.z)):tint.w;
    tile=(vec2(column,3.)+.026+uv*.948)*vec2(.25,.1666667);
    float lit=daylight*(1.-cloud*.68);
    float keylight=initial!=0.?.82+.34*sin(yaw+pitch):.33+.19*abs(tilt);
    lightRGB=mix(vec3(.056,.094,.23),vec3(.554,.636,.78),daylight)
       +glow*lit*clamp(keylight,.28,1.33);
    paint=tint;
    if(initial>=0.&&!needle){
      paint.rgb*=groveYear.x;
      paint.rgb+=groveYear.y*vec3(.357,.215,.127);
      paint.rgb+=groveYear.z*(blossom?vec3(1.42,.962,1.1):vec3(.739,.79,.31));
      paint.rgb+=groveYear.w*vec3(.241,.423,.077);
    }
    signal=vec4(1.);
    vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`
const leafFrag=fragmentIO+`
  void main(){
    vec4 p=textureGrad(atlas,tile,clamp(dFdx(tile),-.017,.017),clamp(dFdy(tile),-.017,.017));
    if(p.a<.312)discard;
    gl_FragColor=vec4((.26+.74*p.rgb/max(p.a,.54))*lightRGB*paint.rgb,1.);
    `+finish+`
  }
`
function shader(U,map,v,f,brush){
  return new T.ShaderMaterial({
    uniforms:{...U,atlas:{value:map},brush},
    vertexShader:v,fragmentShader:f,
    fog:true,side:T.DoubleSide,depthTest:true,depthWrite:true
  })
}
function reserved(w,x,z){
  for(const p of w.stamps?.get(x,z)||[]){
    if(!p.surface||p.id==='appleFair'||p.id==='plateau')continue
    const gap=w.outline(p,x,z)
    if(gap<.42)return true
  }
  return false
}
// Brush strokes are cached in compact patches. The staging area is
// reused on every turf change. Preserve doubles up to the GPU boundary
// so a blossom still lands on exactly the same side of every slope.
const stride=11
export function vegetation(w,cover,i,j,span,lite,staging=null){
  const r=random((Math.imul(i,73856093)^Math.imul(j,19349663)^421061)|0)
  const x=i*span,z=j*span,cx=x+span*.5,cz=z+span*.5
  let data=staging?.array,note=0
  const samples=data?null:[]
  const close=()=>data?data.slice(0,note):samples
  if(w.shore?.(cx,cz)<-26)return close()
  // Preserve the casting fan at every lake activity. Some landing sites
  // are a hand's breadth above the water at the tips of the shingle bars.
  const clear=(w.spots||[]).filter(p=>
    abs(cx-p.x)<span+11&&abs(cz-p.z)<span+11&&
    (p.kind==='disc'||p.kind==='skip'||p.kind==='fish'||p.kind==='plunge'||p.kind==='canoe'||p.kind==='chair')
  )
  for(const p of w.discGreens||[])if(abs(cx-p.x)<span+5&&abs(cz-p.z)<span+5)
    clear.push({x:p.x,z:p.z,kind:'basket'})
  if(abs(cx-24.95)<span+7&&abs(cz-312.58)<span+7)
    clear.push({x:24.95,z:312.58,kind:'chair'}) // shared meal at the harbour
  if(abs(cx-294.63)<span+7&&abs(cz-229.81)<span+7)
    clear.push({x:294.63,z:229.81,kind:'dance'}) // mown floor at the bandstand
  // The skating club mows the flood oval beside MacLeod before winter.
  const rink=abs(cx+293.8)<span+11&&abs(cz+297.73)<span+11
  const island=w.skerries?.find(t=>(cx-t.x)**2+(cz-t.z)**2<(t.R+span+2)**2)
  function add(x,z,k,d,h,brightness){
    if(rink){
      const a=x+293.8,b=z+297.73
      if(((.78382*a-.62099*b)/6.46)**2+((.62099*a+.78382*b)/9.36)**2<1)return
    }
    const y=w.height(x,z),s=w.surface?.(x,z)
    if(island){
      const sx=x-island.x,sz=z-island.z
      if(sx*sx+sz*sz<(island.R+.54)**2){
        if(sx*sx+sz*sz<(island.r*.667)**2||k===7||k>=16&&k!==18)return
        const patch=sin(sx*1.78+sz*.443)+cos(sz*1.91-sx*.429)
        if(patch<.581)return
        if(k>=4&&k!==18)return
        h*=.79
      }
    }
    const wet=k===7||k===18&&y<1.88
    if(!wet&&s&&s!=='grass')return
    if(y<.632||wet&&(y>1.88||s!=='sand'&&s!=='grass'))return
    if(clear.some(p=>(x-p.x)**2+(z-p.z)**2<(p.kind==='skip'?9.6:p.kind==='chair'?3.1:p.kind==='disc'?2.51:p.kind==='basket'?1.31:6.7)**2))return
    if(!wet&&reserved(w,x,z))return
    if(!wet&&h>.795&&w.plantable&&!w.plantable(x,z,max(.56,d*.56)))return
    if(k>=4&&h>.44&&(w.path?.(x,z)??3)<.184+d*.29)return
    const a=r()*tau,dark=1-cover(x,z)*.61
    const warm=r(),v=brightness*(.92+.16*warm)
    const sx=(w.height(x+.24,z)-w.height(x-.24,z))/.48,sz=(w.height(x,z+.24)-w.height(x,z-.24))/.48
    // Broad-crowned bushes read as vertical smears if they straddle
    // a steep slope. Leave those shoulders to grasses and low flowers.
    if(k>=8&&d>.68&&sx*sx+sz*sz>.238)return
    if(sx*sx+sz*sz>.671)return
    // Keep both crossed silhouettes uphill of the wave crests.
    if(y<2.75&&y-(abs(sx)+abs(sz))*(.83*d+.28)<.528)return
    if(y<2.75&&w.land&&w.land(x,z)<.63)return
    const X=cos(a)*d,Z=sin(a)*d,Y=y-(k<4?.006:.013)
    if(!data){samples.push({x,y:Y,z,k,u:X,v:Z,h,R:v,G:sx,B:sz,dark});return}
    if(note+stride>data.length){
      staging.array=new Float64Array(data.length*2)
      staging.array.set(data)
      data=staging.array
    }
    data[note++]=x;data[note++]=Y;data[note++]=z;data[note++]=k
    data[note++]=v;data[note++]=sx;data[note++]=sz;data[note++]=dark
    data[note++]=X;data[note++]=Z;data[note++]=h
  }
  const wild=clamp((hypot(cx,cz)-44)/163)
  const north=clamp((-cz-82)/143)
  const shield=clamp((-cx-113)/125)*north
  const fen=clamp((cx-78)/98)*clamp((209-cz)/85)*clamp((cz+152)/72)
  const fruit=clamp((-cx-92)/75)*clamp((cz-112)/71)*clamp((392-cz)/103)
  const mown=abs(cx)<79&&cz> -158&&cz<129
  const meadow=cx>145&&cz>159
  const orchard=abs(cx+261)<32&&abs(cz-229)<29
  const h0=w.height(cx,cz)
  if(h0< -1.16)return close()
  const scatter=.72+.24*sin(cx*.08-cz*.14)+.19*cos(cz*.43+cx*.19)
  const edge=clamp((4.7-h0)/3)
  const t=1+wild*.46+north*.13-.29*shield
  const n=lite?8:mown?11:13
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
    if(r()>.81*scatter+.26)continue
    const u=x+(a+r())*span/n,v=z+(b+r())*span/n
    const q=sin(.51*u+.13*v)+cos(.39*v-.17*u)
    const patch=clamp(.47+.36*q)
    const k=patch<.17+shield*.11?1:patch>.88?2:r()<.51?0:3
    const beta=mown?.71:orchard?.84:1
    const blade=(.116+r()*.22)*t*beta*(.83+.32*patch+.37*edge)
    const width=(.41+r()*.48)*(lite?1.31:1.03)*(mown?.8:1)
    add(u,v,k,width,blade,.967+r()*.37)
  }

  function pick(u,v,s){
    // The ridge is spruce and bracken, low cedar woods are mossy,
    // and the orchard stays sunny until the last fruit is picked.
    if(s<1.88)return r()<.61?7:18
    if(mown||orchard)return r()<.55?4:r()<.68?21:6
    const shade=cover(u,v)
    if(shade>.31){
      if(r()<.13)return 23
      if(r()<.145+.24*north)return 19
      return r()<.5?16:r()<.67?22:10
    }
    if(edge>.23&&r()>.3)return r()<.66?18:20
    if(r()<fen)return [18,18,21,21,16,10,6,17,20][floor(r()*9)]
    if(r()<north)return [22,8,19,19,17,17,18,11,10,16,22,19,5][floor(r()*13)]
    if(r()<fruit)return [4,4,6,6,17,20,20,11,21,5][floor(r()*10)]
    if(meadow)return [4,6,21,6,11,20,4,18][floor(r()*8)]
    return [6,6,4,4,5,5,21,8,9,10,11,16,17,20][floor(r()*14)]
  }
  const clusters=1.93+r()*3.41+1.94*wild+1.22*fen
  for(let n=0;n<clusters;n++){
    const u=x+r()*span,v=z+r()*span
    const s=w.height(u,v)
    const type=pick(u,v,s)
    if((type===7||s<1.87)&&r()>(fen?.88:.28))continue
    const tall=[0,0,0,0,.389,.421,.674,1.46,.63,.89,.951,.89,0,0,0,0,.75,1.32,.956,1.79,.77,.584,.816,.303][type]
    const breadth=type===7?.67:type===19?.795:type===17?1.29:type===16||type===22||type===8?1.34:1.03
    const scale=(mown?.49:orchard?.62:1)*(r()*.31+.83)
    const count=(type===19?3:type===17?5:type===23?3:lite?5:9)
    const lean=r()*tau,dx=cos(lean),dz=sin(lean)
    for(let m=0;m<count;m++){
      const a=r()*tau,d=r()*(type===23?.89:3.28)
      const size=tall*scale*(.76+r()*.51)*(1.-d*.082)
      const across=cos(a)*d,along=sin(a)*d*.45
      const xx=u+dx*across-dz*along,zz=v+dz*across+dx*along
      add(xx,zz,type,size*breadth,size,.94+.26*r())
      if((m%3===1||type===17)&&size>.47&&type!==7&&type!==18){
        const child=type===19?22:type===17?16:type===21?4:3
        add(xx+dx*.56,zz+dz*.63,child,size*.64,size*.38,1.16)
      }
    }
  }
  // October on the dunes. Marram catches the light along the crest,
  // spreading by runners in irregular clumps parallel to the lake.
  const dune=w.dunes?.find(([u,v,r0])=>(cx-u)**2+(cz-v)**2<(r0+span+6)**2)
  if(dune){
    const [u,v,r0]=dune
    const wind=sin(u*.142+v*.067)*.36+Math.atan2(v,u)
    const co=cos(wind),si=sin(wind)
    for(let i=0;i<(lite?5:12);i++){
      const a=x+r()*span,b=z+r()*span
      const d=hypot(a-u,b-v)
      if(d>r0+6||w.height(a,b)<.634)continue
      const length=1.03+r()*2.66
      const h0=.42+.529*r()
      const n=lite?5:9
      for(let k=0;k<n;k++){
        const along=length*(k/n-.55),across=(r()-.5)*1.42
        const X=a-si*along+co*across,Z=b+co*along+si*across
        const h=h0*(.71+.33*r())
        const type=i%5===2&&k%2===1?20:18
        add(X,Z,type,h*.912,h,1.028+.22*r())
        if(k%2===0)add(X+co*.66,Z+si*.66,1,h*1.48,h*.81,1.22)
      }
    }
  }
  return close()
}

export function meadow(g,sky,planting){
  const w=g.world,lite=g.quality===0
  const atlas=(lite&&impression('meadow'))||gardenTexture(lite)
  const brush={value:new T.Vector4(0,0,-100,0)}
  function rustle(x,z,strength=1){
    brush.value.set(x,z,g.time||0,min(1.45,max(.18,strength)))
  }
  const lastBell={value:new T.Vector3(0,0,-10)}
  let previousRing=0
  const meadowReach={value:new T.Vector3(30,42,55)}
  const wake={value:Array.from({length:8},()=>new T.Vector4(0,0,-99,0))}
  let wakeAt=0,wakeX=0,wakeZ=0
  const U={...sky.U,lastBell,meadowReach,wake}
  // Species are modelled one by one. Any that has no model yet is still
  // drawn from the painted atlas on the crossed cards.
  const cards=new Batch(g,weed(),shader(U,atlas,stemsVertex,stemsFrag,brush),4096,null,'Lakeside meadow')
  const flora=plantBatches(g,U,brush,cards)
  const leaves=new Batch(g,diecut(),shader(U,atlas,leafVertex,leafFrag,brush),4096,null,'Maple litter')
  const duff=windrows(g,leaves)
  const contact=shade(g,U)
  const archive=new Map(),staging={array:new Float64Array(356*stride)}
  let patches=[],lastI=-999,lastJ=-999
  const span=12,R=lite?3:5
  // A photographable visitor can settle on the same bloom the player
  // is looking at. The creature remembers the flower, even if its turf
  // patch eventually falls outside the visible ring.
  function nectar(x,z,range,r,avoid){
    let best=null,cost=1e7
    for(const t of patches){
      if(!t.points||abs(x-t.x)>range+span||abs(z-t.z)>range+span)continue
      const data=t.points
      for(let i=0;i<data.length;i+=stride){
        const k=data[i+3]
        if(k!==4&&k!==5&&k!==6&&k!==17&&k!==20&&k!==21)continue
        const X=data[i],Z=data[i+2]
        const d=(X-x)**2+(Z-z)**2
        if(d>range*range||avoid&&(X-avoid.x)**2+(Z-avoid.z)**2<.724)continue
        const q=d*1.43+r()*27
        if(q>=cost)continue
        cost=q
        best={x:X,y:data[i+1]+data[i+10]*.577,z:Z,high:true}
      }
    }
    return best
  }
  // Where a small animal can come out of the sumac and still see a
  // visitor. Look through the local stems only when choosing a bound.
  function gap(x,z,eye){
    const reach=max(.1,hypot(eye.x-x,eye.z-z)),dx=(eye.x-x)/reach,dz=(eye.z-z)/reach
    const y=w.height(x,z)+.369,slope=(eye.y+1.32-y)/reach,winter=g.season?.winter||0
    for(const patch of patches){
      const data=patch.points
      if(!data||abs(x-patch.x)>span+1||abs(z-patch.z)>span+1)continue
      for(let i=0;i<data.length;i+=stride){
        const kind=data[i+3],h=data[i+10]
        if(kind<4||h<.454)continue
        const u=data[i]-x,v=data[i+2]-z,a=max(0,min(3.62,u*dx+v*dz))
        const standing=kind===7||kind===10||kind>=17&&kind<=20
        if(data[i+1]+h*(1-winter*(standing?.18:.67))<y+a*slope)continue
        const radius=.196+.456*h
        if((u-dx*a)**2+(v-dz*a)**2<radius*radius)return false
      }
    }
    return true
  }
  const cull=new T.Sphere()
  let contactCount=0,pending=true
  function update(frustum,close,dirty=true){
    const bell=g.player?.ring||0
    if(bell>previousRing+.01)lastBell.value.set(g.player.x,g.player.z,g.time||0)
    previousRing=bell
    const pl=g.player
    if(pl?.grounded&&(pl.mode==='foot'||pl.mode==='bike')){
      const pace=hypot(pl.vx||0,pl.vz||0),step=max(.6,pace*.11)
      if(pace>.6&&(pl.x-wakeX)**2+(pl.z-wakeZ)**2>step*step){
        wake.value[wakeAt].set(pl.x,pl.z,g.time||0,min(1,.45+pace*.06))
        wakeAt=(wakeAt+1)%8;wakeX=pl.x;wakeZ=pl.z
      }
    }
    if(tend(g))pending=true
    // Creature shadows and released leaves append after an unchanged
    // static prefix. Never invalidate a patch still being filled in.
    if(!dirty&&!pending){
      contact.count=contactCount
      duff(close,frustum,false)
      return
    }
    pending=false
    const eye=g.camera.position
    const i=floor(eye.x/span),j=floor(eye.z/span)
    if(i!==lastI||j!==lastJ){
      patches=[]
      for(let u=i-R;u<=i+R;u++)for(let v=j-R;v<=j+R;v++){
        const key=u*256+v
        let sample=archive.get(key)
        if(!sample){
          const x=span*(u+.5),z=span*(v+.5),y=w.height(x,z)
          sample={i:u,j:v,x,z,y,points:null}
          archive.set(key,sample)
        }
        patches.push(sample)
      }
      patches.sort((a,b)=>(a.x-eye.x)**2+(a.z-eye.z)**2-(b.x-eye.x)**2-(b.z-eye.z)**2)
      lastI=i;lastJ=j
      if(archive.size>475)for(const [k,q] of archive){
        if(abs(i-q.i)>8||abs(j-q.j)>8)archive.delete(k)
      }
    }
    const range=[30,46,58][g.quality??1]
    meadowReach.value.set(range*.71,range,range+13)
    let budget=4
    cull.radius=13.4
    for(const p of patches){
      const dx=eye.x-p.x,dy=eye.y-p.y,dz=eye.z-p.z
      const d=dx*dx+dy*dy+dz*dz
      if(d>(range+11)**2)continue
      cull.center.set(p.x,p.y+.5,p.z)
      if(!frustum.intersectsSphere(cull))continue
      if(!p.points){
        if(budget<=0&&d>17*17){pending=true;continue}
        p.points=vegetation(w,planting.cover,p.i,p.j,span,lite,staging)
        budget--
      }
      const data=p.points
      for(let i=0;i<data.length;i+=stride){
        const x=data[i],y=data[i+1],z=data[i+2],k=data[i+3]
        const limit=k<4?range*.71:range
        const ax=eye.x-x,ay=eye.y-y,az=eye.z-z
        const a=ax*ax+ay*ay+az*az
        if(a>limit*limit)continue
        const size=1
        const R=data[i+4],G=data[i+5],B=data[i+6],dark=data[i+7]
        const u=data[i+8],v=data[i+9],h=data[i+10]
        flora.write(x,y,z,k,R,G,B,dark,u,v,h,size,a)
        const reach=k<4?(lite?88:162):(lite?261:654)
        if(a<reach&&h>.142){
          const diameter=sqrt(u*u+v*v)
          const strength=(k<4?.153:.367)*min(1,2.7-2.7*a/reach)*min(1,(1-sqrt(a)/limit)*4.5)
          contact.write(x,y+.016,z,0,R,G,B,strength,diameter*1.17,diameter*.976,u/diameter,v/diameter)
        }
      }
    }
    // The porch survey runs after the wild meadow has been established,
    // so it can see the last stall, flower tub and reader on the stoop.
    const reach=range+13
    if(w.borders)for(const bed of w.borders){
      const q=(eye.x-bed.x)**2+(eye.y-bed.y)**2+(eye.z-bed.z)**2
      if(q>reach*reach)continue
      cull.center.set(bed.x,bed.y+.45,bed.z)
      cull.radius=bed.length*.5+1.13
      if(!frustum.intersectsSphere(cull))continue
      const size=bed.scale??1
      if(size<=0)continue
      const a=bed.sprays
      const key=bed.key?2:0
      for(let k=0;k<a.length;k+=8)flora.write(a[k],a[k+1],a[k+2],a[k+3],-a[k+4]-key,0,0,.86,a[k+5],a[k+6],a[k+7],size,q)
    }
    contactCount=contact.count
    duff(close,frustum,dirty)
    flora.apply()
  }
  return {update,rustle,atlas,shiver:duff.shiver,nectar,gap,contact,flora}
}
