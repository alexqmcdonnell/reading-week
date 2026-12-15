// The Jubilee floor was ordered in sixty pieces. Under the gate, both
// students and the hands of the clock cross the same old brass seam.
import {ash,walnut,oak,pine,ink,port,spruce,sea,cream,paper,copper,brass,tile,honey,dark,navy,clay,WOOD,FLATINK,LINEN,tau} from './studio.js'
import {DECK,LOBBY} from '../college/clockspace.js'
import {banker,openBook,cup} from './home.js'
const {sin,cos,PI,abs}=Math
const sides=[-1,1],bronze=0xb57435,plum=0x682832,warm=0xffda77,gold=0xecad34,
 onyx=0x162d39,sapphire=0x173e45,celadon=0x639685,putty=0xe2d1ad
const face=(s,y,x,z,w,d,c,lit=0)=>s.box(x,y-.001,z,w,.002,d,c,FLATINK,'t',lit)
function inlay(s,x,y,z,R,H,c,n=18){
 const p=t=>[x+R*sin(t),y,z+H*cos(t)]
 for(let i=0;i<n;i++)s.q([x,y,z],p(tau*i/n),p(tau*(i+1)/n),null,c)
}
function edge(s){
 const r=2.714
 const polar=(u,y,t)=>[u*sin(t),y,-u*cos(t)]
 const colours=[0xd19856,0xdba660,0xc18846,0xd99a4d,0xeabe76,0xd8974e]
 for(let i=0;i<60;i++){
   const u=i*tau/60,v=(i+1)*tau/60,major=i%5===0
   for(const [A,B,C] of [[0,.999,cream],[.999,1.083,onyx],[1.083,1.116,brass],[1.116,1.992,i%2?spruce:sapphire],
     [1.992,2.107,onyx],[2.107,2.183,brass],[2.183,2.439,major?plum:onyx],[2.439,2.498,onyx],
     [2.498,2.645,colours[(i*7+Math.floor(i/5))%6]],[2.645,r,walnut]]){
     const a=A<2.495?0:.0024
     s.q(polar(B,.028,v-a),polar(B,.028,u+a),polar(A,.028,u+a),A?polar(A,.028,v-a):null,C)
   }
   const lim=.019*(major?2:1)
   if(major){
     const X=polar(1.204,.031,u),Y=polar(1.985,.031,u)
     s.q(Y,X,polar(1.735,.031,u+.129),null,brass)
     s.q(X,Y,polar(1.735,.031,u-.129),null,putty)
   }
   const k=major?2.16:2.26
   s.q(polar(2.413,.031,u-lim),polar(k,.031,u-lim),polar(k,.031,u+lim),polar(2.413,.031,u+lim),major?warm:cream)
   if(i%5!==0)continue
   // The short keyholes between the rays are filled with amber glass.
   const a=u+PI/12
   s.q(polar(1.88,.031,a),polar(1.622,.031,a-.047),polar(1.312,.031,a),polar(1.622,.031,a+.047),i%2?clay:celadon)
   const pt=polar(2.564,.031,u+.046)
   inlay(s,pt[0],pt[1],pt[2],.038,.038,walnut,6)
 }
}
function dial(s){
 edge(s)
 // Loon, sun and three lines on the water, transcribed from the seal.
 inlay(s,.089,.03,-.19,.616,.616,gold,40)
 inlay(s,-.106,.032,.081,.664,.211,onyx,26)
 inlay(s,.336,.0321,-.241,.202,.209,onyx,15)
 face(s,.0322,.292,-.117,.267,.319,onyx)
 s.q([.455,.0323,-.208],[.841,.0323,-.309],[.443,.0323,-.329],null,onyx)
 inlay(s,.361,.033,-.291,.047,.045,port,10)
 inlay(s,.361,.034,-.291,.021,.022,onyx,8)
 for(let i=0;i<7;i++)inlay(s,-.514+i*.083,.033,-.002,.023,.023,paper,7)
 for(let i=0;i<2;i++)face(s,.033,.277,-.124+i*.05,.19,.021,paper)
 for(let i=0;i<3;i++)face(s,.033,0,.337+i*.091,1.576-.297*i,.036,onyx)
 // A faint bronze wash in the spill from the centre chandelier.
 s.spot(0,0,3.4,3.4,.146,.043,true)
 for(let i=0;i<2;i++){
   const long=!!i,L=long?2.28:1.674,W=long?.072:.096
   s.moving(0,.036+i*.004,0,(m,t,a,day,hour)=>{m.rotation.y=a-hour*(long?tau:PI/6)},f=>{
     const c=long?brass:plum
     face(f,0,0,-L*.39,2*W,L*.942,onyx,.126)
     face(f,.001,0,-L*.39,1.48*W,L*.908,c,.266)
     face(f,.002,0,-L*.416,.027,L*.787,cream,.032)
     f.q([0,0,-L],[-W*1.92,0,-L*.837],[0,0,-L*.716],[W*1.92,0,-L*.837],onyx)
     f.q([0,.001,-L+.037],[-W*1.43,.001,-L*.837],[0,.001,-L*.747],[W*1.43,.001,-L*.837],c,FLATINK,null,.217)
     inlay(f,0,.001,L*.082,W*1.403,W*1.403,bronze,10)
     if(long){
       inlay(f,0,.002,0,.142,.142,onyx,16)
       inlay(f,0,.003,0,.116,.116,brass,16)
       inlay(f,0,.004,0,.067,.067,plum,8)
     }
   })
 }
}
function wheel(s){
 const ceiling=s.overhead()
 const y=3.313,n=16,R=1.232
 for(let i=0;i<n;i++){
   const a=tau*i/n,b=a+tau/n
   const x=sin(a)*R,z=cos(a)*R
   const f=(t,h,r=1)=>[r*R*sin(t),y+h,r*R*cos(t)]
   const h=i%2?.063:.164
   s.q(f(a,-.062),f(b,-.062),f(b,.171),f(a,.171),i%2?spruce:plum,WOOD)
   s.q(f(a,-.058,.965),f(a,.167,.965),f(b,.167,.965),f(b,-.058,.965),copper)
   for(const H of [-.058,.162])s.pole(f(a,H),f(b,H),.038,brass,6)
   s.pole([x,y-.104,z],[x,y+h+.167,z],.036,bronze,6)
   s.pole([x,y+h+.12,z],[x,y+h+.362,z],.099,paper,8,.136,.923)
   s.pole([x,y+h+.113,z],[x,y+h+.144,z],.108,brass,8)
   s.oval(x,y+h+.365,z,.135,.097,.135,0xffe6ba,8,.734)
   s.oval(x,y-.137,z,.067,.089,.067,brass,6)
   s.halo(x,y+h+.287,z,.54,.212,.139)
   if(i%2)continue
   s.pole([x,y,z],[0,y+.473,0],.031,brass,6)
   s.pole([x,y+.237,z],[0,ceiling-.188,0],.024,walnut,6)
   s.pole([x,y+.132,z],[0,y-.087,0],.024,copper,5)
 }
 s.turn(0,y-.09,0,.132,.236,.519,10,bronze)
 s.turn(0,y+.382,0,.164,.072,.154,12,brass)
 s.turn(0,y+.413,0,.045,.045,ceiling-y-.438,8,copper)
 s.turn(0,ceiling-.209,0,.18,.45,.18,12,walnut)
 s.turn(0,ceiling-.137,0,.31,.361,.083,12,brass)
 s.oval(0,y-.107,0,.372,.192,.372,0xffda94,12,.814)
 s.turn(0,y-.346,0,.099,.136,.074,10,brass)
 s.spot(0,0,4.07,3.58,.084,.047,true)
 s.halo(0,y-.107,0,.933,.299,.286)
 s.dust(0,2.042,0,5.16,2.687,5.116,67)
}
function crossBeam(s){
 const Y=s.overhead(),W=6.894
 // Shaped brackets cut in two pieces. A second fine ogee floated over
 // the solid dark arch keeps the silhouette readable down the nave.
 s.box(0,Y-.151,0,W*2,.279,.313,walnut,WOOD)
 s.box(0,Y-.304,0,W*2,.056,.354,oak,WOOD)
 s.box(0,Y-.35,0,W*2,.048,.295,brass)
 for(const side of sides){
   const y=Y-1.581
   for(let j=0;j<9;j++){
     const a=j/9,b=(j+1)/9
     const curve=(i,d=0)=>[side*(W-.286-2.006*i),y+1.26*Math.pow(i,.47)-d]
     const A=curve(a),B=curve(b),top=Y-.276
     const C=[B[0],top],D=[A[0],top]
     s.cut(...(side<0?[A,B,C,D]:[B,A,D,C]),0,.244,j%2?oak:0x81432c,WOOD)
     for(const dir of sides){
       const h=curve(a,.032),k=curve(b,.032)
       s.bar(...h,...k,dir*.117,.049,.056,brass)
     }
   }
   for(const d of sides){
     const X=side*(W-.811)
     s.round(X,Y-.571,d*.139,.163,.125,brass,12)
     s.round(X,Y-.571,d*.145,.103,0,d>0?port:spruce,10)
   }
   for(let j=0;j<6;j++)s.box(side*(.751+j*.615),Y-.364,0,.214,.147,.221,pine,WOOD)
 }
}
function register(s,{active}){
 const h=1.269
 const c=active?port:spruce
 face(s,h+.005,0,.002,1.987,.715,c)
 for(const side of sides){
   face(s,h+.007,0,.323*side,1.96,.014,brass)
   face(s,h+.007,.964*side,0,.016,.63,brass)
   banker(s,.861*side,h+.009,-.157)
 }
 // The two librarians disagree on where the ink belongs.
 s.at(0,.072,active?.021:-.117,()=>{
   openBook(s,0,h+.01,0,1.86)
   for(let i=0;i<4;i++){
     s.box(-.092,h+.056,-.116+i*.059,.081,.002,.014,ink)
     s.box(.098,h+.056,-.116+i*.059,.061,.002,.014,ink)
   }
   s.box(.033,h+.057,.157,.028,.003,.194,spruce)
   s.spot(-.008,.035,.631,.361,.19,h+.011)
 })
 const x=active?.532:-.532
 s.turn(x,h+.009,.017,.092,.083,.086,8,onyx)
 s.turn(x,h+.094,.017,.083,.047,.034,8,sapphire)
 s.turn(x,h+.128,.017,.055,.055,.027,8,brass)
 s.turn(x,h+.156,.017,.043,.043,.007,8,ink)
 s.pole([x,h+.143,.017],[x*1.201,h+.532,.078],.012,walnut,7)
 for(let i=0;i<4;i++)s.pole([x*1.062,h+.264,.033],[x*(1.141+i*.022),h+.354+i*.061,.133-.018*i],.019,paper,5,.009)
 s.at(-x,.074,.23,()=>{
   for(let j=0;j<5;j++)s.box(0,h+.012+j*.007,0,.224,.007,.302,j%2?paper:putty)
   s.turn(-.018,h+.048,.066,.043,.051,.015,8,port)
   s.turn(.037,h+.048,-.042,.053,.054,.035,9,bronze)
   s.turn(.037,h+.083,-.042,.029,.017,.094,8,walnut)
   s.oval(.037,h+.191,-.042,.037,.027,.036,oak,7)
 })
 for(const u of sides)cup(s,1.729*u,h,.134,u<0?sea:cream,true)
}
// Lacquered sides of the lift. The indicator traces the real car even
// when seen from the stone steps of the hall.
function indicator(s,o){
 const y=2.047,w=1.274
 s.spot(0,-.354,2.237,1.452,.543)
 for(const [h,W,H,C] of [[.19,2*w,.298,walnut],[.361,2*w,.038,brass],[1.132,2*w,.11,bronze],[1.186,2*w,.043,brass],[3.517,2*w,.186,bronze],[3.654,2*w,.056,brass]]){
   s.box(0,h,.024,W,H,.092,C,WOOD)
 }
 for(let i=-2;i<=2;i++){
   s.box(i*.502,.741,.038,.428,.568,.043,sea,WOOD)
   s.box(i*.502,.741,.063,.343,.476,.021,spruce,WOOD)
 }
 for(const u of sides){
   s.box(u*1.239,1.926,.04,.083,3.363,.084,brass)
   s.box(u*1.064,2.317,.038,.043,2.328,.046,bronze)
   s.bar(u*1.052,3.387,u*.569,3.063,.051,.061,.057,brass)
   s.round(u*.822,3.218,.058,.057,0,copper,9)
 }
 if(o.sign<0){
   s.picture(0,2.332,.066,1.58,1.015,'grand',walnut,.34)
   s.spot(0,1.063,1.82,1.158,.147,.044,true)
   return
 }
 const a=.193,b=PI-a
 s.round(0,y,.044,.974,0,copper,32,FLATINK,.062,0,PI)
 s.round(0,y,.049,.943,0,brass,32,FLATINK,.063,0,PI)
 s.round(0,y,.056,.877,0,0xffdd94,32,FLATINK,.45,0,PI)
 s.round(0,y,.069,.614,0,onyx,24,FLATINK,.029,0,PI)
 s.round(0,y,.074,.566,0,plum,24,FLATINK,.034,0,PI)
 for(let j=0;j<13;j++){
   const t=a+(b-a)*j/12,k=cos(t),l=sin(t),major=j%3===0
   s.bar(k*.64,y+l*.64,k*(major?.842:.763),y+l*(major?.842:.763),.073,major?.037:.019,.015,onyx)
   if(!major)s.round(.811*k,.811*l+y,.071,.021,0,bronze,7)
 }
 s.box(0,y-.026,.083,1.984,.081,.099,brass)
 s.moving(0,y,.139,m=>{
   const h=s.room.plan.g.belfry?.rig?.car?.position.y??LOBBY
   m.rotation.z=PI/2-a-(h-LOBBY)/(DECK-LOBBY)*(b-a)
 },f=>{
   f.bar(0,-.111,0,.612,0,.061,.029,walnut)
   f.cut([0,.786],[-.087,.567],[0,.442],[.087,.567],0,.043,port)
   f.bar(0,-.103,0,.635,.029,.026,.016,brass)
   f.round(0,0,.018,.142,0,bronze,10)
   f.round(0,0,.043,.077,0,brass,9)
 })
 s.picture(0,1.583,.091,1.352,.537,'lift',walnut,.46)
 for(const u of sides){
   s.round(u*.877,1.56,.041,.104,0,brass,11)
   s.round(u*.877,1.56,.051,.078,0,cream,11,FLATINK,.866)
 }
 s.spot(0,.426,1.439,.812,.202,.045,true)
}
// The first two bays catch more weather and are revarnished each fall.
function sconces(s){
 const y=2.241
 s.spot(0,-.216,1.277,1.287,.591)
 s.box(0,y-.108,.024,.273,.67,.068,walnut,WOOD)
 s.box(0,y-.084,.063,.182,.531,.065,bronze)
 s.box(0,y-.331,.239,.078,.073,.368,brass)
 s.pole([0,y-.446,.072],[0,y-.329,.359],.024,bronze)
 s.turn(0,y-.324,.361,.056,.177,.119,7,bronze)
 s.turn(0,y-.212,.361,.121,.182,.415,7,0xffdf9b,FLATINK,0,true,.973)
 s.turn(0,y+.185,.361,.218,.047,.106,7,brass)
 s.oval(0,y+.313,.361,.034,.062,.034,copper,8)
 for(let i=0;i<7;i++){
   const t=i*tau/7,x=sin(t),z=cos(t)
   s.pole([x*.122,y-.237,.361+z*.122],[x*.185,y+.188,.361+z*.185],.012,bronze,4)
 }
 s.spot(0,.741,1.569,2.093,.184,.044,true)
 s.halo(0,y+.011,.376,.529,.268,.212)
 s.dust(0,2.016,.641,1.673,2.1,1.216,11)
}
export const charter={dial,wheel,crossBeam,register,indicator,sconces}
