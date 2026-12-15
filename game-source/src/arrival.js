// A two-plate travel print. A tiny night ferry goes by in real time while
// the college, woods and islanders take shape behind the card.
import {rng} from './shore.js'
import {loon} from './insignia.js'
const {PI,sin,cos,abs,round,min,max}=Math
const navy='#092d33',spruce='#06363a',lake='#174846',dawn='#ffd478',ochre='#ffa537',oat='#ffedc6',sky='#539782',red='#ce4529',berry='#8b3028'
function pens(c){
 function line(a,k,w=0){
   c.beginPath()
   for(let j=0;j<a.length;j+=2)j?c.lineTo(a[j],a[j+1]):c.moveTo(a[j],a[j+1])
   if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}else{c.closePath();c.fillStyle=k;c.fill()}
 }
 const dot=(x,y,r,k,b=r)=>{
   c.beginPath();c.ellipse(x,y,r,b,0,0,2*PI);c.fillStyle=k;c.fill()
 }
 const bar=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 return {line,dot,bar}
}
export function plate(c,width,height){
 const R=rng('Bay Head · dawn')
 const {line,dot,bar}=pens(c)
 if(!(width>0&&height>0))return
 const H=920,W=min(6,width/height)*H,scale=height/H,half=W*.5
 c.save();c.scale(width/W,scale);c.translate(half,0)
 const gradient=c.createLinearGradient(0,0,0,H)
 for(const [h,t] of [[0,'#092e37'],[.26,'#0b3d3c'],[.41,'#164c46'],[.54,'#62947c'],[.606,'#ebac53'],[.68,'#ed7739'],[.74,'#408373'],[.837,'#104743'],[1,'#082d33']])gradient.addColorStop(h,t)
 bar(-half,0,W,H,gradient)
 // Clouds picked out with the flat edge of a knife.
 for(let j=0;j<166;j++){
   const x=W*(R()-.5),y=R()*522+12
   if(abs(x)<235&&y>120&&y<417)continue
   const lit=y>383
   const k=lit?dawn:oat
   if(y<383){
     const r=R()**7*2.4+.41
     dot(x,y,r,k)
     if(r>2.37){bar(x-5,y-.7,10,1.4,k);bar(x-.4,y-7,1,14,k)}
   }else{
     c.globalAlpha=.16+.42*R()
     dot(x,y,16+R()*130,k,R()*3.9+1.1);c.globalAlpha=1
   }
 }
 const X=min(292,half*.39)
 dot(-X,570,89,ochre);dot(-X,568,81,dawn)
 for(let j=0;j<12;j++)bar(-X-104,541+10*j,208,j*.52+.35,'#d8743d')
 // Shore repeats on the hard edge of the lake.
 for(let j=0;j<3;j++){
   let a=[-half,692]
   for(let x=-half;x<half+26;x+=13){
     const h=sin(x*.015+j*5.6)*13+sin(x*.041)*14+sin(x*.006)*16+R()*8
     a.push(x,543+40*j+h)
   }
   a.push(half+40,694);line(a,['#93805e','#3d685c','#234e47'][j])
 }
 const scaleHall=min(.99,max(.52,half/474))
 c.save()
 c.translate(min(half*.31,207),631);c.scale(scaleHall,scaleHall)
 function light(x,y,w=6,h=14){
  bar(x-w*.5,y,w,h,R()<.12?lake:R()<.42?ochre:dawn)
  bar(x-.37,y,.81,h,navy)
 }
 function house(x,y,w,h){
    bar(x-w/2,y-h,w,h,spruce)
    line([x-w*.6,y-h,x-w*.39,y-h-22,x+w*.42,y-h-22,x+w*.6,y-h],navy)
    for(let i=x-w*.4;i<x+w*.49;i+=14)
       for(let j=y-h+8;j<y-16;j+=22)light(i,j)
 }
 house(0,0,235,61);house(-151,0,51,34);house(178,0,50,47)
 for(const s of [-1,1]){
   bar(89*s-23,-86,46,86,navy)
   line([89*s-29,-83,89*s,-113,89*s+29,-83],navy)
   dot(89*s,-77,6,ochre)
   for(let k=-1;k<=1;k++)light(89*s+k*12,-59)
 }
 bar(-31,-111,62,111,navy)
 bar(-23,-159,46,137,spruce)
 bar(-26,-148,52,4,navy)
 bar(-29,-161,58,4,navy)
 line([-28,-161,-18,-172,-3,-210,0,-232,3,-210,18,-172,28,-161],navy)
 bar(0,-232,3,22,navy)
 line([1,-232,31,-227,1,-220],red)
 dot(0,-117,16,ochre);dot(0,-117,13,oat)
 line([9,-117,0,-117,-3,-128],navy,2.4)
 for(let j=-1;j<=1;j++)light(12*j,-83,6,22)
 dot(0,-37,15,ochre);dot(0,-37,11,berry);dot(0,-37,5,dawn)
 c.restore()
 function pine(x,y,h,k){
   bar(x-h*.014,y-h,.031*h,h+2,k)
   for(let i=0;i<4;i++){
     const u=y-h+h*i*.164,w=h*(.084+i*.038)
     line([x,u,x-w,u+.36*h,x-w*.49,u+.342*h,x,u+.378*h,x+w*.85,u+.37*h],k)
   }
 }
 function maple(x,y,h,k){
   line([x,y,x-1,y-h*.68,x+8,y-h*.53],navy,4)
   const a=y-h*.73,b=h*.28
   dot(x,a,b,k,b*1.27)
   for(let j=0;j<18;j++){
     const u=x+sin(j*2.8)*b*.82,v=a+cos(j*2.8)*b
     dot(u,v,b*(.24+.23*R()),k)
   }
   line([x,y,x,y-h*.87],navy,2)
   for(const d of [1,-1])line([x,a+18,x+d*b*.63,a-4],navy,1.42)
 }
 for(let x=-half-10;x<half+63;x+=R()*14+7){
    let h=35+R()*56+22*sin(x*.049)
    if(abs(x-min(half*.31,207))<183*scaleHall)h*=.47
    if(R()<.77)pine(x,629,h,R()>.37?spruce:navy)
    else maple(x,625,h,[ochre,berry,red][floorRand(R,3)])
 }
 function floorRand(rand,n){return (rand()*n)|0}
 bar(-half,619,W,14,navy)
 const mirror=c.createLinearGradient(0,631,0,881)
 for(const [t,col] of [[0,'#487866'],[.172,'#37706b'],[.756,'#144943'],[1,'#0a3136']])mirror.addColorStop(t,col)
 bar(-half,631,W,H-631,mirror)
 for(let j=0;j<W*.99;j++){
    const x=(R()-.5)*W,y=630+R()**1.6*296
    const lit=abs(x+X)<R()*min(127,(y-604)*.65)
    c.globalAlpha=R()*.81
    bar(x,y,R()*70+6,.7+R()*2,lit?R()>.45?dawn:ochre:R()>.4?navy:sky)
 }
 c.globalAlpha=1
 for(const s of [1,-1]){
   c.save();c.scale(s,1)
   const margin=min(half*.23,202)
   const x=half-margin
   for(let j=0;j<6;j++)pine(x+margin*(.14+.19*j),656,(107+57*j)*min(1,.5+W/2500)*(.86+R()*.43),navy)
   maple(half-margin*.34,671,min(margin*1.21,143),s>0?red:ochre)
   line([x-22,667,x+15,643,x+32,650,x+59,623,half,607,half,677],navy)
   line([x+22,671,half,667],dawn,1)
   for(let j=0;j<14;j++){
     const dx=R(),y=868+(R()-.27)*129
     const u=half*(1-.46*dx)
     line([half,y,u,y+8,u+6,y-3,half,y-47],navy)
   }
   c.restore()
 }
 // Three Canada geese above the west pier.
 for(let j=0;j<3;j++){
    const x=-X+24-41*j,y=483+20*j
    line([x-16,y-5,x-7,y-5,x,y,x+6,y-6,x+19,y-10],navy,4)
 }
 c.globalAlpha=.105
 for(let j=0;j<W*9;j++)bar((R()-.5)*W,R()*H,R()*4.5+1,R()*1.53+.45,R()>.4?oat:navy)
 c.restore()
}
export function ferry(c){
 const {dot,bar,line}=pens(c)
 c.save();c.scale(2,2)
 c.translate(106,113)
 c.lineJoin='round'
 for(let j=0;j<4;j++){
   dot(-92-23*j,-76-5*j,9+j*2.1,sky,6+j)
   dot(-82-23*j,-78-6*j,9+j*1.6,sky,5+j)
 }
 line([-183,8,-64,-8,110,-3,82,5,-23,10,-92,6],oat)
 line([-93,-11,116,-27,99,1,-74,5],navy)
 bar(-70,-40,146,25,red);bar(-70,-44,146,12,oat)
 bar(-55,-73,20,40,navy);bar(-55,-61,20,9,red)
 bar(-77,-48,168,6,navy)
 bar(-2,-70,51,22,oat);bar(-9,-75,67,6,navy)
 bar(29,-101,2.5,32,navy);line([30,-101,1,-96,30,-87],red)
 bar(-12,-59,3,14,navy)
 for(let j=0;j<4;j++)bar(3+j*11,-65,7,12,navy)
 for(let j=0;j<9;j++)bar(-60+j*15,-39,10,11,dawn)
 for(const x of [-56,-34,51]){
   dot(x,-16,7,navy);dot(x,-16,5,oat);dot(x,-16,3,navy)
 }
 bar(-82,-12,165,4,ochre)
 bar(-54,-1,126,4,berry)
 c.restore()
}

