// The east windows at Star Club belong to the Sandwich Orbit Society.
// A lunchbox lid, tin foil, a pickle and an absurdly small twist tie.
// The bent wire lets the whole thing bob a little in its bracket.
import {SIGN,SEAM,FLAT,WOOD} from './fabric.js'
import {pin,ECHO,NEEDLE} from './peal.js'
const {sin,cos,PI}=Math,both=[-1,1]
const night=0x20285c,shadow=0x131d3b,ink=0x122033,orange=0xed6426,
 red=0xb42d25,sun=0xffbf44,toast=0xd98739,bread=0xf8cc7b,cream=0xfff0cf,
 moon=0xffe694,paper=0xfff9ed,leaf=0x709b37,lettuce=0xb9ca59,foil=0xdfebf4,
 blue=0x82adda,silver=0x8ca2bc,holding=0x465b7e,copper=0xb6652a,wire=0xd9bd83
function lunchbox(s){
 const {core:c,fine:f}=s
 const x=.81,y=7.772,z=1.828
 c.box(x,y-.671,.714,.447,4.754,1.145,holding)
 c.box(x,y-.676,1.342,.332,.306,1.13,orange)
 pin(f,x,y,()=>{
  // A diagonal club sandwich seen in section. Each layer sticks out a
  // different amount. The pickled cucumber barely stays on board.
  const p=(u,v,d=0)=>[x+.773*u-.635*v,y+.635*u+.773*v,z+d]
  const tile=(a,b,c,d,hue,k=0)=>f.q(p(...a,k),p(...b,k),p(...c,k),d?p(...d,k):null,hue)
  const rod=(a,b,w,hue,k=0)=>{
    const [X,Y]=p(...a),[A,B]=p(...b)
    f.bar(X,Y,A,B,z+k,w,.043,hue)
  }
  const disc=(a,r,hue,k=0,inner=0)=>{
    const [X,Y]=p(...a)
    f.round(X,Y,z+k,r,inner,hue,15,FLAT,hue===cream?.29:0)
  }
  tile([-2.57,-.463],[1.871,-.543],[2.362,.087],[-2.349,.171],toast)
  tile([-2.346,-.271],[1.837,-.273],[2.162,.03],[-2.212,.132],bread,.027)
  tile([-2.372,.127],[2.367,.107],[2.166,.489],[-2.304,.481],leaf,.04)
  for(let j=0;j<11;j++){
    const X=-2.147+j*.423
    disc([X,.291],.188,j%3?lettuce:leaf,.066+j*.002)
  }
  tile([-2.231,.397],[2.248,.316],[2.109,.792],[-2.167,.72],red,.119)
  tile([-1.442,.726],[-.677,.325],[1.223,.743],null,sun,.138)
  tile([-2.382,.794],[2.401,.668],[1.311,1.739],[-1.637,1.772],orange,.147)
  tile([1.305,1.738],[2.399,.663],[2.799,1.221],[2.177,1.622],bread,.173)
  tile([-1.637,1.763],[1.309,1.726],[1.064,1.916],[-1.389,1.949],cream,.176)
  // Crumpled foil over the end crust. Alternate facets catch the light.
  for(let j=0;j<8;j++){
    const X=-2.68+.592*j,A=-.643-.198*(j%2),B=-.646-.166*((j+1)%2)
    tile([X,A],[X+.591,B],[X+.558,-.311],[X+.047,-.226],j%2?foil:silver,.19)
    tile([X,A],[X+.517,-.39],[X+.106,-.194],null,j%2?silver:paper,.209)
  }
  disc([-.409,1.092],.971,night,.228)
  disc([-.409,1.092],.822,foil,.243)
  disc([-.409,1.092],.737,blue,.257)
  disc([-.411,1.092],.652,shadow,.272)
  // Pilot. A scrap of tomato skin turned out to make a useful scarf.
  rod([-.733,.711],[-.664,1.412],.226,paper,.353)
  disc([-.478,1.29],.32,cream,.364)
  disc([-.376,1.369],.064,ink,.377)
  tile([-.264,1.117],[.068,1.266],[-.22,1.382],null,sun,.387)
  rod([-.827,1.016],[-.458,.819],.129,red,.414)
  rod([-.618,.891],[-.276,.696],.087,orange,.412)
  tile([-2.112,.694],[-1.071,1.58],[-2.684,2.241],null,orange,.272)
  tile([-2.68,2.234],[-1.93,1.924],[-2.461,2.688],null,foil,.293)
  // A single kink in the wire peeks out at the very top.
  rod([-2.573,2.54],[-2.438,2.922],.063,sun,.167)
  rod([-2.438,2.922],[-2.671,3.019],.054,wire,.171)
  for(let j=0;j<5;j++)disc([-.021+.288*j,1.59],.047,cream,.197)
 },NEEDLE)
}
function eclipse(s){
 const {core:c,fine:f}=s,x=6.018,y=8.858,z=1.365
 c.box(x,7.832,.698,.195,3.133,.998,orange)
 c.round(x,y,z,1.927,0,toast,31)
 c.round(x-.031,y+.035,z+.061,1.851,0,moon,31,ECHO,.279)
 // Moon cheese. The three semicircles are bites, not craters.
 for(const [U,V,r] of [[-.623,.811,.372],[.182,-.482,.377],[.944,.369,.164],[-.548,-1.239,.171],[1.194,-.459,.284]]){
   f.round(x+U,y+V,z+.079,r,0,sun,12)
   f.round(x+U-.026,y+V-.067,z+.094,r*.819,0,bread,10)
 }
 for(let i=0;i<3;i++){
   const a=2.959+i*.331
   f.round(x+1.844*cos(a),y+1.844*sin(a),z+.126,.409,0,night,13)
 }
}
function gallery(s){
 const {core:c,fine:f,b}=s,x=-5.522,y=5.154,z=1.798
 c.box(x,y,1.181,7.104,.844,.524,shadow)
 c.box(x,y,1.519,7.232,.912,.342,orange)
 c.panel(x,y,z,7.076,.743,0xffffff,SIGN,.755,b.orbitUV)
 for(let j of both)c.box(x+j*3.01,y-.086,1.141,.111,.392,1.162,copper)
 const X=x-.233,Y=7.348,Z=1.631
 // Two orange slices orbit the porthole of a heavy blue lunchbox.
 c.box(X,Y,1.141,2.202,2.182,.814,orange,SEAM)
 c.box(X,Y+.907,1.18,2.39,.379,.991,sun)
 for(let i of both)f.box(X+.461*i,Y+1.354,1.239,.117,.604,.113,foil)
 f.box(X,Y+1.623,1.241,.973,.115,.119,foil)
 f.round(X,Y,Z+.064,.826,0,shadow,20)
 f.round(X,Y,Z+.076,.712,.657,foil,20)
 f.round(X,Y,Z+.089,.406,0,cream,20,ECHO,.443)
 pin(f,X,Y,()=>{
    for(let i of both){
      f.round(X+1.521*i,Y+i*.343,Z+.174,.289,0,sun,13)
      f.round(X+1.532*i,Y+i*.343,Z+.191,.219,0,orange,13)
      f.bar(X+.96*i,Y+.197*i,X+1.31*i,Y+.31*i,Z+.161,.064,0,foil)
    }
 })
}
export function lunch(s){
 const {b,core:c,fine:f}=s
 if(b.id!=='astro')return
 const a=s.sides[1]
 for(const q of [c,f])q.face(a.U,a.V,a.a)
 c.box(0,6.667,.721,20.616,4.401,.392,night,SEAM)
 c.box(5.274,8.168,.712,6.135,2.929,.448,night,SEAM)
 for(const j of both)c.box(0,6.638+2.209*j,.77,20.712,.14,.512,j<0?orange:foil)
 for(let k=0;k<29;k++){
   const x=-9.944+19.832*((k*19.387)%29)/29
   const y=5.064+3.374*(.5+.497*sin(k*4.718))
   const r=k%3?.062:.118
   f.round(x,y,.943,r,0,k%3?foil:sun,6,ECHO,.306)
 }
 for(let i=0;i<18;i++){
   const p=n=>[-3.939+n*.338,6.661-1.751*sin(2.83*n/18)]
   f.bar(...p(i),...p(i+.62),1.282,.076,0,gold)
 }
 lunchbox(s);eclipse(s);gallery(s)
 c.face();f.face()
}
const gold=sun
