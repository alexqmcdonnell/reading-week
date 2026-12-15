// Ridge lights on the classrooms, patched seams on the market, tarred
// slates on Cedar. The roof is what you see coming down from the bell.
import {WINDOW,SEAM,BOARD,FLAT,BRICK} from './fabric.js'
import {hip,needle} from './roof.js'
const {PI,abs,max,round}=Math
const lime=0xffefd4,cream=0xdccdad,tarnish=0x659687,clay=0xab5f3e,shale=0x47605d,
 iron=0x323d45,ash=0x92a0a6,copper=0x527d70,deep=0x1e3039,umber=0x6a4839,
 brass=0xc69c55,red=0xa34032,tar=0x384241,pine=0x375148
const pair=[-1,1]
const place=(s,x,z,a=0)=>{s.fine.face(x,z,a);s.core.face(x,z,a)}
function fish(f,x,y,z,tall){
 // The harbour metalworker used a trout silhouette as a shop mark.
 f.box(x,y+tall*.443,z,.077,tall*1.063,.081,iron)
 f.turn(x,y+tall,z,.111,.073,.14,8,brass)
 const Y=y+tall-.526
 f.bar(x-1.287,Y,x+1.271,Y,z,.055,.062,iron)
 f.cut([x+1.14,Y-.214],[x+1.47,Y],[x+1.14,Y+.216],null,z,.058,brass)
 f.cut([x-1.223,Y-.304],[x-.824,Y],[x-1.223,Y+.277],null,z,.069,brass)
 f.cut([x-.834,Y],[x+.011,Y-.298],[x+.941,Y],[x+.078,Y+.28],z,.081,brass)
 f.cut([x-.559,Y+.099],[x-.181,Y+.443],[x+.16,Y+.162],null,z,.078,brass)
 f.round(x+.493,Y+.051,z+.06,.055,0,iron,8)
}
// Salvaged galvanized ventilators. The open slats catch the last
// sunshine and the cap occasionally changes shape along the old docks.
function louvre(s,x,h,z,r,tint,patina,draft=false){
 const {core:c,fine:f}=s
 place(s,x,z)
 const y=h+1.141
 c.box(0,h-.071,0,r*2.014,2.338,r*2.014,tint,BOARD,'frbl')
 c.box(0,h+.13,0,r*2.109,.178,r*2.107,iron)
 c.box(0,y+.014,0,r*2.283,.195,r*2.284,tint)
 for(let i=0;i<4;i++){
  place(s,x,z,i*PI/2)
  c.panel(0,h+.681,r*1.011+.016,r*1.383,.76,iron)
  for(let n=-2;n<=2;n++)f.box(0,h+.669+.132*n,r*1.018+.029,r*1.293,.082,.132,tint,FLAT,'ft')
 }
 place(s,x,z,PI*.25)
 c.turn(0,y+.067,0,r*1.693,.151,r*1.256,4,patina,SEAM)
 if(draft)fish(c,0,y+r*1.218,0,1.444)
 else needle(f,0,y+r*1.201,0,.121,.971,brass)
 place(s)
}
// A strip of roof lighting sits directly on the pitch. The sloping
// glass is edged with rolled lead, without a gap below the frame.
function laylight(s,x,z,y,a,w,d,lift,metal,tint,light=.192){
 const {core:c,fine:f}=s
 place(s,x,z,a)
 const X=w*.5,Z=d*.5,Y=y+.177,L=Y+lift
 c.q([-X,Y,Z],[X,Y,Z],[X,L,-Z],[-X,L,-Z],tint,SEAM,null,light)
 c.box(0,Y-.063,Z,w+.119,.224,.171,metal,FLAT,'trfl')
 c.box(0,L-.049,-Z,w+.125,.269,.213,metal,FLAT,'btrl')
 const n=max(2,round(w/1.182))
 c.q([X,Y-.276,Z],[X,L-.276,-Z],[X,L,-Z],[X,Y,Z],metal)
 c.q([-X,L-.276,-Z],[-X,Y-.276,Z],[-X,Y,Z],[-X,L,-Z],metal)
 f.face(x,z,a+PI/2)
 for(let i=0;i<=n;i++)f.bar(-Z,Y,Z,L,w*(i/n-.5),.105,.098,metal)
 f.box(0,(Y+L)*.5,0,.119,.096,w+.178,metal)
 place(s)
}
function clerestory(s,x,y,z,w,d,colour,frame,metal,pitch){
 const {core:c,fine:f}=s
 place(s,x,z)
 c.box(0,y-.191,0,w,2.444,d,frame,BOARD,'frbl')
 c.box(0,y+.119,0,w+.146,.201,d+.145,deep)
 for(const k of [0,1]){
  place(s,x,z,k*PI)
  c.panel(0,y+.654,d*.5+.023,w-.303,.838,colour,WINDOW,.512)
  const n=round(w/1.431)
  for(let j=0;j<=n;j++)f.box((j/n-.5)*(w-.267),y+.636,d*.5+.049,.121,.884,.147,frame)
 }
 place(s,x,z)
 c.box(0,y+1.055,0,w+.429,.187,d+.358,metal)
 hip(c,0,y+1.118,0,w+.34,d+.247,pitch,.673,0,metal,SEAM)
 c.box(0,y+1.15+pitch,0,w-.82,.156,.194,deep)
 place(s)
}
function school(s){
 const {b,cap,rise,core:c,fine:f}=s,id=b.id
 const H=cap+.234+rise,D=b.d*.5+.561
 const pane=(x,z,w,d,metal,tint,light)=>{
  const Y=H-rise*(abs(z)+d*.5)/D
  laylight(s,x,z,Y,z<0?PI:0,w,d,d*rise/D,metal,tint,light)
 }
 switch(id){
  case 'bell':
   for(const i of pair){
    pane(i*7.674,7.561,4.291,3.841,iron,0x84a6a4,.218)
    pane(i*7.988,-6.227,4.977,3.218,tarnish,0x709298,.168)
    c.box(i*8.785,H-.466,0,1.184,1.217,1.17,copper,SEAM)
    c.turn(i*8.785,H+.115,0,.453,.412,.728,10,deep)
    c.turn(i*8.785,H+.812,0,.574,.238,.311,10,brass)
   }
   // A north-facing skylight over the portrait staircase.
   clerestory(s,0,H,0,7.634,3.077,0xc4ddd3,lime,shale,1.217)
   break
  case 'stage':
   clerestory(s,0,H,0,14.031,3.541,0xb5c2c9,red,iron,.677)
   for(let j=-1;j<=1;j++)pane(8.129*j,5.867,6.176,4.277,ash,0x51757d,.136)
   for(let i of pair){
    const x=i*10.214
    c.box(x,H-1.112,0,1.489,3.136,2.093,red,BRICK)
    c.box(x,H+.474,0,1.694,.175,2.281,cream)
    for(let k=-1;k<=1;k++){
     c.turn(x,H+.557,k*.623,.301,.271,.431,8,iron)
     f.turn(x,H+.917,k*.623,.338,.211,.224,8,ash)
    }
   }
   break
  case 'archives':
   clerestory(s,0,H,0,13.55,2.966,0xacc8c7,cream,copper,.983)
   for(const j of pair)pane(8.327*j,4.262,5.136,3.734,tarnish,0x5c8f94,.282)
   break
  case 'eden':
   for(const j of pair)louvre(s,j*6.827,H-.198,0,1.258,lime,copper)
   break
  case 'finch':
   // The attic science rooms were built later than the central gable.
   for(const j of pair)clerestory(s,j*7.813,H-.076,0,5.473,2.791,0xaac0bf,cream,iron,.596)
   break
  case 'tuck':
   for(const j of pair)louvre(s,j*7.166,H-.158,0,.928,cream,tar,j<0)
   break
  case 'reef':
   for(const j of pair)louvre(s,j*5.461,H-.061,0,.771,tarnish,shale)
   break
 }
}
// A bell-shaped stove cap on weathered iron, an in-line rib and a
// square of newer tar paper keep the working roof legible at a glance.
function quay(s){
 const {core:c,fine:f,b,form,cap}=s
 const mill=b.id==='mill',market=form==='gambrel',shed=form==='shed',station=form==='station'
 const w=b.w*.5+.775,L=b.d+.713*2
 const h=cap+.128,rise=market?5.86:station?4.55:shed?3.416:3.219,H=h+rise
 const paint=mill?shale:market?red:shed?tar:iron
 if(market){
  const N=mill?1:2
  for(let j=0;j<N;j++){
   const z=N>1?(j-.5)*8.44:-2.367
   louvre(s,0,H,z,mill?1.346:1.094,mill?cream:lime,paint,j===0)
  }
  if(mill){
   const x=3.923,z=4.112
   c.box(x,H-1.316,z,1.491,4.329,1.601,clay,BRICK)
   c.box(x,H+.874,z,1.712,.311,1.837,cream)
   c.turn(x,H+1.006,z,.53,.493,.684,8,tar)
   c.turn(x,H+1.653,z,.672,.328,.432,8,iron)
   s.vents.push([x,H+2.197,z])
  }
 }else if(b.id==='chippy'){
  louvre(s,0,H-.009,-.683,.866,red,tar,true)
 }else if(b.id==='boathouse'){
  clerestory(s,0,H+.016,0,4.107,3.196,0xa3c5ce,iron,copper,.412)
 }else if(b.id==='bush'){
  fish(c,0,H,4.201,1.738)
 }
 const rib=mill?pine:shed?0x595655:station?0x52616e:market?0x914238:ash
 for(let i of pair){
  place(s,0,0,i===1?0:PI)
  for(let j=-3;j<=3;j++){
   const z=L*.151*j
   if(market){
    const Y=h+rise*.742
    f.bar(w,h+.024,w*.621,Y+.024,z,.079,.097,rib)
    f.bar(w*.621,Y+.024,0,H+.024,z,.077,.093,rib)
   }else f.bar(w,h+.028,0,H+.028,z,.067,.086,rib)
  }
 }
 place(s)
 if(b.id==='rescue'||station)return
 const X=w*(market?.358:.523),D=w*.292,r=market?rise*.258/(w*.621):rise/w
 const Y=H-r*(X+D*.5)
 for(const i of pair){
  if(i>0&&shed)continue
  const d=D
  laylight(s,i*X,market?-.029:-.667,Y,i*PI*.5,L*(market?.566:.401),d,r*d,paint,market?0x789188:0x86a49f,.146)
 }
}
function ridge(s){
 const {b,core:c,fine:f,cap,rise}=s
 const D=b.d*.5+.561,H=cap+.234+rise
 const early=s.era<=1,lab=s.era===4
 if(b.id==='ranger'||b.id==='lightkeeper'){
  louvre(s,0,H-.127,-.71,.779,cream,b.id==='lightkeeper'?red:pine,true)
  return
 }
 if(b.kind==='barn'&&s.form!=='shed'){
  louvre(s,0,H+.006,-1.773,1.136,cream,b.id==='granite'?iron:pine,b.id==='corral')
  return
 }
 if(lab||b.id==='cottage11'||b.id==='cottage6'){
  const w=b.w*.491,d=D*.39
  laylight(s,.317,-D*.51,H-rise*.705,PI,w,d,rise*.39,iron,0x51758b,.214)
 }else if((s.year%3)===0&&early){
  const z=-D*.459
  clerestory(s,-s.sign*1.348,H-rise*.287,z,3.874,2.738,0xc6cdcb,cream,copper,.576)
 }else if(s.form==='home'){
  // Bundled stove vents over the kitchen with a zinc flashing collar.
  const x=-s.sign*b.w*.218,z=-D*.434,h=H-.434*rise
  c.box(x,h-.098,z,1.487,.887,1.216,iron,SEAM)
  for(let j of pair){
   c.turn(x+j*.298,h+.274,z,.201,.19,.758,8,ash,SEAM)
   f.turn(x+j*.298,h+.949,z,.291,.127,.264,8,tar)
  }
 }
}
export function skyline(s){
 const {b}=s
 if(s.ribbon||['glass','dome','light','saw','factory','rink'].includes(s.form))return
 place(s)
 if(s.shed)quay(s)
 else if(s.big)school(s)
 else if(!s.mansard)ridge(s)
 place(s)
}
