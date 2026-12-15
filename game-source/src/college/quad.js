// Three different generations of student buildings on the Quad.
// The library's deep portico and the theatre's ribbon of light face
// across the same walk. The radio clubhouse rises behind the theatre.
import {STONE,BRICK,SLATE,SEAM,WOOD,BOARD,ASHLAR,PARQUET,WINDOW,STANDARD,ORNAMENT,SIGN,FLAT} from './fabric.js'
import {die} from './standards.js'
import {sash,nameboard,lantern} from './walls.js'
import {hip,needle} from './roof.js'
import {offset} from '../shore.js'
const {PI,sin,cos,abs,hypot,max,min}=Math
const cream=0xf5ead0,pearl=0xfff4db,paper=0xd9c8a9,stone=0xe1d0b8,ash=0xa99b86,
 gold=0xffcc73,brass=0xc39046,shadow=0x63544b,ink=0x193534,enamel=0x2c635d,
 navy=0x14263b,dark=0x1b1b26,red=0xa82a25,slate=0x37545e
const signs=[-1,1]
function oblong(f,x,y,z,w,h,d,c,t=FLAT){f.box(x,y,z,w,h,d,c,t,'frltu')}
function colonnade(g,s,column,x,y){
 const {core:c,fine:f,b}=s,q=y-.551
 for(const [h,height,w,k] of [[.151,.358,1.21,ash],[.388,.125,1.135,cream],[.522,.147,1.04,stone],
       [q+.056,.212,1.14,ash],[q+.198,.174,1.23,cream],[q+.341,.099,1.287,ash],[q+.42,.14,1.31,pearl]]){
  c.box(x,h,column,w,height,w,k)
 }
 c.turn(x,.548,column,.514,.435,q-.528,12,cream,ASHLAR)
 for(const [Y,R,col] of [[.601,.565,paper],[.729,.536,pearl],[q-.24,.479,paper],[q-.118,.492,cream]]){
  f.turn(x,Y,column,R,R+.015,.082,12,col)
 }
 for(let i=0;i<9;i++){
  const a=2*PI*i/9
  const dx=sin(a),dz=cos(a)
  f.turn(x+.501*dx,.91,column+.501*dz,.02,.021,q-1.357,4,paper,FLAT)
 }
 for(const k of signs){
  const X=x+.391*k
  f.round(X,q+.063,column+.574,.213,0,cream,14)
  f.round(X,q+.063,column+.589,.126,.073,shadow,14)
 }
 const [X,Z]=offset(b,x,b.d*.5+column)
 g.world.disc(X,Z,.534,b.y-.18,b.y+y,'column')
}
function library(g,s){
 const {b,core:c,fine:f,cap}=s
 c.face(0,b.d*.5);f.face(0,b.d*.5)
 const base=cap-.994,W=19.7,arch=2.69
 // Short round Ionic portico. A covered passage reaches either flank.
 for(const x of [-8.854,-5.939,-3.014,3.014,5.939,8.854])colonnade(g,s,arch,x,base)
 c.box(0,base+.54,1.859,W,1.12,3.863,stone,ASHLAR)
 c.box(0,base-.02,1.941,W+.423,.243,3.942,ash)
 c.box(0,base+.488,1.95,W+.184,.51,3.872,enamel)
 c.box(0,base+.978,1.937,W+.56,.266,4.188,cream)
 c.box(0,base+1.222,1.927,W+.888,.184,4.4,ash)
 // Carved limestone book set into a copper tympanum.
 const H=base+1.34,R=4.597,Q=10.419
 c.cut([-Q,H],[Q,H],[0,H+R],null,3.629,1.124,stone,ASHLAR)
 c.cut([-8.37,H+.334],[8.37,H+.334],[0,H+R-.488],null,4.222,.084,enamel,SEAM)
 for(let d of signs){
  c.bar(0,H+R,-Q*d,H,4.124,.419,.46,cream)
  c.bar(0,H+R+.324,-(Q+.483)*d,H+.119,4.084,.265,.67,slate)
  f.bar(0,H+R-.323,-9.334*d,H+.136,4.251,.071,.295,brass)
  c.q([0,H+R+.423,4.327],[d*(Q+.528),H+.192,4.327],[d*(Q+.528),H+.192,-5],[0,H+R+.423,-5],slate,SLATE)
  c.q([d*(Q+.528),H+.192,4.327],[0,H+R+.423,4.327],[0,H+R+.423,-5],[d*(Q+.528),H+.192,-5],slate,SLATE)
  f.bar(0,H+1.301,1.747*d,H+1.594,4.365,.088,.21,gold)
  for(const dir of [1,-1]){
   f.bar(2.394*d,H+1.023+dir*.171,4.919*d,H+1.124+dir*.171,4.339,.044,.059,brass)
  }
  for(let k=0;k<6;k++){
   const t=2.491+k*.461
   f.bar(t*d,H+1.08,(t+.252)*d,H+1.471-.065*k,4.323,.136,.082,gold)
  }
 }
 for(let i=-16;i<=16;i++){
  f.box(i*.581,base+.759,3.878,.312,.224,.197,cream)
 }
 // Open book. Two sloping page blocks, stamped brass on the spine.
 f.cut([-1.535,H+1.732],[-.067,H+1.443],[-.059,H+2.491],[-1.536,H+2.823],4.349,.121,pearl)
 f.cut([.078,H+1.488],[1.54,H+1.726],[1.542,H+2.817],[.069,H+2.507],4.359,.112,cream)
 for(const d of signs){
  for(let i=0;i<4;i++)f.bar(.337*d,H+1.685+.17*i,1.322*d,H+1.901+.17*i,4.424,.045,.04,ash)
  needle(c,d*10,H+.071,3.97,.307,1.03,slate)
 }
 c.round(0,H+2.933,4.315,.287,0,gold,12,FLAT,.159)
 c.box(0,5.127,arch,6.15,.713,.227,ink)
 c.box(0,4.705,arch,6.41,.178,.409,paper)
 c.box(0,5.577,arch,6.41,.215,.433,cream)
 nameboard(s,0,5.155,arch+.163,5.469,.536)
 for(const d of signs){
  const X=d*11.615
  c.box(X,7.617,.747,1.81,4.342,.099,blackFlag)
  c.panel(X,7.617,.821,1.774,4.236,0xffffff,STANDARD,.201,die('archives'))
  f.box(X,9.945,.703,2.145,.071,.09,brass)
  for(const q of signs)f.box(X+q*.735,9.945,.479,.072,.071,.707,brass)
  // Pairs of round reading bays with copper roofs.
  const x=d*15.575
  c.box(x,8.066,.56,2.814,5.757,1.16,paper,ASHLAR)
  for(let i=0;i<2;i++){
   for(const j of signs)sash(c,f,x+.579*j,6.785+i*2.61,1.15,.906,1.83,cream,ink,s.R)
  }
  c.box(x,5.121,.633,3.15,.214,1.414,shadow)
  hip(c,x,10.95,.451,3.205,1.898,1.151,.719,0,enamel,SEAM)
  for(const j of signs)f.bar(x+j*.892,4.535,x+j*1.09,5.119,.737,.207,.921,stone,ASHLAR)
 }
 c.face();f.face()
}
const blackFlag=0x192e27
function marquee(s){
 const {b,core:c,fine:f,cap}=s,{w,d}=b
 const red=0x932c29
 // A tall illuminated fin marks the movie-house from the hill.
 c.face(0,d*.5);f.face(0,d*.5)
 for(const [y,h,W,z,filler]of [
   [7.33,6.47,13.642,.473,0x8f4337],[8.781,6.342,10.632,.773,0xa54c3b],[9.6,6.378,6.77,1.152,cream],
   [9.447,7.857,4.608,1.327,ash],[9.13,9.474,3.742,1.547,cream],[9.571,9.694,2.944,1.683,enamel]
 ]){
  c.box(0,y,z*.5,W,h,z,filler,filler===cream?ASHLAR:BRICK)
  c.box(0,y+h*.5,z*.5,W+.262,.223,z+.147,cream)
 }
 for(const k of signs){
  for(let i=0;i<4;i++){
   const x=k*(2.469+.521*i),top=13.71-.571*i
   c.box(x,(top+4.52)*.5,1.159, .318,top-4.52,.439,cream)
   f.panel(x,(top+5.53)*.5,1.395,.084,top-5.88,0xffcc72,FLAT,1)
  }
  for(let i=0;i<2;i++){
   const X=k*(4.891+.681*i)
   c.box(X,7.396,.851,.44,5.272,.485,red)
   c.box(X,9.961,.929,.583,.25,.566,paper)
  }
 }
 // Sunburst over the vertical house blade.
 for(let i=0;i<13;i++){
  const a=(i+.5)*PI/13
  f.bar(cos(a)*.914,10.83+sin(a)*.914,cos(a)*2.414,10.83+sin(a)*2.414,1.823,.137,.161,gold)
 }
 c.round(0,10.813,1.974,1.18,0,bronzeSun,24)
 c.round(0,10.813,1.988,1.016,0,0xffad44,24,FLAT,.946)
 c.round(0,10.813,2.005,.836,0,0xffefbd,22,FLAT,1)
 for(let i=0;i<4;i++){
  const w=3.99-.414*i
  c.box(0,9.392-i*.229,1.763,w,.114,.242,cream,FLAT,'ftlu',.315)
 }
 // Projecting cinema marquee. The top and bottom loops differ in width.
 c.box(0,4.073,1.521,14.649,1.261,3.059,ink)
 for(const [y,r,col]of [[3.337,.189,dark],[3.533,.121,gold],[4.68,.148,brass],[4.818,.143,cream],[4.942,.111,red]]){
   c.box(0,y,1.643,15.167,r,3.336,col,FLAT,'frbltu',col===gold?.475:0)
 }
 nameboard(s,0,4.11,3.272,6.71,.791)
 for(const k of signs){
  c.panel(k*5.429,4.107,3.091,3.056,.834,red,FLAT,.25)
  for(let n=0;n<4;n++){
   f.bar(k*(4.142+n*.326),3.799,k*(4.464+n*.324),4.091,3.175,.113,.059,gold)
   f.bar(k*(4.464+n*.324),4.091,k*(4.142+n*.326),4.392,3.175,.113,.059,gold)
  }
 }
 for(let j=0;j<2;j++)for(let i=-20;i<=20;i++){
  f.round(i*.356,3.346+j*1.366,3.329,.069,0,0xffce75,7,20,1)
 }
 for(let i=-5;i<=5;i++)f.box(i*1.201,3.211,1.763,.187,.078,.207,0xffcc75,FLAT,'uflrb',1)
 // A double-sided sign is readable from either direction along the path.
 for(const p of [6.2,11.15])c.box(7.74,p,1,.144,.182,2.018,dark)
 c.box(7.74,8.672,2,.51,6.91,1.363,cream)
 for(const dir of signs){
  f.face(7.74,d*.5+2,dir*PI/2)
  f.panel(0,8.672,.27,1.176,6.71,red,FLAT,.279)
  const uv=b.letterUV
  const turn=uv?[uv[2],uv[3],uv[4],uv[5],uv[6],uv[7],uv[0],uv[1]]:undefined
  f.panel(0,8.672,.286,.764,6.003,0xffffff,SIGN,1,turn)
  for(const k of signs)f.panel(.501*k,8.67,.297,.065,6.51,gold,FLAT,.89)
 }
 c.face();f.face()
}
const bronzeSun=0xcc7545
function radio(s){
 const {b,core:c,fine:f,cap}=s
 const y=cap+1.73
 c.box(-4,y-.823,0,2.779,4.116,2.337,0xb74536,BRICK)
 for(let i=0;i<3;i++){
  const a=i*PI*2/3
  const A=[c,f]
  for(const part of A)part.face(-4+.636*sin(a),.636*cos(a),a)
  for(let j=0;j<8;j++){
   const y0=y+1.912*j,u=1.379-j*.143,w=u-.147,col=j%4<2?red:cream
   c.bar(-u,y0,-w,y0+1.912,0,.126,.127,col)
   c.bar(u,y0,w,y0+1.912,0,.126,.127,col)
   c.bar(-u,y0,u,y0,0,.121,.121,col)
   c.bar((-1)**j*u,y0,-((-1)**j*w),y0+1.912,0,.074,.077,col)
  }
 }
 c.face();f.face()
 c.turn(-4,y+15.166,0,.77,.067,1.376,6,cream)
 c.turn(-4,y+16.446,0,.078,.041,2.07,6,slate)
 c.turn(-4,y+18.47,0,.135,.117,.283,8,0xff4936,21,0,true,1)
 for(const k of signs){
  const X=k*5.91
  c.round(X,7.295,b.d*.5+.404,.926,0,enamel,20)
  c.round(X,7.295,b.d*.5+.419,.758,0,gold,20)
  for(let i=0;i<6;i++)f.bar(X-.54+.21*i,7.295-.41*sin((i+1)*PI/7),X-.54+.21*i,7.295+.41*sin((i+1)*PI/7),b.d*.5+.438,.089,.04,ink)
 }
}
export function quad(g,s){
 if(s.b.id==='archives')library(g,s)
 if(s.b.id==='stage')marquee(s)
 if(s.b.id==='fm')radio(s)
}
