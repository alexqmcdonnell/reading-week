// From a hand-cranked apple press to the chipped blue jug students bring
// to the last climb of the day. All counters are built at working height.
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {E,N,W} from './objects.js'
import {choice,book,cup,bottle,leaves,legs,openBook} from './home.js'
import {steam,tart,bagel,jar,register,counter,espresso} from './pantry.js'
import {hands as S} from './fixtures.js'
const {sin,cos,max,min,floor,PI}=Math
export function cauldron(s,x,y,z,r,c=steel,contents=0xa34923){
 s.turn(x,y,z,r*.796,r,.336,12,c)
 s.turn(x,y+.291,z,r*1.05,r*1.05,.057,12,ink)
 s.turn(x,y+.311,z,r*1.04,r*1.04,.035,12,c)
 s.turn(x,y+.347,z,r*.928,r*.927,.002,12,contents)
 for(const k of S){
   s.pole([x+k*r*.953,y+.256,z],[x+k*r*1.293,y+.241,z],.03,ink,6)
   s.box(x+k*r*1.247,y+.246,z,.051,.051,.21,ink)
 }
 s.pole([x,y+.328,z],[x+r*.836,y+.646,z-.061],.026,ash,6,.032)
}
export function kettle(s,x,y,z,c=port){
 s.turn(x,y,z,.103,.116,.032,12,ink)
 s.oval(x,y+.133,z,.149,.131,.151,c,10)
 s.turn(x,y+.227,z,.107,.093,.038,12,brass)
 s.turn(x,y+.258,z,.038,.038,.037,8,ink)
 s.round(x,y+.261,z,.143,.128,walnut,15,FLATINK,0,0,PI)
 s.round(x,y+.261,z+.014,.143,.128,ink,15,FLATINK,0,0,PI)
 s.pole([x+.127,y+.134,z],[x+.243,y+.215,z+.028],.046,c,8,.032)
 s.pole([x+.242,y+.214,z+.028],[x+.254,y+.238,z+.028],.032,steel,7)
}
function mixer(s,x,h,z,col){
 s.cushion(x,h+.042,z,.449,.103,.381,col,FLATINK,.066)
 s.cushion(x-.17,h+.287,z,.121,.459,.241,col,FLATINK,.062)
 s.cushion(x,h+.478,z,.499,.159,.246,col,FLATINK,.069)
 s.cushion(x+.026,h+.459,z,.414,.039,.258,steel,FLATINK,.02)
 s.turn(x+.076,h+.068,z,.107,.157,.208,12,steel)
 s.turn(x+.076,h+.248,z,.16,.161,.029,12,cream)
 s.box(x+.076,h+.356,z,.026,.181,.026,ink)
 s.round(x-.126,h+.31,z+.134,.031,0,brass,8)
}
function tray(s,x,h,z,w,d,c=tile){
 s.box(x,h+.009,z,w,.02,d,c,STONE)
 for(const k of S)s.box(x,h+.025,z+k*d*.47,w,.025,.012,c)
}
function counterDay(s,o){
 const {food='tart',w=3.38,c=sea}=o,h=1.009
 counter(s,{c,w,h,top:ash})
 register(s,-w*.362,h,.011)
 const x=w*.314
 if(food==='tart'||food==='pie'||food==='bagel'){
   const pastry=food!=='bagel'
   if(pastry)mixer(s,x,h,-.106,food==='tart'?port:spruce)
   else{
     for(let i=0;i<3;i++){
       const a=x+(i-1)*.223
       s.turn(a,h,-.092,.091,.111,.041,8,oak)
       s.turn(a,h+.039,-.092,.017,.016,.479,6,brass)
       const n=2+floor(s.rnd()*4)
       for(let j=0;j<n;j++)bagel(s,a,h+.041+j*.07,-.092,.096)
     }
   }
   tray(s,-.123,h,.147,.991,.433,steel)
   for(let j=-1;j<=1;j++){
     const i=-.127+j*.292
     if(food==='pie'){
       s.turn(i,h+.024,.138,.118,.137,.052,12,0xeabc79)
       s.oval(i,h+.084,.138,.135,.042,.135,0xe58e43,9)
       for(let t=-1;t<=1;t++)s.box(i+t*.035,h+.121,.158,.009,.009,.082,oak)
     }else if(pastry)tart(s,i,h+.027,.122,.119)
     else bagel(s,i,h+.027,.126,.115)
   }
   if(pastry){
     s.pole([-.493,h+.038,-.122],[.216,h+.038,-.122],.021,walnut,7)
     s.pole([-.392,h+.064,-.122],[.093,h+.064,-.122],.071,ash,9)
   }
 }else if(food==='tea'){
   for(let j=-1;j<=1;j++)cup(s,j*.289,h,.212,j?sea:port,true)
   s.turn(.051,h,-.136,.261,.226,.047,10,oak)
   kettle(s,.051,h+.05,-.136,o.machine||port)
   steam(s,.296,h+.287,-.111)
   for(let j=-1;j<=1;j++)jar(s,x+j*.193,h,.08,j?sea:port)
   s.picture(.113,.558,.494,1.17,.511,'lake',brass)
 }else if(food==='syrup'||food==='honey'){
   tray(s,-.051,h,.04,1.235,.673,paper)
   for(let j=-3;j<=3;j++){
     const x=.154*j-.053
     if(food==='honey'){
       jar(s,x,h+.025,.126,honey)
       s.turn(x,h+.025,-.142,.064,.079,.297,8,clay)
       s.turn(x,h+.32,-.142,.067,.038,.049,8,brass)
       s.turn(x,h+.364,-.142,.03,.03,.042,8,ink)
     }else{
       s.box(x,h+.028,.075,.023,.015,.421,oak,WOOD)
       s.oval(x,h+.049,-.036,.061,.029,.139,j%2?copper:0xc27524,8)
       s.turn(x,h+.041,-.185,.041,.049,.029,8,brass)
     }
   }
   s.turn(x,h,-.057,.21,.159,.229,10,cream)
   s.pole([x,h+.218,-.057],[x-.138,h+.567,-.014],.023,pine,6)
   s.oval(x-.134,h+.562,-.011,.041,.062,.043,oak,7)
 }else if(food==='fish'){
   for(let j=-1;j<=1;j++){
     s.turn(.074+j*.194,h,.174,.085,.113,.158,7,cream)
     for(let i=-2;i<=2;i++)s.box(.074+j*.194+i*.028,h+.174+s.rnd()*.048,.173+sin(i)*.045,.027,.171,.029,honey)
   }
   for(let i=-1;i<=1;i++)bottle(s,x+i*.193,h,.184,!i?cream:i>0?port:honey)
 }else{
   for(let i=-2;i<=2;i++)bottle(s,i*.196,h,-.058,i%2?clay:0x98521a)
   for(let i=-2;i<=2;i++)s.turn(i*.2,h,.202,.051,.065,.146,10,0xdd8d22)
   crate(s,x,h,-.03,.579,.533,'apple',false)
 }
}
export function glaze(s,x,y,z,w,c=clay){
 for(const k of S)for(let i=0;i<3;i++){
   const edge=w*.5-.073
   const a=(edge-.182*i)*k
   s.round(x+a,y,z,.031+i*.011,0,i%2?cream:c,8,FLATINK,.32)
 }
}
function oven(s,o){
 const w=o.w||2.809,cl=o.c||clay
 s.spot(0,.15,w*.811,1.213,.637)
 s.box(0,.437,0,w,.829,1.251,walnut,WOOD)
 for(let i=-3;i<=3;i++){
   const x=w*i*.129
   s.box(x,.529,.64,w*.114,.447,.031,oak,WOOD)
   s.box(x,.606,.691,.103,.024,.034,brass)
 }
 s.box(0,.871,0,w+.117,.112,1.363,ash,WOOD)
 s.cushion(0,1.556,-.054,w-.149,1.274,1.114,cl,STONE,.24)
 const r=w*.268
 s.round(0,1.299,.513,r,0,ink,24,FLATINK,0,0,PI)
 s.box(0,1.118,.512,r*2,.364,.04,ink)
 for(let i=0;i<13;i++){
   const a=.01+i*PI/13,b=a+.22,r2=r+.136
   s.cut([r*cos(a),1.291+r*sin(a)],[r2*cos(a),1.291+r2*sin(a)],[r2*cos(b),1.291+r2*sin(b)],[r*cos(b),1.291+r*sin(b)],.558,.106,i%2?0xc47142:0xab5429,STONE)
 }
 s.turn(0,2.167,-.293,.324,.234,.365,11,ink)
 s.turn(0,2.496,-.293,.239,.234,s.b.ceiling-2.495,11,steel)
 for(const y of [2.441,2.663,s.b.ceiling-.196])s.turn(0,y,-.293,.251,.253,.051,11,brass)
 s.moving(0,.94,.564,(m,t)=>{
   m.scale.y=.956+.071*sin(t*8.943)+.093*sin(t*17.381)
 },q=>{
   for(let i=-5;i<=5;i++){
     const x=i*r*.14,h=.143+q.rnd()*.323
     q.cut([x-.091,.006],[x+.091,.008],[x+.039,h],null,0,.019,0xda4c16)
     q.q([x-.073,.039,.026],[x+.082,.034,.026],[x-.023,h*.787,.026],null,honey,FLATINK,null,.99)
   }
 })
 s.box(0,.969,.62,w*.729,.089,.347,ink)
 s.box(0,1.017,.682,w*.724,.034,.211,copper)
 for(let i=-2;i<=2;i++){
   const x=i*.237
   if(o.bagels)bagel(s,x,1.042,.681)
   else s.oval(x,1.128,.672,.104,.081,.109,0xe78a33,8,.16)
 }
 s.spot(0,1.032,1.118,1.334,.293,.049,true)
}
function steamer(s,o){
 const w=o.w||2.95,c=o.c||spruce
 counter(s,{w,c,h:.831,d:1.094})
 s.box(0,.842,0,w-.177,.068,.831,ink)
 for(let k=-1;k<=1;k++){
   const x=k*w*.302,h=.941
   s.turn(x,.868,0,.317,.309,.064,14,steel)
   s.turn(x,.921,0,.28,.278,.031,14,0xe3471e,FLATINK,0,true,.68)
   cauldron(s,x,h,0,.281,k?steel:copper,k?0x8b461e:honey)
   s.round(x,.681,.548,.086,0,ink,11)
   s.round(x,.681,.551,.064,0,steel,11)
   s.round(x,.725,.557,.017,0,port,7)
   if(!k)steam(s,x,h+.366,0,1.443)
 }
 s.box(0,2.204,-.043,w,.319,1.111,steel)
 s.box(0,2.047,.081,w+.061,.071,1.092,ink)
 s.box(0,2.003,.087,w*.797,.034,.667,cream,FLATINK,'fblrtu',1)
 s.box(0,(2.286+s.b.ceiling)/2,-.274,w*.776,s.b.ceiling-2.286,.514,ink)
}
export function barrel(s,x,y,z,r=.481,col=oak,top=true){
 const h=r*2.21
 s.turn(x,y,z,r*.861,r,h*.464,12,col,WOOD,0,false)
 s.turn(x,y+h*.462,z,r,r*.861,h*.538,12,col,WOOD,0,top)
 for(const u of [.032,.227,.736,.931]){
   const k=r*(.876+.271*min(u,1-u))
   s.turn(x,y+h*u,z,k+.022,k+.022,.054,12,ink,FLATINK,0,false)
 }
 s.spot(x,z,r*1.315,r*1.224,.641,y+.012)
}
function brewery(s,o){
 const n=o.n||3,r=o.r||.531
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*r*2.054
   barrel(s,x,.024,0,r,i%2?ash:oak)
   s.turn(x,r*2.225+.024,.05,.126,.118,.087,11,ink)
   s.turn(x,r*2.225+.109,.05,.12,.119,.04,11,brass)
   s.pole([x,r*1.196,r*.955],[x,r*1.196,r*1.191],.067,brass,7)
   s.turn(x,r*1.196-.125,r*1.197,.046,.057,.201,8,steel)
   s.box(x,r*1.196+.079,r*1.197,.24,.031,.039,port)
   s.round(x,r*1.567,r+.021,.1,0,cream,10)
 }
}
export function crate(s,x,y,z,w=.824,d=.621,food='apple',spot=true){
 if(spot)s.spot(x,z,w*.78,d*.76,.486)
 s.box(x,y+.036,z,w,.074,d,walnut,WOOD)
 for(const j of S){
   const X=x+j*(w/2-.036),Z=z+j*(d/2-.029)
   for(const k of S)s.box(X,y+.154,z+k*(d/2-.03),.068,.313,.063,oak,WOOD)
   for(let h=0;h<3;h++){
     s.box(x,y+.083+h*.082,Z,w,.067,.036,pine,WOOD)
     s.box(X,y+.078+h*.079,z,.037,.069,d,ash,WOOD)
   }
 }
 s.box(x,y+.104,z,w-.081,.127,d-.072,walnut,WOOD)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const a=x+(i-1.5)*(w-.074)*.249,k=z+(j-1)*(d-.082)*.341
   const r=min(.092,(w-.058)*.119),h=y+.208+s.rnd()*.078
   if(food==='apple'||food==='pear'){
     const col=food==='apple'?choice(s,[0xe74623,port,clay,0x9e2922,honey]):choice(s,[moss,0x9fbd52,0xc6a243])
     s.oval(a,h,k,r,r*.98,r,col,6)
     s.pole([a,h+.042,k],[a+.016,h+r+.029,k+.003],.008,walnut,4)
     s.q([a,h+r,k],[a+.018,h+r+.011,k+.033],[a-.023,h+r+.012,k+.014],null,moss)
   }else if(food==='egg')s.oval(a,h,k,.051,.073,.052,i%3?cream:0xdea869,7)
 }
}
function produce(s,o){
 const n=o.n||2
 for(let i=0;i<n;i++)crate(s,(i+.5-n/2)*.839,.032,0,.82,.633,i%2?'pear':o.food)
}
function still(s,o){
 const n=o.n||2
 for(let k=0;k<n;k++){
   const x=(k+.5-n/2)*1.73
   s.spot(x,0,1.065,1.201,.474)
   s.turn(x,.024,0,.672,.699,1.422,16,copper,STONE)
   s.turn(x,1.418,0,.7,.164,.513,16,0xba693d,STONE)
   s.turn(x,1.926,0,.146,.145,.332,12,brass)
   s.turn(x,2.201,0,.159,.159,.128,11,ink)
   s.pole([x,2.259,0],[x,2.259,-.76],.151,copper,9)
   s.turn(x,2.223,-.76,.138,.138,s.b.ceiling-2.214,11,brass)
   for(const h of [.192,1.043,1.303])s.turn(x,h,0,.716,.716,.058,16,ink,FLATINK,0,false)
   s.round(x,.794,.716,.184,0,ink,12)
   s.round(x,.794,.722,.143,0,cream,12)
   s.bar(x,.79,x+.069,.87,.743,.017,.012,port)
   s.pole([x,.499,.632],[x,.499,.882],.041,steel,8)
   s.box(x,.503,.877,.218,.041,.066,brass)
 }
}
export const houseArt={oven,steamer,counterDay,produce,brewery,still}
