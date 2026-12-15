import {finishes,paving,plaster,archBack,soffit,fretwork,fitting} from './finishes.js'
import {mounted} from './lettering.js'
import {obstacles,galleryShell,galleryFace} from '../upstairs/stairs.js'
import {muted} from './sink.js'
import {joinery,raisedPanel,beginLining} from './lining.js'
import {ribbons} from './frame.js'
// Ground floor walls are opened all the way through. Header, sill, the
// coloured return and the lit transom sit at genuinely different depths.
import {WOOD,ASHLAR,PARQUET,WINDOW,SIGN,FLAT} from './fabric.js'
import {offset} from '../shore.js'
const {PI,sin,cos,abs,min,max,round,atan2}=Math
const ivory=0xffedc8,white=0xffffff,charcoal=0x25343b,brass=0xc59149,
 shade=0x66544c,black=0x17252c,wash=0xd9c8a7,soot=0x594c40
const sideAngles={front:0,right:PI/2,back:PI,left:-PI/2}
const doorsDefault=['hall','library','arts','science','sports','dorm']
function handle(g,b,side,L,hasDoor,s){
 const a=sideAngles[side],{cos:C,sin:S}=Math
 const p=side==='left'||side==='right'?b.w/2:b.d/2
 const u=S(a)*p,v=C(a)*p
 const [cx,cz]=offset(b,u,v),yaw=atan2(S(b.rot+a),-C(b.rot+a))
 const h=s.big?3.05:2.75,w=s.big?2.4:1.8
 if(hasDoor)b.portals.push({x:cx,z:cz,yaw,side,width:w,height:h,u,v})
 function collider(x,y,width,d,dy=0,bottom=-100,bend=0){
  const [X,Z]=offset(b,u+C(a)*x+S(a)*dy,v-S(a)*x+C(a)*dy)
  g.world.box(X,Z,width,d,b.rot+a+bend,bottom,b.y+y,'wall')
 }
 if(hasDoor){
  for(const sign of [-1,1])collider(sign*(L+w)/4,s.cap,(L-w)/2,.34)
  collider(0,s.cap,w,.34,0,b.y+h)
 }else collider(0,s.cap,L,.34)
 return {U:u,V:v,a,L,p,side,hasDoor,w,h,collider}
}
function floor(s){
 const {b,core:c,fine:f,big}=s
 const {d,w}=b,h=b.ceiling
 const W=w*.5-.18,D=d*.5-.18
 const wood=!big||b.kind==='dorm'||b.kind==='arts'
 const base=wood?b.kind==='house'?0xca986c:0xbe9265:0xe4dac6,material=wood?PARQUET:ASHLAR
 // A shallow lip hides naturally uneven path approaches without forcing a step.
 c.box(0,-.068,0,w-.27,.18,d-.27,base,material,'flrb')
 if(c!==muted)paving(s,w*.5-.135,d*.5-.135)
 const lift=b.id==='bell'
 const {timber,lip}=s.finish.ceiling
 if(s.form!=='glass'){
  const section=(x0,x1,z0,z1)=>soffit(s,x0,x1,z0,z1)
  const u=w/2-.08,v=d/2-.09
  if(b.loft){
   for(const panel of b.loft.panels)section(...panel)
   if(lift){
    section(-4.12,4.12,5.38,6.65);section(-4.12,4.12,9.65,v)
    section(-4.12,1.15,6.65,9.65)
   }
  }else if(!lift)section(-u,u,-v,v)
  else{
   section(-u,u,-v,6.65);section(-u,u,9.65,v)
   section(-u,1.15,6.65,9.65);section(4.15,u,6.65,9.65)
  }
 }
 // Inlaid oak / contrasting marble border.
 for(const i of [-1,1]){
  for(const [k,a] of [[.21,.09],[.34,.035]]){
   f.box(i*(W-k),.026,0,a,.004,d-2*k-.36,k<.27?s.lacquer[2]:s.lacquer[3],FLAT,'t')
   f.box(0,.026,i*(D-k),w-2*k-.36,.004,a,k<.27?s.lacquer[2]:s.lacquer[3],FLAT,'t')
  }
 }
 if(s.form==='glass')return
 const N=max(1,round((d-.2)/(big?3.9:3)))
 const radius=big?.14:.09
 fretwork(s,N,W)
 for(let i=0;i<N;i++){
  const z=(i+.5-N/2)*(d-.25)/N
  const beam=(x,length)=>{
   f.box(x,h-.122,z,length,.245,radius*2,timber,s.ribbon&&s.era===3?ASHLAR:WOOD,'fbu')
   f.box(x,h-.236,z,length,.045,radius*2+.064,lip,FLAT,'fbu')
  }
  const slots=b.loft?.wells.filter(([, ,u,v])=>z>u-.15&&z<v+.15)
  if(slots?.length){
   let a=-W
   for(const [x,u] of slots){
    if(x>a)beam((x+a)*.5,x-a)
    a=u
   }
   if(W>a)beam((W+a)*.5,W-a)
  }else if(lift&&z>6.44&&z<9.86){
   beam((-W+1.15)/2,W+1.15);beam((W+4.15)/2,W-4.15)
  }else beam(0,w-.34)
  if(i%2===1&&N>4)continue
  const count=max(1,round(w/(big?8:6)))
  for(let j=0;j<count;j++){
   const x=(j+.5-count/2)*(w-.2)/count
   if(b.loft?.wells.some(([l,r,a,b])=>x>l-.43&&x<r+.43&&z>a-.43&&z<b+.43))continue
   if(lift&&z>6.35&&z<9.99&&x>.84&&x<4.47)continue
   if(s.ribbon&&s.era===3){
    f.box(x,h-.322,z,1.932,.154,.341,0x3a4249,FLAT,'frbl')
    f.box(x,h-.403,z,1.836,.047,.274,0xfff5db,FLAT,'ufrbl',1)
   }else if(big){
    f.turn(x,h-.59,z,.065,.065,.37,6,charcoal,FLAT,0,false)
    f.turn(x,h-.66,z,.36,.096,.12,10,brass,FLAT)
    f.turn(x,h-.82,z,.13,.31,.158,10,0xffdf9e,FLAT,0,false,1)
    f.turn(x,h-.87,z,.038,.138,.064,8,brass)
   }else fitting(s,x,h,z)
  }
 }

}
// The arc is split into wedge stones. Below it, both the hole and the
// wall return are actual geometry. The crown is visible from both sides.
function haunch(s,x,y,r,top,door,ink,tile,n){
 const c=s.core
 for(let i=0;i<n;i++){
  const a=PI*(1-i/n),b=PI*(1-(i+1)/n)
  const l=x+r*cos(a),h=y+r*sin(a),m=x+r*cos(b),k=y+r*sin(b)
  c.q([l,h,.17],[m,k,.17],[m,top,.17],[l,top,.17],ink,tile)
  archBack(s,m,k,l,h,top)
  c.q([l,h,-.17],[m,k,-.17],[m,k,.17],[l,h,.17],s.trim,ASHLAR)
  s.glass.q([x,y,.014],[m,k,.014],[l,h,.014],null,white)
 }
}
export function archivolt(f,x,y,z,r,w,d,ink,n=10,accent=ivory){
 for(let i=0;i<n;i++){
  const a=PI*i/n,b=PI*(1+i)/n
  const P=(a,r)=>[x+cos(a)*r,y+sin(a)*r]
  const R=r+w+(i===n>>1?.06:0)
  f.cut(P(a,r),P(a,R),P(b,R),P(b,r),z,d,i%3?ink:accent,FLAT,false)
 }
}
// Oil-rubbed wood and honey-coloured transoms, real transparent glass.
function groundBay(s,a,x,m,door,arch){
 const {b,core:c,fine:f,big,trade,glass:g,trim,wall,mat,ginger}=s
 const top=b.ceiling+.01
 const width=door?a.w:s.stark?m-(s.form==='glass'?.31:.472):trade&&a.side==='front'?m-.41:min(arch?2.22:2.4,m-(big?.95:.83))
 const r=width*.5
 const y0=door?0:s.stark?.366:trade&&a.side==='front'?.41:big?.85:.86
 const crown=door?a.h:arch?2.86:big?3.89:2.65
 if(s.lining!==muted)joinery(s,a,x,width,y0,crown,door,arch)
 const hh=crown-y0,z=y0+hh*.5
 const frame=s.stark?(s.era===4?0x603e2b:0x26353e):trade&&a.side==='front'?b.colour||black:big?0x3a4549:s.trim
 const reveal=s.stark?frame:big?trim:trade&&a.side==='front'?frame:trim
 const thickness=(m-width)/2
 // The centre interval is air. Side pieces are deliberately coplanar,
 // touching at their endpoints, with decorative courses as a separate relief.
 for(const dir of [-1,1]){
  c.box(x+dir*(m+width)*.25,(top-.82)*.5,0,thickness,top+.82,.34,wall,mat,dir<0?'fr':'fl')
  const X=x+dir*(m+width)*.25
  plaster(s,X-thickness*.5,0,X+thickness*.5,top)
 }
 if(!door){
  c.box(x,(y0-.82)*.5,0,width,y0+.82,.34,wall,mat,'ft')
  plaster(s,x-r,0,x+r,y0)
  g.panel(x,z,.014,width,hh,white)
 }
 if(arch){
  haunch(s,x,crown,r,top,door,wall,mat,10)
  archivolt(f,x,crown,.206,r,.184,.126,trim,11)
 }else{
  c.box(x,(crown+top)*.5,0,width,top-crown,.34,wall,mat,'fu')
  plaster(s,x-r,crown,x+r,top)
  c.box(x,crown+.045,.202,width+.29,.155,.14,reveal,FLAT,'frltu')
 }
 for(const dir of [-1,1]){
  const X=x+dir*(r+.065)
  c.box(X,z,.206,.13,hh+.012,.142,reveal,FLAT,'frl')
  f.box(x+dir*(r+.009),z,-.088,.056,hh,.256,frame,WOOD)
  if(door||arch)f.box(X,crown-.055,.26,.27,.115,.19,trim)
 }
 if(door){
  f.box(x,.036,.15,width,.026,.734,soot,WOOD,'tflr')
  f.box(x,.05,.459,width-.12,.012,.042,brass,FLAT,'t')
  // The hinge bolts transfer to jambs just beyond the clear width.
  for(const sign of [-1,1]){
   const X=x+sign*(r+.134)
   f.box(X,.262,.225,.288,.514,.23,trim)
   f.box(X,crown*.5,.28,.134,crown-.05,.1,frame,WOOD,'frl')
  }
 }else{
  c.box(x,y0-.042,.169,width+.41,.122,.372,trim,FLAT,'frltu')
  f.box(x,crown-.044,.02,width,.084,.143,frame)
  f.box(x,y0+.067,.027,width,.107,.137,frame)
  f.box(x,crown-.55,.044,width,.078,.11,frame)
  const n=trade&&a.side==='front'?max(2,round(width)):big?3:2
  for(let i=1;i<n;i++)f.box(x-r+width*i/n,z,.03,i%2?.064:.085,hh,.112,frame)
  if(!trade||a.side!=='front')f.box(x,y0+hh*.49,.052,width,.052,.071,frame)
  if(arch){
   f.box(x,crown,.055,width,.087,.128,charcoal)
   for(let i=1;i<5;i++)f.bar(x,crown,x+cos(i*PI/5)*r,crown+sin(i*PI/5)*r,.02,.053,.068,charcoal)
   f.round(x,crown+.024,.112,.19,0,charcoal,12,FLAT,0,0,PI)
   f.round(x,crown+.024,.116,.15,0,brass,12,FLAT,0,0,PI)
  }
 }
}
export function sash(c,f,x,y,z,w,h,col,frame,R,arch=false){
 const r=w/2,rim=.122,p=R(),shade=p<.22?0x899da7:p<.62?0xbccbd6:0xe3edf2
 c.panel(x,y,z+.014,w,h,shade,WINDOW,p>.46?p*.78:0)
 c.box(x,y-h/2-.065,z+.073,w+.39,.132,.226,col,FLAT,'frltu')
 c.box(x,y+h/2+.049,z+.041,w+.14,.124,.12,frame,FLAT,'frlu')
 for(const dir of [-1,1]){
  f.box(x+dir*(r+.044),y,z+.035,.099,h+.115,.121,col,FLAT,'frl')
  f.box(x+dir*(r-.028),y,z+.074,.062,h,.064,frame,FLAT,'frl')
 }
 f.box(x,y,z+.035,.053,h,.04,frame,FLAT,'frl')
 f.box(x,y+.046,z+.046,w,.049,.047,frame,FLAT,'ftu')
 if(arch){
  c.round(x,y+h/2,z+.022,r,0,0x2c4249,10,FLAT,0,0,PI)
  archivolt(f,x,y+h/2,z+.059,r,rim,.12,col,9)
  for(let i=1;i<4;i++){
   f.bar(x,y+h/2,x+cos(i*PI/4)*r,y+h/2+sin(i*PI/4)*r,z+.048,.038,0,0xb19c77)
  }
 }else f.box(x,y+h/2+.15,z+.063,w+.32,.125,.207,col,FLAT,'frlt')
}
export function nameboard(s,x,y,z,w,h,frame=brass){
 const {b,core:c,fine:f}=s
 if(mounted(s))return
 if(b.id==='works'){z=1.778;y=5.226}
 c.box(x,y,z,w+.19,h+.158,.13,frame)
 c.panel(x,y,z+.074,w,h,white,SIGN,.86,b.letterUV)
 f.box(x,y+h*.5+.125,z+.036,w+.27,.116,.272,s.trim,FLAT,'frltu')
 f.box(x,y-h*.5-.089,z+.031,w+.211,.062,.211,frame,FLAT,'frlu')
}
// Luminous period lamp with glass held between two brass ferrules.
export function lantern(c,f,x,y,z,col=black,reach=.27){
 c.box(x,y,z+.06,.21,.48,.137,col)
 f.box(x,y+.18,z+reach*.5,.062,.066,reach,col)
 c.box(x,y,z+reach,.215,.38,.215,0xffdc8b,FLAT,'fbrltu',1)
 f.turn(x,y+.18,z+reach,.214,.069,.125,4,col,FLAT,PI*.25)
 f.turn(x,y-.26,z+reach,.033,.184,.074,4,col,FLAT,PI*.25)
 for(const dir of [-1,1])f.box(x+dir*.098,y,z+reach+.111,.027,.39,.022,col)
}
function entrance(s,a){
 const {b,core:c,fine:f,trim,big,trade}=s
 const side=a.side,main=side==='front',h=b.ceiling
 if(big){
  for(const dir of [-1,1]){
   const q=dir*1.74
   c.box(q,1.64,.228,.288,3.43,.226,trim,ASHLAR)
   f.turn(q,.22,.382,.151,.131,2.69,8,wash)
   f.box(q,2.91,.356,.393,.115,.349,trim)
   f.box(q,.178,.37,.432,.36,.44,shade)
   lantern(c,f,dir*2.048,2.69,.18)
  }
  if(main&&b.id!=='archives'&&b.id!=='stage'){
   const w=min(6,b.w*.41)
   nameboard(s,0,b.kind==='hall'?5.734:h+.339,b.kind==='hall'?.763:b.id==='chapel'?1.02:s.form==='hotel'?1.968:.32,w,.573)
  }
 }else if(!trade||!main){
  lantern(c,f,a.w*.5+.425,2.29,.182)
  if(main&&b.kind!=='house'){
   const w=min(3.78,b.w*.44)
   nameboard(s,0,h-(b.id==='lighthouse'?.419:.254),b.id==='lighthouse'?.482:.294,w,.345)
  }
 }
}
// Reliefs standing proud of the wall turn its corners rather than
// stopping short of them. Walls are .34 thick on the face line; the long
// faces (front, back) span the corner, the returns stop inside them. So
// a course on a long face runs out over the return's course, and the
// return's course runs on to meet its back. They abut and never overlap,
// so neither top z-fights.
const long=a=>abs(sin(a.a))<.5
export function lap(a,z,d){return long(a)?max(0,z+d*.5-.17):max(0,z-d*.5+.17)}
export function run(a,L,z,d){return L+2*lap(a,z,d)}
// A corner piece whose inner edge sits k in from the outer corner. Both
// faces show the same width. Returns [centre, length] along the face.
export function quoin(a,k,z,d){
 const inner=a.L*.5-k+(long(a)?0:.34),outer=a.L*.5+lap(a,z,d)
 return [(inner+outer)*.5,max(0,outer-inner)]
}
function elevation(s,a){
 const {b,core:c,fine:f,glass:g,big,trade,wall,trim,mat,cap,storey,ginger}=s
 const L=a.L,isMain=a.side==='front',display=trade&&isMain
 const arch=big&&!s.stark&&b.kind!=='science'&&b.kind!=='sports'
 for(const m of [c,f,g])m.face(a.U,a.V,a.a)
 // Odd numbers of bays reserve a central through route, even when
 // windows are later paired into larger groups.
 const n=max(1,round((L/(big?3.66:display?3.81:3.12)-1)*.5))*2+1
 const M=L/n,h=b.ceiling
 a.n=n;a.m=M
 if(s.lining!==muted){
  s.lining.face(a.U,a.V,a.a+PI)
  raisedPanel(s,a)
 }
 for(let j=0;j<n;j++){
  const front=a.hasDoor&&j===(n-1)/2,x=(j+.5-n/2)*M
  groundBay(s,a,x,M,front,arch)
 }
 if(s.ribbon)ribbons(s,a);else if(a.hasDoor)entrance(s,a)
 if(b.loft)galleryFace(s,a)
 else if(s.upper>0&&!s.ribbon){
  const H=s.upper*storey
  c.box(0,h+.01+H/2,0,L,H,.34,wall,mat,'f')
  for(let i=0;i<s.upper;i++){
   const y=h+(i+.5)*storey
   const total=display&&L>11&&n<4?5:n
   for(let k=0;k<total;k++){
    const x=(k+.5-total/2)*L/total
    if(b.kind==='hall'&&isMain&&abs(x)<4.87)continue
    if((b.id==='sleeves'&&a.side==='left'||b.id==='bike'&&a.side==='right')&&abs(x)<2)continue
    const blind=arch&&i===s.upper-1
    const z=y+(s.upper===1&&display?.15:0)-(blind?.1:0)
    if((b.kind==='library'||b.kind==='science'||b.kind==='dorm')&&L/total>3.62){
     for(const dir of [-1,1])sash(c,f,x+dir*.61,z,.17,.933,storey*(blind?.529:.64),trim,s.frame,s.R,blind)
    }else sash(c,f,x,z,.17,min(L/total*.51,big?1.64:1.3),storey*(blind?.547:.635),trim,s.frame,s.R,blind)
   }
   if(i>0){
    c.box(0,y-storey*.5,.176,run(a,L,.176,.16),.135,.16,s.trim,ASHLAR,'ftu')
    f.box(0,y-storey*.5-.09,.194,run(a,L,.194,.129),.052,.129,soot,FLAT,'fu')
   }
  }
 }
 if(!s.ribbon)c.box(0,h-.082,.21,run(a,L,.21,.227),.236,.227,display?b.colour:trim,FLAT,'frltu')
 if(!s.ribbon)c.box(0,cap-.119,.26,run(a,L,.26,.39),.245,.39,s.edge,FLAT,'frltu')
 if(!s.ribbon)f.box(0,cap-.364,.212,run(a,L,.212,.183),.112,.183,trim,FLAT,'ftu')
 if(big&&!s.ribbon){
  for(let i=0;i<=n;i++){
   const X=(i-n/2)*M
   if(i&&i<n&&(i%2===0||abs(X)<2.2))continue
   // The end piers are quoins: one piece per course across the corner.
   const end=i===0||i===n?(X<0?-1:1):0
   const at=(k,z,d)=>end?quoin(a,k,z,d).map((v,j)=>j?v:v*end):[X,k*2]
   const [p,P]=at(.18,.211,.258),[q,Q]=at(.26,.31,.42),[r,R]=at(.245,.304,.345)
   c.box(p,cap*.5-.22,.211,P,cap+.094,.258,trim,ASHLAR,'flr')
   f.box(q,.38,.31,Q,.96,.42,0xb5a28a,ASHLAR)
   f.box(r,cap-.42,.304,R,.26,.345,trim)
  }
 }
 for(const side of [-1,1]){
  const [x,X]=quoin(a,.2715,.228,.198),[y,Y]=quoin(a,.286,.24,.252)
  c.box(side*x,cap/2,.228,X,cap,.198,display?b.colour:trim,FLAT,'frl')
  f.box(side*y,.49,.24,Y,1.12,.252,0x8e7d6e,ASHLAR)
  const w=(L*.5-(a.hasDoor?a.w*.5:0))
  const m=a.hasDoor?a.w*.5+w/2:w/2
  f.box(m*side,.104,-.186,w,.208,.085,soot,WOOD,'btlr')
  const e=lap(a,.182,.124)
  c.box((m+e*.5)*side,.072,.182,w+e,.447,.124,display?b.colour:0x968b80,ASHLAR,'frlt')
 }
}
// Reserve a building in the world before its architecture enters the
// view. Door rectangles and approach collisions are immediately real.
export function reserve(g,s){
 const b=s.b
 b.portals=[]
 if(!b.doors)b.doors=doorsDefault.includes(b.kind)?['front','back']:['front']
 for(const [name,a] of Object.entries(sideAngles)){
   const width=abs(sin(a))>.5?b.d-.34:b.w+.34
   handle(g,b,name,width,b.doors.includes(name),s)
 }
 obstacles(g,s)
}
export function* walls(g,s){
 const {b,core:c,fine:f}=s
 s.finish=finishes(b)
 s.lacquer=s.finish.lacquer
 if(s.lining!==muted)beginLining(s)
 b.portals=[]
 if(!b.doors)b.doors=doorsDefault.includes(b.kind)?['front','back']:['front']
 s.sides=[]
 for(const [name,a] of Object.entries(sideAngles)){
  const width=abs(sin(a))>.5?b.d-.34:b.w+.34
  const axis=handle(g,b,name,width,b.doors.includes(name),s)
  s.sides.push(axis)
  elevation(s,axis)
  yield
 }
 c.face();f.face();s.glass.face()
 obstacles(g,s)
 floor(s)
 if(b.loft)galleryShell(s)
}

export function structure(g,s){
 const task=walls(g,s)
 while(!task.next().done){}
}
