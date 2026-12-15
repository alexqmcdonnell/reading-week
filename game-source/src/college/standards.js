// The loom on High Street keeps the 1891 proportions. Each faculty
// supplies its own block for the inside of the bell.
// One small page serves the cloth, cast armorials and enamel nameplates.
import {lateType} from './typecase.js'
import * as T from '../vendor/three.module.js'
import {bell,arms,monogram,lockup,legacy,forest,linen,tan,cedar} from './arms.js'
const {floor}=Math
const order=Object.keys(legacy)
const indices=new Map(order.map((key,i)=>[key,i]))
export const die=key=>indices.get(key)??0
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
function fabric(c,key){
 const [name]=legacy[key]
 const wash=c.createLinearGradient(0,0,125,0)
 for(const [pos,color] of [[0,cedar],[.17,forest],[.42,'#104737'],[.55,forest],[.75,'#0e3829'],[.95,forest],[1,cedar]])wash.addColorStop(pos,color)
 rect(c,0,0,128,256,wash)
 // A single thread around a hand-turned hem.
 for(const x of [9,117])rect(c,x,0,1.25,256,tan)
 for(const y of [11,243])rect(c,8,y,112,1.25,tan)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=linen
 c.font='13.2px Graduate,serif'
 c.fillText('Bellwether',64,30,94)
 rect(c,35,42,58,1,tan)
 arms(c,64,106,118,key)
 const lines=key==='bell'?['PER LACUM','1 8 9 1']:name.length>11?name.toUpperCase().split(' '):[name.toUpperCase()]
 const primary=lines[0]
 c.fillStyle=linen
 c.font=key==='bell'?'bold 14px Georgia,serif':'15px Graduate,serif'
 c.fillText(primary,64,lines.length>1?182:191,90)
 if(lines.length>1){
   if(key==='bell'){c.font='13.7px Graduate,serif';c.fillStyle=tan}
   c.fillText(lines.slice(1).join(' '),64,201,90)
 }
 // Tiny embroidered points at the weighted ends of the hem.
 for(const x of [52,64,76]){
   const d=x===64?4:2
   c.fillStyle=tan;c.beginPath();c.moveTo(x-d,226);c.lineTo(x,226-d)
   c.lineTo(x+d,226);c.lineTo(x,226+d);c.closePath();c.fill()
 }
 for(let y=15;y<244;y+=3){
   rect(c,11,y,106,.53,'#d2d4a315')
   for(const x of [15,112])rect(c,x,y,.89,1.56,'#dfbd8641')
 }
}
function enamel(c,key){
 const g=c.createLinearGradient(0,0,0,64)
 for(const [pos,color] of [[0,'#235742'],[.42,forest],[1,cedar]])g.addColorStop(pos,color)
 rect(c,0,0,256,64,g)
 lockup(c,126.7,32.6,210,key)
 for(const y of [19,45]){
   for(const x of [13,241]){
     rect(c,x-1,y-2,3,4,'#061e17')
     rect(c,x-1,y-2,3,2,tan)
   }
 }
}
export function standards(g){
 const a=document.createElement('canvas')
 a.width=1024;a.height=768
 const c=a.getContext('2d')
 function transfer(){
   for(let i=0;i<order.length;i++){
     const key=order[i]
     c.save();c.translate((i%8)*128,floor(i/8)*256);fabric(c,key);c.restore()
     c.save();c.translate((i%4)*256,512+64*floor(i/4));enamel(c,key);c.restore()
   }
 }
 transfer()
 const mat=new T.CanvasTexture(a)
 lateType(()=>{transfer();mat.needsUpdate=true})
 mat.name='Bellwether · college colours'
 mat.colorSpace=T.SRGBColorSpace;mat.anisotropy=g.quality?4:2
 return mat
}
// Replace the modern centre of the rose window on both the prebaked
// stone plate and the locally printed plate. Keep the older tracery.
export function rose(c){
 const x=1792,y=1280
 c.fillStyle=forest;c.beginPath();c.arc(x,y,56,0,2*Math.PI);c.fill()
 bell(c,x,y,84)
 // The displaced college colours left two handbills' worth of room
 // beside the Bicycle Co-op plate. The Varsity Club took both slots.
 jersey(c,false)
 jersey(c,true)
}
export function plateUV(key){
 const i=die(key),x=i%4*256,y=512+64*floor(i/4)
 const l=(x+6)/1024,r=(x+250)/1024,b=1-(y+62)/768,t=1-(y+2)/768
 return [l,b,r,b,r,t,l,t]
}
export function shieldUV(key,x,y){
 const i=die(key)
 return [(i%8*128+64+118*x)/1024,1-(floor(i/8)*256+106-118*y)/768]
}

// The rear entrance to the Barn carries the old Ice Club plate. A cut B
// with 'LOONS' in a half circle faces the courts on the opposite walk.
const sealX=1147
const sealY=small=>small?1401:1159
function jersey(c,small){
 c.save()
 c.translate(sealX,sealY(small))
 const disk=(r,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill()}
 rect(c,-107,-114,214,228,cedar)
 disk(103,tan);disk(99,forest)
 if(small){
   disk(91,tan);disk(84,forest)
   monogram(c,0,0,126)
 }else{
   disk(72,tan);disk(69,cedar)
   monogram(c,0,0,101)
   c.textBaseline='middle';c.textAlign='center';c.fillStyle=linen
   const onArc=(word,style,span,r)=>{
     c.font=style
     for(let i=0;i<word.length;i++){
       c.save();c.rotate((i/(word.length-1)-.5)*span)
       c.fillText(word[i],0,r);c.restore()
     }
   }
   onArc('BELLWETHER','18px Graduate,serif',2.348,-84)
   onArc('LOONS','bold 20px Graduate,serif',-1.36,86)
   for(const i of [-1,1]){
     c.fillStyle=tan
     c.beginPath()
     for(let j=0;j<10;j++){
       const a=j*Math.PI/5,r=j%2?4.146:11.847
       c.lineTo(84*i+Math.sin(a)*r,1.26-Math.cos(a)*r)
     }
     c.closePath();c.fill()
     rect(c,79*i-6,27,12,3,tan);rect(c,75*i-5,34,10,2,tan)
   }
 }
 c.restore()
}
export const varsityUV=(u,v,small=false)=>[(sealX+u*103)/2048,1-(sealY(small)-v*103)/2048]
