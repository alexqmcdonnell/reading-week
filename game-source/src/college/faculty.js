import {house} from "./houses.js"
// Architectural commissions by the faculty. A postwar campus goes from
// copper and terrazzo to the exposed glue-laminated timber of the lab wing.
import {FLAT,WOOD,BOARD,STONE,ASHLAR,SEAM,STANDARD,SLATE} from './fabric.js'
import {numbers,print,plaque} from './paint.js'
import {hip} from './roof.js'
const {round,sin,cos,PI,abs,max,min,sqrt}=Math
const pair=[-1,1],tau=2*PI
const white=0xf5e9d3,stone=0xd9ccba,off=0xc2beb2,sand=0xd8b280,cream=0xffedbc,
 ochre=0xbc6837,orange=0xd74826,yellow=0xffc34e,patina=0x408171,aqua=0x4fa9ad,lapis=0x236a8b,
 marine=0x173b4b,night=0x1b2d32,slate=0x54535b,brass=0xbe9051,ivory=0xfff8eb,copper=0x8d472f,
 ember=0xb64235,claret=0x832637,wine=0x4b1f23,walnut=0x4f3323,ash=0xbe8754,
 green=0x376840,olive=0x859332,fern=0xc1c659,pine=0x1d4a3e,spring=0x94b896
const cap=(c,x,y,z,w,d,col=stone)=>c.box(x,y,z,w,.176,d,col,FLAT,'frltu')
const opening=(c,x,y,z,w,h,col)=>c.box(x,y,z,w,h,.083,col,FLAT,'frlt')
function diamond(c,x,y,z,w,h,col){
 c.q([x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z],col)
}
function band(c,x,y,z,n,a,b,col,tile=FLAT){
 for(let i=0;i<n;i++){
  const u=tau*i/n,v=tau*(i+1)/n
  c.bar(x+a*cos(u),y+b*sin(u),x+a*cos(v),y+b*sin(v),z,.096,0,col,tile)
 }
}
function orb(c,x,y,z,w,h,a,col){
 let last
 for(let j=0;j<=23;j++){
  const u=tau*j/23,r=w*cos(u),q=h*sin(u)
  const X=x+r*cos(a)-q*sin(a),Y=y+r*sin(a)+q*cos(a)
  if(last)c.bar(last[0],last[1],X,Y,z,.062,0,col)
  if(j===9)c.round(X,Y,z+.077,.164,0,col,9,FLAT,.279)
  last=[X,Y]
 }
}
function chip(c,x,y,z,h,n,R){
 const col=[0xc18465,0xe8b899,0xc68973,0xe4ac7e,0x7b6654,0x764e3a]
 const k=.15*n+1.024
 for(let i=0;i<n;i++){
  const X=x-.5*k+i*k/n,H=h*(.681+.29*R())
  const a=.44*k/n
  c.cut([X-a,y],[X+a,y],[X+a,y+H],[X-a,y+H*.867],z,.17,col[i%col.length],STONE)
 }
}
function union(s){
 const {b,core:c,fine:f,cap:H}=s,W=b.w*.531
 // An asymmetric wing above the entrance and the roof of the former
 // dance hall. The brackets echo two hands lifted into the air.
 for(const [dx,h] of [[.142,.073],[-.101,.137]]){
  const y=H+.68+dx
  c.bar(-W-.441,y+1.729,.96,y,.986,.19+h,2.119,h>.1?patina:cream)
  c.bar(.918,y,W+1.239,y+1.914,.986,.19+h,2.119,h>.1?patina:cream)
 }
 const sky=H+.936
 for(let i=-9;i<=9;i++){
  const x=i*1.016
  const top=H+.637+(x<1?.14:.19)*abs(x-.955)
  const ht=max(.122,top-H-.319)
  c.box(x,top-ht*.5,.654,.222,ht,.541,i%2?pine:brass,FLAT,'frlt')
  if(i<9)c.box(x+.51,top-.243,.511,.849,.176,.32,patina)
 }
 for(const sign of pair){
  const x=sign*6.843
  c.bar(x,4.118,x-1.791,H+.446,1.079,.221,.761,white)
  c.bar(x,4.118,x+1.731,H+.446,1.079,.221,.761,white)
  c.box(x,3.638,.904,4.59,.431,1.49,pine,SEAM)
  c.box(x,3.91,.945,4.76,.156,1.625,white)
  for(let k=0;k<7;k++)diamond(f,x+(k-3)*.511,3.647,1.658,.158,.145,k%2?yellow:cream)
 }
 // The original radial terrazzo sunbursts of the two society rooms.
 const x=-4.267,y=sky-.678
 c.round(x,y,1.478,1.291,0,pine,25)
 c.round(x,y,1.501,1.224,1.147,white,24)
 c.round(x,y,1.536,.651,0,orange,20,FLAT,.229)
 c.round(x,y,1.557,.473,0,yellow,20,FLAT,.301)
 for(let k=0;k<18;k++){
  const a=PI*k/9
  f.bar(x+.68*cos(a),y+.68*sin(a),x+1.064*cos(a),y+1.064*sin(a),1.559,.081,0,k%2?cream:yellow)
 }
 f.face(0,b.d*.5)
}
function geology(s){
 const {b,core:c,fine:f,cap:H}=s,x=-.328*b.w,h=H+1.721
 const strat=[0x794d3a,0xcb9266,0xd2a681,0x73807c,0x496a68,0xd49a70,0x5b5351,0x9e6651]
 // Four principal outcrops are slabbed and assembled as the school skin.
 // Along the western wall a polished sample preserves the original bedding.
 for(const [d,W,tall] of [[0,3.991,1],[3.196,2.066,.641],[13.58,1.044,.464],[17.375,3.418,.772]]){
  const X=x+d,t=H-1.202+2.892*tall
  c.box(X,(4.176+t)*.5,.881,W,t-4.176,1.291,slate,STONE)
  c.box(X,t,.903,W+.031,.146,1.476,stone)
  let y=4.13,old=0
  for(let k=0;k<32&&y<t-.04;k++){
   const rise=min(t-y,.149+(.5+.5*sin(3.47*k+X))*.473)
   const u=W*.497,offset=.127*sin(k*1.783+X)
   const z=1.623+.027*(k%3)
   const next=max(old-rise+.084,offset)
   c.cut([X-u,y],[X+u,y+old],[X+u,y+rise+next],[X-u,y+rise],z,.201,strat[k%8],STONE)
   y+=rise;old=next
  }
 }
 c.box(x,H+.746,1.922,2.184,1.828,.277,night)
 for(let i=0;i<3;i++){
  const u=x+.537*(i-1),v=H+.146+.23*(i%2),r=i===1?.88:.53
  f.cut([u-.209,v],[u+.206,v],[u+.206,v+r],[u-.206,v+r],2.117,.153,i===0?0xa7e4da:0xb0b4cc)
  f.q([u-.207,v+r,2.197],[u+.207,v+r,2.197],[u+.04,v+r+.311,2.236],null,i===1?0xd9dbef:0xe8ede1)
  f.q([u-.209,v,2.207],[u,v+.013,2.218],[u+.039,v+r+.311,2.237],[u-.207,v+r,2.207],i===1?0x96a1b9:0x608880)
 }
 c.box(.176,4.236,.902,9.172,.296,1.197,slate,STONE)
 f.box(.396,4.262,1.578,8.442,.106,.194,stone,STONE)
 for(let i=-1;i<=1;i++)chip(f,10.754+i*1.32,4.369,1.803+i*.059,.717,2,s.R)
}
function lab(s){
 const {b,core:c,fine:f,cap:H}=s,A=b.w*.5
 // Hollow concrete sun fins. The small taper picks up the sun from the
 // playing fields. Two stair cores flank the late-60s chemistry addition.
 for(let i=-12;i<=12;i++){
  const x=1.684*i,h=H-4.679
  if(abs(i)<2||abs(i)===8||i===9)continue
  const reach=.501+.526*cos(i*.729)**2
  c.box(x,4.67+h*.5,.759,.221,h+.465,reach,white)
  f.box(x,4.67+h*.5,.766+.5*reach,.137,h+.41,.071,patina,FLAT,'frl')
 }
 for(const [s,tall] of [[-1,3.792],[1,1.015]]){
  const x=A*.607*s,y=H+tall,Y=.5*(4.17+y)
  c.box(x,Y,.413,4.051,y-4.17,1.674,marine,SEAM)
  for(let j=-2;j<=2;j++){
   const X=x+j*.783
   c.box(X,Y,1.265,.716,y-4.17,.188,j%2?patina:0x497e6d,BOARD)
   if(j===2||j===-2)c.box(X,Y,1.36,.231,y-4.28,.331,brass)
   for(let k=0;k<5;k++)f.box(X,y-.491-.217*k,1.379,.514,.118,.153,night,FLAT,'fu')
  }
  cap(c,x,y+.055,.23,4.346,3.129,off)
  if(s===1)continue
  const v=H-.328
  c.round(x,v,1.419,1.994,0,marine,29)
  c.round(x,v,1.432,1.897,1.847,patina,28)
  c.round(x,v,1.499,.328,0,yellow,16,FLAT,.618)
  for(let k=0;k<3;k++)orb(f,x,v,1.477+.011*k,1.619,.607,k*PI/3,k?white:sand)
 }
 for(const x of [-4.419,4.419]){
  c.box(x,4.473,1.436,.201,.716,1.613,brass)
  c.bar(x,4.293,x*.841,4.721,2.122,.129,.179,patina)
 }
}
function herbarium(s){
 const {b,core:c,fine:f,cap:H}=s
 const X=b.w*.327
 // Glulam rafters and the serrated shadow of an elm specimen.
 for(let j=-9;j<=9;j++){
  const x=j*1.487
  const h=H+.611+.694*cos(j*.291)
  const depth=1.487+.683*cos(j*.42)
  c.box(x,h,.465,.267,.509,depth+2.043,ash,WOOD)
  f.box(x,h+.184,.518,.309,.061,depth+2.074,pine)
  c.bar(x,h-.093,x*.945,H-.622,.847,.144,.341,patina)
 }
 c.box(X,6.845,.861,4.143,4.816,1.321,pine,BOARD)
 for(const d of pair)c.box(X+d*2.036,6.926,1.573,.149,5.164,.163,ash,WOOD)
 const y=5.26
 for(let i=0;i<8;i++){
  const u=i/8,h=3.259*u,x=.613*u*u
  const L=1.497*sin(PI*(u+.131))+.136
  const p=X+x,T=y+h
  for(const d of pair){
   const U=p+d*(L+.252)
   if(d>0)c.cut([p,T],[U,T+.458],[p+.118,T+.463],null,1.651,.074,spring)
   else c.cut([p,T],[p+.118,T+.463],[U,T+.458],null,1.651,.074,fern)
   f.bar(p,T,U,T+.465,1.712,.041,0,d>0?cream:fern)
   if(d>0)f.bar(p,T,p+.106,T+.447,1.734,.073,.023,cream)
  }
 }
 c.bar(X-.176,y-.669,X,y,1.737,.092,.084,cream)
 for(let i=0;i<10;i++){
  const x=-X+.52*(i-5)
  c.box(x,H-.266,.913,.428,2.111+.943*sin(i*.821),.297,i%3?green:patina,BOARD)
 }
}
function marineLab(s){
 const {b,core:c,fine:f,cap:H}=s
 const x0=-b.w*.335,V=6.448
 // A translated wave of aluminium fins in front of the old water works.
 const n=34
 for(let i=0;i<=n;i++){
  const x=b.w*(i/n-.5),a=i*PI/8
  const h=H+.167+.526*cos(a),ht=1.216+.627*sin(a+.361)
  c.box(x,h,.661,.441,ht+.379,1.386,i%3?marine:lapis,SEAM)
  f.box(x,h+.036,1.352,.311,ht+.327,.067,i%3?patina:aqua)
  f.box(x,h+ht*.5+.177,1.336,.458,.123,.083,ivory)
 }
 c.box(x0,V,.729,6.391,3.161,1.116,marine)
 for(const y of [-1,1])c.box(x0,V+y*1.623,.743,6.561,.165,1.258,stone)
 const x=x0+.457,y=V
 c.cut([x-1.931,y],[x-.346,y-.961],[x+1.949,y],[x-.436,y+1.061],1.356,.149,aqua)
 c.cut([x-2.626,y-.812],[x-1.786,y],[x-2.626,y+.811],null,1.353,.166,patina)
 f.q([x-1.931,y,1.433],[x+1.949,y,1.433],[x-.436,y+1.061,1.433],null,off)
 c.round(x+.879,y+.149,1.452,.166,0,night,10)
 c.round(x+.932,y+.212,1.461,.061,0,white,8)
 for(let i=0;i<7;i++)diamond(f,x-1.151+.204*i,y-.031,1.464,.115,.29,ivory)
}
function studio(s){
 const {b,core:c,fine:f,cap:H}=s,A=b.w*.5
 const hues=[0xc6502e,0xc5785a,0xedb640,cream,0x4a917b,0x63bfd2,0x41788e,0x344b70,0x7a5559]
 for(let j=0;j<9;j++){
  const x=.426*b.w-.928*j,h=H-1.25+.541*cos(j*.654)
  c.box(x,h,.764,.824,3.929,.994,hues[j])
  f.box(x,h+.161,1.271,.042,3.448,.143,night)
  f.box(x+.176,h-1.061,1.289,.059,1.508,.046,white)
 }
 for(let j=-6;j<4;j++){
  const x=1.541*j
  c.bar(x,4.616,x-.635,H+.286,.828,.273,.386,white)
 }
}
function deco(s){
 const {core:c,fine:f}=s
 // A bronze leaping trout against the lake on the 1936 marquee.
 const z=1.768,y=6.752
 for(let k=0;k<4;k++){
  for(let i=-3;i<3;i++){
   const h=y-.964+.197*k,w=i*.392
   let v=i%2===0?h+.132:h
   f.bar(w,v,w+.391,2*h-v,z+.021*k,.064,.037,k%2?aqua:cream)
  }
 }
 c.cut([-1.02,y-.06],[-.32,y-.12],[.759,y+.848],[.014,y+.87],z,.08,brass)
 c.cut([-.32,y-.12],[.356,y+.111],[1.026,y+1.132],[.759,y+.848],z+.017,.074,yellow)
 c.cut([-1.014,y-.025],[-.61,y-.146],[-1.039,y-.489],null,z+.02,.079,cream)
 c.cut([-.777,y-.081],[-.501,y+.186],[-1.214,y+.217],null,z+.039,.065,yellow)
 c.round(.683,y+.755,z+.076,.066,0,night,8)
}
const projects={union,geology,till:lab,botany:herbarium,aquatic:marineLab,gallery:studio,stage:deco}
export function faculty(s){
 house(s)
 const make=projects[s.b.id]
 if(!make)return
 const {core:c,fine:f,b}=s
 c.face(0,b.d*.5);f.face(0,b.d*.5)
 make(s)
 c.face();f.face()
}
