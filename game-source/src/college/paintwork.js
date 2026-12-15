// Occlusion in mortar beds, dark aggregate, the curls of earlywood around
// an eye. The same three grain scales wrap at exactly one masonry course
// and bleed across the mip gutters of the texture print used by every shell.
const {min,max,abs,floor,round,sin,cos,PI}=Math
let n=16803
function R(){
 n=Math.imul(1664525,n)+1013904223|0
 return (n>>>0)/4294967296
}
function grain(){
 n=11493
 const out=new Float32Array(480*480)
 for(const [N,weight] of [[6,26],[24,17],[96,23],[240,15]]){
  const t=new Float32Array((N+1)*(N+1))
  for(let j=0;j<N;j++){
   const i=j*(N+1)
   for(let k=0;k<N;k++)t[i+k]=R()-.5
   t[i+N]=t[i]
  }
  for(let k=0;k<=N;k++)t[N*(N+1)+k]=t[k]
  const step=480/N
  let p=0
  for(let j=0;j<480;j++){
   const row=floor(j/step)*(N+1),t0=j%step/step
   for(let k=0;k<N;k++){
    const i=row+k,A=t[i]*(1-t0)+t[i+N+1]*t0,B=t[i+1]*(1-t0)+t[i+N+2]*t0
    for(let x=0;x<step;x++)out[p++]+=(A+(B-A)*x/step)*weight
   }
  }
 }
 return out
}
export function aggregate(pixels){
 const field=grain(),tail=new Int16Array(2048)
 for(let i=0;i<2048;i++)tail[i]=(i%512+464)%480
 const start=[1.2,1.1,.88,.53,.82,.71,.731,.54]
 for(let y=0;y<pixels.length/8192;y++){
  const row=480*tail[y],base=(y>>9)*4
  for(let x=0,j=y*8192;x<2048;x++,j+=4){
   n=(Math.imul(1664525,n)+1013904223)|0
   const tile=base+(x>>9)
   const noise=((n>>>27)-15)+((n>>10)&7)-3
   const a=round(tile<8?start[tile]*(noise+field[row+tail[x]]):noise*.79)
   pixels[j]+=a;pixels[j+1]+=a;pixels[j+2]+=a
  }
 }
}
function rect(c,x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
function stroke(c,x,y,u,v,w,colour){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=colour;c.lineWidth=w;c.stroke()
}
function spot(c,x,y,r,t){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=t;c.fill()
}
function glaze(c,h,first,last){
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,first);g.addColorStop(1,last)
 return g
}
export function timberEye(c,x,y,a){
 c.save();c.translate(x,y);c.scale(1,.42)
 for(let j=0;j<5;j++){
  const w=a*(.4+j*.69)
  c.beginPath();c.ellipse(0,0,w,.42*w,.002,0,2*PI)
  c.lineWidth=j?1.13:3.8;c.strokeStyle=j?'#6e3d2728':'#55351c44';c.stroke()
 }
 c.restore()
}
export function grainMarks(c,stone,slate){
 const n=stone?117:42
 for(let j=0;j<n;j++){
  const x=6+466*R(),y=23+437*R()
  const width=1+.55*R()
  const ink=slate?'#e3ebfb29':'#6a57443b'
  const b=1.3+4.4*R(),H=slate?8:6+9*R()
  if(!slate&&R()>.68){
   stroke(c,x,y,x+b,y-H*.45,width,ink)
   stroke(c,x+b,y-H*.45,x+b-.91,y-H*.69,width,ink)
   stroke(c,x+b-.91,y-H*.69,x+b*.49,y-H,width,ink)
  }else{
   spot(c,x,y,b*.484,ink);spot(c,x,y+b*.528,b*.395,'#f7eac037')
  }
 }
}
function behind(c,j){
 // Real volume below. Above the lintel these four small scenes sit
 // behind the separate timber sash, and move a little through the glass.
 rect(c,0,0,240,240,glaze(c,240,'#182536','#6a6b6b'))
 rect(c,14,12,212,205,glaze(c,240,'#3b4250','#948b7a'))
 rect(c,15,16,211,15,'#181f2c67')
 for(const [x,t] of [[0,'#151b2a52'],[205,'#ede0c12d']])rect(c,x,0,38,237,t)
 if(j===1){
  // Venetian blinds in the study offices.
  rect(c,8,0,224,190,glaze(c,198,'#838e95','#657177'))
  for(let y=18;y<182;y+=13){
   stroke(c,9,y,231,y+2,3,'#29333e')
   stroke(c,10,y+2.8,230,y+4.8,1.5,'#d9d5c9')
  }
  for(const x of [37,199])rect(c,x,7,3,180,'#777574')
  rect(c,8,186,224,6,'#2c302e')
  rect(c,191,141,1.5,72,'#b2a696')
  spot(c,192,211,3,'#393d42')
 }else if(j===2){
  // A warm reading lamp and a plant behind opened curtains.
  const grad=c.createRadialGradient(139,128,8,139,128,104)
  grad.addColorStop(0,'#f6d59ec2');grad.addColorStop(1,'#f6c28700')
  rect(c,10,9,219,228,grad)
  rect(c,19,196,217,14,'#2c2421')
  rect(c,51,173,26,24,'#633f30')
  for(let i=0;i<10;i++){
   const x=64+27*sin(i*2.4),y=118+41*(i/10)
   stroke(c,64,175,x,y,2,'#252818')
   c.beginPath();c.ellipse(x,y,6,19,sin(i*2.4),0,2*PI);c.fillStyle='#273223';c.fill()
  }
  rect(c,154,123,6,75,'#352c22')
  rect(c,137,190,42,5,'#352c22')
  c.beginPath();c.moveTo(138,96);c.lineTo(176,96);c.lineTo(191,135);c.lineTo(124,135);c.fillStyle='#edd894';c.fill()
  rect(c,123,135,69,3,'#966e40')
  for(let k=0;k<4;k++)rect(c,90+k*8,195-30-k*2,6,30+2*k,k%2?'#434642':'#594036')
 }else if(j===3){
  // The glow of the lecture hall and shelves above the quad.
  rect(c,32,45,178,101,'#514732')
  rect(c,36,49,171,92,'#354640')
  for(let i=0;i<6;i++)rect(c,52,62+i*12,12+66*R(),2,'#bcb88d72')
  for(let i=0;i<14;i++){
   const x=55+i*11,h=18+28*R()
   rect(c,x,195-h,8,h,i%2?'#3a2928':'#4a3428')
   rect(c,x,187,8,2,'#a98561')
  }
  rect(c,31,195,186,8,'#312d2c')
  for(let j=0;j<3;j++)rect(c,51+j*53,24,31,6,'#e7d797')
 }
 if(j===0||j===2){
  for(const s of [-1,1]){
   const w=j===0?(s===1?102:97):33
   for(let k=0;k<11;k++){
    const d=k*w/11,x=s===1?231-w+d:8+d
    const h=204+R()*13
    rect(c,x,9,w/11+1,h,glaze(c,h,k%2?'#626670':'#49505a',k%2?'#a69e8e':'#787872'))
   }
  }
 }
 for(const x of [0,224])rect(c,x,0,16,240,'#151c2f9e')
 rect(c,0,0,240,18,'#1b222aac')
 rect(c,0,220,240,20,'#222737')
 rect(c,0,11,240,2,'#bac1c22e')
 rect(c,0,217,240,2,'#cfd5c9aa')
 const gloss=glaze(c,175,'#6285ab88','#6285ab00')
 rect(c,0,0,240,184,gloss)
}
export function dormer(c){
 n=4929406
 for(let j=0;j<4;j++){
  c.save();c.translate(j%2*240,floor(j/2)*240)
  behind(c,j);c.restore()
 }
}
