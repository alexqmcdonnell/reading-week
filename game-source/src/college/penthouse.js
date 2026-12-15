// The walks on top of Bellwether. There are two ways down from every
// terrace, even with a bike, and space to land a paper plane in between.
import {SEAM,ASHLAR,BOARD,WOOD,FLAT,ORNAMENT} from './fabric.js'
import {roost} from './roost.js'
const {PI}=Math
const ivory=0xffedd0,gold=0xffc14b,ink=0x283340,night=0x1c2832,ash=0x889699,
 patina=0x799391,vermilion=0xc14b36,pewter=0xbac2c6,brown=0x53392f,oak=0xbd7b4f
const both=[-1,1]
function stoop(s,y,r,d,seat){
 const {core:c,fine:f,era}=s
 // A striped tread set below the coping makes a foothold. The
 // ceramic stripe is high-contrast even by the light of the lamp.
 const x=r,z=d-.46,wood=era===4
 c.box(x,y+.181,z,2.317,.454,1.061,wood?brown:ink,wood?WOOD:SEAM,'bfrlt')
 c.box(x,y+.382,z,2.362,.071,1.104,wood?oak:ash,wood?BOARD:SEAM)
 f.box(x,y+.404,z-.524,2.341,.084,.104,wood?ivory:gold)
 f.box(x,y+.422,z+.118,2.32,.042,.066,wood?brown:patina)
 for(let k=-4;k<=4;k++)f.box(x+k*.249,y+.229,z-.545,.115,.219,.062,wood?oak:0x4c555d)
 for(const i of both){
  const l=x+1.263*i
  c.box(l,y+.403,d+.113,.156,.883,.253,wood?pewter:ink)
  c.box(l,y+.812,d+.226,.195,.188,.438,wood?ivory:vermilion)
  if(seat){
   f.box(l,y+.752,d-.038,.188,.093,.109,0xffc263,FLAT,'frblt',.728)
   f.box(l,y+.709,d+.192,.267,.196,.452,night)
  }
 }
}
// Capillary grooves and rust around the iron drain traps.
function outlet(f,x,y,z){
 f.box(x,y-.008,z,.984,.052,1.052,ink,FLAT,'t')
 f.box(x,y+.024,z,.587,.052,.631,patina)
 f.box(x,y+.056,z,.466,.037,.523,night)
 for(let k=-2;k<=2;k++)f.box(x,y+.075,z+.105*k,.49,.033,.041,ash,FLAT,'tfr')
}
function utilities(s,h){
 const {core:c,fine:f,b}=s,{w,d}=b
 const X=w*.5,Z=d*.5
 for(let q of both){
  const j=q>0
  for(const sheet of [f,c])sheet.face(0,0,j?0:PI)
  if(!j||b.kind==='science'||b.id==='press')stoop(s,h,j?w*.127:0,Z,j)
  // The seams and stained strips run only along the edges. Spare
  // inches on a small roof are worth as much as metres on a big one.
  f.box(0,h+.009,Z-.383,w,.021,.248,0x343c4a,SEAM,'t')
  for(let i of both){
   const u=i*(X-1.042),v=Z-.937
   outlet(f,u,h,v)
   f.box(u,h+.018,v-1.692,.137,.042,3.216,patina)
   for(let k=0;k<2;k++)f.box(u,h+.053,v-.686-k*1.943,.226,.053,.184,night)
  }
  for(const A of [c,f])A.face(0,0,j?PI/2:-PI/2)
  stoop(s,h,b.id==='fm'&&!j?-2.746:b.id==='till'&&j?4.27:.4,X,false)
 }
 c.face();f.face()
 if(b.id!=='fm'){
  const x=-w*.27,z=-d*.029
  // Service hatch and transom. Shimmer-free brackets and mail slot.
  f.box(x,h+2.058,z+.237,2.095,.119,.683,ash)
  f.box(x,h+1.992,z+.301,1.352,.082,.187,ivory,FLAT,'frlu',.677)
  f.box(x-.573,h+1.011,z+.167,.063,.378,.071,gold)
  for(let j=0;j<3;j++)f.box(x,h+1.494-.099*j,z+.158,1.037,.056,.089,ink)
  for(let j=0;j<6;j++)f.box(x,h+.161+.076*j,z+.146,1.174,.036,.114,patina)
  f.box(x,h+.11,z+.239,2.072,.247,.446,ink)
  const n=b.kind==='science'?3:2
  for(let j=0;j<n;j++){
   const u=-w*.288+(j-(n-1)*.5)*1.231,v=-d*.246
   c.box(u,h+2.598,v,1.102,.442,1.088,ash,SEAM)
   f.turn(u,h+2.807,v,.472,.422,.083,12,night)
   for(let i=0;i<3;i++){
    const a=i*PI/3
    f.face(u,v,a)
    f.box(0,h+2.915,0,.862,.032,.079,i===1?ink:patina,FLAT,'tfl')
   }
   f.face()
   f.turn(u,h+2.936,v,.104,.113,.088,8,ash)
   for(let i of both)f.box(u+i*.491,h+2.851,v,.064,.125,1.11,pewter)
  }
  const z0=-d*.139,u=-w*.383
  for(let j=0;j<2;j++){
   const v=z0-.248*j
   f.box(u,h+1.273,v,.477,2.759,.119,j?0x928277:ink)
   f.box(u+.23,h+2.477,v,.748,.216,.181,ash)
  }
 }
}
// A potable-water tank borrowed from the original lakeside bakery.
// Resting on an octagonal masonry plinth over the pressure valves.
function water(s,h){
 const {core:c,fine:f,b}=s,x=b.w*.367,z=b.d*.106
 const r=2.328
 c.turn(x,h-.031,z,2.391,2.17,2.51,8,ink,ASHLAR,PI/8)
 c.turn(x,h+2.372,z,2.384,2.384,.299,12,night,SEAM)
 c.turn(x,h+2.651,z,r,r-.101,3.838,16,0xba553a,BOARD,PI/16,false)
 c.turn(x,h+6.414,z,r+.082,r+.121,.192,16,ink)
 c.turn(x,h+6.601,z,r+.114,.341,1.073,16,0x596964,SEAM)
 c.turn(x,h+7.623,z,.393,.354,.473,10,ink)
 f.turn(x,h+8.054,z,.431,.086,.269,10,ash)
 for(let j=0;j<5;j++){
  const R=r+.04-j*.021
  f.turn(x,h+2.866+j*.831,z,R,R,.087,16,brown,FLAT,PI/16)
 }
 for(let j=0;j<8;j++){
  const a=j*PI/4
  c.face(x,z,a);f.face(x,z,a)
  c.box(0,h+1.196,2.161,.235,2.441,.158,ash)
  if(!(j%2)){
   c.round(0,h+4.632,2.343,1.256,0,ivory,16)
   c.round(0,h+4.632,2.364,1.102,0,0xffffff,16,ORNAMENT,.094)
  }
  f.box(.651,h+1.44,2.177,.613,.621,.097,night)
  for(let k=-2;k<=2;k++)f.box(.651,h+1.44+k*.102,2.208,.561,.043,.106,ash)
 }
 f.face(x,z,-PI*.25)
 for(let k of both)f.box(k*.293,h+3.536,2.428,.083,6.943,.093,ash)
 for(let k=0;k<17;k++)f.box(0,h+.391+.393*k,2.452,.624,.071,.088,pewter)
 c.face();f.face()
 for(let k=0;k<2;k++){
  const a=x-.217-k*.476
  c.box(a,h+.153,z-4.923,.372,.314,6.518,patina,SEAM)
  f.box(a,h+.217,z-3.298,.458,.358,.213,ink)
  f.box(a,h+.217,z-5.964,.458,.358,.213,ink)
 }
}
export function terraceLife(s){
 const {b,cap,core:c,fine:f}=s,h=cap+.1675
 c.face();f.face()
 utilities(s,h)
 if(b.id==='till')water(s,h)
 roost(s,h)
 c.face();f.face()
}
