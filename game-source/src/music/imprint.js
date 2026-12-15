// A set of screen prints, drawn for these rooms. Everything including
// record jackets, jersey numerals and the phone plate shares one texture.
import * as T from '../vendor/three.module.js'
import {rng} from '../shore.js'
import {pads} from './layout.js'
const {sin,cos,PI}=Math,TAU=2*PI
const tan='#ffe9b7',spruce='#112f32',red='#bd3e31',rust='#d95732',black='#16232d',gold='#ffb334',aqua='#86d0be'
const slots={
 loon:[0,0,1024,226],duet:[0,226,1024,156],
 onAir:[512,638,256,128],rolling:[768,638,256,128],
 exchange:[0,766,512,128],record:[512,766,512,128],
 keyboard:[0,894,512,130],sleeves:[512,894,512,130]
}
for(let i=0;i<4;i++){
 slots['cover'+i]=[i*256,382,256,256]
 slots['key'+i]=[i*128,638,128,128]
}
export function printUV(name){
 const [x,y,w,h]=slots[name]
 const a=(x+1.6)/1024,b=(x+w-1.6)/1024,c=1-(y+h-1.6)/1024,d=1-(y+1.6)/1024
 return [a,c,b,c,b,d,a,d]
}
export function imprint(){
 const canvas=globalThis.document?.createElement?.('canvas')
 if(!canvas)return null
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 const R=rng('Loon studio lithographs')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const circ=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 const ring=(x,y,r,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
 const ink=(pts,col)=>{c.fillStyle=col;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()}
 function text(label,x,y,w,h,col,face='sans-serif',style='900'){
   c.save()
   c.font=style+' 120px '+face
   const m=c.measureText(label)
   c.translate(x,y)
   c.scale(w/Math.max(1,m.width),h/86)
   c.textBaseline='alphabetic';c.textAlign='center'
   c.fillStyle=col;c.fillText(label,0,0)
   c.restore()
 }
 function tile(name,colour,mark){
   const [x,y,w,h]=slots[name]
   c.save();c.translate(x,y)
   c.beginPath();c.rect(0,0,w,h);c.clip()
   rect(0,0,w,h,colour)
   mark(w,h)
   // Dry ink and uneven overprinting.
   for(let i=0;i<w*h/98;i++)rect(R()*w,R()*h,.7+R()*6,R()<.1?3:1,R()<.54?'#fcf1aa26':'#26163016')
   c.restore()
 }
 function loon(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k)
   circ(0,-7,96,gold)
   for(let i=0;i<6;i++)rect(-102,22+11*i,204,3+i*.44,tan)
   // The bill is a little higher than the eye.
   c.fillStyle=black;c.beginPath();c.moveTo(-93,18)
   c.bezierCurveTo(-60,11,-51,-21,2,2)
   c.bezierCurveTo(19,6,22,-4,19,-21)
   c.bezierCurveTo(13,-59,55,-65,63,-43)
   c.lineTo(108,-42);c.lineTo(66,-30)
   c.bezierCurveTo(54,-19,65,4,76,17)
   c.closePath();c.fill()
   circ(52,-39,4,red)
   rect(26,-17,29,4,tan);rect(27,-11,28,2,tan)
   for(let i=0;i<3;i++)for(let j=0;j<8;j++)if(i===2||j>0&&j<7||i===1){
     rect(-51+j*8+4*(i%2),1+5*i,4,2.8,tan)
   }
   for(let i=0;i<6;i++)rect(-98+i*11,21+i*9,187-i*20,4+i*.3,i%2?spruce:aqua)
   c.restore()
 }
 function wave(x,y,width,col){
   c.beginPath();c.moveTo(x,y)
   for(let j=1;j<=100;j++)c.lineTo(x+j*width/100,y+sin(TAU*j/20)*4.5)
   c.strokeStyle=col;c.lineWidth=3;c.stroke()
 }
 function pine(x,y,h,col){
  rect(x-h*.023,y-h*.64,h*.046,h*.68,col)
  for(let i=0;i<3;i++){
   const s=h*(.121+i*.043),a=y-h+i*h*.215
   ink([[x,a],[x+s,a+h*.43],[x-s,a+h*.43]],col)
  }
 }
 tile('loon',tan,()=>{
   rect(8,8,1008,210,spruce);rect(14,14,996,198,tan)
   for(let i=0;i<5;i++)rect(0,90+17*i,285,12,[gold,'#f4802f',red,'#8f3434',spruce][i])
   circ(143,113,116,tan)
   loon(143,116,.92)
   text('R A D I O   L O O N',584,54,548,21,spruce)
   text('89.1 FM',598,169,523,95,'#f38d36','sans-serif','italic 900')
   text('89.1 FM',591,163,523,95,spruce,'sans-serif','italic 900')
   text('B E L L W E T H E R     /     O N    T H E    A I R    S I N C E   1 9 7 6',629,194,605,15,spruce)
   for(let i=0;i<3;i++){
    c.beginPath();c.arc(877,111,36+i*18,-1,1)
    c.strokeStyle=i===2?red:gold;c.lineWidth=9;c.stroke()
   }
   circ(892,112,8,spruce)
 })
 tile('duet',spruce,(w,h)=>{
   for(const [d,h,col] of [[8,2,gold],[15,3,tan],[138,3,tan],[146,2,gold]])rect(0,d,w,h,col)
   text('B O A R D W A L K',w/2,49,405,21,gold)
   text('CHORUS',515,125,638,60,rust,'serif','italic 900')
   text('CHORUS',512,120,638,60,tan,'serif','italic 900')
   for(let i=0;i<4;i++)for(const x of [19,849])wave(x,59+i*16,153,i===1?gold:aqua)
 })
 const hues=[
 [rust,'#de6630',gold,'#992d32',tan],
 ['#8bcaba','#407e7f',tan,'#264b56','#ffc34b'],
 ['#c55d41','#71364b','#f6a43b',spruce,tan],
 ['#d6ce99','#028887','#a1cfba',red,'#fac24a']
 ]
 for(let i=0;i<4;i++){
  const [a,b,d,e,f]=hues[i]
  tile('cover'+i,a,(w,h)=>{
    for(let q=0;q<9;q++)rect(0,q*25,256,2,b)
    circ(74+36*i,114,i===3?79:61,d)
    if(i===2)loon(156,128,.75)
    else{
     for(let k=0;k<3;k++){
      const ridge=[[0,250],[0,99]]
      for(let j=0;j<27;j++)ridge.push([j*10,144+15*k+24*cos(.34*j+i*1.2+k)-R()*11])
      ridge.push([260,245])
      ink(ridge,[b,e,black][k])
     }
     for(let j=0;j<11;j++)pine(R()*256,185+R()*37,39+R()*58,black)
    }
    rect(0,210,w,46,black)
    for(let j=0;j<3;j++)wave(20,211+j*6,215,[d,b,e][j])
    rect(0,0,w,55,i%2?tan:black)
    text(['Autumn Sunset','Travel Light','After Midnight','Maple Rag'][i],128,38,213,25,i%2?black:f,'serif','italic 900')
    text(i<2?'J A S O N   S H A W':'B E L L W E T H E R   •   L I V E',128,244,175,12,tan)
  })
  tile('key'+i,'#'+pads[i][2].toString(16),(w,h)=>{
    const dark=i===1?black:tan
    ring(64,64,55,4,dark);ring(64,64,48,1,dark)
    text(String(i+1),64,91,i===0?32:43,52,dark)
    for(let j=0;j<=i;j++)circ(64+(j-.5*i)*10,106,2.2,dark)
  })
 }
 for(const [name,word] of [['onAir','ON AIR'],['rolling','REC']])tile(name,red,(w,h)=>{
   rect(9,9,238,110,'#ff4124')
   if(name==='rolling')circ(45,64,18,tan)
   text(word,name==='rolling'?153:128,88,name==='rolling'?142:206,47,tan)
 })
 tile('exchange','#c9ab7a',(w,h)=>{
   rect(7,7,w-14,h-14,black);rect(10,10,w-20,h-20,'#e4c584')
   text('B E L L W E T H E R    •    1 9 5 8',256,38,311,15,black)
   text('TELEPHONE EXCHANGE',256,86,443,32,black,'serif')
   text('P A T C H    I N    /    L I N E    0 1',256,109,252,11,black)
   for(const x of [21,w-21])for(const y of [22,h-22])circ(x,y,4,black)
 })
 tile('record',tan,(w,h)=>{
   for(let j=0;j<4;j++)rect(0,8+j*25,102,19,[gold,rust,red,spruce][j])
   text('SIDE B',299,81,326,52,spruce,'sans-serif','italic 900')
   text('R A D I O    L O O N     /     M A S T E R S',300,108,344,13,red)
 })
 tile('keyboard',spruce,()=>{
   for(let j=0;j<4;j++)rect(7+127*j,7,117,116,'#'+pads[j][2].toString(16))
   for(let j=0;j<4;j++)text(String(j+1),64+127*j,95,43,59,j===1?black:tan)
 })
 tile('sleeves','#e9602a',()=>{
   text('NEEDLE DROP',255,75,443,54,tan,'sans-serif','italic 900')
   text('V I N Y L    /    L I S T E N I N G    D E S K',253,111,391,15,black)
 })
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
