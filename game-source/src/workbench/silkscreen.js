// One bolt of silk screened twill for four shop counters. The cards hang
// above the REAL rail. Clickable hit areas derive from these same widths.
import * as T from '../vendor/three.module.js'
import {tan,linen,forest,cedar,arms,monogram} from '../college/arms.js'
import {fir,buckskin,outfits} from '../actors/outfits.js'
import {patch} from './fabric.js'
import {rng} from '../shore.js'
const {floor}=Math
export const caseX=-1.92
const width=768,height=1024
const stations=['union','sleeves','wool','rec']
const walnut=0x532d25,copper=0x974e2d,brass=0xeeb456
const stain='#562338'
let silk
function print(){
 const source=document.createElement('canvas')
 source.width=width;source.height=height
 const c=source.getContext('2d')
 const seed=rng('Bellwether and friends')
 const block=(ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
 const rule=(ink,w,...pts)=>{
   c.strokeStyle=ink;c.lineWidth=w;c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   c.stroke()
 }
 const type=(face,text,x,y,w,colour)=>{
   c.fillStyle=colour;c.textAlign='center';c.textBaseline='middle';c.font=face
   c.fillText(text,x,y,w)
 }
 const tack=(ink,x,y,w,h)=>{
   c.setLineDash([6,5]);c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(x,y,w,h);c.setLineDash([])
 }
 const border=(bg,trim)=>{
   block(bg,0,0,width,128)
   block(trim,0,6,width,5);block(trim,0,117,width,5)
 }
 function buttons(){
   for(const s of [-1,1]){
     c.save();c.translate(384,0);c.scale(s,1)
     for(let j=-1;j<=1;j++)block(tan,256,61+17*j,86,6)
     c.translate(295,64);c.scale(s,1);monogram(c,0,0,72)
     c.restore()
   }
 }
 border(forest,tan)
 arms(c,90,64,103)
 type('61px Graduate,serif','B E L L W E T H E R',377,56,448,linen)
 type('bold 24px Georgia,serif','U N I V E R S I T Y',377,99,409,tan)
 monogram(c,682,64,89)
 c.save();c.translate(0,128)
 border(stain,'#ce745b')
 tack(tan,11,17,746,94)
 type('86px Yellowtail,cursive','Second Hand',385,58,442,linen)
 // An old spool of gold thread unwinds between the two ends of the sign.
 for(const [x,h] of [[103,1],[670,-1]]){
   c.save();c.translate(x,64);c.rotate(h*.24)
   block('#b45745',-36,-31,72,62)
   block(tan,-45,-32,10,64);block(tan,35,-32,10,64)
   for(let i=-5;i<=5;i++)rule(linen,2,i*6-1,-24,i*6+2,24)
   c.restore()
 }
 c.translate(0,128)
 border('#f2d08a','#a24d23')
 type('bold 66px Georgia,serif','CAMP SUPPLY',384,54,510,cedar)
 type('bold 22px Georgia,serif','S H I E L D    ·    C O L L E C T I O N',384,96,435,'#723422')
 for(const x of [80,688]){
   block(cedar,x-5,39,10,63)
   for(let i=0;i<3;i++){
     const y=23+i*16,w=19+i*7
     rule(cedar,10,x-w,y+30,x,y+5,x+w,y+30)
   }
 }
 c.translate(0,128)
 border(cedar,tan)
 buttons()
 type('bold italic 78px Georgia,serif','L O O N S',384,57,426,linen)
 type('bold 22px Georgia,serif','A T H L E T I C   ·   C L U B',384,96,426,tan)
 c.restore()
 // Clear space for trim avoids colour bleeding when mipmaps are read
 // right through the windows from the other side of High Street.
 const sample=document.createElement('canvas')
 sample.width=sample.height=128
 for(let i=0;i<6;i++){
   const x=i*128
   block(linen,x+3,515,122,122)
   c.drawImage(patch(sample,i),x+7,519,114,114)
   const y=640+floor(i/3)*72,left=i%3*256
   block(tan,left+4,y+4,248,64);block(cedar,left+8,y+8,240,56)
   type('bold 31px Georgia,serif',outfits[i].name,left+128,y+38,218,linen)
 }
 const y=784
 block('#ac683b',0,y,266,240)
 block(cedar,6,y+6,254,228);tack(tan,15,y+15,236,210)
 type('bold 33px Georgia,serif','C R E S T S',133,y+45,185,linen)
 for(const [i,k] of ['photo','paddle','sky','hike','sport','art','music','wild'].entries()){
   arms(c,53+i%4*53,y+104+74*floor(i/4),61,k)
 }
 // The double hem on the toque is the hem on the club jerseys.
 block(forest,276,y,247,240)
 block(tan,276,y+187,247,22)
 block(linen,276,y+217,247,11)
 monogram(c,398,y+98,123)
 monogram(c,645,y+119,214,linen,linen)
 monogram(c,645,y+119,202)
 c.globalCompositeOperation='source-atop'
 for(let x=0;x<width;x+=4)block(x%8?'#f6d4800f':'#150e220c',x,0,2,height)
 for(let i=0;i<2600;i++)block(seed()<.5?'#ecb9681a':'#2c162219',seed()*width,seed()*height,seed()*3+1,seed()*5+1)
 const map=new T.CanvasTexture(source)
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 return new T.MeshLambertMaterial({map,alphaTest:.44,emissiveMap:map,emissive:0x817361})
}
export const primaryRail=(id,o)=>stations.includes(id)&&o.n===6&&(!o.start||id==='wool')
export const peg=(w,n,i)=>(w-.16)*((i+.5)/n-.5)
export function screen(s,o){
 if(!primaryRail(s.b.id,o))return
 const {w,n}=o
 const sign=stations.indexOf(s.b.id)
 const iron=sign===1?0x692038:fir
 const pos=[],uv=[],idx=[]
 function tile(x,y,z,w,h,U,V,W,H){
   const k=pos.length/3
   for(const a of [-1,1])for(const b of [-1,1]){
     pos.push(x+a*w*.5,y+b*h*.5,z)
     uv.push((U+(a<0?2:W-2))/width,1-(V+(b>0?2:H-2))/height)
   }
   idx.push(k,k+2,k+3,k,k+3,k+1)
 }
 for(const d of [-1,1]){
   s.turn(d*(w/2-.063),1.814,0,.024,.022,.427,8,copper)
   s.oval(d*(w/2-.063),2.244,0,.046,.056,.046,brass,7)
   s.turn(d*1.311,1.785,0,.016,.017,.279,6,brass)
   s.pole([d*1.355,2.034,0],[d*1.611,1.787,0],.015,copper)
 }
 s.box(0,2.126,0,2.958,.506,.083,walnut)
 s.box(0,2.126,.041,2.914,.479,.033,buckskin)
 tile(0,2.126,.06,2.89,.464,0,128*sign,width,128)
 // The left end of the rack carries the felt crest book. The opposite
 // end holds a square athletics pennant.
 s.box(caseX,2.136,0,.748,.673,.069,walnut)
 tile(caseX,2.136,.037,.736,.656,0,784,266,240)
 s.pole([1.637,2.282,0],[2.36,2.282,0],.017,copper)
 s.box(1.936,2.051,0,.489,.472,.031,iron)
 tile(1.936,2.05,.018,.487,.471,276,784,247,240)
 for(const x of [1.755,2.117])s.box(x,2.271,0,.068,.088,.046,brass)
 for(let i=0;i<n;i++){
   const j=(i+(o.start||0))%outfits.length,x=peg(w,n,i)
   s.box(x,.157,.342,.456,.122,.019,walnut)
   tile(x,.157,.354,.43,.111,j%3*256,640+72*floor(j/3),256,72)
   if(outfits[j].uniform)tile(x+.107,1.423,.084,.133,.13,524,784,244,240)
   else tile(x+.108,1.426,.088,.115,.115,j*128,512,128,128)
   tile(x,1.349,-.081,-.241,.241,j*128,512,128,128)
 }
 if(!globalThis.document?.createElement||!s.room.root)return
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
 const mesh=new T.Mesh(geo,silk??=print())
 mesh.position.set(s.x,0,s.z)
 mesh.rotation.y=Math.atan2(s.s,s.c)
 mesh.name='Mending circle • '+s.b.id
 s.room.root.add(mesh)
}
