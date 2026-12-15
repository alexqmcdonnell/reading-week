// A winter school, a field summer. The research groups hang their
// demonstration pieces high on the piers when they need the benches.
import {FLAT,WOOD,SEAM,BRICK,STONE,BOARD} from './fabric.js'
import {ECHO,NEEDLE,pin,VINE,BASKET} from './peal.js'
const {PI,sin,cos,abs,sqrt}=Math,pair=[-1,1]
const black=0x1a2930,ink=0x1b3949,white=0xfff7dd,paper=0xffe8bf,
 steel=0x4f6570,pewter=0x8da7ac,copper=0x89502c,oak=0xa66d3a,brass=0xbb8a44,
 amber=0xefaa4d,gold=0xfec85c,iron=0x333c41,red=0xb5372a,clay=0xcb6540,rust=0x8f3922,
 teal=0x398d87,sea=0x65b9be,pine=0x16483d,sprout=0x78a65e,fern=0x68933d,
 rose=0xc64c64,sand=0xdbad73,aqua=0x8dcfd6,plum=0x924769,blue=0x215c91
function balance(s){
 const {core:c,fine:f}=s
 const x=2.368,y=6.521,z=1.493
 // The co-op will take three apples for one thermos of hot tea.
 c.box(x,y-.641,.863,.184,2.23,.946,pine)
 c.turn(x,y+.397,1.22,.188,.018,.383,7,gold)
 c.round(x,y,1.373,.496,0,pine,14)
 f.bar(x-1.172,y-1.681,x+1.172,y-1.681,1.239,.131,.183,brass)
 pin(f,x,y,()=>{
   f.bar(x-1.742,y,x+1.742,y,z,.162,.073,brass)
   for(let i of pair){
     const X=x+i*1.471,Y=y-.989
     for(let j of pair)f.bar(X,y,X+.503*j,Y,z+.019,.046,0,cream)
     f.round(X,y,z+.09,.144,0,paper,9)
     f.cut([X-.427,Y-.18],[X+.436,Y-.18],[X+.676,Y],[X-.659,Y],z+.07,.142,pine)
     f.bar(X-.666,Y,X+.682,Y,z+.161,.061,0,amber)
     if(i<0){
       for(let j=0;j<3;j++){
         const A=X-.203+.18*j,B=Y+.141+(j%2)*.253
         f.round(A,B,z+.109,.167,0,j===1?clay:red,10)
         f.round(A-.036,B+.043,z+.118,.047,0,white,8)
       }
       f.bar(X,Y+.525,X+.148,Y+.63,z+.111,.068,0,sprout)
     }else{
       f.box(X,Y+.34,z+.069,.318,.621,.132,steel)
       f.box(X,Y+.435,z+.138,.339,.268,.074,teal)
       f.box(X,Y+.672,z+.127,.312,.097,.143,red)
     }
   }
   f.round(x,y,z+.119,.322,0,gold,12)
   f.round(x,y,z+.14,.168,0,paper,12)
 },NEEDLE)
 for(let i of pair){
   const X=i*4.965
   for(let j of pair){
     const k=X+.212*j
     f.round(k,3.918,2.197,.211,0,paper,11,ECHO,.228)
     f.round(k,3.918,2.207,.128,0,i===j?red:pine,9)
     f.bar(k+.071*j,3.801,k+.211*j,3.664,2.216,.076,.038,gold)
   }
   f.box(X,3.628,2.11,1.584,.095,.214,gold)
 }
}
const cream=paper
function equal(s){
 const {core:c,fine:f}=s,y=5.74,z=1.223
 // The big balance came out of the hay loft. The smaller pan and
 // counterweight at the Union recall this chromatic ceramic face.
 c.box(0,y,.712,5.014,3.729,.543,0x752530,BOARD)
 for(let i of pair){
   c.box(i*2.454,y,.838,.161,3.814,.37,oak,WOOD)
   c.box(i*2.454,y+.726,.911,.249,1.368,.413,amber,WOOD)
   c.box(0,y+i*1.869,.727,5.309,.178,.757,copper)
   c.round(i*2.463,y+.19,1.161,.123,0,iron,9)
 }
 c.round(0,y,z,1.938,0,copper,29)
 c.round(0,y,z+.028,1.839,0,paper,29)
 c.round(0,y,z+.049,1.779,1.708,pine,29)
 for(let i=-8;i<=8;i++){
   const t=i*PI/16,u=sin(t),v=cos(t)
   const r=i%4?1.527:1.347
   f.bar(u*r,y+v*r,1.708*u,y+1.708*v,z+.064,.044,0,iron)
 }
 for(let j=-1;j<=1;j++){
   const X=.441*j,Y=y-.643+.283*cos(j*PI)
   f.round(X-.118,Y,z+.077,.259,0,j===0?fern:clay,10)
   f.round(X+.091,Y,z+.079,.246,0,j===0?sprout:red,10)
   f.bar(X,Y+.086,X-.087,Y+.367,z+.082,.058,0,oak)
   f.bar(X-.022,Y+.282,X+.116,Y+.376,z+.083,.107,0,pine)
 }
 pin(f,0,y,()=>{
   f.bar(.168,y-.03,-1.119,y+.91,z+.161,.087,.068,red)
   f.round(0,y,z+.243,.161,0,iron,11)
 },NEEDLE)
 // Two corner tents and a run of highly prized yellow repair boards.
 for(let d of pair){
   const x=8.427*d
   for(let j=-5;j<=5;j++){
     const a=x+(j-.5)*.923,b=a+.923
     const depth=2.017+.395*cos(j*.869),Y=2.784+.095*abs(j)
     const col=j%2?paper:d<0?clay:pine
     const lip=t=>[x+t*.923,2.884+.095*abs(t),2.017+.395*cos(t*.869)]
     const A=lip(j-.5),B=lip(j+.5)
     c.q(A,B,[b,3.557,.599],[a,3.557,.599],col)
     f.q([a,3.557,.591],[b,3.557,.591],B,A,col)
     const pleat=t=>[a+t*.923,A[1]+(B[1]-A[1])*t-.138-.291*sin(t*PI),A[2]+(B[2]-A[2])*t]
     const crest=t=>[a+t*.923,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t]
     for(let k=0;k<6;k++)f.q(pleat(k/6),pleat((k+1)/6),crest((k+1)/6),crest(k/6),col)
     if(j%3===0)f.round((a+b)*.5,Y-.133,depth+.067,.096,0,j?gold:pine,8)
   }
   for(let j=0;j<4;j++){
     const k=x-2.057+1.346*j
     c.box(k,2.868,1.181,.126,.117,2.093,iron,SEAM)
     f.box(k,3.497,.573,.161,.252,.294,brass)
   }
   f.bar(3.073*d,4.232,6.278*d,6.966,.757,.217,.169,gold,WOOD)
   for(let j of pair)f.box(5.625*d+j*.309,6.419+j*.268,.849,.053,.065,.068,iron)
   c.box(x,3.517,.629,10.314,.193,.451,red)
 }
}
function till(s){
 const {core:c,fine:f}=s
 // Brass pendulums hung from an agricultural scale. The last weight is
 // new. Afternoon lectures have a habit of travelling out to the lawn.
 const y=8.022,z=1.553
 for(let i of pair){
   c.bar(i*2.947,4.794,i*2.698,y,.677,.216,.92,teal)
   c.box(i*2.789,5.351,.931,.244,1.17,1.204,ink)
   c.box(i*2.791,7.883,.791,.259,.202,1.631,ink)
 }
 c.box(0,y,1.387,5.893,.257,.493,teal)
 f.box(0,y+.104,1.537,6.141,.082,.276,white)
 for(let j=-2;j<=2;j++){
   const x=j*.939,h=y-2.423,col=j===2?amber:j===-2?sea:paper
   pin(f,x,y,()=>{
     for(let i of pair)f.bar(x+i*.264,y,x,h,z,.057,.043,brass)
     f.round(x,h,z+.06,.459,0,black,13)
     f.round(x-.031,h+.036,z+.074,.412,0,col,13)
     f.round(x-.119,h+.159,z+.089,.164,0,white,9)
   },NEEDLE)
 }
 for(let d of pair){
   const x=d*2.317
   f.box(x,2.391,.612,.17,.162,.644,ink)
   f.turn(x,2.007,.932,.241,.245,.318,8,d===1?sea:amber,ECHO,0,true,.615)
   f.turn(x,2.31,.932,.275,.129,.246,8,ink)
   f.turn(x,2.536,.932,.143,.15,.257,7,pewter)
   f.turn(x,1.946,.932,.232,.257,.079,8,brass)
 }
}
function field(s){
 const {core:c,fine:f}=s
 // An old survey number, remade from two observation ports.
 const x=-8.063,y=6.627,z=1.264
 c.box(x,y,.582,3.426,5.649,1.097,ink,BOARD)
 for(let d of pair){
   c.box(x+d*1.678,y,1.119,.135,5.738,.336,tan,WOOD)
   c.box(x,y+2.847*d,.63,3.669,.171,1.454,teal)
   const H=y+1.038*d,R=d<0?1.214:1.104
   c.round(x,H,z,R,0,brass,20)
   c.round(x,H,z+.021,R-.157,0,sea,20)
   c.round(x,H,z+.029,R-.344,0,deep,20)
   f.round(x-.223,H+.134,z+.052,R*.369,0,lake,13,ECHO,.13)
   f.round(x-.294,H+.237,z+.063,.129,0,paper,10)
 }
 // Horizontal fins trail the wind over the east-end observation deck.
 for(let j=0;j<5;j++){
   const X=7.248+j*1.066
   c.bar(X-.21,4.281,X+.717,8.78-.366*j,.622,.284,.981,j%2?tan:teal,WOOD)
   f.box(X+.427,5.744,.948,.283,.281,.197,cream)
 }
}
const tan=sand,deep=ink,lake=teal
function stone(s){
 const {core:c,fine:f}=s
 // A polished fossil under the entrance arch, a spiral of cast slices.
 const x=6.847,y=6.051,z=1.782
 c.box(x,y,.861,2.814,3.217,1.578,copper,STONE)
 c.round(x,y,z,1.542,0,sand,22)
 c.round(x,y,z+.011,1.413,0,steel,22)
 let A
 for(let i=0;i<=29;i++){
   const angle=i*.437,r=1.374*Math.exp(-i*.073)
   const P=[x+r*cos(angle),y+r*sin(angle)]
   const Q=[x+.343*r*cos(angle+.154),y+.343*r*sin(angle+.154)]
   if(A){
      const [B,C]=A
      f.cut(B,P,Q,C,z+.049,.051,i%3===0?amber:i%3===1?sand:paper)
      f.bar(...P,...Q,z+.096,.044,0,clay)
   }
   A=[P,Q]
 }
 f.box(x,y+1.613,.898,3.115,.211,1.853,steel)
}
function shoal(s){
 const {core:c,fine:f}=s
 // A loose school turns beneath the wave crest. Each copper vane hangs
 // from a different rib. Little silver bearings flash together at a peal.
 for(let j=0;j<8;j++){
    const X=1.321+j*1.91,Y=5.964+.617*sin(j*1.037)+.187*(j%2)
    const H=2.29-.437*sin(j)
    c.box(X,Y+H*.5,.832,.047,H,.059,ink)
    f.box(X,Y+H,.466,.104,.071,1.098,copper)
    pin(f,X,Y+.147,()=>{
      const q=j%3===1?sea:gold,z=1.048
      f.cut([X-.721,Y],[X+.033,Y-.294],[X+.49,Y],[X+.033,Y+.294],z,.071,q)
      f.cut([X+.419,Y],[X+.84,Y-.31],[X+.84,Y+.31],null,z,.091,j%2?brass:paper)
      f.round(X-.282,Y+.021,z+.064,.069,0,ink,9)
      f.bar(X-.441,Y+.056,X+.031,Y+.212,z+.066,.052,0,white)
    },NEEDLE)
 }
}
function brushes(s){
 const {core:c,fine:f}=s
 // A rack of old ferrules. Paint still runs down from the second one.
 for(let j=-2;j<=2;j++){
    const x=j*.741,y=5.906+.743*sin(j*4.173),z=1.496
    c.bar(x,y+.621,x+j*.37,y+3.449,z,.171,.214,j%2?copper:oak,WOOD)
    c.box(x,y+.451,z,.482,.537,.31,pewter)
    c.cut([x-.242,y-.399],[x+.271,y-.346],[x+.228,y+.247],[x-.229,y+.259],z,.271,j%2?paper:sand)
    const tone=[teal,gold,red,plum,sea][j+2]
    c.box(x,y-.296,z+.089,.526,.303,.195,tone)
    f.box(x,y-.571,z+.021,.089,.336,.099,tone)
    if(j===-1)f.turn(x,y-.932,z,.091,.016,.244,7,tone)
 }
 c.box(0,7.31,1.202,4.872,.213,.821,ink)
 for(let i of pair)f.box(i*2.16,7.302,.787,.116,.246,1.651,brass)
}
const makers={union:balance,market:equal,till,geology:stone,aquatic:shoal,gallery:brushes,field}
export function majors(s){
 const make=makers[s.b.id]
 if(!make)return
 const {b,core:c,fine:f}=s
 c.face(0,b.d*.5);f.face(0,b.d*.5)
 make(s)
 c.face();f.face()
}
