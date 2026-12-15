import {pendant} from './pendants.js'
import {pencil} from './pencil.js'
import {shade,sideShade} from './tailoring.js'
import {enamel} from './roundels.js'
import {WOOD,SLATE,ASHLAR,BOARD,BRICK,WINDOW,SIGN,FLAT} from './fabric.js'
import {lantern,nameboard} from './walls.js'
const {sin,cos,PI,round,min,max,abs}=Math
const ivory=0xffedc2,black=0x233337,bronze=0xb68848,copper=0x377064,umber=0x5c3930
function pubSign(s,X){
 const {core:c,fine:f,b}=s
 const Z=b.d/2+1.984,y=3.261
 c.box(X,4.121,b.d/2+1.379,.096,.087,2.636,black)
 f.box(X,3.711,b.d/2+.237,.135,1.05,.221,black)
 f.face(X,b.d/2,Math.PI/2)
 f.bar(-.216,3.322,-1.336,4.129,0,.121,.111,black)
 f.round(-.673,3.946,.087,.154,.113,bronze,11)
 f.face()
 for(const j of [-1,1]){
  f.face()
  f.box(X,3.819,Z+j*.288,.041,.645,.041,bronze)
  const a=PI*.5*j
  c.face(X,Z,a);f.face(X,Z,a)
  pendant(c,f,b,y,ivory,ivory,j)
  if(enamel(f,b.id,y,b.colour,ivory))continue
  if(b.kind==='cafe'){
   f.cut([-.216,y-.141],[.137,y-.141],[.198,y+.12],[-.283,y+.12],.073,0,ivory)
   f.round(.202,y+.018,.07,.125,.088,ivory,14)
   f.bar(-.293,y-.21,.28,y-.21,.074,.038,0,ivory)
   for(let k of [-1,0,1]){
    f.bar(.106*k-.032,y+.186,.106*k-.059,y+.237,.074,.026,0,ivory)
    f.bar(.106*k-.059,y+.237,.106*k-.019,y+.304,.074,.026,0,ivory)
   }
  }else if(b.kind==='bike'){
   for(const i of [-1,1])f.round(i*.204,y-.099,.069,.136,.101,ivory,13)
   for(const [x,h,u,k]of [[-.204,-.099,-.04,.078],[-.04,.078,.172,.116],[.172,.116,.204,-.099],[-.204,-.099,.047,-.099],[.047,-.099,-.043,.143],[.047,-.099,.172,.116],[.174,.116,.131,.194],[-.121,.151,-.016,.151]]){
    f.bar(x,y+h,u,y+k,.074,.029,0,ivory)
   }
  }else if(b.kind==='bakery'){
   f.round(0,y,.076,.291,0,ivory,14,FLAT,0,0,PI)
   f.bar(-.347,y-.079,.347,y-.079,.075,.135,0,ivory)
   for(const i of [-1,0,1])f.bar(i*.12-.044,y+.132,i*.12+.023,y+.275,.078,.032,0,b.colour)
  }else if(b.kind==='pub'){
   f.bar(-.028,y-.141,-.028,y+.139,.072,.332,0,ivory)
   f.round(.162,y+.012,.082,.125,.088,ivory,14)
   f.bar(-.029,y-.117,-.029,y+.14,.089,.257,0,bronze)
   for(let i=-1;i<2;i++)f.round(i*.133-.021,y+.196,.091,.086,0,ivory,9)
  }else{
   f.round(0,y,.072,.264,.227,ivory,16)
   f.round(0,y,.074,.157,.032,ivory,13)
  }
 }
 c.face();f.face()
}
function planter(f,x,y,z,width,R){
 f.box(x,y,z,width,.213,.395,0x96513a,WOOD)
 f.box(x,y+.112,z,width+.07,.064,.448,0x6c4032)
 for(let i=0;i<7;i++){
  const X=x+(i-3)*width/7,Y=y+.153+R()*.12
  f.turn(X,y+.108,z,.08,.154,Y-y,5,i%3===0?0x638644:0x426243)
  f.turn(X,Y+.101,z+.021,.086,.042,.124,5,i%2?0xdf7642:0xffbc3a)
 }
}
export function street(s){
 const {b,core:c,fine:f,cap,trim,trade,ginger,style}=s
 const {w,d,colour}=b
 c.face(0,d/2);f.face(0,d/2)
 const a=s.sides[0],m=a.m
 const board=min(6.1,w*.63)
 c.box(0,1.622,.185,w+.33,3.4,.128,colour,FLAT,'lr')
 c.box(0,3.141,.248,w+.486,.744,.211,colour,WOOD,'frltu')
 c.box(0,3.561,.244,w+.645,.129,.384,0x273330,FLAT,'frltu')
 f.box(0,3.479,.388,w+.419,.06,.107,bronze,FLAT,'frlu')
 for(let i=0;i<=a.n;i++){
  const x=(i-a.n/2)*m
  c.box(x,1.389,.212,.317,2.952,.246,colour,FLAT)
  c.box(x,2.758,.244,.395,.287,.308,colour)
  f.box(x,2.734,.291,.438,.061,.268,bronze)
  f.box(x,.228,.279,.376,.494,.291,black)
  f.box(x,1.471,.362,.146,1.897,.058,colour)
 }
 for(const dir of [-1,1]){
  const X=dir*(a.w*.5+.934)
  lantern(c,f,X,2.274,.213,black,.409)
  const width=(w-m)/2-.082,x=dir*(w+m)/4
  shade(s,x,width)
  f.box(x,.241,.204,width-.25,.364,.178,colour,WOOD,'frlt')
  for(let i=1;i<5;i++){
   f.box(x+width*(i/5-.5),.234,.306,.049,.312,.046,bronze)
  }
 }
 nameboard(s,0,3.169,.413,board,.529)
 pencil(s)
 if(s.upper>0){
  const n=w<12?3:5
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*(w+.34)/n
   if(s.style%2||b.id==='mugs')planter(f,x,4.026,.303,1.62,s.R)
  }
 }
 c.face();f.face()
 pubSign(s,w*.5*s.sign*.99)
}

// The corners where the downhill shop street opens out onto the quad.
export function cornerShops(s){
 const {b,core:c,fine:f,cap}=s,swap=b.id==='sleeves'
 if(!swap&&b.id!=='bike')return
 const dir=swap?-1:1
 c.face(b.w*.5*dir,0,dir*PI/2)
 f.face(b.w*.5*dir,0,dir*PI/2)
 const W=4.081,H=swap?4.82:2.464,y=swap?6.492:5.021
 const l=(1024+16+219)/2048,r=(1024+16+480)/2048
 const u=1-(1024+16+(swap?181:0))/2048,v=1-(1024+16+(swap?480:169))/2048
 c.box(0,y,.216,W+.153,H+.159,.185,black)
 c.panel(0,y,.319,W,H,0xffffff,SIGN,.243,[l,v,r,v,r,u,l,u])
 f.box(0,y+H/2+.124,.277,W+.246,.132,.358,0xaf8b56)
 f.box(0,y-H/2-.137,.307,W+.236,.128,.422,0x81543f)
 for(const j of [-1,1]){
   f.box(j*.934,y+H/2+.312,.349,.064,.075,.501,black)
   f.turn(j*.934,y+H/2+.162,.585,.191,.049,.15,8,black)
   f.box(j*.934,y+H/2+.159,.585,.144,.071,.138,0xffedbf,FLAT,'ufrlb',.82)
   const x=j*3.941
   lantern(c,f,x/2.007,2.418,.163,black,.341)
   if(!swap){
    planter(f,x,3.942,.353,1.97,s.R)
    for(const t of [-1,1])c.box(x+t*1.049,5.175,.274,.642,2.112,.132,b.colour,WOOD)
   }else{
    for(const i of [5.18,8.26]){
      f.box(x,i-.83,.548,2.881,.134,.839,black)
      c.box(x,i-.181,.922,2.881,.089,.09,0x393431)
      for(let k=-6;k<=6;k++)f.box(x+k*.221,i-.513,.921,.042,.728,.056,black)
      for(const t of [-1,1])c.box(x+t*1.049,i,.266,.613,2.156,.134,b.colour,WOOD)
    }
   }
 }
 // Projecting cornice and fabric shade across the shop side entrance.
 c.box(0,3.137,.258,b.d+.153,.531,.212,b.colour,WOOD)
 f.box(0,3.463,.314,b.d+.248,.087,.308,bronze)
 for(let j=-1;j<=1;j++)sideShade(s,j*3.889,3.76)
 for(let j=-3;j<=3;j+=2){
  c.box(j*1.94,1.371,.241,.268,2.963,.216,b.colour)
  c.box(j*1.94,.38,.315,.386,.813,.349,0x332d29)
 }
 c.face();f.face()
}
