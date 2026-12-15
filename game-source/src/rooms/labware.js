// Glassware, igneous rocks, fly-fishing specimens, telescope floor inlay.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,legs,cup,book,openBook,leaves,banker,table} from './home.js'
import {hands as S,object,wall,bookcase,reading,couch,staff} from './fixtures.js'
import {fish} from './farms.js'
import {moonDial} from './meridian.js'
import {counter} from './pantry.js'
const {cos,sin,PI,min,max}=Math
const amethyst=0x886eaf,outcrop=[0x635149,0x88766c,0x574347,0x958a82,0x647575]
function chip(s,x,y,z,r,col){
 const n=7,q=[]
 for(let j=0;j<n;j++){
   const a=j*tau/n,v=sin(a)*r,b=cos(a)*r,k=.39+s.rnd()*.41
   q.push([[x+v,y,z+b],[x+v*(k+.31),y+r*(.25+s.rnd()*.28),z+b*(k+.31)],[x+v*k*.78,y+r*(.6+s.rnd()*.35),z+b*k*.78]])
 }
 const p=[x+r*.113,y+r*.944,z-r*.083]
 for(let j=0;j<n;j++){
   const a=q[j],b=q[(j+1)%n]
   s.q(a[0],b[0],b[1],a[1],col,STONE)
   s.q(a[1],b[1],b[2],a[2],col,STONE)
   s.q(a[2],b[2],p,null,col,STONE)
 }
}
function quartz(s,x,h,z,r,col=amethyst){
 chip(s,x,h,z,.741*r,0x675b55)
 for(let i=0;i<11;i++){
   const a=i*2.41,k=r*(.171+s.rnd()*.411),rr=r*(.075+s.rnd()*.092)
   const dx=cos(a)*k,dz=sin(a)*k
   const A=[x+dx*.694,h+r*.197,z+dz*.694],B=[x+dx,h+r*(.733+s.rnd()*.642),z+dz],C=[B[0]+dx*.178,B[1]+rr*1.581,B[2]+dz*.178]
   s.pole(A,B,rr,col,6,rr,.161)
   s.pole(B,C,rr+.0007,choice(s,[0xd4c0ef,0xafacd8,col,col]),6,.001,.362)
 }
}
function mineral(s,o){
 const r=o.r||.812
 s.spot(0,.01,r*1.44,r*1.34,.68)
 s.box(0,.398,0,r*1.576,.721,r*1.577,ink,STONE)
 s.box(0,.768,0,r*1.776,.079,r*1.777,oak,WOOD)
 s.picture(0,.509,r*.797,min(r*1.152,1.496),r*.428,'atlas',null)
 if(o.raw)chip(s,0,.819,0,r*.828,choice(s,outcrop))
 else quartz(s,0,.819,0,r,o.c||amethyst)
}
function geologyBench(s,o){
 const w=o.w||3.409,h=.833
 table(s,{w,d:1.246,h,c:oak})
 s.box(0,h+.029,0,w-.357,.049,.962,walnut,WOOD)
 for(let j=-2;j<=2;j++){
   const x=j*(w-.459)*.194,c=choice(s,outcrop)
   s.box(x,h+.066,0,w*.152,.028,.842,cream)
   if(j===0)quartz(s,0,h+.081,0,.34)
   else chip(s,x,h+.081,.009,.166+s.rnd()*.098,c)
   s.box(x,h+.083,.31,.226,.011,.103,navy)
   for(const a of S)s.box(x,h+.091,.311+.022*a,a>0?.132:.161,.003,.016,cream)
 }
}
function flask(s,x,y,z,v,c){
 s.turn(x,y,z,.09*v,.089*v,v*.054,11,c)
 s.turn(x,y+v*.053,z,.089*v,.045*v,v*.111,11,c)
 s.turn(x,y+v*.162,z,.048*v,.026*v,v*.063,11,tile)
 s.turn(x,y+v*.219,z,.024*v,.024*v,v*.101,8,paper)
 s.turn(x,y+v*.313,z,.031*v,.031*v,v*.021,8,steel)
 for(let i=0;i<3;i++)s.line(x,y+v*(.097+i*.024),z+v*(.083-i*.011),v*.047,v*.008,cream)
}
function scope(s,x,y,z,c){
 s.cushion(x,y+.041,z,.319,.065,.416,c,FLATINK,.032)
 s.box(x,y+.153,z-.139,.121,.344,.057,steel)
 s.box(x,y+.245,z,.373,.031,.292,navy)
 s.box(x,y+.269,z,.127,.018,.061,cream)
 s.pole([x,y+.269,z-.139],[x,y+.545,z-.12],.041,ink,8)
 s.pole([x,y+.547,z-.123],[x,y+.763,z+.109],.068,c,11)
 s.pole([x,y+.732,z+.083],[x,y+.844,z+.177],.054,ink,9)
 s.pole([x,y+.637,z+.021],[x,y+.423,z+.016],.089,sea,10)
 for(const k of S){
   s.turn(x+k*.041,y+.327,z+.016,.027,.027,.131,7,steel)
   s.pole([x+k*.021,y+.364,z-.133],[x+k*.121,y+.364,z-.133],.053,brass,8)
 }
}
function lab(s,o){
 const w=o.w||3.981,h=.874
 counter(s,{w,d:1.122,h,c:o.c||sea,top:ink})
 scope(s,-w*.283,h,-.059,cream)
 const x=.276*w
 s.box(x,h+.059,0,w*.251,.11,.329,oak,WOOD)
 s.box(x,h+.203,0,w*.251,.029,.321,ash,WOOD)
 for(let i=-2;i<=2;i++){
   const X=x+w*.043*i
   s.turn(X,h+.211,0,.047,.046,.138,9,choice(s,[clay,sea,spruce,amethyst]))
   s.turn(X,h+.345,0,.047,.047,.102,9,tile)
   s.turn(X,h+.442,0,.042,.038,.048,8,oak)
 }
 openBook(s,-.39,h,.265,.962)
 for(const j of S)flask(s,.001+j*.151,h,-.142,1.461,j>0?port:0x2e9db0)
 if(o.live){
   s.moving(.001,h+.531,-.154,(m,t)=>{
     m.rotation.y=.433*sin(t*2.47)
     m.position.y=h+.614+.052*sin(t*5.71)
   },q=>{
     for(let j=0;j<13;j++)q.oval(.223*sin(j),.031*j,.059*cos(j),.008+.004*(j%3),.018,.018,j%2?0x85d6cb:honey,5,.318)
   })
 }
}
function hood(s,o){
 const w=o.w||3.442
 counter(s,{w,d:1.194,h:.833,c:spruce,top:ink})
 s.box(0,1.606,-.454,w,1.559,.127,sea,TILE)
 for(const k of S)s.box(k*(w*.5-.027),1.672,0,.078,1.712,1.201,cream)
 for(let j=0;j<8;j++)flask(s,(j-3.5)*w*.106,.833,.027+.118*sin(j+4),.814+s.rnd()*.893,choice(s))
 s.box(0,2.311,0,w,.251,1.226,ink)
 s.box(0,2.489,0,w-.371,.116,.944,steel)
 s.box(0,2.168,.151,w*.779,.037,.489,0xe4fbff,FLATINK,'fblrtu',.989)
 for(const k of S)s.turn(w*.314*k,2.328,-.248,.241,.235,s.b.ceiling-2.293,9,steel)
}
function aquarium(s,o){
 const w=o.w||4.43,d=o.d||1.256,h=o.y||.688,top=o.top||2.261
 const edge=Math.min(.117,w/24)
 s.spot(0,.019,w*.713,.851,.612)
 counter(s,{w,d,h,c:navy,top:steel})
 const W=w*.5,D=d*.5,H=(top+h)*.5
 s.box(0,H,-D+.061,w-.084,top-h,.102,0x144456,FLATINK,'fblrtu',.271)
 for(let j=0;j<12;j++)s.panel(0,h+(top-h)*(j+.5)/12,-D+.122,w-.089,(top-h)/12+.002,0x28505a+j*0x030505,FLATINK,.176)
 s.box(0,h+.056,0,w-.117,.087,d-.141,0xc9ac7b,STONE)
 for(const k of S){
   s.box(k*(W-edge*.5),H,0,edge,top-h,d,sea,WOOD)
   s.box(k*(W-edge*.5),H,D,.113,top-h,.076,steel)
 }
 s.box(0,top,0,w+.047,.223,d+.067,navy,WOOD)
 s.box(0,top-.083,D,w+.033,.068,.089,steel)
 s.box(0,top-.119,0,w*.924,.041,d*.777,0xd5faff,FLATINK,'fblrtu',.911)
 // Water glints along the line of the old glass, leaving its face open.
 for(let j=-1;j<=1;j++)s.box(0,top-.224+.021*j,-.082,w-.062,.009,d-.147,0x479797,FLATINK,'fblr',.237)
 for(let j=0;j<8;j++){
   const x=((j+.5)/8-.5)*w*.937
   chip(s,x,h+.079,.218*sin(3*j),.097+.12*s.rnd(),choice(s,outcrop))
   if(j%2)leaves(s,x,h+.103,-.336,.482+s.rnd()*.413,9)
 }
 const phase=s.rnd()*7
 s.moving(0,0,0,(m,t,a)=>{
   const u=.516*t+phase,k=.182*w*sin(u),v=.069*cos(t*.784)
   m.position.x=m.userData.ox+k*cos(a)
   m.position.z=m.userData.oz-k*sin(a)
   m.position.y=v
   m.scale.x=cos(u)<0?1:-1
 },q=>{
   for(let j=0;j<7;j++){
     const x=(j%3-1)*w*.176+s.rnd()*.117,y=h+.375+(j/6)*(top-h-.899)
     fish(q,x,y,(j%3-1)*.236,.737+.339*q.rnd(),choice(q,[copper,sea,spruce,steel]))
   }
 })
 const {mesh}=s.room.motion[s.room.motion.length-1]
 mesh.userData.ox=mesh.position.x;mesh.userData.oz=mesh.position.z
 s.spot(.001,D+.268,w*.44,.78,.17,.054,true)
}
function hide(s,o){
 const w=o.w||2.713,h=.958
 table(s,{w,h,d:.919,c:spruce})
 openBook(s,-w*.259,h,.107)
 cup(s,w*.298,h,-.051,port)
 s.turn(0,h,.019,.293,.238,.059,9,ink)
 s.turn(0,h+.041,.019,.063,.056,.324,9,brass)
 s.turn(0,h+.331,.019,.096,.096,.072,9,ink)
 s.moving(0,h+.437,.014,(m,t,b)=>{m.rotation.y=b+.208*sin(t*.524)},q=>{
   q.box(0,0,.081,.323,.099,.161,walnut)
   for(const k of S){
     const x=k*.107
     q.pole([x,0,.19],[x,0,-.183],.082,spruce,10,.105)
     q.pole([x,0,-.147],[x,0,-.261],.114,ink,10)
     q.pole([x,0,.164],[x,0,.271],.057,ink,10)
     q.pole([x,0,.216],[x,0,.263],.07,brass,10)
     q.oval(x,0,.271,.051,.052,.022,0x3f839a,8,.131)
   }
 })
}
function stars(s,o){
 const r=o.r||2.693
 if(s.b.id==='stars')return moonDial(s,r)
 s.turn(0,.028,0,r,r,.016,54,navy,LINEN)
 for(const R of [r*.267,r*.816,r*.982]){
   const p=(j,a)=>[sin(tau*j/64)*a,.047,cos(tau*j/64)*a]
   for(let j=0;j<64;j++)s.q(p(j,R),p(j+1,R),p(j+1,R-.032),p(j,R-.032),R>.9*r?honey:cream)
 }
 for(let j=0;j<16;j++)s.at(0,0,j*tau/16,()=>{
   const c=j%2?copper:honey,z=r*(j%2?.692:.82)
   s.q([-.209,.049,.362],[0,.049,z],[0,.049,.092],null,c)
   s.q([0,.049,z],[.209,.049,.362],[0,.049,.092],null,cream)
 })
 for(let i=0;i<53;i++){
   const a=i*tau/53,x=.89*r*sin(a),z=.89*r*cos(a)
   s.turn(x,.046,z,.031,.032,.007,6,brass)
 }
}
export const labArt={lab,hood,geologyBench,mineral,hide,aquarium,stars}
