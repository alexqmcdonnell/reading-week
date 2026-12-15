import {shopline} from './shopline.js'
import {insignia} from './roundels.js'
// The same travelling sign writer supplied the gilding, bullets and
// enamel on High Street. The corner cafés have script names and pinstripes,
// student services use geometric type, and the older galleries use serif caps.
import {constructionYear} from './years.js'
const shadow='#231f27',scarlet='#a93a2c',cream='#fff0d1',gold='#ffbe4e',
 pine='#164138',navy='#193041',paint='#ffd69c',blue='#245275',water='#82d8c8',
 black='#101920',milk='#fffbe8'
const styles={
 sos:['slab','#20285c',milk,gold],
 mugs:['script',scarlet,cream,gold],sleeves:['tailor',pine,cream,gold],union:['square',cream,pine,scarlet],
 prints:['alumni',navy,cream,gold],fm:['square','#7b2029',milk,cream],stage:['deco',black,gold,scarlet],
 bike:['slant',shadow,cream,'#ff673d'],discs:['record',black,cream,gold],bagel:['tilt',cream,'#8a3a30',scarlet],
 fix:['low',blue,milk,water],butter:['script',pine,cream,gold],kite:['tilt',scarlet,milk,gold],pub:['script',black,gold,cream],
 flock:['script',navy,cream,'#ff8e7e'],spoon:['slab','#ffdc90','#482324',scarlet],
 chippy:['hand','#a02723',milk,'#ffc55f'],dive:['tailor',pine,gold,milk],tuck:['wide',pine,cream,paint],
 ferry:['deco',navy,cream,water],boathouse:['hand','#452d27',cream,paint],market:['slab','#752629',cream,gold],
 rescue:['slant',cream,scarlet,navy],lifeguard:['low',navy,gold,cream],maple:['script',scarlet,cream,paint],
 works:['deco',black,gold,scarlet],arena:['slant','#113f2f',cream,'#dfbd86'],press:['square',cream,navy,scarlet],
 laundry:['slant',blue,cream,gold],nook:['hand',pine,cream,gold],wool:['alumni',black,gold,cream],
 covert:['script',pine,cream,gold],owl:['hand',navy,gold,cream],apples:['hand',scarlet,cream,'#fa915f'],
 summit:['slant',navy,cream,water],hut:['low',blue,milk,water],apiary:['low',black,gold,cream],
 bell:['alumni','#092b25',cream,'#dfbd86'],archives:['wide','#113f2f',cream,gold],chapel:['wide',pine,gold,cream],
 till:['square',pine,cream,water],geology:['low',navy,milk,gold],dugout:['alumni','#8a1c2c',milk,gold],
 gallery:['tilt',cream,black,scarlet],common:['alumni',pine,cream,gold],gannet:['square',scarlet,milk,gold],
 harvey:['wide',navy,cream,water],lark:['alumni','#8a1c2c',cream,gold],
 finch:['fillet',pine,cream,gold],eden:['hand','#712d3d',cream,paint],
 glass:['tall','#164b44',milk,'#d6d980'],orchid:['brush','#623955',milk,'#f0b8bc'],
 botany:['botanical',pine,milk,'#e1e489'],astro:['slab','#223865','#fcde8e','#ffa58b'],
 stars:['fillet','#132f3a',gold,'#a7dad2'],aquatic:['tall','#195970',milk,water],
 pond:['botanical','#285541',cream,water],rope:['stencil','#7c2733',cream,gold],
 field:['stencil',blue,cream,'#ed9d64'],lighthouse:['hand',black,cream,gold],
 lightkeeper:['tall','#206459',cream,paint],runes:['fillet','#542333',cream,'#ee8746'],
 mill:['stencil','#78432a',milk,gold],coops:['tilt',cream,scarlet,'#a66034'],
 bush:['brush','#8d3021',cream,gold],corral:['tall','#563128',cream,paint],
 reef:['fillet',navy,cream,water],rec:['stencil','#2a6a48',cream,'#e2d585'],
 granite:['square','#2d4045',milk,gold],ranger:['stencil',pine,cream,paint],
 climber:['tilt','#ffc14e','#123a41','#ad3a21'],shelter:['botanical',pine,cream,'#aed973'],
 ropes:['tall','#683628',cream,gold],pavilion:['brush',pine,milk,gold],
 retreat:['hand','#8a3543',cream,paint],pier:['stencil',navy,milk,water],
 cottage0:['wide','#622330',cream,paint],cottage1:['fillet',pine,cream,gold],
 cottage2:['brush',navy,milk,water],cottage3:['hand','#834523',cream,paint],
 cottage4:['botanical','#154339',cream,'#d4df81'],cottage5:['alumni','#7e272e',cream,gold],
 cottage6:['tall','#155555',milk,'#95ceb0'],cottage7:['botanical','#51293c',cream,'#ed9bae'],
 cottage8:['slab',navy,milk,'#ec9a50'],cottage9:['square','#ecd19b',pine,scarlet],
 cottage10:['tilt','#a42e35',milk,paint],cottage11:['low','#183445',cream,water]
}
const {PI,sin,cos,min}=Math
function square(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
function shape(c,pts,f){
 c.fillStyle=f;c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 c.closePath();c.fill()
}
function bullet(c,id,x,dir,col,fill){
 c.save();c.translate(x,18.5);c.scale(dir,1)
 if(insignia(c,id,col,fill)){c.restore();return}
 if(id==='bike'){
  dot(c,0,0,10.4,col);dot(c,0,0,id==='bike'?7.8:3.8,fill)
  if(id==='bike'){
   square(c,-1,-9,2,18,col);square(c,-9,-1,18,2,col)
   c.rotate(PI/4);square(c,-1,-8,2,16,col);square(c,-8,-1,16,2,col)
  }
 }else if(id==='chippy'||id==='aquatic'){
  shape(c,[[-4,0],[0,-6],[7,-5],[13,0],[6,6],[0,6]],col)
  shape(c,[[-2,0],[-10,-6],[-10,6]],col);dot(c,7,-1.5,1.2,fill)
 }else if(id==='fm'){
  for(let j=-3;j<=3;j++){
   const h=[6.2,3.5,8.4,11.5,5.8,8,4][j+3];square(c,3*j,-h,2,2*h,col)
  }
 }else if(id==='mugs'||id==='owl'){
  dot(c,6,0,4.6,col);dot(c,6,0,2.2,fill)
  shape(c,[[-8,-4],[7,-4],[4,6],[-5,6]],col)
  square(c,-8,8,15,1.7,col);square(c,-3,-11,1.8,5,col);square(c,1,-10,2,4,col)
 }else if(['bell','archives','chapel','stage','tuck'].includes(id)){
  shape(c,[[-8,0],[0,-10],[8,0],[0,10]],col)
  shape(c,[[-5,0],[0,-6],[5,0],[0,6]],fill)
  dot(c,0,0,2.2,col)
 }else{
  for(let j=-1;j<=1;j++)square(c,-7,-.9+j*4,j?10:17,1.8,col)
 }
 c.restore()
}
function classic(c,style,name,face,details,base){
 const cap=!['script','slant','tilt','low','tailor','slab','botanical','brush'].includes(style)
 let line=cap?name.toUpperCase():name
 const type={
  script:'34px Yellowtail, cursive',
  alumni:'26px Graduate, serif',
  deco:'28px Graduate, serif',
  square:'27px Graduate,serif',
  low:'bold 32px Georgia, serif',
  tailor:'italic bold 32px Georgia, serif',
  slant:'italic 29px Alfa,serif',
  slab:'29px Alfa, serif',
  tilt:'28px Alfa, serif',
  record:'29px Alfa, serif',
  hand:'italic bold 31px Georgia, serif',
  brush:'35px Yellowtail,cursive',
  botanical:'italic bold 30px Georgia,serif',
  tall:'28px Graduate,serif',
  fillet:'bold 26px Georgia,serif',
  stencil:'29px Graduate,serif',
  wide:'bold 29px Georgia, serif'
 }
 c.font=type[style]||type.wide
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=face
 if(style==='deco'||style==='script'||style==='wide'){
  square(c,27,1,273,1.3,details);square(c,27,34.6,273,1.3,details)
 }
 if((style==='wide'||style==='record'||style==='deco'||style==='alumni')&&line.length<13)line=Array.from(line).join(' ')
 if(style==='script'){
  square(c,25,17,42,.78,details);square(c,260,17,42,.78,details)
 }
 if(style==='tailor'){
  square(c,28,5,25,1.6,details);square(c,274,5,25,1.6,details)
  square(c,27,30,28,1.6,details);square(c,272,30,28,1.6,details)
 }
 if(style==='slant'){
  for(let i=0;i<4;i++)for(const x of [30,279]){
   const n=x+i*5
   shape(c,[[n,31],[n+7,7],[n+10,7],[n+3,31]],details)
  }
 }
 if(style==='record'){
  for(const x of [37,268])for(let i=0;i<4;i++)square(c,x,10+i*5,20,1.7,details)
 }
 if(style==='alumni'){
  square(c,28,33,271,1.07,details);square(c,28,3,271,1.07,details)
 }
 if(style==='deco'){
  for(const x of [28,289])for(let i=0;i<3;i++)square(c,x+5*i,9,2.3,17,details)
 }
 if(style==='fillet'){
  for(let i of [1,-1]){
   square(c,28,i>0?2.8:33,270,1.26,details)
   square(c,45,i>0?.64:35.38,237,.72,details)
   dot(c,i>0?24:301,18.3,1.28,details)
  }
  if(line.length<13)line=Array.from(line).join(' ')
 }
 if(style==='botanical'){
  for(const k of [-1,1]){
   c.save();c.translate(163+k*139,21);c.scale(-k,1)
   square(c,0,0,17,1.47,details)
   for(let j=0;j<4;j++){
     const x=j*5
     shape(c,[[x,0],[x+3,-4],[x+6,-4],[x+4,-1]],details)
     if(j<3)shape(c,[[x+1,1],[x+2,4],[x+5,6],[x+5,4]],details)
   }
   c.restore()
  }
 }
 if(style==='tall'&&line.length<16)line=Array.from(line).join(' ')
 if(style==='brush'){
  c.save();c.translate(163.5,17.5);c.rotate(-.027)
  shape(c,[[-94,12],[52,11],[88,14],[25,13],[-95,15]],details)
  c.restore()
 }
 if(style==='hand'||style==='script'||style==='tilt'||style==='slab')c.translate(0,-.36)

 if(style==='hand'||style==='tilt'){
  // Painted individually, slightly off the chalk line.
  const count=line.length
  let span=0
  const widths=Array.from(line,letter=>{const w=c.measureText(letter).width+.273;span+=w;return w})
  c.save();c.translate(164,19);c.scale(min(1.331,267/span),1)
  let pos=-span/2
  for(let j=0;j<count;j++){
   c.save();c.translate(pos+widths[j]*.5,.85*sin(j*1.356));c.rotate(.042*cos(j*1.786))
   c.fillText(line[j],0,.367);c.restore();pos+=widths[j]
  }
  c.restore()
 }else{
  const span=style==='botanical'?221:style==='slant'?212:style==='record'?181:style==='deco'?222:style==='script'?193:261
  const baseline=style==='brush'?16.93:style==='script'?17.96:style==='alumni'?18.1:18.73
  c.fillStyle=details;c.globalAlpha=style==='deco'||style==='slab'?.66:.29
  c.fillText(line,164.38,baseline+1.332,span)
  c.globalAlpha=1;c.fillStyle=face
  c.fillText(line,163.5,baseline,span)
 }
 if(style==='stencil'){
   square(c,24,17.4,281,1.09,base)
   for(const k of [24,298]){
     square(c,k,6,4,24,details);square(c,k+5.9,6,1.3,24,details)
   }
 }
}
export function paintedName(c,b,x,y,w,h){
 const year=constructionYear(b)
 const old=year<1955
 const inherited=b.kind==='house'?['wide','#4a3024',cream,gold]:
  year<1890?['hand',navy,cream,paint]:old?['wide',black,cream,gold]:
  year<1996?['square',navy,milk,water]:['low',pine,milk,water]
 const [style,base,face,details]=styles[b.id]||inherited
 const name=b.name||'Bellwether'
 c.save();c.translate(x,y);c.scale(w/327,h/37)
 square(c,-7,-3,341,43,base)
 if(!shopline(c,b.id,name,face,details,base))classic(c,style,name,face,details,base)
 // A scratched wet edge in the enamel, a thicker bead of paint along the foot.
 square(c,0,.47,327,.862,'#fff2cf59');square(c,0,35.92,327,.78,'#2b1c2480')
 for(const [X,i] of [[13,1],[314,-1]])bullet(c,b.id,X,i,details,base)
 if(old){
  for(let j=0;j<52;j++){
   const x=(sin(j*1.47921)+1)*163.31,y=(cos(j*5.836)+1)*18.3
   square(c,x,y,2.5+.79*sin(j*3.17),.76,j%2?'#f8e5bd4a':'#25172843')
  }
 }
 c.restore()
}
