// One press was salvaged from the boiler room, the other was brought to
// Pencil Hill in pieces. The brass flywheel and ink train still correspond.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {choice,legs,book,cup,table,openBook} from './home.js'
import {counter,register} from './pantry.js'
import {hands as S} from './fixtures.js'
const {sin,cos,PI,floor,min,max,abs}=Math
function flywheel(s,x,h,z,r,col,rate=.613){
 s.moving(x,h,z,(m,t)=>{m.rotation.z=rate*t},q=>{
   q.round(0,0,0,r,r*.872,col,29)
   q.round(0,0,.036,r*.951,r*.863,brass,29)
   for(let j=0;j<4;j++){
     const u=r*.882*cos(j*PI/4),v=r*.882*sin(j*PI/4)
     q.bar(-u,-v,u,v,.037,.051,.083,col)
   }
   q.round(0,0,.108,r*.194,0,ink,9)
   q.round(0,0,.133,r*.093,0,steel,7)
   q.pole([r*.528,0,.031],[r*.528,0,.229],.048,walnut,8,.039)
   q.oval(r*.528,0,.225,.051,.049,.034,brass,8)
 })
}
function letterpress(s,o){
 const c=o.c||spruce
 s.spot(0,.017,1.887,1.137,.706)
 s.box(0,.103,0,2.751,.157,1.138,ink)
 for(const k of S){
   s.cut([k*.871,.157],[k*1.189,.157],[k*1.119,1.362],[k*.926,1.445],0,.947,c,STONE)
   s.box(k*1.041,.197,0,.476,.129,1.081,steel)
   s.pole([k*.959,1.264,-.096],[k*.959,2.119,-.327],.081,steel,9)
   s.pole([k*.959,1.406,.176],[k*.959,2.048,-.332],.057,copper,7)
   s.box(k*1.021,1.467,-.207,.285,.771,.479,c)
   s.round(k*1.03,1.334,.469,.129,0,brass,12)
 }
 s.box(0,.689,-.071,2.118,.651,.619,c)
 s.box(0,.834,.01,2.235,.097,1.103,ink)
 s.box(0,.878,.191,1.687,.036,.857,steel)
 s.box(0,.921,.198,.833,.071,.774,cream)
 for(const x of [-.364,-.182,0,.182,.364])s.box(x,.96,.175,.021,.007,.631,port)
 s.box(0,1.826,-.321,2.169,.486,.471,c)
 s.picture(0,1.877,-.073,1.479,.348,'brand',brass,.344)
 // Cylindrical ink train. The carriage travels a metre, the plate makes 
 // one impression per cycle. Both movements share the same sine clock.
 s.pole([-.973,1.449,-.024],[.973,1.449,-.024],.173,ink,12)
 s.pole([-.91,1.731,-.151],[.91,1.731,-.151],.094,walnut,10)
 s.moving(0,1.218,.104,(m,t)=>{
   const v=.5-.5*cos(t*2.21)
   m.position.y=1.217-.179*v**3
 },q=>{
   q.box(0,0,.009,1.692,.124,.747,c)
   q.box(0,-.059,.034,1.581,.047,.694,ink)
   q.box(0,.079,.351,1.659,.051,.084,brass)
 })
 flywheel(s,-1.127,1.041,.527,.679,port,1.105)
 flywheel(s,1.081,.647,.559,.328,ink,-2.21)
 s.round(.474,1.814,.039,.058,0,honey,8)
}
function boiler(s,o){
 const n=o.n||3
 s.spot(0,.229,n*1.444,1.484,.589)
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*2.654
   s.box(x,1.458,-.058,2.628,2.838,1.789,0x6f3830,STONE)
   s.box(x,.227,0,2.683,.338,1.986,walnut,STONE)
   s.box(x,1.694,.879,1.933,2.111,.143,ink)
   s.round(x,1.692,1.007,.814,0,copper,29)
   s.round(x,1.692,1.067,.739,0,dark,28)
   s.round(x,1.692,1.136,.655,.622,brass,28)
   s.round(x,1.692,1.159,.601,0,ink,28)
   for(let m=0;m<12;m++){
     const a=tau*m/12
     s.round(x+.549*cos(a),1.692+.549*sin(a),1.179,.037,0,steel,7)
   }
   s.box(x,1.666,1.209,.823,.096,.144,steel)
   s.box(x,1.672,1.282,.385,.129,.079,walnut)
   s.box(x,.658,1.009,1.218,.261,.19,ink)
   for(let t=-3;t<=3;t++)s.box(x+.151*t,.668,1.118,.068,.174,.044,walnut)
   for(const k of S){
     const a=x+k*.984
     s.turn(a,.389,.923,.06,.064,2.832,9,copper)
     for(const y of [.649,2.36,2.894])s.turn(a,y,.923,.084,.086,.096,8,steel)
     s.pole([a,3.131,.923],[a,3.131,-.271],.067,copper,8)
   }
   s.turn(x,2.831,-.149,.42,.37,s.b.ceiling-2.816,13,ink)
   for(const y of [2.919,3.364,4.192])if(y<s.b.ceiling)s.turn(x,y,-.149,.433,.434,.079,12,steel)
 }
}
export function stack(s,x,h,z,w,n,col=paper){
 for(let j=0;j<n;j++)s.box(x+.008*sin(j*2),h+j*.022+.01,z+.018*cos(j),w,.023,w*.706,j%5?col:cream)
}
function posterPress(s,o){
 const w=o.w||3.349,h=.78
 table(s,{w,d:1.22,h,c:pine})
 for(let i=-1;i<=1;i++){
   const x=i*w*.307
   stack(s,x,h,.052,.631,3+(i+1)*2)
   s.box(x,h+.103+i*.043,.033,.337,.022,.237,i===1?port:sea)
   for(const q of [-1,0,1]){
     const X=x+q*.127
     s.turn(X,h,-.406,.047,.048,.179,8,[port,navy,clay][q+1])
     s.turn(X,h+.173,-.406,.051,.05,.032,8,brass)
   }
 }
}
function copy(s,o){
 s.spot(0,.017,1.197,.953,.557)
 s.cushion(0,.546,0,1.592,1.003,1.111,0xaabbbb,STONE,.076)
 s.box(0,.906,.066,1.611,.223,1.046,ink)
 s.box(0,1.068,-.011,1.684,.187,1.13,cream)
 s.box(0,1.181,-.036,1.528,.049,.963,0x4a787e)
 s.box(0,1.222,-.101,1.371,.043,.724,0xc8f7ee,FLATINK,'fblrtu',.591)
 s.box(0,1.371,-.231,1.565,.181,.652,steel)
 s.box(.296,1.479,-.284,.865,.184,.594,navy)
 stack(s,.249,1.571,-.278,.499,4)
 for(let j=0;j<3;j++){
   s.box(0,.234+j*.21,.541,1.442,.199,.067,j?tile:steel)
   s.box(0,.256+j*.211,.579,.489,.039,.026,ink)
 }
 s.box(.483,1.034,.527,.467,.343,.226,navy)
 s.picture(.451,1.1,.644,.331,.151,'patch',null,.618)
 for(let i=0;i<4;i++)s.round(.318+i*.095,.973,.651,.026,0,i===3?0x71c459:cream,7)
 s.box(-.311,.917,.627,.8,.097,.352,steel)
 s.moving(-.321,.983,.61,(m,t,a)=>{
   const d=.127+.122*sin(t*2.28)
   m.position.x=m.userData.x+d*sin(a)
   m.position.z=m.userData.z+d*cos(a)
 },q=>{
   q.box(0,0,0,.556,.044,.482,paper)
   q.box(.036,.027,.067,.367,.012,.23,port)
 })
 const {mesh}=s.room.motion[s.room.motion.length-1]
 mesh.userData.x=mesh.position.x;mesh.userData.z=mesh.position.z
}
export function benchTools(s,o){
 const w=o.w||3.141,h=o.h||.873
 table(s,{w,d:1.011,c:oak,h})
 s.box(0,h+.667,-.469,w,1.308,.106,pine,WOOD)
 for(const k of S)s.box(k*(w/2-.084),h+.659,-.446,.061,1.354,.137,walnut,WOOD)
 // Perforated tool strip. Open-ended spanners, clamps and brass bits.
 for(let j=0;j<32;j++){
   const x=((j+.5)/32-.5)*(w-.317)
   for(const y of [h+.318,h+.841,h+1.131])s.round(x,y,-.409,.013,0,walnut,5)
 }
 for(let j=0;j<11;j++){
   const x=((j+.5)/11-.5)*(w-.418)
   const col=[port,navy,walnut,spruce][j%4]
   const y=h+1.064+.044*sin(j*3.114)
   s.pole([x,y,-.411],[x,y,-.294],.018,ink)
   if(j%2){
     s.round(x,y,-.332,.091,.061,steel,12,FLATINK,0,.797,5.427)
     s.pole([x-.017,y+.013,-.331],[x-.144,y-.456,-.341],.024,steel,7)
     s.pole([x-.113,y-.316,-.332],[x-.17,y-.546,-.341],.039,col,7)
   }else{
     s.box(x,y,-.332,.137,.057,.092,steel)
     s.turn(x,y-.471,-.333,.038,.034,.479,7,col)
     s.turn(x,y-.536,-.333,.054,.052,.211,8,ash)
   }
 }
 s.box(0,h+.031,.086,w*.508,.057,.522,pine,WOOD)
 for(const k of [-1,0,1]){
   const x=w*.235*k
   s.pole([x-.111,h+.093,.336],[x+.178,h+.093,-.031],.023,steel,6)
   s.pole([x+.077,h+.099,.065],[x+.216,h+.099,-.065],.037,port,6)
 }
 if(o.spoon){
   s.oval(-.101,h+.123,.179,.167,.052,.126,ash,9)
   s.pole([-.036,h+.133,.177],[.536,h+.131,.299],.036,ash,8)
 }
}
function wheel(s,x,y,z,r,spin){
 const paint=q=>{
   q.round(0,0,0,r,r-.037,ink,28)
   q.round(0,0,.046,r,r-.039,ink,28)
   q.round(0,0,.047,r-.032,r-.053,steel,28)
   for(let j=0;j<10;j++){
     const a=j*PI/10,u=(r-.052)*cos(a),v=(r-.052)*sin(a)
     q.bar(-u,-v,u,v,.031,.008,.008,steel)
   }
   q.round(0,0,.051,.044,0,brass,9)
   q.round(0,0,.067,.026,0,ink,8)
   q.box(-r+.058,0,.043,.037,.096,.019,honey)
 }
 if(spin)s.moving(x,y,z,(m,t)=>{m.rotation.z=-t*.911},paint)
 else{
   s.round(x,y,z,r,r-.073,ink,26)
   s.round(x,y,z+.026,r-.071,r-.091,steel,26)
 }
}
function bikeStand(s,o){
 const col=o.c||0xd53f35
 s.spot(0,.076,1.398,.76,.633)
 s.box(0,.069,0,.541,.073,.793,walnut)
 s.pole([0,.037,-.119],[0,1.322,-.119],.047,ink,8)
 s.pole([0,1.31,-.119],[0,1.31,.123],.042,brass,8)
 for(const k of S)wheel(s,.548*k,.977,.033,.343,true)
 for(const [x,h,a,b] of [[-.548,.977,-.073,.913],[-.548,.977,-.199,1.419],[-.209,1.496,-.073,.913],[-.073,.913,.397,1.403],[.394,1.413,.558,.973],[-.177,1.334,.384,1.426]])s.bar(x,h,a,b,.112,.042,.056,col)
 s.cushion(-.249,1.528,.118,.244,.061,.163,walnut,WOOD,.029)
 s.round(-.073,.917,.168,.135,.1,ink,19)
 s.round(-.548,.975,.169,.046,0,ink,10)
 s.bar(-.548,1.022,-.08,1.051,.174,.014,.012,ink)
 s.bar(-.548,.931,-.08,.781,.174,.014,.012,ink)
 s.bar(-.05,.917,.091,.834,.186,.022,.031,steel)
 s.box(.086,.836,.194,.067,.033,.174,walnut)
 s.pole([.397,1.404,.115],[.347,1.611,.115],.022,steel,7)
 s.pole([.347,1.604,-.123],[.347,1.604,.369],.022,steel,7)
 for(const k of S)s.pole([.343,1.596,.121+k*.23],[.23,1.577,.12+k*.24],.029,walnut,7)
 s.round(.388,1.513,.173,.073,0,brass,9)
}
function tyreRack(s,o){
 const n=o.n||4
 for(const k of S)s.box(0,k*.372+1.278,-.071,n*.705,.061,.067,oak,WOOD)
 for(let i=0;i<n;i++)for(const h of [.899,1.651])wheel(s,(i+.5-n/2)*.689,h,.022,.337,false)
 for(const k of S)s.box(n*.334*k,1.211,-.124,.094,2.286,.082,ink)
}
function bolts(s,o){
 const n=o.n||7,w=n*.272+.126
 s.box(0,.179,0,w,.294,.821,pine,WOOD)
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*.272,h=.889+s.rnd()*.62,c=choice(s)
   s.turn(x,.311,.127,.122,.123,h,8,c,LINEN)
   s.turn(x,h+.308,.127,.062,.064,.057,8,oak)
   s.turn(x,.311,-.157,.132,.129,h+.266,8,choice(s),LINEN)
 }
 s.spot(0,.018,w*.761,.628,.523)
}
function sewing(s,o){
 const w=o.w||2.864,h=.826
 table(s,{w,h,c:pine,d:.899})
 s.cushion(0,h+.028,0,.907,.074,.362,ink,FLATINK,.027)
 s.cushion(.247,h+.252,-.067,.213,.523,.193,sea)
 s.cushion(0,h+.447,-.066,.746,.166,.216,sea)
 s.cushion(-.293,h+.368,-.071,.154,.269,.148,sea)
 s.pole([-.282,h+.258,-.044],[-.282,h+.116,-.044],.011,steel,6)
 s.round(.296,h+.377,.079,.131,0,ink,17)
 s.round(.296,h+.379,.092,.113,.089,brass,17)
 s.turn(.096,h+.481,-.041,.021,.021,.126,6,steel)
 s.turn(.096,h+.556,-.041,.047,.047,.086,7,port)
 s.box(-.534,h+.096,.068,.691,.032,.426,port,LINEN)
 for(let j=0;j<5;j++){
   const x=w*.299+j*.073
   s.turn(x,h,-.036,.026,.026,.084,7,choice(s))
   s.turn(x,h+.077,-.036,.03,.029,.013,7,ash)
 }
}
function drying(s,o){
 const c=o.c||tile,n=o.n||3
 s.spot(0,.004,n*.666,.83,.423)
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*1.094
   s.cushion(x,.672,0,1.042,1.267,.879,c,STONE,.039)
   s.round(x,.643,.444,.448,0,steel,25)
   s.round(x,.645,.461,.377,0,0x192738,24)
   s.round(x,.645,.474,.431,.394,paper,25)
   s.line(x,1.172,.454,.908,.176,navy)
   s.round(x+.198,1.177,.461,.058,0,brass,9)
   for(let k=-2;k<=2;k++)s.line(x-.161+k*.067,1.183,.479,.034,.05,k%2?cream:honey)
   if(o.active&&i===1)s.moving(x,.649,.476,(m,t)=>{m.rotation.z=t*2.684},q=>{
     for(let j=0;j<6;j++){
       const a=tau*j/6
       q.oval(.207*cos(a),.205*sin(a),.019,.128,.081,.027,choice(q),7)
     }
   })
   else for(let j=0;j<5;j++)s.oval(x+(j-2)*.105,.413+.05*sin(j),.49,.127,.077,.016,choice(s),7)
   s.round(x,.645,.519,.35,.331,0x96a1aa,16,FLATINK,.06,.221,2.135)
 }
 s.box(0,1.331,0,n*1.096,.069,.944,walnut,WOOD)
}
function sockline(s,o){
 const w=o.w||3.596,n=o.n||9,h=o.y||2.286
 const c=[sea,cream,port,honey,spruce,navy,clay]
 for(const k of S)s.pole([k*w*.5,h,0],[k*w*.5,s.b.ceiling,0],.014,ink,5)
 let p=[-w*.5,h,0]
 for(let j=0;j<n;j++){
   const x=(j+.5-n*.5)*w/n,y=h-.22*sin(PI*(j+.5)/n),col=c[(j*3+1)%7]
   s.pole(p,[x,y,0],.011,walnut,5)
   s.box(x,y-.138,0,.13,.269,.041,col,LINEN)
   s.cushion(x+.033,y-.251,0,.211,.107,.073,col,LINEN,.018)
   s.line(x,y-.074,.026,.131,.031,col===cream?navy:cream)
   s.box(x,y+.011,.041,.024,.121,.022,ash)
   p=[x,y,0]
 }
 s.pole(p,[w*.5,h,0],.011,walnut,5)
}
export const tradeArt={letterpress,boiler,posterPress,copy,benchTools,bikeStand,tyreRack,bolts,sewing,drying,sockline}
