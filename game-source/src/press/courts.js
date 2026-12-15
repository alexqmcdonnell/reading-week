// Field club proofs, after the groundskeeper's book. X runs along
// West Field, Z towards the bleachers. Keep the plates in metres,
// with a hairline minimum so a net holds up on the smaller sheet.
const {PI,sin,cos,abs,max}=Math,tau=PI*2
export const fir='#19483f',paper='#fff0cb',straw='#f6c765',ochre='#ce8247',
 red='#ad4534',shadow='#193a3354',jade='#366d59'
const turf='#698c51',malt='#cd8655',white='#fff7df',pine='#244b41'
export function line(c,col,n){
 c.lineWidth=n;c.strokeStyle=col;c.stroke()
}
export function edge(c,x,y,X,Y){c.moveTo(x,y);c.lineTo(X,Y)}
export function stroke(c,x,y,X,Y,col,n){
 c.beginPath();edge(c,x,y,X,Y);line(c,col,n)
}
export function box(c,x,y,w,d,col,ink,n){
 c.fillStyle=col;c.fillRect(x,y,w,d)
 if(ink){c.strokeStyle=ink;c.lineWidth=n;c.strokeRect(x,y,w,d)}
}
export function dot(c,x,y,r,col,out,n){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()
 if(out)line(c,out,n)
}
function arc(c,x,y,r,a,b,col,n){
 c.beginPath();c.arc(x,y,r,a,b);line(c,col,n)
}
// The little pennants are printed perpendicular to the map, even
// where the surveyor has turned her ruler.
export function pennant(c,x,y,h,col=red,head=straw){
 c.save();c.translate(x,y);c.scale(h/4,h/4)
 stroke(c,.03,.02,2.1,.98,shadow,.37)
 stroke(c,0,.22,0,-3.96,fir,.52)
 stroke(c,-.075,-.12,-.075,-3.96,paper,.21)
 c.beginPath();c.moveTo(.09,-3.94)
 c.bezierCurveTo(1.17,-4.27,1.73,-3.55,3.31,-3.91)
 c.quadraticCurveTo(2.86,-3.12,1.992,-2.64)
 c.quadraticCurveTo(1.17,-2.79,.09,-2.21)
 c.closePath();c.fillStyle=col;c.fill();line(c,fir,.197)
 stroke(c,.427,-3.758,.427,-2.749,paper,.208)
 dot(c,0,-4.084,.233,head,fir,.153)
 c.restore()
}
// Stagger two cuts through the long grass. The chalk should take
// precedence over the diamond pattern when the chart is folded.
function stripes(c,l,w,d,a,col){
 c.save();c.rotate(a);c.beginPath()
 for(let i=-l/2;i<=l/2;i+=2*d)c.rect(i,-w/2,d,w)
 c.fillStyle=col;c.fill();c.restore()
}
function cut(c,l,d,k){
 stripes(c,l,l,d,PI/4,'#fef7b427')
 stripes(c,l,l,d,-PI/4,'#174d3430')
 if(k>3.2){
    c.beginPath()
    for(let i=-l/2;i<l/2;i+=d*1.4142)edge(c,i-l/2,-l/2,i+l/2,l/2)
    line(c,'#204d322c',.104)
 }
}
function seats(c,x,y,len,a,cloth,k){
 if(k<1.97)return
 c.save();c.translate(x,y);c.rotate(a)
 const left=-len*.5
 box(c,left+.44,-.45,len,2.43,shadow)
 box(c,left,-1.24,len,2.36,fir,pine,.22)
 for(let j=0;j<3;j++){
   const h=-1.139+j*.783
   box(c,left+.067,h,len-.134,.5,j===1?cloth:ochre)
   box(c,left+.036,h,len-.072,.175,paper)
 }
 if(k>4.9){
   c.beginPath()
   for(let i=left+.31;i<len/2;i+=.631)edge(c,i,-1.23,i,1.01)
   line(c,'#44321985',.103)
   for(let j=-1;j<=1;j++)box(c,(len/2-.226)*j-.088,-1.201,.176,2.211,paper)
 }
 c.restore()
}
function lamp(c,x,y,k,late){
 if(k<2.44)return
 const h=7.23
 stroke(c,x,y,x+3.59,y+1.805,shadow,.422)
 stroke(c,x+3.03,y+1.236,x+4.153,y+2.54,shadow,.733)
 // As at the actual varsity fixtures, the lamps come up gradually.
 // Two transparent cuts through the paper suggest the beam.
 if(late>.22){
   c.save();c.translate(x,y-h)
   c.globalAlpha*=1.28*(late-.22)
   const u=x>0?-1.753:1.753,v=h+(y>0?-1.37:1.627)
   for(let i=1;i<3;i++){
     const reach=1.804*i
     c.beginPath();c.moveTo(-1.459,0);c.lineTo(u-reach,v)
     c.quadraticCurveTo(u,v+1.773,u+reach,v)
     c.lineTo(1.459,0);c.closePath();c.fillStyle='#fff4cc2f';c.fill()
   }
   c.beginPath()
   edge(c,-2.968,0,2.968,0);edge(c,0,-2.229,0,2.417)
   edge(c,-2.15,-1.726,2.15,1.726);edge(c,2.15,-1.726,-2.15,1.726)
   line(c,white,max(.226,.957/k))
   c.restore()
 }
 stroke(c,x,y,x,y-h,fir,.424)
 if(k>3.75)stroke(c,x-.058,y-.84,x-.058,y-h,paper,.116)
 box(c,x-1.576,y-h-.646,3.152,1.32,pine,pine,.207)
 if(k>3.3)for(let j=0;j<5;j++)dot(c,x-1.2+j*.604,y-h-.034,.236+.049*late,j%2?straw:white)
 else box(c,x-1.38,y-h-.307,2.76,.541,straw)
}
// A maple leaf cut with the grain of the sheet.
export function leaf(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);c.beginPath();c.moveTo(-.042,1)
 c.lineTo(-.024,.514);c.lineTo(-.553,.595);c.lineTo(-.485,.406)
 c.lineTo(-1,.003);c.lineTo(-.85,-.064);c.lineTo(-.958,-.331)
 c.lineTo(-.677,-.288);c.lineTo(-.61,-.436);c.lineTo(-.32,-.124)
 c.lineTo(-.393,-.769);c.lineTo(-.193,-.645);c.lineTo(0,-1.074)
 c.lineTo(.187,-.645);c.lineTo(.396,-.763);c.lineTo(.34,-.121)
 c.lineTo(.61,-.429);c.lineTo(.676,-.29);c.lineTo(.983,-.342)
 c.lineTo(.849,-.069);c.lineTo(1,0);c.lineTo(.489,.413)
 c.lineTo(.56,.581);c.lineTo(.025,.514);c.lineTo(.066,1)
 c.closePath();c.fillStyle=col;c.fill();c.restore()
}
function soccerGoal(c,x,k){
 const l=x>0?1:-1,h=max(.173,.78/k)
 c.save();c.translate(x,0);c.scale(l,1)
 box(c,.04,-3.562,2.241,7.19,shadow)
 box(c,.04,-3.81,1.973,7.636,jade,pine,h)
 if(k>2.83){
   c.beginPath()
   for(let j=-5;j<=5;j++)edge(c,.214,j*.659,1.924,j*.659)
   edge(c,.975,-3.65,.975,3.65);line(c,'#fbe9b2bc',.137)
 }
 stroke(c,0,-3.76,0,3.75,white,h*1.835)
 c.restore()
}
function upright(c,k){
 // The practice posts face west. Draw them in a
 // three-quarter view so the uprights don't merge with the crossbar.
 c.save();c.translate(-40.262,0)
 stroke(c,0,0,5.82,3.18,shadow,.523)
 stroke(c,5.05,2.776,5.05,-2.815,shadow,.548)
 c.beginPath();c.moveTo(0,.044);c.lineTo(0,-1.986)
 c.quadraticCurveTo(0,-2.969,1.779,-3.493)
 edge(c,-1.043,-3.493,4.6,-3.493)
 for(let i=-1;i<2;i+=2){
    const v=1.779+i*2.82
    edge(c,v,-3.493,v,-11.343)
 }
 line(c,fir,max(.848,1.988/k));line(c,straw,max(.464,.93/k))
 stroke(c,0,0,0,-1.854,fir,.964)
 stroke(c,-.163,-.119,-.163,-1.653,jade,.283)
 for(let i=-1;i<2;i+=2){
   const v=1.779+i*2.82
   stroke(c,v,-11.23,v+1.77,-11.13,red,.46)
   stroke(c,v+.77,-11.13,v+1.819,-10.737,red,.249)
 }
 c.restore()
}
// The moving sheet often requests only a sliver at the edge. Keep
// the fine hash marks and floodlights within that part of the field.
function west(c,k,u,v,w,d,late){
 const h=max(.247,.93/k),thin=max(.171,.632/k)
 // The same turf carries two clubs. Warm ruling is the 110-yard
 // Canadian gridiron. White chalk belongs to the footballers.
 box(c,-53.54,-32.45,109.01,66.729,shadow)
 box(c,-54.2,-32.934,108.4,65.868,turf,fir,thin)
 c.save();c.beginPath();c.rect(-53.95,-32.69,107.899,65.38);c.clip()
 cut(c,128,8.81,k)
 c.restore()
 box(c,-52.5,-22.75,14,45.5,fir)
 box(c,38.5,-22.75,14,45.5,'#893e34')
 if(k>1.5&&abs(v)<d+23&&abs(u)>38-w){
   c.beginPath()
   for(let i=-20;i<23;i+=2.04){
     if(abs(v-i)>d+2)continue
     if(u<w-38)edge(c,-52.44,i,-38.58,i-1.67)
     if(u>38-w)edge(c,38.56,i,52.41,i-1.67)
   }
   line(c,'#eac57431',.47)
 }
 c.beginPath();c.rect(-52.5,-22.75,105,45.5)
 edge(c,-38.5,-22.75,-38.5,22.75);edge(c,38.5,-22.75,38.5,22.75)
 line(c,'#f5d88a',thin*1.11)
 c.beginPath()
 for(let j=-45;j<=45;j+=10)edge(c,j*.7,-22.75,j*.7,22.75)
 line(c,'#ffe1a1db',thin)
 if(k>2.75&&abs(u)<w+39&&abs(v)<d+23){
   c.beginPath()
   for(let j=-50;j<=50;j+=10)edge(c,j*.7,-22.75,j*.7,22.75)
   line(c,'#ffe1a18c',thin*.82)
   c.beginPath()
   for(let j=-54;j<55;j+=k>5.04?1:2){
     if(j===0||abs(u-j*.7)>w)continue
     const n=j%5===0?.655:.393,x=j*.7
     if(abs(v+4.55)<d+1)edge(c,x,-4.55-n,x,-4.55+n)
     if(abs(v-4.55)<d+1)edge(c,x,4.55-n,x,4.55+n)
     if(abs(v+22.63)<d+2)edge(c,x,-22.63,x,-22.63+n*1.788)
     if(abs(v-22.63)<d+2)edge(c,x,22.63,x,22.63-n*1.788)
   }
   line(c,'#ffdda2e3',max(.145,.65/k))
 }
 // Stencilled maple over the league's centre ring.
 if(abs(u)<w+10&&abs(v)<d+10){
   dot(c,0,0,9.173,'#58804c',white,h)
   leaf(c,.29,.628,6.61,'#224535aa')
   leaf(c,0,.23,6.557,straw)
 }
 c.beginPath()
 edge(c,0,-30.5,0,-9.081);edge(c,0,9.081,0,30.5)
 c.rect(-52.5,-30.5,105,61)
 for(let i=-1;i<2;i+=2){
   c.rect(36*i,-20.16,16.5*i,40.32);c.rect(47*i,-9.16,5.5*i,18.32)
 }
 line(c,white,h)
 arc(c,41.5,0,9.15,PI*.706,PI*1.294,white,h)
 arc(c,-41.5,0,9.15,-PI*.294,PI*.294,white,h)
 for(let i=-1;i<2;i+=2){
   if(abs(u-48*i)>w+11)continue
   dot(c,i*41.5,0,max(.354,.792/k),white)
   if(abs(v-15.2)<d+3)leaf(c,i*43.9,15.2,2.364,straw)
   if(abs(v+15.2)<d+3)leaf(c,i*43.9,-15.2,2.364,straw)
   if(abs(v)<d+5)soccerGoal(c,52.5*i,k)
   if(k>1.83)for(let j=-1;j<2;j+=2)if(abs(v-31*j)<d+9){
     pennant(c,52.5*i,30.5*j,3.768)
     lamp(c,44.76*i,31.383*j,k,late)
   }
 }
 // Only the west goalposts stay up at practice.
 if(k>1.87&&abs(u+38)<w+7&&abs(v+5)<d+10)upright(c,k)
 if(abs(v-32)<d+4){
   if(abs(u-36)<w+5)seats(c,36.373,32.687,7.103,0,red,k)
   if(abs(u-28)<w+5)seats(c,28.2,32.66,7.103,0,jade,k)
   if(abs(u+19)<w+5)seats(c,-19.59,31.194,6.46,0,jade,k)
 }
 if(abs(v+14)<d+6&&abs(u+55)<w+4)seats(c,-55.136,-13.612,7.103,1.738,red,k)
}

function outfield(c,r){
 c.beginPath();c.moveTo(3.09,3.09);c.lineTo(-3.115,3.115)
 c.arc(0,0,r,PI*.975,PI*1.525);c.lineTo(3.115,-3.115);c.closePath()
}
// A ball and crossed bats in place of the outfield lettering,
// keeping the grass clear of type even on a tiny print.
function baseball(c,k){
 c.save();c.translate(-34.54,-34.54)
 const h=max(.229,.835/k)
 for(let j=-1;j<=1;j+=2){
   c.save();c.rotate(j*.795)
   c.beginPath();c.moveTo(-.686,-5.767)
   c.quadraticCurveTo(0,-6.446,.697,-5.767)
   c.lineTo(.564,-1.937);c.lineTo(.231,5.676)
   c.lineTo(-.231,5.676);c.lineTo(-.545,-1.937);c.closePath()
   c.fillStyle=straw;c.fill();line(c,fir,h*.893)
   stroke(c,-.413,5.832,.407,5.832,fir,h*1.875)
   c.restore()
 }
 dot(c,.321,.448,2.785,shadow)
 dot(c,0,0,2.778,paper,fir,h)
 for(let j=-1;j<=1;j+=2){
   c.save();c.scale(j,1)
   c.beginPath();c.moveTo(1.758,-1.911)
   c.bezierCurveTo(.77,-1.231,.77,1.231,1.758,1.911);line(c,red,h*1.087)
   if(k>3.311){
     c.beginPath()
     for(let i=-3;i<4;i++){
       const u=1.013+i*i*.062
       edge(c,u-.259,i*.489+.058,u+.215,i*.489-.107)
     }
     line(c,red,h*.632)
   }
   c.restore()
 }
 c.restore()
}
function clay(c,k,u,v,w,d,late){
 const hi=max(.277,.948/k),fine=max(.155,.735/k),r=57.94,L=18.29
 // Home to first and third runs true north and west. A curved warning
 // track and a ribbon of little sponsor boards mark the far edge.
 c.save();outfield(c,r)
 c.fillStyle=turf;c.fill();line(c,fir,hi*1.301);c.clip()
 c.translate(-28,-27);cut(c,107,6.467,k);c.translate(28,27)
 arc(c,0,0,r-1.45,PI*.97,PI*1.53,'#884331',2.41)
 arc(c,0,0,r-1.578,PI*.97,PI*1.53,malt,1.772)
 c.beginPath();c.arc(0,0,31.09,PI*.867,PI*1.633);c.closePath()
 c.fillStyle='#bd744a';c.fill();line(c,'#724e31',fine)
 arc(c,0,0,29.835,PI*.943,PI*1.55,'#da975d',2.05)
 if(k>2.37&&abs(u+12)<w+16&&abs(v+12)<d+16){
   c.beginPath()
   for(let i=0;i<88;i++){
      const x=-26+(i*7.367%28),z=-26+(i*1.811%28)
      if(x*x+z*z<840&&abs(u-x)<w+1&&abs(v-z)<d+1)edge(c,x,z,x+.45+(i%4)*.17,z+.299)
   }
   line(c,'#7d472c77',.143)
 }
 box(c,-16.714,-16.714,15.144,15.144,'#69904c','#e8a157',fine*1.73)
 for(let i=0;i<4;i++){
   const x=i&1?-L:0,z=i&2?-L:0
   dot(c,x,z,2.264,'#cc8853')
   box(c,x-.496,z-.496,1.164,1.164,paper,pine,fine)
 }
 stroke(c,0,0,0,-57.431,white,hi)
 stroke(c,0,0,-57.431,0,white,hi)
 if(k>2.95){
   c.beginPath();edge(c,-.51,-17.73,-.51,-3.113);edge(c,-17.77,-.51,-3.13,-.51)
   line(c,'#fff0c199',.135)
   c.save();c.rotate(-PI*.25)
   c.beginPath();c.rect(-1.374,-.862,.953,1.821);c.rect(.423,-.862,.953,1.821)
   line(c,white,fine)
   c.restore()
 }
 dot(c,-9.697,-9.697,2.421,'#d6925a','#845733',fine)
 stroke(c,-9.113,-10.281,-10.281,-9.113,paper,hi*1.43)
 if(k>1.81&&abs(u+34)<w+9&&abs(v+34)<d+9)baseball(c,k)
 c.restore()
 for(let i=-6;i<=6;i++){
   if(abs(i)===3)continue
   const a=PI*1.25+i*.113
   if(abs(u-57.5*cos(a))>w+5||abs(v-57.5*sin(a))>d+5)continue
   arc(c,0,0,57.338,a-.046,a+.046,pine,2.46)
   arc(c,0,0,57.74,a-.043,a+.043,i%2?red:jade,1.49)
   arc(c,0,0,58.252,a-.046,a+.046,paper,.452)
   if(k>3.46)arc(c,0,0,57.39,a-.017,a+.017,i%2?straw:paper,.512)
 }
 if(k>2){
   for(let j=0;j<2;j++){
     const x=j?0:-56.371,z=j?-56.371:0
     stroke(c,x,z,x+3.619,z+1.962,shadow,.514)
     stroke(c,x,z,x,z-6.62,fir,.587)
     stroke(c,x-.08,z-.03,x-.08,z-6.65,straw,.369)
     for(let i=1;i<=3;i++)stroke(c,x-.151,z-7.067+i*.504,x+.144,z-7.067+i*.504,paper,.198)
   }
 }
 if(abs(u-6)<w+6&&abs(v+32)<d+7)lamp(c,5.584,-29.517,k,late)
 if(abs(u+29)<w+6&&abs(v-3)<d+7)lamp(c,-29.517,5.584,k,late)
 if(abs(u+12)<w+5&&abs(v-5)<d+5)seats(c,-12.459,5.116,5.815,1.893,red,k)
}
function hoop(c,k){
 const h=max(.176,.826/k),j=max(.103,.562/k)
 box(c,-14,-7.5,28,15,'#3c7665',white,h)
 c.beginPath();edge(c,0,-7.5,0,7.5)
 if(k>4.5)for(let i=-6;i<7;i++)edge(c,-13.9,i,13.9,i)
 line(c,'#e4db9280',.077)
 stroke(c,0,-7.5,0,7.5,white,h)
 for(let i=-1;i<=1;i+=2){
   c.save();c.scale(i,1)
   box(c,8.2,-2.45,5.8,4.9,malt,white,h)
   arc(c,8.2,0,1.8,PI/2,PI*1.5,white,h)
   c.beginPath();c.moveTo(13.907,6.599);c.lineTo(11.011,6.599)
   c.arc(12.425,0,6.75,PI*.567,PI*1.433);c.lineTo(13.907,-6.599)
   line(c,white,h)
   if(k>4.07){
     for(let t=-3;t<=3;t++){
       arc(c,8.2,0,1.8,(t-.295)*PI/7,(t+.295)*PI/7,paper,j)
     }
     c.beginPath()
     for(let t=0;t<4;t++){
       edge(c,9.1+t*.84,-2.445,9.1+t*.84,-2.857)
       edge(c,9.1+t*.84,2.445,9.1+t*.84,2.857)
     }
     line(c,white,j)
     arc(c,12.425,0,1.265,PI/2,PI*1.5,paper,j)
   }
   // Backboard, iron rim and a short cast shadow.
   stroke(c,15.37,0,13.54,-.421,pine,.51)
   stroke(c,13.589,-1.191,13.589,1.191,pine,.871)
   stroke(c,13.381,-1.136,13.381,1.136,white,.464)
   dot(c,12.582,.078,.513,red,straw,j*1.79)
   c.restore()
 }
 dot(c,0,0,2.324,pine,white,h)
 if(k>2.23)leaf(c,0,.04,1.704,straw)
 seats(c,4.22,-8.843,4.523,0,jade,k)
}
function north(c,k){
 const h=max(.158,.821/k),j=max(.118,.537/k)
 box(c,-11.885,-5.485,23.77,10.97,'#295d69',white,h)
 box(c,-6.4,-4.115,12.8,8.23,'#467f81')
 c.beginPath()
 c.rect(-11.885,-4.115,23.77,8.23)
 edge(c,-6.4,-4.115,-6.4,4.115);edge(c,6.4,-4.115,6.4,4.115)
 edge(c,-6.4,0,6.4,0);line(c,white,h)
 for(let i=-1;i<=1;i+=2){
   stroke(c,11.885*i,0,11.554*i,0,white,h)
   if(k>2.15){
     leaf(c,14.183*i,.084,1.21,straw)
     stroke(c,14.183*i,-6,14.183*i,-2.016,straw,.179)
     stroke(c,14.183*i,2.016,14.183*i,6,straw,.179)
   }
 }
 // An umpire at north. The centre of the net droops just a hair.
 stroke(c,.37,-6.181,.37,6.465,shadow,.893)
 c.beginPath();c.moveTo(-.184,-6.63);c.quadraticCurveTo(.383,0,-.184,6.63)
 line(c,pine,.704);line(c,white,h)
 if(k>4.18){
   c.beginPath()
   for(let i=-11;i<=11;i++)edge(c,-.29,i*.544,.219,i*.544)
   line(c,'#f7e1b6bd',j)
 }
 dot(c,-.113,-6.493,.324,straw,fir,j)
 dot(c,-.113,6.493,.324,straw,fir,j)
 box(c,-.761,-8.717,1.428,1.369,paper,fir,j)
 box(c,-.481,-8.517,.824,.748,red)
 seats(c,7.06,8.914,3.876,0,red,k)
}
function teamCourt(c,k,basket,late){
 const h=max(.182,.736/k)
 box(c,-17.281,-10.34,34.62,20.781,'#daa368',pine,h)
 box(c,-16.189,-9.27,32.378,18.54,basket?'#265848':'#446d4c',paper,h)
 if(basket)hoop(c,k)
 else north(c,k)
 lamp(c,-12.98,-9.97,k,late);lamp(c,12.98,-9.97,k,late)
 lamp(c,-12.98,10.249,k,late)
}
export function courts(c,w,k,x,z,width,height,late=0){
 const patches=w.patches
 for(let i=0;i<patches.length;i++){
   const b=patches[i]
   if(abs(b.x-x)>width+b.w/2+5||abs(b.z-z)>height+b.d/2+9)continue
   if(b.id!=='football'&&b.id!=='diamond'&&b.id!=='court'&&b.id!=='basketball')continue
   c.save();c.translate(b.x,b.z)
   if(b.id==='football')west(c,k,x-b.x,z-b.z,width+1.25,height+1.25,late)
   else if(b.id==='diamond'){
     c.translate(27,28)
     clay(c,k,x-b.x-27,z-b.z-28,width+1.25,height+1.25,late)
   }
   else teamCourt(c,k,b.id==='basketball',late)
   c.restore()
 }
}
// Three blocks of colour on the small-scale survey. Also printed onto
// the folded wings. This pass only needs the surveyor's original plots.
export function pigment(c,w){
 const patches=w.patches
 if(!patches)return
 c.save()
 for(let i=0;i<patches.length;i++){
   const b=patches[i]
   if(b.id==='football'){
     c.save();c.translate(b.x,b.z)
     box(c,-53,-32,106,64,turf,pine,.86)
     for(let j=-3;j<4;j++)box(c,j*14.03-3.52,-31,7.04,62,'#a7c77156')
     box(c,-52,-22.75,13,45.5,fir);box(c,39,-22.75,13,45.5,red)
     c.beginPath();c.rect(-52,-30,104,60);edge(c,0,-30,0,30)
     c.rect(-52,-20,16,40);c.rect(36,-20,16,40);line(c,paper,1)
     dot(c,0,0,9.14,turf,paper,1.1);leaf(c,0,0,6.42,straw)
     c.restore()
   }else if(b.id==='diamond'){
     c.save();c.translate(b.x+27,b.z+28)
     outfield(c,57.4);c.fillStyle=turf;c.fill();line(c,fir,1.6);c.clip()
     c.beginPath();c.arc(0,0,31,.8*PI,1.7*PI);c.closePath()
     c.fillStyle=malt;c.fill()
     box(c,-17,-17,15.5,15.5,turf,paper,.9)
     c.beginPath();c.moveTo(-56,0);c.lineTo(0,0);c.lineTo(0,-56);line(c,paper,1.1)
     c.restore()
   }else if(b.id==='court'||b.id==='basketball'){
     box(c,b.x-16,b.z-9,32,18,b.id==='court'?'#295d69':jade,fir,.83)
     c.beginPath();c.rect(b.x-13,b.z-6.7,26,13.4);edge(c,b.x,b.z-6.7,b.x,b.z+6.7)
     line(c,paper,.78)
   }
 }
 c.restore()
}
