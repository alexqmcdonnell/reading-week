// Two-colour ink passes over warm board. A single can carry the
// very chalk mark, sketch, stitch or line of icing made out in town.
import {rng} from '../shore.js'
import {loon} from '../insignia.js'
import {line} from '../glyph.js'
const {PI,sin,cos,min,max,floor,hypot}=Math,TAU=2*PI
const paper='#ffe7bc',silk='#fff2d0',gold='#ffc34d',port='#a5282d',ink='#132e3a'
const palettes=[
 ['#17645e','#93ceac','#ffb632','#d85024','#204658','#092735'],
 ['#254071','#79baca','#ffb233','#cc323d','#31465b','#151f3d'],
 ['#882d49','#ed8d78','#ffce52','#e63e1b','#335672','#2c2540'],
 ['#c54e2d','#d9a46a','#ffea9a','#cc4938','#006460','#062d3a'],
 ['#452f53','#c994a5','#ffbc59','#ec6962','#306073','#1a2138'],
 ['#0d5856','#a8c89e','#ffcb61','#bc3227','#1c4a44','#132929']
]
const emblems=['bell','bike','umbrella','art','note','leaf','paddle','cup']
const own=[
 ['#e04636','#b86828','#196960','#31858d',silk,'#562338'],
 ['#c53628','#cb6638','#1e897e','#293a55',silk,'#773453'],
 ['#da3941','#c37919','#236258',silk,'#425bb4','#5f2547'],
 ['#024941','#94642d','#7d2531','#263656',silk,'#5e2a2b'],
 [silk,'#ae2746','#176d61','#5c2826','#44539e']
]
const tailor=['Chalk • North Slope','Paint • Open Air','Knit • Wind & Wool','Ink • Stag House','Icing • Golden Crust']
export function printSleeve(c,record){
 const a=record||{title:'Sound Press',seed:163,rows:[9,3,42,1]}
 const seed=a.seed>>>0
 const R=rng('Bellwether • '+seed)
 const [sky,mist,sun,red,sea,navy]=palettes[(seed>>>17)%palettes.length]
 c.save()
 c.lineCap='round';c.lineJoin='round'
 const fill=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 const lineTo=(points,f,w=0)=>{
    c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    if(w){c.strokeStyle=f;c.lineWidth=w;c.stroke()}
    else{c.fillStyle=f;c.closePath();c.fill()}
 }
 function text(s,x,y,font,col,w,align='center'){
    c.textAlign=align;c.textBaseline='middle';c.font=font;c.fillStyle=col
    c.fillText(s,x,y,w)
 }
 const grain=(n,f)=>{c.fillStyle=f;for(let i=0;i<n;i++){
    const x=640*R(),y=640*R()
    c.fillRect(x,y,.26+R()**2*2.8,.83+R()*1.28)
 }}
 fill(0,0,640,640,paper)
 fill(18,17,604,606,navy);fill(22,21,596,598,paper)
 fill(26,25,588,4,navy);fill(26,611,588,4,navy)
 loon(c,71,51,.85,navy)
 text('R A D I O   L O O N',218,52,'27px Graduate, serif',navy,217)
 text('CAMPUS RECORD CLUB',465,51,'bold 20px Barlow, sans-serif',navy,194)
 dot(591,51,17,port)
 text('45',591,52,'20px Graduate, serif',paper,28)
 c.save()
 c.beginPath();c.rect(27,74,586,481);c.clip()
 fill(20,67,600,507,sky)
 // An off-register sun and lake run behind the artwork.
 const x=320+floor((R()-.5)*87),y=315
 c.save();c.translate(x,y)
 for(let i=0;i<43;i++){
   const a=i*TAU/43
   c.rotate(TAU/43)
   lineTo([0,116,6,216+R()*111,-7,193+R()*121],i%2?'#fff6e016':'#ffe08329')
 }
 c.restore()
 for(let i=0;i<47;i++){
   const sx=31+R()*580,sy=190+R()*184
   const r=R()>.72?2.6:1.2
   if(hypot(sx-x,sy-y)<144)continue
   dot(sx,sy,r,silk)
   if(r>2){fill(sx-.55,sy-6,1.1,12,silk);fill(sx-5,sy-.55,10,1.1,silk)}
 }
 dot(x+4,y+1,139,red);dot(x-2,y-2,137,sun)
 for(let i=0;i<12;i++){
   const r=137-i*3.2
   c.strokeStyle='#fff6cb48';c.lineWidth=i%2?1:2
   c.beginPath();c.arc(x-2,y-2,r,-PI*.7,PI*.86);c.stroke()
 }
 if(a.art?.points?.length){
   const pts=a.art.points
   const dots=pts.map(n=>[n>>>8&255,n&255,n>>>16&7,n&1048576])
   const x0=min(...dots.map(q=>q[0])),y0=min(...dots.map(q=>q[1]))
   const w=max(...dots.map(q=>q[0]))-x0,h=max(...dots.map(q=>q[1]))-y0
   const scl=min(2.96,207/max(30,w),183/max(30,h))
   const palette=own[a.art.type]||own[0]
   const width=a.art.type===4?9:a.art.type===1?10:6
   for(const shadow of [true,false]){
     const ox=x-(x0+w*.5)*scl+(shadow?1.9:0),oy=y-(y0+h*.5)*scl+(shadow?2.7:0)
     for(let j=0;j<dots.length;j++){
       const [u,v,col,move]=dots[j],[uu,vv]=move?dots[j]:dots[j-1]||dots[j]
       const f=shadow?navy:palette[col]||paper
       lineTo([ox+uu*scl,oy+vv*scl,ox+u*scl,oy+v*scl],f,width+(shadow?2:0))
     }
   }
 }else if((seed&3)===1&&typeof Path2D==='function'){
    c.save();c.translate(x,y);c.scale(7,7);c.translate(-12,-12)
    c.lineWidth=1.59;c.strokeStyle=navy;c.stroke(new Path2D(line[emblems[(seed>>>6)%8]]));c.restore()
 }else{
    c.save();c.translate(x,y);c.rotate(-.072)
    loon(c,7,24,2.33,navy)
    c.restore()
 }
 // Distant shores and lozenge highlights on the lake.
 for(let i=0;i<4;i++){
   const x0=i%2?634:6,u=i%2?-1:1,reach=187+R()*60-i*18
   const ridge=[x0,462,x0,326+i*19]
   for(let j=0;j<34;j++){
     const t=j/33
     ridge.push(x0+u*t*reach,343+i*19+71*t-16*R()+6*sin(j*.52))
   }
   ridge.push(x0+u*reach,468,x0,468)
   lineTo(ridge,i<2?mist:sea)
 }
 fill(24,432,592,123,sea)
 for(let j=0;j<102;j++){
   const sx=R()*597+25,sy=435+119*R()
   fill(sx,sy,2+R()**2*74,1.1+R()*3,absent(sx,sy)?mist:'#194658')
 }
 function absent(sx,sy){return sin(.61*sy+sx)>0}
 for(let j=0;j<32;j++){
   const yy=437+j*3.2,ww=129-j*1.47-R()*31
   fill(x-ww*.5+(R()-.5)*(j+11),yy,ww,1+R()*2.2,j%5?sun:silk)
 }
 function pine(x,y,h,f){
   c.save();c.translate(x,y);c.scale(h/100,h/100)
   fill(-1.7,-89,3.5,91,f)
   for(let i=0;i<6;i++){
     const b=-77+i*12,w=8+i*3+R()*3
     lineTo([0,b-24,w,b+4,w*.43,b+1,w*.83,b+9,0,b+5,-w,b+9,-w*.59,b+4,-w*1.12,b+5],f)
   }
   c.restore()
 }
 for(const side of [-1,1]){
   const edge=side<0?26:614
   lineTo([edge,440,edge-side*83,451,edge-side*192,502,edge,512],navy)
   for(let j=1;j<12;j++)pine(edge-side*j*12,444+3.7*j,(12-j)*(6.1+15*R()),navy)
   for(let j=1;j<8;j++)pine(edge-side*j*11,441+4*j,(9-j)*(5+10*R()),sky)
 }
 // Two students in the same borrowed red canoe.
 c.save();c.translate(311+(R()-.5)*114,496);c.rotate(.016)
 lineTo([-96,1,-77,18,-38,24,54,23,88,8,95,-1,59,8,-47,7],navy)
 lineTo([-99,-3,-77,14,-36,19,54,18,88,4,96,-5,59,4,-47,3],red)
 lineTo([-98,-4,-66,3,50,4,92,-4],paper,2.8)
 for(const i of [-1,1]){
   const u=i*33
   lineTo([u-13,3,u-7,-18,u+1,-23,u+9,-18,u+13,3],i<0?gold:mist)
   dot(u,-28,7.1,navy)
   fill(u-9,-34,19,5.8,paper);dot(u,-35,5,red)
   lineTo([u+4,-13,u+12,-9,u+17,-16],navy,4)
   lineTo([u+21,-20,u-6,30],paper,2.2)
   lineTo([u+1,18,u-9,35],paper,6)
 }
 c.restore()
 c.save();c.translate(317,139);c.rotate(-.049)
 text(a.title,4,7,'108px Yellowtail, cursive',navy,538)
 text(a.title,1,3,'108px Yellowtail, cursive',red,538)
 text(a.title,0,0,'108px Yellowtail, cursive',silk,538)
 c.restore()
 c.restore()
 text('PRESSED AT BELLWETHER',183,575,'21px Graduate, serif',navy,295)
 text(a.art?tailor[a.art.type]:'Student edition  •  Side B',183,596,'bold 18px Barlow, sans-serif',port,296)
 text('RL '+String(seed%10000).padStart(4,'0'),395,585,'24px Graduate, serif',navy,104)
 for(let i=0;i<4;i++)for(let j=0;j<6;j++)fill(468+j*23,564+i*11,20,9,a.rows[i]>>j&1?[navy,red,sky,port][i]:mist)
 grain(1432,'#fffde938');grain(731,'#361b172b')
 c.restore()
}

