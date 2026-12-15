// The trial print is clipped out in the open at the student observatory.
// On the mountain the original volunteer lantern serves as a porch light.
import {FLAT,SEAM,WOOD,BOARD} from './fabric.js'
import {ECHO,pin,NEEDLE} from './peal.js'
import {numbers} from './paint.js'
const pair=[-1,1],{sin,cos,PI,abs}=Math
const petrol=0x102f3c,midnight=0x10243b,green=0x1b584f,moss=0x28655c,oxide=0x3a8984,
 copper=0xaa582c,brass=0xb68345,gold=0xf6b54f,honey=0xffd087,amber=0xed8c2a,lamp=0xffe9aa,
 red=0x862829,paper=0xffedc7,warm=0xf5e2bf,timber=0xb17445,
 rose=0xf77d84,biscuit=0xddb284,teal=0x47a0b4,sky=0x85c2cf,
 cyan=0x1f5b85,indigo=0x183053,lime=0xe2ca63,linen=0xfff8e6,nut=0x775441
function flare(f,x,y,z,r,col){
   for(let j=0;j<4;j++){
      const a=j*PI*.5,t=r*(j%2?1:.733)
      f.q([x+.21*r*sin(a),y-.21*r*cos(a),z],[x+t*cos(a),y+t*sin(a),z],
        [x-.21*r*sin(a),y+.21*r*cos(a),z],null,col,ECHO,null,.61)
   }
}
function lantern(s){
 const {core:c,fine:f}=s
 // Copper rain hood saved from the old light. The shutters below it
 // stand open onto the bay windows. One copper strip is distinctly newer.
 const x=-7.94,h=4.716,w=3.021,H=10.864
 c.box(x,(h+H)*.5,.472,w,H-h,2.096,petrol,SEAM)
 c.box(x,h+.167,1.236,w+.752,.573,1.519,red,BOARD)
 for(let i of pair){
   c.box(x+i*(w*.5-.136),h+3.089,1.521,.277,6.128,.275,timber,WOOD)
   c.bar(x+i*2.038,h+.6,x+i*1.38,h+2.279,1.084,.32,.969,brass)
   f.bar(x+i*1.379,h+.267,x+i*.667,h+1.644,1.727,.091,.135,copper)
 }
 for(let j=0;j<3;j++){
   const y=h+2.024+j*1.367
   c.round(x,y,1.585,.545,0,brass,16)
   c.round(x,y,1.616,.442,0,j===1?red:midnight,16)
   if(j===1)c.round(x,y,1.651,.274,0,lamp,13,ECHO,.576)
   else flare(f,x,y,1.651,.343,paper)
   f.box(x,y-.72,1.572,2.507,.087,.187,brass)
 }
 c.box(x,H-.296,.314,3.374,.183,3.334,copper,SEAM)
 for(let j=0;j<8;j++){
   const p=k=>[x+2.167*sin(PI*(k+.5)/4),H-.216,.314+2.167*cos(PI*(k+.5)/4)]
   c.q(p(j+1),p(j),[x,H-.216,.314],null,petrol)
 }
 c.turn(x,H-.216,.314,2.167,1.736,.716,8,green,SEAM,PI*.125)
 c.turn(x,H+.437,.314,1.771,1.858,.283,8,brass,FLAT,PI*.125)
 c.turn(x,H+.719,.314,1.702,1.697,1.717,8,amber,ECHO,PI*.125,true,.697)
 c.turn(x,H+2.399,.314,1.89,1.864,.317,8,red,SEAM,PI*.125)
 for(let j=0;j<8;j++){
   const a=PI*(j+.5)*.25,X=x+1.712*sin(a),Z=.314+1.712*cos(a)
   c.turn(X,H+.637,Z,.125,.126,1.914,5,petrol)
 }
 for(let k=0;k<5;k++){
   const y=H+.849+.318*k
   f.turn(x,y,.314,1.719,1.713,.124,8,lamp,ECHO,PI*.125,false,.824)
 }
 c.turn(x,H+2.629,.314,2.116,.537,1.562,8,moss,SEAM,PI*.125)
 c.turn(x,H+4.169,.314,.568,.304,.477,8,oxide,SEAM,PI*.125)
 c.turn(x,H+4.542,.314,.091,.037,.983,6,gold)
 numbers(f,1878,x,h+1.124,1.659,.356)
}
function silk(s){
 const {core:c,fine:f}=s
 const z=1.887,y=6.418
 c.box(0,y-.129,.723,4.11,3.921,1.519,petrol,BOARD)
 for(let i of pair){
   c.box(i*2.712,5.249,.727,1.714,1.717,1.429,petrol,BOARD)
   c.bar(i*3.898,5.813,i*1.479,7.983,.817,.649,1.153,green,SEAM)
   c.bar(i*3.876,5.636,i*2.148,5.644,1.27,.153,.656,brass)
   c.bar(i*1.924,7.777,i*.087,8.881,.806,.317,1.651,copper,SEAM)
   c.bar(i*1.948,7.955,i*.018,9.048,1.023,.143,1.649,brass)
 }
 c.cut([-1.948,7.694],[1.948,7.694],[0,8.819],null,.787,1.463,petrol)
 c.round(0,y,z-.292,1.858,0,brass,29)
 c.round(0,y,z-.276,1.756,0,midnight,29)
 c.round(0,y,z-.261,1.581,1.524,gold,28)
 for(let j=0;j<24;j++){
  const t=j*PI/12,u=cos(t),v=sin(t)
  f.round(1.431*u,y+1.431*v,z-.237,j%3?.035:.061,0,paper,7,ECHO,.43)
 }
 // A pale glass luna moth, tail filaments long enough to brush the
 // lettering. Sunlight and lamplight alternate through the panes.
 const wings=[
   [[.172,.192],[1.126,1.051],[2.175,1.459],[3.672,1.568],[3.966,1.329],[3.773,.731],[3.104,.279],[1.867,-.096],[.526,-.311]],
   [[.201,-.138],[1.137,.144],[2.1,.067],[2.601,-.421],[2.46,-.93],[2.123,-1.193],[1.482,-1.03],[1.106,-.831],[.692,-1.273],[.446,-.787]]
 ]
 for(let d of pair){
  pin(f,0,y,()=>{
    for(let q=1;q>=0;q--){
      const Z=z-.153*q,a=wings[q],colours=q?[copper,brass,honey,amber]:[gold,honey,lamp,paper]
      const p=([x,h])=>[d*x,y+h,Z+.036*x]
      const A=p(a[0])
      for(let j=1;j<a.length;j++){
        const B=p(a[j]),C=p(a[j+1]||a[0])
        f.q(A,d>0?C:B,d>0?B:C,null,colours[(j+q)%4],FLAT,null,.322)
        const k=(B[2]+C[2])*.5+.112
        f.bar(B[0],B[1],C[0],C[1],k,.062,0,gold)
        if(j%2===1)f.bar(A[0],A[1],B[0],B[1],k-.012,.032,0,brass)
      }
    }
    for(let j of [0,1]){
      const X=d*(j?1.818:2.78),Y=y+(j?-.589:.784),Z=z+.193-.143*j
      f.round(X,Y,Z,.279,0,red,13)
      f.round(X,Y,Z+.014,.207,0,petrol,12)
      f.round(X-.069*d,Y+.016,Z+.03,.147,0,lamp,11)
      f.round(X-.106*d,Y+.08,Z+.043,.129,0,petrol,11)
    }
    f.bar(d*.686,y-1.131,d*.488,y-1.668,z+.049,.098,0,lamp)
    f.bar(d*.496,y-1.615,d*.734,y-1.918,z+.049,.066,0,honey)
    f.bar(.026*d,y+.241,.363*d,y+.882,z+.153,.056,0,amber)
    f.bar(.349*d,y+.851,.77*d,y+1.153,z+.153,.038,0,honey)
  },NEEDLE)
 }
 c.turn(0,y-.926,z+.063,.068,.269,.978,7,copper)
 c.turn(0,y-.163,z+.063,.263,.188,.592,7,honey,ECHO,0,true,.667)
 c.round(0,y+.469,z+.27,.157,0,amber,9,ECHO,.47)
 for(let i of pair){
    const x=i*4.472
    c.box(x,4.126,1.49,.553,.372,2.073,red)
    c.box(x,3.792,1.478,.372,1.015,1.873,petrol)
    f.turn(x,3.139,2.427,.272,.252,.269,7,copper)
    f.turn(x,2.651,2.427,.21,.284,.578,7,honey,ECHO,0,true,.864)
    f.turn(x,2.487,2.427,.091,.241,.188,7,brass)
    c.turn(x,4.263,1.83,.136,.134,1.591,7,petrol)
    c.turn(x,5.851,1.83,.266,.023,.466,7,brass)
 }
}
function print(s,trail){
 const {core:c,fine:f}=s,x=5.94,y=6.173,z=1.743
 // The latest print is held up to dry by binder clips and a borrowed
 // stretcher. Gold pinholes remember the actual shape drawn upstairs.
 c.box(x,y,.959,4.119,3.957,.883,nut,WOOD)
 c.box(x,y,1.451,4.413,4.118,.279,paper)
 c.box(x,y,1.607,4.123,3.777,.178,cyan)
 f.panel(x,y,1.712,3.77,3.516,indigo,FLAT,.069)
 const points=trail?.length>2?trail:[[-.84,.296],[-.41,.011],[-.06,.419],[.04,-.218],[.718,-.701],[.547,.368],[.115,.381]]
 for(let i of pair){
   f.box(x+i*1.57,y+2.064,1.629,.261,.316,.19,coal)
   f.box(x+i*1.57,y+2.223,1.613,.128,.231,.091,biscuit)
   for(let j=-2;j<=2;j++)f.round(x+1.974*i,y+j*.67,1.731,.041,0,sky,6)
 }
 let A
 for(let j=0;j<points.length;j++){
   const [u,v]=points[j],X=x+1.559*u,Y=y-1.559*v
   if(A)f.bar(...A,X,Y,z,.043,0,sky)
   A=[X,Y]
   f.round(X,Y,z+.039,j===0?.132:.089,0,lamp,8,ECHO,.637)
   if(j%3===1||j===0)flare(f,X,Y,z+.052,.211,j?paper:rose)
 }
 for(const [u,v] of [[.699,.757],[-.783,-.788],[-.693,.728],[.811,-.763]]){
   flare(f,x+u*1.972,y+v*1.955,z,.146,sky)
 }
}
const coal=0x25343a
function phase(s){
 const {core:c,fine:f}=s,z=1.128
 for(let d of pair){
   c.box(d*9.522,8.524,.587,.197,3.39,1.306,nut,WOOD)
   c.box(d*9.537,10.265,.66,.271,.267,1.199,rose)
   c.box(d*3.417,3.752,1.471,.41,.498,1.841,sky)
   f.box(d*3.417,3.778,2.417,.316,.296,.088,paper,FLAT,'frbl',.439)
 }
 const point=n=>[n*1.868,9.247+n*n*.036]
 for(let j=-5;j<5;j++)c.bar(...point(j),...point(j+1),z,.071,.096,ink)
 for(let i=-4;i<=4;i++){
   const [x,y]=point(i)
   // Nine successive tracing cards, the night before a club night.
   const col=[rose,teal,biscuit,sky][(i+4)%4]
   c.box(x,y-.562,z+.143,1.115,1.216,.076,col)
   c.panel(x,y-.557,z+.189,1.022,1.123,indigo)
   const illum=cos(i*PI/4)
   f.round(x,y-.557,z+.208,.395,.373,mint,17,FLAT,.427)
   if(abs(i)<4){
     const point=(k,d)=>{
       const a=PI*(k/10-.5),u=d*i>=0?1:illum
       return [x+d*u*.381*cos(a),y-.557+.381*sin(a),z+.239]
     }
     for(let k=0;k<10;k++){
       const A=point(k,-1),B=point(k,1),C=point(k+1,1),D=point(k+1,-1)
       if(k===0)c.q(A,C,D,null,paper,ECHO,null,.336)
       else c.q(A,B,C,D,paper,ECHO,null,.336)
     }
   }
   f.box(x,y+.014,z+.124,.073,.265,.289,copper)
 }
 // An orrery with the annual ring hanging on a wire coat hanger.
 const x=-5.836,y=5.942,w=1.726
 c.box(x,y,.629,.132,4.884,1.013,nut)
 c.round(x,y,z,w,w-.133,gold,26)
 c.round(x,y,z+.021,w*.569,w*.529,sky,22)
 c.round(x,y,z+.072,.586,0,lime,18,ECHO,.546)
 c.round(x,y,z+.106,.448,0,lamp,18,ECHO,.581)
 pin(f,x,y,()=>{
  for(const [a,d,r,col] of [[.247,.91,.224,rose],[2.851,1.639,.347,sky],[4.201,1.662,.211,mint]]){
    const X=x+d*cos(a),Y=y+d*sin(a)
    f.bar(x,y,X,Y,z+.036,.047,0,brass)
    f.round(X,Y,z+.177,r,0,col,13)
    f.round(X+.031,Y+.093,z+.186,r*.411,0,lamp,9)
  }
 })
}
const ink=0x182e3c,mint=0x72bca3
export function astronomy(s,trail){
 if(s.b.id!=='astro'&&s.b.id!=='stars')return
 const {b,core:c,fine:f}=s
 c.face(0,b.d*.5);f.face(0,b.d*.5)
 if(b.id==='stars'){lantern(s);silk(s)}
 else{print(s,trail);phase(s)}
 c.face();f.face()
}
