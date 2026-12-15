import {lateType} from '../college/typecase.js'
import {tan,linen,forest,cedar,monogram,bell} from '../college/arms.js'
// Letterpress and enamel. Original marks share a loose drawing of a
// loon, the jumping fish, a turning front wheel and a round ochre sun.
import * as T from '../vendor/three.module.js'
import {rng} from '../shore.js'
const {sin,cos,PI,min,max}=Math,TWO=PI*2
const ink='#132e32',dark='#103d3b',port='#912e33',salt='#ffedc8',honey='#ffbe31',ruby='#cd4328',blue='#75c7d5',peach='#fd975c'
const blackboard='#203638'
function fill(c,k,x,y,w,h){c.fillStyle=k;c.fillRect(x,y,w,h)}
function oval(c,k,x,y,w,h=w,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,TWO);c.fillStyle=k;c.fill()
}
function poly(c,k,...p){
 c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath();c.fillStyle=k;c.fill()
}
function line(c,k,n,...p){
 c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.lineWidth=n;c.strokeStyle=k;c.stroke()
}
function round(c,k,x,y,r,w){
 c.beginPath();c.arc(x,y,r,0,TWO);c.lineWidth=w;c.strokeStyle=k;c.stroke()
}
function text(c,msg,x,y,n,k=salt,maxW=236,type='serif',style='bold'){
 c.font=style+' '+n+'px '+type;c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=k;c.fillText(msg,x,y,maxW)
}
function box(c,k,x,y,w,h){
 c.strokeStyle=k;c.lineWidth=3;c.strokeRect(x,y,w,h)
}
function leaf(c,x,y,s,k,a=0){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(a)
 poly(c,k,-3,32,-1,15,-18,17,-17,12,-29,2,-22,-1,-23,-12,-14,-8,-11,-14,-7,-8,
  -10,-24,-4,-20,0,-30,5,-20,12,-24,9,-7,13,-15,16,-9,25,-12,22,-1,30,2,17,12,18,17,1,15,1,32)
 c.restore()
}
function water(c,x,y,n,k){
 for(let i=0;i<n;i++){
  const w=79-i*11
  c.fillStyle=k
  c.beginPath();c.moveTo(x-w,y+i*8)
  c.bezierCurveTo(x-w*.23,y-8+i*8,x+w*.15,y+4+i*8,x+w,y-2+i*8)
  c.bezierCurveTo(x+w*.6,y+8+i*8,x-w*.2,y+i*8,x-w,y+i*8+3)
  c.fill()
 }
}
function loon(c,x,y,s,fg=ink,bg=salt){
 c.save();c.translate(x,y);c.scale(s,s)
 // In profile a loon rides very low in the water.
 c.fillStyle=fg;c.beginPath()
 c.moveTo(-96,12)
 c.bezierCurveTo(-61,-10,-18,-12,22,-3)
 c.bezierCurveTo(37,-14,24,-45,36,-54)
 c.bezierCurveTo(45,-65,68,-61,73,-47)
 c.lineTo(111,-51);c.lineTo(74,-37)
 c.bezierCurveTo(63,-31,83,-18,72,7)
 c.bezierCurveTo(54,24,31,24,3,21)
 c.bezierCurveTo(-47,23,-71,18,-96,12);c.fill()
 oval(c,'#e85238',58,-47,4.9,4.3)
 oval(c,fg,58,-47,2)
 for(let i=0;i<4;i++)line(c,bg,2.8,34+i*5,-27-i*.5,36+i*5,-18-i*.8)
 c.beginPath();c.moveTo(60,-23);c.quadraticCurveTo(65,-1,36,17);c.lineTo(58,14);c.quadraticCurveTo(79,7,60,-23);c.fillStyle=bg;c.fill()
 for(let j=0;j<3;j++)for(let i=0;i<8-j;i++){
   const xx=-64+10*i+5*j
   c.save();c.translate(xx,6+j*5.2-Math.sin(i*.43)*7)
   c.rotate(-.23+i*.041);fill(c,bg,-2.5,-1.41,5.2,2.8);c.restore()
 }
 c.restore()
}
function pine(c,x,y,s,k){
 c.save();c.translate(x,y);c.scale(s,s)
 fill(c,k,-2,-103,4,103)
 for(let i=0;i<6;i++){
  const t=-108+i*13,w=8+i*4.7
  poly(c,k,0,t-13,-w,t+21,-w*.48,t+15,-w*.6,t+19,w*.6,t+18,w*.47,t+14,w,t+20)
 }
 c.restore()
}
function clock(c,x,y,s,k,bg){
 c.save();c.translate(x,y);c.scale(s,s)
 fill(c,k,-29,-77,58,77);fill(c,k,-72,-38,144,38)
 poly(c,k,-81,-37,-54,-51,56,-51,82,-37)
 poly(c,k,-35,-73,0,-126,36,-73)
 for(const d of [-1,1]){
  fill(c,k,d*26-3,-94,6,24)
  poly(c,k,d*26-9,-86,d*26,-108,d*26+9,-86)
  for(let j=0;j<3;j++)fill(c,bg,d*(37+j*11)-3,-24,6,19)
 }
 oval(c,bg,0,-57,13)
 line(c,k,3,0,-66,0,-57,7,-52)
 oval(c,bg,0,-22,9);fill(c,bg,-9,-22,18,24)
 c.restore()
}
function bicycle(c,x,y,s,k,detail=true){
 c.save();c.translate(x,y);c.scale(s,s)
 for(const a of [-53,53]){
  round(c,k,a,22,32,7.4)
  oval(c,k,a,22,4.5)
  if(detail)for(let j=0;j<12;j++){
   const t=j*PI/6
   line(c,k,.89,a,22,a+28*cos(t),22+28*sin(t))
  }
 }
 line(c,k,6,-53,22,-22,-25,38,-32,3,22,-53,22,-22,-25)
 line(c,k,6,-27,-34,3,22)
 line(c,k,6,53,22,34,-43,49,-51,59,-49)
 line(c,k,8,-38,-36,-18,-36)
 round(c,k,3,22,11,3)
 line(c,k,3,3,22,14,30,22,30)
 c.restore()
}
function mug(c,x,y,s,k){
 c.save();c.translate(x,y);c.scale(s,s)
 round(c,k,31,-6,15,7)
 c.beginPath();c.moveTo(-37,-22);c.lineTo(33,-22);c.quadraticCurveTo(38,23,12,25)
 c.lineTo(-13,25);c.quadraticCurveTo(-39,23,-37,-22);c.fillStyle=k;c.fill()
 line(c,k,5,-43,31,42,31)
 for(let i=-1;i<=1;i++){
  c.beginPath();c.moveTo(12*i,-31)
  c.bezierCurveTo(12*i-11,-43,12*i+9,-46,12*i,-55)
  c.lineWidth=3.8;c.strokeStyle=k;c.stroke()
 }
 c.restore()
}
function pennant(c,id){
 // The rod is .74m wide. The centre cut of the tails sits at y=205.
 // Work in metres so that the bells and wheels stay round on a lamp.
 const bg=[forest,tan,cedar,forest,forest,honey,forest,dark][id]
 const fg=id===1||id===5?cedar:linen
 const thread=id===1||id===5?forest:tan
 fill(c,bg,0,0,256,256)
 for(const x of [13,242]){
   for(let y=7;y<255;y+=5.2)fill(c,thread,x,y,2.7,3.1)
 }
 c.save();c.translate(128,102);c.scale(1,.529)
 if(id<2){
   oval(c,id===0?tan:linen,-9,-56,74,74)
   if(id===0)loon(c,-8,21,.994,linen,forest)
   loon(c,-8,22,id===0?.89:.963,cedar,id===0?linen:bg)
   water(c,0,68,3,thread)
   leaf(c,0,139,.513,thread)
 }else if(id===2){
   oval(c,forest,0,0,101,101)
   round(c,thread,0,0,101,2.83)
   leaf(c,0,-9,2.423,tan)
   for(const y of [-132,132])oval(c,linen,0,y,4.5)
 }else if(id===3){
   bell(c,0,0,221)
   for(const y of [-139,139])poly(c,tan,-6,y,0,y-9,6,y,0,y+9)
 }else if(id===4){
   oval(c,tan,-18,-41,79,79)
   clock(c,0,57,1.233,linen,forest)
   clock(c,0,55,1.116,forest,linen)
   water(c,0,86,3,tan)
 }else if(id===5){
   oval(c,salt,0,0,101,101)
   bicycle(c,0,-3,1.076,ink)
   leaf(c,-34,-97,.813,port,-.28)
 }else if(id===6){
   monogram(c,0,-12,177)
   loon(c,-3,126,.473,tan,bg)
 }else{
   oval(c,blue,12,-37,74,74)
   for(let i=0;i<4;i++)pine(c,-69+i*46,64,.896+.282*sin(i*18),i===1?honey:fg)
   water(c,0,89,2,blue)
 }
 c.restore()
}
function poster(c,id,r){
 const theme=[port,ink,blue,peach,'#5b463b','#376b59','#67538f',ruby][id%8]
 const k=id===2?ink:salt
 fill(c,theme,0,0,256,256)
 if(id===0){
  oval(c,ruby,133,123,69)
  for(let i=0;i<10;i++)line(c,honey,4,31,132+i*6,221,110+i*6)
  loon(c,124,156,1,ink,salt)
  text(c,'DUCK  SOUP',127,34,32,k,213,'serif','italic bold')
  text(c,'the late set',126,224,21,k,166,'serif','italic')
 }else if(id===1){
  oval(c,honey,75,92,37)
  for(let i=0;i<6;i++)pine(c,31+i*38,213,.43+r()*.9,i%2?salt:blue)
  text(c,'SUPERIOR',125,31,37,k,213,'Alfa,serif','normal')
 }else if(id===2){
  oval(c,ink,139,110,76)
  for(let n=20;n<76;n+=5)round(c,'#466970',139,110,n,1.5)
  oval(c,honey,139,110,23);oval(c,ink,139,110,3)
  text(c,'LOON FM',129,219,42,ink,216,'Graduate,serif','normal')
 }else if(id===3){
  oval(c,honey,124,119,64)
  bicycle(c,123,129,1.09,ink)
  text(c,'WHEELY',128,40,43,ink,220,'Alfa,serif','normal')
  text(c,'Good Time',128,214,43,ink,218,'Yellowtail,cursive','normal')
 }else if(id===4){
   mug(c,128,139,1.69,honey)
   text(c,'MUGS & CO.',128,32,34,salt,213)
 }else if(id===5){
  for(let n=0;n<38;n++)oval(c,n%3?blue:honey,18+r()*223,18+r()*219,.8+r()*3.6)
  oval(c,salt,112,103,67);oval(c,theme,142,82,66)
  text(c,'Quiet Please',128,208,33,k,221,'serif','italic bold')
 }else if(id===6){
  for(let i=0;i<8;i++)poly(c,i%2?honey:ruby,4,4+i*32,166,128,4,34+i*32)
  text(c,'THE',146,83,26,salt,155,'Graduate,serif')
  text(c,'LATE',138,135,66,salt,198,'serif','italic bold')
  text(c,'FEE',148,203,54,salt,184)
 }else{
  leaf(c,128,103,2.71,honey,.19)
  text(c,'HARVEST',128,208,36,k,207,'Graduate,serif')
 }
}
function menu(c,k){
 const bg=k===7?'#664735':blackboard
 const item=['Coffee','Butter tarts','Bagels','Patio','Vinyl','Thrift','Books','Fresh!'][k]
 fill(c,bg,0,0,256,256)
 const rr=rng(427+k*311)
 for(let j=0;j<241;j++){
  const x=rr()*250,y=rr()*250
  line(c,'rgba(240,250,221,.071)',.28+rr()*1.7,x,y,x+12*rr(),y+rr()*2-1)
 }
 box(c,salt,12,11,232,234)
 text(c,item,128,45,47,k%2?honey:salt,205,'Yellowtail,cursive','normal')
 line(c,salt,2,51,83,212,80)
 if(k===0)mug(c,125,147,.96,honey)
 if(k===1){
   oval(c,salt,124,136,58,36)
   oval(c,'#8c5c37',124,136,48,28)
   for(let j=0;j<4;j++)oval(c,'#392c29',91+j*18,134+6*sin(j),4)
 }else if(k===2){round(c,'#e49e54',125,137,31,27);round(c,salt,125,137,34,4)}
 else if(k===3){text(c,'OPEN',124,133,47,honey,173,'Graduate,serif')}
 else if(k===4){round(c,salt,127,135,40,3);oval(c,ruby,127,135,17);oval(c,salt,127,135,3)}
 else if(k===5){text(c,'2nd',123,138,61,blue,187,'serif','italic bold')}
 else if(k===6){
  poly(c,honey,127,167,55,144,55,100,127,121)
  poly(c,salt,130,167,199,144,199,100,130,121)
 }else if(k===7)leaf(c,124,138,1.23,ruby,.48)
 const legend=['BREW CREW','BOX A DOZEN','JOIN A SHIFT','LATE FEE','SIDE B','HAND','PRESS','ORCHARD']
 text(c,legend[k],128,207,27,k%2?salt:honey,195,k===0||k===4?'Graduate,serif':'Georgia,serif')
}
function board(c,r){
 fill(c,'#8c5832',0,0,256,256)
 for(let i=0;i<15;i++){
  c.save()
  const u=28+i%5*48+r()*8,v=32+floor(i/5)*85
  c.translate(u,v);c.rotate((r()-.5)*.41)
  const f=i%7===1?blue:i%4===1?honey:salt
  fill(c,'rgba(0,0,0,.4)',-18,-21,49,77)
  fill(c,f,-20,-23,46,75)
  if(i===2||i===7||i===11){
    c.save();c.scale(.162,.206);c.translate(-109,-108)
    poster(c,i%8,r);c.restore()
  }else{
    text(c,['LOST','WANTED','SEEKING','FOUND'][i%4],3,-16,7,ink,39,'Graduate,serif')
    for(let j=0;j<8;j++)line(c,ink,.98,-16,-5+5*j,18-r()*11,-5+5*j)
    for(let j=0;j<7;j++)line(c,'#a6773d',.64,-18+6*j,38,-18+6*j,52)
  }
  oval(c,i%3?ruby:ink,3,-21,2.6)
  c.restore()
 }
}
const {floor}=Math
function special(c,n,r){
 if(n===8){
   fill(c,honey,0,0,256,256)
   round(c,ink,128,128,112,7)
   bicycle(c,128,114,1.04,ink,false)
   text(c,'BORROW',129,193,29,ink,153,'Graduate,serif')
 }else if(n===9){
   fill(c,dark,0,0,256,256)
   text(c,'FREE',126,52,58,salt,151,'Alfa,serif','normal')
   bicycle(c,127,136,.98,honey,false)
   text(c,'BIKE CO-OP',126,219,29,salt,228,'Graduate,serif')
 }else if(n===10){
   bicycle(c,127,127,1.18,salt,false)
 }else if(n===11){
   fill(c,ink,0,0,256,256);leaf(c,128,128,3.7,honey)
 }else if(n===12){
   fill(c,port,0,0,256,256)
   poly(c,salt,24,69,230,69,130,145)
   poly(c,salt,24,85,125,160,230,85,230,187,24,187)
   leaf(c,128,136,.91,honey)
 }else if(n===13){
   fill(c,'#164991',0,0,256,256)
   round(c,salt,122,113,101,5)
   c.beginPath();c.arc(154,72,96,PI*.58,PI*1.006)
   c.lineWidth=25;c.strokeStyle=salt;c.stroke()
   line(c,salt,41,62,72,83,71);line(c,salt,41,143,164,163,146)
   text(c,'CAMPUS',128,229,26,salt,202,'Graduate,serif')
 }else if(n===14){
   fill(c,dark,0,0,256,256)
   for(let i=0;i<3;i++){
    c.save();c.translate(128,128);c.rotate(i*TWO/3)
    poly(c,salt,-52,-30,-19,-90,18,-90,-9,-28,8,-27,-35,4,-59,-31)
    c.restore()
   }
 }else if(n===15){
  fill(c,port,0,0,256,256)
  loon(c,127,130,1.04,salt,honey);water(c,128,167,4,honey)
 }else if(n===16){
  fill(c,salt,0,0,256,256);box(c,port,8,8,240,240)
  text(c,'THE  DAILY',128,45,41,ink,209)
  text(c,'LOON',128,118,99,port,208,'serif','italic bold')
  loon(c,126,211,.8,ink,salt)
 }else if(n===17)board(c,r)
 else if(n===18){
  fill(c,ink,0,0,256,256)
  text(c,'THE DAILY LOON',128,128,41,honey,234,'serif','italic bold')
 }else if(n===19){
   fill(c,ink,0,0,256,256)
   text(c,'THE BIG',128,64,55,salt,208,'Graduate,serif')
   text(c,'CHALK',128,139,78,honey,226,'serif','italic bold')
   text(c,'Bellwether',128,206,30,blue,198,'serif','italic')
 }else if(n===20){
   fill(c,'#6d7572',0,0,256,256)
   for(let j=0;j<77;j++){
    const u=16+r()*224,v=8+r()*231
    line(c,'#85867a',1,u,v,u+r()*13,v-4)
   }
   for(let i=0;i<3;i++)round(c,[honey,blue,salt][i],129,130,96-i*3,3.4)
   loon(c,127,138,.83,salt,'#50635c');water(c,128,165,2,blue)
   leaf(c,75,84,.63,peach,.45)
 }else if(n===21){
   fill(c,dark,0,0,256,256)
   text(c,'LOAN',128,53,42,honey,216)
   text(c,'DEPARTMENT',128,117,29,salt,216,'Graduate,serif')
   text(c,'Est. Tuesday',128,193,30,blue,210,'serif','italic')
 }else if(n===22){
   fill(c,ink,0,0,256,256)
   text(c,'THE',128,55,28,honey,221)
   text(c,'DEAN',128,119,61,salt,208)
   text(c,'Cast in error',128,195,27,honey,220,'serif','italic')
 }else if(n===23){
   fill(c,honey,0,0,256,256)
   clock(c,126,203,1.45,ink,honey)
 }
}
function block(c,id,r){
 if(id<8)pennant(c,id)
 else if(id<24)special(c,id,r)
 else if(id<32)poster(c,id-24,r)
 else if(id<40)menu(c,id-32)
 else if(id<48){
   const k=id-40
   const copy=['JUBILEE','PENCIL','MARKET','BATHERS','GLASS','PARK','POINT','FIELD']
   // The plate is much wider than tall. Fit the maple leaf to
   // the actual casting, with space before the first character.
   fill(c,forest,0,0,256,256)
   fill(c,tan,7,10,241,8.8);fill(c,tan,7,236.8,241,8.8)
   for(const x of [7,245.62])fill(c,tan,x,10,2.1,235)
   text(c,copy[k],138.7,127,126,linen,184,'Graduate,serif','normal')
   c.save();c.translate(29,124);c.scale(.429,1.838);leaf(c,0,0,1.013,tan);c.restore()
 }else if(id<56){
   const k=id-48
   fill(c,'#8c5a30',0,0,256,256);box(c,honey,8,10,240,235)
   text(c,'BELLWETHER',128,44,31,salt,204,'Graduate,serif')
   text(c,'0'+(k+1),128,142,110,salt,191)
   leaf(c,195,199,.59,honey)
 }else if(id===56){
   for(let j=0;j<12;j++){
     c.save();c.translate(128,128);c.rotate(j*PI/6)
     line(c,'#fff8d7',3,0,-88,0,-110)
     c.restore()
   }
   round(c,salt,128,128,84,4)
   leaf(c,128,127,2,honey,.45)
 }else if(id===57){
   for(let j=0;j<5;j++){
     const x=100+(j%2)*53,y=28+j*50
     line(c,salt,3,x,y,x-18,y-15);line(c,salt,3,x,y,x+19,y-13)
     line(c,salt,4,x,y,x,y-22)
   }
 }else if(id===58){
   const colours=[honey,peach,salt,blue]
   for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const a=i*61,b=j*49
    poly(c,colours[(j+i)%4],a,b,a+60,b,a,b+49)
    poly(c,colours[(j+2*i+2)%4],a+61,b+50,a+61,b,a,b+50)
   }
 }else if(id===59){
   fill(c,honey,0,0,256,256);text(c,'PB',128,124,157,ink,214,'serif','italic bold')
 }else{
   const bg=[ink,port,honey,ink][id-60]
   fill(c,bg,0,0,256,256)
   leaf(c,128,128,3.54,id===62?port:salt)
 }
}
export function press(lite){
 const a=document.createElement('canvas'),n=lite?128:208
 a.width=a.height=n*8
 const c=a.getContext('2d')
 function proofs(){
   const r=rng(74222)
   c.clearRect(0,0,a.width,a.height)
   for(let id=0;id<64;id++){
     c.save();c.translate((id&7)*n,(id>>3)*n);c.scale(n/256,n/256)
     c.beginPath();c.rect(0,0,256,256);c.clip();c.lineJoin=c.lineCap='round'
     block(c,id,r)
     c.restore()
   }
 }
 proofs()
 const tex=new T.CanvasTexture(a)
 lateType(()=>{proofs();tex.needsUpdate=true})
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=3;tex.needsUpdate=true
 return tex
}
export {leaf,loon,water,line,round,text,box,oval,fill,bicycle,pine}
