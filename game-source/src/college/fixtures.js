// Old fixtures stay through a change of tenant. A brass rate board
// becomes a menu. A cycle shop lends a new job to a broken rim.
import {FLAT,WOOD,BOARD,SEAM,STONE} from './fabric.js'
import {print} from './paint.js'
const {PI,sin,cos,max}=Math
const dark=0x232733,cream=0xffe6c6,gold=0xe9b14e,brass=0xb28145,red=0xab3325,
 silver=0x949fa4,sage=0x768a78,spruce=0x16443b,marine=0x214559,oak=0x865330,
 wood=0x603826,buff=0xca8b4c,blue=0x26778d,clay=0xcd5f35
const pair=[-1,1]
function wheel(f,x,y,z){
 // The valve at the bottom is still attached.
 f.box(x,y,z,.447,.767,.119,wood,BOARD)
 f.round(x,y,z+.191,.392,.331,dark,24)
 f.round(x,y,z+.198,.343,.307,silver,22)
 for(let j=0;j<9;j++){
  const a=j*PI/9,u=.323*sin(a),v=.323*cos(a)
  f.bar(x-u,y-v,x+u,y+v,z+.202,.019,0,silver)
 }
 f.round(x,y,z+.214,.095,0,gold,9)
 f.round(x,y,z+.219,.048,0,red,7)
 f.box(x+.011,y-.277,z+.193,.031,.092,.036,brass)
 for(const i of pair)f.box(x,y+i*.399,z+.106,.121,.097,.253,brass)
}
function menu(f,x,y,z,tint,id){
 const narrow=id==='mugs'||id==='spoon'||id==='summit'
 f.box(x,y,z,.652,.941,.083,wood,BOARD)
 f.box(x,y,z+.041,.572,.873,.023,dark,SEAM)
 for(const i of pair)f.box(x+.219*i,y+.418,z+.078,.079,.151,.055,brass)
 if(narrow){
  f.cut([x-.093,y+.19],[x+.073,y+.19],[x+.094,y+.314],[x-.122,y+.314],z+.065,0,cream)
  f.round(x+.103,y+.268,z+.064,.059,.041,cream,9)
  f.box(x,y+.159,z+.066,.331,.029,.034,cream)
 }else{
  for(let i of [-1,0,1])f.round(x+i*.138,y+.224,z+.071,.059,id==='bagel'?.028:0,buff,8)
 }
 for(let j=-2;j<3;j++){
  const Y=y-.129+j*.085
  f.box(x-.057-.016*(j%3),Y,z+.073,.311+.033*(j%3),.031,.033,j===1?gold:cream,FLAT,'f')
  f.box(x+.178,Y,z+.073,.086,.029,.033,sage,FLAT,'f')
 }
 f.box(x,y-.436,z+.068,.69,.073,.181,tint)
 f.box(x+.114,y-.382,z+.106,.139,.044,.068,cream)
}
function books(f,x,y,z){
 f.box(x,y,z,.827,.83,.069,spruce,BOARD)
 for(const k of pair){
  const X=x+.352*k
  f.box(X,y,z+.074,.089,.912,.183,wood)
  f.box(x,y+.411*k,z+.058,.854,.068,.237,oak)
 }
 for(let j=0;j<2;j++){
  const Y=y-.384+.371*j
  f.box(x,Y,z+.088,.739,.051,.231,buff)
  for(let k=0;k<6;k++){
   const X=x+(k-2.5)*.095,H=.221+.074*cos(j*6+k*4)
   f.box(X,Y+.031+H*.5,z+.094,.081,H,.113,[red,cream,sage,blue][(k+j*3)%4],WOOD)
   f.box(X,Y+.141,z+.157,.054,.032,.025,brass,FLAT,'f')
  }
 }
}
function printshop(f,x,y,z){
 f.box(x,y,z,.801,.837,.119,spruce,BOARD)
 f.box(x,y-.377,z+.153,.839,.173,.326,oak)
 for(let j=-1;j<=1;j++){
  const X=x+.221*j,Y=y-.176+(j===1?.058:.002)
  f.box(X,Y,z+.137,.192,.389,.118,cream)
  f.box(X,Y+.071,z+.209,.152,.071,.053,j===1?red:dark)
 }
 print(f,'papers',x,y+.257,z+.077,.616,.291)
}
function kit(s){
 const {b,fine:f}=s,id=b.id
 const width=s.sides[0].m
 const t=id==='mugs'||id==='bike'||id==='spoon'||id==='prints'||id==='fix'?1:-1
 const x=t*max(width*.5,2.147),y=1.227,z=.491
 if(id==='bike')wheel(f,x,y,z)
 else if(id==='flock'||id==='nook')books(f,x,y,z)
 else if(id==='fix'||id==='prints')printshop(f,x,y,z)
 else if(id==='pub'){
  f.box(x,y,z,.717,.941,.137,wood)
  print(f,'bill-pin',x,y,z+.08,.568,.823,0xffffff,.241)
 }else if(id==='discs'){
  f.box(x,y,z,.711,.785,.118,oak,WOOD)
  f.round(x,y,z+.071,.317,0,dark,19)
  for(let i=1;i<=3;i++)f.round(x,y,z+.085,.141+i*.041,.128+i*.041,marine,16)
  f.round(x,y,z+.096,.109,.015,buff,11)
  f.bar(x+.114,y+.033,x+.244,y+.185,z+.131,.042,.067,gold)
  f.round(x+.239,y+.191,z+.177,.037,0,red,6)
 }else if(id==='kite'){
  f.box(x,y,z,.238,.773,.167,spruce)
  f.cut([x,y-.239],[x+.261,y+.047],[x,y+.371],[x-.261,y+.047],z+.136,.066,cream)
  f.cut([x,y-.239],[x,y+.052],[x-.257,y+.049],null,z+.181,0,red)
  f.bar(x-.281,y+.046,x+.283,y+.046,z+.184,.034,.051,brass)
  f.bar(x,y-.273,x,y+.369,z+.192,.026,.036,oak)
  for(let i=-1;i<=1;i++)f.turn(x+.136*i,y-.437,z+.085,.026,.032,.219,6,i?red:gold)
 }else if(b.kind==='cafe'||b.kind==='bakery')menu(f,x,y,z,b.colour,id)
 else return
 f.box(x,y,.311,.207,.56,.334,oak)
}
function capstan(s,sign,x,h){
 const {fine:f}=s
 const z=.604
 f.box(x,h,.368,.416,.563,.344,wood,BOARD)
 f.round(x,h,z,.266,0,brass,12)
 f.round(x,h,z+.019,.212,0,dark,12)
 f.round(x,h,z+.035,.116,0,sage,12)
 f.round(x,h,z+.044,.069,0,gold,8)
 f.box(x,h,z-.088,.371,.413,.219,sage)
 // The old signal floats still have their numbers in coloured bands.
 for(let j=-1;j<=1;j++){
  const X=x+j*.217,Y=h-.68-.117*cos(2*j+sign)
  const col=j===0?red:j*sign>0?blue:sage
  f.bar(x,h-.164,X,Y+.348,z,.031,.043,brass)
  f.turn(X,Y,z,.092,.114,.196,7,col)
  f.turn(X,Y+.176,z,.113,.116,.091,7,cream)
  f.turn(X,Y+.256,z,.117,.058,.11,7,col)
 }
}
function quarry(s,x){
 const {fine:f}=s,y=1.233,z=.434
 // The teaching block rotates samples at the end of each term.
 for(const i of pair)f.box(x+i*.493,.669,z,.109,1.323,.106,silver)
 f.box(x,y,z,1.274,.894,.191,marine,BOARD)
 f.box(x,y-.362,z+.107,1.364,.122,.423,silver,SEAM)
 for(let i=-1;i<=1;i++){
  const h=.418+.18*sin(i*4.18),u=x+i*.349,col=i===0?0x6c7c86:i===1?0xdb9a74:0xb59686
  f.turn(u,y-.334,z+.17,.139,.131,h,6,col,STONE)
  f.turn(u,y-.347+h,z+.17,.132,.018,h*.346,6,col,STONE)
 }
}
function residence(s){
 const {b,fine:f}=s,x=s.sign*2.483,z=.547,y=1.394
 f.box(x,y,z-.153,.549,1.061,.389,wood,BOARD)
 f.box(x,y,z+.037,.724,1.174,.149,oak,BOARD)
 f.box(x,y,z+.123,.626,1.039,.058,b.colour)
 if(s.form==='hotel'){
  // The weekly arrivals pegboard survived the move to student housing.
  print(f,'vacancy',x,y+.267,z+.168,.548,.293)
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
   const X=x+i*.161,Y=y-.089-.219*j
   f.box(X,Y,z+.19,.039,.034,.081,brass)
   if((i+j+3)%3){
    f.round(X,Y-.061,z+.241,.063,.041,gold,8)
    f.box(X,Y-.139,z+.238,.023,.104,.029,gold)
    f.box(X+.023,Y-.179,z+.239,.058,.029,.031,gold)
   }
  }
 }else{
  for(let j=-1;j<=1;j++){
   const Y=y+.294*j
   f.box(x,Y,z+.177,.559,.184,.062,dark)
   for(let i=-1;i<=1;i++)f.box(x+i*.142,Y+.035,z+.207,.112,.026,.023,brass)
   f.box(x-.044*j,Y-.019,z+.208,.29+.049*j,.081,.081,cream)
  }
 }
 f.box(x,y+.611,z+.008,.817,.089,.417,brass)
}
function organ(s){
 const {fine:f}=s,x=-2.548,z=.541
 f.box(x,1.387,z-.141,.537,.879,.338,oak,BOARD)
 f.box(x,1.483,z+.049,.827,1.087,.146,wood)
 f.box(x,1.47,z+.093,.736,1.016,.109,dark)
 for(let j=-3;j<=3;j++){
  const u=x+j*.096,h=.721-.138*Math.abs(j)
  f.turn(u,1.237,z+.193,.046,.046,h,6,j%2?brass:silver)
  f.box(u,1.293,z+.236,.063,.046,.024,dark)
  f.box(u,1.101,z+.171,.084,.127,.051,cream)
  if(j&&j!==-3)f.box(u-.043,1.133,z+.21,.053,.078,.031,dark)
 }
}
export function fixtures(s){
 const {b}=s
 if(b.kind==='dorm'&&!s.ribbon){residence(s);return}
 if(b.id==='chapel'){organ(s);return}
 if(b.id==='works'){
  printshop(s.fine,2.455,1.495,.433)
  s.fine.box(2.455,1.495,.227,.532,.694,.419,wood,BOARD)
  return
 }
 if(s.harbour){
  if(b.id==='boathouse'||b.id==='ferry')return
  capstan(s,s.sign,-2.241,1.743)
 }else if(s.trade&&!s.ribbon)kit(s)
 else if(b.id==='geology'||b.id==='till')quarry(s,-3.082)
}
