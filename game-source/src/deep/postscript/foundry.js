// All shipwrights' coordinates are local metres. Positive X goes toward
// the stem. A small shear gives the foundered hull a list without moving
// the plan used for deck contact or disconnecting the bell trigger.
import * as T from '../../vendor/three.module.js'
import {Cast as Yard,Timber} from './cast.js'
import {Boards,V,PI,TAU,cos,sin,abs,min,max,clamp,mix,smooth,rng,painted} from '../../lake/kit.js'
export {Yard,Boards,V,PI,TAU,cos,sin,abs,min,max,clamp,mix,smooth,rng,painted}
export const keelwork=new T.Matrix4().set(1,0,0,0,0,1,-.081,0,0,0,1,0,0,0,0,1)
export const ink={
 coal:0x14252e,carbon:0x1b2d30,resin:0x3c3031,pitch:0x302122,iron:0x445955,soil:0x654336,
 pine:0xb27447,edge:0xcc8851,rose:0x823625,post:0xc8381b,scarlet:0xa02317,pearl:0xffedc0,
 cream:0xddd2a8,paper:0xfff2bf,glaze:0x2f7d7c,cyan:0x6cb39a,patina:0x397462,moss:0x5c7d4e,
 copper:0x96593f,gold:0xdd9835,brass:0xc68a43,honey:0xffba34,ochre:0xff9f22,sun:0xffd06b,
 lake:0x164045,tar:0x1e373a,glint:0xb6d49c,sky:0x508690,rope:0xab8857,kelp:0x284e43
}
const C=ink
export function aged(m){
 m.matrix.copy(keelwork);m.matrixAutoUpdate=false;m.matrixWorldNeedsUpdate=true
 m.frustumCulled=true;m.castShadow=false;m.receiveShadow=false
 return m
}
export class Panels extends Timber {
 rect(x,y,z,w,h,d,c){
   const a=x-w*.5,b=x+w*.5,u=y-h*.5,v=y+h*.5,l=z-d*.5,r=z+d*.5
   this.quad([a,v,r],[b,v,r],[b,v,l],[a,v,l],c)
   this.quad([a,u,l],[b,u,l],[b,u,r],[a,u,r],c)
   this.quad([b,u,l],[a,u,l],[a,v,l],[b,v,l],c)
   this.quad([a,u,r],[b,u,r],[b,v,r],[a,v,r],c)
   this.quad([a,v,l],[a,u,l],[a,u,r],[a,v,r],c)
   this.quad([b,u,l],[b,v,l],[b,v,r],[b,u,r],c)
 }
 face(a,b,c,d,col){this.quad(a,b,c,d,col)}
}

// One tile of periodic oxidation, pitting, sand grains and wave caustics.
// The different bands of the metal share the same streaks and deposits.
function surfaceMap(){
 const size=128,n=size*size,rand=rng('Verdi gris')
 const data=new Uint8Array(n*4),pool=new Float32Array(n)
 for(let j=0;j<n;j++)pool[j]=rand()
 function value(u,v,f){
   const x=u*f,y=v*f,a=x|0,b=y|0
   const i=(a+1)%f,h=(b+1)%f
   return mix(mix(pool[a+size*b],pool[i+size*b],x-a),mix(pool[a+size*h],pool[i+size*h],x-a),y-b)
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const u=i/size,v=j/size,k=4*(i+size*j)
   const rust=value(u,v,4)*.411+value(u,v,12)*.31+value(u,v,28)*.19+value(u,v,64)*.089
   const chip=value(u,v,42)*.53+value(u,v,101)*.47
   const a=TAU*u,b=TAU*v
   const wave=sin(5*a+2.1*sin(3*b)+cos(a+b))+cos(5*b+2.12*sin(3*a)-sin(b-a))
   data[k]=255*rust;data[k+1]=255*chip;data[k+2]=255*pool[i+size*j]
   data[k+3]=255*clamp((.441-abs(wave))*2.32)
 }
 const m=new T.DataTexture(data,size,size,T.RGBAFormat)
 m.wrapS=m.wrapT=T.RepeatWrapping
 m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true
 m.needsUpdate=true
 return m
}
function ironwork(){
 const metal=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const dust={value:surfaceMap()},time={value:0},light={value:1},magic={value:0}
 const pulse={value:new T.Vector4()},lamp={value:new T.Vector4()},direction={value:V(0,1,0)}
 metal.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{oldIron:dust,swimTime:time,downLight:light,recall:magic,sonarAt:pulse,lampAt:lamp,lampRay:direction})
   shader.vertexShader='varying vec3 castPart,steelAt;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\ncastPart = position; steelAt=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader='varying vec3 castPart,steelAt; uniform vec4 sonarAt,lampAt; uniform vec3 lampRay; uniform sampler2D oldIron; uniform float swimTime; uniform float downLight; uniform float recall;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       vec2 plan = castPart.xz + vec2(.42,.63)*castPart.y;
       vec4 fleck = texture2D(oldIron,.463*plan);
       vec4 rust = texture2D(oldIron,castPart.xz*vec2(1.179,.561)+castPart.y*vec2(.014,.186));
       float green = smoothstep(.524,.759,.67*fleck.x+.33*rust.x);
       float pits = smoothstep(.582,.753,.47*fleck.y+.53*rust.y);
       float drip = smoothstep(.458,.761,.42*rust.x+.48*rust.y+.1*fleck.x);
       float wet = .69+.23*smoothstep(-3.8,1.,castPart.y)+.22*fleck.z;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.147,.101),green*.54);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.184,.068,.027),drip*.49);
       diffuseColor.rgb*=wet*(1.-.52*pits);
       // The grain runs fore and aft, even across the loose hatch boards.
       if(castPart.y>-.09&&castPart.y<.54){
         vec2 stock = castPart.xz*vec2(.132,3.7)+fleck.xx*.039;
         diffuseColor.rgb*=.756+.439*texture2D(oldIron,stock).g;
       }
       vec2 caustic = castPart.xz*.33+castPart.y*vec2(.097,.05);
       float net = texture2D(oldIron,caustic+vec2(.026,.008)*swimTime).a;
       float ripple = texture2D(oldIron,.76*caustic.yx+vec2(-.018,.027)*swimTime).a;
     `)
     .replace('#include <opaque_fragment>',`
       float cloud=net*ripple;
       outgoingLight+=diffuseColor.rgb*(vec3(.165,.148,.105)+vec3(.091,.36,.298)*downLight*(.52*net+.244*ripple+cloud));
       float hush=1.-smoothstep(.15,2.4,abs(castPart.x-recall));
       outgoingLight+=diffuseColor.rgb*vec3(.674,.238,.046)*hush;
       // Paint the headlamp and the diving club's echo over the surfaces,
       // in step with both the ground and the plants on the rail.
       vec3 d=steelAt-lampAt.xyz;
       float reach=length(d);
       float aim=max(0.,dot(d/max(.01,reach),lampRay));
       float cone=(smoothstep(.54,.998,aim)*.36+pow(aim,12.)*.84);
       float fade=1.-smoothstep(.76,14.,reach);
       outgoingLight+=diffuseColor.rgb*vec3(1.23,.774,.361)*cone*fade*fade*lampAt.w;
       if(sonarAt.w>0.){
          float edge=abs(length(steelAt-sonarAt.xyz)-sonarAt.w);
          outgoingLight+=vec3(.208,.632,.49)*(1.-smoothstep(.02,.432,edge))*(1.-smoothstep(9.,46.,sonarAt.w));
       }
       #include <opaque_fragment>`)
 }
 metal.customProgramCacheKey=()=> 'postscript-oxide-03'
 function update(t,sun,age,sea){
    if(sea?.lampOrigin){
      const o=sea.lampOrigin.value,e=sea.sonar.value
      pulse.value.set(e.x,e.y,e.z,sea.echo.value)
      lamp.value.set(o.x,o.y,o.z,sea.glow.value)
      direction.value.copy(sea.lampDir.value)
    }
    time.value=t%600;light.value=.3+.7*sun;magic.value=age<0?-60:16-age*12
 }
 return {metal,update}
}
export function yard(root){
 const {metal,update}=ironwork()
 function batch(name){
   const a=new Yard(),b=new Panels()
   function finish(){
     if(a.v.length)root.add(aged(a.mesh(name+' · ironwork',metal,false)))
     if(b.P.length)root.add(aged(b.mesh(name+' · stock',metal)))
   }
   return {a,b,finish}
 }
 return {batch,update,metal}
}
