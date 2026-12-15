import {oak,pine,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,WOOD,LINEN,FLATINK,tau} from '../rooms/studio.js'
import {late} from './minute.js'
import {table,book,cup,banker,openBook} from '../rooms/home.js'
const {PI,sin,cos,max,exp}=Math
const sides=[-1,1],orange=0xe08b39,bronze=0x875122,night=0x172e38,glass=0xffd788
export const chimeInk=[0x99404a,0xc78434,0x398477,0x37648b]
// A turned profile from the lip through the shoulder. The underside and
// clapper matter when a player looks up from the clock in the atrium.
export function peal(s,x,y,z,k,colour,large=false){
 const n=large?28:9
 const turn=(h,a,b,l,c)=>s.turn(x,y+k*h,z,a*k,b*k,l*k,n,c,FLATINK,0,false,.144)
 turn(0,1,1.031,.087,copper)
 turn(.087,1.031,.849,.126,brass)
 turn(.213,.849,.654,.392,colour)
 turn(.605,.654,.619,.509,colour)
 turn(1.114,.619,.481,.144,brass)
 turn(1.258,.481,.054,.137,colour)
 turn(.009,.883,1,-.01,brass)
 turn(.486,.741,.72,.056,brass)
 s.turn(x,y+.021*k,z,.921*k,.071*k,k,n,bronze,FLATINK,0,false)
 s.turn(x,y-.014*k,z,k*.046,k*.046,k*1.25,5,walnut)
 s.oval(x,y-.061*k,z,k*.148,k*.161,k*.148,brass,large?12:6)
 if(!large)return
 turn(.31,.838,.791,.061,copper)
 turn(.817,.666,.653,.039,brass)
 turn(.931,.666,.653,.078,brass)
 for(let i=0;i<18;i++){
   const a=i*tau/18
   s.at(x,z,a,()=>{
     s.round(0,y+.694*k,k*.679,.052*k,0,i%2?cream:night,7)
     s.round(0,y+.694*k,k*.692,.023*k,0,brass,6)
   })
 }
}
// Same black cap and pale side patches as the birds outside.
function chickadee(s,x,y,z,k=1){
 s.oval(x,y,z,.127*k,.153*k,.209*k,cream,7)
 s.oval(x,y+.098*k,z+.151*k,.137*k,.141*k,.12*k,ink,7)
 s.pole([x,y+.089*k,z+.246*k],[x,y+.088*k,z+.343*k],.047*k,walnut,5,.008)
 for(const j of sides){
   s.oval(x+j*.103*k,y+.057*k,z+.153*k,.049*k,.049*k,.089*k,paper,5)
   s.oval(x+j*.117*k,y+.119*k,z+.186*k,.018*k,.018*k,.021*k,brass,5)
   s.pole([x+j*.096*k,y+.038*k,z+.084*k],[x+j*.201*k,y+.134*k,z-.238*k],.076*k,j<0?sea:steel,6,.029)
 }
 s.pole([x,y+.024*k,z-.147*k],[x,y+.067*k,z-.429*k],.077*k,ink,5,.041)
}
function greatBell(s){
 const g=s.room.plan.g
 const H=s.overhead()
 s.pole([0,H-.059,0],[0,5.86,0],.108,walnut,9)
 s.turn(0,5.775,0,.321,.237,.298,10,brass)
 // The original chandelier hangs from this boss on two thin cables.
 s.pole([0,-.419,0],[0,.163,0],.091,brass,8)
 s.turn(0,.122,0,.387,.203,.252,11,walnut)
 for(const k of sides){
   s.pole([0,.301,0],[2.291*k,5.632,0],.028,ink,6)
   s.pole([2.291*k,5.632,0],[2.291*k,H,0],.042,brass,6)
 }
 s.box(0,5.636,0,5.327,.305,.317,walnut,WOOD)
 s.box(0,5.464,0,5.524,.061,.377,brass)
 s.moving(0,5.476,0,(m,t)=>{
   const r=g.rooms?.gallery?.ring??-20,age=max(0,t-r)
   m.rotation.z=.013*sin(t*1.8)+.481*sin(age*5.591)*exp(-age*.888)
 },q=>{
   q.turn(0,-.662,0,.121,.131,.646,9,copper)
   peal(q,0,-2.523,0,1.427,0xbd793c,true)
 })
 s.moving(0,1.728,0,(m,t,a)=>{
   const tuned=g.profile?.stamps?.['club.upstairs-bell-carillon']
   m.rotation.y=a+t*.23+(tuned?.269*sin(t*2):0)
   m.position.y=1.728+.132*sin(t*.75)
 },q=>{
   for(let i=0;i<4;i++){
     const a=i*PI/2,x=2.478*sin(a),z=2.478*cos(a)
     q.pole([0,.521,0],[x,.521,z],.024,brass)
     q.pole([x,.52,z],[x,-.167,z],.016,walnut)
     q.at(x,z,EAST+a,()=>chickadee(q,0,-.188,0,1.637))
   }
   q.turn(0,.412,0,.337,.263,.245,10,brass)
   for(let i=0;i<32;i++)q.pole([2.486*sin(i*tau/32),.523,2.486*cos(i*tau/32)],[2.486*sin((i+1)*tau/32),.523,2.486*cos((i+1)*tau/32)],.03,copper)
 })
 s.dust(0,1.432,0,5.358,3.572,4.865,41)
 s.halo(0,2.864,0,2.34,.124,.31)
}
const EAST=PI/2
function face(s,y,z,r,c,harbour=false){
 const game=s.room.plan.g
 s.round(0,y,z,r,0,c,30)
 s.round(0,y,z+.014,r*.955,r*.905,brass,30)
 s.round(0,y,z+.021,r*.817,0,cream,30)
 for(let i=0;i<12;i++){
   const a=i*tau/12,u=sin(a),v=cos(a)
   s.bar(u*r*.625,y+v*r*.625,u*r*.764,y+v*r*.764,z+.039,.038*r,.025,i%3?night:port)
 }
 for(const m of [false,true]){
   s.moving(0,y,z+(m?.115:.067),(mesh,t,a,d,h)=>{
     mesh.rotation.order='YXZ';mesh.rotation.z=-(h-(harbour?late(game,t):0))*(m?tau:PI/6)
   },q=>{
     const v=(m?.733:.546)*r
     q.cut([0,-.141*r],[.042*r,.146*r],[0,v],[-.042*r,.146*r],0,.025,m?port:night)
     q.round(0,0,.027,r*.067,0,brass,8)
   })
 }
}
function clockWall(s){
 const C=0x163d42
 s.box(0,3.582,0,7.958,6.971,.159,C,WOOD)
 for(const k of sides){
   const x=k*3.258
   s.box(x,3.745,.083,.231,7.427,.206,oak,WOOD)
   s.box(x,3.633,.193,.114,7.121,.033,brass)
   s.picture(x*.79,1.626,.114,1.247,.804,k>0?'gear':'grand',brass)
 }
 s.box(0,.482,.095,7.891,.317,.154,walnut)
 s.box(0,.637,.18,7.992,.052,.069,brass)
 // Sunburst is large enough to be read across the stair opening.
 for(let i=0;i<24;i++){
   const a=i*PI/12,n=i%2?2.524:2.936
   s.bar(1.679*sin(a),3.611+1.679*cos(a),n*sin(a),3.611+n*cos(a),.125,i%2?.071:.122,.058,copper)
   s.round(n*sin(a),3.611+n*cos(a),.171,.097,0,i%2?oak:brass,6)
 }
 face(s,3.611,.17,1.845,ink)
}
function wallClock(s,{c}){
 s.spot(0,0,1.301,.769)
 s.box(0,1.841,0,1.891,3.544,.608,c,WOOD)
 s.box(0,1.201,.341,1.501,1.413,.074,night)
 for(const k of sides){
   s.turn(.887*k,.474,.317,.102,.101,2.813,8,walnut)
   s.turn(.887*k,.487,.317,.121,.109,.136,8,brass)
   s.box(.563*k,1.171,.411,.049,1.372,.052,brass)
 }
 for(const y of [.142,.386,2.012,3.403])s.box(0,y,.067,2.016,.134,.847,y>.17?oak:walnut,WOOD)
 face(s,2.732,.377,.662,c,c===spruce)
 s.moving(0,1.878,.445,(q,t)=>{q.rotation.z=.273*sin(t*PI+(c===port?0:1.577))},q=>{
   q.box(0,-.466,0,.047,.902,.076,copper)
   q.round(0,-.874,0,.217,0,brass,14)
   q.round(0,-.874,.028,.144,.126,cream,12)
 })
}
function chimeDrum(s){
 const g=s.room.plan.g
 s.spot(0,0,3.051,1.617,.497)
 for(const k of sides){
   const x=1.922*k
   s.box(x,.232,0,.428,.407,2.459,oak,WOOD)
   s.box(x,1.563,0,.367,2.621,.558,spruce,WOOD)
   s.box(x,2.912,0,.494,.192,.813,copper)
   s.round(x,1.797,.334,.302,0,brass,16)
   for(const j of sides)s.pole([x,1.58,j*.191],[x,.386,j*.963],.119,walnut,7)
 }
 s.box(0,.296,0,4.11,.248,1.278,walnut,WOOD)
 s.moving(0,1.731,0,(q,t)=>{q.rotation.x=.227*(t+(g.rooms?.winding||0))},q=>{
   q.at(0,0,EAST,()=>{
     q.round(0,0,1.687,1.081,0,copper,22)
     q.round(0,0,1.696,1.043,.815,brass,22)
   })
   q.at(0,0,-EAST,()=>q.round(0,0,1.687,1.081,0,copper,22))
   for(let j=0;j<24;j++){
     const a=j*PI/12,b=a+PI/12
     const pt=(x,t,r)=>[x,r*cos(t),r*sin(t)]
     q.q(pt(-1.676,a,1.011),pt(-1.676,b,1.011),pt(1.676,b,1.011),pt(1.676,a,1.011),j%2?oak:pine,WOOD)
     for(const side of sides){
       const x=side*1.558
       q.q(pt(x-.137,a,1.044),pt(x-.137,b,1.044),pt(x+.137,b,1.044),pt(x+.137,a,1.044),brass)
       const X=side*(.064+(j*5%13)*.106)
       q.pole(pt(X,a,1.004),pt(X,a,1.153),.041,j%2?copper:brass,7)
     }
   }
 })
}
function tuningFork(s,x,y,z,k=1){
 const w=.071*k
 s.pole([x,y,z],[x,y+.318*k,z],.021*k,steel)
 s.box(x,y+.319*k,z,w*2.08,.036*k,.034*k,steel)
 for(const side of sides)s.box(x+w*side,y+.536*k,z,.029*k,.426*k,.031*k,steel)
 s.turn(x,y,z,.124*k,.081*k,.074*k,9,copper)
}
function tuning(s){
 table(s,{w:4.328,h:.871,d:1.377,c:pine})
 openBook(s,-.419,.873,.15,1.42)
 cup(s,.729,.872,.347,port,true)
 banker(s,-.987,.871,-.346)
 for(const k of sides){
   peal(s,1.159*k,.962,.062,k<0?.176:.288,copper)
   tuningFork(s,k*1.747,.872,-.046,k<0?.834:1.251)
 }
 for(let j=0;j<3;j++)book(s,.424,.874+.051*j,-.147,.318,.252,j%2?sea:port)
}
function clockWorks(s){
 table(s,{w:4.059,h:.935,d:1.735,c:oak})
 s.box(0,.949,0,3.923,.026,1.624,spruce,LINEN,'t')
 for(const k of sides){
   const x=k*1.333
   banker(s,x,.964,-.496)
   for(let j=0;j<4;j++){
     const r=.085+j*.025,X=k*(.662+j*.282),z=.315*sin(j)
     s.turn(X,.964,z,r,r,.04,10,j%2?cream:copper)
     s.turn(X,1.005,z,r*.79,r*.79,.022,10,j%2?brass:walnut)
     s.turn(X,1.025,z,r*.17,r*.17,.053,6,ink)
   }
   cup(s,x*.686,.964,.612,k>0?port:cream)
 }
 openBook(s,0,.963,-.013,2.328)
}
function hangingChimes(s){
 const H=s.overhead()
 s.box(0,5.387,0,5.467,.193,.252,spruce,WOOD)
 for(const k of sides)s.pole([k*2.417,5.407,0],[k*2.417,H,0],.037,brass,6)
 for(let j=0;j<11;j++){
   const x=.472*(j-5),size=.728+(10-j)*.206
   s.turn(x,5.318-size,0,.118,.12,size,10,j%2?brass:copper)
   for(const y of [5.332-size,5.171,5.002])s.turn(x,y,0,.126,.128,.046,8,ink)
 }
}
function benchChimes(s){
 const g=s.room.plan.g
 table(s,{w:4.682,h:.927,d:1.23,c:oak})
 s.box(0,.965,0,2.604,.08,1.034,spruce,LINEN)
 for(const k of sides){
   const x=k*1.257
   s.box(x,1.908,-.243,.089,1.933,.109,walnut,WOOD)
   tuningFork(s,k*1.637,.934,-.224)
   peal(s,k*2.048,.977,.163,.172,copper)
 }
 s.box(0,2.867,-.243,2.674,.121,.183,brass)
 // Four cast birds sit above a mounting rail which accepts the tuning keys.
 for(let j=0;j<4;j++){
   const x=(j-1.5)*.553
   s.moving(x,2.804,-.242,(m,t)=>{
     const elapsed=max(0,t-(g.rooms?.gallery?.impulses?.[j]??-33))
     m.rotation.order='YXZ'
     m.rotation.x=.42*sin(elapsed*16.371)*exp(-elapsed*2.756)
     m.rotation.z=.058*sin(elapsed*8.617)*exp(-elapsed*3.02)
   },q=>{
     peal(q,0,-.491,0,.221,chimeInk[j])
     q.turn(0,-.183,0,.024,.029,.198,7,brass)
   })
   s.box(x,1.05,.286,.391,.073,.416,chimeInk[j],WOOD)
   s.box(x,1.083,.218,.343,.014,.033,cream)
   chickadee(s,x,3.082,-.238,.991)
 }
 s.halo(0,1.602,-.079,1.579,.169,.094)
 s.dust(0,1.678,0,3.544,1.842,1.225,18)
}
export const bellArt={greatBell,clockWall,wallClock,chimeDrum,tuning,clockWorks,hangingChimes,benchChimes}
