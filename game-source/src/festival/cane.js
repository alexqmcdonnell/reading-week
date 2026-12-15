// Lantern construction. One material for rice paper, lacquered wooden
// ribs, the dark binding thread, brass clasps and illuminated windows.
import * as T from '../vendor/three.module.js'
export const wood=0x804124,brass=0xb8723b,gold=0xffb83b,flame=0xff5432,orange=0xe4571e
export const soot=0x16182a,ink=0x06272f,teal=0x16696e,sky=0x4798a0,spruce=0x074750,cream=0xffedc7,lemon=0xffd275,wine=0x882932
export const {PI,sin,cos,hypot,min,max,abs,atan2,sqrt,pow}=Math
export const tau=2*PI
const hue=new T.Color(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
export const vec=(...a)=>new T.Vector3(...a)
export const rounded=(x,y,z)=>[x,y,z]
export function silk(g,glow){
 const material=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:{
   bwGrain:g.sky.U.rwGrain,bwSun:g.sky.U.rwSun,bwLight:g.sky.U.rwBright,bwGlow:glow,bwFog:g.sky.U.rwMist,bwWarm:g.sky.U.rwWarm},
   vertexShader:`
   attribute vec4 pigment;
   varying vec4 silk;
   varying vec3 local,eye,slope;
   void main(){
    vec4 pt=modelMatrix*vec4(position,1.);
    local=position;
    eye=cameraPosition-pt.xyz;
    slope=mat3(modelMatrix)*normal;
    silk=pigment;
    gl_Position=projectionMatrix*viewMatrix*pt;
   }`,
   fragmentShader:`
   varying vec4 silk;
   varying vec3 local,eye,slope;
   uniform vec3 bwSun,bwFog;
   uniform float bwLight,bwWarm,bwGlow;
   uniform sampler2D bwGrain;
   void main(){
    vec3 n=normalize(slope);
    float range=length(eye);
    vec3 v=eye/max(.01,range);
    if(dot(n,v)<.0)n=-n;
    float shine=max(.0,-silk.a);
    float bleed=max(.0,silk.a);
    float edge=1.-max(.0,dot(n,v));
    vec3 solar=mix(vec3(1.,.904,.72),vec3(1.,.47,.21),bwWarm);
    vec2 uv=(local.xy*.97+local.z*vec2(.681,.417));
    vec3 grain=texture2D(bwGrain,uv*.159).rgb;
    float coarse=texture2D(bwGrain,uv*.031).a;
    float fibres=dot(grain,vec3(.092,.096,.118))+.184*coarse+.767;
    vec3 dye=silk.rgb*fibres;
    float d=dot(bwSun,n);
    float ambient=mix(.126,.53,bwLight)*(.92+.24*n.y);
    vec3 colour=dye*(ambient+solar*max(.0,d)*.87*bwLight);
    if(shine>.0){
      float gloss=max(.0,dot(reflect(-v,n),bwSun));
      colour+=shine*(pow(gloss,46.)*1.6*solar*bwLight+.11*edge*edge*vec3(.28,.61,.69));
      colour+=dye*.09;
    }
    if(bleed>.0){
      float translucency=1.-edge*.27;
      float paper=translucency*bleed*bwGlow;
      colour+=paper*(dye*vec3(1.65,1.12,.74)+vec3(.024,.014,.007));
      colour+=dye*bleed*.125;
    }
    float haze=1.-exp(-range*range*.00000284);
    gl_FragColor=vec4(mix(colour,bwFog,haze),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 return material
}
export const at=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]
export class Paper{
 constructor(material){this.m=material;this.pos=[];this.n=[];this.face=[];this.color=[]}
 quad(a,b,c,d,col,e=.39){
   if(Array.isArray(col)) [col,e]=col
   hue.set(col);const first=this.pos.length/3
   const v=A.fromArray(b).sub(B.fromArray(a)).cross(C.fromArray(c).sub(B)).normalize()
   for(const p of d?[a,b,c,d]:[a,b,c]){
     this.pos.push(...p)
     this.n.push(v.x,v.y,v.z)
     this.color.push(hue.r,hue.g,hue.b,e)
   }
   this.face.push(first,first+1,first+2)
   if(d)this.face.push(first,first+2,first+3)
   return this
 }
 rod(a,b,r,col,e=-.4,n=5,end=r){
    const dy=vec(...b).sub(vec(...a)).normalize()
    const dx=dy.clone().cross(abs(dy.y)<.9?vec(0,1,0):vec(1,0,0)).normalize()
    const dz=dy.clone().cross(dx)
    let p,q
    for(let j=0;j<=n;j++){
       const is=dx.clone().multiplyScalar(cos(j*tau/n)).addScaledVector(dz,sin(j*tau/n))
       const t=vec(...a).addScaledVector(is,r).toArray(),u=vec(...b).addScaledVector(is,end).toArray()
       if(j)this.quad(p,q,u,t,col,e)
       p=t;q=u
    }
    return this
 }
 bend(path,r,col,e=-.36,n=5){
   for(let i=1;i<path.length;i++)this.rod(path[i-1],path[i],r,col,e,n)
   return this
 }
 sphere(x,y,z,w,h,d,color,fire=.37,n=10,l=6){
   const point=(a,b)=>[x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)]
   for(let i=0;i<n;i++)for(let j=0;j<l;j++){
     const a=tau*i/n,b=PI*(j/l-.5),u=a+tau/n,v=b+PI/l
     const p=point(a,b),q=point(u,b),r=point(u,v),s=point(a,v)
     if(!j)this.quad(p,r,s,null,color,fire)
     else if(j===l-1)this.quad(p,q,r,null,color,fire)
     else this.quad(p,q,r,s,color,fire)
   }
   return this
 }
 // Loft longitudinally along the centreline. Zero radians is the crown.
 body(rings,panels,colour,thread){
   const ring=(s,a)=>[s[1]+s[3]*sin(a),s[2]+s[4]*cos(a),s[0]]
   for(let j=0;j<rings.length-1;j++){
     const a=rings[j],b=rings[j+1]
     for(let i=0;i<panels;i++){
       const u=i*tau/panels,v=u+tau/panels
       const col=colour(j,i,cos((u+v)*.5),sin((u+v)*.5))
       const pts=[ring(a,u),ring(a,v),ring(b,v),ring(b,u)]
       this.quad(...pts,col)
       thread?.(j,i,pts)
     }
   }
   return ring
 }
 finish(name,owner){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
   geo.setAttribute('normal',new T.Float32BufferAttribute(this.n,3))
   geo.setAttribute('pigment',new T.Float32BufferAttribute(this.color,4))
   geo.setIndex(this.face);geo.computeBoundingSphere()
   const mesh=new T.Mesh(geo,this.m);mesh.name=name
   owner?.add(mesh)
   this.face=this.pos=this.n=this.color=null
   return mesh
 }
}
