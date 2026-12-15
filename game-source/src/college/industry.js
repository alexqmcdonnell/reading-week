import {casting} from './livery.js'
import {varsityUV} from './standards.js'
import {ECHO} from './peal.js'
import {WOOD,BOARD,ASHLAR,BRICK,SLATE,SEAM,FLAT,SIGN} from './fabric.js'
import {print,numbers,plaque} from './paint.js'
import {archivolt,nameboard} from './walls.js'
const {PI,cos,sin,round,min,max,abs}=Math
const dark=0x222d35,bronze=0xad8153,steel=0x475257,teal=0x315352,red=0xa24f35,orange=0xc06439,
 copper=0x54817b,pewter=0xa4a7ac,paper=0xf4e0b9,lime=0xcabc9f,black=0x182133,wire=0x675543
const pair=[-1,1]
// Northern workshop sawtooth roofs. Each steep pane is shaded separately.
export function monitor(s){
 const {b,core:c,fine:f,cap}=s
 const w=b.w+.87,D=b.d+.647,X=w*.5,h=cap+.121,foundry=b.id==='works'
 const bays=max(2,round(D/(foundry?6.84:5.163))),d=D/bays
 c.box(0,h-.168,0,w+.04,.361,D+.111,foundry?dark:teal)
 for(let i=0;i<bays;i++){
  const y=h+d*(foundry?.519:.427),a=-D*.5+i*d,z=a+d*.249,p=a+d
  c.q([-X,h,p],[X,h,p],[X,y,z],[-X,y,z],foundry?0x4a494a:0x376c6c,SEAM)
  c.q([X,h,a],[-X,h,a],[-X,y,z],[X,y,z],foundry?0x8bafa8:0x7ec0c0,SEAM,null,.104)
  c.box(0,y+.017,z,w+.288,.149,.301,foundry?0x8b826f:bronze)
  c.q([X,h,p],[X,h,a],[X,y,z],null,foundry?red:paper,foundry?BRICK:WOOD)
  c.q([-X,h,a],[-X,h,p],[-X,y,z],null,foundry?red:paper,foundry?BRICK:WOOD)
  f.face(0,0,PI/2)
  const N=round(b.w/1.73)
  for(let j=0;j<=N;j++)f.bar(-z,y,-a,h,(j/N-.5)*w,.153,.102,dark)
  f.face()
 }
}
export function boilers(s){
 const {b,core:c,fine:f,cap}=s,w=b.w,d=b.d
 for(const j of pair){
  const z=-d*.29,x=j*w*.382,bottom=cap-1,r=1.487,H=j<0?18:13.76
  c.box(x,bottom+.386,z,4.273,5.465,4.285,red,BRICK)
  c.turn(x,bottom+2.151,z,r,r*.61,H,16,red,BRICK)
  for(let m=0;m<=6;m++){
   const R=r*(1-.389*m/6)+.091
   f.turn(x,bottom+2.081+H*m/6,z,R,R,.221,16,dark)
  }
  c.turn(x,bottom+H+2,z,1.165,1.169,.371,16,lime)
  c.turn(x,bottom+H+2.334,z,1.216,1.175,.368,16,dark)
  s.vents.push([x,bottom+H+2.711,z,2.16])
  c.face(j*w*.5,0,j*PI/2);f.face(j*w*.5,0,j*PI/2)
  c.box(0,1.362,.386,3.413,2.724,.372,black,SEAM)
  for(let k of pair){
   const X=k*.751
   c.box(X,1.345,.602,1.453,2.523,.154,steel,SEAM)
   f.bar(X-.63*k,.255,X+.63*k,2.385,.714,.139,.096,black)
   for(const y of [.151,2.469])f.box(X,y,.753,1.411,.139,.065,bronze)
  }
  plaque(c,'coal',0,1.381,.829,1.327,.672,dark)
  for(const k of pair){
   const u=2.059*k
   c.turn(u,.011,.568,.225,.224,6.84,8,bronze)
   for(let r=0;r<5;r++)f.turn(u,.261+r*1.518,.568,.331,.351,.169,10,dark)
   c.box(u,6.784,.568,d*.35,.351,.322,bronze)
  }
  c.face();f.face()
 }
 // A newer print shop has moved into the former boiler hall.
 const Y=cap+1.018
 c.box(0,Y,d*.5-.311,7.33,3.14,.48,red,BRICK)
 c.box(0,Y+1.614,d*.5-.31,7.77,.251,.64,lime)
 print(c,'steam',0,Y,d*.5-.06,6.81,2.912,0xedddb3,.09)
}
const buckskin=0xdfbd86,forest=0x113f2f,cedar=0x092b25,linen=0xfff1cf
function varsity(c,x,y,z,r,n,small){
 let prev=[1,0]
 for(let i=1;i<=n;i++){
  const t=2*i*PI/n,next=[cos(t),sin(t)]
  c.q([x,y,z],[x+r*prev[0],y+r*prev[1],z],[x+r*next[0],y+r*next[1],z],null,0xffffff,SIGN,
    [...varsityUV(0,0,small),...varsityUV(...prev,small),...varsityUV(...next,small)],.427)
  prev=next
 }
}
export function arena(s){
 const {b,core:c,fine:f,cap}=s,D=b.d*.5+.57,W=b.w*.5+.48,h=cap
 c.box(0,h,0,b.w+.73,.459,b.d+.81,dark)
 const n=16
 const p=t=>[W*cos(t*PI/n),h+6.513*sin(t*PI/n)]
 for(let i=0;i<n;i++){
  const [x,y]=p(i),[a,q]=p(i+1)
  c.q([a,q,D],[x,y,D],[x,y,-D],[a,q,-D],i%4===0?0x7d939a:0x6d8294,SEAM)
  c.q([0,h,D],[x,y,D],[a,q,D],null,0xe2d7bb,BOARD)
  c.q([0,h,-D],[a,q,-D],[x,y,-D],null,0xe2d7bb,BOARD)
  c.bar(x,y,a,q,D,.33,.355,dark);c.bar(x,y,a,q,-D,.33,.355,dark)
  f.box(x,y,0,.175,.192,D*2+.513,dark)
 }
 for(const k of pair){
  c.face(0,k*D,k<0?PI:0);f.face(0,k*D,k<0?PI:0)
  const y=h+2.973
  c.round(0,y,.103,2.631,0,cedar,32)
  c.round(0,y,.124,2.531,0,buckskin,32)
  if(k<0){
    c.round(0,y,.146,2.124,0,paper,32)
    print(c,'roller',0,y,.166,3.21,1.95,0xd5dece)
  }else{
    varsity(c,0,y,.172,2.448,32,false)
    for(let i=0;i<32;i++){
      const t=PI*2*i/32
      f.round(2.496*cos(t),y+2.496*sin(t),.198,.054,0,linen,6,ECHO,.312)
    }
    // The two ribbons match the fletching cut through the varsity B.
    for(const i of pair)for(const j of [0,1]){
      const w=j?1.147:1.664
      c.box(i*(2.707+w*.5),y+.078-.499*j,.129,w,j?.157:.351,.273,forest)
      f.box(i*(2.718+w*.5),y+.078-.499*j,.277,w-.117,j?.063:.189,.048,buckskin)
    }
  }
  for(let i of pair){
   for(let j=0;j<7;j++){
    const H=3.972-j*.439,x=i*(5.323+j*2.68)
    c.box(x,h+.314+H*.5,.083,1.926,H,.183,teal)
    f.box(x,h+.316+H*.5,.198,.106,H,.047,pewter)
   }
   // Championship pennants belonging to the early student clubs.
   for(let j=0;j<4;j++){
    const x=i*(5.45+j*5.587),y=h-1.698
    const dark=(j%2)===0,col=dark?cedar:forest,ribbon=dark?buckskin:linen
    c.box(x,y,.488,2.438,2.927,.119,col)
    c.cut([x-1.219,y-1.364],[x,y-2.202],[x+1.219,y-1.364],null,.488,.116,col)
    f.box(x,y+1.313,.561,2.441,.167,.037,ribbon)
    for(const d of pair){
      f.bar(x+d*1.106,y-1.313,x,y-2.051,.568,.083,0,ribbon)
      f.bar(x+d*1.087,y-1.165,x,y-1.871,.569,.047,0,ribbon)
    }
    if(dark)casting(f,'sport',x,y+.274,.58,1.592,.001,false)
    else varsity(f,x,y+.274,.581,.766,16,true)
    const year=i*k<0?[1967,1971,1975,1979][j]:[1986,1998,2011,2024][j]
    numbers(f,year,x,y-.937,.579,.397)
   }
  }
 }
 c.face();f.face()
}
