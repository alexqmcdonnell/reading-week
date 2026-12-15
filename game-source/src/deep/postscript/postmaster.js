// A postage-stamp-sized shadow play behind one of the wheelhouse panes.
// Three cutouts share the glass. A pair of square teeth is a good clue.
import * as T from '../../vendor/three.module.js'
import {PI,TAU,sin,cos,smooth,painted,aged,Boards} from './foundry.js'
const attention={x:-242.079,y:-5.76,z:618.742}
function puppet(){
 return painted(512,256,c=>{
   const ink='#271e1e',dim='#412627',pelt='#683323',ear='#ab5a2b',muzzle='#e89b48',honey='#ffd366',sun='#fff0ab',post='#da4620'
   function fill(col){
      c.fillStyle=col;c.fill()
   }
   function oval(x,y,w,h,col,theta=0){
      c.beginPath();c.ellipse(x,y,w,h,theta,0,TAU);fill(col)
   }
   function line(a,col,width){
      c.beginPath()
      for(const pt of a)c.lineTo(...pt)
      c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke()
   }
   function poly(a,col){
      c.beginPath();for(const pt of a)c.lineTo(...pt)
      c.closePath();fill(col)
   }
   // Broad tail, engraved crosshatching and peaked shoulders.
   c.save();c.beginPath();c.rect(0,0,274,256);c.clip()
   oval(45,185,31,74,ink,-.43)
   oval(46,184,24,66,dim,-.43)
   for(let i=0;i<4;i++){
     line([[16+8*i,153+18*i],[53+7*i,144+18*i]],ink,3)
     line([[20+8*i,132+18*i],[56+6*i,155+18*i]],ink,3)
   }
   oval(139,245,88,91,ink)
   poly([[91,183],[155,211],[200,183],[175,260],[116,260]],pelt)
   poly([[65,250],[70,214],[105,183],[168,251]],dim)
   oval(92,54,29,32,ink);oval(92,54,18,18,ear)
   oval(199,56,26,29,ink);oval(196,57,14,18,ear)
   oval(140,107,85,81,ink)
   oval(133,112,80,73,pelt)
   oval(143,126,77,61,dim)
   oval(97,93,24,22,ear);oval(176,91,21,19,ear)
   for(const x of [99,176]){
     oval(x,95,14,17,ink);oval(x+5,90,5,6,sun)
   }
   oval(144,151,41,31,ink)
   for(const x of [124,146]){
      c.fillStyle=sun;c.fillRect(x,148,18,26)
      c.fillStyle=honey;c.fillRect(x,171,18,3)
   }
   oval(115,134,33,22,muzzle);oval(169,134,33,22,muzzle)
   oval(143,117,28,16,ink);oval(143,111,14,3,ear)
   for(const s of [-1,1]){
     for(let i=0;i<3;i++)line([[142+43*s,133-6+i*7],[144+(85-i*4)*s,129-13+i*18]],ink,3)
     for(let i=0;i<3;i++)oval(142+s*(27+5*i),132+6*(i%2),2.4,2.1,dim)
   }
   // The red mail sash and a tiny sealed envelope pinned to the lapel.
   poly([[70,206],[94,189],[192,249],[191,264],[166,265]],post)
   c.fillStyle=honey;c.fillRect(89,216,34,22)
   line([[91,218],[106,231],[122,218]],post,3)
   c.restore()
   // Lacquered cap and maple badge.
   oval(388,43,104,37,ink)
   oval(385,40,88,27,dim)
   poly([[298,46],[479,44],[465,86],[318,87]],ink)
   poly([[310,61],[472,60],[468,77],[314,78]],post)
   oval(403,87,82,13,ink)
   line([[322,80],[402,81],[462,77]],honey,4)
   poly([[391,18],[398,30],[412,26],[407,40],[421,44],[404,57],[393,55],[392,66],[388,66],[386,55],[380,58],[361,44],[375,40],[370,27],[384,31]],honey)
   // A cuff and three blunt digits for the salute.
   poly([[319,225],[381,154],[440,156],[385,243]],ink)
   oval(401,156,35,27,pelt,-.42)
   for(let j=0;j<3;j++)oval(388+j*16,141+j*4,11,17,pelt,-.26)
   poly([[361,176],[376,162],[411,184],[402,197]],post)
   line([[358,181],[397,204]],honey,4)
 })
}
export function postmaster(root){
 const atlas=puppet(),sheet=new Boards()
 const cards=[[1,0,274,256],[278,0,232,108],[286,111,177,143]]
 for(const [x,y,w,h] of cards){
   const uv=[x/512,1-(y+h)/256,(x+w)/512,1-y/256]
   sheet.panel(7.9,1.73,.742,.635,.785,PI/2,0xffffff,uv)
 }
 const mat=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,alphaTest:.36})
 const picture=aged(sheet.mesh('Master of the Post',mat))
 picture.visible=false
 root.add(picture)
 const pos=picture.geometry.attributes.position
 pos.setUsage(T.DynamicDrawUsage)
 function place(index,x,y,w,h,r){
   const a=cos(r),b=sin(r)
   for(let j=0;j<4;j++){
     const u=j===0||j===3?-.5*w:.5*w,v=j<2?-.5*h:.5*h
     pos.setXYZ(index*4+j,7.892+index*.004,Math.max(1.301,y+a*v+b*u),.742-x-a*u+b*v)
   }
 }
 return (t,age)=>{
    picture.visible=age>.81&&age<13.19
    if(!picture.visible)return null
    const rise=smooth(.81,1.347,age)*(1-smooth(12.451,13.19,age))
    const tip=u=>smooth(0,.474,u)*(1-smooth(.812,1.57,u))
    const nod=tip(age-2.007)+tip(age-7.257)
    const breath=.006*sin(2.675*t)
    const base=.696*(rise-1)+breath
    const turn=.029*sin(1.941*t)-.143*nod
    place(0,0,1.586+base,.603,.555,turn)
    place(1,.015+.027*nod,1.818+base+.067*nod,.421,.195,turn+.211*nod)
    place(2,.163-.011*nod,1.535+base+.205*nod,.298,.264,-.21+.236*nod)
    pos.needsUpdate=true
    return age>=1.23&&age<=13?attention:null
 }
}
