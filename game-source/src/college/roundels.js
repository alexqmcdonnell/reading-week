// Brass-and-enamel medallions, recalled at either end of the signboard.
// Dimensions in units on a 24-line engraver's grid, read from the path.
import {FLAT} from './fabric.js'
const {sin,cos,PI}=Math
const ids={
 sos:'star',
 sleeves:'shirt',discs:'groove',prints:'antler',nook:'book',archives:'book',wool:'tent',
 bagel:'bagel',fix:'press',spoon:'bowl',chippy:'fish',aquatic:'fish',flock:'songbird',
 owl:'owl',laundry:'sock',kite:'kite',covert:'mug',apples:'apple',apiary:'bee',
 stage:'star',summit:'mountain',ferry:'ship',dive:'loon',boathouse:'ship',
 lifeguard:'sail',tuck:'ship',rescue:'ring',geology:'rock',works:'cog',maple:'leaf',
 botany:'leaf',orchid:'leaf',dugout:'ball',press:'ball',bell:'tower',arena:'ball',
 chapel:'star',harvey:'star',lark:'songbird',common:'pine',gannet:'loon',ranger:'pine',
 finch:'songbird',eden:'apple',pond:'leaf',glass:'sprout',rope:'loop',field:'tent',gallery:'pencil',
 pub:'sand',till:'orbital',market:'apple',mill:'apple',coops:'songbird',bush:'leaf',corral:'cog',
 lighthouse:'ray',lightkeeper:'ray',runes:'moons',reef:'sail',rec:'shirt',granite:'mountain',
 climber:'mountain',shelter:'leaf',ropes:'loop',retreat:'thread',hut:'wave',
 cottage0:'songbird',cottage1:'stack',cottage2:'leaf',cottage3:'pine',cottage4:'wing',
 cottage5:'antler',cottage6:'pine',cottage7:'sprout',cottage8:'fish',cottage9:'fork',cottage10:'wing',cottage11:'loon',
 stars:'star',astro:'star',pavilion:'tone',union:'union',pier:'sail',butter:'loaf'
}
function image(id,s){
 const a=ids[id]
 if(!a)return false
 const {line:L,circle:C,solid:P,ring:O}=s
 const both=[-1,1]
 if(a==='orbital'){
   C(0,0,2.83);O(0,0,8.55,1.3);C(6,5.7,2.13)
   L(-8,-6,8,6,1.2)
 }else if(a==='sand'){
   P([[-6,7],[6,7],[0,-1]]);P([[-6,-7],[0,1],[6,-7]])
   for(let i of both)L(-8,i*9,8,i*9,2.4)
 }else if(a==='sprout'){
   L(0,-9,.5,5,2.1)
   for(let i of both){
     P([[0,-3],[i*7,-2],[i*10,5],[i*4,3]])
     C(i*3,7,2.43)
   }
 }else if(a==='loop'||a==='thread'){
   C(-3,-2,6.1);C(3,2,6.1);C(-3,-2,3.9,0);C(3,2,3.9,0)
   L(-8,-7,8,7,1.76)
 }else if(a==='ray'){
   P([[-5,-8],[5,-8],[3,4],[-3,4]])
   C(0,7,3.71)
   for(let i of both)P([[4*i,7],[10*i,9],[10*i,5]])
   L(-2,-1,2,-1,1.43,0)
 }else if(a==='moons'){
   C(0,0,8);C(3,2,7,0);C(5,2,1.72)
 }else if(a==='stack'){
   for(let j=0;j<3;j++)L(-9+2*j,-7+j*6,9-2*j,-7+j*6,4.13)
 }else if(a==='fork'){
   L(0,-9,0,0,3.11);for(let j of both)L(0,0,j*8,8,3.11)
 }else if(a==='wave'){
   for(let j=0;j<3;j++){
     const h=j*5-7
     L(-9,h,-4,h+3,2.11);L(-4,h+3,4,h,2.11);L(4,h,9,h+3,2.11)
   }
 }else if(a==='wing'){
   for(let i of both)P([[0,-5],[i*5,2],[i*11,5],[i*4,5]])
 }else if(a==='pencil'){
   L(-6,-7,6,6,4.81);P([[8,5],[6,8],[10,9]])
 }else if(a==='groove'){
  C(0,0,10,0);O(0,0,8.5,.7);O(0,0,6.1,.76)
  C(0,0,4);C(0,0,1.2,0)
  L(4,7,8,3,.91,0);L(-8,-3,-3,-8,.86,0)
 }else if(a==='bagel'){
  O(0,0,9.9,5.8)
  for(let j=0;j<8;j++){
   const x=7*cos(j*.785),y=7*sin(j*.785)
   L(x-.9,y-.41,x+.9,y+.55,1.2,0)
  }
 }else if(a==='shirt'){
  P([[-6,-9],[6,-9],[6,7],[-6,7]])
  for(const q of both){
   P([[q*4,8],[q*11,5],[q*9,.65],[q*4,2]])
   L(0,4,q*4,8,3,0)
  }
  L(1,0,4,0,1.4,0)
 }else if(a==='press'){
  P([[-6,2],[6,2],[6,9],[-6,9]])
  P([[-10,-6],[10,-6],[10,3],[-10,3]])
  P([[-7,-9],[7,-9],[7,-3],[-7,-3]])
  L(-7,-4,7,-4,2,0);C(7,0,1.4,0);L(-4,6,4,6,1.3,0)
 }else if(a==='antler'){
  for(const q of both){
   L(0,-6,q*7,1,2.1);L(q*7,1,q*4,9,2.1);L(q*4,-3,q*10,1,2.1)
   L(q*5,-1,q*3,3,1.8);L(q*5,5,q*9,8,1.9)
  }
  C(0,-7,2)
 }else if(a==='book'){
  for(const q of both){
   const x=q*9
   P([[0,-8],[x,-5.4],[x,7.6],[0,5.3]])
   for(let j=0;j<3;j++)L(x*.23,2.7-j*3,x*.86,4.4-j*3,1.12,0)
  }
  L(0,-8,0,6,1.32,0)
 }else if(a==='tent'||a==='mountain'){
  P([[-10,-7],[9,-7],[0,9]])
  if(a==='tent'){
   L(-8,-7,2.4,10,1.7);L(7,-7,-2.4,10,1.7)
   P([[-4,-7],[4,-7],[0,1]],0)
  }else{
   L(-5,0,-2,-2,1.6,0);L(-2,-2,1,1,1.54,0);L(1,1,4,-2,1.45,0)
  }
 }else if(a==='bowl'||a==='mug'||a==='loaf'){
  const q=a==='loaf'?-1:1
  P([[-8,1*q],[-4,-6*q],[4,-6*q],[8,1*q]])
  L(-8,-7.6*q,8,-7.6*q,1.7)
  if(a==='mug')O(7,-1,3.7,1.7)
  for(let j=-1;j<2;j++)L(j*4-1,3,j*4+.8,8,1.76)
 }else if(a==='fish'){
  P([[-7,0],[-1,5.5],[9,0],[-1,-5.5]])
  P([[-5,0],[-10,5],[-10,-5]]);C(3,1.3,1.47,0)
  L(-2,-3,1,3,1.09,0)
 }else if(a==='songbird'||a==='loon'){
  P([[-8,0],[-3,-4],[3,-4],[6,1]])
  L(3,-3,4,4,4.7);C(4,4,3.5);C(5,5,1.01,0)
  P([[5,3],[11,4],[5,5]])
  L(-8,0,-10,3,1.8)
  if(a==='loon'){L(-8,-7,8,-7,1.5);L(1,-1,5,0,1.7,0)}
  else P([[-6,0],[4,0],[-3,8]])
 }else if(a==='owl'){
  C(0,-3,6.87)
  for(const q of both){
   P([[0,4],[q*8,9],[q*6,-5]])
   C(q*3,1,2.72,0);C(q*3,1,1.22)
  }
  P([[-1.6,-1],[1.6,-1],[0,-3.6]],0)
 }else if(a==='sock'){
  P([[-3,-6],[5,-6],[5,9],[-3,9]])
  L(-7,-6,1,-3,6.3);C(-7,-6,3.2)
  L(-3,6,5,6,1.9,0);L(-3,3.7,5,3.7,1.1,0)
 }else if(a==='kite'){
  P([[-8,4],[0,10],[8,4],[.1,-7]])
  L(0,10,0,-7,1.18,0);L(-8,4,8,4,1.22,0)
  L(0,-6,4,-9,1.5);L(4,-9,8,-7,1.33)
 }else if(a==='apple'){
  C(-3,0,5.94);C(3,0,5.94)
  P([[-8,0],[-4,-8],[4,-8],[8,0]])
  L(0,4,-1,10,2)
  P([[0,6],[4,10],[7,9],[4,6]])
 }else if(a==='bee'){
  C(0,0,5.2);L(-4,2,4,2,1.4,0);L(-4,-2,4,-2,1.4,0)
  for(const q of both)O(q*5.8,4,4.21,1.88)
  L(-1,-3,0,-9,2)
 }else if(a==='star'||a==='union'){
  const glow=a==='union'
  if(glow)C(0,0,4.57)
  for(let i=0;i<8;i++){
   const u=i*PI/4,x=cos(u),y=sin(u),r=i%2?7.8:10.9
   if(glow)L(5.91*x,5.91*y,r*x,r*y,1.93)
   else P([[-2*y,2*x],[r*x,r*y],[2*y,-2*x]])
  }
 }else if(a==='ship'||a==='sail'){
  P([[-11,-2],[-6,-7],[6,-7],[11,-2]])
  if(a==='sail'){
   P([[0,9],[-7,-.5],[0,-.5]]);P([[2,7],[2,-.5],[8,-.5]])
  }else{
   P([[-6,0],[7,0],[4,4],[-6,4]]);L(-4,2,-4,8,3.77)
   for(const j of [-1,1,3])C(j,2,.82,0)
  }
  L(-5,-9,6,-9,1.22)
 }else if(a==='ring'||a==='ball'||a==='cog'){
  O(0,0,8,a==='ring'?3:2)
  if(a==='ring')for(const q of both)L(-7.5,7.5*q,7.5,-7.5*q,2,0)
  else if(a==='ball'){
   L(-7,0,7,0,1.3);L(0,-7,0,7,1.3)
   for(const q of both)L(q*4,-5.5,q*4,5.5,1.4)
  }else{
   for(let j=0;j<8;j++)L(7*sin(j*.786),7*cos(j*.786),10*sin(j*.786),10*cos(j*.786),2.86)
   C(0,0,2.14)
  }
 }else if(a==='tower'){
  P([[-5,-8],[5,-8],[5,6],[-5,6]])
  P([[-7,6],[7,6],[0,11]])
  C(0,2,2.7,0);L(0,-8,0,-4,3.09,0)
 }else if(a==='rock'){
  P([[-4,-8],[4,-8],[4,6],[-4,6]])
  P([[-4,6],[4,6],[0,10]])
  L(0,-8,0,6,1.06,0)
  for(const q of both)L(5*q,-8,9*q,3,2.42)
 }else if(a==='leaf'){
  L(-4,-9,4,6,2.61)
  for(const q of both){
   P([[0,0],[q*6,-1],[q*10,6],[q*5,5]])
   P([[0,-5],[q*7,-4],[q*9,-2],[0,-2]])
  }
  P([[-3,3],[0,10],[3,3]])
 }else if(a==='pine'){
  for(let j=0;j<3;j++)P([[0,10-j*3],[-4-j*2,4-j*4],[4+j*2,4-j*4]])
  L(0,-9,0,-3,2)
 }else if(a==='tone'){
  P([[-4,5],[7,6],[7,9],[-4,8]])
  for(const d of [-5,5]){L(d,-4,d,7,1.8);C(d-2,-5,3.41)}
 }else return false
 return true
}
export function insignia(ctx,id,col,base){
 const paint=t=>(t===0?base:col)
 return image(id,{
  circle(x,y,r,t){ctx.beginPath();ctx.arc(x,-y,r,0,2*PI);ctx.fillStyle=paint(t);ctx.fill()},
  ring(x,y,r,w){ctx.beginPath();ctx.arc(x,-y,r-w*.5,0,2*PI);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()},
  line(x,y,X,Y,w,t){ctx.beginPath();ctx.moveTo(x,-y);ctx.lineTo(X,-Y);ctx.lineWidth=w;ctx.strokeStyle=paint(t);ctx.stroke()},
  solid(points,t){
   ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,-y)
   ctx.fillStyle=paint(t);ctx.fill()
  }
 })
}
export function enamel(f,id,y,fill,col){
 let z=.073
 const next=()=>z+=.003,s=.0312
 const mark=n=>n===0?fill:col
 return image(id,{
  circle(x,v,r,t){f.round(x*s,y+v*s,next(),r*s,0,mark(t),14,FLAT,.131)},
  ring(x,v,r,w){f.round(x*s,y+v*s,next(),r*s,(r-w)*s,col,16,FLAT,.15)},
  line(x,v,X,V,w,t){f.bar(x*s,y+v*s,X*s,y+V*s,next(),w*s,0,mark(t))},
  solid(pts,t){
   const depth=next(),fresh=pts.map(([x,v])=>[x*s,y+v*s,depth])
   const [a,b,c]=fresh
   if((b[0]-a[0])*(c[1]-a[1])<(b[1]-a[1])*(c[0]-a[0]))fresh.reverse()
   f.q(fresh[0],fresh[1],fresh[2],fresh[3],mark(t),FLAT,null,.113)
  }
 })
}
