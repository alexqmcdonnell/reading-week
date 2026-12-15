// Go farther from campus and the same courtyard proportions loosen
// into summer cabins, park shelters and a survivor from the old harbour.
import {BOARD,WOOD,WINDOW,FLAT,SEAM,ASHLAR,SLATE} from './fabric.js'
import {ECHO,VINE,BASKET,NEEDLE,pin} from './peal.js'
import {brace,deck,bend,plate} from './porches.js'
import {crossGable,hip,needle} from './roof.js'
const {PI,cos,sin,abs}=Math,both=[-1,1]
const bright=0xfff7d9,linen=0xf3d6a5,brass=0xba8b46,ochre=0xe58a31,gold=0xf3bf34,
 leaf=0x94ac39,green=0x3b664c,pine=0x254138,bark=0x623d2d,cedar=0xaa7646,red=0xa6352e,
 ink=0x1b3142,deep=0x10232a,slate=0x364151,sea=0x237881,bay=0x7fb3ae,
 plum=0x603040,lake=0x4c868b,steel=0x596c6b,earth=0x694839
function eye(s,x,y,z,r,col=bright){
 const {core:c,fine:f}=s
 c.round(x,y,z,r,0,col,17)
 c.round(x,y,z+.024,r*.808,0,ink,17)
 f.round(x,y,z+.044,r*.72,0,bay,17,WINDOW,.426)
 f.bar(x-r,y,x+r,y,z+.071,.091,.026,col)
 f.bar(x,y-r,x,y+r,z+.078,.079,.032,col)
}
function pond(s){
 // Half a cattail winter mat unrolled into the wetland. The outline
 // borrows its long bill and tuft from a kingfisher.
 const {core:c,fine:f}=s
 deck(s,0,9.491,1.727,green,cedar,.198)
 for(const x of [-4.243,-1.87,1.863,4.257])brace(s,x,1.682,2.917,earth)
 const a=[[-4.91,3.551],[-1.719,4.063],[.941,4.501],[3.231,3.871],[5.032,3.578]]
 bend(s,a,1.823,green,leaf,.217)
 for(let i=0;i<23;i++){
   const x=i*.422-4.626,y=4.421-abs(x-.674)*(x<.674?.172:.242)
   c.box(x,(3.038+y)*.5,.726,.348,y-3.037,1.241,i%3?cedar:earth,BOARD)
   f.box(x-.121,(3.038+y)*.5,1.383,.071,y-3.056,.071,i%2?linen:leaf)
 }
 c.box(.187,4.414,-1.743,6.574,2.025,4.479,pine,BOARD)
 c.box(.161,5.294,-1.534,7.213,.234,5.066,lake)
 for(let i=-2;i<=2;i++)c.panel(.127+1.219*i,4.677,.521,1.102,.83,bay,WINDOW,.32)
 // Enamel bird nudges into the sun. The beak sights the reed bed.
 const x=-2.412,y=4.127,z=1.976
 c.round(x,y,z,.831,0,ochre,18)
 pin(f,x,y,()=>{
   f.round(x-.092,y+.113,z+.063,.445,0,sea,13)
   f.cut([x-.42,y+.263],[x+.041,y+.439],[x-.668,y+.708],null,z+.09,0,sea)
   f.cut([x+.183,y+.246],[x+.271,y+.477],[x-.428,y+.798],null,z+.1,0,lake)
   f.cut([x+.19,y-.078],[x+1.277,y+.191],[x+.194,y+.188],null,z+.113,0,deep)
   f.round(x-.027,y+.206,z+.129,.128,0,bright,10)
   f.round(x+.009,y+.216,z+.149,.09,0,deep,10)
   f.cut([x-.477,y-.269],[x+.146,y-.289],[x+.268,y-.087],[x-.423,y+.078],z+.116,0,bright)
 },NEEDLE)
 plate(s,0,3.187,1.974,3.719,cedar,pine,.419)
}
function rec(s){
 const {core:c,fine:f}=s
 // 1963 poolside order, a team jersey and one drying sock.
 deck(s,0,16.483,1.747,pine,linen,.205)
 for(let x of [-7.83,-4.116,-1.652,1.641,4.119,7.826])brace(s,x,1.72,2.947,pine)
 c.box(0,3.338,1.738,16.62,.635,.177,green)
 c.box(0,3.699,1.749,16.681,.161,.389,linen)
 c.box(0,3.252,1.841,16.626,.074,.047,brass)
 for(let j=0;j<7;j++){
   const x=(j-3)*2.136
   const z=.783-.138*abs(j-3),y=4.531+.488*cos((j-3)*.916)
   c.box(x,(y+3.509)*.5,z-2.791,2.068,y-3.499,5.561,j%2?bay:green)
   c.panel(x,(y+3.909)*.5,z,1.868,y-3.916,bay,WINDOW,.33)
   c.box(x,y+.072,z-2.49,2.13,.148,6.067,j%2?sea:green)
 }
 const x=-3.711,y=3.275,z=1.973
 const jersey=(x,tone)=>{
   c.cut([x-.569,y-.77],[x+.57,y-.77],[x+.527,y+.856],[x-.529,y+.856],z,.093,tone)
   for(let i of both){
     c.bar(x+i*.433,y+.583,x+i*.908,y+.247,z,.571,.116,tone)
     f.bar(x+i*.833,y+.323,x+i*.571,y-.07,z+.089,.081,0,linen)
   }
   f.round(x,y+.814,z+.066,.246,0,green,10,FLAT,0,PI,2*PI)
   f.round(x,y+.814,z+.072,.311,.231,linen,10,FLAT,0,PI,2*PI)
   f.bar(x-.548,y-.478,x+.558,y-.478,z+.078,.086,0,linen)
   f.round(x,y+.16,z+.079,.231,.122,linen,12)
   f.box(x,y-.111,z+.081,.128,.121,.043,linen)
 }
 jersey(x,red)
 pin(f,x+1.132,y+.297,()=>{
   f.bar(x+1.281,y+.303,x+1.281,y-.273,z,.339,.072,bright)
   f.bar(x+1.28,y-.23,x+1.54,y-.137,z+.009,.303,.081,bright)
   f.bar(x+1.116,y+.191,x+1.448,y+.191,z+.065,.11,0,red)
 },NEEDLE)
 plate(s,0,3.369,1.983,3.678,brass,pine,.474)
}
function coops(s){
 const {core:c,fine:f,cap,b}=s
 const Z=1.337,Y=cap+.028
 // The new owners decided they liked the old coop just as it was.
 const line=[[-4.047,Y],[-3.004,Y+2.336],[0,Y+3.452],[3.004,Y+2.336],[4.047,Y]]
 for(let j=1;j<line.length;j++){
   const [x,y]=line[j-1],[u,v]=line[j]
   c.cut([x,Y-.153],[u,Y-.153],[u,v],[x,y],Z-2.901,5.718,red,BOARD)
   c.bar(x,y,u,v,Z-2.883,.176,6.014,s.roof,SEAM)
   c.bar(x,y,u,v,Z+.166,.227,.162,bright)
 }
 for(let i of both){
   brace(s,2.719*i,1.847,3.07,bark)
   f.bar(i*2.212,Y+.157,i*2.212,Y+2.612,Z+.064,.152,.118,linen)
   for(let j=0;j<4;j++)f.bar(i*2.147,Y+.157+j*.594,i*2.641,Y+.148+j*.574,Z,.097,.059,cedar)
 }
 deck(s,0,8.087,1.928,bark,linen,.217,3.139)
 // A hen sheltered from the wind in a generous sunset oculus.
 const y=Y+1.519,z=Z+.117
 c.round(0,y,z,1.242,0,linen,20)
 c.round(0,y,z+.053,1.11,0,ochre,20,ECHO,.211)
 f.round(-.107,y-.163,z+.074,.62,0,bright,17)
 f.round(.347,y+.215,z+.099,.389,0,bright,16)
 for(let j=0;j<3;j++)f.round(.207+j*.145,y+.574+.061*sin(j*2),z+.129+j*.004,.122,0,red,9)
 f.round(.481,y+.238,z+.137,.062,0,deep,8)
 f.cut([.669,y+.016],[.934,y+.161],[.663,y+.269],null,z+.126,0,red)
 f.cut([-.673,y-.217],[-.243,y-.166],[-.848,y+.477],null,z+.114,0,bright)
 f.round(-.171,y-.119,z+.1,.331,0,wax,14)
 for(let j of both)f.bar(j*.181,y-.645,j*.175,y-.933,z+.136,.072,0,red)
 plate(s,0,3.183,2.057,3.189,cedar,red,.432)
}
function ranger(s){
 const {core:c,fine:f}=s
 // A framed park panorama in a timber truss.
 const z=1.723
 deck(s,0,12.733,z,bark,cedar,.252,3.218)
 for(let i of both){
   for(let x of [2.323,4.012,5.911])brace(s,x*i,z-.07,3.079,bark)
   const a=i*5.967
   c.bar(a,3.524,0,6.167,-1.621,.207,6.471,s.roof,SEAM)
   c.bar(a,3.517,0,6.101,z+.057,.231,.258,cedar,WOOD)
   f.bar(a,3.379,0,5.978,z+.196,.053,.072,brass)
 }
 c.cut([-5.991,3.377],[5.996,3.377],[0,6.119],null,-1.416,6.023,pine,BOARD)
 const cypress=(x,y,h,col,k)=>{
   f.cut([x-.369*h,y],[x+.369*h,y],[x,y+h],null,z+k,0,col)
   f.bar(x,y-.174,x,y+.413,z+k+.006,.074,0,col)
 }
 c.round(.916,4.912,z-.09,.626,0,gold,19,ECHO,.32)
 f.cut([-3.971,3.539],[1.631,3.539],[-.773,5.239],null,z+.013,0,lake)
 f.cut([-1.531,4.739],[-.293,4.598],[-.644,5.044],[-.773,5.239],z+.031,0,linen)
 f.cut([-1.291,3.529],[3.776,3.529],[1.199,4.683],null,z+.042,0,bay)
 for(let k=0;k<13;k++){
   const x=(k-6)*.559,y=3.463+.126*cos(k*3.79),h=.354+abs(sin(k*2.07))*.591
   cypress(x,y,h,k%2?green:pine,.081+k*.004)
 }
 for(let i of both){
   f.round(i*5.163,3.327,z+.114,.269,0,bark,13)
   f.round(i*5.163,3.327,z+.122,.208,0,cedar,13)
   f.round(i*5.163,3.327,z+.136,.158,.134,brass,13)
 }
 plate(s,0,3.283,z+.198,3.273,bark,pine,.369)
}
function climber(s){
 const {core:c,fine:f}=s
 const z=1.956,y=3.461
 // The belay hut is a slope in section. Rescue orange; two lengths of
 // spare rope wound into footholds more patient than the climbers.
 deck(s,0,7.442,z,bark,cedar,.17,3.103)
 for(let i of both)brace(s,2.984*i,z,3.012,ink)
 const line=[[-4.328,y-.171],[-2.991,y+.676],[-.814,y+2.373],[1.452,y+3.658],[2.072,y+1.241],[3.967,y+.189]]
 for(let i=1;i<line.length;i++){
   const [x,u]=line[i-1],[a,v]=line[i]
   c.cut([x,3.198],[a,3.198],[a,v],[x,u],-1.763,6.791,i%2?sea:green,BOARD)
   c.bar(x,u,a,v,-1.689,.18,7.18,ink,SEAM)
   c.bar(x,u,a,v,z-.017,.214,.286,ochre)
 }
 c.bar(-2.67,y,.951,y+2.433,z-.107,.233,.301,bright)
 c.bar(.949,y+2.418,1.533,y+.803,z-.116,.237,.284,bright)
 const path=[[-2.182,3.743],[-1.428,4.074],[-.756,4.209],[-.371,4.643],[.135,4.772],[.418,5.561],[.274,5.86],[.947,6.203],[.812,6.461],[1.412,6.841]]
 for(let i=1;i<path.length;i++){
   const [x,u]=path[i-1],[a,v]=path[i]
   f.bar(x,u,a,v,z+.075,.053,0,gold)
   f.round(a,v,z+.087,.112,.051,red,10,ECHO,.178)
 }
 plate(s,0,3.169,z+.145,3.163,ink,ochre,.451)
}
function watch(s){
 const {core:c,fine:f,b}=s,Z=1.146,X=-2.138
 crossGable(c,f,X,Z,8.183,5.383,3.461,3.721,linen,b.colour,slate,SLATE)
 eye(s,X,5.158,Z+.091,.963)
 for(let x of [-5.327,-1.949,1.876,4.778])brace(s,x,2.014,2.901,ink)
 deck(s,0,11.916,2.058,bay,red,.209,3.043)
 c.box(0,3.292,2.013,11.97,.169,.242,bright)
 // The keeper's old weather station. An amber light behind a striped
 // storm shutter. The mast leans towards the lighthouse.
 let x=3.793,y=3.201,z=-.946
 c.box(x,y+1.42,z,2.342,3.282,3.282,red,BOARD)
 c.box(x,y+3.105,z,2.656,.233,3.637,linen)
 hip(c,x,y+3.218,z,2.757,3.779,1.077,1.177,.412,red,SEAM)
 c.bar(x,y+4.127,x+.216,y+6.384,z,.101,.103,ink)
 for(let j=0;j<4;j++)f.box(x+.199,y+5.308+j*.243,z,1.57-.364*j,.066,.064,brass)
 c.panel(x,y+2.123,z+1.673,1.719,1.391,ink)
 f.round(x,y+2.187,z+1.73,.549,0,ochre,14,ECHO,.633)
 f.round(x,y+2.187,z+1.753,.343,0,bright,14,ECHO,.956)
 for(let i of both)for(let k=0;k<3;k++)f.box(x+i*.597,y+1.731+k*.437,z+1.78,.384,.087,.103,linen)
 for(let k=-6;k<7;k++)if(abs(k)>2){
   f.box(k*.873,3.219,2.21,.626,.224,.096,k%2?red:linen)
 }
 plate(s,0,3.154,2.252,3.631,linen,green,.439)
}
function shelter(s){
 const {core:c,fine:f}=s
 // A low, moss-grown bird blind. The slotted windows are also the
 // eyeline of a saw-whet owl amid all the rusty browns.
 deck(s,0,11.258,1.53,earth,green,.117,3.181)
 for(let x of [-5.201,-1.983,1.953,5.227])brace(s,x,1.42,3.178,earth)
 const z=1.57
 c.box(0,3.996,-1.731,10.298,1.877,5.171,earth,BOARD)
 c.box(0,4.84,-1.559,11.397,.328,5.89,green,SEAM)
 for(let i of both){
   c.panel(3.117*i,4.123,.896,3.149,.529,ink)
   c.panel(3.117*i,4.126,.927,3.013,.318,sky,WINDOW,.229)
   for(let j=0;j<2;j++)f.box(i*(2.386+1.468*j),4.133,.961,.087,.532,.082,cedar)
 }
 for(let i=0;i<27;i++){
   const x=-5.27+.409*i,y=4.91+.203*sin(i*.793),k=i%3
   f.turn(x,y,1.061+.227*cos(i*3.401),.437,.258,.369,5,k===1?pine:k?leaf:green,VINE)
   if(i%4===3)f.turn(x,y+.348,.917,.18,.081,.319,6,i%2?ochre:linen,BASKET)
 }
 for(let i of both){
   const x=i*.448
   c.round(x,4.118,z-.481,.523,0,bark,15)
   f.round(x,4.108,z-.45,.451,0,linen,15)
   f.round(x,4.087,z-.429,.263,0,gold,14)
   f.round(x,4.084,z-.408,.213,0,deep,13)
   f.round(x-.069,4.167,z-.396,.067,0,bright,9,ECHO,.41)
   c.bar(i*.083,4.388,i*1.017,4.766,z-.31,.116,.13,cedar)
 }
 f.cut([-.188,3.961],[0,3.661],[.189,3.961],null,z-.265,0,brass)
 plate(s,0,3.169,z+.044,2.913,cedar,pine,.402)
}
function thirteen(s){
 const {core:c,fine:f,b}=s
 const z=1.937,y=3.572
 // Thirteen amber studs in the eave, including a shy pair under
 // the roof. Starting at the left the lanterns answer a bicycle bell.
 crossGable(c,f,0,z,7.569,6.413,y-.125,3.586,cedar,b.colour,s.roof,SEAM)
 deck(s,0,7.791,z,bark,cedar,.166,3.164)
 for(let i of both){
   brace(s,2.613*i,z,3.141,bark)
   f.box(i*2.712,3.691,z+.167,.156,.847,.123,bark,WOOD)
   f.bar(i*2.716,3.441,0,6.486,z+.108,.177,.149,bark,WOOD)
   f.bar(i*1.164,5.376,i*1.164,4.023,z+.141,.141,.159,bark,WOOD)
 }
 const Y=4.837
 c.round(0,Y,z+.172,.831,0,ink,21)
 c.round(0,Y,z+.19,.687,0,ochre,18,ECHO,.422)
 c.round(.219,Y+.142,z+.226,.578,0,ink,18)
 for(let i=-6;i<=6;i++){
   const x=i*.48,h=6.934-abs(i)*.461
   f.round(x,h,z+.228,.107,0,bright,10,ECHO,.784)
   f.round(x,h,z+.234,.126,.096,brass,10)
 }
 plate(s,0,3.262,z+.237,3.187,bark,plum,.429)
}
function retreat(s){
 const {core:c,fine:f}=s,z=2.012
 // A low lodge under a stretched loom. Changing the thread changes the
 // scarf in the making on the other side of the glass.
 deck(s,0,12.211,z,earth,linen,.189,3.012)
 for(let x of [-5.687,-1.939,1.936,5.746])brace(s,x,z-.057,2.972,earth)
 c.box(.916,4.467,-1.994,7.38,2.087,4.631,plum,BOARD)
 c.box(1.107,5.411,-1.862,7.988,.234,5.266,bay)
 for(let k=0;k<5;k++)c.panel(k*1.37-1.821,4.858,.357,1.226,.877,bay,WINDOW,.236)
 const colors=[linen,plum,red,ochre,bright,sea,lake,green],W=12.644/31
 for(let i=0;i<31;i++){
   const x=(i-15.5)*W,X=x+W,y=3.218+.827*(x/6.322)**2,Y=3.218+.827*(X/6.322)**2
   const front=[x,y,z],edge=[X,Y,z],back=[X,4.197,.245],post=[x,4.197,.245]
   c.q(front,edge,back,post,colors[i%8],BOARD)
   c.q(post,back,edge,front,colors[(i+4)%8],WOOD)
   c.cut([x,y-.229],[X,Y-.229],[X,Y],[x,y],z,.067,colors[i%8])
   if(abs(x)>2)f.bar(x+.218,y-.142,x+.203,y-.317-.069*cos(i*3.467),z+.041,.081,.064,colors[(i+2)%8])
 }
 plate(s,0,3.18,z+.147,3.766,cedar,plum,.488)
}
const wax=0xf6daa4,sky=0xafcbcd
const huts={pond,rec,coops,ranger,climber,lightkeeper:watch,shelter,runes:thirteen,retreat}
export function cabin(s){
 const make=huts[s.b.id]
 if(!make)return false
 const {b,core:c,fine:f}=s
 c.face(0,b.d/2);f.face(0,b.d/2)
 make(s)
 c.face();f.face()
 return true
}
