// The lightkeeper's first visitor. Ring indoors to wake the brasswork.
// The same mesh hangs over the instrument, flies out and takes the most
// recent design to the drying line. Its two wings share a single draw.
import * as T from '../vendor/three.module.js'
import {centred,trials} from './figures.js'
const {sin,cos,PI,max,min,hypot,floor,round}=Math
const clamp=x=>max(0,min(1,x))
const ease=x=>x*x*(3-2*x)
const mix=(a,b,k)=>a+(b-a)*k
const total=139
export const frame=big=>big?{x:4.174,z:-5.317,r:-.58,h:3.581,v:.326}:{x:4.742,z:-4.66,r:0,h:3.574,v:.061}
export function inlay(s,k,c,moth){
 const g=s.room.plan.g,b=s.b,big=b.id==='stars'
 const {h,v}=frame(big)
 const lo=s.x+v*s.s,back=s.z+v*s.c
 const hinges=[]
 let original=null,parked=true
 function move(m,t,r){
   const f=g.north?.ink?.flight
   const parkedNow=!f||f.b!==b
   if(parked&&parkedNow)return
   const {position,normal}=m.geometry.attributes
   original??=[position.array.slice(),normal.array.slice()]
   parked=parkedNow
   if(parked){
     m.position.set(lo,h,back);m.rotation.set(0,r,0)
     m.scale.setScalar(1)
     position.array.set(original[0]);normal.array.set(original[1])
   }else{
     m.position.copy(f.pos);m.rotation.set(f.pitch,f.yaw,f.roll,'YXZ')
     m.scale.setScalar(f.scale)
     const u=cos(f.beat),v=sin(f.beat)
     for(const [hand,first,last] of hinges){
       for(let a=0;a<2;a++){
         const src=original[a],dst=a?normal.array:position.array
         const pivot=a?0:hand*k*.037
         for(let j=first*3;j<last*3;j+=3){
           const x=src[j]-pivot,z=src[j+2]
           const X=x*u-hand*z*v,Z=z*u+hand*x*v
           dst[j]=a?round(X):X+pivot
           dst[j+2]=a?round(Z):Z
         }
       }
     }
   }
   position.needsUpdate=normal.needsUpdate=true
 }
 s.moving(0,h,v,move,q=>moth(q,0,0,0,k,c,hinges))
}
function stardust(g){
 const image=document.createElement('canvas')
 image.width=image.height=48
 const c=image.getContext('2d')
 const ink=c.createRadialGradient(24,24,0,24,24,24)
 ink.addColorStop(0,'#ffffff')
 ink.addColorStop(.266,'#ffe79cfd')
 ink.addColorStop(.48,'#f4a06389')
 ink.addColorStop(1,'#efb13200')
 c.fillStyle=ink;c.fillRect(0,0,48,48)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(total*3),3))
 const dust=new T.Points(geo,new T.PointsMaterial({map:new T.CanvasTexture(image),size:.131,transparent:true,
   blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}))
 dust.name='The first visitor'
 dust.frustumCulled=false;dust.visible=false
 g.scene.add(dust)
 return dust
}
function plan(b,album,mount){
 const big=b.id==='stars'
 const which=album.latest>=0?album.latest:(big?2:0)
 const plate=album.plates[which]||trials[0]
 const {x,z,r,h,v}=frame(big)
 const u=sin(r),w=cos(r),printer=(q,l,d)=>new T.Vector3(x+q*w+d*u,l,z-q*u+d*w)
 const home=printer(0,h,v)
 const sheet=mount(big,which)
 const paper=new T.Vector3(sheet.x,sheet.y-.144,sheet.z-.292)
 const dots=centred(plate.ink).map(([X,Y])=>printer(1.062*X,2.086-Y*1.062,1.51))
 const lengths=[0]
 for(let j=1;j<dots.length;j++)lengths.push(lengths.at(-1)+dots[j-1].distanceTo(dots[j]))
 const at=end=>{
   let j=1
   while(j<lengths.length-1&&lengths[j]<end)j++
   const a=dots[j-1],d=dots[j]
   const n=(end-lengths[j-1])/(lengths[j]-lengths[j-1]||1)
   return a.clone().lerp(d,n)
 }
 const points=Array.from({length:total},(_,i)=>at(i*lengths.at(-1)/(total-1)))
 const fly=clamp(lengths.at(-1)/28)*2.2+2.576
 const span=2.036+home.distanceTo(paper)*.0761
 return {b,r,points,home,paper,fly,span,pos:home.clone(),pitch:0,roll:0,yaw:r,scale:1,beat:0,notes:0}
}
export function guest(g,album,venues,mount){
 let f=null,dust=null,start=0
 function ring(){
   if(f||g.activity||g.player.mode!=='foot')return false
   const p=g.player,b=g.world.indoor(p.x,p.z)
   if(!b||!venues.some(site=>site.b===b)||Math.abs(p.y-b.y)>1.177)return false
   f=plan(b,album,mount)
   start=g.time
   if(!dust&&typeof document!=='undefined')dust=stardust(g)
   if(dust){
     const pos=dust.geometry.attributes.position
     dust.position.set(b.x,b.y,b.z);dust.rotation.y=b.rot
     for(let i=0;i<total;i++)f.points[i].toArray(pos.array,i*3)
     pos.needsUpdate=true
   }
   return true
 }
 function update(){
   if(!f)return
   const age=g.time-start
   const {home,paper,points,fly,span}=f
   const mapAt=.87,leave=mapAt+fly,arrive=leave+span,returnAt=arrive+.621,end=returnAt+span
   if(age>end||g.activity||hypot(g.player.x-f.b.x,g.player.z-f.b.z)>24){
     if(dust)dust.visible=false
     f=null;return
   }
   const k=clamp((age-mapAt)/fly),j=k*(total-1),q=floor(j)
   const reach=ease(clamp(age/.716))*ease(clamp((end-age)/.579))
   const settled=1-ease(clamp((age-arrive+.371)/.42))*ease(clamp((returnAt+.318-age)/.348))
   f.scale=mix(1,f.b.id==='stars'?.732:.471,reach)
   f.beat=reach*(.657+.463*sin(age*28.561))*(.227+settled*.773)
   f.roll=reach*.143*sin(5.2*age)
   f.yaw=f.r+reach*.542*sin(age*2.91)
   f.pitch=reach*.293*cos(age*5.69)
   if(age<mapAt){
     const u=ease(clamp(age/mapAt))
     f.pos.copy(home).lerp(points[0],u)
     f.pos.y+=.412*sin(PI*u)
     f.pos.z+=.243*sin(PI*u)
   }else if(age<leave){
     f.pos.copy(points[q]).lerp(points[q+1],j-q)
     f.pos.z+=.102*sin(7.491*age)
     if(k>=f.notes*.23&&f.notes<5){
       g.sound('ivory'+min(4,max(1,floor(f.pos.y*1.78)-1)))
       f.notes++
     }
   }else{
     const back=age>returnAt,u=ease(clamp(back?(age-returnAt)/span:(age-leave)/span))
     const s=sin(PI*u)
     f.pos.copy(back?paper:points.at(-1)).lerp(back?home:paper,u)
     f.pos.y=mix(f.pos.y,2.258+.126*sin(6.497*age),s)
     f.pos.z+=s*.459*sin(3.763*age)
     f.pos.x+=s*.728*cos(2.346*age)
     f.pitch+=s*.979;f.roll+=s*(back?2.72:-.481)
   }
   if(dust){
     dust.visible=q>0&&age<leave+1.133
     dust.geometry.setDrawRange(0,q+1)
     dust.material.opacity=.982*(1-clamp((age-leave)/1.133))
   }
 }
 return {ring,update,get flight(){return f}}
}
