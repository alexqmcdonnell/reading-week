import {loon} from '../insignia.js'
import {rng} from '../shore.js'
const {PI,sin,cos,round,abs,min,max}=Math
const ink='#14383b',red='#c03e2c',oat='#fff1cb',ochre='#f7ac31',sky='#71c0b9'
export function relief(c,key,colour,fold=false){
 const R=rng('ink.'+key)
 c.save()
 c.beginPath();c.rect(-483,-149,966,298);c.clip()
 function disc(x,y,r,color,b=r){
   c.beginPath();c.ellipse(x,y,r,b,0,0,2*PI);c.fillStyle=color;c.fill()
 }
 function path(a,color,weight){
   c.beginPath()
   for(let j=0;j<a.length;j+=2)j?c.lineTo(a[j],a[j+1]):c.moveTo(a[j],a[j+1])
   if(weight){c.strokeStyle=color;c.lineWidth=weight;c.stroke()}
   else{c.closePath();c.fillStyle=color;c.fill()}
 }
 const line=(a,color,w=6)=>path(a,color,w)
 function square(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 c.lineJoin='round';c.lineCap='round'
 square(-492,-149,984,298,colour)
 const water=key==='flight'||key==='paddle'||key==='social'
 const rock=key==='wild'||key==='hike'
 const beach=key==='paddle'
 const sunX=['flight','sky','art','paddle'].includes(key)?250:-230
 for(let j=0;j<162;j++){
   c.globalAlpha=.21*R()
   line([R()*966-482,R()*296-148,R()*389-195,8],ink,1+R()*1.21)
 }
 c.globalAlpha=1
 disc(sunX,-50,119,ochre)
 for(let i=0;i<6;i++)line([sunX-125,-33+i*14,sunX+125,-33+i*14],colour,i+1)
 for(let j=0;j<33;j++){
   const x=R()*980-490,y=R()*174-144
   if((x-sunX)**2+(y+50)**2>15400)line([x,y,x+8+R()*34,y],oat,1.4+R()*2.8)
 }
 for(let side of [-1,1]){
   c.save();c.scale(side,1);if(key==='social'||key==='flight')c.translate(73,10)
   path([90,71,212,-3,246,12,339,-65,420,0,483,-59,492,151,120,150],ink)
   path([240,63,339,-65,388,-26,342,-37,317,5,323,-21],sky)
   for(let i=0;i<21;i++){
     const x=130+i*18,y=82+R()*16,h=45+R()*(100+x*.136)
     const faint=i%6===1?colour:ink
     for(let k=0;k<3;k++){
       const w=h*(.084+.042*k)
       path([x,y-h+k*.214*h,x-w,y-h*.62+k*.32*h,x+w,y-h*.62+k*.32*h],faint)
     }
     if(i%3===0)line([x-wobble(i),y-h*.82,x-10,y-h*.5],ochre,2)
   }
   c.restore()
 }
 function wobble(n){return 9*sin(n*14)}
 const lineY=water?42:93
 square(-490,lineY,980,110,ink)
 for(let j=0;j<90;j++){
   const x=R()*1052-544,y=lineY+R()*(152-lineY)
   line([x,y,x+R()*96+1,y],j%9===0?oat:j%3===0?colour:sky,1+R()*2.6)
 }
 for(let j=0;j<4;j++){
   const x=-sunX*.97+j*25,y=-93+sin(j*1.9)*18
   line([x-9,y,x,y+6,x+10,y-3],oat,3)
 }
 // A different two-colour block for each invitation.
 if(key==='pedal'||key==='jump'){
   const air=key==='jump'
   if(air){c.translate(0,-27);c.rotate(-.22)}
   for(const x of [-117,117]){
      disc(x,32,77,oat);disc(x,32,69,ink);disc(x,32,59,colour)
      for(let a=0;a<PI*2;a+=PI/6)line([x,32,x+sin(a)*57,32+cos(a)*57],oat,1.7)
      disc(x,32,10,ink)
   }
   const frame=[-117,32,-33,-43,75,-43,-7,45,-117,32,-33,-43,-44,-66]
   for(const [col,w] of [[ink,21],[ochre,11]]){
     line(frame,col,w);line([-7,45,-44,-66],col,w);line([117,32,64,-79,99,-84],col,w)
   }
   line([-72,-71,-24,-71],ink,16);disc(-7,44,15,oat)
   line([-7,44,19,58,34,58],ink,6)
   if(!air){
    path([70,-63,157,-69,141,-26,92,-24],ink)
    for(let i=0;i<5;i++)disc(84+13*i,-75-(i%2)*7,11,i%2?oat:red)
    path([76,-59,148,-63,137,-32,95,-31],oat)
   }else for(let j=0;j<3;j++)line([-251-j*12,-7+22*j,-193-j*9,-7+22*j],oat,5)
 }else if(key==='social'){
   for(let i=0;i<3;i++){
     c.save();c.translate(138-i*134,27+i*17);const scale=1.12-.217*i;c.scale(scale,scale)
     line([65,15,59,-58,68,-78],oat,31);line([65,15,59,-58,68,-78],ink,26)
     disc(72,-76,26,oat,21);disc(72,-76,23,ink,18);path([84,-85,118,-77,86,-71],ochre);disc(68,-77,3,oat);disc(79,-68,6,oat)
     disc(-8,29,90,oat,43)
     path([-114,-2,38,4,11,29,-65,37],ink);line([-68,16,-10,17],sky,5)
     if(i===0){path([42,-133,119,-117,84,-94,32,-113],ink);square(53,-112,45,21,ink);line([105,-115,105,-86],ochre,5)}
     c.restore()
   }
 }else if(key==='sky'){
   const stars=[[-144,-42],[-43,-113],[72,-53],[191,-116],[112,3],[19,11],[-97,-2],[-144,-42],[-65,-33],[19,11]]
   line(stars.flat(),ink,9);line(stars.flat(),oat,5)
   for(const [x,y] of stars){
      disc(x,y,12,ink)
      path([x-16,y,x-4,y-5,x,y-19,x+4,y-5,x+16,y,x+5,y+3,x,y+18,x-4,y+3],ochre)
      disc(x,y,5,oat)
   }
   disc(-63,117,69,ink);disc(-63,117,62,oat)
   square(-131,98,136,46,red)
   square(-104,108,22,31,ink);square(-37,108,22,31,ink)
   line([-57,78,17,29],ink,33);line([-57,78,17,29],ochre,21)
   line([4,10,30,49],ink,13)
 }else if(key==='jubilee'){
   disc(0,-101,31,ink);disc(0,-101,16,ochre);disc(0,87,30,red)
   path([-118,73,-84,37,-72,-52,-54,-80,-24,-103,35,-103,61,-80,75,-50,85,31,120,73,113,92,-116,92],ink)
   path([-112,68,-75,27,-62,-53,-47,-75,-19,-94,32,-93,55,-72,67,-51,75,26,111,68],ochre)
   path([-69,26,-54,-50,-26,-79,-40,-36,-45,25],oat)
   line([-114,78,113,78],ochre,10);line([-73,34,73,34],red,6)
   for(const s of [-1,1])for(let j=0;j<3;j++)line([s*122,-21+13*j,s*166,-64+j*39],oat,8)
 }else if(key==='paddle'){
   path([-242,-35,-165,-3,144,-3,227,-39,206,22,167,53,128,66,-134,66,-195,37],red)
   line([-242,-35,-165,-3,144,-3,226,-39],oat,11)
   line([-175,26,185,24],ochre,7)
   for(const s of [-1,1]){
      line([s*33,-98,-s*106,55],oat,11)
      path([-s*77,9,-s*91,48,-s*154,113,-s*187,90,-s*118,23],ochre)
      line([s*30,-107,s*53,-88],ink,13)
   }
 }else if(key==='sport'){
   square(-112,-111,248,127,oat);square(-102,-101,228,110,red)
   square(-45,-68,99,69,oat);square(-37,-61,83,60,red)
   for(let i=-3;i<=3;i++){
     line([i*21,-19,i*11+19,88],oat,5)
     line([i*21,-19,i*11-19,88],oat,5)
   }
   line([-89,-17,89,-17],ink,20)
   disc(-108,29,81,ink);disc(-108,29,73,ochre)
   for(const angle of [0,PI*.5]){
     c.save();c.translate(-108,29);c.rotate(.36+angle)
     line([-76,0,75,0],ink,6)
     for(const s of [-1,1])line([s*63,-45,s*42,-22,s*37,2,s*48,32,s*60,41],ink,4)
     c.restore()
   }
 }else if(key==='kitchen'){
   disc(88,26,66,oat,53);disc(88,26,42,ink,34)
   disc(5,99,172,ink,16)
   path([-127,-27,97,-27,88,53,58,92,-82,92,-113,61],oat)
   square(-103,19,188,22,red);disc(-6,-26,120,ink,21);disc(-10,-26,105,'#713629',15)
   for(let i=-1;i<=1;i++)line([i*43,-58,i*43+10,-80,i*43-9,-108,i*43+5,-130],oat,9)
   loon(c,-13,35,1.28,ink)
 }else if(key==='music'){
   c.save();c.rotate(-.074)
   square(-187,-47,368,158,ink)
   for(let i=0;i<9;i++){
     square(-180+i*40,-39,35,139,oat)
     if(i<8&&i!==2&&i!==6)square(-152+i*40,-42,21,91,ink)
   }
   c.restore()
   for(let i=-1;i<=1;i++){
      const x=i*108+5
      disc(x-16,-73,21,ochre,15)
      line([x,-77,x,-134,x+31,-125],ochre,11)
   }
 }else if(key==='photo'){
   path([-91,-51,-73,-99,37,-99,49,-59],ink)
   square(-131,-66,261,166,ink);square(-126,-57,251,148,oat)
   square(-123,-19,245,87,ink);square(43,-50,54,21,red)
   disc(-23,20,75,colour);disc(-23,20,63,oat);disc(-23,20,54,ink);disc(-23,20,40,sky)
   disc(-18,25,27,ink);disc(-36,7,11,oat);disc(-99,-73,13,red)
   for(let a=0;a<6;a++)line([153,-82,153+cos(a*PI/3)*39,-82+sin(a*PI/3)*39],ochre,8)
 }else if(key==='wild'){
   for(let i=-2;i<=2;i++){
     c.save();c.translate(i*36,93);c.rotate(i*.47)
     const h=i===0?-217:-156
     path([-35,0,-41,h+42,2,h,43,h+45,35,3],ink)
     path([-27,0,-34,h+42,0,h+13,32,h+44,29,0],i%2?ochre:sky)
     path([-34,h+44,0,h+13,0,h+51,-24,-6],oat)
     line([1,h+52,26,h+44],ink,5);line([0,h+52,1,-3],ink,4)
     c.restore()
   }
 }else if(key==='hike'){
   const pts=[[-184,-56],[-123,63],[-61,-56],[0,88],[61,-56],[123,63],[184,-56]]
   square(-218,-105,436,214,ink)
   line([...pts.flat(),-184,-56],ochre,10)
   for(const [x,y] of pts){disc(x+3,y+8,21,'#0e2629');disc(x,y,17,oat);disc(x,y,10,red)}
 }else if(key==='flight'){
   c.save();c.translate(3,-8);c.scale(-1,1)
   disc(-19,-18,119,ochre,100)
   for(const s of [-1,1]){
     c.save();c.scale(s,1)
     path([-8,13,-30,-13,-172,-111,-135,-42,-73,12],ink)
     for(let j=1;j<7;j++)line([-20-19*j,-24-j*10,-19*j,8-j*5],oat,7)
     c.restore()
   }
   loon(c,0,-7,3.22)
   c.restore()
 }else{
   const left=[-9,121,-9,72,-112,86,-79,44,-155,-29,-111,-28,-112,-78,-56,-42,-58,-97,-29,-81,0,-141]
   const all=[...left]
   for(let j=left.length-4;j>=0;j-=2)all.push(-left[j],left[j+1])
   path(all,oat);line([0,83,0,-64],red,8)
   for(const side of [-1,1]){
     line([0,34,side*80,-11],red,6);line([0,1,side*28,-38],red,6)
   }
 }
 c.restore()
}


function face(c,str,x,y,font,col=ink,width=940,align='center'){
 c.font=font
 c.textAlign=align;c.textBaseline='middle';c.fillStyle=col
 c.fillText(str,x,y,width)
}
export function card(c,q,range,pins,num=1,total=12){
 const R=rng('crease.'+q.key)
 c.fillStyle=oat;c.fillRect(0,0,1024,768)
 c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(11,11,1002,746)
 c.save()
 c.translate(512,240);relief(c,q.key,q.ink);c.restore()
 const name=q.title
 const wide=name.length>14
 const vol='Nº '+String(num).padStart(2,'0')+' / '+total
 face(c,'BELLWETHER UNION',41,55,'30px Graduate',ink,313,'left')
 face(c,'Outings',464,49,'58px Yellowtail',red,264)
 face(c,vol,984,55,'28px Graduate',ink,212,'right')
 face(c,q.club.toUpperCase(),695,55,'29px Graduate',q.ink,200)
 for(const dx of [359,560,829]){c.fillStyle=red;c.fillRect(dx,44,5,17)}
 c.save();c.translate(512,459);c.rotate(-.027)
 face(c,name,4,0,(wide?'86':'94')+'px Alfa',ochre,922)
 face(c,name,0,-5,(wide?'86':'94')+'px Alfa',ink,922)
 c.restore()
 const words=q.hint.split(' '),lines=[]
 c.font='600 43px Barlow'
 let row=''
 const n=words.length,aim=c.measureText(q.hint).width*.498
 for(const [i,w] of words.entries()){
   const trial=row?row+' '+w:w
   if(row&&(c.measureText(trial).width>=925||!lines.length&&c.measureText(trial).width>aim+84&&c.measureText(words.slice(i).join(' ')).width<923)){
     lines.push(row);row=w
   }else row=trial
 }
 lines.push(row)
 const size=lines.length>2?36:44
 for(const [i,str] of lines.entries())face(c,str,512,567+(i-(lines.length-1)*.5)*(size+1),'600 '+size+'px Barlow')
 c.fillStyle=q.ink;c.fillRect(31,636,962,75)
 const place=q.placard||q.mark.name
 face(c,place,60,672,'37px Graduate',oat,656,'left')
 face(c,range<4?'HERE':round(range)+' m',966,672,'39px Alfa',oat,201,'right')
 face(c,q.seal,43,734,'21px Graduate',ink,616,'left')
 face(c,pins+' / 12 CLUB PINS',978,734,'21px Graduate',red,309,'right')
 // Dappled paper and a soft interior crease. Use the ink to shade the
 // fibres and then leave the uninked edges white.
 for(let j=0;j<6800;j++){
   c.globalAlpha=R()*.21
   c.fillStyle=j%3?oat:ink
   c.fillRect(R()*1024,R()*768,R()*7+1,R()*2.5+.66)
 }
 c.globalAlpha=1
 for(const u of [256,512,768]){
   const k=u===512?-1:1
   c.fillStyle='#3f254307';c.fillRect(u-32,0,32,768)
   c.fillStyle='#37232321';c.fillRect(u,0,2,768)
   c.fillStyle='#fff7da4a';c.fillRect(u+2*k,0,1,768)
 }
}
// Painted front of the little tin boxes. The glider cutout extends
// above the top seam and casts its own shadow.
export function box(c){
 c.fillStyle=ink;c.fillRect(0,0,512,512)
 c.fillStyle='#fff0bc';c.fillRect(14,14,484,484)
 c.fillStyle='#ffe0a3';c.fillRect(22,233,468,92)
 c.fillStyle=red;c.fillRect(24,332,464,152)
 face(c,'Outings',238,143,'156px Yellowtail',ochre,421)
 face(c,'Outings',234,137,'156px Yellowtail',ink,421)
 face(c,'TAKE A GUIDE',255,282,'52px Graduate',ink,437)
 face(c,'3 PINS',254,391,'69px Alfa',oat,438)
 face(c,'EARN WINGS',254,455,'35px Graduate',oat,433)
}

