// A week of borrowed presses. A few inks per sheet, an imperfect second
// strike, type over and under the image. Clues to what happens indoors.
const {PI,cos,sin,pow,abs}=Math
const horizon='#f6dfae',pulp='#fff2d0',lake='#577f99',night='#142938',
 spruce='#133e3b',lakeblue='#22657a',red='#a52c29',orange='#e3542e',
 golden='#f5b333',blue='#62a8ad',claret='#721e30',coal='#191c28',pine='#398069'
const serif='Georgia,serif',block='Alfa,serif',pennant='Graduate,serif',
 brush='Yellowtail,cursive',smallcap='Graduate,serif'
export const bills=['bell','archive','puppet','pin','radio','sky','fern','rink']
export function ink(p,rng){
 const R=rng('Proof copies, Bellwether')
 const box=(x,y,w,h,col)=>{p.fillStyle=col;p.fillRect(x,y,w,h)}
 function dot(x,y,r,col){
  p.beginPath();p.arc(x,y,r,0,2*PI);p.fillStyle=col;p.fill()
 }
 function line(col,w,...pts){
  p.strokeStyle=col;p.lineWidth=w;p.beginPath()
  p.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)p.lineTo(pts[j],pts[j+1])
  p.stroke()
 }
 function poly(col,...pts){
  p.fillStyle=col;p.beginPath();p.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)p.lineTo(pts[j],pts[j+1])
  p.closePath();p.fill()
 }
 function label(t,y,size,font,color,w=111,x=64,weight=1){
  p.fillStyle=color;p.font=(weight?'bold ':'')+size+'px '+font
  p.fillText(t,x,y,w)
 }
 // A four-point star above the lake is a quieter version of the
 // eleven points cut on the science club's lanterns.
 function gem(x,y,r,col,sides=4){
  const pts=[]
  for(let j=0;j<2*sides;j++){
   const s=(j%2?.28:1)*r,a=(.5-j/sides)*PI
   pts.push(x+s*cos(a),y+s*sin(a))
  }
  poly(col,...pts)
 }
 function wave(x,y,d,n,col){
  for(let i=0;i<n;i++){
   const X=x+d*i
   poly(col,X,y,X+d,y,X+d,y+4,X+d*.51,y+8,X,y+4)
  }
 }
 function starfield(count,y0,h){
  for(let i=0;i<count;i++){
   const x=R()*128,y=y0+R()*h,r=.19+R()*1.083
   if(i%8)dot(x,y,r,horizon);else gem(x,y,1.98+r,horizon)
  }
 }
 function rays(x,y,n,w,col){
  for(let i=0;i<n;i++){
   const a=i*PI*2/n,b=a+w
   poly(col,x,y,x+281*cos(a),y+281*sin(a),x+281*cos(b),y+281*sin(b))
  }
 }
 function clock(){
  box(0,0,128,192,claret)
  rays(63,82,22,.09,'#912333')
  dot(64,81,56,spruce)
  dot(64,80,54,golden)
  dot(64,80,50,night)
  for(let j=0;j<60;j++){
   const a=PI*j/30,x=cos(a),y=sin(a),r=j%5?45:41
   line(horizon,j%5?1:2.7,64+x*48,80+y*48,64+x*r,80+y*r)
  }
  dot(64,81,37,pulp)
  dot(65,79,35,golden)
  dot(64,48,5,night)
  poly(night,42,98,47,92,51,67,55,60,63,57,73,60,77,68,82,92,88,98)
  line(night,5,38,102,92,102)
  poly(pulp,51,92,55,67,60,64,56,91)
  dot(64,106,5,night)
  line(claret,3,65,49,91,32,101,37)
  box(0,0,128,24,spruce)
  label('JUBILEE HALL',16,13,pennant,pulp,105)
  box(22,134,84,18,spruce)
  label('R I N G   T H E',144,11,smallcap,pulp,76)
  label('BELL',166,35,block,horizon,105,64,0)
 }
 function library(){
  box(0,0,128,192,pulp)
  box(0,0,128,37,spruce)
  line(red,2,8,39,120,39)
  label('W R E N',17,17,pennant,golden,97)
  label('L I B R A R Y',29,8,smallcap,pulp)
  for(let j=0;j<3;j++){
   const x=j%2?24:15+5*j,w=j===2?83:93,y=104-j*14,c=[red,spruce,blue][j]
   box(x,y,w,13,c);box(x+6,y+3,w-5,7,horizon)
   box(x+8,y+4,w-8,2,pulp);box(x+11,y+7,w-11,.82,'#c1a87b')
   line(c,3,x+6,y+13,x+6,y)
  }
  // One friendly but notoriously opinionated goose.
  poly(spruce,34,76,31,71,39,61,66,57,91,63,105,57,102,67,95,74,84,76)
  poly(pine,40,68,53,62,72,62,89,68,72,73,51,73)
  line(spruce,7,53,68,48,58,52,53,60,55)
  dot(64,55,6,spruce)
  line(horizon,3,59,55,61,57,65,58)
  poly(spruce,66,55,77,60,65,59)
  label('z',51,14,serif,red,21,81)
  label('Z',47,15,serif,red,21,94)
  label('Quiet.',139,36,serif,spruce,113)
  label('Sort of.',166,29,brush,red,89,64,0)
 }
 function theatre(){
  box(0,0,128,192,night)
  dot(68,78,45,'#213550');starfield(37,8,112)
  dot(82,73,24,horizon);dot(82,71,22,pulp)
  for(let i=0;i<3;i++)wave(0,112+7*i,12,11,[lake,night,lakeblue][i])
  poly(coal,14,91,104,91,92,111,42,111)
  poly(red,17,92,104,92,92,106,41,107)
  line(golden,2,17,93,104,93)
  poly(red,54,89,66,75,82,75,89,89)
  box(65,81,13,9,golden);box(70,80,2,10,claret)
  line(horizon,1,49,99,43,61,32,49,26,53)
  line(horizon,1,26,53,26,68)
  gem(26,73,9,golden,5)
  for(let i of [0,1]){
   p.save();if(i){p.translate(128,0);p.scale(-1,1)}
   poly(claret,0,0,72,0,66,14,49,23,30,37,5,50,15,103,0,114)
   poly(red,0,1,56,0,49,13,30,23,21,33,2,43,6,14)
   line(golden,1.3,3,43,27,30,58,12)
   p.restore()
  }
  box(8,7,112,18,claret);label('THE HUNTSMAN',17,12,pennant,pulp,101)
  box(0,131,128,61,claret)
  label('The',126,18,brush,pulp,68,64,0)
  label('STAR',144,28,block,golden,105,64,0)
  label('FISHER',168,27,block,horizon,110,64,0)
 }
 function pin(){
  box(0,0,128,192,red);rays(61,116,19,.158,orange)
  dot(68,99,51,claret)
  dot(65,96,51,night)
  for(let j=0;j<3;j++){
   const x=[37,89,62][j],y=j===2?103:76
   dot(x,y,16,pulp);dot(x,y,13,blue);dot(x,y,9,night)
   gem(x,y,8,golden)
  }
  dot(82,118,9,blue);dot(80,116,8,horizon);dot(83,113,4,pulp)
  for(let i of [0,1]){
   p.save();if(i){p.translate(128,0);p.scale(-1,1)}
   line(inkBlue,4,24,64,14,84,17,109,26,127)
   p.lineCap='round';line(coal,12,26,125,52,138)
   line(golden,9,26,124,52,137);dot(26,124,3,red)
   p.restore()
  }
  p.save();p.translate(64,33);p.rotate(-.142)
  label('Pinball',2,43,brush,night,118,2,0)
  label('Pinball',0,43,brush,pulp,118,0,0);p.restore()
  label('ONE   MORE   TURN',162,12,smallcap,pulp)
  label('T H E   U N I O N',176,9,pennant,night)
 }
 function radio(){
  box(0,0,128,192,orange)
  for(let j=0;j<8;j++)dot(63,98,85-9*j,j%2?red:orange)
  box(0,128,128,64,night);box(0,131,128,2,golden)
  for(let r=0;r<5;r++)box(0,141+6*r,128,1,lakeblue)
  poly(night,1,105,54,101,76,112,87,82,101,85,101,131,33,131)
  dot(94,82,13,night);dot(90,79,3,red)
  poly(night,89,81,48,86,87,89)
  line(pulp,5,92,94,101,96)
  line(pulp,4,88,100,101,102)
  for(let i=0;i<6;i++){
   const n=2+i*5,x=33-i*.73
   line(pulp,2,x,85-n,x,85+n)
  }
  for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)dot(25+i*11+j*8,110+i*4,1.54,pulp)
  label('RADIO',20,21,smallcap,night)
  label('LOON',50,35,block,pulp,112,64,0)
  box(0,154,128,52,red)
  label('ON  AIR',169,18,pennant,pulp)
 }
 function sky(){
  box(0,0,128,192,night);starfield(65,0,177)
  dot(65,71,45,lakeblue);dot(65,71,42,'#173648')
  for(let j=0;j<7;j++){
   line('#345869',.72,23,71+34*sin(j),107,71+31*sin(j))
  }
  const points=[[27,76],[42,65],[52,57],[62,63],[64,82],[87,86],[98,64]]
  for(let j=0;j<points.length;j++){
   const [x,y]=points[j],[u,v]=points[j===6?3:j+1]
   line(horizon,1,x,y,u,v)
  }
  for(let [x,y] of points)gem(x,y,5,golden)
  poly(blue,0,92,26,110,53,117,78,108,110,107,128,91,128,151,0,151)
  poly(lakeblue,0,113,34,119,48,132,96,121,110,104,128,103,128,157,0,157)
  for(let j=0;j<18;j++){
   const x=j*7+R()*4,y=109+R()*33-23*pow(abs(x-64)/64,2)
   box(x-.65,y,1.29,52,spruce)
   for(let i=0;i<4;i++)poly(spruce,x-4-i,y+8+i*6,x,y+i*5,x+4+i,y+8+i*6)
  }
  box(0,141,128,65,spruce)
  label('N O R T H',16,12,pennant,pulp)
  label('Star Club',158,29,brush,pulp,108,64,0)
  label('THE   BIG   DIPPER',176,9,smallcap,golden)
 }
 function leaves(){
  box(0,0,128,192,pulp)
  dot(67,91,49,golden)
  box(0,137,128,65,spruce);box(0,139,128,3,pine)
  for(let i=-9;i<=9;i++){
   p.save();p.translate(56,142);p.rotate(i*.091)
   const H=77+R()*29
   line(i%2?pine:spruce,1.7,0,0,.3,-H)
   if(i%4){
    for(let j=1;j<=5;j++){
     const y=-j*13-9,w=13-1.25*j
     poly(i%2?pine:spruce,0,y,-w,y-14,-w*.75,y-6)
     poly(i%2?pine:spruce,0,y,w,y-14,w*.75,y-6)
    }
    poly(pine,0,-H,4,-H+16,-3,-H+16)
   }else{
    for(let j=0;j<6;j++)dot(6*sin(j*PI/3),-H+6*cos(j*PI/3),5,j%2?red:orange)
    dot(0,-H,5,claret)
   }
   p.restore()
  }
  label('H E R B A R I U M',19,12,smallcap,spruce)
  label('Field Notes',158,25,brush,pulp,107,64,0)
  label('B E L L W E T H E R',176,8,smallcap,golden)
 }
 function rink(){
  box(0,0,128,192,'#113f2f')
  dot(60,93,57,pulp);dot(60,93,49,'#dfbd86');dot(60,93,44,pulp)
  dot(60,93,35,blue)
  // Floor hockey. The orange ball has entered from the left.
  poly(coal,24,119,44,111,59,102,91,33,107,36,73,114,66,122,29,137)
  poly(red,31,122,61,106,64,112,32,128)
  line(horizon,2,65,107,94,39)
  for(let i=0;i<3;i++)line(pulp,3,34+6*i,116-2*i,40+6*i,131-2*i)
  for(let i=0;i<4;i++)line(golden,3,86-2*i,46+5*i,102-2*i,53+5*i)
  line(blue,3,9,76,38,76)
  line(coal,2,6,83,37,83)
  line(lakeblue,2,9,93,38,93)
  dot(46,89,16,coal);dot(45,87,15,orange)
  dot(39,82,4,golden)
  label('THE BARN',20,18,pennant,pulp)
  box(0,144,128,51,'#092b25')
  label('FLOOR',155,16,smallcap,horizon,89)
  label('HOCKEY',174,22,block,pulp,106,64,0)
 }
 const make=[clock,library,theatre,pin,radio,sky,leaves,rink],inkBlue='#5d8ba4'
 p.save()
 p.textAlign='center';p.textBaseline='middle';p.lineJoin='round'
 for(let i=0;i<make.length;i++){
  p.save();p.translate(i*128,512)
  p.beginPath();p.rect(0,0,128,192);p.clip()
  make[i]()
  for(let j=0;j<381;j++)box(R()*128,R()*192,.8+R()*1.29,.31+R()*1.36,j%3?'#f9f4de2b':'#25171c36')
  p.strokeStyle=horizon;p.lineWidth=1.31;p.strokeRect(5,5,118,182)
  p.restore()
 }
 p.restore()
}
