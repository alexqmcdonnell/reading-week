// The first four boarding houses were built from the same charter.
// Their residents have taken rather different liberties since.
import {ASHLAR,SEAM,BOARD,WOOD,BRICK,FLAT,WINDOW} from './fabric.js'
import {needle,crossGable,hip,roofDormer} from './roof.js'
import {linked} from './crown.js'
import {pin,ECHO,NEEDLE} from './peal.js'
const {sin,cos,PI,abs}=Math,both=[-1,1]
const fossil=0xdbc9a3,milk=0xffefcf,cream=0xf6dcaa,blush=0xef9461,clay=0xa23a2c,
 sun=0xffbc42,brass=0xb68744,pinot=0x6d2a33,teak=0x8d5237,bark=0x57342b,
 pane=0x7fa7b1,leaf=0x527860,pale=0x79b2a7,frost=0xcee5df,patina=0x429685,
 deep=0x152935,slate=0x284254,navy=0x263957,pitch=0x183831,spruce=0x225055
function arch(s,a,b,h,w,d,rise,col){
 const {core:c}=s,n=14
 const p=i=>[a+.5*w*cos(i*PI/n),h+rise*sin(i*PI/n)]
 for(let j=0;j<n;j++){
   const A=p(j+1),B=p(j)
   c.cut([A[0],h-.113],[B[0],h-.113],B,A,b-d*.5,d,col,BOARD,false)
   c.bar(...A,...B,b-d*.5,.17,d+.336,slate,SEAM)
   c.bar(...A,...B,b+.177,.236,.242,brass)
 }
}
function bulb(f,x,y,z,r,light=0){
 f.turn(x,y-r*.91,z,.331*r,.873*r,r*.743,7,blush,ECHO,0,false,.697+light)
 f.turn(x,y-.179*r,z,.876*r,.828*r,.524*r,7,sun,ECHO,0,false,.673+light)
 f.turn(x,y+.345*r,z,.823*r,.295*r,.706*r,7,cream,ECHO,0,false,.411+light)
 f.turn(x,y+1.001*r,z,.379*r,.431*r,.329*r,7,deep)
}
function eden(s,back){
 const {core:c,fine:f,b,cap:h}=s
 // Eden taught the first electrical trade classes by day. At night
 // everyone could tell just how far through the syllabus they'd got.
 const z=1.284
 arch(s,0,z,h+.661,12.4,5.734,3.401,pinot)
 c.box(0,h+.297,-1.433,12.447,.741,5.483,pinot,BRICK)
 for(let j=-4;j<=4;j++){
   const x=1.266*j,y=h+3.618-.073*x*x,bright=(j+3)%2
   c.panel(x,(y+h)*.5+.381,z+.037,1.073,y-h-.728,back?pane:deep,back?WINDOW:FLAT,.391)
   f.bar(x,y-.027,x,y-.523,z+.123,.051,.057,iron)
   linked(f,7,j+4,()=>bulb(f,x,y-.892,z+.236,abs(j)===4?.266:.413,bright?.064:0))
 }
 for(let i of both){
   const x=i*6.33
   c.box(x,h+.986,.275,.766,2.127,1.66,fossil,ASHLAR)
   c.box(x,h+2.039,.275,1.03,.257,1.882,milk)
   c.turn(x,h+2.159,.32,.861,.147,1.463,4,patina,SEAM,PI/4)
   needle(c,x,h+3.517,.306,.127,.599,brass)
   hip(c,10.936*i,h+1.371,-2.45,5.384,5.231,.749,.861,.249,patina,SEAM)
   c.box(10.936*i,h+.82,-2.446,5.147,1.31,5.012,cream,ASHLAR)
   for(let k=-1;k<=1;k++)c.panel(10.936*i+1.61*k,h+.873,.097,1.437,.859,pane,WINDOW,.344)
 }
 if(back)return
 // A halo of nine bulbs over a scalloped box office canopy.
 c.box(0,4.063,1.171,12.931,.177,2.04,pitch)
 c.box(0,4.142,2.191,13.147,.298,.176,patina)
 hip(c,0,4.238,1.204,13.114,2.133,.476,1.144,.283,patina,SEAM)
 for(let j=-4;j<=4;j++){
   const x=j*1.432
   c.round(x,4.181,2.298,.703,0,pinot,11,FLAT,0,PI,2*PI)
   c.round(x,4.181,2.337,.698,.619,brass,11,FLAT,0,PI,2*PI)
   f.box(x,4.071,2.399,.055,.279,.065,slate)
   linked(f,7,j+4,()=>bulb(f,x,3.872,2.443,.196,.167))
 }
 for(let i of both)c.box(i*5.069,3.901,1.284,.207,.226,2.071,brass)
}
function lodge(s,back){
 const {core:c,fine:f,b,cap:h}=s
 const z=back?.917:2.167,Y=h+5.899
 crossGable(c,f,0,z,15.369,7.721,h+.035,5.807,fossil,bark,pitch,SEAM)
 for(let i of both){
   const X=i*3.749
   c.bar(X,h+.119,.194*i,Y-.243,z+.138,.181,.172,teak,WOOD)
   c.bar(X+i*2.117,h+.298,.949*i,h+3.218,z+.14,.175,.209,cream)
   c.box(i*5.753,h+.891,z+.231,.178,1.661,.153,brass)
   c.box(i*3.216,h+1.428,z+.196,.188,2.853,.144,brass)
   f.round(i*5.686,h+.572,z+.433,.428,0,teak,13)
   f.round(i*5.686,h+.572,z+.452,.253,.22,bark,12)
   f.round(i*5.686,h+.572,z+.466,.127,0,cream,10)
 }
 c.bar(-6.982,h+.336,6.982,h+.336,z+.13,.286,.291,teak,WOOD)
 c.box(0,h+.946,z+.274,7.616,.184,.19,brass)
 const y=h+2.529
 c.round(0,y,z+.331,1.949,0,cream,18)
 c.round(0,y,z+.367,1.747,0,pitch,18)
 // Reef's winter lodge. Twin skates drying on the old pine rack.
 if(back)return
 const skate=(x,y,Z,d,tint)=>{
   pin(f,x,y+.497,()=>{
     f.cut([x-.313,y-.279],[x+.314,y-.279],[x+.381,y+.544],[x-.328,y+.549],Z,.173,tint)
     f.cut([x-.337,y-.438],[x+.842,y-.413],[x+.732,y-.114],[x-.32,y+.024],Z+.026,.203,tint)
     f.round(x+.771,y-.251,Z+.136,.181,0,tint,12)
     for(let j of both)f.bar(x+.231+j*.369,y-.331,x+.216+j*.353,y-.665,Z,.066,.143,pane)
     f.bar(x-.422,y-.71,x+.98,y-.71,Z,.116,.138,frost)
     f.bar(x+.934,y-.731,x+1.163,y-.593,Z,.102,.103,frost)
     for(let j=0;j<3;j++)f.bar(x-.077,y+.337-.149*j,x+.369,y+.325-.149*j,Z+.126,.056,.042,brass)
     f.bar(x-.084,y+.556,x+.131*d,y+.968,Z,.063,.069,cream)
   },NEEDLE)
 }
 skate(-.543,y+.112,z+.544,-1,clay)
 skate(.284,y-.164,z+.819,1,milk)
 for(let k=-5;k<=5;k++){
   const x=k*1.269,X=x+1.269
   const line=u=>h+.135+.0431*u*u
   const H=line(x)
   if(k<5)f.bar(x,H,X,line(X),2.512,.054,.092,slate)
   if(abs(k)>=2)bulb(f,x,H-.277,2.565,.136,.143)
 }
 for(let i of both){
   const X=9.627*i
   for(let k=0;k<3;k++){
     const x=X+i*k*.644
     c.bar(x,4.731,x+.368*i,6.317,1.875,.283,.152,k?i<0?clay:pane:cream,WOOD)
     f.round(x+i*.377,6.289,1.948,.141,0,k?i<0?clay:pane:cream,9)
   }
 }
}
function tuck(s,back){
 const {core:c,fine:f,b,cap:h}=s
 if(back)return
 // Salvaged keel boards; one short board was pieced back together
 // with two differently sized brass plates.
 const z=2.001
 for(let i of both){
   for(let j=0;j<4;j++){
     const x=i*(5.363+j*1.409)
     f.bar(x,5.074,x+i*.777,5.742,z,.157,.119,j===0?brass:sun,WOOD)
     f.bar(x+i*1.297,5.071,x+i*.831,5.479,z,.152,.109,j===2?teak:cream)
   }
   c.bar(3.615*i,4.917,11.217*i,4.917,z,.162,.193,sun,WOOD)
   c.bar(4.576*i,8.61,13.417*i,8.61,z,.146,.196,patina)
   c.box(10.371*i,4.91,z+.114,.337,.228,.079,bronze)
   for(let j of both)f.round(10.371*i+.096*j,4.918,z+.169,.044,0,cream,7)
   c.box(0,7.88+i*.186,1.943,3.374,.118,.174,pitch)
 }
 // A binnacle, its paint slowly enamelled by the spray.
 const Y=8.197
 c.round(0,Y,z+.176,1.097,0,pitch,20)
 c.round(0,Y,z+.213,.961,0,cream,20)
 for(let i=0;i<8;i++){
   const a=i*PI/4,p=(r,t=0)=>[r*cos(a)-t*sin(a),Y+r*sin(a)+t*cos(a)]
   f.cut(p(.131,-.086),p(i%2?.649:.838),p(.126,.083),null,z+.251,0,i%2?brass:navy)
 }
 pin(f,0,Y,()=>{
   f.bar(-.351,Y-.592,.366,Y+.567,z+.295,.118,.061,clay)
   f.round(0,Y,z+.341,.137,0,bronze,9)
 },NEEDLE)
}
export function residence(s,k){
 const back=!!k,id=s.b.id
 if(id==='eden')eden(s,back)
 else if(id==='reef')lodge(s,back)
 else{
   if(id==='tuck')tuck(s,back)
   return false
 }
 return true
}
const iron=0x273744,bronze=0x996335
