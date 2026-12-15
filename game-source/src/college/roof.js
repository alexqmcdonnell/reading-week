import {outposts} from './outposts.js'
import {residence} from './residence.js'
import {houses} from './past.js'
import {fronts,shopFront} from './boarding.js'
import {conservatory,observatory} from './wintergarden.js'
import {light,quayRoof} from './harbour.js'
import {terrace,infrastructure} from './frame.js'
import {monitor,boilers,arena} from './industry.js'
import {STONE,BRICK,SLATE,SEAM,WOOD,BOARD,ASHLAR,PARQUET,WINDOW,STANDARD,ORNAMENT,SIGN,FLAT} from './fabric.js'
import {sash} from './walls.js'
const {sin,cos,hypot,PI,min,max,abs,ceil,round}=Math
const cream=0xffebbb,black=0x222d36,iron=0x455461,deep=0x1c2d37,rust=0x9b5743,bronze=0xac7a34,pearl=0xf9ebce,
 timber=0x633d30,copper=0x5c8d83,shadow=0x423c3c
// Roof planes use stable world-scale pattern coordinates on both
// the long and the short pitch. The horizontal flat top is optional.
export function hip(c,x,y,z,w,d,rise,cut,cap,ink,tile=SLATE){
 const a=x-w*.5,b=x+w*.5,L=z-d*.5,R=z+d*.5,h=y+rise
 const A=a+cut,B=b-cut,p=z+cap*.5,q=z-cap*.5
 const front=[a,y,R],right=[b,y,R],back=[b,y,L],left=[a,y,L]
 const U=[A,h,p],V=[B,h,p],W=[B,h,q],X=[A,h,q]
 const f=tile===SLATE?4.4:5.1,j=w/f,k=d/f,Y=hypot(rise,(d-cap)*.5)/f
 const t=hypot(rise,cut)/f,g=cut/f,Z=(d-cap)*.5/f
 c.q(front,right,V,U,ink,tile,[0,0,j,0,j-g,Y,g,Y])
 c.q(back,left,X,W,ink,tile,[0,0,j,0,j-g,Y,g,Y])
 if(cut>0){
  c.q(right,back,W,cap>0?V:null,ink,tile,[0,0,k,0,k-Z,t,Z,t])
  c.q(left,front,U,cap>0?X:null,ink,tile,[0,0,k,0,k-Z,t,Z,t])
 }
 if(cap>0)c.q(U,V,W,X,ink,tile)
}
export function crossGable(c,f,x,z,w,depth,h,rise,bar,back,roof,tile=SLATE){
 const a=x-w/2,b=x+w/2,k=h+rise
 // The entire gable is closed against a view from above. Some
 // project past a hip, leaving the opposite side in full view.
 c.cut([a,h],[b,h],[x,k],null,z-depth*.5,depth+.007,back,BOARD)
 c.box(x,k+.151,z-depth*.5,.155,.127,depth+.226,roof,SEAM)
 f.cut([a-.113,h],[b+.113,h],[x,k+.153],null,z-depth+.014,.083,roof,tile)
 const o=.195
 c.q([a-o,h-.06,z-depth],[a-o,h-.06,z+.14],[x,k+.16,z+.14],[x,k+.16,z-depth],roof,tile)
 c.q([b+o,h-.06,z+.14],[b+o,h-.06,z-depth],[x,k+.16,z-depth],[x,k+.16,z+.14],roof,tile)
 for(const dir of [-1,1]){
  const u=x+dir*(w/2+o)
  c.bar(u,h-.06,x,k+.16,z+.125,.21,.157,bar)
  f.bar(u,h+.044,x,k+.256,z+.14,.078,.236,roof)
 }
 c.box(x,h,z+.05,w+.39,.166,.244,bar)
}
export function vent(s,x,y,z,tone){
 const {core:c,fine:f}=s
 c.box(x,y-1.56,z,.91,3.12,1.04,tone,BRICK)
 c.box(x,y-.05,z,1.165,.27,1.28,0xc9b7a2,ASHLAR)
 for(const i of [-1,1]){
  f.turn(x,y+.037,z+i*.24,.183,.157,.48,8,rust)
  f.turn(x,y+.53,z+i*.24,.167,.2,.104,8,black)
 }
 s.vents.push([x,y+.67,z])
}
export function roofDormer(s,x,z,w,y,rise,depth){
 const {core:c,fine:f}=s,h=y+1.42,r=w/2
 c.box(x,y+.68,z-depth/2,w,1.46,depth,s.trim,BOARD,'frlb')
 c.panel(x,y+.688,z+.02,w-.34,1.153,0x91a0a9,WINDOW,.45)
 f.box(x,y+.666,z+.048,.066,1.13,.12,s.trim)
 f.box(x,y+.4,z+.067,w-.36,.05,.107,s.trim)
 crossGable(c,f,x,z+.064,w,depth,h,rise,s.edge,s.trim,s.roof,s.roofTile)
 c.round(x,h+rise*.38,z+.11,r*.174,0,deep,10)
}
export function needle(c,x,y,z,r,h,col){
 c.turn(x,y,z,r,r*.87,.23*h,8,col)
 c.turn(x,y+.23*h,z,r*1.06,.02,h*.77,8,col)
 c.turn(x,y+h,z,.084,.062,.16,8,bronze)
}
export function roof(s){
 const {b,core:c,fine:f,cap,trim,roofTile,edge}=s,{d,w}=b
 const m=s.form
 if(m==='glass'){conservatory(s);return}
 if(m==='dome'){terrace(s);observatory(s);return}
 if(m==='light'){light(s);return}
 if(s.shed){quayRoof(s);return}
 if(m==='factory'||m==='saw'){
  monitor(s)
  if(m==='factory')boilers(s)
  return
 }
 if(m==='rink'){arena(s);return}
 if(s.ribbon){terrace(s);infrastructure(s);return}
 const h=cap+.129,D=d+.98,W=w+1.15
 const rise=s.rise,mansard=s.mansard
 const head=mansard?max(d*.54,d-6.68):0
 const cut=mansard?2.96:min(w*.27,d*.35)
 c.box(0,cap+.011,0,W,.237,D,edge,FLAT)
 f.box(0,cap+.196,0,W+.106,.105,D+.165,trim,FLAT,'frbl')
 hip(c,0,h+.105,0,W+.142,D+.142,rise,cut,head,s.roof,roofTile)
 c.box(0,h+rise+.138,0,W-2*cut+.135,.211,max(.235,head),s.edge)
 if(mansard)rooftop(s,h+rise+.284,W-2*cut+.146,head+.152)
 if(b.kind==='greenhouse'||b.kind==='lighthouse')return
 // Projecting eaves and brackets. The rhythm follows the plan of each facade.
 for(const side of s.sides){
  if(side.side!=='front'&&side.side!=='back')continue
  f.face(side.U,side.V,side.a)
  const N=round(side.L/(s.big?1.03:.85))
  for(let i=0;i<N;i++){
   const x=(i-(N-1)/2)*side.L/N
   f.box(x,cap-.196,.363,.144,.284,.28,trim,FLAT,'frlu')
  }
 }
 f.face()
 if(s.big){
  for(const i of [-1,1]){
   if(b.id!=='works')vent(s,i*(w*.5-2.29),h+rise*.61+2.8,-d*.042,i>0?0xcbaf93:0xb99f85)
  }
  for(let k=0;k<2;k++){
   const face=s.sides[k*2]
   for(const A of [c,f])A.face(face.U,face.V,face.a)
   if(b.id==='archives'&&k===0||b.id==='stage'||b.id==='fm')continue
   if(b.kind==='hall'){
    // Twin cross gables bookend the central clock.
    const P=w*.5-5.08
    for(const q of [-P,P]){
     crossGable(c,f,q,.59,9.4,11.2,cap-.047,5.65,trim,0xddd0b2,s.roof)
     c.round(q,cap+1.86,.678,1.33,0,trim,18)
     c.round(q,cap+1.86,.693,1.135,0,0xffffff,18,ORNAMENT,.32)
     f.box(q,cap+.35,.672,6.76,.103,.135,0xb39a7c)
     needle(f,q,cap+5.69,.48,.195,1.225,iron)
    }
   }else if(b.kind==='library'||b.kind==='arts'||b.kind==='dorm'){
    if(residence(s,k))continue
    const wide=min(8.34,w*.42)
    crossGable(c,f,0,.59,wide,d*.5,cap+.023,rise+.81,trim,0xe0d9be,s.roof)
    const y=cap+rise*.46
    c.round(0,y,.63,wide*.161,0,trim,20)
    c.round(0,y,.644,wide*.138,0,0xffffff,20,ORNAMENT,.42)
    const n=round((w-wide)*.5/4.5)
    if(n>0)for(let j=0;j<n;j++)for(const dir of [-1,1]){
     const x=dir*(wide*.5+(j+.5)*(w-wide)*.5/n)
     roofDormer(s,x,-.228,1.82,cap+.13,1.17,mansard?2.75:d*.34)
    }
   }
  }
  c.face();f.face()
 }else{
  if(s.upper>0||b.kind==='house'){
   const x=w*(s.sign*.307)
   const side=mansard?-d*.239:-d*.068
   vent(s,x,h+.1+rise*.984+1.31,side,0xab694a)
  }
  if(b.kind==='house'){
   houses(s)
  }else if(s.trade&&fronts.includes(m)){
   shopFront(s)
  }else if(s.trade){
   const n=(s.sign<0||b.w<12)?2:3
   const spacing=w/(n+1)
   if(!s.upper||mansard||s.R()>.38)for(let i=0;i<n;i++){
    const x=spacing*(i-(n-1)*.5)
    roofDormer(s,x,d*.5+.047,1.81,cap+.16,.879,3.93)
   }
  }else if(b.kind==='barn'||b.kind==='boathouse'){
   if(outposts(s))return
   const wide=min(w*.61,9.5),x=0
   crossGable(c,f,x,d*.5+.6,wide,d*.54,cap+.053,rise+.32,s.trim,s.wall,s.roof,s.roofTile)
   const y=cap+rise*.51
   c.box(0,y,d*.5+.61,2.1,1.083,.136,deep)
   for(let i=-2;i<=2;i++)f.box(0,y+i*.18,d*.5+.723,2.04,.117,.136,trim)
  }
 }
}
// On a low mansard, the membranes, copper edges, roof lights and odd
// extractor tell the story of the rooms underneath from above the quad.
function lanternRoof(c,f,x,z,y,w,d,frame){
 c.box(x,y+.129,z,w+.344,.262,d+.305,deep,FLAT,'frblt')
 c.box(x,y+.288,z,w+.264,.146,d+.263,frame,FLAT,'frbl')
 c.box(x,y+.414,z,w,.197,d,0x536b75)
 const a=x-w*.5,b=x+w*.5,A=z-d*.5,B=z+d*.5,top=y+.976,l=y+.504
 c.q([a,l,B],[b,l,B],[b,top,z],[a,top,z],0x679199,SEAM)
 c.q([b,l,A],[a,l,A],[a,top,z],[b,top,z],0x65909d,SEAM)
 c.q([a,l,A],[a,l,B],[a,top,z],null,0x527c7e)
 c.q([b,l,B],[b,l,A],[b,top,z],null,0x4a6769)
 c.box(x,top,z,w+.186,.111,.151,frame)
 for(const sign of [-1,1])c.box(x,l,z+d*.5*sign,w+.173,.114,.124,frame)
 const n=ceil(w/.875)
 f.face(x,z,PI/2)
 for(let j=0;j<=n;j++){
  for(const k of [-1,1])f.bar(k*d*.5,l,0,top,j*w/n-w*.5,.058,.063,frame)
 }
 f.face()
}
function stove(f,x,y,z,h){
 f.box(x,y+.024,z,.686,.138,.693,deep)
 f.turn(x,y+.049,z,.291,.206,.369,8,iron)
 f.turn(x,y+.366,z,.201,.189,h-.283,8,0xa7a395)
 f.turn(x,y+h+.078,z,.313,.312,.106,8,deep)
 f.turn(x,y+h+.181,z,.294,.092,.208,8,0x818681)
}
function rooftop(s,y,width,depth){
 const {b,core:c,fine:f}=s,X=width/2,Z=depth/2
 const side=s.sign
 const light=s.roofTile===SEAM?0x709085:0x737b79
 c.box(0,y-.092,0,width,.18,depth,0x686d75,SEAM,'frblt')
 for(const sign of [-1,1]){
  c.box(sign*X,y+.09,0,.158,.325,depth+.084,deep)
  c.box(0,y+.09,sign*Z,width+.179,.325,.158,deep)
  f.box(sign*X,y+.255,0,.202,.111,depth+.247,light)
  f.box(0,y+.255,sign*Z,width+.333,.111,.202,light)
 }
 const w=min(width*.613,5.21),shape=s.form
 // Clerestories follow the floor beneath them. Deep former printing
 // shops had two runs of worktables. The front gable of the pub leaves
 // room for one short strip of glass behind the bar, at right angles.
 if(shape==='bow'){
  lanternRoof(c,f,side*width*.113,-.199*depth,y,min(width*.346,4.413),1.197,iron)
 }else if(b.id==='mugs'){
  lanternRoof(c,f,1.174,.79,y,3.185,1.921,copper)
  stove(f,-1.654,y+.038,-.052,1.151)
 }else if(['bagel','spoon','butter','apples','maple'].includes(b.id)){
  const X=-side*width*.165
  lanternRoof(c,f,X,depth*.102,y,min(3.11,width*.477),min(depth*.278,2.066),bronze)
  for(const j of [-1,1])stove(f,side*width*.276,y+.067,depth*.125+j*.503,j===1?.979:1.349)
 }else if(width>8.752&&['prints','laundry','dive','covert','wool'].includes(b.id)){
  for(const j of [-1,1])lanternRoof(c,f,j*.226*width,depth*.147,y,min(width*.345,7.79),min(2.789,.311*depth),light)
 }else if(shape==='shoulder'||shape==='parapet'){
  c.box(0,y+.101,depth*.091,width*.671,.211,1.813,iron,SEAM)
  for(let j=-1;j<=1;j++){
   const X=j*.205*width,z=depth*.091
   c.box(X,y+.374,z,width*.173,.413,1.684,light)
   c.box(X,y+.616,z,width*.151,.099,1.489,0x8aafb5,SEAM,'frblt',.227)
   for(let i of [-1,0,1])f.box(X,y+.667,z+i*.738,width*.189,.082,.094,light)
  }
  stove(f,-side*width*.299,y+.086,depth*.361,.881)
 }else{
  lanternRoof(c,f,.058*width,depth*.157,y,w,min(2.171,depth*.41),light)
 }
 if(s.big){
  for(const j of [-1,1]){
   const x=j*width*.321
   lanternRoof(c,f,x,depth*.25,y,w,2.01,light)
   lanternRoof(c,f,x,-depth*.239,y,w,2.01,light)
  }
 }
 // Patched flashing, tar vents and shallow rooftop utilities.
 const x=-X*.674*side,a=-Z*.528
 c.box(x,y+.128,a,1.679,.24,1.247,deep)
 c.box(x,y+.554,a,1.45,.71,1.096,0xb5aa8d,SEAM)
 c.box(x,y+.933,a,1.53,.123,1.19,0x5f625d)
 c.turn(x,y+.981,a,.455,.369,.077,12,deep)
 f.turn(x,y+1.053,a,.271,.266,.025,9,0x666c6f)
 for(let j=-2;j<=2;j++){
  for(let k of [-1,1])f.box(x,y+.54+j*.092,a+k*.561,1.116,.051,.061,0x393d40)
  f.box(x+j*.089,y+1.084,a,.024,.044,.502,deep)
 }
 for(let i of [-1,1])f.box(.29*x,y+.031,a+i*.17,abs(x)*1.37,.069,.095,0x636765)
 f.box(-x*.644,y+.072,a,.25,.14,depth*.389,0x959992)
 if(b.kind==='sports')return
 c.turn(-x*.717,y-.031,a*1.074,.219,.214,.714,9,deep)
 c.turn(-x*.717,y+.667,a*1.074,.374,.237,.182,9,light)
}
