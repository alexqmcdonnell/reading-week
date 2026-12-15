import {cabin} from './lodges.js'
import {attic} from './lofts.js'
// The architectural record is worn at hand height and patched in lighter
// stone where water drips, particularly around the enamel number plates.
import {household} from './porches.js'
import {BASKET,VINE} from './peal.js'
import {school} from './arms.js'
import {die} from './standards.js'
import {BOARD,WOOD,SLATE,SEAM,FLAT,ASHLAR,STONE,BRICK,ORNAMENT,WINDOW,STANDARD} from './fabric.js'
import {numbers,plaque,print} from './paint.js'
import {needle,hip,crossGable,roofDormer,vent} from './roof.js'
import {lantern} from './walls.js'
const {sin,cos,PI,floor,round,abs,max,min}=Math
const pair=[-1,1]
const paper=0xffedd0,buff=0xead1a3,linen=0xfffae7,pitch=0x283644,dark=0x203037,
 oak=0xb58458,cedar=0x805c3f,wax=0xe7d09e,brass=0xc2904b,maroon=0x752530,
 rust=0x9e4534,verdigris=0x5a9084,ash=0xe2d9c2,steel=0x748188,
 slate=0x3e4d59,lichen=0xbbbe9b,pine=0x315d44,leaves=0x4c6639,leaf=0x849149,
 orange=0xdf6835,shale=0x4f4b4d,coal=0x1e2832
function beds(s,x,y,z,w){
 const {core:c,fine:f,R}=s
 c.box(x,y,z,w,.238,.348,cedar,WOOD)
 c.box(x,y+.116,z,w+.086,.091,.401,oak,WOOD)
 f.box(x,y+.151,z,w-.092,.031,.31,0x58372b)
 for(const dir of pair)f.bar(x+dir*w*.391,y-.069,x+dir*(w*.417),y-.291,z-.031,.083,.184,pitch)
 for(let i=-4;i<5;i++){
  const dx=x+i*(w-.22)/9,r=.148+R()*.088
  f.turn(dx,y+.133,z,.094,r,.238+R()*.084,5,i%2===1?leaves:leaf,VINE)
  if(!(i%3))f.turn(dx+.013,y+.327,z+.08,.107,.106,.147,7,i?orange:paper,BASKET)
  if(i%3===1)f.turn(dx-.061,y+.22,z+.181,.037,.184,.251,6,pine,VINE)
 }
}
function veranda(s,kind){
 const {core:c,fine:f,b}=s,W=b.w,h=b.ceiling,wide=kind==='hotel',X=W/2-.597
 const wood=wide?b.colour:cedar
 const D=wide?1.719:1.512
 const k=wide?s.upper:1
 const n=wide?max(5,2*floor(W/6)+1):5
 for(let i=0;i<k;i++){
  const H=h+.23+s.storey*i
  c.box(0,H-.196,D*.5,W-.823,.212,D,wide?paper:wood,WOOD)
  c.box(0,H-.276,D,W-.681,.212,.191,wood)
  c.box(0,H-.152,D+.048,W-.737,.081,.233,wide?verdigris:buff)
  c.box(0,H+.757,D,W-1.016,.127,.162,wide?paper:b.colour)
  f.box(0,H+.449,D,W-1.019,.059,.122,wide?paper:b.colour)
  if(wide&&i===k-1){
   c.box(0,H+2.501,D*.5,W-.191,.168,D+.517,wood,BOARD)
   c.box(0,H+2.541,D+.269,W+.097,.198,.173,paper)
   hip(c,0,H+2.658,D*.51,W+.096,D+.87,.618,.642,.621,pitch,SEAM)
  }
  for(let j=0;j<=n;j++){
   const x=-X+(W-1.194)*j/n
   const height=wide?3.328:1.08
   c.box(x,H+height*.5-.271,D,.158,height,.183,wide?paper:b.colour,BOARD,'frl')
   f.box(x,H+.853,D,.234,.159,.245,buff)
   f.box(x,H+.1,D,.213,.517,.256,wood)
   if(i===0&&abs(x)>2.478){
    f.bar(x,H-.336,x,H-.83,D*.39,.141,D*.461,wood,WOOD)
    c.box(x,H-.899,.475,.184,1.023,.29,wood)
   }
   if(j===n)continue
   const y=(W-1.194)/n
   if(wide&&j%3===0){
    for(const u of pair)f.bar(x+.5*y+u*.226,H+.119,x+.5*y+u*.226,H+.662,D+.134,.046,.071,brass)
    f.panel(x+.5*y,H+.271,D+.237,y*.704,.673,b.colour,BOARD,.076)
    f.round(x+.5*y,H+.267,D+.253,.276,0,paper,12,ORNAMENT,.287)
   }else{
    for(let k=1;k<8;k++)f.box(x+y*k/8,H+.303,D,.071,.887,.103,wide?paper:wood)
   }
   if(i===0&&j%3===1)beds(s,x+.5*y,H+.412,D+.192,y*.728)
  }
  for(let dir of pair)c.box(dir*X,H+.756,.863,.154,.122,D,wood)
 }
 if(wide&&b.id==='reef'){
  for(let side of pair){
   const x=side*7.241
   for(let j=0;j<2;j++){
    const X=x+j*side*2.142
    c.bar(X-side*.967,4.798,X+side*.971,5.755,1.84,.134,.122,cedar,WOOD)
   }
  }
 }else if(wide){
  plaque(c,'vacancy',0,s.cap+.664,.913,3.554,1.693)
  for(let k of pair){
   const x=k*W*.378
   c.turn(x,s.cap+1.394,-1.272,.565,.491,2.538,8,buff)
   c.turn(x,s.cap+3.826,-1.272,1.016,.083,1.496,8,verdigris,SEAM)
   needle(c,x,s.cap+5.302,-1.272,.107,1.54,brass)
  }
 }else{
  const X=.289*W
  const y=h+1.843
  c.box(X,y,.448,2.178,2.286,.528,b.colour,BOARD)
  c.panel(X,y,.728,1.893,2.033,0xc1d8cf,WINDOW,.377)
  f.box(X,y,.776,.081,2.156,.12,buff)
  f.box(X,y+.223,.772,1.972,.113,.129,buff)
  f.box(X,y+1.149,.617,2.383,.122,.439,buff)
 }
}
function turret(s,x,z,h,r,glaze){
 const {core:c,fine:f,b}=s
 const col=glaze?verdigris:slate
 const n=8
 c.turn(x,h,z,r,r,.437,n,paper,ASHLAR,PI/8)
 c.turn(x,h+.451,z,.963*r,.963*r,1.391,n,b.colour,BOARD,PI/8)
 c.turn(x,h+1.817,z,1.068*r,1.068*r,.171,n,paper,FLAT,PI/8)
 for(let i=0;i<n;i++){
  const a=i*PI/4
  c.face(x,z,a);f.face(x,z,a)
  c.box(-r*.373,h+1.13,r*.927,.117,1.538,.102,paper)
  c.panel(0,h+1.184,r*.926,r*.508,.991,0x9eb8c7,WINDOW,.491)
  f.box(0,h+1.301,r*.966,r*.509,.093,.072,buff)
 }
 c.face();f.face()
 c.turn(x,h+1.999,z,r*1.104,.728*r,.688,n,col,SEAM)
 c.turn(x,h+2.668,z,r*.754,.073,r*2.309,n,glaze?0x47796b:slate,SEAM)
 needle(c,x,h+2.537+r*2.309,z,.111,1.229,brass)
}
// Old Canadian houses with unequal wings made for boarding students,
// small covered porches and a neighbour's firewood kept above the rain.
export function houses(s){
 const {core:c,fine:f,b,cap,roof,trim,wall,roofTile,rise}=s
 const W=b.w,D=b.d*.5
 const index=b.id.startsWith('cottage')?Number(b.id.slice(7)):-1
 const founding=index===0||index===1
 const modern=s.year>=1957
 const lean=s.year>=1996
 const hall=founding?4.872:modern?3.642:3.891,sign=founding?(index?1:-1):s.sign
 const z=D+.561
 const unique=attic(s)||cabin(s)
 if(unique){
  // A later use turned the loft into a studio or lookout.
 }else if(founding||!modern&&index%3!==2){
  const w1=W*(founding?.457:.561),x=(W-w1)*sign*.427
  const H=cap+.051
  crossGable(c,f,x,z,w1,b.d*.44,H,rise+.113,trim,wall,roof,roofTile)
  const y=cap+rise*.376
  c.round(x,y,z+.257,.721,0,paper,14)
  c.round(x,y,z+.266,.622,0,dark,14)
  f.round(x,y,z+.277,.582,0,0xc8dee3,14,WINDOW,.517)
  f.bar(x-.581,y,x+.581,y,z+.309,.066,.059,trim)
  f.bar(x,y-.582,x,y+.582,z+.319,.07,.068,trim)
  if(founding){
   const tx=-W*.326*sign
   turret(s,tx,D-1.079,cap+.184,index?1.641:1.347,index===0)
   f.box(x,y-.736,z+.118,1.713,.156,.491,paper)
   numbers(f,s.year,x,y-.982,z+.237,.361)
   for(let i of pair)f.bar(x+i*(w1*.343),H+.168,x+i*.897,H+1.771,z+.092,.161,.099,paper)
   vent(s,-sign*W*.271,cap+rise+1.833,-D*.334,0x985230)
  }
 }else if(modern){
  const X=.271*W*sign
  c.box(X,cap+.415,D-1.26,W*.566,1.471,3.789,wall,BOARD)
  c.box(X,cap+1.228,D-1.07,W*.607,.271,4.242,trim)
  const N=round(W*.315)
  for(let i=0;i<N;i++){
   const x=X+W*.529*((i+.5)/N-.5)
   c.panel(x,cap+.653,D+.651,W*.511/N,.721,0x818e98,WINDOW,i%2?.497:0)
   c.box(x-W*.261/N,cap+.665,D+.683,.079,.841,.138,paper)
  }
 }else{
  for(let dir of pair)roofDormer(s,W*.241*dir,D-.047,3.193,cap+.369,1.191,4.501)
 }
 c.face(0,D);f.face(0,D)
 if(!household(s,index)&&!unique){
  const end=founding?1.922:lean?1.968:1.373
  const so=h=>lean?0x444f4e:founding?b.colour:h
  c.box(0,2.871,end*.5,hall,.166,end+.137,so(cedar),BOARD)
  c.box(0,2.912,end+.087,hall+.151,.239,.187,trim)
  if(!lean){
   c.cut([-hall/2,2.96],[hall/2,2.96],[0,3.951],null,end+.091,.148,wall,BOARD)
   for(let dir of pair)c.bar(dir*(hall/2+.162),2.952,0,4.031,end+.153,.136,.168,trim)
   c.box(0,2.992,.955,hall+.32,.136,end+.347,pitch,SEAM)
   c.q([-hall/2-.197,2.984,.018],[-hall/2-.197,2.984,end+.265],[0,4.103,end+.265],[0,4.103,.018],s.roof,SEAM)
   c.q([hall/2+.197,2.984,end+.265],[hall/2+.197,2.984,.018],[0,4.103,.018],[0,4.103,end+.265],s.roof,SEAM)
  }
  c.box(0,3.191,end+.218,min(3.34,hall*.777)+.111,.511,.145,so(cedar))
  c.panel(0,3.191,end+.307,min(3.34,hall*.777),.376,0xffffff,16,.523,b.letterUV)
  // Anchor the outer corners with diagonal brackets, not obstructive posts.
  for(const i of pair){
   const X=i*(hall*.5-.13)
   c.box(X,2.101,.377,.163,1.606,.237,so(cedar),WOOD)
   f.face(X,D,PI/2)
   f.bar(-.311,1.793,-end+.148,2.779,0,.156,.148,so(cedar),WOOD)
   f.face(0,D)
   f.box(X,2.082,.374,.247,.127,.38,trim)
  }
 }
 const n=s.sides[0].n,Q=s.sides[0].m
 for(let k=-floor(n/2);k<=floor(n/2);k++){
  if(!k)continue
  const x=k*Q,w=min(Q-.667,2.476),l=min(.329,Q*.128)
  if((founding||lean||k===sign)&&k!==-floor(n/2))beds(s,x,.634,.418,w-.161)
  if(!modern)for(const i of pair){
   c.box(x+i*(w*.5+.125),1.821,.342,l,1.866,.115,b.colour,BOARD)
   for(let p of [.994,2.614])f.box(x+i*(w*.5+.125),p,.418,l+.047,.073,.073,trim)
  }
 }
 if(founding){
  // Uneven stones in the path give way to a low pine sill.
  for(let k=0;k<4;k++){
   const W=1.976-.051*k
   c.box(.012*sin(k*1.639),.023-.008*k,.604+.248*k,W,.054,.297,k%2?oak:cedar,WOOD)
   for(let i of pair)f.turn(i*(W/2-.102),.051-.008*k,.603+.248*k,.023,.032,.011,6,steel)
  }
  const x=-floor(n/2)*Q
  for(let i=0;i<4;i++){
   for(let j=0;j<5-i;j++){
    f.face(x+.176*(j-(4-i)/2),D+.176,0)
    f.round(0,.224+i*.147,.412,.084,0,oak,8)
    f.round(0,.224+i*.147,.415,.071,0,wax,8)
    f.box(0,.224+i*.147,.215,.157,.144,.364,cedar,WOOD,'lr')
   }
  }
  f.face(0,D)
 }
 c.face();f.face()
}
function escape(s,a){
 const {b,core:c,fine:f}=s,W=a.L,x=W*.167*s.sign
 c.face(a.U,a.V,a.a);f.face(a.U,a.V,a.a)
 const h=b.ceiling+.097,step=s.storey/12
 for(let k=0;k<=s.upper;k++){
  const y=h+k*s.storey
  if(k<s.upper)for(let m=0;m<12;m++){
   const X=x+(m-5.5)*.349*s.sign,Y=y+(m+.5)*step
   c.box(X,Y,1.185,.362,.095,.716,pitch)
   if(m%3===1)f.box(X,Y+.421,1.553,.043,.883,.046,coal)
  }
  if(k<s.upper){
   for(const z of [.894,1.537])c.bar(x-2.246*s.sign,y-.197,x+2.241*s.sign,y+s.storey-.171,z,.111,.081,coal)
   c.bar(x-2.241*s.sign,y+.759,x+2.241*s.sign,y+s.storey+.777,1.577,.081,.082,pitch)
  }
  c.box(x,y,.723,6.674,.147,1.105,pitch)
  c.box(x,y+.912,1.719,6.71,.068,.093,coal)
  c.box(x,y+.171,1.719,6.71,.088,.118,pitch)
  for(let j=-9;j<=9;j++)f.box(x+j*.356,y+.482,1.716,.048,.923,.049,coal)
  for(let i of pair){
   const X=x+i*2.726
   c.box(X,y,1.235,1.118,.167,1.167,pitch)
   c.box(X+i*.521,y+.458,1.661,.095,.938,.103,coal)
   c.box(X+i*.556,y+.913,1.061,.079,.072,1.29,pitch)
   f.box(X+i*.556,y+.423,1.061,.089,.084,1.29,pitch)
  }
 }
 for(let i of pair){
  const X=x+i*2.611
  f.face(a.U+cos(a.a)*X,a.V-sin(a.a)*X,a.a+PI/2)
  f.bar(-.293,h-.862,-1.61,h-.114,0,.131,.146,pitch)
 }
 c.face();f.face()
}
function spire(s){
 const {core:c,fine:f,b,cap}=s
 const X=b.w*.273,Z=b.d*.5-1.621
 c.box(X,cap+1.923,Z,4.114,4.062,4.31,ash,STONE)
 c.box(X,cap+3.856,Z,4.393,.258,4.602,shale)
 c.box(X,cap+4.047,Z,4.554,.148,4.713,paper)
 c.turn(X,cap+4.115,Z,3.247,1.983,1.595,4,slate,SEAM,PI/4)
 turret(s,X,Z,cap+5.538,1.514,true)
 for(let j=0;j<4;j++){
  const a=j*PI/2,d=j%2===0?2.197:2.103
  c.face(X,Z,a);f.face(X,Z,a)
  for(let dir of pair){
   const x=.741*dir,y=cap+1.971
   c.round(x,y+.718,d,.514,0,pitch,12,FLAT,0,0,PI)
   c.panel(x,y,d,1.052,1.51,pitch)
   for(let k=0;k<8;k++)f.box(x,y-.68+k*.194,d+.03,.876,.112,.119,slate)
   f.round(x,y+.724,d+.044,.66,.514,paper,12,FLAT,0,0,PI)
  }
 }
 c.face();f.face()
 for(const dir of pair){
  const X=b.w*.5*dir
  c.face(X,0,dir*PI/2);f.face(X,0,dir*PI/2)
  for(let j=0;j<=s.sides[1].n;j++){
   const x=(j-s.sides[1].n/2)*s.sides[1].m
   c.box(x,1.358,.413,.536,3.117,.654,ash,STONE)
   c.box(x,2.997,.343,.614,.28,.606,paper)
   c.box(x,3.885,.296,.414,1.767,.463,ash,STONE)
  }
 }
 c.face();f.face()
}
function restoration(s){
 const {b,core:c,fine:f}=s
 for(const a of s.sides){
  if(a.side==='back')continue
  f.face(a.U,a.V,a.a);c.face(a.U,a.V,a.a)
  for(const i of pair){
   const x=i*(a.L*.5-.147)
   for(let j=0;j<8;j++){
    if(s.R()>.57&&j<6)continue
    const h=.229+.241*j,w=.371+(j%3===0?.216:.038)
    f.box(x-i*(w-.356)*.5,h,.377,w,.236,.149,j%3?ash:buff,ASHLAR,'frlt')
   }
  }
 }
 f.face();c.face()
}
function stately(s){
 const {b,core:c,fine:f}=s
 const z=b.d*.5
 if(s.form==='spire')spire(s)
 if(b.id==='bell'||b.id==='archives'||b.id==='chapel')restoration(s)
 c.face(0,z);f.face(0,z)
 if(b.id==='bell'){
  numbers(c,s.year,0,5.021,1.121,.438)
  // Gleaming cap rails with polished rings around the bell founders' plaque.
  for(const dir of pair){
   for(const X of [5.461,7.946,10.776,16.897]){
    const x=X*dir
    f.box(x,4.649,.454,.541,.311,.244,ash,ASHLAR)
    f.box(x,4.676,.524,.591,.093,.271,paper)
   }
  }
 }else if(b.id==='finch'||b.id==='eden'){
  numbers(c,s.year,0,s.cap+.553,.794,.442)
  for(let dir of pair){
   const x=dir*b.w*.294,z=.929
   c.box(x,9.146,z,.128,6.367,.163,brass)
   for(let h of [6.452,11.597])c.box(x,h,.572,.133,.147,1.007,pitch)
   c.box(x,8.96,z+.066,1.969,5.249,.092,b.colour)
   c.panel(x,8.96,z+.133,1.799,4.811,0xffffff,STANDARD,.178,die(school(b.id)))
   for(let y of [6.373,11.583])c.box(x,y,z+.062,2.193,.114,.168,brass)
  }
  if(b.id==='eden')for(const side of pair){
   const x=side*b.w*.379,y=9.496
   c.round(x,y,.388,1.232,0,ash,21)
   c.round(x,y,.427,1.076,0,0xffffff,21,ORNAMENT,.21)
   for(const k of pair)f.box(x+k*1.195,y,.323,.136,4.666,.204,paper)
  }
 }
 c.face();f.face()
}
function handrail(s){
 const {b,core:c,fine:f}=s
 const a=s.sides[0],W=a.L,Z=b.d/2
 c.face(0,Z);f.face(0,Z)
 if(b.id==='union'){
  plaque(f,'carfree',1.953,1.571,.476,1.235,.609)
  // A small green plexi canopy catches rain over the multi-use entrance.
  for(let i of pair){
   const x=W*.278*i
   c.box(x,3.992,1.899,1.822,.498,.417,b.colour)
  }
 }
 if(b.id==='mill')plaque(c,'cider',0,s.cap+.837,.882,2.961,1.211)
 if(b.id==='arena')plaque(f,'hockey',2.881,1.855,.431,1.447,.681)
 if(b.id==='sleeves')plaque(f,'rooms',1.403,1.491,.401,.67,.419)
 if(s.form==='hotel'||s.form==='gallery')veranda(s,s.form)
 if(b.id==='ferry'){
  // A departure canopy cantilevered from the old loading shed.
  const Y=3.911,W=b.w*.876
  c.box(0,Y,1.771,W,.208,3.78,pitch,SEAM)
  c.box(0,Y-.141,3.511,W+.126,.237,.184,paper)
  f.box(0,Y-.237,3.577,W+.153,.143,.178,b.colour)
  for(let k=0;k<=8;k++){
   const x=(k-4)*W/8
   c.box(x,Y-.267,1.817,.194,.219,3.689,oak,WOOD)
   if(k%2)continue
   f.face(x,Z,PI/2);f.bar(-.431,Y+.893,-3.411,Y+.189,0,.085,.087,coal)
   f.face(0,Z);f.box(x,Y-.423,2.63,1.169,.127,.241,0xffeac6,FLAT,'ruflb',.923)
  }
 }
 c.face();f.face()
}
// Older announcements on the alley side. Leave space by all door jambs.
export function history(s){
 if(s.big)stately(s)
 handrail(s)
 if(['harvey','lark','common','gannet','till','union'].includes(s.b.id))escape(s,s.sides[s.sign>0?1:3])
}
