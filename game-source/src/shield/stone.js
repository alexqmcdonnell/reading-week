// The stone in each section has its own grain, weather and mineral colour.
// Project the bedding through the fold so that it continues over the top.
import * as T from '../vendor/three.module.js'
import {vertexIO,fragmentIO,finish} from '../grove/light.js'
import {random} from '../grove/leafprint.js'
import {mix} from '../shore.js'
import {chalkMask} from './chalk.js'
import {spall} from './spall.js'
const {sin,cos,max,ceil}=Math

// Sunlit feldspar, shadow, stripe, dip, strength of folding, dark intrusions.
const minerals={
  rose:   [0xd39980,0x70464c,0xffd3a6, .36,.23,.22],
  fold:   [0xb66e60,0x603d48,0xffc579,-.18,1.22,.54],
  diabase:[0x637975,0x273e42,0x73dabb, .65,.08,.33],
  basalt: [0x575d69,0x242136,0xd5995b,-.51,.05,.73],
  white:  [0xc1bfc6,0x79718a,0xffedcc,-.46,.34,.19],
  gneiss: [0xba9089,0x654659,0xffdcc0, .23,1.49,.93]
}
function shell(f,w){
  const {nx,nz,dv,ridges}=f
  const ny=ceil(max(...ridges.map(r=>r.rows[0]-r.base))/.83)
  const points=[],uv=[],traits=[],triangles=[]
  const r=random(412+nx*91)
  function row(a,j,step){
    if(j<=0||a<=0)return
    const i=points.length/3-1
    triangles.push(i-step-1,i-1,i-step,i,i-step,i-1)
  }
  for(let i=0;i<=nx;i++){
    const a=ridges[i],top=a.rows[0]
    // The edge of each fracture pops out of the cliff, with slight chips
    // and flakes under the lip. Enough to catch the light, small enough
    // to close a hand around. Exactly zero displacement along the seam.
    for(let j=0;j<=ny;j++){
      const t=(j+(j>0&&j<ny?.51*(r()-.5):0))/ny
      const y=mix(a.base-1.18,top,t)
      const bevel=(t>0&&t<1?1:0)*(.054*sin(a.u*3.19-y*.516)+.064*(r()-.46))
      const p=f.toWorld(a.u,a.v+bevel)
      points.push(p.x,y,p.z)
      uv.push(a.u,0)
      traits.push(y-a.base,top-y,0,bevel)
      row(i,j,ny+1)
    }
  }
  // Keep two normals at the lip and give the profile a hard edge. Indices
  // in this sheet and the ground-height sampler share the same diagonal.
  for(let i=0;i<=nx;i++){
    const a=ridges[i]
    for(let j=0;j<=nz;j++){
      const v=a.v+j*dv,y=a.rows[j],p=f.toWorld(a.u,v)
      points.push(p.x,y,p.z)
      uv.push(a.u,j*dv)
      traits.push(y-f.bed(a.u,v),j*dv,1,a.rows[0])
      row(i,j,nz+1)
    }
  }
  spall(f,w,points,traits,uv,triangles)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setAttribute('traits',new T.Float32BufferAttribute(traits,4))
  geom.setIndex(triangles)
  geom.computeVertexNormals()
  geom.computeBoundingSphere()
  return geom
}

const vert=vertexIO+`
  varying vec3 face;
  void main(){
    worldPt=position;
    face=normal;
    tile=uv;
    signal=traits;
    vec4 mvPosition=viewMatrix*vec4(worldPt,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`
const frag=fragmentIO+chalkMask+`
  uniform vec3 matrixRock,schist,stringer,grain;
  uniform vec4 sounder;
  uniform vec4 canopy[6];
  varying vec3 face;
  float fissure(float r,float width,float edge){
    return (1.-smoothstep(.13*width,width+edge,abs(r)))*width/(width+.56*edge);
  }
  void main(){
    vec3 normalFace=normalize(cross(dFdx(worldPt),dFdy(worldPt)));
    vec3 n=normalize(mix(normalFace,face,.26));
    vec3 view=normalize(cameraPosition-worldPt);
    float u=tile.x;
    float top=signal.z;
    // Unfold the back from its crest. Projecting world height onto this
    // axis would collapse to a line on a 45-degree run-out.
    float h=mix(worldPt.y,signal.w+tile.y*.412,top);
    vec2 section=vec2(u,h+tile.y*.588);
    float chip=signal.w*(1.-top);
    vec3 cloudRock=texture2D(atlas,section*.00182).rgb;
    vec3 flake=texture2D(atlas,section*.0107).rgb;
    vec3 fault=texture2D(atlas,section*.0624).rgb;
    vec3 quartz=texture2D(atlas,section*.271).rgb;
    vec3 cuts=texture2D(atlas,(section*vec2(.81,.111)+vec2(.257*h,.11*u))*.0048).rgb;
    float w=max(length(dFdx(section)),length(dFdy(section)));
    float grainy=1.-smoothstep(.029,.248,w);
    float ripple=.039*quartz.r+.058*fault.g+.131*flake.b+.155*cloudRock.r;
    float flow=(1.219*sin(u*.343+h*.198)+.384*sin(h*.69-u*.631)+.29*sin(u*.839+.19*h));
    float d=h+grain.x*u+grain.y*flow+ripple;
    float seams=.63*sin(d*1.8)+.37*sin(d*3.47)+.15*grainy*sin(d*21.);
    float feldspar=smoothstep(.024,.91,.19+.82*cuts.g+.22*cloudRock.r+grain.z*seams*.739);
    float fracture=fissure(sin(d*1.21+.23*flake.r)-.78,.058,w);
    // Large-scale stepped fractures, with a lip that catches the light.
    float crack=u*.714-h*(.171+grain.y*.149)+floor(h*.383+u*.116)*.158+ripple*1.29+.891*cloudRock.b;
    crack+=1.42*sin(u*.289-h*.039)+.423*sin(h*.124+u*.253);
    float r=sin(crack*1.11)-.03;
    float j=fissure(r,.091,w)*(.31+.74*smoothstep(.18,.66,cuts.b));
    float ledge=fissure(r-.113,.092,w)*cuts.b;
    float joint=fissure(sin(d*.81-u*.13+flow*.43)-.6,.098,w);
    j=max(j,joint*(.171+.76*cloudRock.b));
    float sharp=max(.007,min(.37,w));
    float panels=.21*smoothstep(-sharp,sharp,r)*(.44+cloudRock.g)+.087*(2.*smoothstep(-sharp,sharp,cos(d*.91))-1.);
    float mossy=(.404*cloudRock.b+.179*flake.g+.274*fault.g+.143*quartz.b);
    float wet=smoothstep(.53,.79,.79*cuts.r+.14*flake.r+.07*fault.r);
    float dry=1.-wet;
    float grit=.702+.207*flake.g+.308*fault.r+.274*(quartz.g-.41);
    float mica=.11*smoothstep(.71,.91,quartz.b)+.08*smoothstep(.74,.94,quartz.r);
    vec3 stone=mix(schist,matrixRock,feldspar)*grit;
    stone*=1.-grain.z*(.14+.403*flake.r)*fracture-.12*wet+.19*seams;
    stone*=max(.135,.827+panels-.753*j+.292*ledge-2.76*chip);
    stone+=mica*vec3(1.,.88,.76);
    // A branching string of quartz and native copper recurs in every cut.
    // Bell ripples catch only its edges, leaving the mass of the rock dark.
    float vein=(.431+.092*grain.y)*u+.261*h+.126*flow+ripple*.763+.264*cloudRock.g;
    vein+=1.34*sin(.147*u+.092*h)+.54*sin(.61*h-.11*u);
    float t=sin(vein*.971)+.27*cloudRock.g-.19;
    float bright=fissure(t,.043+.131*flake.b*flake.b,w)*(.24+.72*flake.r+.13*cuts.r);
    bright*=.176+.84*smoothstep(.21,.54,cloudRock.g);
    float twig=fissure(sin(vein*1.056+.157*flow)-.12,.017,w)*1.43;
    float ore=clamp(bright+twig,0.,1.);
    stone=mix(stone,stringer*(.681+.531*fault.b),ore);
    float polish=fissure(sin((tile.y-.174*u)*14.53+.25*fault.g),.25,w*11.);
    stone*=1.-.271*top*grainy*polish;
    // Rust scales on the verticals and reindeer lichen on well-drained
    // crown. Ochre halos turn to little lacy emerald centres.
    float moss=smoothstep(.636,.698,mossy+.047*top+.073*wet+.051*cuts.b);
    float rust=smoothstep(.624,.694,.55*flake.r+.258*quartz.g+.192*cloudRock.g);
    vec3 colourLichen=mix(vec3(.136,.213,.138),vec3(.624,.657,.381),fault.g);
    colourLichen=mix(colourLichen,vec3(.717,.284,.053),rust*(.41+.53*flake.g));
    stone=mix(stone,colourLichen*(.539+.753*quartz.b),moss*(.62+.21*dry));
    float toe=smoothstep(.057,.891,signal.x+.133*flake.g);
    float rim=1.-smoothstep(.009,.484,signal.y);
    float flank=1.-smoothstep(.062,.21,signal.x);
    stone*=.55+.45*toe+.34*rim;
    stone=mix(stone,vec3(.098,.161,.089)*(.71+.64*fault.g),flank*top*.42);
    if(top<.5)stone=mark(stone,vec2(u,h),w,fault.b);
    float snowLedge=top+.72*rim+.17*ledge+.27*wet+.5*max(0.,n.y);
    float snow=smoothstep(.825,1.21,snowLedge+cloudRock.g*.281+groveYear.y*1.03-1.)*groveYear.y;
    stone=mix(stone,vec3(.834,.853,.923)*(.873+.227*flake.g),snow);
    // Very narrow cold specular in the seams. In shade the reflected
    // blue of the lake stays visible at the base of the cliff.
    vec3 sky=mix(vec3(.091,.127,.203),vec3(.54,.607,.719),daylight);
    vec3 direct=glow*daylight*(1.-.69*cloud);
    vec3 colour=stone*(sky*(.764+.373*n.y)+max(0.,dot(sun,n))*direct);
    float spec=pow(max(0.,dot(reflect(-sun,n),view)),39.);
    colour+=direct*spec*(.19*wet+.13*ore+.06);
    if(top>.5){
      float shade=0.;
      for(int i=0;i<6;i++){
        vec4 tree=canopy[i];
        vec2 dx=worldPt.xz-tree.xz;
        float H=tree.w;
        float shadow=max(0.,tree.y+.629*H-worldPt.y)/max(sun.y,.202);
        float area=length(dx+sun.xz*shadow-.096*H*vec2(.671,.523));
        shade=max(shade,1.-smoothstep(.13,.096*H+.25,length(dx)));
        float q=1.-smoothstep(.13*H,.416*H,area+cloudRock.r*.72);
        shade=max(shade,q*(.74+.24*flake.g)*daylight*(1.-.73*cloud));
      }
      colour*=1.-.598*shade;
    }
    vec3 heel=worldPt-hero;
    float contact=length(vec3(heel.x,.53*(heel.y+top),heel.z));
    colour*=.34+.66*smoothstep(.239,.973,contact);
    vec3 hand=worldPt-hero-sun*dot(worldPt-hero,sun);
    float rockShade=1.-smoothstep(.22,.593,length(hand+vec3(.026,-.148,.01)));
    colour*=1.-.44*rockShade*(1.-smoothstep(.64,1.49,length(heel)));
    float dist=distance(worldPt,sounder.xyz);
    float wave=1.-smoothstep(.125,1.412,abs(dist-sounder.w));
    float after=1.-smoothstep(.41,6.0,abs(dist-sounder.w+1.74));
    vec3 bell=vec3(1.43,.916,.32)+.264*stringer;
    colour+=bell*(wave*ore*1.13+after*ore*.316+wave*(.073+mica));
    gl_FragColor=vec4(colour,1.);
    `+finish+`
  }
`

export function stone(g,f,U){
  const [main,shade,quartz,dip,fold,dark]=minerals[f.rock]
  const mat=new T.ShaderMaterial({
    uniforms:{
      ...U,
      matrixRock:{value:new T.Color(main)},
      schist:{value:new T.Color(shade)},
      stringer:{value:new T.Color(quartz)},
      grain:{value:new T.Vector3(dip,fold,dark)}
    },
    vertexShader:vert,fragmentShader:frag,fog:true
  })
  const mesh=new T.Mesh(shell(f,g.world),mat)
  mesh.name='Shield • '+f.key
  mesh.matrixAutoUpdate=false
  mesh.castShadow=true
  g.scene.add(mesh)
  return mesh
}
