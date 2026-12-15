import {fixedChannels} from './residency.js'
import * as T from './vendor/three.module.js'
import {clamp,mix,rng,smooth} from './shore.js'
import {snowtrack} from './snowtrack.js'
import {landingGap} from './grove/aprons.js'
const {floor,ceil,min,max,round,sin,cos,abs,sqrt,PI}=Math

// Each channel stores distance from the edge of a type of paving, not a
// blurred colour mask. This keeps the lines sharp by the front wheel and
// softly antialiases the same lines from the clocktower.
export function routes(w,size=2048){
 const data=new Uint8Array(size*size*4)
 const unit=1408/size,scale=1/unit
 function region(x,z,r,s,paint){
  const l=max(0,floor((x+704)*scale)),u=min(size-1,ceil((r+704)*scale))
  const t=max(0,floor((z+704)*scale)),d=min(size-1,ceil((s+704)*scale))
  for(let j=t;j<=d;j++)for(let i=l;i<=u;i++)paint((j*size+i)*4,(i+.5)*unit-704,(j+.5)*unit-704)
 }
 const chan={stone:0,asphalt:1,dirt:2}
 for(const r of w.segments){
  const a=r.x,b=r.z,c=a+r.u,d=b+r.v,k=chan[r.type]||0,reach=r.half+3.01
  region(min(a,c)-reach,min(b,d)-reach,max(a,c)+reach,max(b,d)+reach,(p,x,z)=>{
   const v=clamp(round(128-w.segmentDistance(r,x,z)*47.8),0,255)
   if(v>data[p+k])data[p+k]=v
  })
 }
 for(const b of [...w.buildings,...w.patches]){
  const rad=max(b.w,b.d)*.71+8,wall=!!b.kind
  if(!wall&&!b.surface)continue
  region(b.x-rad,b.z-rad,b.x+rad,b.z+rad,(p,x,z)=>{
   if(!wall&&b.surface==='grass')return
   const d=w.outline(b,x,z)
   if(wall){
    const oc=round(255*exp(-max(0,d)*.68))
    data[p+3]=max(data[p+3],oc)
    if(b.landing&&d>-2.8&&d<7){
     const edge=landingGap(b,x,z)
     data[p]=max(data[p],clamp(round(128-edge*47.8),0,255))
    }
   }else{
    const idx=chan[b.surface]
    data[p+idx]=max(data[p+idx],clamp(round(128-d*47.8),0,255))
   }
  })
 }
 const texture=new T.DataTexture(data,size,size,T.RGBAFormat)
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 return texture
}
const {exp}=Math
// Hand-cut limestone, a lichen-flecked joint and a fine gravel/grass
// microtexture. Painted once in memory and repeated at physical scale.
function limestone(){
 const c=document.createElement('canvas'),n=768
 c.width=c.height=n
 const ctx=c.getContext('2d'),rand=rng(8524)
 ctx.fillStyle='rgb(64,63,55)'
 ctx.fillRect(0,0,n,n)
 const noise=()=>rand()-.5
 for(let j=0;j<14;j++){
  let x=-(j%2)*64,y=j*n/14
  for(let i=0;i<6;i++,x+=128){
   const l=182+floor(noise()*24),a=noise()*7
   for(let draw=0;draw<(x<0?2:1);draw++){
    const X=x+n*draw
    function stone(r,g,b,off,w){
     ctx.fillStyle='rgb('+round(r)+','+round(g)+','+round(b)+')'
     ctx.beginPath()
     ctx.roundRect?ctx.roundRect(X+1.1,y+off,125.76,w,1.5):ctx.rect(X+1.1,y+off,125.76,w)
     ctx.fill()
    }
    stone(l*.65,l*.59,l*.49,1.1,53.3)
    stone(l*1.14,l*1.06,l*.94,1.06,51.2)
    stone(l+a,l*.938+a,l*.82-a,2.95,48.2)
   }
  }
 }
 ctx.globalAlpha=.063
 for(let i=0;i<7200;i++){
   const light=rand()>.46
   ctx.fillStyle=light?'#fffada':'#573c21'
   const x=rand()*n,y=rand()*n
   ctx.beginPath()
   ctx.ellipse(x,y,.4+rand()**3*11,.4+rand()**3*3.1,noise()*.62,0,PI*2)
   ctx.fill()
 }
 const image=ctx.getImageData(0,0,n,n),data=image.data
 for(let i=0;i<data.length;i+=4){
    const v=noise()*22+(rand()<.012?noise()*160:0)
    data[i]+=v;data[i+1]+=v;data[i+2]+=v
 }
 ctx.putImageData(image,0,0)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=6;tex.colorSpace=T.SRGBColorSpace
 return tex
}
const varDecl=`
 varying vec3 vMetres; varying vec3 vRock;
 uniform sampler2D rwRoads;
 uniform sampler2D rwNoise;
 uniform sampler2D rwPaver;
 uniform sampler2D rwTreads;
 uniform vec2 rwPatch;
 uniform vec4 rwYear;
 uniform float rwRain,rwDamp,rwBright,rwSec;
 uniform vec3 rwMist,rwBlue,rwSun,rwRay;
 float detail(vec2 v){return texture2D(rwNoise,v/256.).r;}
`
const art=`
 vec2 m=vMetres.xz;
 vec4 signedRoad=texture2D(rwRoads,m/1408.+.5);
 float camDist=length(cameraPosition-vMetres);
 float near=1.-smoothstep(9.,28.,camDist);
 vec4 continent=texture2D(rwNoise,m/1940.);
 vec4 stain=texture2D(rwNoise,m/325.);
 vec4 grit=texture2D(rwNoise,m/7.21);
 vec4 leaf=texture2D(rwNoise,m/29.);
 vec4 blade=texture2D(rwNoise,m.yx/vec2(4.9,12.));
 float cloudy=continent.r*.53+stain.a*.29+leaf.a*.18;
 float lichen=stain.r*.7+.3*leaf.g;
 float grain=(grit.r+grit.g+grit.b)*.333-.5;
 vec3 turf=mix(vec3(.123,.197,.065),vec3(.505,.427,.092),smoothstep(.27,.88,cloudy));
 turf=mix(turf,vec3(.102,.151,.036),smoothstep(.29,.97,lichen)*.63);
 // Sap rises in the birch gullies weeks before the last drifts
 // against the north faces have melted.
 vec3 shoot=mix(vec3(.062,.226,.073),vec3(.384,.526,.092),smoothstep(.21,.82,cloudy));
 turf=mix(turf,shoot*(1.12-.39*lichen),rwYear.z);
 vec3 meadow=mix(vec3(.036,.164,.063),vec3(.284,.36,.061),smoothstep(.26,.78,cloudy));
 turf=mix(turf,meadow*(1.18-.39*lichen),rwYear.w);
 turf=mix(turf,vec3(.198,.142,.109)*(.75+leaf.b*.53),rwYear.y*.82);
 turf*=.76+continent.z*.31+.16*leaf.b;
 float fleck=smoothstep(.45,.93,blade.g*.68+grit.z*.32);
 turf+=vec3(.165,.156,.064)*(fleck+.22*grain)*near;

 vec3 soil=mix(vec3(.222,.142,.071),vec3(.52,.351,.174),cloudy)*(.8+.38*grit.b);
 vec3 coast=mix(vec3(.186,.202,.19),vec3(.595,.462,.283),smoothstep(-226.,0.,m.y+continent.r*30.));
 coast*=.71+.32*stain.r+.17*grit.g+.06*leaf.a;
 vec3 gBase=mix(turf,coast,1.-smoothstep(.85,2.5,vMetres.y+stain.a*.58-.29));
 float edge=.021*leaf.r+.026*grit.r-.0235;
 float feather=max(.009,min(.18,.00095*camDist));
 vec3 layer=smoothstep(.5-feather,.5+feather,signedRoad.rgb+vec3(0.,0.,edge));
 vec3 stoneSlab=texture2D(rwPaver,m/4.9).rgb;
 // Bronze pin line in a course of darker stone and a warm bevel catching
 // the light. The edge is part of the ground, even on a steep grade.
 float inward=signedRoad.r-.5;
 float course=1.-smoothstep(.049-feather,.049+feather,inward);
 float brass=1.-smoothstep(.004-feather,.004+feather,abs(inward-.063));
 float arris=1.-smoothstep(.004-feather,.004+feather,abs(inward-.009));
 float within=1.-smoothstep(22.,80.,camDist);
 stoneSlab*=mix(vec3(1.),vec3(.56,.52,.51),course*within);
 stoneSlab+=within*(vec3(.39,.239,.089)*brass+vec3(.14,.13,.11)*arris);
 stoneSlab*=1.-.095*course*lichen;
 float trim=smoothstep(.452,.474,signedRoad.g)*(1.-smoothstep(.51,.536,signedRoad.g));
 vec3 asphalt=mix(vec3(.096,.098,.095),vec3(.163,.166,.173),stain.r)*(.92+grit.r*.17+grain*.30);
 asphalt=mix(asphalt,vec3(.55,.46,.33)*(.63+.48*leaf.g),trim*.79*(1.-layer.r));
 // A shallow scattering of gravel between the path and the grass.
 float verge=smoothstep(.354,.504,signedRoad.b+(.5-grit.r)*.079);
 vec3 outColour=mix(gBase,soil,max(layer.b,verge*(.31+.64*blade.b)));
 outColour=mix(outColour,asphalt,max(layer.g,trim));
 // The cycleway runs continuously across the footways joining it.
 outColour=mix(outColour,stoneSlab*(.92+.14*stain.g),layer.r*(1.-layer.g));
 // Shield granite. Texture in the plane of the exposed rock face,
 // continuous with the tilted quartz bands on the outlying skerries.
 vec3 wall=abs(normalize(vRock));
 float shield=(1.-smoothstep(.526,.849,wall.y+leaf.y*.087-.041))*(1.-max(layer.g,layer.r));
 if(shield>.003){
   vec3 band=wall*wall*wall;
   band/=max(.01,dot(band,vec3(1.)));
   vec4 a=texture2D(rwNoise,vMetres.zy/476.)*band.x+stain*band.y+texture2D(rwNoise,vMetres.xy/476.)*band.z;
   vec4 b=texture2D(rwNoise,vMetres.zy/49.)*band.x+leaf*band.y+texture2D(rwNoise,vMetres.xy/49.)*band.z;
   vec4 c=texture2D(rwNoise,vMetres.zy/15.)*band.x+grit*band.y+texture2D(rwNoise,vMetres.xy/15.)*band.z;
   vec3 stone=mix(vec3(.217,.106,.083),vec3(.107,.086,.15),smoothstep(.21,.78,a.r*.71+b.g*.29));
   stone=mix(stone,vec3(.339,.11,.061),smoothstep(.46,.91,continent.r*.46+.33*a.a+.21*b.b));
   float bed=dot(vMetres,vec3(.518,1.043,-.13))+(a.g-.5)*(.75+1.56*continent.g)+.244*b.a+.66*a.r;
   float crack=abs(fract(bed*.62)-.53),filament=abs(fract(.307*bed+.046*b.g)-.45);
   float wet=1.-smoothstep(.09,.25,crack);
   stone=mix(stone,vec3(.077,.059,.087),wet*.49);
   stone=mix(stone,vec3(.462,.407,.345),(1.-smoothstep(.004,.031,filament))*(.74-.22*c.r)*(.17+.83*smoothstep(.25,.67,a.g*.46+continent.r*.54)));
   stone=mix(stone,vec3(.59,.326,.103),.66*smoothstep(.67,.81,a.b*.47+b.r*.32+c.g*.21));
   stone*=.63+.26*b.g+.18*c.r+.233*a.z;
   outColour=mix(outColour,stone,shield);
 }
 float flurry=.0;
 if(rwYear.y>.12){
   // A ploughed path has a little lip where the blade went by.
   // Untouched snow builds up in bands and melts in mottled islands.
   float vergeNoise=(grit.r-.5)*.053+(leaf.b-.5)*.036;
   float bladeEdge=max(signedRoad.r,signedRoad.g)+vergeNoise;
   float road=smoothstep(.451,.519,bladeEdge);
   float trail=smoothstep(.48,.615,signedRoad.b+vergeNoise);
   float windRow=1.-smoothstep(.011,.049,abs(bladeEdge-.438));
   float cold=rwYear.y+.59*(cloudy-.5)+.21*(leaf.a-.5)+.11*(stain.g-.5)
         +.064*grain-.46*trail-.84*road-.21*signedRoad.a-.51*shield+.066*windRow;
   flurry=smoothstep(.323,.589,cold)*smoothstep(.23,.83,vMetres.y+stain.r*.23);
   flurry*=smoothstep(.46,.77,wall.y);
   vec3 frost=mix(vec3(.47,.571,.762),vec3(.962,.953,.977),smoothstep(.1,.92,.51*stain.g+cloudy*.49+.15*windRow));
   frost*=.923+.187*leaf.g+.14*windRow;
   vec2 fromPatch=abs(m-rwPatch);
   float nearby=1.-smoothstep(9.,11.8,max(fromPatch.x,fromPatch.y));
   if(nearby>.001){
     float boot=texture2D(rwTreads,m/25.6).r;
     float heel=texture2D(rwTreads,(m+.044*rwSun.xz)/25.6).r;
     frost*=1.-vec3(.59,.47,.285)*boot*nearby;
     frost+=vec3(.25)*nearby*(heel-boot);
   }
   outColour=mix(outColour,frost,flurry);
 }
 float rim=1.-smoothstep(.0,.58,vMetres.y+.028*stain.b);
 outColour*=1.-rim*.57;
 outColour*=1.-signedRoad.a*.38;
 outColour*=.94+cloudy*.13+grain*.23;
 float hard=max(layer.r,layer.g)*smoothstep(.0,.8,vMetres.y);
 float film=rwDamp*hard*(1.-signedRoad.a);
 outColour*=1.-rwDamp*.136-film*(.21+.22*leaf.g);
 diffuseColor.rgb*=outColour;
`
const puddle=`
 if(flurry>.14&&camDist<18.){
    vec2 sparkle=grit.rg*.74+blade.xy*.26;
    float glint=smoothstep(.84,.94,sparkle.x)*smoothstep(.64,.77,sparkle.y);
    vec3 view=normalize(cameraPosition-vMetres);
    float iridescent=sin(view.x*21.+view.z*17.+view.y*24.+leaf.a*17.);
    outgoingLight+=vec3(1.,1.14,1.4)*flurry*near*rwBright*glint*smoothstep(.14,.97,iridescent);
 }
 if(film>.01&&camDist<92.){
   vec3 eye=normalize(vMetres-cameraPosition);
   float drop=rwRain*.043*sin(dot(grit.rg,leaf.rb)*8.+rwSec*3.);
   vec3 fac=normalize(vec3((leaf.r-.5)*.127+drop,1.,(stain.b-.5)*.065+drop));
   vec3 ray=reflect(eye,fac);
   float spec=clamp(dot(ray,rwSun),.0,1.);
   float wash=smoothstep(.3,.57,stain.g*.5+leaf.b*.24+continent.z*.26);
   float shine=film*(.31+wash*.7)*(.52+.48*grit.g)*(.52+stoneSlab.r*1.56);
   float gloss=pow(1.-clamp(ray.y,.0,1.),3.);
   vec3 sheen=mix(rwMist,rwBlue,smoothstep(.0,.9,ray.y));
   float shadow=smoothstep(.0,.21,outgoingLight.g);
   vec3 puddle=gloss*sheen*.81+rwRay*pow(spec,73.)*(.88+grit.g)*shadow;
   outgoingLight+=puddle*clamp(shine,.0,.85)*(1.-smoothstep(46.,92.,camDist));
 }
`
function material(g,prints){
 const maps={rwTreads:{value:prints.tex},rwPatch:{value:prints.center},rwYear:g.sky.U.rwYear,rwRoads:{value:routes(g.world,g.quality===0?1024:2048)},rwNoise:g.sky.U.rwGrain,rwPaver:{value:limestone()}}
 g.footbed=maps.rwRoads.value
 // Roads and paths are read at grazing angles a few metres ahead.
 // Anisotropic filtering keeps their edges crisp instead of smearing.
 maps.rwRoads.value.anisotropy=g.quality===0?4:8
 g.sky.U.rwGrain.value.anisotropy=g.quality===0?1:4
 for(const key of ['rwRain','rwDamp','rwBright','rwSec','rwMist','rwBlue','rwSun','rwRay'])maps[key]=g.sky.U[key]
 const ground=new T.MeshLambertMaterial({color:0xffffff})
 ground.onBeforeCompile=s=>{
  Object.assign(s.uniforms,maps)
  s.vertexShader='varying vec3 vMetres; varying vec3 vRock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMetres=position; vRock=normal;')
  s.fragmentShader=varDecl+s.fragmentShader.replace('#include <map_fragment>',art).replace('#include <opaque_fragment>',puddle+'\n#include <opaque_fragment>')
 }
 return ground
}
// Coarser triangles still share every vertex of the perimeter with their
// neighbours. This prevents visible cracks as a tile changes detail.
function topology(n,inc){
  const idx=[],row=n+1
  for(let z=0;z<n;z+=inc)for(let x=0;x<n;x+=inc){
    const i=z*row+x,j=i+inc,l=i+inc*row,h=l+inc
    if(inc===1||x>0&&z>0&&x+inc<n&&z+inc<n){idx.push(i,l,j,l,h,j);continue}
    const ring=[]
    const left=x===0?1:inc,bottom=z+inc===n?1:inc,right=x+inc===n?1:inc,top=z===0?1:inc
    for(let a=0;a<inc;a+=left)ring.push(i+row*a)
    for(let a=0;a<inc;a+=bottom)ring.push(l+a)
    for(let a=0;a<inc;a+=right)ring.push(h-row*a)
    for(let a=0;a<inc;a+=top)ring.push(j-a)
    const center=i+inc/2*(row+1)
    for(let k=0;k<ring.length;k++)idx.push(center,ring[k],ring[(k+1)%ring.length])
  }
  return new T.Uint16BufferAttribute(idx,1)
}
export function landscape(g){
 const prints=snowtrack(g),mat=material(g,prints)
 const {grid:{samples,size,row,step,half}}=g.world
 const n=64,len=n*step,tris=[1,2,4,8].map(i=>topology(n,i))
 const tiles=[]
 for(let z=0;z<size;z+=n)for(let x=0;x<size;x+=n){
   const mx=(x+n*.5)*step-half,mz=(z+n*.5)*step-half
   let visible=false
   for(let j=0;j<=n&&!visible;j+=4)for(let i=0;i<=n;i+=4)if(samples[(z+j)*row+x+i]>-5){visible=true;break}
   if(!visible)continue
   const verts=(n+1)**2,ps=new Float32Array(verts*3),ns=new Int8Array(verts*3)
   let k=0
   for(let b=0;b<=n;b++)for(let a=0;a<=n;a++,k+=3){
    const i=(z+b)*row+x+a
    ps[k]=(x+a)*step-half;ps[k+1]=samples[i];ps[k+2]=(z+b)*step-half
    const dx=(samples[i-1]-samples[i+1])||0,dz=(samples[i-row]-samples[i+row])||0
    const mult=127/sqrt(dx*dx+dz*dz+4*step*step)
    ns[k]=round(dx*mult);ns[k+1]=round(2*step*mult);ns[k+2]=round(dz*mult)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(ps,3))
   geo.setAttribute('normal',new T.BufferAttribute(ns,3,true))
   geo.setIndex(tris[2])
   geo.boundingSphere=new T.Sphere(new T.Vector3(mx,18,mz),79)
   if(g.reloadOnRestore)fixedChannels(geo,'position','normal')
   const m=new T.Mesh(geo,mat)
   m.name='Canadian Shield';m.receiveShadow=true;m.matrixAutoUpdate=false
   m.renderOrder=1;g.scene.add(m)
   const stack=g.world.skerries?.some(a=>abs(a.x-mx)<len*.5+a.R&&abs(a.z-mz)<len*.5+a.R)
   tiles.push({m,x:mx,z:mz,stack})
 }
 function update(){
  prints.advance()
  const p=g.camera.position,lite=g.quality===0
  for(const t of tiles){
   const x=max(0,abs(t.x-p.x)-len*.5),z=max(0,abs(t.z-p.z)-len*.5),d=sqrt(x*x+z*z)
   t.m.visible=d<(lite?460:780)
   if(!t.m.visible)continue
   const k=d<(lite?33:61)?0:d<(t.stack?212:lite?100:146)?1:d<(lite?179:289)?2:3
   if(t.m.geometry.index!==tris[k])t.m.geometry.setIndex(tris[k])
  }
 }
 update()
 return {update,tiles,mat,prints}
}
