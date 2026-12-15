import * as T from '../vendor/three.module.js'
const {sin,cos,PI,max,min,abs}=Math
// Exact visibility still comes from the current lens. Keep an ordered,
// conservatively padded shortlist until the eye crosses the padding.
export function nearby(items,reach,padding=24){
  const list=[]
  let x=Infinity,y=0,z=0,lastQuality=-1
  const bounds=padding*padding
  return function(eye,quality=1){
    const a=x-eye.x,b=y-eye.y,c=z-eye.z
    if(a*a+b*b+c*c<=bounds&&quality===lastQuality)return list
    x=eye.x;y=eye.y;z=eye.z;lastQuality=quality
    list.length=0
    for(const t of items){
      const limit=reach(t,quality)
      if(limit<=0)continue
      const dx=t.x-x,dy=(t.y||0)-y,dz=t.z-z
      const d=limit+padding+.01
      if(dx*dx+dy*dy+dz*dz<d*d)list.push(t)
    }
    return list
  }
}
export class Batch {
  constructor(g,geometry,material,maxCount,depth,name='Grove'){
    this.g=g
    this.geometry=geometry
    this.mesh=new T.Mesh(geometry,material)
    this.mesh.name=name
    this.mesh.frustumCulled=false
    this.mesh.matrixAutoUpdate=false
    this.mesh.castShadow=Boolean(depth)
    if(depth)this.mesh.customDepthMaterial=depth
    this.mesh.visible=false
    this.mesh.renderOrder=1
    this.count=0
    this.setup(maxCount)
    g.scene.add(this.mesh)
  }
  setup(capacity){
    const previous=this.data
    const data=this.data=new Float32Array(capacity*12)
    if(previous)data.set(previous)
    const buf=this.buf=new T.InstancedInterleavedBuffer(data,12,1)
    buf.setUsage(T.DynamicDrawUsage)
    this.geometry.setAttribute('sprout',new T.InterleavedBufferAttribute(buf,4,0))
    this.geometry.setAttribute('tint',new T.InterleavedBufferAttribute(buf,4,4))
    this.geometry.setAttribute('branch',new T.InterleavedBufferAttribute(buf,4,8))
    this.capacity=capacity
  }
  write(x,y,z,w,r,g,b,aux,a,c,d,q){
    if(this.count>=this.capacity){
      this.geometry.dispose()
      this.setup(this.capacity*2)
    }
    const f=this.data
    let i=this.count*12
    this.count++
    f[i++]=x;f[i++]=y;f[i++]=z;f[i++]=w
    f[i++]=r;f[i++]=g;f[i++]=b;f[i++]=aux
    f[i++]=a;f[i++]=c;f[i++]=d;f[i]=q
  }
  apply(){
    const n=this.count
    this.mesh.visible=n>0
    this.geometry.instanceCount=n
    if(n){
      this.buf.clearUpdateRanges()
      this.buf.addUpdateRange(0,n*12)
      this.buf.needsUpdate=true
    }
    this.count=0
  }
}
export function sun(g){
  const U={
    ...T.UniformsUtils.clone(T.UniformsLib.fog),
    groveYear:{value:new T.Vector4(1,0,0,0)},
    sun:{value:g.sunDir||new T.Vector3(.7,.6,.45).normalize()},
    glow:{value:new T.Color(0xffebc3)},
    hour:{value:0},
    hero:{value:new T.Vector3()},
    sightLine:{value:new T.Vector4(0,0,0,0)},
    time:{value:0},
    daylight:{value:1},
    cloud:{value:0},
    downdraft:{value:0},
    breeze:{value:new T.Vector2(.72,.29)},
    wheel:{value:new T.Vector2()}
  }
  const update=()=>{
    const q=g.season
    if(q)U.groveYear.value.set(q.autumn,q.winter,q.spring,q.summer)
    U.time.value=g.time||0
    U.daylight.value=g.light??1
    U.cloud.value=g.cloud??0
    U.hour.value=g.hour??15
    if(g.sunDir)U.sun.value=g.sunDir
    if(g.sun?.color)U.glow.value.copy(g.sun.color)
    const p=g.player
    const s=p?.speed||0
    if(p)U.hero.value.set(p.x,p.y+(p.mode==='swim'?.44:1.03),p.z)
    const guide=g.paperInAir
    const h=g.hello
    if(guide?.visible){
      const a=guide.position
      U.sightLine.value.set(a.x,a.y,a.z,1)
    }else if(h?.weight>.02){
      const n=h.n
      U.sightLine.value.set(n.x,n.y+(h.buddy?.707:1.39),n.z,h.weight)
    }else U.sightLine.value.w=0
    U.downdraft.value=min(1,s*.113)
    if(g.wind)U.breeze.value.set(g.wind.x,g.wind.z)
    U.wheel.value.set(p?.vx||0,p?.vz||0)
  }
  update()
  return {U,update}
}
export const vertexIO=`
  uniform float time, daylight, cloud, hour, downdraft;
  uniform vec4 groveYear;
  uniform vec3 hero, glow, sun;
  uniform vec2 breeze, wheel;
  attribute vec4 sprout;
  attribute vec4 tint;
  attribute vec4 branch;
  attribute vec4 traits;
  varying vec2 tile;
  varying vec4 paint;
  varying vec4 signal;
  varying vec3 lightRGB;
  varying vec3 worldPt;
  #include <fog_pars_vertex>
`
export const fragmentIO=`
  uniform float time, daylight, cloud, hour, downdraft;
  uniform vec4 groveYear;
  uniform vec3 hero, glow, sun;
  uniform sampler2D atlas;
  uniform vec4 sightLine;
  varying vec2 tile;
  varying vec4 paint;
  varying vec4 signal;
  varying vec3 lightRGB;
  varying vec3 worldPt;
  #include <fog_pars_fragment>

  // Interleaved screen-space noise for a correlated, complementary fade.
  float paper(){
    return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  }
  bool clipped(float f,float threshold){
    return f>=0.0 ? threshold>f : threshold<-f;
  }
  float opening(vec3 point){
    vec3 axis=point-cameraPosition;
    float projection=dot(worldPt-cameraPosition,axis)/max(.01,dot(axis,axis));
    vec3 q=cameraPosition+axis*clamp(projection,0.,1.);
    float H=mix(.61,1.05,clamp(projection,0.,1.));
    return max(smoothstep(.61*H,1.04*H,length(worldPt-q)),smoothstep(.93,1.14,projection));
  }
  float opening(){
    float v=opening(hero+vec3(0.,.175,0.));
    if(sightLine.w>0.)v=min(v,mix(1.,opening(sightLine.xyz),sightLine.w));
    return v;
  }
`
export const finish=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
`
const vertex=vertexIO+`
  varying vec3 seasonInk;
  void main(){
    float kind=mod(tint.w,4.);
    float amber=step(.0,1.5-kind);
    float flower=float(tint.w==5.||tint.w==8.);
    float larch=float(tint.w==7.);
    float stripped=amber+larch;
    float phase=fract(.617*sprout.x+.253*sprout.z);
    float freeze=groveYear.y;
    // An exposed tree loses leaves sooner than one in a sheltered bay.
    float bare=smoothstep(.13,.976,freeze+.154*(phase-.5));
    seasonInk=vec3(bare*stripped,flower,larch);
    vec3 pos;
    float shade;
    vec2 p=uv;
    vec3 N;
    float scatter;
    float bark;
    float crown;
    float height;
    float lean;
    #ifdef FAR
      // The tree is a hand-painted cutout with the same branch tips as
      // the full model. Tilt its vertical axis slightly for aerial shots.
      vec3 v=normalize(cameraPosition-sprout.xyz+vec3(.001,0.,.001));
      vec3 x=normalize(vec3(v.z,0.,-v.x)+vec3(.0002,0.,0.));
      vec3 y=normalize(mix(vec3(0.,1.,0.),cross(v,x),smoothstep(.15,.99,abs(v.y))*.76));
      pos=sprout.xyz+x*position.x*branch.x+y*(position.y-.015625)*branch.y;
      tile=(vec2(branch.z,branch.w)+vec2(.014)+uv*.972)*.25;
      N=normalize(x*position.x*1.4+v*.72+y*(position.y-.38));
      height=position.y;
      if(tint.w==6.)pos.x+=.213*branch.y*height;
      crown=clamp(position.y+.14,.0,1.);
      lean=0.;
      shade=.77+position.y*.26;
      scatter=1.;
      bark=0.;
    #else
      mat2 turner=mat2(branch.x,branch.y,-branch.y,branch.x);
      pos=sprout.xyz+vec3(0.,position.y*branch.z,0.);
      pos.xz+=turner*position.xz;
      N=normal;
      N.xz=turner*N.xz/max(.01,length(branch.xy));
      height=position.y/(kind<.5?12.:kind<1.5?13.2:kind<2.5?17.:9.5);
      if(tint.w==6.){
        // The lee side reaches for shore. Winter winds break the long,
        // lake-facing spars and sweep the tiers into a high curved fan.
        float t=clamp(height,0.,1.);
        float dx=pos.x-sprout.x;
        pos.x+=branch.z*(2.63*t*t+.89*smoothstep(.32,.46,t));
        pos.x+=max(0.,-dx)*.61*smoothstep(.23,.45,t);
        pos.y+=.44*sin(4.7*t)*max(0.,dx)*.51;
      }
      // Open sky seen from the tip, enclosing canopy beneath a heavy limb.
      crown=clamp(.53*height+.153*length(position.xz),.0,1.);
      lean=traits.w;
      shade=traits.z;
      bark=1.-step(.01,abs(traits.x-2.));
      if(bark<.5){
        // One random value per branch cluster. Whole sprays detach
        // instead of the entire tree dissolving on the same day.
        float delay=fract(lean*.4261+.281*phase);
        seasonInk.x*=smoothstep(delay*.822,delay*.822+.21,freeze);
        seasonInk.x*=.955+.041*phase;
        // Branch rhythm stays coherent across neighbouring trees while
        // individual leaf stems flutter in the late afternoon breeze.
        float wave=sin(.43*pos.x+.13*pos.z+time*2.16)+.45*cos(.27*pos.z-.61*pos.y-time*2.86);
        float flutter=sin(3.5*time+traits.w*3.+.4*pos.z);
        float gust=pow(max(0.,sin(time*.79-.067*pos.x-.04*pos.z)),4.);
        float wind=(.032+.059*cloud+.031*gust)*smoothstep(1.65,8.,position.y);
        pos+=vec3(breeze.x,.27,breeze.y)*wind*(wave+.47*flutter*(1.-uv.y)+gust*1.35);
      }
      if(branch.w>16.){
        vec4 room=.25*mod(floor(branch.w/vec4(1.,64.,4096.,262144.)),64.);
        vec2 delta=pos.xz-sprout.xz;
        vec2 limit=mix(room.xz,room.yw,step(vec2(0.),delta));
        vec2 bend=max(vec2(0.),abs(delta)-.69*limit);
        pos.xz-=sign(delta)*bend*bend/(.31*limit+bend);
      }
      tile=vec2(traits.x,traits.y)+(bark>.5?p:.027+p*.946);
      scatter=1.-bark;
    #endif
    worldPt=pos;
    vec3 view=normalize(cameraPosition-pos);
    // Local paint goes from indigo bounce through copper on the backlit
    // rim. A wide wash follows the crown, a shorter stroke each plume.
    float skyward=clamp((N.y*.6+height-.29)*.84+.38,0.,1.);
    float direction=dot(N,sun);
    float warm=max(0.,.88*direction+.12);
    float reverse=max(0.,-dot(sun,view));
    float edge=1.-abs(dot(N,view));
    float clearSun=(1.-cloud*.83)*daylight;
    float canopy=.32+.68*crown;
    float bleach=warm*(.57+.43*skyward)*canopy;
    float forward=reverse*reverse*reverse;
    float passing=(.14+.49*forward)*edge*edge*(.4+.6*canopy);
    vec3 overcast=mix(vec3(.31,.40,.66),vec3(.54,.65,.812),skyward);
    vec3 midnight=vec3(.064,.105,.224)*(.58+.42*skyward);
    vec3 ambient=mix(midnight,overcast*(.83+.23*cloud),daylight);
    vec3 key=mix(vec3(1.),glow,.74);
    vec3 light=ambient*(.69+.31*canopy)+key*clearSun*(.055+1.14*bleach);
    light+=scatter*clearSun*(vec3(.91,.57,.18)*forward*(.22+.84*bleach)
                            +mix(key,vec3(1.4,.83,.46),.57)*passing);
    float shift=sin(.543*pos.y+.76*pos.z-.414*pos.x+.253*lean);
    float color=.43*height+.26*crown+.13*shift+.17*direction+.08*skyward;
    float rim=(forward*.72+.42*edge*edge)*clearSun*(.38+.62*canopy);
    if(bark>.5){
      float under=clamp(.27+.51*height+.116*N.y,0.,1.);
      float streak=sin(4.3*pos.z+6.1*pos.y+1.56*pos.x+sin(7.31*pos.x-4.4*pos.y));
      float fleck=smoothstep(.64,1.,streak);
      float daylightSpot=under+(1.-under)*fleck*.71;
      light=ambient*.84+key*clearSun*(.079+warm*daylightSpot);
      color=height;
      rim=clamp(.57+.41*N.z-.6*height,0.,1.);
    }
    paint=tint;
    signal=vec4(sprout.w,bark,color,rim);
    lightRGB=light*shade;
    vec4 mvPosition=viewMatrix*vec4(pos,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`
const frag=fragmentIO+`
  #include <packing>
  varying vec3 seasonInk;
  void main(){
    float wood=signal.y;
    #ifdef FAR
      vec2 st=tile;
    #else
      vec2 st=.25*tile;
      if(wood>.5)st=vec2(2.02+.96*fract(tile.x),mod(floor(paint.w+.5),4.)+.025+.95*fract(tile.y))*.25;
    #endif
    // Keep the footprint inside each atlas tile when a card turns edge-on.
    // The guard suppresses the stray one-pixel fringe from the next tile.
    vec2 dx=dFdx(tile)*.25,dy=dFdy(tile)*.25;
    #ifdef FAR
      float maximum=.017;
    #else
      float maximum=.0075;
    #endif
    dx=clamp(dx,-maximum,maximum);
    dy=clamp(dy,-maximum,maximum);
    #ifdef SINGLE_VIEW
      st.x*=4.;
      dx.x*=4.;
      dy.x*=4.;
    #endif
    vec4 sampleA=textureGrad(atlas,st,dx,dy);
    float loss=seasonInk.x;
    #ifdef FAR
      // Inside a distant impression, the dark green channel holds the
      // trunk. Leave those strokes alone so the skyline keeps its rhythm.
      loss*=.793*smoothstep(.07,.32,sampleA.g/max(.03,sampleA.a));
    #else
      loss*=1.-wood;
    #endif
    float opacity=sampleA.a*(1.-loss);
    #ifndef FAR
      vec2 border=min(fract(tile),1.-fract(tile));
      if(wood<.5)opacity*=smoothstep(.035,.087,min(border.x,border.y));
    #endif
    #ifdef SHADOW_PASS
      if(opacity<.42)discard;
      gl_FragColor=packDepthToRGBA(gl_FragCoord.z);
    #else
      float dith=paper();
      // Fade by a leaf's own paint density, never by a screen-door
      // pattern on the skyline. Wood stays coherent through the handoff.
      float coverage=signal.x<0.?1.+signal.x:signal.x;
      float growth=1.-smoothstep(.01,.89,coverage);
      if(coverage<.001) discard;
      #ifdef FAR
        float limit=.265;
      #else
        float range=distance(worldPt,cameraPosition);
        float limit=.39-.195*smoothstep(12.,100.,range);
        // Bring a person or their letter into the same small clearing
        // through the sprays. Leave the trunks beyond the lens intact.
        if(range<19.){
          float aperture=opening();
          if(wood>.5){
            float reach=distance(hero,cameraPosition);
            // A birch is solid. Only its near side, between the lens
            // and the person we're visiting, can go transparent.
            aperture=max(aperture,smoothstep(max(.27,reach-.88),max(1.18,reach+.04),range));
          }
          if(aperture<dith)discard;
        }
      #endif
      if(wood<.5){
        float density=.54*sampleA.a+.24*sampleA.r+.22*sampleA.g;
        if(density<mix(.055,1.,growth*growth))discard;
        limit+=.29*growth;
      }else if(coverage<.34)discard;
      if(opacity<limit)discard;
      vec3 grain=sampleA.rgb/max(sampleA.a,.53);
      float kind=mod(floor(paint.w+.5),4.);
      #ifdef FAR
        wood=1.-smoothstep(.12,.32,grain.g);
      #endif
      float heat=clamp(.52*grain.g+signal.z*.77-.16,0.,1.);
      float printed=.22+1.13*grain.r*grain.r+.326*grain.r;
      float gold=clamp(paint.g*1.82+.5*paint.b+.097,.15,1.);
      float sparkle=smoothstep(.51,.9,grain.r)*grain.b*signal.w;
      vec3 c;
      if(kind<1.5){
        // Cool, dark acid-red at the base and a gold fringe in silhouette.
        vec3 shadow=paint.rgb*vec3(.932,.436,.751)+vec3(.015,.005,.039);
        vec3 leaf=paint.rgb*vec3(1.196,1.395,1.01)+vec3(.25,.147,.004)*gold;
        c=mix(shadow,leaf,heat)*printed;
        c+=vec3(.89,.568,.112)*sparkle*(.44+.56*heat);
        c.g+=max(0.,heat-.61)*.25*(1.-gold);
        c.b+=.014*daylight*grain.b;
      }else{
        // Jack pine retains the cobalt bounce from the distant lake.
        vec3 shadow=paint.rgb*vec3(.342,.57,.88)+vec3(.004,.009,.027);
        vec3 leaf=paint.rgb*vec3(.92,1.26,1.07)+vec3(.025,.054,.002);
        c=mix(shadow,leaf,heat)*printed;
        c+=vec3(.231,.234,.091)*sparkle;
      }
      if(groveYear.x<.999){
        float thaw=groveYear.z;
        float summer=groveYear.w;
        float winter=groveYear.y;
        float high=seasonInk.z;
        if(kind<1.5||high>.5){
          // The colours at the end of a season are a property of the
          // same tree. Neighbouring maples green up at their own pace.
          float family=clamp(paint.g*.985+.15*paint.r+.09*heat,0.,1.);
          vec3 green=mix(vec3(.019,.075,.034),vec3(.098,.177,.026),family);
          green+=heat*mix(vec3(.058,.215,.023),vec3(.151,.194,.021),family);
          vec3 leaf=green*printed+vec3(.443,.611,.123)*sparkle;
          vec3 bud=green*vec3(1.61,1.27,.83)+vec3(.046,.031,.011);
          vec3 spring=bud*printed+vec3(.67,.67,.17)*sparkle;
          if(seasonInk.y>.5){
            vec3 petal=mix(vec3(.534,.113,.185),vec3(1.28,.978,.963),heat);
            spring=mix(spring,petal*printed,.67+.32*grain.b);
          }
          c=groveYear.x*c+thaw*spring+summer*leaf+winter*(vec3(.33,.218,.144)+.18*heat)*printed;
        }
        // A fine rim of frost lies on sunlit upper twigs. Evergreens
        // keep most of their colour even at the coldest point in winter.
        float frost=smoothstep(.38,.873,grain.r*.64+grain.b*.28+signal.z*.24);
        c=mix(c,vec3(.748,.819,.903)*(.43+.646*grain.b),winter*frost);
      }
      vec3 trunk=mix(vec3(.076,.043,.055),vec3(.301,.172,.108),grain.r);
      trunk*=.19+1.67*grain.r*grain.r;
      if(kind>.5&&kind<1.5)trunk=mix(vec3(.032,.022,.037),vec3(.96,.818,.674),smoothstep(.31,.96,grain.r));
      if(kind>1.5)trunk*=vec3(.78,.81,.965);
      #ifndef FAR
        // Lichen sits on the sheltered sides of mature trunks.
        float damp=smoothstep(.27,.83,signal.w);
        float moss=smoothstep(.489,.67,grain.b)*damp;
        float basal=1.-smoothstep(.008,.115,signal.z);
        trunk=mix(trunk,trunk*vec3(.66,.82,1.32),.65*basal+.33*damp);
        trunk=mix(trunk,vec3(.181,.248,.126)*(.372+grain.r),moss*.82);
      #endif
      c=mix(c,trunk,wood);
      gl_FragColor=vec4(max(vec3(.004,.002,.004),c*lightRGB),1.);
      `+finish+`
    #endif
  }
`
export function arborMaterial(U,texture,far,shadow=false){
  return new T.ShaderMaterial({
    uniforms:{...U,atlas:{value:texture}},
    defines:{...(far?{FAR:1}:{}),...(far&&texture.image.width<texture.image.height?{SINGLE_VIEW:1}:{}),...(shadow?{SHADOW_PASS:1}:{})},
    vertexShader:vertex,
    fragmentShader:frag,
    fog:!shadow,
    side:T.DoubleSide,
    depthTest:true,depthWrite:true,
    toneMapped:!shadow
  })
}
