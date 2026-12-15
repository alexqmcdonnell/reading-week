// The boathouse lends out paddles, towels and matching right mittens.
// Deliberately scuffed cedar, rescue orange and faded engine-room blue.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,legs,cup,book,openBook,leaves} from './home.js'
import {counter,register} from './pantry.js'
import {hands as S} from './fixtures.js'
import {departures} from './score.js'
import {drape} from './drape.js'
const {sin,cos,PI,max,min,abs,sqrt}=Math
const orange=0xe85a24
function rope(s,x,h,z,r,n=3,c=0xd79a52){
 for(let i=0;i<n;i++){
   const u=r-i*.043
   s.round(x,h,z-.011*i,u,u-.043,c,26)
   s.round(x,h,z+.003-i*.011,u,u-.01,cream,26)
   s.round(x,h,z+.004-i*.011,u-.032,u-.043,oak,26)
 }
 s.box(x,h+r-.033,z+.009,.107,.207,.045,port)
 s.pole([x-r*.16,h-r+.063,z],[x-r*.21,h-r-.179,z+.046],.018,c)
 s.pole([x-r*.21,h-r-.179,z+.046],[x-r*.08,h-r-.271,z+.122],.017,c)
}
export function loop(s,x,y,z,r,c=orange){
 for(let j=0;j<16;j++){
   const a=(j-.5)*tau/16,b=a+tau/16
   const col=j%4===0?paper:c
   s.round(x,y,z,r,r*.648,col,3,FLATINK,.07,a,b)
   s.round(x,y,z+.042,r*.944,r*.686,col,3,FLATINK,.1,a,b)
   s.round(x,y,z+.071,r*.879,r*.757,col,3,FLATINK,.15,a,b)
   const p=[x+r*1.086*cos(a),y+r*1.086*sin(a),z]
   const q=[x+r*1.086*cos(b),y+r*1.086*sin(b),z]
   s.pole(p,q,.014,ash,4)
 }
}
function lifesaver(s,o){
 const r=o.r||.454,y=o.y||1.809
 s.box(0,y-r*.208,-.024,.128,2.424,.086,walnut,WOOD)
 s.round(0,y,.033,r*.97,0,navy,28,WOOD)
 loop(s,0,y,.061,r,o.c)
 s.turn(0,y+r+.047,.011,.036,.021,s.b.ceiling-y-r-.048,6,ink)
}
function vessel(s,x,h,z,col,k=1){
 // Cedar strip canoe planking narrows to a rounded keel. Brass rub rails
 // and the middle thwart are worn pale where the boat is portaged.
 const n=18
 const section=(j,a)=>{
   const t=(j/n)*2-1,u=1-t*t,y=h+k*(max(0,a-.27)*.391+.229*abs(t)**3)
   return [x+2.141*k*t,y,z+.486*k*u**.667*a]
 }
 for(let j=0;j<n;j++){
   for(const side of S){
     const mark=a=>section(j,a)
     for(let v=0;v<4;v++){
       const A=mark(v/4),B=section(j+1,v/4),C=section(j+1,(v+1)/4),D=mark((v+1)/4)
       for(const p of [A,B,C,D])p[2]=z+(p[2]-z)*side
       const c=v===3?col:v===2?col:clay
       if(side>0){s.q(A,B,C,D,c,WOOD);s.q(D,C,B,A,pine,WOOD)}
       else {s.q(D,C,B,A,c,WOOD);s.q(A,B,C,D,pine,WOOD)}
     }
     const a=section(j,1),b=section(j+1,1)
     a[2]=z+(a[2]-z)*side;b[2]=z+(b[2]-z)*side
     s.pole(a,b,.026,ash,5)
     if(j%4===2){
       const f=section(j,.744)
       s.pole([f[0],f[1],z-abs(f[2]-z)],[f[0],f[1],z+abs(f[2]-z)],.036,oak,5)
     }
   }
 }
 for(const side of S){
   const X=x+side*k*1.134
   s.box(X,h+.228*k,z,.278,.046,.593*k,ash,WOOD)
   s.box(X,h+.234*k,z,.213,.047,.527*k,0xb47837,LINEN)
 }
}
function portage(s,o){
 const n=o.n||2,k=o.k||1
 s.spot(0,.021,2.47*k,.853,.49)
 for(const side of S){
   const x=side*1.069*k
   s.box(x,.154,0,.108,.117,1.336,walnut,WOOD)
   s.box(x,n*.35,-.588,.136,n*.694,.123,pine,WOOD)
   for(let i=0;i<n;i++)s.box(x,.321+.683*i,0,.134,.096,1.147,oak,WOOD)
 }
 for(let i=0;i<n;i++)vessel(s,0,.376+.683*i,0,i===1?navy:i?port:sea,k)
}
function paddle(s,x,y,z,col){
 s.pole([x,y+.523,z],[x,y+1.708,z],.028,ash,7)
 s.pole([x-.082,y+1.708,z],[x+.082,y+1.708,z],.039,oak,7)
 s.oval(x,y+.197,z,.117,.198,.035,col,9)
 s.cut([x-.115,y+.197],[x+.115,y+.197],[x+.033,y+.634],[x-.033,y+.634],z,.045,col,WOOD)
 s.line(x,y+.401,z+.027,.145,.061,cream)
 s.line(x,y+.447,z+.027,.136,.024,honey)
}
function paddleRack(s,o){
 const n=o.n||6,w=n*.371+.261
 s.spot(0,0,w*.73,.653,.51)
 s.box(0,.149,0,w,.249,.532,navy,WOOD)
 for(const u of S){
   s.box(u*(w*.5-.061),.943,-.117,.101,1.756,.101,oak,WOOD)
   s.round(u*(w*.5-.06),1.557,.045,.036,0,brass,7)
 }
 for(const y of [.509,1.497])s.box(0,y,-.073,w,.084,.063,pine,WOOD)
 for(let j=0;j<n;j++){
   const x=(j+.5-n*.5)*.371
   paddle(s,x,.266,.023,[port,sea,navy,honey,spruce][j%5])
 }
}
function vest(s,x,y,z,c){
 s.cushion(x,y,z,.512,.561,.146,c,LINEN,.079)
 s.cushion(x,y+.193,z,.363,.147,.173,c,LINEN,.039)
 s.box(x,y-.022,z+.083,.042,.439,.014,ink)
 for(const k of S){
   s.line(x+k*.145,y+.137,z+.095,.132,.065,cream)
   s.box(x+k*.189,y+.217,z,.132,.194,.146,c,LINEN)
 }
 for(const h of [-.056,-.177]){
   s.box(x,y+h,z,.532,.041,.177,ink)
   s.line(x,y+h,z+.097,.072,.059,steel)
 }
}
function rescueRail(s,o){
 const n=o.n||5,w=n*.644+.191
 s.spot(0,.012,w*.712,.59,.51)
 for(const side of S){
   const x=side*(w/2-.089)
   s.turn(x,.033,0,.031,.031,1.867,8,steel)
   s.box(x,.071,0,.137,.084,.689,ink)
 }
 s.pole([-w/2,1.835,0],[w/2,1.835,0],.028,steel,7)
 s.box(0,.267,0,w,.148,.651,oak,WOOD)
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*.636
   s.round(x,1.801,0,.058,.042,brass,9)
   for(const k of S)s.pole([x,1.741,0],[x+k*.231,1.601,0],.018,ash)
   vest(s,x,1.332,0,j%3?orange:honey)
   for(let m=0;m<3;m++)s.cushion(x,.39+.085*m,0,.434-m*.021,.081,.339,m===1?cream:sea,LINEN,.037)
 }
}
function bath(s,o){
 const n=o.n||2,w=1.574,c=o.c||navy
 s.spot(0,0,w*n*.686,1.883,.521)
 s.box(0,1.313,-.741,n*w,2.59,.085,c,WOOD)
 s.box(0,2.527,0,n*w+.153,.132,1.728,walnut,WOOD)
 for(let i=0;i<=n;i++){
   const x=(i-n/2)*w
   s.box(x,1.287,0,.072,2.54,1.525,oak,WOOD)
   s.box(x,1.287,.744,.111,2.54,.095,honey)
 }
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*w
   for(let j=0;j<12;j++){
     const y=x+(j-5.5)*w*.077
     s.box(y,1.437,.721+.033*sin(j*2.444),w*.079,1.943,.037,j%2?cream:c,LINEN)
     s.round(y,2.414,.731,.042,.028,brass,8)
   }
   s.box(x,.422,-.447,.967,.104,.45,oak,WOOD)
   s.pole([x-.763,2.424,.741],[x+.763,2.424,.741],.016,brass,6)
   s.box(x,1.76,.792,.598,.369,.037,c)
   s.picture(x,1.748,.813,.546,.269,'loon',null)
 }
}
function tableSet(s,o){
 const w=o.w||3.342
 counter(s,{w,c:navy,h:.947})
 openBook(s,-w*.314,.953,.121,1.047)
 cup(s,w*.306,.951,.138,sea)
 // Valve receiver with dial glass and tiny replaceable frequency strips.
 const h=.959,x=0
 s.cushion(x,h+.288,0,.953,.562,.499,walnut,WOOD,.079)
 s.cushion(x,h+.283,.221,.886,.49,.132,0x67664a,LINEN,.031)
 s.box(x+.196,h+.313,.289,.391,.226,.026,ink)
 s.box(x+.196,h+.334,.311,.36,.148,.014,0xdec985,FLATINK,'fblrtu',.67)
 for(let j=-5;j<=5;j++)s.line(x+.194+j*.029,h+.323,.331,.006,j%2?.039:.076,ink)
 s.moving(x+.197,h+.351,.337,(m,t)=>{
   m.position.x=x+.192+.139*sin(t*.43)
 },q=>q.line(0,0,0,.014,.154,port))
 for(let j=-3;j<=3;j++)s.box(x-.201,h+.305+j*.046,.302,.306,.023,.041,ink)
 for(const j of [-1,0,1]){
   s.round(x+.193+j*.135,h+.137,.311,.056,0,ink,11)
   s.round(x+.193+j*.135,h+.137,.326,.046,0,brass,11)
 }
 s.pole([-.347,1.483,-.178],[-.737,2.239,-.26],.011,steel,5)
 s.oval(-.737,2.239,-.26,.022,.023,.021,brass,6)
 s.box(.737,.982,-.041,.183,.077,.209,ink)
 s.turn(.737,1.018,-.017,.032,.024,.28,9,steel)
 s.oval(.737,1.333,-.022,.084,.116,.075,ink,9)
 for(let j=-2;j<=2;j++)s.line(.737,1.334+j*.024,.054,.113,.008,steel)
}
function cordage(s,o){
 const w=o.w||3.37,n=o.n||3
 s.spot(0,0,w*.686,.429)
 s.box(0,1.169,-.115,w,2.266,.18,walnut,WOOD)
 for(let j=0;j<8;j++)s.box(0,.19+j*.279,-.019,w-.086,.262,.049,j%2?oak:pine,WOOD)
 for(let i=0;i<n;i++){
   const x=((i+.5)/n-.5)*w
   s.box(x,1.964,.079,.203,.17,.161,ink)
   s.pole([x,1.969,.154],[x,1.969,.321],.037,brass,7)
   rope(s,x,1.593,.287,.391,4,i%2?0xe7b554:0xf0ca8a)
   s.box(x,.856,.045,.371,.166,.051,ink)
   s.line(x,.871,.082,.289,.022,brass)
   s.line(x,.819,.082,.199,.009,cream)
   for(let k=0;k<2;k++)s.turn(x,.127,.112,.321-k*.032,.297-k*.037,.117,11,k?port:navy,LINEN)
 }
}
function knots(s){
 counter(s,{w:2.511,c:spruce})
 for(const k of S){
   const x=k*.861
   s.turn(x,1.024,-.051,.147,.148,.331,9,walnut)
   s.turn(x,1.334,-.051,.157,.151,.096,9,brass)
   for(let i=0;i<3;i++)s.turn(x,1.054+i*.058,-.051,.173,.173,.052,11,ash)
 }
 let p
 for(let j=0;j<=69;j++){
   const t=j*tau/69,x=.321*(sin(t)+2*sin(2*t)),z=-.219*(cos(t)-2*cos(2*t)),y=1.213-.126*sin(3*t)
   const q=[x,y,z*.516]
   if(j)s.pole(p,q,.037,j>35?0xd5af63:0x993c28,5)
   p=q
 }
 s.picture(0,.577,.48,1.332,.447,'lake',walnut)
}
function rodRack(s,o){
 const n=o.n||6,w=n*.42+.228
 s.spot(0,0,w*.699,.538)
 s.box(0,.167,0,w,.269,.539,navy,WOOD)
 s.box(0,.33,0,w+.086,.085,.561,ash,WOOD)
 for(const k of S)s.box(k*(w/2-.081),.933,-.081,.086,1.341,.181,oak,WOOD)
 s.box(0,1.519,-.131,w,.094,.162,pine,WOOD)
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*.42,h=2.435+.249*(j%2)
   s.turn(x,.357,.034,.033,.036,.463,7,oak)
   s.turn(x,.803,.034,.022,.009,h-.801,6,j%2?port:spruce)
   s.round(x+.054,.621,.109,.093,0,ink,11)
   s.round(x+.054,.621,.125,.067,0,brass,11)
   s.pole([x,h,.041],[x+.159,1.016,.036],.004,steel,4)
   s.oval(x+.151,.982,.034,.034,.056,.039,orange,6)
   s.oval(x+.146,1.014,.035,.031,.027,.034,cream,6)
 }
}
function fresnel(s,o){
 const C=0x8d441f
 s.spot(0,.035,1.739,1.767,.659)
 s.turn(0,.031,0,1.496,1.497,.164,18,ink)
 s.turn(0,.181,0,1.264,1.081,.413,18,sea,WOOD)
 for(let i=0;i<12;i++){
   const a=i*tau/12,x=1.123*sin(a),z=1.123*cos(a)
   s.turn(x,.279,z,.065,.053,.213,7,brass)
 }
 s.turn(0,.567,0,1.289,1.231,.126,18,brass)
 s.turn(0,.691,0,.713,.41,.245,14,ink)
 s.turn(0,2.459,0,.436,.533,.261,14,copper)
 s.turn(0,2.684,0,.834,.213,.337,18,brass)
 s.turn(0,2.974,0,.186,.194,s.b.ceiling-2.968,12,ink)
 s.moving(0,1.703,0,(m,t,r)=>{m.rotation.y=r+t*.377},q=>{
   for(let j=0;j<8;j++){
     const a=j*tau/8
     q.at(.924*sin(a),.924*cos(a),a,()=>{
       const x=.383
       q.box(0,0,0,.79,1.544,.074,j%2?0xa2b6be:cream,FLATINK,'fblrtu',.41)
       q.box(-x,0,.037,.041,1.579,.075,C)
       for(let i=-7;i<=7;i++){
         const y=i*.1,k=cos(y*2.12)
         q.box(0,y,.042+.083*k,.725,.091,.083,j%2?tile:0xffce7f,FLATINK,'fblrtu',j%2?.124:.68)
       }
       for(let k=0;k<4;k++)q.round(0,0,.208+k*.021,.352-k*.071,.31-k*.071,k%2?0xffe6a6:cream,17,FLATINK,j%2?.4:1)
       q.round(0,0,.307,.081,0,cream,12,FLATINK,.99)
     })
   }
   for(const k of S)q.turn(0,k*.773-.062,0,1.117,1.127,.117,17,C)
 })
 s.spot(0,0,2.772,2.782,.398,.049,true)
}
function pierSeat(s,o){
 const n=o.n||4,w=n*.651
 s.spot(0,.026,w*.76,.614,.431)
 for(const k of S){
   s.box(0,.392,k*.17,w,.081,.057,ink)
   s.box(k*(w*.5-.296),.244,0,.078,.453,.451,steel)
   s.box(k*(w*.5-.291),.064,0,.083,.061,.666,ink)
   s.box(k*(w*.5-.291),.725,-.207,.061,.582,.051,steel)
 }
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*.651
   s.cushion(x,.454,0,.604,.081,.505,i%3?sea:navy,FLATINK,.027)
   s.cushion(x,.744,-.24,.593,.587,.094,i%3?sea:navy,FLATINK,.061)
   s.box(x,.798,-.301,.541,.078,.041,steel)
 }
}
export const dockArt={pierSeat,fresnel,rodRack,knots,cordage,tableSet,bath,rescueRail,paddleRack,portage,lifesaver,departures}
