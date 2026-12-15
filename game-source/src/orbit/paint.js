// The Sandwich Orbit Society's thermos paint. Lemon enamel on indigo,
// with the little dents and triangular creases of peeled sandwich foil.
import * as T from '../vendor/three.module.js'
import {Yard} from '../lake/kit.js'
import {clamp,mix,smooth,rng} from '../shore.js'
export {T,clamp,mix,smooth,rng}
export const {abs,sin,cos,atan2,hypot,max,min,PI,exp,floor,sqrt}=Math
export const tau=2*PI
export const signs=[-1,1]
export const angle=a=>atan2(sin(a),cos(a))
export const damp=(u,v,dt,b=5)=>mix(u,v,1-exp(-dt*b))
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const C={
 indigo:0x20285c,navy:0x313f78,ink:0x151439,licorice:0x231924,violet:0x7c71ab,
 toast:0xd98739,bread:0xf8cc7b,centre:0xffe3a7,caramel:0xa65321,bite:0x713423,
 syrup:0x9f4c17,cream:0xfff0cf,white:0xfffff5,lemon:0xffe694,gold:0xffbc43,orange:0xed6426,
 red:0xb42d25,tomato:0xff4229,rose:0xff9378,brick:0x992924,berry:0x831d21,
 leaf:0x709b37,lettuce:0xb9ca59,pickle:0x568533,sea:0x296062,spruce:0x203c39,
 foil:0xdfebf4,tin:0x8ca2bc,blue:0x81abce,ice:0xb6eef4,metal:0x465b7e,copper:0xb6652a,
 moon:0xffeaaf,wax:0xffca57,flame:0xff9946
}
let shared,lit
export function paint(glowing=false){
 if(glowing)return lit??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 if(!shared){
   shared=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   // The work lamps live in the paint, without more lights in the campus
   // shader. Keep the dials, decals and faces legible in a night class.
   shared.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight+=diffuseColor.rgb*vec3(.242,.208,.184)*(.84+.13*normal.y);\n#include <opaque_fragment>')
   }
   shared.customProgramCacheKey=()=> 'sandwich-orbit'
 }
 return shared
}
const v=vec(),w=vec(),u=vec()
export class Table extends Yard{
 // A thin facet. Matte foil reads as a field of little planes.
 facet(a,b,d,c,e){
   const k=this.v.length/3
   v.fromArray(a);w.fromArray(b).sub(v);u.fromArray(d).sub(v)
   v.crossVectors(w,u).normalize()
   for(const p of e?[a,b,d,e]:[a,b,d])this.pt(p[0],p[1],p[2],v.x,v.y,v.z,c)
   this.index.push(k,k+1,k+2)
   if(e)this.index.push(k,k+2,k+3)
 }
 dial(x,y,z,R,c,thick=.02,n=22,r=R){
   this.rod([x,y,z-thick*.5],[x,y,z+thick*.5],R,c,n,r,true)
 }
 illume(x,y,z,r,w,c,n=20,u=0,len=tau){
   this.at(x,y,z,[0,-PI/2,0],()=>this.ring(0,0,0,r,w,c,n,5,u,len))
 }
 tick(x,y,z,r,c,d=0){
   const ray=(i,k)=>[x+sin(d+i*tau/8)*k,y+cos(d+i*tau/8)*k,z]
   for(let i=0;i<8;i++)this.facet(ray(i,i%2?r*.27:r),[x,y,z+.04*r],ray(i+1,i%2?r:r*.27),c)
 }
 model(name,glow=false,shadow=false){
   return this.mesh(name,paint(glow),shadow)
 }
}
export function group(name,parent){
 const o=new T.Group()
 o.name=name
 parent?.add(o)
 return o
}

