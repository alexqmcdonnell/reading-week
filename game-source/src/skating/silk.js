import * as T from '../vendor/three.module.js'
import {put,sin,cos,max,min,hypot} from '../fieldwork/art.js'
import {smooth,mix} from '../shore.js'

// The borrowed sky unrolls from the actual cut made in the ice.
// Keep the border, every peak and each kink in the student's path.
// No world-sized effects or light sources, just a single pleated sheet.
export function silk(parent){
 const n=226,geo=new T.BufferGeometry()
 const vertices=new T.Float32BufferAttribute(new Float32Array(n*6),3)
 const uv=new T.Float32BufferAttribute(new Float32Array(n*4),2)
 const colours=new T.Float32BufferAttribute(new Float32Array(n*8),4)
 vertices.setUsage(T.DynamicDrawUsage)
 colours.setUsage(T.DynamicDrawUsage)
 const indices=[]
 for(let i=0;i<n;i++){
   const b=i*2
   uv.setXY(b,i/(n-1),0);uv.setXY(b+1,i/(n-1),1)
   if(i)indices.push(b-2,b-1,b,b,b-1,b+1)
 }
 geo.setIndex(indices);geo.setAttribute('position',vertices)
 geo.setAttribute('uv',uv);geo.setAttribute('color',colours)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false})
 const pulse={value:0}
 mat.customProgramCacheKey=()=> 'ice-silk-3'
 mat.onBeforeCompile=s=>{
   s.uniforms.fall=pulse
   s.vertexShader='varying vec2 pole;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     pole=uv;
     #include <begin_vertex>
   `)
   s.fragmentShader='uniform float fall; varying vec2 pole;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float p=6.28*pole.x;
     float v=pole.y;
     float thread=p*67.+.8*sin(27.*p)+.81*sin(p*13.+fall*4.)+.47*v;
     float glint=.44+.56*sin(thread);
     float stripe=.5+.5*sin(p*9.-fall*6.+v);
     float rim=1.-smoothstep(.004,.057,v);
     outgoingLight*=.589+.146*glint+.274*stripe;
     outgoingLight+=vec3(.022,.062,.106)*stripe+.118*vec3(glint);
     outgoingLight+=vec3(.116,.683,.498)*rim;
     diffuseColor.a*=1.-smoothstep(.117,1.,v);
     diffuseColor.a*=.689+.213*glint+.091*stripe;
     #include <opaque_fragment>
   `)
 }
 const cloth=put(parent,geo,mat)
 cloth.renderOrder=3;cloth.frustumCulled=false;cloth.visible=false
 function update(q,t){
   const age=q?.done&&t-q.done
   const fade=age?smooth(.076,.654,age)*smooth(5.73,3.81,age):0
   cloth.visible=fade>.003
   if(!cloth.visible)return
   const ink=q.ink,k=ink.length-1
   pulse.value=age
   for(let i=0;i<n;i++){
     const b=2*i,u=i/(n-1),v=u*k
     const j=min(k-1,Math.floor(v)),s=v-j
     const l=ink[max(0,j-1)],a=ink[j],z=ink[j+1],r=ink[min(k,j+2)]
     const x=mix(a[0],z[0],s),y=mix(a[1],z[1],s)
     const d=hypot(r[0]-l[0],r[1]-l[1])||1
     const nx=(r[1]-l[1])/d,ny=(l[0]-r[0])/d
     const w=age-.52*u
     const lift=smooth(0,1.541,w),admit=smooth(0,.447,w)
     const hue=.5+.5*sin(11.328*u+t*1.94)
     const shimmer=.54+.46*sin(45.447*u+t*3.17)
     const fold=.11*sin(u*37.64+w*3.217)+.079*sin(u*11.14-w*3.411)
     const tip=.924+.257*shimmer+.712*hue
     const level=.07+lift*(1.942+.17*sin(u*15.461+w*2.72))
     vertices.setXYZ(b,x+fold*.096*nx,level,y+fold*.096*ny)
     vertices.setXYZ(b+1,x+(fold+.283)*nx,level+lift*tip+.316*shimmer,y+(fold+.283)*ny)
     const opacity=admit*fade
     colours.setXYZW(b,.009+.314*hue,.884-.762*hue,.792,opacity)
     colours.setXYZW(b+1,.079+.332*hue,.676-.448*hue,.582+.377*hue,opacity*.714)
   }
   vertices.needsUpdate=colours.needsUpdate=true
 }
 return update
}
