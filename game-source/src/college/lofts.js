// Many of the boarding houses acquired attics as the university grew.
// The additions date them more accurately than the paint downstairs.
import {BOARD,WOOD,SEAM,SLATE,FLAT,WINDOW,ASHLAR} from './fabric.js'
import {pin,ECHO,NEEDLE} from './peal.js'
import {crossGable,hip,roofDormer,needle} from './roof.js'
const {PI,sin,cos,abs}=Math,both=[-1,1]
const chalk=0xffe7bd,bone=0xe6d0a5,iron=0x243541,pitch=0x1b2d36,
 stone=0xbdb19d,basalt=0x5d5852,tin=0x65928a,brass=0xc59243,terra=0xaf5534,
 cedar=0x79482c,green=0x335b4c,wine=0x7e3630,ice=0xb8cdd4,sky=0x7da6b2
function pane(s,x,y,z,w,h,frame,glow=.287){
 const {core:c,fine:f}=s
 c.panel(x,y,z,w,h,pitch)
 c.panel(x,y,z+.018,w-.22,h-.18,ice,WINDOW,glow)
 for(let i of both)f.box(x+i*w/2,y,z+.069,.084,h+.127,.138,frame)
 f.box(x,y+.247*h,z+.061,w,.079,.103,frame)
 f.box(x,y,z+.056,.069,h,.11,frame)
 f.box(x,y-h/2,z+.06,w+.161,.111,.259,frame)
}
function music(s){
 const {core:c,fine:f,cap:h,b,trim}=s,Z=b.d/2+.544
 // A broad 1893 corner pavilion with a shallow conical cap. The view
 // across the garden belongs equally to the tea room and to the organ.
 const X=-b.w*.282,x=b.w*.196
 crossGable(c,f,x,Z,b.w*.561,b.d*.39,h+.063,3.541,stone,b.colour,basalt,SLATE)
 for(let i of [-1,0,1]){
   const H=i===0?1.5:1.082,Y=h+.314+.5*H
   pane(s,x+i*.931,Y,Z+.062,.84,H,trim,.626)
   c.round(x+i*.931,Y+H/2,Z+.091,.403,0,pitch,12,FLAT,0,0,PI)
   f.round(x+i*.931,Y+H/2,Z+.12,.461,.371,trim,12,FLAT,0,0,PI)
   for(let k=0;k<4;k++)f.bar(x+i*.931,Y+H/2,x+i*.931+.353*cos(k*PI/4),Y+H/2+.351*sin(k*PI/4),Z+.14,.036,0,brass)
 }
 c.box(x,h+.171,Z+.127,3.423,.213,.383,stone,ASHLAR)
 const z=Z-2.287
 c.turn(X,h-.038,z,1.823,1.823,2.82,8,b.colour,BOARD,PI/8)
 c.turn(X,h+2.756,z,1.963,1.962,.219,8,chalk,FLAT,PI/8)
 c.turn(X,h+2.954,z,2.041,.683,1.541,8,tin,SEAM,PI/8)
 c.turn(X,h+4.416,z,.818,.438,.766,8,green,SEAM,PI/8)
 needle(c,X,h+5.193,z,.133,1.217,brass)
 for(let i=0;i<8;i++){
   c.face(X,z,PI*i/4);f.face(X,z,PI*i/4)
   c.box(-.676,h+1.443,1.718,.146,2.726,.152,stone,ASHLAR)
   c.panel(0,h+1.393,1.711,.941,2.08,ice,WINDOW,.308)
   f.box(0,h+1.831,1.762,1.073,.121,.13,bone)
 }
 c.face();f.face()
}
function library(s){
 const {core:c,fine:f,cap:h,b,roof}=s,Z=b.d/2+.599
 // The bricklayer apparently agreed to be paid in books.
 const x=2.311
 for(let i=0;i<5;i++){
   const w=7.28-i*1.339,y=h+.13+i*.664
   c.box(x,y+.313,Z-1.746,w,.706,3.67,b.colour,BOARD)
   c.box(x,y+.637,Z-1.834,w+.227,.141,4.054,stone,ASHLAR)
   f.box(x,y+.564,Z+.184,w+.238,.081,.167,bone)
 }
 c.box(x,h+3.599,Z-1.814,1.074,.278,3.923,stone,ASHLAR)
 c.turn(x,h+3.676,Z-.459,.249,.287,.472,8,terra)
 c.turn(x,h+4.144,Z-.459,.396,.027,.33,8,stone)
 pane(s,x,h+1.301,Z+.213,1.36,1.822,bone)
 for(let i of both)for(let j=0;j<3;j++){
   const X=x+i*(1.448+j*.518)
   f.box(X,h+.782-.167*j,Z+.203,.152,1.314-.291*j,.079,j===1?wine:brass)
 }
 roofDormer(s,-4.328,Z-.623,2.69,h+.317,.716,4.185)
}
function palladian(s){
 const {core:c,fine:f,cap:h,b}=s,Z=b.d/2+.594
 const line=[[-4.673,.113],[-3.889,1.864],[-1.512,2.718],[0,2.932],[1.512,2.718],[3.889,1.864],[4.673,.113]]
 for(let i=1;i<line.length;i++){
   const [x,y]=line[i-1],[u,v]=line[i]
   c.cut([x,h],[u,h],[u,h+v],[x,h+y],Z-2.214,4.441,b.colour,BOARD)
   c.bar(x,h+y,u,h+v,Z-2.226,.15,4.828,s.roof,SEAM)
   c.bar(x,h+y,u,h+v,Z+.191,.186,.172,chalk)
 }
 for(let i of both){
   pane(s,i*2.046,h+.988,Z+.045,1.413,1.168,bone)
   c.box(i*3.539,h+.968,Z+.059,.217,1.551,.228,bone)
 }
 c.round(0,h+1.402,Z+.041,1.105,0,iron,18,FLAT,0,0,PI)
 c.round(0,h+1.402,Z+.07,1.162,1.035,bone,18,FLAT,0,0,PI)
 for(let j=0;j<9;j++)f.bar(0,h+1.402,1.1*cos(j*PI/9),h+1.402+1.1*sin(j*PI/9),Z+.092,.051,0,j%2?chalk:tin)
 pane(s,0,h+.903,Z+.083,2.193,1.114,bone,.571)
}
function studio(s){
 const {core:c,fine:f,b,cap:h}=s
 // North lights set in spandrels of a former wood stove foundry.
 for(let j=0;j<3;j++){
   const x=-5.883+j*3.861,Z=b.d/2+.361-.446*j,H=2.463-.392*j
   c.cut([x,h],[x+3.651,h],[x+3.651,h+H],[x,h+.463],Z-2.286,4.558,b.colour,BOARD)
   c.bar(x-.164,h+.413,x+3.79,h+H+.118,Z-2.32,.153,4.969,s.roof,SEAM)
   c.bar(x-.164,h+.413,x+3.79,h+H+.118,Z+.178,.171,.187,chalk)
   for(let k=0;k<3;k++){
     const X=x+1.146+.914*k,w=.746,y=h+.238,r=(H-.463)/3.651
     c.cut([X-w*.5,y],[X+w*.5,y],[X+w*.5,y+r*(X+w*.5-x)],[X-w*.5,y+r*(X-w*.5-x)],Z+.028,.094,iron)
     f.panel(X,y+.399*r*(X-x),Z+.082,w-.086,.717*r*(X-x),j===0?ice:sky,WINDOW,.456)
   }
 }
}
function kitchen(s){
 const {core:c,fine:f,b,cap:h}=s
 const X=b.w*.26,Z=b.d*.5+.643
 crossGable(c,f,X,Z,6.734,4.873,h+.063,2.771,chalk,b.colour,s.roof,s.roofTile)
 const Y=h+.982
 c.round(X,Y,Z+.071,.88,0,chalk,18)
 c.round(X,Y,Z+.124,.743,0,pitch,18)
 for(let i=-3;i<=3;i++){
   const w=1.413*cos(i*.411)
   f.box(X,Y+.21*i,Z+.172,w,.126,.174,i%2?tin:green)
 }
 let x=-3.996
 c.box(x,h+.68,Z-2.943,3.482,1.541,4.488,b.colour,BOARD)
 hip(c,x,h+1.38,Z-2.886,3.923,5.311,.656,1.69,2.17,s.roof,SEAM)
 c.box(x,h+1.321,Z-2.863,3.994,.174,5.176,chalk)
 pane(s,x,h+.729,Z-.594,2.674,1.051,chalk)
}
function loft(s){
 const {core:c,fine:f,b,cap:h}=s
 const X=-1.484,Z=b.d*.5+.644
 crossGable(c,f,X,Z,8.246,5.553,h+.06,4.681,chalk,b.colour,s.roof,SEAM)
 c.box(X,h+1.381,Z+.09,5.728,.142,.189,bone)
 pane(s,X,h+1.433,Z+.147,1.939,2.293,chalk,.491)
 for(let i of both){
   c.bar(X+i*2.847,h+.293,X+i*1.473,h+2.618,Z+.15,.118,.139,bone)
   f.bar(X+i*1.247,h+.163,X+i*1.247,h+2.839,Z+.128,.097,.123,chalk)
   f.bar(X+i*2.553,h+1.402,X+i*1.33,h+.266,Z+.136,.083,.189,cedar)
 }
 c.box(X,h+3.359,Z+.138,.139,2.186,.172,bone)
 c.box(X,h+3.027,Z+.472,.23,.237,1.183,cedar,WOOD)
 c.round(X,h+2.851,Z+1.06,.311,0,brass,13)
 f.round(X,h+2.851,Z+1.081,.199,.079,iron,12)
 c.box(X,h+2.376,Z+1.013,.038,.992,.05,brass)
 f.round(X,h+1.778,Z+1.046,.179,.114,iron,10,FLAT,0,PI*.67,2*PI)
}
function agate(s){
 const {core:c,fine:f,b,cap:h}=s,z=b.d/2+.594
 // A thin copper seam rises out of the middle like a vein in the stone.
 const x=1.386
 c.box(x,h+.677,z-2.044,10.169,1.711,4.284,b.colour,BOARD)
 for(let i=0;i<6;i++)pane(s,x-4.115+i*1.661,h+.83,z+.111,1.548,1.232,bone,i===2?.63:.165)
 c.box(x,h+1.503,z-1.831,10.667,.187,5.013,tin)
 for(let i=0;i<3;i++){
   const X=x-2.691+i*.723
   c.cut([X,h-.232],[X+.517,h-.232],[X+.517,h+2.89+i*.38],[X,h+2.639+i*.258],z-1.24,3.69,i===2?terra:stone,ASHLAR)
   c.bar(X,h+2.639+i*.258,X+.517,h+2.89+i*.38,z-1.238,.137,3.88,tin)
 }
}
function lookout(s){
 const {core:c,fine:f,cap:h,b}=s
 const x=2.348,z=2.218
 c.box(x,h+1.78,z,4.987,3.67,4.541,b.colour,BOARD)
 c.box(x,h+3.599,z,5.927,.151,5.693,bone)
 hip(c,x,h+3.663,z,5.951,5.714,1.362,2.469,.593,s.roof,SEAM)
 for(let j=0;j<4;j++){
   const a=PI*j/2
   c.face(x,z,a);f.face(x,z,a)
   const d=j%2?2.518:2.296
   for(let k of [-1,0,1]){
     c.panel(k*1.267,h+2.889,d,1.127,.922,sky,WINDOW,.317)
     f.box(k*1.267,h+2.289,d,1.207,.121,.177,chalk)
   }
 }
 c.face();f.face()
}
function games(s){
 const {core:c,fine:f,cap:h,b}=s,z=b.d/2+.449
 for(let j=0;j<2;j++){
   const X=j?2.112:-2.975,Y=h+(j?2.254:1.761),hue=j?terra:wine
   c.box(X,(Y+h)*.5,z-2.184,5.041,Y-h,4.483,hue,BOARD)
   c.box(X,Y,z-2.044,5.023,.283,5.058,brass)
   c.box(X,Y-.754,z+.051,4.978,1.244,.16,pitch)
   for(let k=0;k<3;k++)c.panel(X-1.583+k*1.585,Y-.782,z+.158,1.399,1.024,sky,WINDOW,.357)
 }
}
const gables={cottage1:music,cottage3:palladian,cottage4:library,cottage5:studio,cottage6:kitchen,cottage7:loft,cottage8:agate,cottage9:lookout,cottage10:games}
export function attic(s){
 const hand=gables[s.b.id]
 if(!hand)return false
 hand(s)
 return true
}
