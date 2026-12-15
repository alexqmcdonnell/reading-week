// Little clues from the roof post. Above the campus
// common room someone has already tried cutting the last tart in two.
import {STONE,SEAM,ASHLAR,BOARD,WOOD,FLAT,DIAL,ORNAMENT} from './fabric.js'
import {print,numbers} from './paint.js'
const {PI,cos,sin}=Math
const linen=0xffedd2,pale=0xdcccb3,red=0xc83c2c,fire=0xf36538,cream=0xffecd0,
 ink=0x222d3d,coal=0x1a212c,patina=0x577771,steel=0x9ca4a4,turquoise=0x4a9e9c,
 gold=0xffcd52,brass=0xd49340,oak=0xa77848,cedar=0x744731,tart=0x813f21,
 jade=0x205849,olive=0x9dba52,lichen=0x749446,lichen2=0x437b43,slate=0x525868
const both=[-1,1]
const origin=(s,x,z,a=0)=>{s.core.face(x,z,a);s.fine.face(x,z,a)}
function muskoka(s,x,h,z,a,col){
 const {core:c,fine:f}=s
 origin(s,x,z,a)
 for(const j of both){
  const u=j*.363
  c.bar(u-.031,h+.627,u+.031,h+.056,.276,.106,.141,col,WOOD)
  c.box(u,h+.278,-.284,.096,.561,.168,col,WOOD)
  c.box(u,h+.618,.038,.192,.104,.817,col,WOOD)
 }
 c.box(0,h+.394,.011,.671,.102,.662,col,WOOD)
 // A flared fan of cedar planks and a little brass button on each.
 for(let i=-3;i<=3;i++){
  const x=i*.087,a=x*1.421,t=h+1.283-.026*i*i
  c.q([x-.04,h+.327,-.24],[x+.04,h+.327,-.24],[a+.058,t,-.491],[a-.058,t,-.491],col,WOOD)
  c.q([x+.04,h+.327,-.27],[x-.04,h+.327,-.27],[a-.058,t,-.518],[a+.058,t,-.518],col,WOOD)
  c.q([a-.058,t,-.491],[a+.058,t,-.491],[a+.058,t,-.518],[a-.058,t,-.518],col)
  f.round(x*1.141,h+.713,-.326,.023,0,brass,6)
 }
 for(let j=0;j<4;j++)f.box(0,h+.441,j*.155-.178,.611,.061,.125,col,BOARD)
 c.box(0,h+.718,-.416,.814,.116,.126,col,WOOD)
}
function thermos(f,x,y,z,col){
 f.turn(x,y,z,.089,.084,.293,8,col)
 f.turn(x,y+.044,z,.091,.09,.038,8,cream)
 f.turn(x,y+.289,z,.086,.077,.08,8,steel)
 f.turn(x,y+.369,z,.063,.058,.018,8,ink)
}
function tarts(s,h){
 const {core:c,fine:f}=s
 muskoka(s,-9.827,h,4.392,1.382,red)
 muskoka(s,-7.298,h,2.897,.497,turquoise)
 origin(s,-7.277,5.518,-.251)
 c.box(0,h+.041,0,2.781,.085,2.149,0xa12a31,BOARD)
 const N=11,M=9,K=2.757/N,Q=2.134/M
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
  if(i%2&&j%2)continue
  f.box(K*(i-5),h+.086,Q*(j-4),K,.023,Q,!((i+j)%2)?0xffe8be:0xe48062,FLAT,'t')
 }
 for(const i of both)for(let j=-5;j<=5;j++)f.box(j*K,h+.07,Q*4.539*i,.11,.065,.154,pale)
 f.box(0,h+.131,0,.839,.116,.537,steel)
 f.box(0,h+.173,0,.794,.064,.519,ink)
 for(const j of both)for(let i=-1;i<2;i++){
  const x=i*.25,z=.13*j
  f.turn(x,h+.191,z,.088,.114,.089,8,0xffb453)
  f.turn(x,h+.273,z,.089,.087,.021,8,tart)
  f.turn(x-.036,h+.284,z+.017,.027,.026,.024,5,brass)
 }
 thermos(f,1.018,h+.099,-.727,jade)
 thermos(f,.813,h+.099,-.715,red)
 c.box(-.822,h+.326,-.548,.661,.487,.522,oak,BOARD)
 f.box(-.822,h+.573,-.548,.743,.085,.553,pale)
 f.round(-.822,h+.517,-.565,.277,.238,cedar,12,FLAT,0,0,PI)
 for(let j=0;j<2;j++)f.box(-1.04+.435*j,h+.351,-.548,.074,.503,.547,cedar)
}
// A printing press prank in three colours. The keys and the paper are
// big enough that the students have been using it as a climbing toy.
function keys(s,h){
 const {core:c,fine:f}=s
 origin(s,-5.137,3.875,2.141)
 c.box(0,h+.089,0,3.477,.198,2.617,ink,SEAM)
 c.box(0,h+.254,0,3.227,.304,2.413,red)
 c.box(0,h+.582,-.783,2.988,.749,.827,red)
 c.box(0,h+.824,-.847,3.011,.196,.814,ink)
 for(let j=0;j<3;j++){
  const z=.831-j*.298,y=h+.42+j*.147
  c.box(0,y-.096,z,2.992,.287+j*.172,.303,coal)
  for(let i=-4;i<=4;i++){
   const x=i*.304+(j===1?.073:0)
   f.turn(x,y+.037+j*.085,z,.079,.071,.104,6,steel)
   f.turn(x,y+.133+j*.085,z,.124,.118,.074,8,i===4?fire:linen)
   if(i!==4)f.box(x,y+.207+j*.085,z,.091,.026,.041,coal)
  }
 }
 c.box(0,h+.414,1.13,1.794,.169,.169,cream)
 for(const i of both){
  c.box(i*1.49,h+.543,.314,.176,.433,1.462,red)
  c.box(i*1.474,h+.898,-.728,.21,.469,.866,ink)
  c.box(i*1.461,h+1.244,-.774,.178,.322,.543,red)
 }
 for(let j=0;j<10;j++){
  const end=(x,t)=>[x,h+1.304+.204*sin(t*PI/5),-.74+.204*cos(t*PI/5)]
  c.q(end(-1.414,j),end(1.414,j),end(1.414,j+1),end(-1.414,j+1),j===1?ink:coal)
 }
 for(let i of both)f.box(i*1.646,h+1.304,-.737,.414,.166,.146,steel)
 c.box(0,h+1.854,-.937,2.161,1.479,.117,linen,BOARD)
 print(c,'papers',0,h+2.217,-.865,1.918,.592)
 for(let j=-1;j<=1;j++)for(let i=0;i<3;i++){
  f.box(j*.634,h+1.577+i*.099,-.868,i===1?.428:.563,.042,.024,slate)
  f.box(j*.634,h+1.577+i*.099,-1.008,i===1?.422:.561,.042,.024,slate)
 }
 f.box(-1.238,h+1.801,-.684,.114,1.08,.099,ink)
 f.box(-1.375,h+2.313,-.683,.373,.118,.144,gold)
}
function clock(s,h){
 const {core:c,fine:f}=s
 origin(s,7.938,5.617,-2.061)
 // The lost-and-found's alarm clock outgrew the cabinet in Lark.
 c.box(0,h+.276,0,3.279,.561,1.462,ink,SEAM)
 c.box(0,h+.569,0,3.359,.147,1.583,steel)
 const a=h+1.971,r=1.17
 for(let i of both){
  c.bar(i*.929,h+.614,i*.498,a-.61,0,.195,.264,red)
  c.bar(i*1.198,a+1.317,i*.523,a+.611,0,.112,.173,ink)
  c.bar(i*1.449,a+.902,i*.694,a+1.581,0,.214,.433,red)
  f.bar(i*1.301,a+1.247,i*.874,a+1.642,0,.146,.398,fire)
 }
 for(let i=0;i<18;i++){
  const q=i*PI/9
  c.bar(r*cos(q),a+r*sin(q),r*cos(q+PI/9),a+r*sin(q+PI/9),0,.143,.483,red)
 }
 c.round(0,a,.254,r,0,red,21)
 c.round(0,a,.284,r-.099,0,0xffffff,24,DIAL,.416)
 f.bar(0,a,.371,a+.704,.324,.111,.079,ink)
 f.bar(0,a,-.466,a+.389,.327,.129,.078,ink)
 f.round(0,a,.402,.126,0,red,12)
 origin(s,7.938,5.617,-2.061+PI)
 c.round(0,a,.249,r,0,red,21)
 c.round(0,a,.257,.737,0,0xffffff,16,ORNAMENT)
}
function laundry(s,y,mitt=false){
 const {b,core:c,fine:f}=s,z=b.d*.316,x=b.w*(mitt?.247:-.233)
 origin(s,x,z,0)
 c.box(0,y+.147,0,6.008,.298,.644,cedar,WOOD)
 for(const k of both){
  c.box(k*2.774,y+1.313,0,.138,2.696,.139,oak,WOOD)
  c.box(k*2.774,y+2.68,0,.19,.131,.189,brass)
 }
 c.box(0,y+2.513,0,5.629,.061,.044,ink)
 const panel=(x,w,d,col)=>{
  for(let j=0;j<8;j++)for(let i=0;i<3;i++){
   const uv=(u,v)=>[u/8,1-v/3]
   const [u,v]=uv(j,i+1),[U,V]=uv(j+1,i)
   const corner=(p,q)=>[x+(p-.5)*w,y+2.527-d*(1-q),.035+.064*sin(16*p+.667*x)*(1-q)]
   const a=corner(u,v),b=corner(U,v),c=corner(U,V),e=corner(u,V)
   f.q(a,b,c,e,col,22,[u,v,U,v,U,V,u,V])
   f.q(e,c,b,a,col,22,[u,V,U,V,U,v,u,v])
  }
  for(let i of both)f.box(x+i*w*.441,y+2.528,.068,.072,.206,.119,oak)
 }
 if(mitt){
  panel(-1.588,1.066,.816,linen)
  panel(.907,1.158,1.691,patina)
  f.box(-.432,y+2.259,.057,.42,.59,.117,red)
  f.box(-.434,y+2.479,.058,.493,.157,.126,linen)
  f.box(-.434,y+2.282,.063,.475,.056,.126,pale)
  f.bar(-.395,y+2.215,-.087,y+2.091,.056,.147,.121,red)
  f.box(-.432,y+2.531,.068,.073,.236,.134,oak)
  panel(2.004,.421,.637,brass)
 }else{
  panel(-1.284,2.117,1.671,0xfff7df)
  panel(1.272,1.989,1.912,0xf5ecd6)
 }
}
function planter(s,h,x,z,a=0){
 const {core:c,fine:f}=s
 origin(s,x,z,a)
 c.box(0,h+.241,0,4.216,.551,1.176,patina,BOARD)
 c.box(0,h+.483,0,4.312,.115,1.281,oak,WOOD)
 c.box(0,h+.541,0,4.026,.058,1.037,cedar)
 for(let j=-2;j<=2;j++){
  const X=.789*j
  f.box(X,h+.278,0,.117,.486,1.213,oak)
  f.turn(X,h+.541,.031,.101,.168,.614,6,j%2?jade:olive)
  for(let k=0;k<6;k++){
   const q=.741*j+k*PI/3
   const Y=h+.641+.171*sin(5.3*q),r=.391+.079*cos(3.4*q)
   const u=X+r*sin(q),v=r*cos(q),L=Y+.572
   const p=[X,h+.559,0],e=[u,L,v],a=[u-.136*cos(q),L-.129,v+.136*sin(q)],b=[u+.136*cos(q),L-.129,v-.136*sin(q)]
   f.q(p,b,e,a,j%2?lichen2:jade)
   f.q(p,a,e,b,j%2?lichen:olive)
   f.turn(u,L-.079,v,.124,.072,.162,5,(k+j)%3?brass:fire)
  }
 }
}
function fossils(s,h){
 const {core:c,fine:f}=s
 planter(s,h,6.135,7.09,-.013)
 planter(s,h,-3.225,7.19,.031)
 origin(s,-8.782,4.816,2.587)
 c.box(0,h+.212,0,3.556,.528,1.63,ink,STONE)
 const H=h+.499
 c.cut([-1.418,H],[1.381,H],[.911,H+2.471],[-.879,H+2.162],0,.46,0xaf8971,STONE)
 for(const k of both){
  const x=k*1.497
  c.turn(x,h+.322,0,.287,.236,1.009,7,slate,STONE)
  f.turn(x,h+1.325,0,.121,.247,.419,6,patina)
 }
 // A dull iron frond in a slab of sandstone.
 f.bar(-.25,H+.219,.179,H+1.944,.257,.078,.064,cedar)
 for(let i=0;i<8;i++){
  const y=H+.441+i*.171,x=-.197+.042*i,r=.652-.058*i
  for(let j of both)f.bar(x,y,x+j*r,y+.286,.282,.116-i*.006,.051,i%2?0x54463e:0x644e3f)
 }
 numbers(f,1973,.91,H+.207,.288,.209)
}
function earl(s,h,botany){
 const {core:c,fine:f}=s
 const r=botany?1.52:1.89
 const X=s.b.w*.273,Z=s.b.d*.329
 origin(s,X,Z,PI+.174)
 c.turn(0,h-.013,0,r+.098,r+.072,.378,16,patina,BOARD)
 c.turn(0,h+.322,0,r+.128,r+.108,.129,16,oak,WOOD)
 c.turn(0,h+.43,0,r,r,.053,16,0x267c85)
 for(let j=0;j<5;j++){
  const x=.683*cos(4.07*j+.134),z=.83*sin(4.07*j+.134)
  f.box(x,h+.492,z,.611-j*.059,.011,.049,0x7ab4b7)
 }
 if(!botany){
  // Mark off the corresponding fish survey, sans the stowaway.
  f.turn(.786,h+.472,-.457,.208,.181,.214,8,red)
  f.turn(.786,h+.644,-.457,.19,.136,.137,8,linen)
  f.turn(.786,h+.771,-.457,.14,.049,.137,8,fire)
  f.turn(.786,h+.892,-.457,.033,.021,.421,7,ink)
  f.q([.786,h+1.179,-.457],[1.048,h+1.271,-.457],[.786,h+1.335,-.457],null,red)
  f.q([.786,h+1.335,-.457],[1.048,h+1.271,-.457],[.786,h+1.179,-.457],null,red)
 }
 if(botany)for(let j=0;j<6;j++){
  const u=1.164*cos(.371*j+.147),v=1.117*sin(.371*j+.147)
  f.turn(u,h+.474,v,.21,.191,.052,8,j%2?olive:lichen2)
  if(j%2)f.turn(u,h+.521,v,.073,.043,.128,6,0xffc2a4)
 }
 // Earl is in the wrong basin. It has been that kind of week.
 if(botany){
  f.turn(-.44,h+.487,-.341,.18,.181,.015,9,fire)
  const l=h+.496
  f.q([-.441,l,-.16],[-.037,l,-.322],[-.44,l,-.521],null,fire)
  f.q([-.736,l,-.369],[-.407,l,-.231],[-.401,l,-.531],null,red)
  f.q([-.138,l,-.338],[.145,l,-.182],[.145,l,-.472],null,gold)
  f.turn(-.557,h+.492,-.326,.046,.046,.031,6,ink)
 }
 planter(s,h,-X,Z,.061)
 if(!botany){
  origin(s,-.858,7.591,PI+.085)
  c.box(0,h+.278,0,2.153,.611,.924,turquoise,SEAM)
  c.box(0,h+.642,0,2.217,.162,.963,linen)
  for(let i of both){
   f.box(.763*i,h+.513,.461,.212,.108,.113,ink)
   f.box(.762*i,h+.336,-.459,.083,.484,.121,steel)
  }
  f.box(-.132,h+.738,.06,.957,.036,.597,ink)
  f.box(-.146,h+.764,.075,.884,.029,.529,pale)
  for(let j=-2;j<3;j++)f.box(-.123,h+.787,j*.078+.074,.687,.019,.016,ink)
  thermos(f,.79,h+.74,.014,brass)
 }
}
function vinyl(s,h){
 const {core:c,fine:f}=s
 muskoka(s,-4.983,h,4.948,1.831,red)
 origin(s,-3.121,4.757,2.469)
 c.box(0,h+.293,0,1.646,.571,.776,ink,BOARD)
 c.box(0,h+.612,0,1.714,.146,.826,cedar,WOOD)
 for(let j=0;j<8;j++){
  const z=-.214+.058*j
  f.round(-.417,h+.896,z,.254,0,coal,16)
  f.round(-.417,h+.896,z+.011,.089,0,red,12)
 }
 f.box(-.415,h+.748,.092,.836,.148,.612,oak,WOOD)
 f.box(.314,h+.948,0,.544,.572,.331,gold)
 f.box(.314,h+1.071,.165,.491,.069,.048,ink)
 f.round(.314,h+.889,.178,.137,0,ink,14)
 f.round(.314,h+.889,.196,.114,0,steel,11)
 f.bar(.539,h+1.154,.736,h+1.632,-.027,.044,.042,steel)
}
function glider(s,h){
 const {core:c,fine:f}=s
 origin(s,5.948,-.336,.354)
 c.box(0,h+.172,0,1.881,.404,2.557,ink,SEAM)
 c.box(0,h+.818,0,.624,1.228,.638,patina,ASHLAR)
 for(const i of both){
  const a=[0,h+1.543,1.751],b=[.191*i,h+1.067,-1.164],u=[0,h+1.837,-.931],v=[1.424*i,h+1.382,-1.267]
  c.q(a,b,u,null,pale);c.q(a,u,b,null,0xe9b982)
  c.q(a,v,u,null,linen);c.q(a,u,v,null,cream)
  const wing=(j,k)=>[v[0]*j,(1-j-k)*a[1]+j*v[1]+k*u[1]+.018,(1-j-k)*a[2]+j*v[2]+k*u[2]]
  f.q(wing(.24,.695),wing(i<0?.411:.197,i<0?.547:.061),wing(i<0?.197:.411,i<0?.061:.547),null,red)
  c.q(a,v,b,null,0xf3b767);c.q(a,b,v,null,0xda8545)
 }
 muskoka(s,-5.237,h,4.481,1.916,red)
 muskoka(s,-5.047,h,2.262,1.197,gold)
}
function seventh(s,h){
 const {core:c,fine:f}=s
 origin(s,-9.551,7.199,PI)
 // The science department's solution to an arithmetic problem.
 c.turn(0,h-.031,0,2.142,1.961,.51,14,ink)
 c.turn(0,h+.469,0,1.546,1.871,.893,14,0xd7893c,BOARD)
 c.turn(0,h+1.347,0,1.736,1.736,.063,14,tart)
 for(let i=0;i<7;i++){
  const a=i*PI*2/7
  f.turn(1.279*sin(a),h+1.399,1.279*cos(a),.222,.177,.095,6,brass)
  f.box(.632*sin(a),h+1.43,.632*cos(a),.057,.018,.065,0xffca68)
 }
 muskoka(s,-13.047,h,5.211,1.036,red)
 muskoka(s,-13.414,h,7.236,1.473,patina)
}
export function roost(s,h){
 switch(s.b.id){
  case 'fm':return vinyl(s,h)
  case 'union':return glider(s,h)
  case 'lark':return clock(s,h)
  case 'press':return keys(s,h)
  case 'gannet':return laundry(s,h)
  case 'harvey':return laundry(s,h,true)
  case 'geology':return fossils(s,h)
  case 'till':return seventh(s,h)
  case 'common':return tarts(s,h)
  case 'aquatic':return earl(s,h,false)
  case 'botany':return earl(s,h,true)
 }
}
