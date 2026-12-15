// The wax pencil, the reverse-painted face of the instrument, and sheets
// hanging out to dry. Coordinates are thousandths of a plate radius.
import {rng} from '../shore.js'
import {centred,colours,trials} from './figures.js'
import {disc,line,rect,wash} from '../north/paper.js'
const {PI,sin,cos,hypot,min,max}=Math
const tau=2*PI
const navy='#061936',bone='#fff0ca',brass='#d99545',moon='#ffce70',ice='#98e2e8'
export const radius=818
export const spools=[
 ['Little','Great','Lost','Sleepy','Keeper’s','Late','Crooked','First','Singing','Dark','Brave','Curious','North','Honey','Green','Copper','Lucky','Wild','Silver','Borrowed','Flying','Quiet','Midnight','Paper','Lone','New','Secret','Dancing','Island','Last','Autumn','Wandering'],
 ['Goose','Loon','Fox','Whale','Moth','Pine','Bicycle','Dipper','Swan','Lion','Scholar','Mug','Moon','Dancer','Starling','Bell','Pike','Kite','Anchor','Watch','Oar','Tree','Otter','Heart','Crown','Toque','Boot','Rook','Canoe','Key','Leaf','Wren']
]
const letter=(c,word,x,y,size,colour,maxWidth=1480,face='Graduate,serif')=>{
 c.font=size+'px '+face;c.fillStyle=colour;c.textAlign='center';c.textBaseline='middle'
 c.fillText(word,x,y,maxWidth)
}
function rim(c,x,y,r,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
}
function spark(c,x,y,r,col){
 c.beginPath()
 for(let j=0;j<8;j++){
   const u=j*PI/4,s=j%2?.223:1
   c.lineTo(x+r*cos(u)*s,y+r*sin(u)*s)
 }
 c.closePath();c.fillStyle=col;c.fill()
}
function washDot(c,x,y,size,c1,c2){
 const g=c.createRadialGradient(x,y,0,x,y,size)
 g.addColorStop(0,c1);g.addColorStop(1,c2)
 disc(c,x,y,size,g)
}
function moth(c,x,y,size,tone){
 c.save();c.translate(x,y);c.scale(size/350,size/350)
 for(const side of [-1,1]){
   c.save();c.scale(side,1);c.strokeStyle=tone;c.lineWidth=8
   c.beginPath();c.moveTo(14,-51);c.bezierCurveTo(153,-149,181,-127,327,-168)
   c.bezierCurveTo(277,33,163,5,55,17)
   c.bezierCurveTo(165,-1,188,60,207,200)
   c.bezierCurveTo(191,129,55,163,9,26)
   c.stroke()
   c.beginPath();c.moveTo(17,-26);c.lineTo(258,-113);c.lineTo(112,-23);c.lineTo(24,-9);c.stroke()
   c.beginPath();c.moveTo(54,27);c.lineTo(144,91);c.lineTo(159,112);c.stroke()
   c.beginPath();c.moveTo(10,-53);c.quadraticCurveTo(11,-110,64,-142);c.stroke()
   rim(c,134,-57,28,9,tone);disc(c,134,-57,12,tone)
   c.restore()
 }
 disc(c,0,-43,23,tone);spark(c,0,27,79,tone);c.restore()
}
function script(c,word,r,theta,size,colour,sweep=3.14){
 for(let i=0;i<word.length;i++){
   c.save();c.rotate(theta+sweep*((i+.5)/word.length-.5))
   letter(c,word[i],0,-r,size,colour);c.restore()
 }
}
function ground(c,big,edition){
 const q=rng('B/78 Moon receiver')
 const r=1000
 disc(c,0,0,r,wash(c,-r,r*2,'#262451','#142f58','#196377'))
 for(let k=0;k<11;k++)washDot(c,1031*(q()-.5),1692*(q()-.5),289+q()*872,k%3?'#008ca536':'#9558ba59','#01385707')
 const glow=big?'#f87a6744':'#55e0e544'
 for(let k=0;k<3;k++){
   c.save();c.rotate(-.56+.19*k);c.translate(0,374*Math.sin(k*3.57))
   c.beginPath();c.moveTo(-1084,-197)
   for(let j=0;j<54;j++)c.lineTo(-1100+j*44,-140+q()*67+232*sin(j*.104+k)+63*cos(.47*j))
   c.lineTo(1100,-1085);c.lineTo(-1094,-1085);c.closePath()
   c.fillStyle=wash(c,-664,923,'#28387100',glow,glow);c.fill();c.restore()
 }
 for(let j=0;j<4197;j++){
   const x=(q()-.5)*2000,y=(q()-.5)*2000
   if(j<722)disc(c,x,y,1+q()**2*4.9,j%3?'#ffeeccac':'#9adfffaf')
   else c.fillStyle=j%2?'#00001719':'#ffffd820',c.fillRect(x,y,q()*8,q()*3.4)
 }
 for(let i=1;i<=6;i++)rim(c,0,0,141*i,2.5,i===6?'#f5ca887c':'#83cbd84a')
 for(let i=0;i<12;i++){
   const a=i*PI/6;line(c,0,0,846*sin(a),846*cos(a),2.4,'#77e4e334')
 }
 if(!edition){
   for(let i=0;i<132;i++){
     c.save();c.rotate(i*tau/132)
     line(c,0,-839,0,-810-(i%11?-13:-46),i%11?2.6:4.4,'#aadadcaa')
     c.restore()
   }
   c.globalAlpha=.076;moth(c,0,-33,638,ice);c.globalAlpha=1
 }
 // Cast bronze bezel. Mark the directions with painted enamel lozenges.
 rim(c,0,0,904,103,navy)
 rim(c,0,0,973,69,wash(c,-997,1994,'#f9d897','#a15620','#f5bb5e'))
 rim(c,0,0,944,7,'#ffeca5')
 rim(c,0,0,980,6,'#80441a')
 rim(c,0,0,989,4,'#fff3b1')
 for(let j=0;j<144;j++){
   c.save();c.rotate(tau*j/144)
   line(c,0,-979,0,j%6?-963:-950,3.3,'#713b1f')
   if(j%6===0)line(c,8,-978,8,-951,4,'#ffe5ae')
   if(j%36===0){
     spark(c,0,-899,46,moon);disc(c,0,-899,7,navy)
   }else if(j%18===0)disc(c,0,-901,13,moon)
   else if(j%6===0)disc(c,0,-901,7,ice)
   c.restore()
 }
}
export function layer(big){
 const image=document.createElement('canvas')
 image.width=image.height=768
 const c=image.getContext('2d')
 c.translate(384,384);c.scale(.384,.384)
 ground(c,big,false)
 return image
}
function light(c,x,y,r,col){
 washDot(c,x,y,2.58*r,col+'a9',col+'00')
 spark(c,x,y,1.24*r,col);spark(c,x,y,r*.81,'#fffdee');disc(c,x,y,r*.29,'#ffffff')
}
function connect(c,dots,col,power=1,front=Infinity){
 c.save();c.lineCap=c.lineJoin='round'
 for(let index=1;index<dots.length;index++){
   const [x,y]=dots[index-1],[X,Y]=dots[index]
   const k=min(1,max(0,front+1-index))
   if(!k)continue
   for(const [w,tone] of [[22,col+'42'],[9,col],[4,'#ffffec']]){
     line(c,x,y,x+(X-x)*k,y+(Y-y)*k,power*w,tone)
   }
 }
 let j=0
 for(const [x,y] of dots){
   if(front+.96<j++)break
   light(c,x,y,((j-1)%3?43:59)*power,col)
 }
 c.restore()
}
function sketch(c,ink,x,y,d,col,bright=1,frame=Infinity){
 const shape=centred(ink).map(([u,v])=>[x+u*d,y+v*d])
 connect(c,shape,col,bright,frame)
}
function nib(c,tip,undo,col,t){
 const x=tip[0]*radius/1000,y=tip[1]*radius/1000
 c.save();c.translate(x,y)
 if(undo){
   rim(c,0,0,62,11,navy);rim(c,0,0,62,6,moon)
   c.restore();return
 }
 c.rotate(.144*sin(t*2))
 for(const w of [19,9])for(let j=0;j<4;j++){
   const r=41+8*sin(3*t)
   line(c,0,-r,0,-r-33,w,w>10?navy:bone)
   c.rotate(PI/2)
 }
 c.restore();light(c,x,y,33,col)
}
function draw(c,a,t){
 const {ink,tip,erase,slot}=a,col=colours[slot]
 const k=radius/1000
 const dots=ink.map(([x,y])=>[x*k,y*k])
 if(ink.length&&!erase&&!a.full){
   const [x,y]=dots[dots.length-1]
   c.save();c.setLineDash([21,18]);line(c,x,y,tip[0]*k,tip[1]*k,5,'#ffffffae');c.restore()
 }
 connect(c,dots,col)
 nib(c,tip,erase,col,t)
 if(!ink.length){
   script(c,a.touch?'DRAW THE STARS':'PLACE A STAR',660,PI*1.936,66,bone,1.87)
   moth(c,0,479,211,moon)
 }
}
function wheel(c,x,i,array,focus){
 const y=259,w=659
 rect(c,x-w/2,y-289,w,578,31,wash(c,-77,597,'#a16436','#fff4bb','#844221'))
 rect(c,x-w/2+10,y-278,w-20,556,27,focus?'#4b2e27':navy)
 const colour=focus?'#ffc15c':'#fff0cf'
 for(const s of [-1,1]){
   const Y=y+s*155
   letter(c,array[(i+s+array.length)%array.length],x,Y,68,focus?'#e0bc90':'#7797a7',w-117)
   for(const dir of [-1,1])line(c,x,Y+s*81,x+dir*43,Y+s*49,14,colour)
 }
 rect(c,x-w/2-3,y-78,w+6,154,12,wash(c,y-78,157,'#c38c46',colour,colour,'#cd8f46'))
 letter(c,array[i],x,y+4,86,navy,w-39)
}
function naming(c,a){
 const col=colours[a.slot]
 sketch(c,a.ink,0,-415,284,col,.791)
 wheel(c,-351,a.word[0],spools[0],a.column===0)
 wheel(c,351,a.word[1],spools[1],a.column===1)
 if(a.custom){
   rect(c,-731,171,1462,181,12,bone)
   letter(c,a.custom,0,259,102,navy,1364)
 }
 // A type key opens the punches. Neither typing nor the name itself
 // is mandatory. The little brass wheels always suggest one.
 rect(c,-242,595,484,172,42,a.column===2?moon:navy)
 letter(c,'A B C',0,690,84,a.column===2?navy:bone,421)
}
export const letters=['ABCDEFG','HIJKLMN','OPQRSTU','VWXYZ-’']
export const centres=[[-314,7],[-121,7],[72,7],[265,7],[478,3]]
export function typePoint(j,i){return [(i-(centres[j][1]-1)*.5)*(j===4?336:193),centres[j][0]]}
function custom(c,a){
 rect(c,-558,-652,1116,166,29,bone)
 letter(c,a.custom?a.custom+'|':'•',0,-561,91,navy,1074)
 for(let j=0;j<centres.length;j++)for(let i=0;i<centres[j][1];i++){
   const [x,y]=typePoint(j,i),focus=a.row===j&&a.keycap===i
   const w=j===4?159:88
   rect(c,x-w,y-87,w*2,174,47,focus?moon:'#132847')
   if(j===4)letter(c,['DEL','___','OK'][i],x,y,68,focus?navy:bone,w*2-22)
   else letter(c,letters[j][i],x,y,91,focus?navy:bone)
 }
 moth(c,0,692,194,brass)
}
export const positions=[[-324,-334],[324,-334],[-324,328],[324,328]]
function leaves(c,a){
 positions.forEach(([x,y],j)=>{
   const col=colours[j],q=a.album.plates[j],d=a.album.drafts[j],selected=a.slot===j
   disc(c,x,y,313,selected?moon:navy);disc(c,x,y,294,selected?'#244a64':'#0a2541')
   rim(c,x,y,284,5,selected?bone:'#506f89')
   if(d||q){
     sketch(c,(d||q).ink,x,y-39,153,col,.514)
     letter(c,d?'…':q.title,x,y+141,55,d?moon:bone,402)
   }else{
     for(let s=0;s<2;s++){
       const dx=s?0:77,dy=s?77:0
       line(c,x-dx,y-dy,x+dx,y+dy,22,selected?bone:ice)
     }
   }
 })
}
export function receiver(c,base,a,t,visitor){
 c.drawImage(base,-1000,-1000,2000,2000)
 if(a?.mode==='draw')draw(c,a,t)
 else if(a?.mode==='name')naming(c,a)
 else if(a?.mode==='type')custom(c,a)
 else if(a?.mode==='album')leaves(c,a)
 else if(a?.mode==='watch'){
   // The first star slips off the press and through its own reflection.
   const dots=a.reflection,k=a.opening
   c.save()
   c.globalAlpha=k
   disc(c,0,0,973,navy)
   c.restore()
   const x=-dots[0][0]*k,y=-dots[0][1]*k
   const scatter=dots.map(([u,v])=>[(u+x)*442,(v+y)*442])
   c.save();c.globalAlpha=1-k
   connect(c,scatter,colours[a.slot],1.13)
   c.restore()
   light(c,scatter[0][0],scatter[0][1],77+143*sin(k*PI),colours[a.slot])
 }
 else{
   const [q,j,mark]=visitor
   if(mark===-2)return
   script(c,'BELLWETHER',684,0,64,ice,1.56)
   sketch(c,q.ink,0,-31,488,colours[j],1.04,mark)
   letter(c,q.title,0,519,94,bone,982,'Yellowtail,serif')
   moth(c,0,690,168,moon)
 }
}
export function exposure(c,plate,j,big){
 const q=plate||trials[(j+(big?2:0))%4]
 const col=colours[j]
 c.save();c.translate(256,320)
 c.fillStyle=big?'#dfbd80':'#ffebc7';c.fillRect(-256,-320,512,640)
 c.fillStyle=big?'#461831':'#14365b'
 c.fillRect(-233,-297,466,499)
 const dice=rng('Emulsion'+j)
 for(let k=0;k<776;k++)disc(c,dice()*457-228,dice()*487-293,.6+dice()*2.8,k%7?'#ffffff0d':'#fffdf770')
 for(let j=0;j<3;j++)rim(c,0,-48,194-j*47,1.66,col+'46')
 for(let i=0;i<12;i++)line(c,0,-48,191*sin(i*PI/6),-48+191*cos(i*PI/6),1,col+'3c')
 sketch(c,q.ink,0,-49,168,col,.48)
 letter(c,q.title,0,253,61,big?'#6c2e22':'#163755',437,'Yellowtail,serif')
 c.restore()
}
