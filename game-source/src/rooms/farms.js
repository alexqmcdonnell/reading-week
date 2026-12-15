// Tuck Harbour trade and farm implements. The sugar shed's brick lining
// and boiler are patched where heat and a few unlucky batches left marks.
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {E,N,W} from './objects.js'
import {choice,bottle,leaves,legs} from './home.js'
import {steam,tart,bagel,jar,register,counter} from './pantry.js'
import {crate,barrel,cauldron} from './cookhouse.js'
import {hands as S} from './fixtures.js'
const {sin,cos,max,min,sqrt,floor,PI}=Math
function press(s){
 // Mill cider press. The wheel lifts the iron screw to release the mat.
 s.spot(0,.11,1.643,1.232,.63)
 s.box(0,.277,0,2.481,.44,1.793,walnut,WOOD)
 s.box(0,.544,0,2.597,.097,1.853,oak,WOOD)
 for(const side of S){
   const x=.998*side
   s.box(x,1.451,0,.211,2.677,.544,pine,WOOD)
   s.box(x,1.446,.278,.076,2.596,.021,oak,WOOD)
   for(const h of [.276,.666,2.415,2.698]){
     s.box(x,h,0,.266,.062,.574,ink)
     s.round(x,h,.307,.045,0,brass,7)
   }
   s.pole([x,1.267,.013],[x,.494,.784],.06,walnut)
 }
 s.box(0,2.549,0,2.554,.273,.589,walnut,WOOD)
 s.box(0,2.632,0,.341,.249,.641,steel)
 s.turn(0,1.289,0,.081,.081,1.859,11,ink)
 for(let j=0;j<13;j++)s.turn(0,1.504+j*.081,0,.105,.095,.022,10,steel)
 barrel(s,0,.589,0,.609,oak)
 s.turn(0,1.853,0,.511,.52,.102,14,walnut)
 s.turn(0,1.953,0,.327,.082,.091,12,steel)
 s.pole([0,.631,.558],[0,.631,1.062],.041,copper,8)
 s.turn(0,.427,1.056,.037,.037,.213,7,brass)
 s.turn(0,.039,1.078,.171,.213,.332,12,steel)
 s.turn(0,.369,1.078,.198,.201,.008,12,0xf19726)
 s.moving(0,2.524,.431,(m,t)=>{m.rotation.z=.823*sin(t*.364)},q=>{
   q.round(0,0,0,.491,.44,0xab4433,29)
   q.round(0,0,.023,.48,.435,0xd4583f,29)
   for(let j=0;j<3;j++){
     const a=j*PI/3,x=.46*cos(a),h=.46*sin(a)
     q.bar(-x,-h,x,h,.019,.039,.045,ink)
   }
   q.round(0,0,.061,.115,0,brass,10)
   q.oval(.47,0,.102,.071,.071,.113,walnut,7)
 })
}
function evaporator(s){
 s.spot(0,.127,2.072,1.356,.632)
 s.box(0,.45,0,3.718,.853,1.41,0x73352b,STONE)
 for(let row=0;row<6;row++){
   for(let col=0;col<12;col++){
     const x=(col-5.5+.23*(row%2))*.297
     s.box(x,.108+row*.134,.721,.289,.124,.052,choice(s,[0x943e29,0xac5133,0x8c3924,0xa34d31]),STONE)
   }
 }
 s.box(0,.911,0,3.874,.132,1.533,ink)
 s.box(0,1.098,0,3.739,.244,1.439,steel)
 s.box(0,1.218,0,3.654,.046,1.317,0xef9936,FLATINK,'t',.477)
 for(let j=-3;j<=3;j++){
   s.box(j*.427,1.242,j%2?.101:-.101,.063,.063,1.129,steel)
   for(let i=0;i<6;i++){
     const x=j*.427+.127,h=1.246+s.rnd()*.008,z=(i-2.5)*.188
     s.oval(x,h,z,.083,.02,.061,0xffbf4d,5,.33)
   }
 }
 for(const k of S){
   s.turn(k*1.32,1.229,-.578,.159,.153,s.b.ceiling-1.222,11,ink)
   s.turn(k*1.32,2.084,-.578,.161,.163,.062,12,brass)
   s.box(.813*k,.456,.753,1.216,.591,.066,ink)
   s.box(.813*k,.491,.798,1.039,.399,.044,0xe04f1b,FLATINK,'f',1)
   for(let j=-3;j<=3;j++)s.box(.813*k+j*.14,.479,.826,.046,.443,.028,dark)
   s.box(.813*k,.181,.873,.868,.047,.052,copper)
   steam(s,.709*k,1.255,.201,1.799)
 }
 s.box(0,2.551,-.044,3.745,.211,1.623,copper)
 s.box(0,2.706,-.157,3.111,.131,1.282,copper)
 s.box(0,2.79,-.25,2.455,.093,1.061,brass)
 s.box(0,(2.835+s.b.ceiling)*.5,-.298,1.811,s.b.ceiling-2.827,.914,steel)
 s.spot(0,.841,1.423,1.233,.217,.052,true)
}
function pails(s,o){
 const n=o.n||6
 s.box(0,1.186,-.062,n*.551,2.241,.086,oak,WOOD)
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*.533
   s.box(x,1.191,0,.511,2.193,.081,i%2?pine:ash,WOOD)
   const y=1.114+s.rnd()*.581
   s.pole([x,y,.023],[x,y,.199],.024,steel,6)
   s.turn(x,y-.685,.297,.147,.191,.451,10,steel)
   s.turn(x,y-.256,.297,.197,.199,.035,10,cream)
   s.turn(x,y-.22,.297,.188,.188,.002,10,ink)
   s.round(x,y-.209,.249,.205,.191,ink,14,FLATINK,0,0,PI)
 }
}
function booth(s,o){
 const w=o.w||4.49,c=o.c||port,n=13
 for(const k of S){
   const x=k*(w/2-.044)
   s.box(x,1.359,-1.243,.106,2.644,.117,walnut,WOOD)
   s.box(x,1.267,.041,.097,2.521,.096,oak,WOOD)
   s.pole([x,2.384,.06],[x,2.772,-1.491],.053,walnut,6)
   s.pole([x,1.866,.034],[x,2.509,-.585],.029,walnut)
 }
 s.box(0,2.358,.067,w,.079,.094,oak,WOOD)
 s.box(0,2.689,-1.226,w,.081,.103,walnut,WOOD)
 s.box(0,1.131,-1.262,w,.862,.096,c,WOOD)
 for(let j=0;j<n;j++){
   const a=w*(j/n-.5),b=w*((j+1)/n-.5),col=j%2?cream:c
   const A=[a,2.331,.449],B=[b,2.331,.449],C=[b,2.843,-1.763],D=[a,2.843,-1.763]
   s.q(A,B,C,D,col,LINEN)
   s.q(D,C,B,A,col,LINEN)
   s.box((a+b)*.5,2.248,.442,b-a,.179,.033,col,LINEN)
   s.round((a+b)*.5,2.162,.461,(b-a)*.5,0,col,10,LINEN,0,PI,tau)
 }
 s.picture(0,2.519,.551,w*.472,.751,o.id||'brand',walnut,.319)
}
export function fish(s,x,h,z,k=1,c=sea){
 s.oval(x,h,z,.239*k,.081*k,.076*k,c,8)
 s.oval(x,h-.036*k,z,.161*k,.05*k,.076*k,0xc5bc94,8)
 s.cut([x+.193*k,h],[x+.361*k,h-.103*k],[x+.314*k,h],[x+.361*k,h+.108*k],z,.035,c)
 s.cut([x-.022*k,h+.041*k],[x+.092*k,h+.046*k],[x+.04*k,h+.123*k],null,z,.032,c)
 s.round(x-.152*k,h+.013*k,z+.065*k,.026*k,0,cream,8)
 s.round(x-.156*k,h+.011*k,z+.069*k,.014*k,0,ink,6)
}
function scale(s){
 const w=3.057
 counter(s,{w,c:navy})
 s.box(-.736,1.089,0,1.36,.142,.709,steel)
 for(let j=0;j<28;j++){
   s.oval(-.754+(s.rnd()-.5)*1.219,1.178,(s.rnd()-.5)*.601,.087,.042,.079,j%3?tile:paper,5)
 }
 for(let j=0;j<3;j++)fish(s,-.741,1.246,.223-j*.216,1.427,j%2?steel:spruce)
 s.turn(.682,1.018,0,.309,.243,.137,11,ink)
 s.turn(.682,1.147,0,.099,.079,.377,9,port)
 const x=.68,y=1.557
 s.round(x,y,.069,.286,0,port,22)
 s.round(x,y,.103,.249,0,cream,22)
 for(let j=-9;j<=9;j++){
   const a=j*.266
   s.bar(x+.18*sin(a),y+.18*cos(a),x+.232*sin(a),y+.232*cos(a),.136,j%3?.008:.021,.016,ink)
 }
 s.moving(x,y,.166,(m,t)=>{m.rotation.z=.163+.016*sin(t*4.71)},q=>q.bar(0,-.067,0,.201,0,.024,.028,port))
 s.turn(x,1.816,0,.056,.056,.14,10,ink)
 s.turn(x,1.954,0,.171,.32,.081,11,brass)
 fish(s,x,2.139,0,.983,steel)
}
function eggs(s){
 counter(s,{w:2.892,h:.864,c:moss})
 for(let i=-1;i<=1;i++)crate(s,i*.902,.864,.028,.849,.621,'egg',false)
}
function hen(s,x,y,z,col){
 s.oval(x,y+.289,z,.291,.277,.311,col,9)
 s.oval(x-.186,y+.288,z+.184,.199,.166,.096,col===cream?0xebc387:0x773226,8)
 s.oval(x+.119,y+.535,z+.177,.149,.174,.142,col,9)
 for(let i=0;i<3;i++)s.oval(x+.108,y+.707-.019*i,z+.202-.058*i,.047,.069,.046,port,6)
 for(const k of S)s.oval(x+.111+k*.088,y+.57,z+.282,.024,.029,.022,ink,7)
 s.pole([x+.128,y+.516,z+.247],[x+.166,y+.489,z+.411],.077,honey,7,.005)
 s.oval(x+.149,y+.405,z+.306,.048,.078,.036,port,6)
 for(let i=0;i<4;i++)s.pole([x-.133,y+.31,z-.154],[x-.274+i*.033,y+.474+i*.039,z-.427],.061,col===cream?walnut:ink,6,.017)
}
function nesting(s,o){
 const w=o.w||3.23,n=o.n||4
 s.spot(0,.1,w*.678,.812)
 s.box(0,.812,-.417,w,1.618,.073,walnut,WOOD)
 for(let i=0;i<=n;i++)s.box((i/n-.5)*w,.807,0,.077,1.612,.919,oak,WOOD)
 for(let j=0;j<2;j++){
   const h=.096+j*.792
   s.box(0,h,0,w,.067,.942,pine,WOOD)
   s.box(0,h+.11,.458,w,.213,.063,oak,WOOD)
   for(let i=0;i<n;i++){
     const x=((i+.5)/n-.5)*w
     s.turn(x,h+.044,.053,.241,.321,.143,9,0xc99d36,LINEN)
     for(let q=0;q<13;q++){
       const a=q*tau/13,u=sin(a),v=cos(a)
       s.pole([x+.15*u,h+.047,.05+.15*v],[x+.35*u,h+.222,.05+.332*v],.015,0xe8b75e,3)
     }
     if((i+j)%3!==0){
       for(let k=-1;k<=1;k++)s.oval(x+k*.139,h+.186,.118,.047,.072,.048,cream,7)
     }else{
       const drift=s.rnd()*5
       s.moving(x,h+.107,.029,(mesh,t,r)=>{
         mesh.rotation.y=r+.33*sin(t*1.667+drift)
         mesh.rotation.x=.02+.096*max(0,sin(t*5.497+drift))**4
       },q=>hen(q,0,0,0,i%3?0xb85e39:cream))
     }
   }
 }
 s.box(0,1.709,0,w+.095,.071,1.02,pine,WOOD)
}
function hives(s,o){
 const n=o.n||3,r=o.r||1
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*1.241
   s.spot(x,0,.689,.774)
   legs(s,x,.029,0,.796,.247,.796,.089,walnut)
   for(let j=0;j<4;j++){
     const h=.36+j*.248
     s.box(x,h,0,.793,.236,.793,[spruce,cream,honey,cream][(i+j)%4],WOOD)
     s.box(x,h+.012,.401,.243,.037,.033,walnut)
     s.box(x,h+.037,.409,.261,.036,.049,oak)
   }
   s.box(x,1.264,0,.882,.079,.877,ink)
   s.box(x,.247,.42,.776,.059,.152,oak)
   s.box(x,.291,.401,.58,.031,.024,ink)
 }
 // A few bees loop above the demonstration hives.
 s.moving(0,1.507,.106,(m,t,b)=>{
   m.rotation.y=b+.429*sin(t*2.341)
   m.position.y=1.524+.136*sin(t*4.673)
 },q=>{
   for(let j=0;j<9;j++){
     const x=(q.rnd()-.5)*(n*1.049),h=.35*q.rnd(),z=(q.rnd()-.5)*.871
     q.oval(x,h,z,.043,.028,.029,honey,5)
     q.oval(x-.016,h,z,.016,.031,.03,ink,5)
     q.oval(x-.013,h+.032,z,.019,.031,.026,cream,5)
   }
 })
}
export const farmArt={press,evaporator,pails,booth,scale,eggs,nesting,hives}
