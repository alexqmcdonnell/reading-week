// What catches the eye at walking speed. The lamps belong to the wall,
// the bills to the clubs inside, the boxes to the houses up the hill.
import {fixtures} from './fixtures.js'
import {print,numbers} from './paint.js'
import {WOOD,BOARD,FLAT,SEAM,DIAL} from './fabric.js'
const {PI,cos,sin,abs,exp}=Math
const both=[-1,1]
const old=0x372928,walnut=0x613d2a,oak=0x9a633b,elm=0xb0895e,claret=0x86293c,
 brass=0xae803c,shine=0xf4b455,honey=0xe7b363,paper=0xffe9be,ivory=0xfff6db,
 lake=0x40858a,spruce=0x183d34,marine=0x203444,kelp=0x758959,copper=0x658e79,
 coal=0x222731,iron=0x424749,red=0xb82e29,
 cream=0xe5d2b9,sienna=0xaa5b38,orange=0xe36332
const shop=b=>b.kind==='cafe'||b.kind==='bakery'||b.kind==='shop'
function bell(s,a){
 const {fine:f}=s
 const x=a.w*.5-.253,z=.52,h=2.614
 f.box(x,h+.069,z-.185,.083,.098,.509,old)
 f.box(x,h+.027,z,.134,.094,.154,brass)
 f.box(x,h-.066,z,.033,.134,.038,brass,23)
 f.turn(x,h-.194,z,.094,.022,.079,8,shine,23)
 f.turn(x,h-.274,z,.109,.087,.085,8,brass,23)
 f.turn(x,h-.304,z,.148,.103,.047,8,shine,23,0,false,.261)
 f.turn(x,h-.337,z,.148,.149,.041,8,brass,23)
 f.turn(x,h-.398,z,.024,.017,.082,6,old,24)
 f.turn(x,h-.411,z,.039,.03,.044,7,shine,24)
}
// The shopkeeper hears the same impulse as the player. The little
// clapper returns more quickly than its brass shell. No extra draw.
export function swing(g,art){
 const gates=[]
 for(const b of g.world.buildings){
  if(shop(b))for(const q of b.portals){
   gates.push({x:q.x,y:b.y,z:q.z,s:sin(q.yaw),c:cos(q.yaw)})
  }
 }
 let x=0,z=0,on=-10,gate=null,heard=null
 return ()=>{
  const t=g.time||0,p=g.player,tap=g.bellTap
  let near=null
  // When audio is muted an actual crossing still sets brass moving.
  if(p&&!p.airborneRoof&&!p.gliding){
   for(let i=0;i<gates.length;i++){
    const q=gates[i],dx=p.x-q.x,dz=p.z-q.z
    if(abs(dx)>1.85||abs(dz)>1.85||abs(p.y-q.y)>1.9)continue
    const r=dz*q.c-dx*q.s
    if(r>.043&&r<1.008&&abs(dx*q.c+dz*q.s)<.966){near=q;break}
   }
  }
  if(tap&&tap!==heard&&tap.time>on&&t-tap.time<1.44){
   heard=tap
   if(tap.time-on>.162||!gate){x=tap.x;z=tap.z;on=tap.time}
  }else if(near&&near!==gate&&t-on>.251){x=near.x;z=near.z;on=t}
  gate=near
  const age=t-on
  const u=age>=0&&age<1.44?exp(-3.653*age):0
  const angle=.536*u*sin(19.7*age)
  art.doorSwing.value.set(x,z,angle,angle-.157*u*sin(28.1*age))
 }
}
// Framed on both sides when suspended in front of a ribbon window.
function frame(s,id,x,y,z,w,tone,hung=0){
 const {core:c,fine:f}=s
 const h=w*1.511
 c.box(x,y,z,w+.121,h+.127,.139,coal,SEAM)
 f.box(x,y,z+.069,w+.046,h+.054,.053,paper)
 print(c,'bill-'+id,x,y,z+.106,w,h,0xffffff,.281)
 if(hung){
  for(let i of both)f.box(x+i*w*.379,(hung+y)*.5,z,.044,hung-y,.037,brass)
  f.box(x,y,z-.074,w+.084,h+.063,.053,tone)
  f.box(x,y+.117,z-.106,w-.031,.413,.068,cream)
  f.box(x,y-.151,z-.113,w-.203,.068,.086,brass)
 }else{
  f.box(x,y,z-.166,w*.788,h*.679,.281,iron)
 }
 for(const i of both){
  f.box(x+i*(w*.5+.041),y,z+.077,.071,h+.123,.114,tone)
  f.box(x,y+i*(h*.5+.039),z+.092,w+.155,.079,.126,tone)
  f.box(x+i*w*.372,y+h*.5+.084,z+.095,.073,.142,.164,brass)
 }
 f.box(x,y+h*.5+.116,z+.163,w+.289,.071,.497,tone)
 f.box(x,y+h*.5+.05,z+.267,w+.117,.061,.146,ivory,FLAT,'flru',1)
 for(const i of both)for(const j of both)f.round(x+i*(w*.5+.038),y+j*(h*.5+.036),z+.171,.022,0,shine,6,FLAT,.286)
}
function minutes(s){
 const {fine:f}=s,x=5.488,y=1.812
 f.box(x,y,.336,1.156,1.733,.266,iron,SEAM)
 f.box(x,y,.474,1.077,1.684,.057,spruce,WOOD)
 print(f,'clock',x,y-.488,.514,.928,.52,0xffffff,.25)
 f.round(x,y+.286,.53,.473,0,brass,32)
 f.round(x,y+.286,.546,.439,0,0xffffff,28,DIAL,.387)
 f.bar(x,y+.286,x+.046,y+.639,.572,.032,0,coal)
 f.bar(x,y+.286,x-.237,y+.261,.578,.044,0,red)
 f.round(x,y+.286,.588,.044,0,brass,8)
 for(let j=0;j<12;j++){
  const a=PI*j/6
  f.round(x+.471*cos(a),y+.286+.471*sin(a),.601,.019,0,shine,6)
 }
 for(const i of both)f.box(x,y+i*.871,.368,1.268,.074,.366,brass)
}
function wren(s){
 const {fine:f}=s
 frame(s,'archive',3.014,1.72,3.245,.901,spruce)
 // Enamel head of the original book drop. A brass shield, a slit
 // and two faint arrows. Close enough to touch, out of the passage.
 const x=-3.014,Z=3.261
 f.box(x,1.269,Z,.842,.986,.194,spruce,SEAM)
 f.box(x,1.716,Z+.034,.968,.121,.334,brass)
 f.box(x,1.52,Z+.114,.769,.136,.087,brass)
 f.box(x,1.524,Z+.129,.68,.061,.103,coal)
 f.box(x,1.431,Z+.201,.814,.041,.214,honey)
 print(f,'loan',x,1.139,Z+.108,.694,.424,0xffffff,.265)
 for(let j of both)f.bar(x+ j*.104,.914,x,.831,Z+.115,.038,.046,brass)
 // A small flanking bill is also visible coming from Old Library Road.
 frame(s,'archive',-9.879,1.687,.361,.764,oak)
}
function puppet(s){
 const {core:c,fine:f}=s
 frame(s,'puppet',5.571,1.724,.347,1.083,claret)
 // The second display is a cut-paper specimen. Suspended on rods,
 // the gull from opening night will never live down the missing chip.
 const x=-5.571,y=1.785,z=.489
 c.box(x,y,z,1.228,1.732,.269,claret,BOARD)
 f.box(x,y,z+.123,1.142,1.629,.093,marine)
 f.round(x+.053,y+.236,z+.184,.431,0,honey,21,FLAT,.484)
 f.round(x+.003,y+.004,z+.201,.229,0,paper,15)
 f.cut([x-.116,y-.106],[x+.273,y+.235],[x+.394,y+.065],[x+.187,y-.193],z+.203,.062,cream)
 f.round(x+.335,y+.203,z+.248,.136,0,paper,12)
 f.round(x+.369,y+.237,z+.257,.034,0,coal,8)
 f.bar(x+.438,y+.205,x+.59,y+.153,z+.249,.066,.053,orange)
 f.cut([x+.071,y-.09],[x-.392,y+.092],[x-.512,y+.32],[x-.016,y+.117],z+.261,.056,coal)
 f.bar(x+.534,y+.156,x+.457,y-.012,z+.273,.039,.039,shine)
 f.bar(x+.015,y-.289,x-.194,y-.123,z+.23,.045,.055,red)
 for(const i of both){
  f.box(x+i*.228,y+.504,z+.194,.019,.691,.019,brass)
  f.box(x,y+i*.87,z+.11,1.284,.109,.213,brass)
  f.box(x+i*.608,y,z+.091,.114,1.892,.257,brass)
  for(let k=-3;k<=3;k++)f.round(x+i*.605,y+.253*k,z+.236,.028,0,paper,7,FLAT,.847)
 }
 print(f,'pearl',x,y-.541,z+.172,.902,.429,honey,.349)
}
const campus={
 union:['pin',-3.085,1.66,.423,.868,claret,3.451],
 fm:['radio',3.014,1.794,.38,.91,claret,3.442],
 astro:['sky',-3.017,1.74,.43,.879,marine,3.449],
 stars:['sky',2.734,1.61,.465,.838,iron,3.472],
 arena:['rink',-2.862,1.714,.432,.939,spruce,3.453],
 botany:['fern',-2.895,1.6,.449,.763,spruce,3.437],
 glass:['fern',-2.927,1.59,.441,.717,copper,3.342]
}
function notices(s){
 const {b}=s
 switch(b.id){
  case 'bell':frame(s,'bell',-5.534,1.77,.343,1.027,brass);minutes(s);break
  case 'archives':wren(s);break
  case 'stage':puppet(s);break
  default:if(campus[b.id])frame(s,...campus[b.id])
 }
}
// A few damp rubber boots, borrowed and paired in a hurry.
function boots(s,x,z,colour){
 const {fine:f}=s,band=colour===red?paper:honey
 f.box(x,.037,z,.734,.12,.576,coal,BOARD)
 for(const d of both){
  const u=x+.133*d
  f.box(u,.162,z+.041,.192,.147,.374,coal)
  f.box(u,.206,z+.176,.182,.107,.185,colour)
  f.turn(u,.195,z,.132,.105,.318,7,colour)
  f.turn(u,.481,z,.114,.115,.07,7,band)
  f.turn(u,.537,z,.089,.082,.017,7,old)
 }
}
function hamper(s,x,z){
 const {fine:f}=s
 f.box(x,.246,z,.647,.423,.428,oak,BOARD)
 for(const d of both){
  f.box(x,.096,z+d*.183,.724,.172,.103,elm,WOOD)
  f.box(x,.401,z+d*.183,.724,.172,.103,elm,WOOD)
  f.box(x+d*.296,.257,z,.083,.523,.549,walnut)
 }
 for(let i=-1;i<=1;i++){
  const u=x+i*.171
  f.turn(u,.419,z,.071,.063,.211,7,i?paper:copper)
  f.turn(u,.622,z,.064,.042,.063,7,i?paper:copper)
  f.turn(u,.682,z,.047,.047,.039,7,i?red:shine)
 }
}
function leaves(s,x,z,col){
 const {fine:f}=s
 f.turn(x,.039,z,.212,.23,.294,8,sienna)
 f.turn(x,.303,z,.252,.25,.091,8,red)
 f.turn(x,.379,z,.21,.211,.032,8,old)
 for(let j=0;j<7;j++){
  const a=j*PI/3.5,x0=x+.157*cos(a),z0=z+.149*sin(a),y=.611+.187*cos(a*3.691)
  f.turn(x0,.348,z0,.081,.122,y-.337,6,j%2?kelp:spruce)
  f.turn(x0,y,z0,.113,.093,.127,6,j%3?col:shine)
 }
}
function home(s){
 const {b,fine:f}=s
 const id=b.id.indexOf('cottage')===0?Number(b.id.slice(7)):s.year
 const mark=id%3,oldest=b.id==='cottage1'||b.id==='cottage0'
 const side=s.sign,x=side*(oldest?1.873:1.79)
 // Scuffed local doormat, with its old striped weave still legible.
 f.box(0,.037,.914,1.42,.059,.663,mark===1?marine:oldest?spruce:walnut,BOARD,'tfrbl')
 for(let j=-2;j<=2;j++)f.box(0,.071,.924+.109*j,1.362,.021,.037,mark===2?elm:cream,FLAT,'t')
 if(mark===0)boots(s,x,.846,oldest?red:kelp)
 else if(mark===1)hamper(s,x,.677)
 else leaves(s,x,.78,id%2?orange:ivory)
 if(oldest){
  f.box(-x,1.531,.541,.624,.647,.164,red,BOARD)
  f.box(-x,1.856,.584,.696,.097,.276,spruce)
  f.box(-x,1.694,.628,.468,.092,.073,brass)
  f.box(-x,1.694,.672,.392,.043,.037,coal)
  numbers(f,id+1,-x,1.407,.659,.242)
 }
}
// A shop display too small for a window. Angled timber bobbins and silk
// swatches tell the story at arm's length without a line of copy.
function spindle(s){
 const {fine:f}=s,x=1.994,z=.563
 f.box(x,1.124,z,.677,.531,.153,walnut,WOOD)
 for(let j=-1;j<=1;j++){
  const X=x+.194*j,y=1.07+.119*cos(j)
  f.turn(X,y-.231,z+.129,.093,.094,.396,8,j===0?red:j>0?lake:honey)
  for(const i of both)f.turn(X,y-.073+i*.194,z+.129,.111,.107,.067,8,oak)
 }
 f.box(x,1.421,z+.123,.798,.085,.349,walnut)
 f.box(x,1.698,z,.539,.59,.076,spruce)
 f.round(x,1.694,z+.116,.244,.189,brass,18)
 for(let j=0;j<9;j++){
  const a=j*PI/4.5
  f.bar(x,1.694,x+.211*cos(a),1.694+.211*sin(a),z+.111,.027,0,brass)
 }
 f.round(x,1.694,z+.153,.059,0,shine,8)
 for(let i of both)f.box(x+i*.202,1.539,z+.054,.033,.211,.069,brass)
}
export function frontage(s){
 const {b,core:c,fine:f}=s
 for(const a of s.sides){
  if(!a.hasDoor)continue
  for(const sheet of [c,f])sheet.face(a.U,a.V,a.a)
  if(shop(b))bell(s,a)
  if(a.side!=='front')continue
  notices(s)
  fixtures(s)
  if(b.kind==='house')home(s)
  if(b.id==='sleeves')spindle(s)
 }
 c.face();f.face()
}
