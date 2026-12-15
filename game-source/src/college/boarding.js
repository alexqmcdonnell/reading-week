// Boarding houses grown untidily into a shopping street. Every second
// party wall still has the outline of an upstairs apartment.
import {WOOD,BOARD,ASHLAR,BRICK,SLATE,SEAM,FLAT,WINDOW,ORNAMENT} from './fabric.js'
import {numbers,plaque,print} from './paint.js'
import {hip,needle,crossGable,roofDormer} from './roof.js'
const {PI,round,min,max,cos,sin}=Math
const linen=0xffedc2,black=0x243038,coal=0x191e2c,rail=0x3b474f,
 red=0xb0442e,clay=0xbd6744,pine=0x275b53,jade=0x4c8474,
 honey=0xbb8e4a,lead=0x667074,oat=0xd5bd97,walnut=0x673f33
const pair=[-1,1]
export const fronts=['shoulder','parapet','dentil','jerkin','copper','step','bow','folded','cone','coffee','press']
// The corner turret often outlasted the rest of the cornice.
function turret(s,X,Z,Y,R,H,col){
 const {b,core:c,fine:f}=s
 c.face();f.face();Z+=b.d*.5
 const n=8,a=PI/n
 c.turn(X,Y,Z,R,R,H,n,col,BOARD,a)
 c.turn(X,Y-.082,Z,R+.14,R+.14,.167,n,s.trim,FLAT,a)
 c.turn(X,Y+H-.125,Z,R+.12,R+.136,.214,n,linen,FLAT,a)
 c.turn(X,Y+H+.07,Z,R+.224,R*.491,1.124,n,pine,SEAM,a)
 c.turn(X,Y+H+1.19,Z,R*.496,.028,2.07,n,jade,SEAM,a)
 needle(c,X,Y+H+3.179,Z,.102,1.055,honey)
 for(let j=-2;j<=2;j++){
  const angle=j*PI/4
  c.face(X,Z,angle);f.face(X,Z,angle)
  const z=R*cos(a),r=R*sin(a)
  c.panel(0,Y+H*.513,z+.024,r*1.469,H*.737,0xc9d9d9,WINDOW,j%2?.394:.869)
  c.box(0,Y+.216,z+.041,r*1.848,.171,.214,linen)
  c.box(-r,Y+H/2,z+.022,.121,H,.124,s.trim)
  f.box(0,Y+H*.64,z+.055,r*1.56,.078,.094,linen)
  f.box(0,Y+H*.514,z+.069,.062,H*.749,.081,linen)
 }
 c.face();f.face()
}
export function shopFront(s){
 const {b,core:c,fine:f,cap,form:m}=s
 const W=b.w,D=b.d/2,h=cap+.017
 if(!fronts.includes(m))return
 c.face(0,D);f.face(0,D)
 const edge=s.trim,back=s.wall,accent=b.colour
 if(m==='shoulder'||m==='step'||m==='parapet'||m==='dentil'){
  const N=m==='step'?5:m==='dentil'?1:m==='parapet'?2:3
  for(let k=0;k<N;k++){
   const w=W+.311-k*(W-.564)/N
   const y=h+k*(N===2?.72:.458)
   c.box(0,y+.306,.189,w,.834,.641,back,s.mat)
   c.box(0,y+.739,.211,w+.175,.154,.794,edge)
   f.box(0,y+.594,.457,w+.077,.129,.296,N===1?honey:accent)
   for(const dir of pair){
    const x=dir*(w/2-.159)
    f.box(x,y+.219,.535,.288,.926,.193,edge)
    if(N===3&&k===1)needle(c,x,y+.766,.16,.247,.986,pine)
   }
  }
  for(const i of pair)c.box(i*(W/2-.272),h-.013,-.487,.486,1.569,1.462,back,s.mat)
  const L=round(W/.519)
  for(let j=0;j<L;j++)f.box((j+.5-L/2)*(W-.81)/L,h+.083,.576,.229,.29,.154,m==='dentil'?oat:linen)
  if(m==='dentil'){
   c.cut([-2.414,h+.64],[2.414,h+.64],[0,h+2.34],null,.244,.782,back,s.mat)
   for(const i of pair)c.bar(i*2.633,h+.639,0,h+2.374,.609,.191,.317,linen)
   c.round(0,h+1.253,.656,.434,0,0xffffff,16,ORNAMENT,.334)
  }else if(m==='shoulder'&&b.id==='bike'){
   plaque(c,'store',0,h+.941,.718,2.929,1.318)
  }else numbers(c,s.year,0,h+.549,.692,.411)
 }else if(m==='bow'||m==='coffee'){
  const d=m==='coffee'?4.99:7.16
  const X=m==='coffee'?W*-.196:0
  crossGable(c,f,X,.511,d,6.223,h+.183,m==='coffee'?3.166:4.241,edge,back,s.roof)
  c.round(X,h+1.246,.618,.784,0,black,20)
  c.round(X,h+1.246,.631,.606,0,0xfbe6c8,20,ORNAMENT,.213)
  f.round(X,h+1.246,.645,.747,.686,honey,16)
  if(m==='coffee'){
   roofDormer(s,W*.275,.091,2.443,h+.368,.963,5.108)
   numbers(f,s.year,X,h+.318,.658,.211)
   for(const dir of pair){
    const X=dir*W*.296
    f.box(X,3.729,.527,2.971,.21,.657,accent,WOOD)
    f.box(X,3.819,.844,3.016,.06,.135,honey)
    for(let j=0;j<11;j++){
     const x=X+(j-5)*.224
     f.turn(x,3.818,.606,.214,.157,.264+s.R()*.147,5,j%2?pine:0x517540)
     if(j%3)f.turn(x,4.029,.677,.135,.109,.117,6,j%2?0xb94731:0xffca59)
    }
   }
  }else{
   const x=0,z=1.424,y=4.989
   c.box(x,y,.741,4.763,2.57,1.359,accent,BOARD)
   c.box(x,y-1.341,.79,4.871,.239,1.509,edge)
   for(let j=-1;j<=1;j++){
    const t=j*1.372
    c.panel(t,y,z+.032,1.179,1.92,0xd1d5d1,WINDOW,j?.347:.729)
    c.box(t,y+.42,z+.047,1.181,.115,.11,edge)
    for(const i of pair)f.box(t+i*.581,y,z+.06,.078,2.063,.134,edge)
   }
   c.box(x,y+1.346,.781,4.94,.174,1.566,oat)
   hip(c,0,y+1.403,.782,5.1,1.781,.551,.541,.212,s.roof,SEAM)
  }
 }else if(m==='folded'||m==='jerkin'){
  const d=(b.w-.591)/(m==='folded'?2:1)
  for(let j=0;j<(m==='folded'?2:1);j++){
   const x=m==='folded'?d*(j-.5):0
   crossGable(c,f,x,.41,d-.283,b.d*.327,h-.026,3.84,edge,s.wall,s.roof,SEAM)
   c.bar(x,h,x,h+3.676,.526,.228,.172,edge)
   c.box(x,h+.546,.495,d-.633,.184,.195,edge)
   for(let i of pair)f.bar(x+i*d*.361,h+.175,x,h+1.67,.567,.168,.194,accent,WOOD)
   if(m==='jerkin')plaque(c,'flour',x,h+1.319,.664,3.566,1.569)
  }
 }else if(m==='cone'||m==='copper'){
  const r=m==='cone'?1.899:1.422
  const X=m==='cone'?W/2-1.33:-W/2+.941
  roofDormer(s,-Math.sign(X)*W*.211,.171,2.779,h+.172,1.312,4.311)
  turret(s,X,-.436,3.711,r,h-3.316,m==='cone'?accent:clay)
 }else if(m==='press'){
  c.box(0,h+.547,.216,W-.88,1.729,.457,back,BRICK)
  c.box(0,h+1.33,.221,W-.319,.226,.771,pine)
  c.box(0,h+1.89,.192,8.169,1.927,1.132,pine)
  plaque(c,'papers',0,h+1.544,.813,7.87,2.29)
  f.box(0,h+2.926,.387,8.491,.165,1.077,edge)
 }
 c.face();f.face()
}
