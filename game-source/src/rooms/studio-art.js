// Colour, music, paper kites. A single key shape repeats beneath the great
// pipes of The Hush and on the practice upright in Stone House.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,legs,book,cup,table,openBook,banker} from './home.js'
import {counter,register} from './pantry.js'
import {hands as S} from './fixtures.js'
const {sin,cos,PI,floor,min,max,abs}=Math
function sleeves(s,x,h,z,c){
 s.box(x,h,z,.351,.347,.038,c,LINEN)
 s.round(x,h,z+.027,.149,0,ink,14)
 s.round(x,h,z+.031,.12,.094,brass,14)
 s.round(x,h,z+.035,.049,0,c,9)
 s.round(x,h,z+.041,.009,0,cream,6)
 s.panel(x-.08,h+.147,z+.044,.164,.026,cream)
}
function vinyl(s,o){
 const n=o.n||4,w=n*.882
 s.spot(0,.05,w*.728,.611)
 s.box(0,.434,0,w,.811,.857,walnut,WOOD)
 s.box(0,.838,0,w,.152,.931,oak,WOOD)
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*.879
   for(const k of S){
     const X=x+k*.197
     s.box(X,.913,.015,.391,.188,.659,ink,LINEN)
     for(let q=0;q<5;q++)sleeves(s,X,1.028-.039*q,-.233+.102*q,choice(s))
   }
   s.box(x,.817,.452,.317,.114,.026,brass)
   s.line(x,.816,.473,.22,.064,cream)
 }
}
function stereo(s,o){
 const w=o.w||2.937,h=.99
 counter(s,{w,d:.989,h,c:oak,top:walnut})
 s.box(0,h+.076,.022,1.037,.153,.699,ink)
 s.box(0,h+.171,.028,1.042,.046,.706,steel)
 s.moving(-.089,h+.229,.033,(m,t,r)=>{m.rotation.y=r-t*3.59},q=>{
   q.turn(0,-.034,0,.321,.321,.039,27,ink)
   q.turn(0,.004,0,.305,.305,.005,27,0x283541)
   q.turn(0,.009,0,.257,.257,.003,27,0x1f1822)
   q.turn(0,.012,0,.111,.111,.007,18,port)
   q.turn(0,.019,0,.024,.018,.038,9,brass)
   q.box(.061,.021,.022,.062,.009,.034,cream)
 })
 s.turn(.358,h+.191,-.194,.071,.071,.111,9,ink)
 s.pole([.358,h+.301,-.193],[.144,h+.288,.109],.021,ink,7)
 s.box(.132,h+.283,.11,.061,.061,.117,walnut)
 for(let i=0;i<5;i++)s.round(.296+i*.047,h+.117,.379,.016,0,i%2?port:honey,6,FLATINK,.56)
 for(const k of S){
   const x=k*w*.364
   s.box(x,h+.308,.058,.412,.624,.437,walnut,WOOD)
   s.box(x,h+.304,.269,.371,.574,.052,ink,LINEN)
   for(const [v,r] of [[.209,.154],[.474,.089]]){
     s.round(x,h+v,.306,r,0,steel,13)
     s.round(x,h+v,.321,r*.873,0,ink,13)
     s.round(x,h+v,.327,r*.409,0,copper,11)
   }
 }
 s.picture(0,.522,.527,1.115,.532,'tunes',brass)
}
function organ(s,o){
 const full=!!o.full,w=full?3.896:2.449,c=o.c||walnut
 s.spot(0,0,w*.692,.978,.477)
 s.box(0,.702,-.196,w,1.341,.669,c,WOOD)
 s.box(0,.121,-.098,w+.091,.188,.883,oak,WOOD)
 for(const k of S){
   s.box(k*(w/2-.091),.702,.133,.188,1.343,.688,c,WOOD)
   s.box(k*(w/2-.091),1.357,.137,.245,.117,.687,oak,WOOD)
   s.line(k*(w/2-.079),.839,.484,.092,.979,brass)
 }
 const n=full?40:31,v=full?2:1
 for(let j=0;j<v;j++){
   const y=.823+j*.153,z=.32-j*.201,a=w*.796/n
   s.box(0,y-.053,z,w*.819,.104,.471,walnut,WOOD)
   for(let i=0;i<n;i++){
     const x=a*(i+.5-n*.5)
     s.box(x,y+.032,z,a-.006,.061,.376,cream)
     if(i%7!==2&&i%7!==6&&i<n-1)s.box(x+a*.476,y+.071,z-.063,a*.581,.078,.226,ink)
   }
   s.box(0,y+.063,z-.179,w*.806,.037,.036,port,LINEN)
 }
 s.box(0,1.339,-.202,w+.143,.078,.723,oak,WOOD)
 s.box(0,1.511,-.212,.852,.38,.061,oak,WOOD)
 for(const k of S){
   s.panel(k*.173,1.561,-.151,.326,.435,cream)
   for(let j=0;j<9;j++)s.panel(k*.173,1.429+.032*j,-.14,.27,.009,ink)
 }
 for(let j=-1;j<=1;j++)s.box(j*.19,.114,.429,.096,.058,.299,brass)
 if(!full)return
 s.box(0,2.561,-.557,3.761,2.636,.192,port,LINEN)
 for(let j=-9;j<=9;j++){
   const x=j*.181,h=1.963+.572*cos(.643*j)
   s.turn(x,1.296,-.341,.066,.089,.497,9,copper)
   s.turn(x,1.789,-.341,.088,.088,h-.321,9,brass)
   s.turn(x,1.835,-.341,.091,.091,.067,9,copper)
   s.turn(x,1.425+h,-.341,.097,.097,.064,9,cream)
   s.line(x,1.969,-.261,.087,.119,ink)
 }
 for(const k of S){
   s.box(k*1.869,2.729,-.384,.193,2.689,.527,oak,WOOD)
   s.box(k*1.869,3.889,-.361,.243,.242,.633,brass)
 }
}
function pew(s,o){
 const w=o.w||3.037
 s.spot(0,.016,w*.688,.59)
 s.box(0,.432,0,w,.108,.509,oak,WOOD)
 s.box(0,.756,-.23,w,.599,.106,pine,WOOD)
 s.box(0,1.036,-.23,w,.079,.123,walnut,WOOD)
 for(const k of S){
   const x=k*(w*.5-.108)
   s.box(x,.371,0,.126,.674,.643,walnut,WOOD)
   s.box(x,.693,.032,.156,.071,.697,oak,WOOD)
   s.round(x,.639,.381,.061,0,brass,9)
 }
 s.box(0,.714,-.348,w-.413,.098,.119,oak,WOOD)
 for(let k=0;k<3;k++)s.box((k-1)*w*.27,.783,-.301,.227,.243,.049,port,LINEN)
}
function easel(s,o){
 const w=o.w||1.493,h=w*.774,y=o.y||1.638
 s.spot(0,.014,w*.729,.748,.492)
 for(const k of S){
   s.pole([k*w*.372,.041,.126],[k*w*.288,y-.149,.076],.032,oak,6)
   s.pole([k*w*.351,.042,-.397],[k*w*.284,y-.136,-.061],.031,oak,6)
 }
 s.box(0,y*.78,0,.087,y*1.496,.082,oak,WOOD)
 s.box(0,y,.072,w+.098,h+.128,.123,walnut,WOOD)
 s.picture(0,y,.147,w,h,o.id||'lake',null,.128)
 s.box(0,y+h*.52,.067,.316,.126,.218,oak,WOOD)
 s.box(0,y-h*.523-.041,.144,w+.24,.089,.326,ash,WOOD)
 for(const k of [-1,0,1]){
   const x=w*.277+k*.146
   s.turn(x,y-h*.516,.228,.056,.058,.117,8,k===1?honey:k<0?port:navy)
   s.pole([x,y-h*.521,.231],[x-.076,y-h*.516+.317,.254],.009,walnut,5)
 }
}
function paintbench(s,o){
 const w=o.w||3.037,h=.827
 table(s,{w,h,d:.964,c:pine})
 const x=w*.301
 openBook(s,-x,h,.076,1.137)
 s.oval(0,h+.033,.038,.381,.03,.211,ash,11)
 for(let j=0;j<8;j++){
   const a=j*tau/8
   s.oval(.271*cos(a),h+.061,.061+.119*sin(a),.052,.019,.031,choice(s),7)
 }
 for(const k of [-1,0,1]){
   const u=x+k*.194,c=choice(s)
   s.turn(u,h,-.13,.084,.092,.194,9,cream)
   s.turn(u,h+.185,-.13,.093,.093,.031,9,c)
   s.turn(u,h+.214,-.13,.079,.081,.008,9,walnut)
   for(let j=0;j<3;j++){
     const v=u+(j-1)*.083
     s.pole([u,h+.181,-.13],[v,h+.4,-.119],.009,ash,5)
     s.pole([v,h+.399,-.119],[v,h+.469,-.113],.019,c,6,.008)
   }
 }
 for(let j=-2;j<=2;j++)s.box(.172*j,h+.031,-.33,.083,.059,.134,choice(s))
}
function kite(s,o){
 const h=o.h||2.412,k=o.k||.948,c=o.c||port
 s.pole([0,s.overhead(),0],[0,h+.532*k,0],.008,ink,4)
 const phase=s.rnd()*4
 s.moving(0,h,0,(m,t,a)=>{
   m.rotation.y=a+.278*sin(t*.741+phase)
   m.rotation.z=.101*sin(t*1.263+phase)
   m.rotation.x=.136*cos(t*1.74+phase)
 },q=>{
   const A=[0,k*.531,0],B=[k*.557,0,0],C=[0,-k*.813,.007],D=[-k*.557,0,0],H=[0,0,k*.132]
   for(const [p,v,col] of [[A,B,c],[B,C,cream],[C,D,navy],[D,A,honey]]){
     q.q(v,p,H,null,col,LINEN);q.q(p,v,H,null,col,LINEN)
     q.pole(p,v,.011,ash,5);q.pole(p,H,.007,ash,4)
   }
   q.round(0,0,k*.133,.104*k,0,honey,9)
   q.round(0,0,k*.141,.068*k,0,port,9)
   let p=C
   for(let j=0;j<7;j++){
     const x=.136*sin(.877*j),Y=-k*(.879+j*.131)
     const v=[x,Y,.032+j*.039]
     q.pole(p,v,.007,oak,4)
     if(j%2===1){
       for(const t of S){
         const a=[x+.129*t,Y+.047,v[2]],b=[x+.119*t,Y-.061,v[2]]
         q.q(a,b,v,null,port,LINEN);q.q(b,a,v,null,port,LINEN)
       }
     }
     p=v
   }
 })
}
function linebench(s,o){
 const w=o.w||3.442,h=.838
 table(s,{w,h,d:1.072,c:pine})
 for(let i=-3;i<=3;i++){
   const x=i*w*.114,c=[navy,sea,port,cream,honey,clay,moss][i+3]
   s.turn(x,h,0,.093,.094,.237,10,c,LINEN)
   for(const k of S)s.turn(x,h+.109+.108*k,0,.126,.125,.033,9,oak,WOOD)
   s.turn(x,h+.241,0,.036,.037,.067,7,ash)
   s.pole([x,h+.114,.061],[x+.218,h+.017,.341],.006,c,4)
 }
}
export const studioArt={vinyl,stereo,organ,pew,easel,paintbench,kite,linebench}
