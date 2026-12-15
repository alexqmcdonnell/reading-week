// These are the counter mats the stalls actually hand you. The club
// keeps its ball diamond chalked and the hens walk on the paint.
import {rng} from '../../shore.js'
const {PI,cos,sin}=Math,turn=PI*2
const cream='#fff2c6',yellow='#ffcf56',scarlet='#b7392a',ink='#122f34'
const stock={
 bagel:['#16635d',0x234645,0xd29946],tart:['#95404c',0x70362d,0xeeb784],
 egg:['#285374',0x76422d,0xd3985e],pretzel:['#29624c',0x203d42,0xaf492c]
}
export function counter(kit,game){
 const k=game.recipe,[base,side,edge]=stock[k]
 const R=rng('counter mat · '+k)
 kit.make(a=>{
   a.block(0,-.059,0,2,.106,1.50,side,.026,48,16)
   a.block(0,-.031,0,1.997,.032,1.493,edge,.008,48,16)
   a.block(0,-.012,0,1.976,.024,1.47,side,.01,48,16)
 })
 const {ctx:c,item,tex}=kit.face(1024,768)
 item.material.alphaTest=.4
 item.scale.setScalar(.968)
 function path(x,y,w,h,r){
   c.beginPath()
   c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
 }
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const line=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 const fill=col=>{c.fillStyle=col;c.fill()}
 const circle=(x,y,r,col,w)=>{
   c.beginPath();c.arc(x,y,r,0,turn)
   if(w)line(col,w);else fill(col)
 }
 const stroke=(points,width,col)=>{
   c.beginPath()
   for(const [x,y] of points)c.lineTo(x,y)
   line(col,width)
 }
 function type(text,x,y,font,size,width,col){
   c.fillStyle=col
   c.font=size+'px '+font+',serif'
   c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,width)
 }
 function logo(top,bottom,bg,font='Yellowtail',tilt=-.09){
   c.save();c.translate(201,626);c.rotate(tilt)
   path(-135,-72,270,144,32);fill('#19170f60')
   path(-138,-82,270,144,32);fill(bg);line(cream,7)
   type(top,-5,-32,font,65,223,cream)
   type(bottom,-4,29,'Graduate',37,207,yellow)
   c.restore()
 }
 path(0,0,1024,768,55);c.clip()
 c.lineCap=c.lineJoin='round';box(0,0,1024,768,base)
 if(k==='bagel'){
   for(const y of [13,722])for(let j=0;j<64;j++)for(let i=0;i<2;i++){
     box(j*16,y+i*16,16.1,16.1,(i+j)%2?cream:scarlet)
   }
   for(const x of [207,817]){
     for(let j=0;j<5;j++){
       c.beginPath()
       c.moveTo(x-53+j*32,300)
       c.bezierCurveTo(x+6+j*32,222,x-112+j*32,198,x-53+j*32,111)
       line('#fffcde27',11)
     }
   }
   for(let j=0;j<3;j++)circle(512,418,210+j*13,'#fff4bc19',5)
   logo('Was It?','BAGELS',scarlet)
 }
 if(k==='pretzel'){
   for(let x=0;x<1024;x+=128)box(x,0,64,768,'#0c2b3431')
   c.beginPath();c.moveTo(512,667)
   c.arc(512,667,528,-PI*.75,-PI*.25);c.lineTo(512,667);fill('#944026ca')
   c.beginPath();c.moveTo(512,667)
   c.arc(512,667,437,-PI*.75,-PI*.25);c.lineTo(512,667);fill(base)
   const diamond=[[512,667],[292,447],[512,227],[732,447]]
   stroke([...diamond,diamond[0]],8,'#fff8cb8e')
   stroke([[10,165],[512,667],[1014,165]],7,'#fff8cbcc')
   for(const [x,y] of diamond){c.save();c.translate(x,y);c.rotate(PI*.25);box(-19,-19,38,38,cream);c.restore()}
   circle(512,447,71,'#ae603ec0');circle(512,447,65,'#fff8cb7f',3)
   for(const d of [-1,1]){
     c.save();c.translate(512,0);c.scale(d,1)
     stroke([[0,40],[471,40],[471,225]],9,cream)
     for(let i=0;i<4;i++){
       const u=101*i+91
       c.beginPath();c.moveTo(u,44);c.lineTo(u+40,99);c.lineTo(u+83,44)
       fill(i%2?yellow:scarlet)
     }
     c.restore()
   }
   logo('Dugout','1968',ink,'Graduate',.087)
 }
 if(k==='tart'){
   for(let i=0;i<1024;i+=58){
     box(i,0,29,768,'#fdceb018');box(0,i,1024,29,'#ffd4bb20')
     box(i+5,0,4,768,'#3e0c1422');box(0,i+5,1024,4,'#3e0c1422')
   }
   // Scalloped edge of the old ferry's tea service.
   for(const x of [15,1009])for(let i=0;i<768;i+=33)circle(x,i,18,'#fff1d4b3',5)
   for(const y of [13,755])for(let i=0;i<1024;i+=33)circle(i,y,17,'#fff1d4b3',5)
   for(let n=0;n<32;n++){
     const t=turn*n/32
     circle(512+238*cos(t),394+238*sin(t),23,'#fffadd33',4)
   }
   circle(512,394,232,'#fffadd33',6);circle(512,394,208,'#fffadd1e',3)
   logo('Butter','TARTS','#6a2941')
 }
 if(k==='egg'){
   for(let x=0;x<=1024;x+=128){
     for(let i=0;i<34;i++){
       const u=R()*128+x,noise=R()*15
       stroke([[u,0],[u+noise,203],[u,463],[u-noise,768]],1+R()*4,'#c2dfdf0b')
     }
     box(x,0,4,768,'#03182840')
   }
   c.strokeStyle='#ffda85';c.setLineDash([12,9])
   path(24,24,976,720,44);line('#ffdf9dba',5);c.setLineDash([])
   for(let i=0;i<10;i++){
     c.save();c.translate(166+i*77,143+i*35+38*sin(i*.9))
     c.rotate(PI*.62+.48*sin(i*.64))
     for(let d=-1;d<=1;d++)stroke([[0,13],[d*22,-21]],7,'#fff3b62c')
     c.restore()
   }
   logo('The Hen','HOUSE','#985538','Alfa',-.045)
 }
 // Worn enamel, screen print flecks and a mottled edge.
 const glaze=c.createRadialGradient(500,360,87,532,402,601)
 glaze.addColorStop(0,'#fdf2bb0f');glaze.addColorStop(1,'#13080236')
 box(0,0,1024,768,glaze)
 for(let i=0;i<1760;i++)box(1024*R(),768*R(),2+R()*5,1+R()*2,R()>.41?'#fff2c917':'#1e132213')
 for(let i=0;i<4;i++){
   const x=i%2?969:55,y=i<2?57:711
   circle(x,y,12,ink);circle(x-1,y-2,9,'#f5b862')
   stroke([[x-4,y-7],[x+4,y+3]],3,ink)
 }
 tex.needsUpdate=true
}
