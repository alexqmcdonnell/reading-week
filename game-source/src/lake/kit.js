// The harbour workshop. All dimensions are metres. Small castings and
// curved stock use the same sections as the bikes, broad boards use four
// independent corners so they can carry a continuous grain.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {clamp,mix,smooth,rng} from '../shore.js'
export {T,clamp,mix,smooth,rng}
export const {abs,atan2,cos,sin,sqrt,max,min,PI,exp,hypot,round,floor}=Math
export const TAU=PI*2
export const yawDelta=a=>atan2(sin(a),cos(a))
export const blend=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt))
export const aim=(a,b,k,dt)=>yawDelta(a+yawDelta(b-a)*(1-exp(-k*dt)))
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const colours={
  spruce:0x21584e,green:0x306661,coal:0x233037,tar:0x352923,
  pine:0xa47556,oak:0x77472c,light:0xd59258,silver:0xa9b3b1,
  rust:0xb3422e,orange:0xf36025,honey:0xffbe37,gold:0xbc8a39,
  ivory:0xffeac2,milk:0xfff8e0,rope:0xdfb987,red:0x992837,
  sea:0x237977,foam:0xb0e9eb,blue:0x1b587b,night:0x15364d
}
const C=colours
export function coords(a,x,y,z){
 const c=cos(a.yaw),s=sin(a.yaw)
 return {x:a.x+x*c-z*s,y:(a.y||0)+y,z:a.z+x*s+z*c}
}
export function nearestDry(w,q,r=.43,range=4,prefer=0){
 const step=.37
 let best=Infinity,out
 for(let d=.27;d<=range;d+=step){
   if(d>best+.24)break
   for(let j=0;j<20;j++){
     const yaw=prefer+(j&1?1:-1)*Math.ceil(j/2)*PI/10
     const x=q.x+d*sin(yaw),z=q.z-d*cos(yaw),y=w.height(x,z)
     if(y<-.16||y>2.25||!w.clear(x,z,r,y))continue
     const cost=d+.17*(1-cos(yaw-prefer))+(y<.02?.22:0)
     if(cost<best){best=cost;out={x,z,y,yaw}}
   }
 }
 return out
}

let paint,shaded
export function paintwork(){
 return paint??=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.067})
}
export function plain(){
 return shaded??=new T.MeshLambertMaterial({vertexColors:true})
}
// Unlike students and bikes, dock fittings do not need skinning. Build
// only the channels they use, with independent arrays per unfinished job.
const swatches=new Map(),normal=V()
function swatch(key){
 if(typeof key==='object')return key
 let tint=swatches.get(key)
 if(!tint){tint=new T.Color(key);swatches.set(key,tint)}
 return tint
}
export class Yard extends Sculpt{
 pt(x,y,z,nx,ny,nz,colour,light=1){
   const m=this.matrix.elements,c=swatch(colour),s=light*65535
   const n=normal.set(nx,ny,nz).transformDirection(this.matrix)
   this.v.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14])
   this.n.push(round(n.x*32767),round(n.y*32767),round(n.z*32767))
   this.col.push(min(65535,c.r*s+.5),min(65535,c.g*s+.5),min(65535,c.b*s+.5))
 }
 finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(this.v,3))
   geo.setAttribute('normal',new T.Int16BufferAttribute(this.n,3,true))
   geo.setAttribute('color',new T.Uint16BufferAttribute(this.col,3,true))
   geo.setIndex(this.index)
   return geo
 }
 box(x,y,z,w,h,d,c,e=.011,n=8){this.block(x,y,z,w,h,d,c,e,n)}
 stud(x,y,z,r,c,n=6){this.oval(x,y,z,r,r,r,c,n,4)}
 post(x,y,z,r,h,c,n=9,rt=r){
   const bevel=min(h*.19,r*.08)
   this.section(x,y,z,c,[[0,0],[0,r*.96],[bevel,r],[h-bevel,rt],[h,rt*.96],[h,0]],n)
 }
 rail(a,b,r,c,n=7,r2=r,end=false){this.rod(a,b,r,c,n,r2,end)}
 collar(x,y,z,r,w,c,n=16){this.at(x,y,z,[0,0,PI/2],()=>this.ring(0,0,0,r,w,c,n,5))}
 coil(x,y,z,r,count=4){
   const pts=[],k=15
   for(let j=0;j<=count*k;j++)pts.push([x+r*sin(TAU*j/k),y+j*.027/k,z+r*cos(TAU*j/k)])
   this.pipe(pts,.015,C.rope,5)
 }
 lifeRing(x,y,z,r=.275,rot=0){
   this.at(x,y,z,[0,rot,0],()=>{
     this.at(0,0,0,[0,PI/2,0],()=>{
       this.ring(0,0,0,r,.049,C.orange,32,7)
       this.ring(0,0,0,r+.086,.011,C.rope,18,5)
       for(let j=0;j<4;j++)this.ring(0,0,0,r,.056,C.ivory,4,7,j*PI/2-.157,.314,1.02)
     })
     for(const s of [-1,1]){
       this.rail([s*r,0,0],[s*(r+.086),0,0],.02,C.ivory)
       this.rail([0,s*r,0],[0,s*(r+.086),0],.02,C.ivory)
     }
   })
 }
 bollard(x,y,z,r=.083){
   this.post(x,y,z,r*1.47,.031,C.tar)
   this.post(x,y+.028,z,r,.173,C.coal)
   this.post(x,y+.184,z,r*1.35,.042,C.gold)
   this.post(x,y+.224,z,r,.021,C.coal)
 }
 mesh(name,mat=paintwork(),shadow=true){
   const geo=this.finish()
   const obj=new T.Mesh(geo,mat)
   obj.receiveShadow=true;obj.castShadow=shadow;obj.name=name
   return obj
 }
}

export class Boards{
 constructor(){this.P=[];this.U=[];this.C=[];this.I=[]}
 quad(a,b,c,d,colour,uv=[0,0,1,1]){
   const i=this.P.length/3,tint=swatch(colour)
   this.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2])
   for(let j=0;j<4;j++)this.C.push(tint.r,tint.g,tint.b)
   this.I.push(i,i+1,i+2,i,i+2,i+3)
   if(uv.length===8)this.U.push(...uv)
   else this.U.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3])
 }
 panel(x,y,z,w,h,rot,colour,uv){
   const dx=cos(rot)*w*.5,dz=-sin(rot)*w*.5,v=h*.5
   this.quad([x-dx,y-v,z-dz],[x+dx,y-v,z+dz],[x+dx,y+v,z+dz],[x-dx,y+v,z-dz],colour,uv)
 }
 mesh(name,mat=plain(),shadow=false){
   const geo=new T.BufferGeometry()
   for(const [key,arr,stride] of [['position',this.P,3],['uv',this.U,2],['color',this.C,3]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,stride))
   geo.setIndex(this.I);geo.computeVertexNormals();geo.computeBoundingSphere()
   const obj=new T.Mesh(geo,mat)
   obj.receiveShadow=true;obj.castShadow=shadow;obj.name=name
   return obj
 }
}
export function paperCanvas(w,h){
 if(typeof document==='undefined'&&!globalThis.OffscreenCanvas)return null
 const canvas=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(w,h)
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}
export function painted(w,h,art){
 const ctx=paperCanvas(w,h)
 if(!ctx)return null
 art?.(ctx,w,h)
 const map=new T.CanvasTexture(ctx.canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

const registry=[
 ['ISLAND FERRY','TUCK LAKE TOUR   •   BERTH 1','#993b31'],
 ['PADDLE CLUB','LOANS   /   RETURNS','#21594d'],
 ['HORSESHOE','CATCH    &    RELEASE','#205b80'],
 ['COLD PLUNGE','MEMBERSHIP    •    FREEZING','#365688'],
 ['TUCK   TWO','BELLWETHER     /     1968','#1e4947'],
 ['OUTPOST  8','CANOE    COMPANY','#265349'],
 ['GULL CLUB','BARBLESS   ONLY','#16426b'],
 ['TYRO','BELLWETHER      •      ONT.','#2b4c60']
]
let letters
export function lettering(){
 if(!letters){
   const map=painted(768,384,(ctx,w,h)=>{
     ctx.scale(.75,.75)
     const rand=rng(1878)
     registry.forEach(([name,extra,colour],i)=>{
       ctx.save()
       ctx.translate(i%2*512,(i>>1)*128)
       ctx.fillStyle=colour;ctx.fillRect(0,0,512,128)
       ctx.strokeStyle='#ffe1a0';ctx.lineWidth=3;ctx.strokeRect(8,8,496,112)
       ctx.fillStyle='#fff1d7';ctx.textAlign='center';ctx.textBaseline='middle'
       ctx.font='900 64px Georgia, serif'
       ctx.fillText(name,256,55,446)
       ctx.fillStyle='#f8bf67';ctx.font='700 22px sans-serif'
       ctx.fillText(extra,256,98,446)
       for(const x of [22,490])for(const y of [20,108]){
         ctx.beginPath();ctx.arc(x,y,4,0,TAU);ctx.fill()
       }
       for(let j=0;j<290;j++){
         ctx.fillStyle=rand()<.5?'rgba(58,41,23,.13)':'rgba(255,238,205,.13)'
         ctx.fillRect(rand()*512,rand()*128,.45+rand()*4,.3+rand()*1.9)
       }
       ctx.restore()
     })
   })
   letters=new T.MeshLambertMaterial({map,vertexColors:true,emissive:0x230f04,emissiveMap:map})
 }
 return letters
}
export function label(boards,i,x,y,z,width,rot=0){
 const u=(i&1)*.5,v=1-(i>>1)*.25
 boards.panel(x,y,z,width,width*.25,rot,0xffffff,[u+.002,v-.246,u+.498,v-.004])
}
