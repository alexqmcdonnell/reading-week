// The late addition to the staircase at Jubilee Hall. The west window
// used to be one unbroken sheet of orange sky. At some point six geese
// appeared, cut from the dark window on the facing elevation.
import {BOARD,SEAM,ASHLAR,SLATE,FLAT,SIGN,STANDARD,WINDOW} from './fabric.js'
import {hip} from './roof.js'
const {PI,sin,cos}=Math,both=[-1,1]
const shell=0xffebc6,ochre=0xd5a152,amber=0xfca435,pine=0x225445,
 rust=0xa7372a,sunset=0xd65b32,sand=0xe2c397,light=0xffd967,iron=0x48565c,
 sky=0x75b5ae,deep=0x142435,lake=0x3d8d7f,slate=0x263f50,buff=0xcdaf84
function day(s,H){
 const {core:c,fine:f}=s
 const R=4.817,n=18
 const p=(i,r)=>[r*cos(i*PI/n),H+r*sin(i*PI/n)]
 c.round(0,H,1.391,R,0,deep,23,FLAT,0,0,PI)
 for(let j=0;j<n;j++){
   const a=p(j,R),b=p(j+1,R)
   c.cut([b[0],H-.131],[a[0],H-.131],a,b,-1.218,5.096,lake,BOARD,false)
   c.bar(...a,...b,-1.297,.251,5.329,lake,SEAM)
   c.bar(...a,...b,1.382,.343,.456,shell)
   f.bar(...p(j,R-.231),...p(j+1,R-.231),1.603,.131,.119,ochre)
   c.cut(p(j,.519),p(j,4.56),p(j+1,4.56),p(j+1,.52),1.426,0,
     [rust,sunset,amber,sunset,amber,light][(j+2)%6],FLAT,false)
   f.bar(...p(j,.672),...p(j,4.604),1.49,.097,.066,deep)
 }
 c.round(0,H,1.498,2.031,0,light,18,FLAT,.773,0,PI)
 for(let k=0;k<2;k++)c.round(0,H,1.516+.031*k,2.044+k*.176,1.949+.19*k,k?ochre:rust,17,FLAT,0,0,PI)
 // The narrow blue strip of water keeps the sky separate from the stone.
 c.box(0,H-.087,1.416,10.048,.31,.413,lake)
 c.box(0,H-.293,1.293,10.738,.182,.706,slate)
 for(let i=0;i<6;i++){
   const x=[-3.171,-2.067,-1.149,.113,1.694,2.727][i],y=H+[.823,1.717,2.17,3.327,2.426,1.347][i]
   const r=[.389,.416,.739,.676,.557,.353][i]
   const p=(a,b)=>[x+a*r,y+b*r]
   f.cut(p(-.962,.442),p(-.772,.059),p(.054,-.332),p(-.126,.126),1.711,.056,deep)
   f.cut(p(.051,-.326),p(.724,-.017),p(1.143,.459),p(-.176,.084),1.719,.051,deep)
 }
 for(let i=0;i<5;i++)f.bar(-3.667+1.391*i,H-.03,-2.872+1.39*i,H-.03,1.645,.05,0,light)
}
function dusk(s,H){
 const {core:c,fine:f}=s
 c.box(0,H+.486,-1.264,8.984,1.532,4.878,slate,SEAM)
 for(let d of both){
   c.bar(d*5.007,H+.948,0,H+4.772,-1.407,.279,5.764,lake,SEAM)
   c.bar(d*5.026,H+.957,0,H+4.778,1.47,.28,.232,ochre)
 }
 c.cut([-4.823,H+.931],[4.823,H+.931],[0,H+4.653],null,-1.041,4.811,slate,BOARD)
 c.round(0,H+2.109,1.386,1.834,0,deep,20)
 c.round(0,H+2.109,1.417,1.897,1.771,sky,20)
 c.round(.071,H+2.222,1.453,1.194,0,light,20,FLAT,.711)
 c.round(-.327,H+2.437,1.486,1.027,0,deep,20)
 for(let j=0;j<17;j++){
   const x=(j-8)*.447,y=H+1.736+.44*sin(j*3.717)
   if(x>-1.909&&x<1.842)continue
   f.round(x,y,1.429,.084,0,shell,6,FLAT,.751)
 }
 for(let i of both){
   const x=i*2.914
   c.bar(x,H-.173,x,H+1.152,1.113,.123,.107,shell)
   c.bar(x+i*1.124,H-.213,x+i*1.124,H+1.092,1.142,.124,.164,shell)
 }
 c.box(0,H-.073,1.294,10.811,.371,.562,lake)
}
function piers(s,H,d){
 const {core:c,fine:f}=s,x=d*s.sides[1].m*1.5
 c.box(x,6.19,.441,.756,12.404,.624,sand,ASHLAR)
 c.box(x,6.166,.746,.464,12.421,.168,shell,ASHLAR)
 for(let h of [1.224,4.639,8.337,11.732]){
   c.box(x,h,.591,1.039,.196,.888,iron)
   c.box(x,h+.213,.541,1.105,.253,1.013,shell)
   f.box(x,h+.391,.684,.871,.133,.769,ochre)
 }
 // A narrow college standard pulled out at the top along the new stones.
 c.box(x,8.117,1.136,1.043,5.697,.121,0x113f2f,BOARD)
 c.cut([x-.529,5.353],[x,4.836],[x+.529,5.353],null,1.124,.122,0x113f2f)
 for(let j of both){
   c.box(x,8.031+j*2.897,.866,.157,.178,.864,deep)
   f.box(x,8.029+j*2.886,1.213,1.442,.103,.159,ochre)
   f.box(x+j*.437,8.103,1.218,.074,5.633,.017,0xdfbd86)
 }
 for(let j=-1;j<=1;j++){
   const y=8.083+j*1.693
   f.cut([x-.334,y],[x,y-.509],[x+.331,y],[x,y+.52],1.226,.073,light)
   f.round(x,y,1.276,.143,0,pine,10)
 }
 c.box(x,H+.469,.453,1.482,1.487,1.573,sand,ASHLAR)
 c.box(x,H+1.205,.427,1.723,.213,1.757,shell)
 c.turn(x,H+1.283,.409,1.261,.158,2.79,4,lake,SEAM,PI/4)
 c.turn(x,H+3.993,.409,.203,.208,.341,8,ochre)
}
export function transept(s){
 north(s)
 const {core:c,fine:f,cap:h}=s,H=h+.299
 for(let side of [3,1]){
   const a=s.sides[side]
   c.face(a.U,a.V,a.a);f.face(a.U,a.V,a.a)
   if(side===1)dusk(s,H);else day(s,H)
   for(let i of both){
     piers(s,H,i)
     const x=i*9.307
     // Shelters built over the old loading balconies.
     c.box(x,8.132,.48,6.773,.191,1.238,slate)
     c.box(x,8.279,.49,6.994,.124,1.306,shell)
     c.bar(x-3.449,8.388,x+3.437,8.388,1.142,.123,.177,ochre)
     hip(c,x,8.358,.627,6.957,1.175,.467,.827,.186,slate,SEAM)
     for(let j=-1;j<=1;j++){
       const u=x+j*2.772
       f.box(u,7.888,.716,.283,.271,1.071,buff)
       f.box(u,7.679,.592,.33,.246,.841,shell)
     }
   }
   c.box(0,h-.13,.603,12.461,.219,1.214,buff,ASHLAR)
   c.box(0,h-.017,.892,12.619,.116,1.379,shell)
 }
 c.face();f.face()
}
// North walk. The envelope on the vane reappears above the late door as
// a deep, folded zinc hood. The worn scarlet along the ridge is visible
// eventually from the drone, long before the address comes into focus.
function north(s){
 const {core:c,fine:f,cap:h,b}=s
 const a=s.sides[2]
 c.face(a.U,a.V,a.a);f.face(a.U,a.V,a.a)
 const w=3.651,z=2.332
 c.box(0,4.319,z/2,w*2,.202,z,slate)
 c.box(0,4.226,z,w*2+.133,.231,.157,ochre)
 c.box(0,4.509,z,6.916,.643,.239,pine)
 c.panel(0,4.53,z+.139,5.368,.511,0xffffff,SIGN,.694,b.letterUV)
 for(let i of both){
   const X=i*a.m*.5
   c.box(X,4.449,1.141,.27,.278,2.511,iron)
   f.face(a.U-X,a.V,-PI*.5)
   f.bar(-.268,3.355,-1.92,4.303,0,.216,.211,buff,ASHLAR)
   f.bar(-.443,3.813,-1.26,4.28,0,.113,.172,ochre)
   f.face(a.U,a.V,a.a)
 }
 for(let i=0;i<2;i++){
   const [u,v]=i?[0,w]:[-w,0],d=4.831
   c.q([u,d,2.49],[v,d,2.49],[v,d+.452,.256],[u,d+.452,.256],i?pine:lake,SEAM)
   c.q([u,d,2.506],[v,d,2.506],[0,d+.777,.139],null,shell,BOARD)
   c.bar(u,d,v,d,2.407,.139,.251,rust)
 }
 // The lower ridge sits flush with the north sill.
 c.box(0,h+.662,-1.687,8.415,1.617,4.309,lake,SEAM)
 c.box(0,h+.226,.495,8.588,.163,.297,ochre)
 hip(c,0,h+1.376,-1.417,9.128,4.772,1.497,1.573,.781,lake,SEAM)
 c.box(0,h+1.361,.817,9.086,.217,.349,shell)
 c.panel(0,h+.823,.499,7.976,.82,deep)
 for(let j=-3;j<=3;j++){
   c.panel(j*1.133,h+.823,.532,.988,.719,sky,WINDOW,.513)
   f.box(j*1.131,h+.803,.563,.074,.757,.097,ochre)
 }
 for(let i of both){
   const X=i*2.5*a.m,U=i*3.5*a.m
   c.box(X,7.96,.366,.421,8.147,.457,buff,ASHLAR)
   c.box(X,10.537,.598,.624,2.892,.541,shell,ASHLAR)
   c.box(X,8.15,.949,1.76,6.896,.126,pine,BOARD)
   c.panel(X,8.209,1.028,1.736,4.427,0xffffff,STANDARD,.216)
   for(let k of both)c.box(X,8.151+k*3.344,.832,1.761,.169,.366,ochre)
   c.box(X,h+.369,.227,.871,1.531,.993,shell,ASHLAR)
   c.turn(X,h+.992,.264,.841,.169,1.052,4,slate,SEAM,PI/4)
   c.box(U,7.946,.363,.46,8.422,.371,buff,ASHLAR)
   c.box(U,11.46,.534,.668,.61,.523,shell)
   c.box(X-4.71*i,8.258,.606,9.266,.141,.433,iron)
   for(let j=0;j<3;j++){
     const x=(j+1)*i*a.m
     c.box(x,8.328,.462,2.824,.114,.684,shell)
     f.box(x,8.467,.602,2.181,.138,.377,lake,SEAM)
   }
 }
 c.face();f.face()
}
