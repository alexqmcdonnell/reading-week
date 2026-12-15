import {portico} from './porticos.js'
import {terraceLife} from './penthouse.js'
// The rapid expansion years, followed in the 2000s by a generation
// of timber and glazed field stations. Same stone plinth, new light.
import {STONE,SLATE,SEAM,WOOD,BOARD,ASHLAR,WINDOW,STANDARD,FLAT} from './fabric.js'
import {numbers,plaque,print} from './paint.js'
import {nameboard,lantern,run,quoin} from './walls.js'
import {hip,needle} from './roof.js'
const {PI,cos,sin,min,max,round}=Math
const oak=0xbc8154,sun=0xffc459,copper=0x558d80,ivory=0xffedce,stucco=0xe0d3bc,
 stone=0xe8d6b9,bronze=0xb18b58,black=0x27353d,blue=0x34586a,pine=0x30473c,ink=0x162432,
 pewter=0x848c94,slate=0x465363,walnut=0x684c37,wafer=0xf5dbb2,brick=0xad5b3c
const sides=[-1,1]
export function ribbons(s,a){
 const {b,core:c,fine:f,cap,upper,storey,era}=s
 const L=a.L,k=era===4,h=b.ceiling
 const no=!!a.hasDoor
 const n=max(3,round((L-.63)/(k?1.78:1.43)))
 const step=(L-.69)/n
 const masonry=k?0x346559:stucco
 const columns=k?oak:masonry
 const D=b.kind==='dorm'
 const paint=b.id==='arena'?0x113f2f:b.colour
 if(upper){
  c.box(0,h+upper*storey*.5,.024,run(a,L,.024,.34),upper*storey,.34,k?0x31504b:paint,ASHLAR,'f')
  for(let j=0;j<upper;j++){
   const y=h+(j+.5)*storey
   const H=storey*(k?.837:D?.634:.72)
   c.box(0,y,.247,L-.359,H+.16,.136,ink,FLAT,'frl')
   for(let u=0;u<n;u++){
    const X=(u+.5-n*.5)*step
    if(D&&u%5===0&&n>8){
     c.box(X,y,.282,step-.024,H+.115,.201,paint,BOARD,'frl')
     f.box(X,y+.239,.412,step-.115,.645,.206,ivory)
     f.box(X,y+.237,.533,step-.18,.428,.073,black)
     for(let r=-2;r<=2;r++)f.box(X,y+.231+.076*r,.592,step-.2,.032,.058,pewter,FLAT,'f')
    }else{
     c.panel(X,y,.323,step-.108,H,0xbac1bd,WINDOW,s.R()>.56?.516:0)
    }
    // Large industrial mullions next to narrower domestic steel ones.
    const depth=(u+j)%5===0?.498:k?.391:.171
    const trim=k?oak:(u%3?black:ivory)
    c.box(X-step/2,y,.224+depth*.5,k?.135:.094,H+.138,depth,trim,k?WOOD:FLAT,'frlt')
   }
   c.box(0,y+.26*H,.356,L-.246,.082,.091,k?bronze:ivory)
   // Sills, hoods and drips turn the corners (see run in walls.js).
   c.box(0,y-.5*H-.098,.24,run(a,L,.24,.437),.147,.437,masonry)
   c.box(0,y+.5*H+.169,.501,run(a,L,.501,.764),.228,.764,masonry)
   f.box(0,y+.5*H+.047,.868,run(a,L,.868,.096),.078,.096,black)
   if(D&&a.side==='front'){
    for(let dir of sides){
     const x=dir*(L*.391)
     c.box(x,y-H*.5-.071,.706,L*.176,.203,1.325,stucco)
     c.box(x,y-.217,1.32,L*.176,.091,.126,black)
     c.box(x,y-.639,1.307,L*.176,.673,.073,paint,BOARD)
     for(let m=0;m<=4;m++)f.box(x+L*.044*(m-2),y-.654,1.357,.051,.804,.075,pewter)
     for(const edge of sides)f.box(x+edge*L*.088,y-.21,.775,.09,.083,1.138,black)
    }
   }
  }
 }
 // Cast-in-place pilasters continue between ground-floor windows.
 for(let i=0;i<=a.n;i++){
  const x=(i-a.n/2)*a.m,end=i===0?-1:i===a.n?1:0
  // The end pilasters are quoins, one piece across the corner.
  const at=(k,z,d)=>end?quoin(a,k,z,d).map((v,j)=>j?v:v*end):[x,k*2]
  const [p,P]=at(k?.107:.1855,.211,.376),[q,Q]=at(.2225,.255,.468)
  c.box(p,cap/2,.211,P,cap+.1,.376,columns,k?WOOD:ASHLAR,'frl')
  c.box(q,.394,.255,Q,.921,.468,slate)
  if(k)f.box(x+.164,cap/2,.437,.083,cap,.18,walnut,WOOD,'frl')
 }
 c.box(0,h-.068,.24,run(a,L,.24,.61),.318,.61,masonry)
 c.box(0,cap,.195,run(a,L,.195,.649),.421,.649,stucco)
 if(!no)return
 const width=min(L*.64,9.57)
 if(a.side!=='front'||!portico(s)){
  c.box(0,3.547,.926,width,.283,2.134,black)
  c.box(0,3.779,.972,width+.211,.237,2.091,paint)
  c.box(0,3.927,.997,width+.28,.063,2.177,k?oak:ivory)
  c.box(0,3.353,1.73,width-.076,.113,.123,0xffdc8d,FLAT,'ufrb',.673)
 }
 for(const i of sides){
  lantern(c,f,i*1.591,2.669,.168)
  f.box(i*1.528,1.729,.284,.137,3.42,.238,k?oak:paint,WOOD)
  f.box(i*1.791,2.167,.319,.126,2.46,.177,k?walnut:ivory)
 }
 if(a.side==='front'){
  nameboard(s,0,3.933,2.056,min(width*.863,6.04),.587,bronze)
  numbers(f,s.year,-1.954,1.629,.277,.256)
  if(b.id==='fm')plaque(f,'line',1.862,1.42,.291,.837,.471)
 }
}
function venting(s,x,h,z,n){
 const {core:c,fine:f}=s
 const width=n*1.028+.571
 c.box(x,h+.44,z,width,.98,1.373,slate,SEAM)
 c.box(x,h+.986,z,width+.096,.151,1.522,pewter)
 for(let i=0;i<n;i++){
  const X=x+(i+.5-n/2)*1.028,H=1.9+(i%2)*.527
  c.turn(X,h+1,z,.33,.316,H,10,pewter,SEAM)
  f.turn(X,h+1.4,z,.395,.395,.082,9,bronze)
  f.turn(X,h+H+.79,z,.395,.395,.082,9,bronze)
  c.turn(X,h+H+1,z,.396,.378,.369,10,black,SEAM)
  c.turn(X,h+H+1.35,z,.32,.329,.04,10,ink)
 }
}
export function terrace(s){
 const {b,core:c,fine:f,cap}=s,{w,d}=b,h=cap+.144
 c.box(0,h-.135,0,w+1.14,.317,d+1.14,slate,SEAM)
 for(const i of sides){
  c.box(i*(w/2+.289),h+.362,0,.394,.79,d+1.004,b.colour,SEAM)
  c.box(0,h+.361,i*(d/2+.321),w+.553,.789,.319,black)
  c.box(i*(w/2+.29),h+.792,0,.471,.089,d+1.06,pewter)
  c.box(0,h+.792,i*(d/2+.324),w+1.011,.089,.488,pewter)
 }
 if(s.form==='dome')return
 if(b.id!=='fm'){
  c.box(-w*.288,h+1.052,-d*.188,w*.201,2.478,d*.297,b.colour,BOARD)
  c.box(-w*.288,h+2.36,-d*.188,w*.226,.187,d*.317,black)
  c.box(-w*.27,h+.964,-d*.029,1.623,2.013,.18,pewter)
  c.box(-w*.27,h+1.61,-d*.026,1.01,.494,.207,black)
 }
 if(b.kind==='science')venting(s,w*.266,h,-d*.348,3)
 else venting(s,w*.292,h,-d*.299,1)
 // Roof batteries and tilted marine-blue solar glass on the new labs.
 if(s.era===4){
  for(let i=0;i<3;i++){
   const Z=.039*d+i*1.667,W=w*.414
   c.q([-W,h+.171,Z+1.439],[W,h+.171,Z+1.439],[W,h+.872,Z],[-W,h+.872,Z],0x33496b,SEAM)
   for(let k of [0,1])c.box(0,h+(k?.882:.171),Z+(k?0:1.447),W*2+.115,.067,.065,pewter)
   // Folded rear skin and frame. Launching from a panel should
   // never expose a floating glass triangle underneath.
   c.q([W,h+.011,Z],[-W,h+.011,Z],[-W,h+.869,Z],[W,h+.869,Z],slate,SEAM)
   c.q([W,h+.171,Z+1.439],[W,h+.034,Z],[W,h+.872,Z],null,pewter)
   c.q([-W,h+.171,Z+1.439],[-W,h+.872,Z],[-W,h+.034,Z],null,pewter)
   f.face(0,0,PI*.5)
   for(let n=0;n<=12;n++){
    const X=(n-6)*W/6
    f.bar(-Z-1.445,h+.174,-Z,h+.885,X,.049,.078,pewter)
   }
   f.face()
  }
 }
 terraceLife(s)
}
export function infrastructure(s){
 const {b,core:c,fine:f,cap}=s
 if(!s.ribbon)return
 // Sun-bleached pipes and elbows of the older facilities.
 for(let i of sides){
  c.face(i*b.w/2,0,i*PI/2);f.face(i*b.w/2,0,i*PI/2)
  if(s.era===3&&b.id!=='arena'){
   const x=b.d*.34
   for(let j of sides){
    const X=x+j*.176
    c.turn(X,.111,.603,.139,.137,cap+.998,8,j<0?brick:pewter)
    for(let k=0;k<6;k++)f.turn(X,.37+cap*k/6,.603,.187,.181,.107,7,black)
    f.box(X,cap+1.024,.067,.271,.261,1.38,pewter)
   }
  }
  // Inset mosaic on the side canopy, made from surplus pool tiles.
  for(let k=-8;k<=8;k++){
   const h=4.619,x=k*.427,p=s.era===3?b.colour:slate
   f.cut([x-.191,h],[x,h-.21],[x+.19,h],[x,h+.204],.596,.084,k%4===0?ivory:k%5?bronze:p)
  }
  if(s.era===4){
   const x=.291*b.d
   for(let j=-5;j<=5;j++){
    const X=x+j*.253,depth=.423+.291*sin(j*.587)
    f.box(X,cap*.54,.443+.5*depth,.098,cap*.967,depth,oak,WOOD,'frl')
   }
  }
 }
 c.face();f.face()
 if(b.id==='fm'){
  c.box(3.4,cap+.513,b.d*.5-.565,4.142,1.914,.198,ink)
  print(c,'onair',3.4,cap+.53,b.d*.5-.441,3.78,1.819,0xffffff,.67)
 }
}
