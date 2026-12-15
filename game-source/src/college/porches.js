// At Cedar Lane the hand-me-down houses have gradually grown out over
// the original steps. Even at a run, the roof shows who might be home.
import {BOARD,WOOD,SLATE,SEAM,FLAT,ASHLAR,SIGN} from './fabric.js'
import {pin,ECHO,NEEDLE,BASKET,VINE} from './peal.js'
const {sin,cos,PI,max,min,abs}=Math,both=[-1,1]
const sail=0xfff5d2,bone=0xe9d5aa,wax=0xe3b972,ink=0x243439,coal=0x182634,
 teal=0x427e74,berry=0x912e2f,pine=0x265344,blue=0x27577a,rust=0xb6492c,
 yellow=0xf9bb31,brass=0xbf8039,cedar=0x825333,bark=0x593829,wine=0x663235,
 lake=0x5fa497,peach=0xeb8545,spring=0x839e45,berryLeaf=0xb8432d
export function plate(s,x,y,z,w,trim,col,h=.38){
 const {b,core:c}=s
 c.box(x,y,z-.076,w+.184,h+.137,.162,trim,FLAT,'frltbu')
 c.box(x,y,z+.026,w+.043,h+.034,.083,col)
 c.panel(x,y,z+.088,w,h,0xffffff,SIGN,.682,b.letterUV)
}
// The boarding-house porches are hung from the header or braced off
// the piers. The front corners and the path in stay open.
export function brace(s,x,z,h,col){
 const {b,core:c,fine:f}=s
 c.box(x,h-.279,.355,.163,.873,.167,col,WOOD)
 c.box(x,h-.07,z*.546,.14,.155,z-.129,col,WOOD)
 f.face(x,b.d/2,PI/2)
 f.bar(-.351,h-.657,-z+.158,h-.087,0,.123,.101,col,WOOD)
 f.box(-.482,h-.614,0,.111,.143,.183,wax)
 f.face(0,b.d/2)
}
export function deck(s,x,w,z,col,edge,t=.147,y=2.96){
 const {core:c}=s
 c.box(x,y,.5*z,w,t,z,col,WOOD)
 c.box(x,y,z,w+.036,t+.041,.176,edge)
}
// A broad curve across the width with a proper underside visible
// from the doorway. [u,v] pairs outline the eaves, left to right.
export function bend(s,line,z,col,edge,t=.13,tile=SEAM){
 const {core:c}=s
 for(let j=1;j<line.length;j++){
   const [x,y]=line[j-1],[u,v]=line[j]
   c.cut([x,y-t],[u,v-t],[u,v],[x,y],z*.501,z,col,tile)
   c.bar(x,y-t*.459,u,v-t*.459,z+.016,t+.057,.147,edge)
 }
}
function gull(s){
 const {core:c,fine:f}=s
 for(let i of both)brace(s,i*1.976,2.023,2.987,wine)
 deck(s,-1.331,9.623,2.076,wine,wax,.155,3.024)
 const line=[]
 for(let j=0;j<=8;j++)line.push([-2.771+j*.694,3.176+1.091*sin(PI*j/8)])
 bend(s,line,2.136,teal,sail,.12)
 for(let j=1;j<line.length;j++){
   const [x,y]=line[j-1],[a,b]=line[j]
   c.cut([x,2.978],[a,2.978],[a,b-.14],[x,y-.14],2.016,.127,berry,BOARD)
 }
 // Original lunette. A second lens is hidden in the coloured glass.
 const H=3.755
 c.round(0,H,2.151,.493,0,wax,18)
 f.round(0,H,2.194,.432,0,coal,21)
 f.round(0,H,2.224,.366,.161,teal,18)
 f.round(-.139,H+.1,2.235,.109,0,sail,8,ECHO,.25)
 for(let i of both){
   brace(s,-1.331+i*4.409,2.043,2.96,wine)
   for(let j=0;j<3;j++){
     const x=(1.002+j*.354)*i
     f.box(x,3.49-.069*j,2.116,.191,.603-.153*j,.061,wax)
   }
 }
 plate(s,0,3.104,2.188,3.516,bone,wine)
 // Prints drying under the eave. Each is its own little island.
 f.bar(-5.763,2.94,-2.308,2.842,2.116,.051,0,sail)
 for(let j=0;j<5;j++){
   const x=-5.427+j*.696,y=2.643-j*.018,z=2.159
   pin(f,x,y+.216,()=>{
     f.panel(x,y,z,.534,.525,sail)
     f.panel(x,y+.041,z+.009,.459,.364,j%2?lake:peach)
     f.round(x+.119*sin(j),y+.119,z+.019,.082,0,sail,8)
     f.cut([x-.228,y-.138],[x+.228,y-.138],[x+.091*cos(j*6.6),y+.077],null,z+.024,0,j%3?ink:teal)
     f.box(x,y+.241,z+.039,.081,.182,.056,cedar,WOOD)
   },NEEDLE)
 }
}
function stone(s){
 const {core:c,fine:f}=s
 deck(s,0,5.579,2.081,pine,bone)
 for(let i of both){
   brace(s,i*2.331,2.061,2.896,cedar)
   // Alternating voussoirs and turned spindles. One tiny brass
   // pendant per note in the tune played on move-in weekend.
   for(let j=0;j<4;j++){
     const X=i*(1.311+j*.362),h=.816-j*.156
     f.turn(X,3.049,1.814,.068,.071,h,6,bone)
     f.turn(X,3.306,1.814,.127,.029,.171,6,j===1?brass:sail)
     const Y=3.542-j*.131
     f.round(X,Y,2.232,.102,0,brass,9,ECHO,.237)
   }
   c.box(i*2.431,3.281,2.048,.374,.582,.487,bone,ASHLAR)
   c.turn(i*2.431,3.55,2.041,.282,.031,.62,5,teal)
 }
 bend(s,[[-2.617,3.531],[-.7,4.443],[0,4.517],[.7,4.443],[2.617,3.531]],2.113,pine,bone,.154)
 c.round(0,3.232,2.002,1.224,0,pine,22,FLAT,0,0,PI)
 c.round(0,3.232,2.045,1.176,1.046,wax,21,FLAT,0,0,PI)
 for(let j=1;j<10;j++){
   let a=PI*j*.1
   f.bar(0,3.269,1.046*cos(a),3.268+1.041*sin(a),2.077,.051,0,j%2?sail:teal)
 }
 plate(s,0,3.133,2.184,3.27,cedar,pine,.45)
}
function poplar(s){
 const {core:c,fine:f}=s
 for(let x of [-5.943,-1.82,1.938,3.932])brace(s,x,2.028,2.923,bark)
 c.box(-1.033,3.031,2.027,11.281,.264,.251,cedar,WOOD)
 c.box(-1.033,3.037,.491,11.288,.317,.213,cedar,WOOD)
 for(let i=0;i<=20;i++){
   const x=-6.398+i*.536
   c.box(x,3.207,1.27,.159,.186,2.253,i%4?cedar:wax,WOOD)
 }
 // The eaves here have become a propagation experiment.
 for(let i=0;i<43;i++){
   const x=-6.251+i*.251,y=3.327+.158*sin(i*2.591),z=2.112+.239*sin(i*1.717)
   const col=i%4===2?berryLeaf:i%2?pine:spring
   f.turn(x,y,z,.27,.136,.313,6,col,VINE)
   if(i%5===3)f.turn(x,y+.196,z+.082,.178,.102,.126,7,i>18?peach:sail,BASKET)
   if(abs(x)<1.922||i%3)continue
   for(let j=0;j<4+sin(x*3.287)*3;j++){
     f.turn(x+.087*sin(j*1.72),y-.159*j,z+.199,.093,.172,.183,4,j%2?pine:spring,VINE)
   }
 }
 plate(s,0,3.074,2.412,3.03,cedar,pine,.419)
}
function cedarHouse(s){
 const {core:c,fine:f}=s
 for(let i of both)brace(s,i*1.613,1.733,2.934,cedar)
 deck(s,0,6.287,1.733,bark,bone)
 bend(s,[[-3.313,3.081],[-1.416,3.694],[-.928,4.12],[.928,4.12],[1.416,3.694],[3.313,3.081]],1.814,teal,pine,.112)
 c.cut([-2.634,2.967],[2.634,2.967],[.888,3.938],[-.888,3.938],1.732,.139,teal,BOARD)
 // A green frog peers over the sill of the study lounge.
 c.round(0,3.287,1.902,.869,0,pine,15,FLAT,0,0,PI)
 f.round(0,3.284,1.928,.789,0,spring,16,FLAT,0,0,PI)
 for(let i of both){
   const x=i*.507
   c.round(x,3.956,1.914,.38,0,pine,14)
   f.round(x,3.956,1.963,.294,0,wax,14)
   f.round(x,3.963,1.984,.204,0,coal,12)
   f.round(x-.064,4.016,1.995,.061,0,sail,8,ECHO,.257)
   f.round(x*.89,3.486,1.976,.088,0,berryLeaf,7)
   f.bar(.003,3.492,i*.219,3.548,1.974,.043,0,pine)
 }
 plate(s,0,3.081,1.984,3.227,cedar,pine,.413)
}
function tern(s){
 const {core:c,fine:f}=s
 // An open book deliberately set spine-down to shelter the steps.
 for(let i of both)brace(s,i*2.337,1.96,3.191,pine)
 bend(s,[[-4.062,3.627],[0,2.941],[4.062,3.627]],2.087,wine,berry,.121)
 const line=[]
 for(let i=-4;i<=4;i++){
   const x=.947*i,y=3.348+.74*sin(abs(x)*.551)
   line.push([x,y]);if(!i)continue
   let j=i>0?i:i+1,u=.947*j,v=u-.947,A=3.348+.74*sin(abs(u)*.551),B=3.348+.74*sin(abs(v)*.551)
   c.cut([v,2.952+.171*abs(v)],[u,2.952+.171*abs(u)],[u,A-.041],[v,B-.041],1.986,.111,sail,BOARD)
   f.bar(v,3.071+.162*abs(v),u,3.071+.162*abs(u),2.059,.033,0,bone)
 }
 bend(s,line,2.038,bone,sail,.086)
 c.box(-1.792,3.351,2.129,.183,1.177,.077,berry)
 f.cut([-1.883,2.641],[-1.791,2.723],[-1.793,2.933],[-1.883,2.941],2.129,.066,berry)
 f.cut([-1.791,2.723],[-1.701,2.641],[-1.701,2.941],[-1.791,2.941],2.129,.066,berry)
 plate(s,0,3.169,2.173,3.071,bone,pine)
}
function stag(s){
 const {core:c,fine:f}=s
 // Offcuts of stained glass. The dark red frame becomes two paint
 // brush handles protruding from the old dye room.
 deck(s,1.441,8.699,1.994,wine,ink)
 for(let x of [-2.537,1.799,5.241])brace(s,x,1.968,2.962,bark)
 const colors=[peach,yellow,teal,lake,blue,berry]
 for(let j=0;j<3;j++){
   const x=-2.937+2.929*j,h=4.537-j*.319
   bend(s,[[x,3.174],[x+2.893,h],[x+2.943,3.131]],2.038,wine,bone,.096)
   for(let i=0;i<4;i++){
     const k=i*.718,X=x+k,L=X+.716
     c.cut([X,3.064],[L,3.064],[L,3.058+(k+.721)*(h-3.156)/2.893],[X,3.062+k*(h-3.156)/2.893],1.924,.103,colors[(j+i)%6],ECHO)
     f.box(X,3.041+k*(h-3.156)*.1661,1.981,.074,.113+k*(h-3.156)*.341,.081,ink)
   }
 }
 plate(s,0,3.077,2.137,2.84,bone,wine)
}
function pineHouse(s){
 const {core:c,fine:f}=s
 // A tin hood above the kitchen. Climbers left a cut-out ear
 // where Custard watches for the first tray of tarts.
 deck(s,-.931,9.317,1.648,berry,bone,.184)
 for(let x of [-5.13,-1.783,1.774,3.422])brace(s,x,1.587,2.955,bark)
 const z=1.737
 bend(s,[[-5.844,3.089],[-4.318,3.84],[2.718,3.84],[3.936,3.089]],z,berry,peach,.153)
 c.cut([-5.413,2.973],[3.631,2.973],[2.689,3.761],[-4.052,3.761],z-.141,.113,berry,BOARD)
 for(let j=0;j<24;j++){
   const X=-5.297+j*.383
   f.round(X,2.937,z,.192,0,j%3===1?peach:bone,7,FLAT,0,PI,2*PI)
 }
 let x=2.214,y=3.767
 for(let i of both){
   const X=x+.31*i
   f.cut([X-.185,y+.01],[X+.185,y+.009],[X+i*.129,y+.445],null,z+.078,0,coal)
   f.round(X-.158*i,y-.114,z+.139,.055,0,yellow,7,ECHO,.289)
 }
 c.round(x,y-.178,z+.09,.41,0,coal,15)
 f.cut([x-.086,y-.194],[x,y-.257],[x+.086,y-.194],null,z+.134,0,peach)
 plate(s,0,3.227,z+.066,2.875,wax,pine,.444)
}
function juniper(s){
 const {core:c,fine:f}=s
 // The rope school. Two overlapping loops support a maroon shade,
 // a golden loop where the student's first figure eight ends.
 bend(s,[[-2.731,3.083],[-1.514,4.553],[1.514,4.553],[2.731,3.083]],1.962,wine,peach,.117)
 deck(s,0,5.022,1.897,cedar,wax)
 for(let i of both){
   brace(s,i*1.867,1.837,2.924,bark)
   c.box(i*1.459,3.778,1.849,.176,1.475,.187,cedar,WOOD)
   f.round(i*.351,3.938,1.994+i*.016,.446,.31,wax,17)
   f.round(i*.351,3.938,2.011+i*.016,.409,.373,bone,17,ECHO,.103)
   f.bar(i*.891,3.282,i*1.397,4.376,1.852,.07,.097,brass)
 }
 plate(s,0,3.113,2.049,3.314,wax,wine,.397)
}
function pike(s){
 const {core:c,fine:f}=s
 // A cut of the same agate as the geology club's sample case.
 const edge=[-3.831,3.747]
 bend(s,[edge,[-1.078,4.357],[.434,3.44],[2.487,3.98],[3.514,3.29]],1.947,rust,bone,.156)
 for(let i of both)brace(s,i*1.863,1.846,2.934,bark)
 deck(s,0,6.864,1.869,wine,rust)
 const rings=[[-3.731,3.549],[-1.081,4.189],[.453,3.212],[2.449,3.788],[3.383,3.15]]
 for(let j=1;j<rings.length;j++){
   const [x,y]=rings[j-1],[a,b]=rings[j]
   c.cut([x,3.005],[a,3.005],[a,b],[x,y],1.799,.136,j%2?rust:peach)
   for(let k=1;k<=3;k++){
     f.bar(x,3.009+(y-3.007)*k/4,a,3.007+(b-3.007)*k/4,1.881+k*.004,.069,0,k===2?wine:wax)
   }
 }
 plate(s,0,3.107,2.023,3.107,bone,wine)
}
function wye(s){
 const {core:c,fine:f}=s
 // A dramatic lean-to. Everyone in Bird Society gets a window seat.
 for(let x of [-4.729,-1.741,1.841,4.341])brace(s,x,1.696,2.939,teal)
 deck(s,0,10.336,1.774,cedar,bone)
 bend(s,[[-5.499,3.219],[4.289,3.982],[5.334,3.267]],1.799,pine,lake,.129)
 for(let j=0;j<4;j++){
   const x=2.187+.766*j,Y=3.107+j*.087
   c.box(x,Y+.294,1.987,.629,.628,.488,j%2?rust:teal,BOARD)
   c.cut([x-.442,Y+.609],[x+.438,Y+.609],[x,Y+.982],null,1.998,.617,bone)
   f.round(x,Y+.403,2.256,.157,0,coal,10)
   f.box(x,Y+.113,2.329,.07,.061,.23,cedar)
 }
 plate(s,0,3.094,1.917,3.011,bone,pine)
}
function swift(s){
 const {core:c,fine:f}=s
 // A double six in a game of dominoes.
 for(let i of both)brace(s,i*1.987,2.053,2.949,ink)
 deck(s,0,9.173,2.137,ink,wax,.181)
 for(let i of both){
   const x=i*3.477
   c.box(x,3.641,1.882,2.106,1.296,.524,ink)
   f.box(x,3.674,2.161,1.946,1.082,.077,sail)
   for(let x0=-1;x0<=1;x0++)for(let y of both)f.round(x+x0*.583,3.679+y*.263,2.225,.173,0,berry,13,ECHO,.15)
   c.box(i*3.402,3.581,.663,.16,1.079,1.764,bark)
 }
 for(let j=0;j<13;j++)c.box((j-6)*.355,3.618,1.92,.371,1.081,.134,j%2?berry:wine)
 plate(s,0,3.517,2.12,3.71,ink,berry,.497)
}
function loon(s){
 const {core:c,fine:f}=s
 // A sheaf of over-large ruled pages, still clamped in the binder.
 for(let i of both)brace(s,i*1.783,1.793,2.939,ink)
 deck(s,0,5.601,1.894,blue,bone,.175)
 const line=[[-3.039,3.894],[-1.432,3.957],[2.784,3.669],[4.043,4.06]]
 for(let i=0;i<3;i++)bend(s,line.map(([x,y],j)=>[x-.089*i,y-(.24+j*.025)*i]),1.91+i*.036,sail,i===2?blue:lake,.127)
 c.box(-2.411,3.462,1.806,.813,1.082,.43,berry)
 for(let j=0;j<3;j++)f.round(-2.411,3.166+j*.343,2.049,.139,.081,sail,12)
 plate(s,0,3.103,2.082,3.047,bone,blue)
}
const homes=[gull,stone,poplar,cedarHouse,tern,stag,pineHouse,juniper,pike,wye,swift,loon]
export function household(s,index){
 const member=homes[index]
 if(!member)return false
 member(s)
 return true
}
