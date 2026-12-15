// Cut paper artwork for the 1939 hand organ, printed on one sheet.
// The moving strips sit behind each other on their own physical rails.
import * as T from '../vendor/three.module.js'
import {rng} from '../shore.js'
import {loon} from '../insignia.js'
import {line as pictogram} from '../glyph.js'
import {subjects} from '../journal.js'
const {sin,cos,PI}=Math,tau=PI*2
const blue='#193144',ink='#102935',sea='#166272',jade='#25605e',tide='#59c4b2',mint='#abdbc1'
const port='#7b2035',red='#ca3b2b',peel='#e76b21',wine='#a72d36',gold='#f5a939',butter='#ffd361',cream='#fff0c3'
export const tiles={
 sky:[0,0,960,560],trees:[0,560,960,188],quay:[0,748,960,188],
 water:[0,936,960,90],waves:[0,1026,960,62],arch:[0,1088,960,214],
 title:[0,1302,960,126],base:[0,1428,960,48],
 moon:[960,0,310,310],tower:[1270,0,266,512],
 loon:[960,310,310,166],wing:[960,476,298,190],geese:[1258,512,278,154],
 ferry:[960,666,418,145],leaf:[1378,666,158,145],
 maple:[960,811,239,270],gear:[1199,811,258,270],star:[1457,811,79,79],
 bike:[960,1081,301,198],lamp:[1261,1081,138,231],smoke:[1399,1081,137,110],
 wheel:[1399,1191,137,137],sail:[960,1279,127,185],cloud:[1087,1328,449,95],
 label:[1087,1423,449,113],ray:[960,1464,127,72],pin:[1457,890,79,79],
 spark:[1457,969,79,79]
}
for(let i=0;i<12;i++)tiles['seal'+i]=[i*59,1477,59,59]
export function letterpress(detail){
 const canvas=document.createElement('canvas')
 const n=detail?1536:1024
 canvas.width=canvas.height=n
 const c=canvas.getContext('2d')
 const R=rng('M. Callaghan • Bellwether theatre')
 c.scale(n/1536,n/1536)
 const move=(x,y,a,paint,sx=1,sy=sx)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);paint();c.restore()}
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 const line=(a,b,x,y,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()}
 const ring=(x,y,r,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
 function paint(f,edge,width=1){
   if(f){c.fillStyle=f;c.fill()}
   if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 }
 function poly(f,pts,edge,width){
   c.beginPath();c.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
   c.closePath();paint(f,edge,width)
 }
 function tex(key,draw){
   const [x,y,w,h]=tiles[key]
   c.save();c.translate(x,y)
   c.beginPath();c.rect(1,1,w-2,h-2);c.clip()
   draw(w,h)
   // A second, imperfect ink pass leaves tiny dry flecks in the printed areas.
   c.globalCompositeOperation='source-atop'
   for(let i=0;i<w*h/61;i++){
     const u=R(),v=R()
     box(u*w,v*h,1+5*R(),R()*2.6,R()<.45?'#23162920':'#fff4c31b')
   }
   c.restore()
 }
 function text(word,x,y,w,h,f,font='Graduate'){
   move(x,y,0,()=>{
     c.fillStyle=f;c.textAlign='center';c.textBaseline='alphabetic'
     c.font='110px '+font+', serif'
     c.scale(w/Math.max(c.measureText(word).width,1),h/79)
     c.fillText(word,0,0)
   })
 }
 function rays(x,y,r,a,col){
   move(x,y,a,()=>poly(col,[[0,-r],[.17*r,-.22*r],[.69*r,0],[.17*r,.22*r],[0,r],[-.17*r,.22*r],[-.69*r,0],[-.17*r,-.22*r]]))
 }
 function leaf(x,y,k,f){
   move(x,y,R()-.5,()=>{
     poly(f,[[0,-34],[6,-17],[15,-22],[12,-3],[22,-14],[23,-8],[34,-11],[30,1],[34,3],[14,16],[16,22],[2,18],[2,31],[-2,31],[-2,18],[-16,22],[-14,16],[-34,3],[-30,1],[-34,-11],[-23,-8],[-22,-14],[-12,-3],[-15,-22],[-6,-17]])
     line(0,19,0,-16,2,'#6a110b42')
   },k)
 }
 function pine(x,y,k,f){
   move(x,y,0,()=>{
     box(-2,-32,4,32,f)
     for(let i=0;i<3;i++){
       const h=i*17-75,r=10+4*i
       poly(f,[[0,h],[r,h+31],[3,h+27],[3,h+31],[-r,h+32]])
     }
   },k)
 }
 function tree(x,y,r,f){
   line(x,y,x,y-r*2,r*.17,port)
   for(let t=0;t<9;t++){
    const a=t*7.37
    dot(x+.66*r*cos(a),y-r*(2.36+.75*sin(a)),r*(.58+.14*R()),t%4===3?red:f)
   }
   for(let i=0;i<8;i++){
    const a=R()*tau
    leaf(x+.78*r*cos(a),y-r*(2.4+sin(a)),r*.011,[butter,peel,wine][i%3])
   }
 }
 function home(x,y,w,h,color,roof,chimney=true){
   box(x-w/2,y-h,w,h,color)
   box(x-w/2,y-h,w,h*.128,'#64233069')
   if(chimney)box(x+w*.236,y-h*1.415,w*.124,h*.5,wine)
   poly(roof,[[x-w*.56,y-h],[x-w*.38,y-h*1.37],[x+w*.32,y-h*1.37],[x+w*.56,y-h]])
   line(x-w*.33,y-h*1.30,x+w*.32,y-h*1.30,1.74,cream)
   box(x-w*.58,y-h,w*1.16,3,cream)
   const win=Math.floor(w/15)
   for(let j=0;j<win;j++){
     const left=x-w*.5+(j+.51)*w/win
     box(left-4,y-h*.759,8,h*.33,ink)
     box(left-3,y-h*.732,6,h*.29,j%2?butter:cream)
     line(left,y-h*.731,left,y-h*.451,1,port)
   }
   box(x-w*.06,y-h*.29,w*.12,h*.29,blue)
 }
 tex('sky',(w,h)=>{
   const f=c.createLinearGradient(0,0,78,h)
   for(const [y,col] of [[0,'#0a192e'],[.37,'#173758'],[.58,'#2b7183'],[.72,'#70b799'],[.85,'#ffe078'],[1,'#e55a46']])f.addColorStop(y,col)
   box(0,0,w,h,f)
   for(let i=0;i<107;i++){
     const x=i*8,y=278-Math.cos(i*.043)*83+sin(i*.083)*37
     const g=c.createLinearGradient(0,y,0,y-134)
     g.addColorStop(0,'#75efbc36');g.addColorStop(1,'#75efbc00')
     poly(g,[[x,y],[x+15,y+1],[x+96,y-119],[x+82,y-119]])
   }
   for(let i=0;i<153;i++){
     const x=R()*w,y=R()*h*.69
     if(i%5===1)rays(x,y,4+R()*8,.03,cream)
     else dot(x,y,R()*1.75+.41,i%2?cream:mint)
   }
   for(let k=0;k<4;k++){
     const hills=[[-1,560]]
     for(let i=-4;i<=52;i++){
       const u=60*k+i
       hills.push([i*20,366+40*k+43*cos(.18*u)+21*sin(.432*u)+R()*19])
     }
     hills.push([1000,565])
     poly([mint,'#659690','#38747e',sea][k],hills)
   }
   for(let i=0;i<99;i++)pine(R()*w,556+R()*24,.43+R()*.64,blue)
 })
 tex('moon',()=>{
   const sun=c.createRadialGradient(155,155,73,155,155,148)
   for(const [q,f] of [[0,'#fff0a9'],[.24,'#ffc64d'],[.25,'#ffd54c96'],[.94,'#ffc04c0d'],[1,'#ffe78500']])sun.addColorStop(q,f)
   dot(155,155,148,sun)
   ring(155,155,119,1.6,'#fff0b6a0');ring(155,155,110,2,'#ffffcfff')
   for(let i=0;i<31;i++){
     const a=tau*i/31
     move(155,155,a,()=>{line(0,122,0,133+6*(i%2),2,butter)})
   }
   dot(155,155,99,'#fff5c4')
   for(let i=0;i<11;i++)box(59+2*i,127+10*i,188-4*i,i*.21,'#efad59')
 })
 tex('trees',w=>{
   for(let i=0;i<110;i++)pine(i*9,188,1+R()*1.44,blue)
   for(let i=0;i<63;i++)tree(i*16,196,16+R()*25,[red,port,peel,butter,red][i%5])
   for(let i=0;i<42;i++)pine(i*24,197,1.64-i%6*.17,i%2?jade:sea)
   box(0,136,w,55,blue)
 })
 tex('quay',w=>{
   for(let i=0;i<23;i++){
    const x=i*44+R()*23
    if(i%3===1)tree(x,155,23+R()*18,i%2?peel:red)
    else home(x,150,39+R()*32,34+R()*41,[wine,jade,red,port,peel][i%5],blue)
   }
   for(let i=0;i<18;i++)pine(i*56,166,.53+R()*.83,jade)
   box(0,147,w,41,ink);box(0,145,w,6,cream)
   for(let i=0;i<100;i++)box(R()*w,157+R()*26,R()*18+7,3,'#ddb66a89')
 })
 function surf(w,h,front){
   const fill=front?'#16465a':'#166577'
   const path=[]
   for(let i=-1;i<50;i++)path.push([i*20,16+9*cos(i*PI*.26)])
   poly(fill,[...path,[w,h],[0,h]])
   for(let i=-1;i<49;i++){
     line(...path[i+1],...path[i+2],3,front?butter:tide)
   }
   for(let q=0;q<186;q++){
     const x=R()*w,y=28+R()*(h-30)
     box(x,y,6+R()*29,1.3+R()*4,Math.abs(x-609)<R()*112?butter:[tide,mint,ink,jade][q%4])
   }
 }
 tex('water',(w,h)=>surf(w,h,false))
 tex('waves',(w,h)=>surf(w,h,true))
 tex('arch',(w,h)=>{
   const shape=(height,fall,f)=>{
    c.beginPath();c.moveTo(0,0);c.lineTo(0,fall)
    c.bezierCurveTo(194,height,766,height,w,fall)
    c.lineTo(w,0);c.closePath();paint(f)
   }
   shape(-6,222,gold);shape(-11,216,port);shape(-15,198,red)
   shape(-26,194,blue);shape(-30,172,gold);shape(-39,158,jade)
   for(let i=0;i<53;i++){
     const t=(i-26)/26,y=55+139*t*t,x=w*.5+17.41*(i-26)
     if(i%3===0)rays(x,y,8,.03,gold)
     else dot(x,y,3,cream)
   }
 })
 tex('title',(w,h)=>{
   box(0,0,w,h,port);box(7,7,w-14,h-14,cream);box(11,12,w-22,h-24,blue)
   for(let i=0;i<16;i++)box(13,14+6*i,w-26,i%6===1?3:1,'#67998938')
   for(let j=0;j<2;j++)move(j?w:0,0,0,()=>{
     for(let k=0;k<4;k++)box(10,39+12*k,139-k*13,6,[red,peel,gold,cream][k])
     leaf(172,65,1.12,red)
   },j?-1:1,1)
   text('Loonlight',480,79,464,52,red,'Yellowtail')
   text('Loonlight',477,76,464,52,cream,'Yellowtail')
   text('T H E    M U S I C    O F    B E L L W E T H E R',480,108,443,14,butter)
 })
 tex('base',(w,h)=>{
   c.scale(1,.437);h=108
   box(0,0,w,h,blue);box(5,6,w-10,h-12,gold);box(8,9,w-16,h-18,jade)
   for(let j=0;j<19;j++){
     const x=j*49+38
     poly(j%2?red:gold,[[x,26],[x+14,54],[x,82],[x-14,54]])
     dot(x,54,8,port);dot(x,54,5,cream)
   }
 })
 tex('tower',(w,h)=>{
   box(0,0,w,h,'#c4623b')
   for(let i=0;i<31;i++)for(let j=0;j<9;j++){
     box(34*j-19*(i%2),16*i,31,14,R()>.5?'#d67b53':'#aa5035')
   }
   for(const i of [14,37,w-37,w-14])box(i-6,0,13,h,'#f9cf85')
   for(const y of [1,14,196,206,345,482,500])box(0,y,w,7,cream)
   dot(133,103,84,blue);dot(133,103,74,butter);dot(133,103,67,cream)
   for(let j=0;j<12;j++)move(133,103,tau*j/12,()=>box(-2,-64,4,j%3?9:14,ink))
   for(let k=0;k<3;k++){
     const x=78+k*55
     for(const y of [251,395]){
       const r=20
       dot(x,y,r+6,cream);box(x-r-6,y,2*r+12,76,cream)
       dot(x,y,r,port);box(x-r,y,2*r,71,port)
       dot(x,y,r-5,butter);box(x-r+5,y,2*r-10,62,butter)
       box(x-2,y-r+4,4,88,ink);box(x-r,y+9,2*r,4,ink)
       box(x-r,y+32,2*r,5,ink)
     }
   }
 })
 tex('loon',()=>{
   c.beginPath();c.moveTo(6,111)
   c.bezierCurveTo(35,91,37,66,108,72)
   c.bezierCurveTo(154,78,176,71,183,39)
   c.bezierCurveTo(191,2,234,-3,252,27)
   c.lineTo(308,20);c.lineTo(257,43)
   c.bezierCurveTo(254,71,231,77,212,106)
   c.bezierCurveTo(182,145,77,141,42,118)
   c.closePath();paint(blue,cream,6)
   c.beginPath();c.moveTo(52,114)
   c.bezierCurveTo(108,114,195,103,233,77)
   c.bezierCurveTo(198,108,204,133,132,134)
   c.bezierCurveTo(79,137,58,121,52,114)
   c.closePath();paint(cream)
   for(let i=0;i<4;i++)for(let j=0;j<9;j++){
     const x=58+j*13+i%2*6,y=81+i*7+6*cos(2+j*.91)
     box(x,y,7,4,i===2?butter:cream)
   }
   for(let j=0;j<8;j++)line(187+5*j,52+1.73*j,184+j*4,70+1.85*j,2.86,cream)
   dot(232,28,9,butter);dot(232,28,5,red);dot(230,26,1.5,cream)
   poly(gold,[[254,29],[296,23],[256,38]])
   for(let i=0;i<3;i++){
     const x=99+i*40
     line(x,128,x,145,2,gold);dot(x,147,5,butter);dot(x,147,3,cream)
   }
 })
 tex('wing',()=>{
   const quill=(j,f)=>{
     const x=18+27*j,y=21+5*j-13*sin(j*.83)
     c.beginPath();c.moveTo(275,169)
     c.bezierCurveTo(175,170,x-11,y+76,x,y)
     c.bezierCurveTo(x+40,y+45,256,92,292,166)
     c.closePath();paint(f,butter,3)
     line(x+19,y+31,216+j*4,145,1.3,cream)
   }
   for(let j=0;j<9;j++)quill(j,[blue,sea,jade][j%3])
   for(let j=0;j<8;j++){
     dot(112+j*21,134+4*j,5,cream)
     dot(129+j*19,123+j*4,4,gold)
   }
 })
 tex('geese',()=>{
   for(const [x,y,r] of [[63,118,.74],[202,109,.77],[123,60,1.1]])move(x,y,-.2,()=>{
     c.beginPath();c.moveTo(-64,-27)
     c.quadraticCurveTo(-13,-36,1,7);c.quadraticCurveTo(30,-37,60,-19)
     c.quadraticCurveTo(28,-20,14,9);c.lineTo(46,8);c.lineTo(51,3)
     c.lineTo(61,6);c.lineTo(65,11);c.lineTo(15,20);c.lineTo(-16,25)
     c.lineTo(-39,13);c.lineTo(-13,10);c.closePath();paint(cream,blue,2)
   },r)
 })
 tex('ferry',()=>{
   poly(blue,[[15,90],[411,90],[380,129],[95,135]],cream,5)
   poly(red,[[89,132],[379,125],[366,137],[99,141]])
   for(let i=0;i<9;i++)dot(119+i*29,111,4,cream)
   box(68,61,306,34,cream);box(97,37,238,29,butter)
   for(let i=0;i<17;i++)box(80+i*17,68,12,18,blue)
   for(let i=0;i<12;i++)box(105+i*19,43,14,14,jade)
   box(53,87,336,6,red);box(86,61,255,4,blue);box(91,32,251,5,port)
   box(275,7,34,25,red);box(271,6,41,8,ink);box(275,16,34,5,cream)
   box(144,12,48,21,cream);box(139,8,58,6,port)
   dot(288,74,11,red);dot(288,74,7,cream)
   dot(108,74,11,red);dot(108,74,7,cream)
 })
 tex('leaf',()=>leaf(79,73,2,peel))
 tex('maple',()=>{
   tree(119,279,69,peel)
   for(let i=0;i<50;i++){
     const a=R()*tau,r=R()*97
     leaf(119+cos(a)*r,112+r*sin(a),.46+.45*R(),[peel,butter,wine,red,gold][i%5])
   }
   box(115,100,8,172,port)
   for(let i=0;i<5;i++)line(119,143+15*i,119+(i%2?51:-54),85+13*i,6-i,port)
 })
 tex('gear',()=>{
   for(let k=0;k<20;k++)move(129,135,tau*k/20,()=>box(-9,95,18,29,k%2?gold:'#bc7228'))
   for(let j=0;j<9;j++)move(129,135,tau*j/9,()=>{box(-8,-98,16,98,gold);box(-5,-92,3,91,cream)})
   for(const [r,width,f] of [[97,22,port],[96,18,gold],[101,4,cream],[87,4,peel]])ring(129,135,r,width,f)
   dot(129,135,30,port);dot(129,135,26,gold);dot(129,135,16,blue);dot(129,135,11,cream)
   for(let j=0;j<13;j++)move(129,135,tau*j/13,()=>dot(0,-94,4,port))
 })
 tex('wheel',()=>{
   ring(68,68,60,11,ink);ring(68,68,54,7,cream)
   for(let i=0;i<8;i++)move(68,68,tau*i/8,()=>box(-1.8,-52,3.6,53,cream))
   dot(68,68,9,gold);dot(68,68,4,red)
 })
 tex('bike',()=>{
   const xy=[[58,142,147,142],[147,142,231,89],[231,89,113,89],[113,89,58,142],[113,89,147,142],[219,59,242,142]]
   for(const [x,y,a,b] of xy)line(x,y,a,b,10,cream)
   for(const [x,y,a,b] of xy)line(x,y,a,b,6,peel)
   line(99,81,134,81,11,blue);line(191,55,225,55,10,ink)
   poly(jade,[[106,76],[131,40],[166,34],[181,53],[144,85]],cream,4)
   poly(red,[[131,39],[88,26],[81,46],[47,29],[74,54],[92,42],[137,48]])
   dot(170,24,19,cream);dot(178,22,3,blue)
   dot(165,18,19,wine);box(151,15,45,8,red);dot(156,5,6,butter)
   line(177,49,200,61,12,peel);dot(202,61,7,cream)
   dot(151,144,19,ink);dot(151,144,13,cream);dot(151,144,5,port)
 })
 tex('lamp',()=>{
   // A pleated paper lantern.
   box(65,4,6,56,gold)
   for(let i=0;i<9;i++){
    const u=i/8-.5,x=69+u*120,w=21-5*Math.abs(u),h=70-u*u*138
    poly(i%2?peel:gold,[[x,110-h],[x+w*.53,110-h+23],[x+w*.41,110+h-23],[x,110+h],[x-w*.52,110+h-23],[x-w*.53,110-h+23]])
   }
   box(39,40,60,12,red);box(39,168,60,12,red)
   dot(69,110,37,cream);leaf(69,110,.918,red)
   for(let i=-1;i<2;i++)line(69+3*i,179,69+10*i,221,6,wine)
 })
 tex('cloud',()=>{
   for(let i=0;i<11;i++){
    const y=29+R()*20
    dot(48+i*34,48,y*.88,mint)
    dot(48+i*34,53,y*.82,cream)
   }
   box(7,54,422,12,cream);box(69,77,376,4,gold)
 })
 tex('smoke',()=>{
   for(let j=0;j<4;j++)dot(j*21+34,54+14*(j%2),28+R()*11,cream)
 })
 tex('sail',(w,h)=>{
   box(58,8,4,159,port)
   poly(red,[[58,16],[55,144],[2,144]]);poly(cream,[[63,32],[72,142],[122,145]])
   poly(blue,[[4,153],[124,153],[109,177],[39,177]],cream,3)
 })
 tex('label',(w,h)=>{
   box(0,0,w,h,gold);box(5,5,w-10,h-10,port);box(9,9,w-18,h-18,cream)
   text('WIND  •  PLAY  •  ENCORE',w*.5,48,379,26,ink)
   text('H O R S E S H O E   P I E R     /     9 P M',w*.5,88,346,20,port)
   for(const u of [21,427])for(const v of [20,92])dot(u,v,5,ink)
 })
 tex('ray',()=>{box(4,5,116,62,cream)})
 tex('star',()=>rays(39,39,37,.12,cream))
 tex('spark',()=>rays(39,39,37,-.135,butter))
 tex('pin',()=>{dot(39,39,36,cream);loon(c,39,39,.563,ink)})
 Object.values(subjects).forEach(([,id],i)=>tex('seal'+i,()=>{
   dot(29.5,29.5,27.5,cream)
   dot(29.5,29.5,24.7,[red,jade,port,peel][i%4])
   dot(29.5,29.5,21.4,butter)
   if(typeof Path2D==='function'&&pictogram[id]){
     c.save();c.translate(10.3,10.3);c.scale(1.6,1.6)
     c.strokeStyle=ink;c.lineWidth=2.51;c.lineCap='round';c.lineJoin='round'
     c.stroke(new Path2D(pictogram[id]));c.restore()
   }else loon(c,29.5,29.5,.413,ink)
 }))
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
