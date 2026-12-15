// Scraps from the Union dye room, re-used for tickets and paint.
import {arms,forest,tan,linen,cedar} from '../college/arms.js'
import {rng} from '../shore.js'
const {sin,cos,PI}=Math
export const oak=0x9d5026,walnut=0x553021,brass=0xf1ae42,copper=0xad5428,pine=0x164a36,ink=0x0a2926,
 oatmeal=0xefd09a,cream=0xffedc4,red=0xb92d2a,spruce=0x113f2f,coal=0x262b35,canvas=0xe0ac6d
const tones=[red,pine,0x2e7091,0xe99c25,0x702e40,0x367459]
export function produce(a,key,i){
 const tone=tones[i%tones.length]
 if(key==='apple'){
   const blush=[0xc52a18,0xf2b123,0xb32319,0xb3ba31][i%4]
   a.section(0,0,0,blush,[[0,0],[.002,.027],[.04,.047],[.063,.047],[.08,.031],[.076,0]],8)
   a.rod([0,.069,0],[.011,.107,.002],.005,walnut,5,.004,true)
   a.at(-.009,.093,.001,[.3,.5,-.25],()=>a.oval(0,0,0,.023,.005,.014,0x548133,7))
 }else if(key==='sap'||key==='honey'){
   const sap=key==='sap',h=sap?.109:.084
   a.section(0,0,0,sap?0xa43c13:0xe57a0d,[[0,0],[0,.034],[.062,.037],[h-.02,sap?.017:.035],[h-.014,.02],[h,0]],9)
   a.section(0,0,0,cream,[[.016,.038],[.048,.038]],9)
   a.oval(0,.032,.038,.012,.013,.003,sap?red:brass,6)
   a.section(0,h-.016,0,sap?pine:brass,[[-.003,.026],[.012,.026],[.012,0]],8)
 }else if(key==='toque'){
   a.oval(0,.036,0,.045,.053,.044,tone,9)
   a.oval(.005,.093,0,.02,.019,.02,cream,8)
   a.section(0,.015,0,cream,[[0,.049],[.024,.049]],10)
   a.section(0,.02,0,tone,[[0,.05],[.008,.05]],10)
 }else if(key==='book'){
   a.block(0,.056,0,.078,.116,.037,tone,.003,8)
   a.block(.002,.069,0,.07,.095,.028,oatmeal,.002,8)
   a.block(.002,.071,.019,.053,.034,.004,cream,.001,8)
   a.block(0,.071,.022,.028,.006,.002,pine,.0005,8)
 }else{
   a.at(0,.05,0,[0,0,PI*.5],()=>{
     a.section(0,0,0,tone,[[-.054,0],[-.054,.043],[.054,.043],[.054,0]],9)
     for(const j of [-1,1])a.section(0,j*.039,0,oatmeal,[[-.006,.044],[.006,.044]],9)
   })
   a.block(0,.044,.042,.053,.095,.008,oatmeal,.002,7)
   a.block(0,.04,.046,.055,.051,.004,tone,.001,7)
 }
}
// The wicker baskets themselves all weigh the same. Each individual
// unit in the ticket is modelled, including the four under the top row.
export function basket(a,key,n,compact=false){
 const B=(...arg)=>a.block(...arg)
 B(0,.071,0,.259,.14,.167,copper,.022,10)
 B(0,.148,0,.251,.017,.152,walnut,.013,10)
 for(let j=0;j<6;j++){
   const edge=!j||j===5
   B(0,.016+j*.026,0,edge?.279:.266,edge?.029:.019,edge?.187:.18,edge?oatmeal:j%2?0xe49e53:0xc8813a,.004,9)
 }
 for(const s of [-1,1]){
   B(s*.105,.082,0,.018,.139,.189,oak,.003,8)
   if(!compact){
     for(const yy of [.027,.124])a.oval(.105*s,yy,.094,.006,.006,.004,brass,6,3)
     // A clasp carries the hinged handle in the lifted position.
     a.rod([s*.127,.127,0],[s*.145,.127,0],.014,brass,8,.011,true)
   }
 }
 const k=key==='scarf'?2:3
 for(let i=0;i<n;i++){
   const j=Math.floor(i/k),x=(i%k-(Math.min(k,n-j*k)-1)*.5)*(key==='scarf'?.112:.084)
   const y=.117+.06*j,z=j%2?.013:-.003
   a.at(x,y,z,[.06,.097*(i-1),.143*sin(i*3.79)],()=>produce(a,key,i+n))
 }
}
export function placard(kit,w,h,x,y,z,breadth,draw,parent=kit.top){
 const {item,tex,ctx:c}=kit.face(w,h)
 draw(c)
 tex.needsUpdate=true
 parent.add(item)
 item.position.set(x,y,z)
 item.rotation.x=PI/2
 item.scale.setScalar(breadth*.5)
 return item
}
export function ticket(kit,parent,n){
 return placard(kit,128,94,0,.079,.096,.188,c=>{
   c.fillStyle=cedar;c.fillRect(0,0,128,94)
   c.fillStyle=tan;c.fillRect(3,3,122,88)
   c.fillStyle=linen;c.fillRect(7,7,114,80)
   c.fillStyle=forest;c.textAlign='center';c.font='88px Alfa,Georgia,serif'
   c.fillText(n,64,79,63)
   // Count the hot rivets instead of reading the handwritten weight.
   c.fillStyle='#a4361d'
   for(const side of [-1,1]){
     const count=side===-1?Math.ceil(n/2):n>>1
     for(let i=0;i<count;i++){
       c.beginPath();c.arc(64+44*side,47+(i+.5-count*.5)*22,8.4,0,2*PI);c.fill()
     }
   }
 },parent)
}
// The primer occupies the very same enamel sign, between the crest
// and the parcel in flight. Two baskets trade places, the yoke finds
// level and the red needle comes to rest under the green landing mark.
function lesson(c){
 const gold='#ffbd3f',tomato='#eb5b3c'
 c.save()
 c.lineCap='round';c.lineJoin='round'
 const dot=(x,y,r,colour)=>{
  c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=colour;c.fill()
 }
 const sweep=(side)=>{
  c.save();c.translate(423,96);if(side<0)c.rotate(PI)
  c.beginPath();c.moveTo(-66,-39);c.quadraticCurveTo(0,-86,62,-41)
  c.lineWidth=14;c.strokeStyle=gold;c.stroke()
  c.fillStyle=gold;c.beginPath();c.moveTo(42,-34);c.lineTo(83,-23);c.lineTo(74,-67);c.fill()
  c.restore()
 }
 function basket(x,count){
   c.beginPath();c.moveTo(x-41,67);c.lineTo(x+41,67);c.lineTo(x+33,130);c.lineTo(x-33,130)
   c.fillStyle=linen;c.fill()
   c.fillStyle=tan;c.fillRect(x-48,61,96,14)
   for(let i=0;i<count;i++)dot(x+(i+.5-count*.5)*28,101,11,'#712f20')
 }
 basket(290,2);basket(556,1)
 sweep(1);sweep(-1)
 // A level beam, complete with the riveted brass dial at its centre.
 const mid=870
 c.fillStyle=tan;c.fillRect(mid-179,111,358,16)
 basket(mid-123,1);basket(mid+123,1)
 dot(mid,100,69,gold);dot(mid,100,58,linen)
 c.beginPath();c.moveTo(mid,100);c.arc(mid,100,56,PI*1.389,PI*1.611);c.fillStyle='#249b72';c.fill()
 c.fillStyle=tomato;c.fillRect(mid-7,47,14,65);dot(mid,109,14,'#942c1d')
 c.restore()
}
export function tradesign(c,market,primer=false){
 c.fillStyle=cedar;c.fillRect(0,0,1280,192)
 c.fillStyle=forest;c.fillRect(7,6,1266,180)
 c.strokeStyle=tan;c.lineWidth=4;c.strokeRect(12,12,1256,168)
 if(primer)lesson(c)
 else{
  c.fillStyle=linen;c.textAlign='center';c.font='108px Alfa,Georgia,serif'
  c.fillText('The Fair Share',640,146,883)
  c.fillStyle=tan;c.font='30px Graduate,Georgia,serif'
  c.fillText(market?'S A T U R D A Y     M A R K E T':'F A C U L T Y   O F   C O M M E R C E',640,55,802)
 }
 for(const side of [-1,1]){
   const x=640+side*533
   if(side<0)arms(c,x,96,151,'trade')
   else{
     c.save();c.translate(x,96)
     c.lineWidth=4;c.strokeStyle=tan
     for(const i of [-1,1,0]){
       c.beginPath();c.moveTo(0,17);c.lineTo(i*36,-14);c.stroke()
       c.fillStyle=i?tan:linen
       c.beginPath();c.ellipse(i*36,i?-26:-46,23,29,i*.18,0,2*PI);c.fill()
       c.fillStyle=forest;c.beginPath();c.arc(36*i-8,i?-35:-55,4,0,2*PI);c.fill()
     }
     c.beginPath();c.moveTo(-33,41);c.lineTo(0,17);c.lineTo(33,41);c.stroke()
     c.fillStyle=tan;c.fillRect(-35,42,70,27)
     c.fillStyle=forest;c.fillRect(-6,42,12,27)
     c.restore()
   }
   c.beginPath();c.moveTo(x-side*85,40);c.lineTo(x-side*85,152);c.stroke()
 }
}
export function cabinet(kit,market){
 kit.make(a=>{
   const rand=rng('Trading Post')
   const B=(...arg)=>a.block(...arg)
   B(0,.441,0,2.31,.771,.937,walnut,.038)
   B(0,.441,0,2.279,.714,.948,pine,.033)
   B(0,.437,.466,2.21,.371,.051,copper,.027)
   B(0,.061,0,2.429,.099,1.025,pine,.019)
   B(0,.117,.001,2.405,.024,1.014,brass,.009)
   B(0,.78,0,2.433,.106,1.018,oak,.028)
   B(0,.741,0,2.453,.021,1.038,brass,.009)
   B(0,.828,0,2.497,.052,1.044,walnut,.017)
   for(let i=0;i<7;i++){
     const z=(i-3)*.149
     B(0,.856,z,2.48,.024,.148,[0xad622e,0xb96c33,0xbc7138,0xa95828][i%4],.003)
     for(let k=0;k<8;k++){
       B(rand()*1.931-.967,.8681,z+(rand()-.5)*.11,.04+rand()*.42,.001,.002+rand()*.003,k%5?oak:0xdd914c,.0002,5)
     }
   }
   for(const s of [-1,1]){
     B(s*1.105,.46,.453,.066,.687,.053,oak,.021)
     for(const y of [.164,.68])a.oval(s*1.108,y,.482,.021,.021,.014,brass,7)
     B(s*1.135,.924,.118,.07,.111,.306,pine,.014)
     B(s*1.135,.984,.118,.074,.014,.312,copper,.005)
   }
   // Rounded green-and-gold scale stand, with a cast yoke and pivots.
   for(const z of [-.278,.237]){
     a.at(0,.875,z,[0,0,0],()=>a.section(0,0,0,pine,[[0,.26,.056],[.02,.223,.053],[.109,.087,.038],[.247,.076,.036],[.271,.044,.039],[.277,.001,.036]],13))
     B(0,.886,z,.574,.03,.117,brass,.015)
   }
   a.rod([0,1.075,-.321],[0,1.075,.313],.029,brass,19,.031,true)
   a.rod([0,1.075,.257],[0,1.075,.286],.064,copper,18,.057,true)
   a.rod([0,1.075,.282],[0,1.075,.311],.047,brass,21,.038,true)
   a.oval(0,1.075,.315,.026,.027,.012,walnut,10)
   // The little bell is part of the axle and rings as the arm settles.
   a.section(0,1.14,.237,brass,[[0,0],[.003,.077],[.014,.077],[.031,.055],[.086,.041],[.096,.023],[.099,0]],20)
   a.oval(0,1.248,.237,.014,.013,.014,brass,10)
 })
 const sign=placard(kit,1280,192,0,.437,.498,2.121,c=>tradesign(c,market))
 // A reversible nameplate. Foreshorten the card inside its brass
 // recess, changing the existing print once when it turns edge-on.
 const span=sign.scale.z
 let showing=false,phase=0
 return (first,dt,still)=>{
   const goal=first?1:0
   if(goal===phase)return
   const step=Math.min(.045,dt)/.254
   phase=still?goal:first?Math.min(1,phase+step):Math.max(0,phase-step)
   sign.scale.z=span*(.051+.949*Math.abs(cos(phase*PI)))
   const teaching=phase>=.5
   if(teaching===showing)return
   showing=teaching
   const enamel=sign.material.map
   tradesign(enamel.image.getContext('2d'),market,teaching)
   enamel.needsUpdate=true
 }
}
