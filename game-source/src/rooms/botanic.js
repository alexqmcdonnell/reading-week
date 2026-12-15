// Garden workshop and the old herbarium. Coiled copper feeds two display
// pots. Specimens are stacked between drying papers beneath the wing nuts.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,legs,cup,book,openBook,leaves,banker,table} from './home.js'
import {hands as S,object,wall,bookcase,reading,couch,staff} from './fixtures.js'
const {cos,sin,PI}=Math
const colours=[0xc34766,0xf19c56,0xf1dea7,0xb5618c,0xefc550,0xdf745e]
function vane(s,o){
 const h=o.h||2.696
 s.turn(0,h,0,.033,.032,s.overhead()-h,9,steel)
 s.turn(0,h-.077,0,.122,.14,.146,12,sea)
 s.turn(0,h-.106,0,.091,.092,.036,11,brass)
 const v=.723+s.rnd()*.513
 s.moving(0,h,0,(m,t,a)=>{m.rotation.y=a+v*t},q=>{
   for(let j=0;j<5;j++)q.at(0,0,tau*j/5,()=>{
     q.box(0,0,.591,.171,.038,.857,oak,WOOD)
     q.box(0,0,.133,.067,.042,.226,brass)
     q.box(0,0,.938,.173,.041,.044,brass)
   })
 })
}
function orchid(s,x,h,z,k,col){
 s.turn(x,h,z,.127*k,.173*k,.265*k,10,clay,STONE)
 s.turn(x,h+.238*k,z,.182*k,.182*k,.052*k,11,0xc46136)
 s.turn(x,h+.291*k,z,.157*k,.157*k,.003,10,walnut)
 for(let j=0;j<7;j++){
   const a=tau*j/7,b=.179+s.rnd()*.126
   const u=sin(a)*k,v=cos(a)*k
   const A=[x,h+.28*k,z],B=[x+b*u+.07*v,h+.398*k,z+b*v-.07*u],C=[x+b*1.344*u,h+.337*k,z+b*1.344*v],D=[x+b*u-.074*v,h+.392*k,z+b*v+.074*u]
   const c=j%2?spruce:moss
   s.q(A,B,C,D,c);s.q(A,D,C,B,c)
 }
 let p=[x,h+.291*k,z]
 for(let j=0;j<7;j++){
   const q=[x+(.061*sin(j*.77)+.12*cos(j*.37))*k,h+(.383+j*.107)*k,z+.028*cos(j)*k]
   s.pole(p,q,.009*k,moss,5)
   if(j>=3){
     const a=q[0]+(j%2?.063:-.053)*k,b=q[1],d=q[2]+.083*k
     s.pole(q,[a,b,d],.008*k,spruce,4)
     for(let i=0;i<5;i++){
       const t=i*tau/5,u=.051*sin(t)*k,v=.047*cos(t)*k
       // Two-sided folded petals. Geometry holds its colour in silhouette.
       const A=[a,b,d],B=[a+u+v*.67,b+v-u*.67,d+.008*k],C=[a+1.553*u,b+1.553*v,d-.019*k],D=[a+u-v*.67,b+v+u*.67,d+.017*k]
       s.q(A,B,C,D,col);s.q(A,D,C,B,col)
     }
     s.oval(a,b,d+.009*k,.026*k,.025*k,.019*k,honey,5)
   }
   p=q
 }
}
function orchids(s,o){
 const w=o.w||3.117,n=o.n||4
 table(s,{w,d:.833,h:.791,c:pine})
 for(let j=0;j<n;j++){
   const x=((j+.5)/n-.5)*(w-.101)
   const c=choice(s,colours)
   orchid(s,x,.792,.021,.821+s.rnd()*.454,c)
   s.box(x,.816,.304,.161,.062,.047,cream)
   s.line(x,.822,.338,.107,.011,spruce)
 }
}
function planting(s,o){
 const w=o.w||4.39,n=o.n||6,h=o.h||.736
 s.spot(0,.016,w*.691,1.11,.611)
 legs(s,0,.032,0,w,h-.359,1.013,.093,sea)
 for(const k of S)s.box(0,h-.207,k*.474,w,.353,.079,pine,WOOD)
 for(const k of S)s.box(k*(w*.5-.04),h-.211,0,.084,.357,.883,ash,WOOD)
 s.box(0,h-.14,0,w-.072,.137,.879,walnut,STONE)
 s.box(0,h-.358,0,w-.014,.133,.941,spruce,WOOD)
 for(let j=0;j<n;j++){
   const x=((j+.5)/n-.5)*w,k=.728+s.rnd()*.771
   leaves(s,x,h-.086,(j%2?-.099:.103),k,16,j%3===1||o.flowers)
   if(j%3===0){
     s.box(x,h+.121,.419,.04,.285,.023,oak)
     s.box(x,h+.256,.426,.184,.111,.027,cream)
     for(let i=0;i<2;i++)s.line(x,h+.278-i*.046,.448,.092+.024*i,.014,port)
   }
 }
 for(const j of S){
   s.box(0,h-.162,.539,w,.038,.017,copper)
   s.turn(j*(w/2-.151),h-.181,.537,.027,.028,.316,6,brass)
 }
}
function valve(s,x,h,z,r=.196,c=port){
 s.round(x,h,z,r,r*.825,c,16)
 s.round(x,h,z+.017,r,r*.817,c,16)
 for(let j=0;j<3;j++){
   const a=j*PI/3,dx=r*cos(a),dy=r*sin(a)
   s.bar(x-dx,h-dy,x+dx,h+dy,z,.032,.047,c)
 }
 s.round(x,h,z+.047,.056,0,steel,8)
}
function glasshouse(s,o){
 const w=3.117
 table(s,{w,d:1.047,c:oak,h:.856})
 s.box(0,.376,-.317,w-.147,.523,.364,spruce,WOOD)
 for(const k of S){
   const x=k*1.231
   s.turn(x,.051,-.239,.057,.055,2.128,8,copper)
   s.turn(x,.143,-.239,.074,.073,.115,8,brass)
   for(const v of [1.456,1.914])s.turn(x,v,-.239,.068,.068,.079,8,brass)
   s.pole([x,1.676,-.239],[x,1.676,-.047],.048,brass,7)
   valve(s,x,1.674,.014,.172)
   s.pole([x,2.078,-.239],[x*.52,2.078,-.239],.059,copper,7)
   s.pole([x*.52,2.078,-.239],[x*.52,2.078,.017],.055,copper,7)
   s.turn(x*.52,1.935,.017,.074,.049,.143,8,brass)
   orchid(s,x*.52,.859,.023,.887,k>0?0xe57859:0xeeb72b)
   s.moving(x*.52,1.917,.016,(m,t)=>{
     m.position.y=1.856-.306*((t*1.914+k*3.227+4)%1)
   },q=>{
     for(let i=0;i<4;i++)q.oval((i%2-.5)*.031,i*.087-.289,.041,.011,.024,.012,0x6bd3ea,5,.52)
   })
 }
 s.pole([-1.193,1.461,-.239],[1.193,1.461,-.239],.049,copper,8)
 s.round(0,1.461,-.144,.214,0,spruce,14)
 s.round(0,1.461,-.137,.189,0,cream,14)
 for(let j=-5;j<=5;j++){
   const t=j*.478
   s.bar(.144*sin(t),1.461+.144*cos(t),.178*sin(t),1.461+.178*cos(t),-.119,.017,.017,port)
 }
 s.bar(0,1.461,.106,1.523,-.103,.026,.026,ink)
}
function pipes(s,o){
 const w=o.w||5,z=.156
 s.box(0,1.053,-.104,w,2.046,.115,spruce,WOOD)
 for(let i=0;i<18;i++)s.box((i-8.5)*w/18,1.053,-.051,w/18-.024,1.968,.073,sea,WOOD)
 for(let j=0;j<3;j++){
   const y=.406+j*.591
   s.pole([-w*.464,y,z],[w*.463,y,z],.061,copper,8)
   for(let i=0;i<4;i++){
     const x=w*(i-1.5)*.25
     s.pole([x-.061,y,z],[x+.061,y,z],.078,brass,7)
     if(i%2===j%2)valve(s,x,y,z+.102,.149,j%2?port:navy)
   }
 }
 for(const k of S)s.turn(w*k*.464,.104,z,.082,.092,1.788,9,steel)
}
function pressed(s,o){
 const w=o.w||3.118,h=.83
 table(s,{w,h,d:1.158,c:oak})
 openBook(s,-w*.283,h,.124,1.344)
 banker(s,w*.381,h,-.193)
 for(let i=0;i<7;i++){
   s.box(0,h+.049*i+.037,0,.741,.041,.551,i%2?paper:ash,WOOD)
   if(i%2===1)for(let j=0;j<4;j++)s.oval((j-1.5)*.111,h+.049*i+.058,.231,.053,.008,.114,leaf,6)
 }
 for(let j=0;j<2;j++)s.box(0,h+.389,-.172+j*.344,.729,.048,.146,pine,WOOD)
 for(const x of S)for(const z of S){
   s.turn(x*.316,h+.027,z*.174,.013,.011,.474,7,steel)
   s.turn(x*.316,h+.408,z*.174,.032,.032,.044,7,brass)
   s.box(x*.316,h+.468,z*.174,.109,.019,.031,brass)
 }
 book(s,w*.319,h,.216,.363,.239,sea)
}
function glass(l){
 const {put,rug,lamp,plant,glow,resident}=l
 object(l,'glasshouse',-.246,.273,0,3.091,1.038,1.863,{},{kind:'plant',v:.071,y:1.356})
 object(l,'pipes',-.295,-5.581,0,4.756,.506,2.102,{w:4.743})
 wall(l,-.302,-10.348,0,'brand',4.227,1.583)
 rug(-.247,1.576,3.68,1.447,0,'tile',{c:tile,edge:spruce})
 glow(-.294,.271,2.143,3.968,1.163)
 staff(l,-.879,-.991,0,'garden assistant','Neve','The hose from 2004 still works if you sing to it.')
 for(const k of S){
   for(let j=0;j<3;j++){
     const x=k*(5.697+j*4.833)
     for(const u of S){
       const z=u*(j===1?4.187:4.598)
       object(l,'planting',x,z,E,5.491,.992,1.089,{w:5.513,n:7,flowers:!!j})
       lamp(x,z,2.415,4.672,'small',{c:ink})
     }
     put('vane',x,.042,0,{h:2.693})
     wall(l,x,-10.298,0,j===2?'flower':j===1?'lake':'glass',3.134,1.372)
     plant(x,9.061,0,1.914)
   }
   object(l,'orchids',k*6.112,-8.641,0,3.339,.781,.882,{n:4,w:3.334})
   object(l,'pipes',k*18.672,1.232,k>0?W:E,5.327,.583,2.101,{w:5.342})
   for(const j of [-7.641,7.744])plant(k*17.743,j,0,2.486,clay)
   resident('garden',k*9.197,-4.441,k<0?E:W,'horticulture')
 }
}
function herbarium(l){
 const {put,rug,lamp,plant,resident}=l
 object(l,'pressed',-5.741,4.339,0,3.547,1.134,.879,{w:3.541},{kind:'herbarium',y:1.228,v:.119})
 staff(l,-6.543,3.157,0,'curator','Joël','The oldest leaf in here spent a hundred years in a dictionary.')
 wall(l,-5.721,2.556,0,'brand',3.527,1.343,3.231)
 lamp(-5.946,4.921,2.605,5.48,'dome',{c:spruce})
 rug(-5.718,4.518,5.139,3.484,0,'woven',{c:port,edge:brass})
 for(let i=0;i<3;i++){
   const z=-7.058+i*3.066
   for(const k of S){
     object(l,'cardDesk',-7.367,z+k*.386,k===1?0:N,7.824,.763,1.263,{w:7.824,c:walnut})
   }
   lamp(-7.327,z,3.183,5.988,'tiered')
 }
 for(let j=0;j<3;j++){
   const z=-6.668+6.063*j
   object(l,'orchids',10.915,z,E,3.618,.758,.86,{w:3.613,n:4})
   reading(l,5.328,z,0,3.29,oak,j===1?'read':null)
   wall(l,13.382,z,W,j===2?'trees':j===1?'flower':'glass',3.44,1.706)
 }
 rug(0,0,4.148,17.913,0,'field',{c:spruce,edge:cream})
 put('pinboard',-9.623,9.313,N,{w:4.369,h:1.792})
 resident('think',-10.772,-2.343,0,'botanist')
 plant(-12.564,-8.417,0,2.371)
 plant(11.771,8.695,0,2.183)
}
function orchidRoom(l){
 const {put,rug,plant,lamp,glow}=l
 object(l,'orchids',2.964,-1.961,0,3.744,.836,.876,{w:3.759,n:5},{kind:'flower',v:.014,y:1.358})
 staff(l,2.141,-3.132,0,'grower','Dora','Most of ours are fragrant in the morning. I’m the opposite.')
 object(l,'planting',-5.937,-4.803,0,4.21,.999,.894,{w:4.239,n:5,flowers:true})
 object(l,'orchids',-5.975,-1.451,0,4.746,.814,.916,{w:4.743,n:6})
 object(l,'planting',-5.908,3.267,0,4.837,.994,.898,{w:4.798,n:6,flowers:true})
 object(l,'planting',3.933,-6.207,0,6.237,.991,.914,{w:6.247,n:7,flowers:true})
 object(l,'pipes',8.916,-2.644,W,4.232,.567,2.121,{w:4.237})
 couch(l,5.217,5.569,N,3.426,sea,'read','student')
 wall(l,5.001,7.342,N,'flower',3.54,1.622)
 wall(l,-5.13,-7.282,0,'brand',3.81,1.454)
 for(const k of S){
   plant(-8.793,6.714*k,0,2.053)
   plant(8.332,k*6.292,0,2.437)
   put('vane',-5.279,.143+k*3.859)
   lamp(4.026,k*3.389,2.472,4.914,'dome',{c:ink})
 }
 rug(3.018,-.77,4.071,1.615,0,'tile',{c:cream,edge:sea})
 glow(-5.794,-1.611,2.326,5.348)
 l.resident('garden',-6.164,2.315,N,'greenhouse club')
}
export const flowerArt={vane,planting,pipes,glasshouse,orchids,pressed}
export const flowerPlans={glass,botany:herbarium,orchid:orchidRoom}
