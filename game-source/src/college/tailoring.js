// The painted canvas on Pencil Hill is cut to fit each bay, with seams
// following the old woodwork. Coordinates refer to a single shop window.
import {FLAT,SEAM,WOOD} from './fabric.js'
import {ECHO,TAIL} from './peal.js'
const dark=0x20303a,iron=0x222629,spruce=0x164339,jade=0x368175,lake=0x266477,
  brass=0xc58544,ivory=0xfff3d9,cream=0xfbe6bc,linen=0xd9be9d,wheat=0xe8ac51,
  sunshine=0xffc446,pear=0xb0b355,pink=0xe88876,rust=0xc34a30,wine=0x842331,
  pool=0x68beb7,copper=0x95603a,blue=0x183e62,berry=0x843240,chestnut=0x582e22
const {sin,cos,PI,min,max,round,abs}=Math
const both=[-1,1]
// Band widths, colours and hem are determined by scraps on hand. Curved
// stays hold the cloth off the windows. The hems flutter separately.
const tailor={
 mugs:[.477,1.372,.46,[wine,ivory,rust,ivory],'drop'],
 sleeves:[.668,1.383,.468,[pool,spruce,cream,rust,jade,cream],'pennant'],
 bagel:[.506,1.217,.407,[wheat,wheat,ivory,cream],'eyelet'],
 butter:[.541,1.336,.523,[spruce,spruce,jade,spruce],'gilt'],
 pub:[.707,1.331,.517,[spruce,0x17372c],'gilt'],
 spoon:[.38,1.214,.39,[lake,jade,cream,cream],'scallop'],
 maple:[.498,1.648,.481,[rust,ivory,wine,ivory],'eyelet'],
 chippy:[.72,1.201,.424,[jade,spruce,ivory],'pennant'],
 dive:[.681,1.711,.486,[wine,linen],'drop'],
 owl:[.579,1.392,.474,[chestnut,copper,brass],'scallop'],
 dugout:[.428,1.336,.422,[wine,cream,wine],'pennant'],
 apples:[.511,1.485,.465,[rust,wine,0x96332c,cream],'eyelet'],
 summit:[.64,1.263,.429,[blue,ivory,blue,pool],'drop']
}
function rolled(s,x,w,spec){
 const {core:c,fine:f}=s
 const [period,d,sag,inks,hem]=spec,n=max(4,round(w/period)),sign=x<0?-1:1
 const r=w/n*.5,y=2.996-sag
 const Z=[.239,.239+.395*(d-.239),.239+.792*(d-.239),d]
 const Y=[2.996,2.993-.139*sag,y+.498*sag,y]
 for(let i=0;i<n;i++){
  const col=inks[(sign<0?n-i-1:i)%inks.length]
  const a=x-w*.5+i*w/n,k=a+2*r,m=a+r
  for(let j=0;j<3;j++){
   const L=[a,Y[j],Z[j]],R=[k,Y[j],Z[j]],Q=[k,Y[j+1],Z[j+1]],P=[a,Y[j+1],Z[j+1]]
   c.q(P,Q,R,L,col)
   f.q(L,R,Q,P,col)
  }
  c.panel(m,y-.052,d,2*r,.117,col)
  f.q([k,y-.109,d-.033],[a,y-.109,d-.033],[a,y+.003,d-.033],[k,y+.003,d-.033],col)
  f.panel(m,y-.088,d+.016,2*r,.032,hem==='gilt'?brass:hem==='eyelet'?wine:cream)
  if(hem==='drop'||hem==='scallop'){
   const R=min(r,.232)
   f.round(m,y-.104,d+.014,R,0,col,7,FLAT,0,PI,2*PI)
   if(hem==='drop'){
     f.round(m,y-.107,d+.034,R-.025,R-.055,col===ivory?rust:cream,7,FLAT,0,PI,2*PI)
   }
  }else if(hem==='pennant'){
   f.q([a+.029,y-.101,d],[m,y-.317,d+.023],[k-.029,y-.101,d],null,col,TAIL,[0,1,.5,0,1,1])
   f.q([a+.083,y-.108,d+.027],[m,y-.258,d+.059],[k-.083,y-.108,d+.027],null,cream,TAIL,[0,1,.5,.3,1,1])
  }else if(hem==='gilt'){
   f.bar(m-r,y-.106,m-.007,y-.213,d+.017,.073,0,wheat)
   f.bar(m-.031,y-.213,m+r,y-.106,d+.021,.073,0,wheat)
   f.round(m,y-.216,d+.027,.041,0,ivory,6)
  }else if(hem==='eyelet'){
   f.round(m,y-.061,d+.021,.039,.02,brass,8)
   f.round(m,y-.061,d+.026,.019,0,chestnut,6)
  }
  if(i===0||i===n-1){
   const X=i===0?a:k
   if(i===0)c.q([X,y-.02,.243],[X,y-.02,d],[X,Y[2],Z[2]],[X,Y[1],Z[1]],col)
   else c.q([X,y-.02,d],[X,y-.02,.243],[X,Y[1],Z[1]],[X,Y[2],Z[2]],col)
   f.box(X,y-.019,.243+(d-.243)*.5,.047,.066,d-.223,dark)
  }
 }
}
// The print shops made a folded zinc awning the same way as a pamphlet.
// The paper kite class later copied the creases in sailcloth.
const pleats={
 prints:[1.35,.139,1.106,[blue,linen]],
 fix:[1.47,.251,.879,[pool,ivory,blue,ivory]],
 kite:[1.72,.33,1.193,[sunshine,rust,pool,cream,pink,wine]],
 flock:[1.206,.261,1.71,[ivory,pink]],
 wool:[1.583,.301,1.318,[chestnut,cream,wine,wheat]],
 lifeguard:[1.145,.179,.871,[pool,lake,ivory]]
}
function folded(s,x,w,[d,h,t,inks]){
 const {core:c,fine:f}=s,N=2*max(2,round(w/t)),dx=w/N
 const edge=i=>[x+(i-N*.5)*dx,2.513+(i%2)*h,d-.224*(i%2)]
 const seam=i=>[x+(i-N*.5)*dx,2.982,.216]
 for(let i=0;i<N;i++){
   const P=edge(i),Q=edge(i+1),R=seam(i+1),S=seam(i)
   const a=inks[(x>0?i:N-i-1)%inks.length]
   c.q(P,Q,R,null,a);c.q(P,R,S,null,a)
   f.q(S,R,P,null,a);f.q(R,Q,P,null,a)
   f.bar(P[0],P[1],Q[0],Q[1],d-.11,.061,.269,i%2?a:dark)
   if(i%2===0)f.box(P[0],P[1]-.028,P[2],.098,.133,.092,brass)
 }
}
// Neon lips cast long shadows over the high glass. A T-section folded
// back against the wall and little wire stays keep the ends honest.
const shelf={
 bike:[1.518,iron,ivory,0xe34531],
 discs:[1.347,iron,sunshine,pool],
 ferry:[1.33,blue,ivory,pool],
 laundry:[1.521,lake,pool,ivory],
 nook:[1.153,spruce,wheat,linen],
 covert:[1.365,dark,copper,jade]
}
function visor(s,x,w,[d,col,edge,tip]){
 const {core:c,fine:f}=s,y=2.644
 c.box(x,y,.199+d*.5,w+.077,.214,d,col,SEAM)
 const z=d+.161
 f.box(x,y+.084,z,w+.104,.042,.184,edge,FLAT,'frlt',.247)
 f.box(x,y-.048,z+.049,w+.137,.059,.127,tip,ECHO,'frlu',.553)
 f.box(x,y-.115,z-.13,w-.113,.044,.144,ivory,FLAT,'uflr',.66)
 for(let j of both){
   const X=x+j*(w*.5-.26)
   f.face(X,s.b.d*.5,PI/2)
   f.bar(-.339,3.296,-d,2.7,0,.059,.059,dark)
   f.box(-.344,3.282,0,.174,.188,.127,dark)
   f.round(-d,2.677,.075,.087,0,brass,8)
   f.face(0,s.b.d*.5)
 }
}
export function shade(s,x,w){
 const id=s.b.id
 if(tailor[id])rolled(s,x,w,tailor[id])
 else if(pleats[id])folded(s,x,w,pleats[id])
 else if(shelf[id])visor(s,x,w,shelf[id])
 else rolled(s,x,w,[.477,1.312,.405,[s.b.colour,cream],'drop'])
}
export function sideShade(s,x,w){
 rolled(s,x,w,s.b.id==='bike'?[.4,1.19,.391,[rust,cream],'drop']:tailor.sleeves)
}
