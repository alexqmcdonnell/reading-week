// The volunteer lamp was taken out of service before the new observatory
// was built. A split lens and four thick red filters survive at MacLeod.
// The students put every brass screw back in the wrong place.
import {inlay} from './visitor.js'
import {sphere} from '../rooms/orrery.js'
import {oak,ash,walnut,ink,port,spruce,cream,copper,brass,steel,navy,WOOD,LINEN,FLATINK,tau} from '../rooms/studio.js'
const {sin,cos,PI}=Math
const iron=0x1c222b,petrol=0x153441,crimson=0x781d2f,bright=0xff5131,gold=0xffd583,creamLight=0xffedb1,storm=0x412232
const pair=[-1,1]
function plateNumber(s,x,y,z){
  const digits=['bc','abcdefg','abc','abcdefg']
  // Four cast letters from the keeper's case.
  const bars=[
    [0,2,1,2],[1,2,1,1],[1,1,1,0],[0,0,1,0],[0,0,0,1],[0,1,0,2],[0,1,1,1]
  ]
  for(let i=0;i<4;i++){
    const pos=x-.476+i*.269
    for(let j=0;j<7;j++)if(digits[i].includes('abcdefg'[j])){
      const [a,b,c,d]=bars[j]
      s.bar(pos+a*.134,y+b*.113,pos+c*.134,y+d*.113,z,.033,.016,creamLight)
    }
  }
}
export function brassLamp(s,moth){
 s.spot(0,0,2.224,1.354,.741)
 // Octagonal casting, scalloped aprons, buckled sheet copper.
 for(const [y,h,a,b,c] of [[.022,.162,1.561,1.554,iron],[.181,.092,1.573,1.551,copper],[.27,.21,1.532,1.419,petrol],[.477,.039,1.486,1.442,brass]]){
   for(let j=0;j<12;j++){
     const at=(t,y,r)=>[r*sin(t*PI/6),y,.389*r*cos(t*PI/6)]
     s.q(at(j,y,a),at(j+1,y,a),at(j+1,y+h,b),at(j,y+h,b),c)
     s.q([0,y+h,0],at(j,y+h,b),at(j+1,y+h,b),null,c)
   }
 }
 s.box(0,.235,.609,1.21,.389,.061,copper)
 s.line(0,.235,.65,1.165,.34,petrol)
 plateNumber(s,0,.107,.676)
 for(const hand of pair){
   const x=hand*1.355
   s.at(x,0,0,()=>{
     s.turn(0,.357,0,.288,.243,.591,9,iron)
     s.turn(0,.915,0,.224,.176,.131,11,copper)
     s.turn(0,1.013,0,.139,.139,1.473,11,petrol)
     s.turn(0,2.452,0,.163,.232,.362,10,copper)
     s.turn(0,2.781,0,.236,.321,.163,9,iron)
     for(const y of [.512,.817,1.073,1.181,2.463,2.583,2.893])s.turn(0,y,0,y<1||y>2.559?.268:.159,y<1||y>2.559?.271:.166,.052,12,brass)
     s.at(hand*.486,0,PI*.09*hand,()=>{
        // Projecting red cut-offs from the old marine lens.
        s.pole([0,1.046,0],[-hand*.442,.762,0],.071,iron,7)
        s.pole([0,2.721,0],[-hand*.442,2.793,0],.071,iron,7)
        s.turn(0,1.151,0,.307,.307,1.376,12,crimson)
        for(let i=0;i<22;i++){
          const r=.261+.089*(1-((i-10)/12)**2)
          s.turn(0,1.198+.06*i,0,r-.047,r,.028,10,i%7===4?gold:bright,FLATINK,0,false,.639)
          s.turn(0,1.226+.06*i,0,r,r-.045,.03,10,crimson,FLATINK,0,false,.387)
        }
        for(const h of [0,1]){
          s.turn(0,1.039+1.461*h,0,.366,.377,.127,12,iron)
          s.turn(0,1.067+1.495*h,0,.383,.386,.059,12,brass)
        }
        for(let i=0;i<4;i++){
          s.box(.359*sin(i*PI/2),1.839,.359*cos(i*PI/2),.037,1.443,.035,iron)
        }
        s.turn(0,2.617,0,.373,.074,.228,12,copper)
        s.oval(0,2.911,0,.117,.164,.116,brass,10)
        s.halo(0,1.906,0,.873,.297,.287)
     })
   })
 }
 const y=1.851
 s.pole([0,y,-.177],[0,y,.157],1.409,petrol,68)
 s.round(0,y,.166,1.434,0,copper,69)
 s.round(0,y,.173,1.415,1.284,storm,69)
 s.round(0,y,.184,1.382,1.326,gold,69,FLATINK,.381)
 s.pole([0,y,.146],[0,y,.222],1.293,iron,69)
 s.round(0,y,.227,1.293,1.229,gold,69)
 for(let j=0;j<72;j++){
   const a=tau*j/72,r=j%3?1.313:1.297
   s.bar(r*sin(a),y+r*cos(a),1.384*sin(a),y+1.384*cos(a),.198,.019,.021,j%3?iron:copper)
 }
 s.at(0,0,PI,()=>{
   s.round(0,y,.178,1.41,0,petrol,62)
   for(let i=0;i<5;i++)s.round(0,y,.182,.451+.184*i,.422+.184*i,i%2?iron:brass,51)
   moth(s,0,y,.219,.741,creamLight)
 })
 // A turned stovepipe and hinged storm hood.
 s.box(0,3.268,0,3.144,.097,.586,iron)
 for(const d of pair){
   const x=d*1.603
   s.bar(0,3.911,x,3.291,.024,.122,.553,copper)
   s.bar(0,3.891,x,3.266,.301,.053,.024,gold)
   s.bar(d*1.311,2.991,x,3.273,0,.091,.131,iron)
 }
 s.cut([0,3.323],[1.451,3.323],[0,3.901],null,-.039,.264,petrol)
 s.cut([-1.451,3.323],[0,3.323],[0,3.901],null,-.039,.264,petrol)
 s.turn(0,3.792,0,.278,.226,.259,9,iron)
 s.turn(0,4.038,0,.279,.211,.139,9,copper)
 s.oval(0,4.191,0,.091,.108,.091,brass,8)
 inlay(s,.39,bright,moth)
 s.dust(0,1.882,.621,2.659,2.658,.349,17)
}
// A hand-wound clockwork Earth, old lunar orbit and the brass equator.
// The raised braille-like marks along the outer band were put there by
// a visitor who could not see the moon. Students left them in place.
export function transit(s){
 const year=2.913,H=3.477
 for(let j=0;j<24;j++){
   const at=(u,r,y)=>[sin(u*tau/24)*r,y,cos(u*tau/24)*r]
   const a=at(j,year,3.616),b=at(j+1,year,3.616)
   s.pole(a,b,.083,petrol,7)
   s.pole(at(j,year,3.556),at(j+1,year,3.556),.023,gold,6)
   s.pole(at(j,year,3.673),at(j+1,year,3.673),.028,copper,5)
   if(j%3===0){
     s.pole(at(j,year,3.65),at(j,year,4.672),.034,iron,5)
     s.oval(...a,.144,.144,.144,brass,7,.432)
     s.pole(at(j,1.18,4.38),at(j,year,4.076),.017,brass)
   }
   const theta=(j+.5)*tau/24
   s.at(year*sin(theta),year*cos(theta),theta,()=>{
      s.round(0,3.609,.064,.179,.082,brass,12)
      s.round(0,3.608,.074,.151,0,j%3===2?bright:petrol,12,FLATINK,.33)
      for(let i=0;i<j%4+1;i++){
        s.round(-.032*(j%4)+.061*i,3.608,.087,.014,0,creamLight,5,FLATINK,.72)
      }
      s.oval(0,3.334,0,.048,.08,.048,gold,6,.844)
      s.pole([0,3.559,0],[0,3.378,0],.017,copper)
   })
 }
 s.pole([0,H,0],[0,4.717,0],.071,copper,8)
 s.turn(0,4.31,0,.34,.39,.097,14,petrol)
 for(let j=0;j<4;j++)s.turn(0,4.42+.054*j,0,.22+j*.08,.29+j*.09,.056,17,j%2?copper:iron)
 s.moving(0,H,0,(m,t)=>{m.rotation.set(0,t*.188,.409,'ZXY')},q=>sphere(q,.69))
 s.moving(0,H,0,(m,t)=>{m.rotation.y=t*.372},q=>{
   for(let i=0;i<3;i++){
     const r=.914+i*.123
     const u=tau*i/3
     for(let j=0;j<24;j++){
       const at=a=>[r*sin(a)*cos(u),r*cos(a)*.864,r*sin(a)*sin(u)]
       q.pole(at(tau*j/24),at(tau*(j+1)/24),.022,i===0?brass:copper,5)
     }
   }
 })
 s.moving(0,H,0,(m,t)=>{m.rotation.y=-t*.261},q=>{
   const r=2.25
   q.pole([0,.754,0],[r,.41,0],.031,copper,6)
   q.pole([r,.404,0],[r,-.26,0],.022,brass,5)
   q.oval(r,-.319,0,.316,.316,.316,creamLight,13,.767)
   for(let j=0;j<9;j++){
     const a=tau*j/9
     q.oval(r+.274*cos(a),-.349+.081*cos(3*a),.274*sin(a),.051,.057,.052,steel,6,.292)
   }
   q.pole([0,.757,0],[-1.722,.659,0],.026,copper,6)
   q.pole([-1.721,.653,0],[-1.721,-.294,0],.019,brass,5)
   q.oval(-1.721,-.196,0,.162,.202,.161,crimson,10,.461)
 })
}
// The lower hem of a fabric baffle clears the windows, keeping the
// telescope dark without hiding the room completely.
export function blackout(s){
 const n=19
 for(let j=0;j<n;j++){
   const x=-2.403+j*.267
   s.box(x,2.624,0,.251,2.594,.09,j%2?storm:crimson,LINEN)
   s.pole([x-.104,1.324,.062],[x+.104,1.324,.062],.018,copper,5)
 }
 for(const y of [1.297,3.994])s.box(0,y,.0,5.177,.139,.143,iron)
 for(const d of pair){
   const x=d*2.528
   s.box(x,2.671,0,.183,2.812,.18,petrol)
   s.oval(x,1.191,0,.098,.154,.097,brass)
 }
 // The lake at the base of the lighthouse. Its reflection is broken by
 // the wave crests and patched with tiny squares of gilt tissue.
 s.panel(0,2.644,.086,4.829,2.269,petrol)
 const hx=-.926
 s.round(.103,2.688,.11,.879,0,iron,42)
 for(let j=0;j<16;j++){
   const a=tau*j/16
   const p=(a,d)=>[.103+cos(a)*d,2.688+sin(a)*d]
   s.bar(...p(a,.799),...p(a,1.005),.151,.024,.02,brass)
 }
 s.round(.103,2.688,.164,.856,.831,copper,48)
 s.round(.103,2.688,.181,.771,0,bright,48,FLATINK,.51)
 s.round(.103,2.688,.193,.654,0,gold,48,FLATINK,.67)
 s.round(.103,2.688,.203,.536,0,creamLight,48,FLATINK,.711)
 s.panel(0,2.192,.207,4.827,1.326,petrol)
 for(let j=0;j<17;j++){
   const x=-2+j*.243
   const p=-.114+.161*sin(.53*j)+.046*cos(j*4.59),h=.076+.194*(1+cos(j*1.319))
   s.panel(x,2.747+p,.233,.261,h,iron)
 }
 s.cut([hx-.218,2.277],[hx+.218,2.277],[hx+.092,3.215],[hx-.101,3.215],.245,.014,gold)
 s.panel(hx,3.223,.268,.329,.159,bright)
 s.cut([hx-.16,3.309],[hx+.181,3.309],[hx,3.444],null,.27,.02,iron)
 s.q([hx+.13,3.225,.306],[1.909,3.145,.306],[.448,3.327,.306],null,creamLight,FLATINK,null,.5)
 for(let j=0;j<41;j++){
   const h=cos(j*4.388),x=2.116*cos(j*2.11)
   s.panel(x,2.037+.288*h,.317,.079+.31*absCos(.25*j),.02,j%4?0x4b817f:brass)
 }
}
const absCos=x=>Math.abs(cos(x))

