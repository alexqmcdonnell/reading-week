// The four residence halls were all built with the same kit of parts.
// Each house council commissioned its own roof and courtyard emblem.
// A peek above the laundry hints at which room adopted the greenhouse.
import {FLAT,SEAM,STONE,ASHLAR,WOOD,BOARD} from './fabric.js'
const {sin,cos,PI}=Math
const pair=[-1,1],tea=0xb35537,brick=0x983632,terra=0xe0774d,cherry=0xc0362c,
 warm=0xffeabe,porcelain=0xffedd4,ink=0x1d2e39,ice=0xafcdd8,steel=0x88969b,
 gold=0xe09b39,sun=0xffc44c,cedar=0xb77946,clay=0xdd9d66,pine=0x306858,
 moss=0x94aa56,jade=0x4f9073,leaf=0x546d2b,pollen=0xdec763,ash=0xdab97e,slate=0x45495a,
 navy=0x204562,blue=0x287e93,sea=0x63bdbf,rose=0xe1a382,ivory=0xf1e6cb,ochre=0xb8753d
function crown(s,x,y,z,w,h,u,hue,side){
 const {core:c,fine:f}=s
 c.box(x,y+h*.5,z,w,h,u,hue,side||BOARD)
 c.box(x,y+h+.044,z,w+.398,.237,u+.372,porcelain)
 f.box(x,y+h-.113,z+u*.5,.055+w,.154,.182,ink,FLAT,'flru')
}
// The first hall had the island's only radio-phonograph, a gift from an
// anonymous friend of the registrar. Its star-dial still faces the lane.
function harvey(s){
 const {b,core:c,fine:f,cap:h}=s
 const x=-5.76,l=.46*b.w
 crown(s,x,4.633,.152,4.144,h-1.837,2.037,navy)
 for(let j=0;j<4;j++)c.box(x-1.80+j*.228,9.534,1.26,.115,10.16,.141,j%2?ice:warm)
 for(let j=0;j<4;j++){
  const X=x+1.731-j*.205
  f.box(X,7.386,1.18,.087,5.115-(j%2)*.284,.19,j%2?sea:blue)
 }
 const Y=h-.345
 c.round(x+.244,Y,1.298,1.662,0,ink,25)
 c.round(x+.244,Y,1.344,1.541,1.476,gold,25)
 c.round(x+.244,Y,1.421,.553,0,terra,16)
 f.round(x+.244,Y,1.452,.441,0,sun,16,FLAT,.536)
 for(let j=0;j<13;j++){
  const a=j*(2*PI/13),X=x+.244,sy=sin(a),sx=cos(a)
  const r=1.249+.078*(j%2)
  c.bar(X+.586*sx,Y+.586*sy,X+r*sx,Y+r*sy,1.412,.085,.044,warm)
  f.round(X+r*sx,Y+r*sy,1.481,j%2?.157:.116,0,j%2?terra:sun,8)
 }
 for(let j=0;j<6;j++){
  const X=3.527+2.179*j
  c.bar(X,h+.175,X-.97,h+1.516,.719,.235,.56,navy)
  c.bar(X,h+.179,X+.88,h+1.572,.753,.237,.576,navy)
 }
 c.bar(1.373,h+1.423,l+1.254,h+1.841,.387,.298,3.146,warm)
 c.bar(1.368,h+1.241,l+1.253,h+1.656,1.633,.126,.851,tea)
}
// The north wall's pleated cowl shoulders out over the rehearsal rooms.
function lark(s){
 const {core:c,fine:f,cap:H,b}=s
 const n=7,w=b.w/n,y=H+.515
 for(let j=0;j<n;j++){
  const x=(j-(n-1)/2)*w,l=w*.504,h=y+.825+(3-Math.abs(3-j))*.432
  c.cut([x-l,y],[x+l,y],[x,h],null,.237,2.43,j%2?brick:tea,SEAM)
  for(const d of pair){
   const a=x+d*l,b0=y+.044,z=.268+.043*d
   c.bar(a,b0,x,h+.081,z,.167,2.76,porcelain)
   f.bar(a,b0+.071,x,h+.112,1.743+.017*d,.083,.105,brick)
  }
  f.bar(x,y,x,h-.151,1.533,.115,0,gold)
  for(const d of pair)f.bar(x+d*l*.482,y,x+d*l*.482,y+.418*(h-y),1.533,.084,0,terra)
 }
 // A sustained rising chord, recessed into the middle four bays.
 for(let j=0;j<8;j++){
  const x=2.81+j*.661,H0=3.522+1.751*sin(j*.376+3.05)**2
  c.box(x,8.561,.727,.553,H0,.724,j%2?brick:cherry,BOARD)
  f.box(x,8.583,1.133,.112,H0-.134,.073,j%3?rose:gold)
 }
 for(let j=0;j<5;j++){
  const x=-7.56+j*.921,y=6.794+j*.376+sin(j*1.566)*.326
  c.bar(x+.28,y,x+.28,y+1.585,1.102,.125,.151,ink)
  c.round(x,y,1.266,.366,0,ink,11)
  f.round(x,y,1.294,.253,0,warm,10)
  if(j!==4)c.bar(x+.251,y+1.61,x+1.213,6.794+(j+1)*.376+sin((j+1)*1.566)*.326+1.613,1.229+j*.028,.304,.126,ink)
 }
}
function common(s){
 const {core:c,fine:f,b,cap:H}=s
 // Pine Common's battered copper lantern shelters a timber stair.
 const X=b.w*.174
 crown(s,X,4.644,.216,4.699,H-1.694,1.821,pine,WOOD)
 c.box(X,H+2.793,.114,5.427,.482,2.385,jade,SEAM)
 c.box(X,H+3.532,.109,4.477,1.197,1.819,ink)
 for(let j=-4;j<=4;j++)f.box(X+j*.478,H+3.613,1.049,.367,.895,.163,j%2?ash:gold,FLAT,'flrt',j%3?.46:.23)
 c.cut([X-3.499,H+4.166],[X+3.499,H+4.166],[X,H+5.662],null,.138,3.13,pine,SEAM)
 for(const d of pair)c.bar(X+d*3.588,H+4.113,X,H+5.642,.153+d*.031,.237,3.258,jade)
 const base=6.044
 c.box(X,base+3.219,1.231,.237,7.184,.164,clay,WOOD)
 for(let k=0;k<6;k++){
  const h=base+.178+k*1.002,w=2.135-k*.237,z=1.348+.054*k
  const leaf=k%2?moss:jade
  c.cut([X-w,h],[X+w,h],[X,h+1.916],null,z,.128,leaf)
  f.bar(X-w,h+.012,X,h+1.921,z+.1,.078,0,ash)
 }
 // Laminated timbers frame the sheltered deck over the dining room.
 for(let j=-4;j<=0;j++){
  const x=3.746*j
  c.box(x,H+.627,.073,.304,1.512,.466,cedar,WOOD)
  c.bar(x,H+.8,x+1.188,H+2.336,.492,.331,1.515,cedar,WOOD)
  c.bar(x,H+.8,x-1.524,H+2.336,.511,.334,1.522,cedar,WOOD)
 }
 c.box(-7.71,H+2.436,.068,18.585,.307,3.791,pine,SEAM)
 f.box(-7.71,H+2.352,1.964,18.619,.219,.161,ash,WOOD,'flru')
}
// A gannet folding into a dive, in cast concrete and vitreous enamel.
// The east-end landings are slipped out of the main mass like drawers.
function gannet(s){
 const {core:c,fine:f,b,cap:H}=s
 const x=-8.141,z=1.067
 crown(s,x,4.377,-.103,5.039,H-.972,1.89,clay,ASHLAR)
 c.box(x,10.777,.991,4.099,6.845,.174,blue,SEAM)
 for(const d of pair){
  c.box(x+d*2.327,9.65,z,.267,10.256,.438,ivory,STONE)
  c.box(x+d*2.206,H+3.701,.961,.541,1.281,.682,b.colour)
 }
 const y=10.366
 c.cut([x-.401,y-.611],[x-.32,y+.392],[x+1.861,y+3.054],null,z+.077,.079,porcelain)
 c.cut([x-.39,y-.616],[x-1.837,y+1.806],[x-.311,y+.399],null,z+.103,.064,ice)
 c.cut([x+.287,y-1.84],[x-.457,y-.533],[x-.179,y+.298],null,z+.138,.055,porcelain)
 c.cut([x-.576,y-1.167],[x-.194,y-1.204],[x+.016,y-1.604],null,z+.148,.097,gold)
 for(let j=0;j<3;j++){
  f.bar(x-1.6,y-2.51+.138*j,x+1.617,y-2.51+.138*j,z+.127,.067,0,j%2?ice:sea)
 }
 for(let j=0;j<4;j++){
  const X=b.w*.238-j*.829,Y=6.191+j*2.326
  const W=4.963+j%2
  c.box(X,Y,.964,W,1.943,1.436,tea,BOARD)
  c.box(X,Y+.311,1.641,W-.491,.617,.14,ink)
  c.box(X,Y-.989,.337,W+.821,.331,3.169,ivory,ASHLAR)
  f.box(X,Y-.931,1.966,W+.743,.106,.113,steel)
  for(let i=-2;i<=2;i++)f.box(X+i*.881,Y+.323,1.743,.831,.475,.104,i%3?blue:warm,FLAT,'flrt',i%3?0:.337)
 }
 for(let i=0;i<7;i++)c.box(-.726+i*.694,H+.634,.685,.333,2.483+.763*sin(i*.781),1.729,b.colour,BOARD)
}
function balcony(s,variant){
 const {core:c,fine:f,b,storey,upper}=s,L=b.w+.34
 for(let j=0;j<upper;j++)for(const d of pair){
  const x=L*.391*d,y=b.ceiling+(j+.5)*storey,z=1.393
  const series=2*j+(d>0?1:0),style=(variant+series)%4
  if(style===0){
   // Varsity colours worn over the rail and a little string of amber lamps.
   f.box(x,y-.737,z+.056,1.78,1.154,.11,b.colour,BOARD)
   for(const A of pair)f.box(x+.731*A,y-.732,z+.123,.116,1.143,.055,porcelain)
   for(let i=-2;i<=2;i++)f.bar(x+.27*i-.136,y-.626,x+.27*i+.126,y-.864,z+.161,.121,0,i%2?gold:sun)
   for(let i=-5;i<=5;i++)f.round(x+.422*i,y+.738+.013*i*i,1.103,.058,0,i%3?sun:porcelain,8,FLAT,.943)
   for(const A of pair)f.bar(x,y+.738,x+A*2.241,y+1.031,1.105,.023,0,ink)
  }else if(style===1){
   // Fresh socks and jerseys strung between the corner brackets.
   for(const d of pair)f.bar(x,y+.436,x+d*2.338,y+.881,1.206,.038,0,ink)
   for(let i=-2;i<=2;i++){
    const X=x+i*.827,Y=y+.439+Math.abs(i)*.158
    const shirt=(i+series)%2===0
    const colour=shirt?(i?porcelain:b.colour):i>0?blue:cherry
    const w=shirt?.587:.474
    f.panel(X,Y-.343,1.213,w,.718,colour,22)
    if(shirt)f.panel(X,Y-.113,1.187,w+.263,.237,colour,22)
    else f.panel(X,Y-.43,1.226,w,.057,ivory,22)
    f.box(X,Y+.048,1.241,.061,.171,.064,ochre,WOOD,'frl')
   }
  }else if(style===2){
   // Tomatoes still on the vine in spite of the first frost.
   c.box(x,y-.182,1.416,2.826,.32,.343,tea,BOARD,'frltu')
   f.box(x,y+.014,1.433,2.976,.076,.401,terra)
   for(let i=-8;i<=8;i++){
    const X=x+.164*i,h=.327+.186*cos(3.688*i+variant)
    const z=1.385+.116*sin(i*2.661)
    f.bar(X-.143,y,X+.038,y+h,z,.17,0,i%3?leaf:jade)
    f.bar(X+.036,y+h,X+.189,y+.052,z+.021,.15,0,i%2?moss:leaf)
    if(i%2)f.round(X,y+h*.414,1.584,.097,0,i%3?cherry:gold,7)
   }
  }else{
   // A Fixie lives indoors on most days. The handlebars lean on the rail.
   const X=x+.458*d,Y=y-.612,A=Y+.478
   for(const s of pair){
    f.round(X+s*.623,Y,1.028,.362,.317,ink,18)
    f.round(X+s*.623,Y,1.033,.311,.292,steel,18)
    f.bar(X+s*.623,Y,X+s*.313,A,1.086,.071,0,sun)
   }
   for(const [a,b,h,k,hue] of [[-.623,0,0,0,sun],[0,0,.31,.48,sun],[0,0,-.363,.533,sun],[-.324,.48,.328,.48,sun],[-.344,.491,-.377,.607,ink],[.286,.467,.221,.721,ink],[-.517,.629,-.237,.606,ink],[.227,.716,.473,.682,ink]]){
    f.bar(X+a,Y+b,X+h,Y+k,1.109,.067,0,hue)
   }
  }
 }
}
const projects={harvey,lark,common,gannet}
export function house(s){
 const event=projects[s.b.id]
 if(!event)return
 const {b,core:c,fine:f}=s
 c.face(0,b.d*.5);f.face(0,b.d*.5)
 event(s)
 balcony(s,Object.keys(projects).indexOf(b.id))
 f.face();c.face()
}
