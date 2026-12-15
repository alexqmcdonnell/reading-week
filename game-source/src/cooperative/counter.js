import * as T from '../vendor/three.module.js'
import {clamp} from '../shore.js'
import {arms,forest,cedar,linen,tan} from '../college/arms.js'
import {brass,cream,walnut,pine,red,oatmeal,ink,produce,oak,placard} from './crafts.js'
import {count} from './load.js'
const {PI,sin,cos,min,max}=Math
function letter(c,recipient){
 c.fillStyle='#fcf1c9';c.fillRect(0,0,512,320)
 c.strokeStyle='#ac704c';c.lineWidth=3;c.strokeRect(15,14,483,291)
 for(let i=0;i<21;i++){
   c.fillStyle=i%2?'#a23c33':'#25596b'
   c.fillRect(22+i*22,20,14,9);c.fillRect(22+i*22,289,14,9)
 }
 c.fillStyle=cedar;c.font='44px Graduate,Georgia,serif';c.fillText('FOR',30,82)
 arms(c,438,88,86,'trade')
 c.font='97px Yellowtail,cursive';c.fillText(recipient||'You',51,205,396)
 c.beginPath();c.moveTo(36,248);c.lineTo(457,236);c.stroke()
}
export function counter(kit,desk,fair){
 const market=desk.id==='market'
 const signed=desk.partner?.host?.name
 const orders=new T.Group()
 orders.position.set(-.778,.918,.315)
 orders.rotation.y=.137
 orders.rotation.x=.174
 kit.top.add(orders)
 kit.make(a=>{
   a.block(0,0,0,.453,.032,.266,pine,.012)
   a.block(.011,.026,0,.415,.034,.251,oatmeal,.007)
   a.block(-.083,.047,0,.214,.017,.24,cream,.008)
   a.block(.12,.045,0,.187,.009,.241,cream,.004)
   for(let j=0;j<6;j++)for(const s of [-1,1]){
     const x=.011+s*.115,z=(j-2.56)*.031
     a.block(x,.056,z,.14,.001,.003,0xb3a486,.0003,4)
     if((j+s+1)%3)a.block(x-.011,.057,z-.01,.074+.032*cos(j*5),.002,.007,ink,.0004,4)
   }
   a.rod([.131,.069,-.115],[.083,.069,.143],.011,brass,7,.011,true)
   a.rod([.083,.069,.143],[.08,.069,.166],.011,ink,7,.001)
   a.block(-.116,.058,.083,.025,.004,.147,red,.001,4)
 },orders)
 // A pocket embosser, ink pad and cancelled tickets.
 kit.make(a=>{
   for(let j=0;j<4;j++)a.at(-.435,.875+.004*j,.313,[0,j*.12,0],()=>{
     a.block(0,0,0,.167,.003,.116,[0xd5ae63,cream,0x83bc9c,cream][j],.001,8)
   })
   a.section(-.376,.892,.348,walnut,[[0,0],[0,.045],[.019,.043],[.029,.02],[.053,.021],[.073,.034],[.113,.03],[.127,.003]],12)
   a.section(-.376,.892,.348,brass,[[.018,.042],[.027,.031]],10)
   a.block(-.509,.905,.299,.066,.021,.06,canvasColour(),.007,8)
   // Outgoing row of rolled canvas parcel bags behind the operator.
   for(const s of [-1,1]){
     const x=.873*s,z=-.392
     a.block(x,.924,z,.482,.107,.209,oak,.023)
     a.block(x,.964,z,.487,.034,.214,oatmeal,.016)
     for(let j=-2;j<=2;j++){
       const u=x+j*.084
       a.section(u,.961,z,[red,cream,pine,oatmeal,pine][j+2],[[0,.036],[.078+.048*sin(j*7+s),.036],[.081+.048*sin(j*7+s),0]],9)
     }
   }
 })
 function canvasColour(){return market?0xbd5329:pine}
 const inbox=new T.Group()
 inbox.position.set(.81,.875,.333);inbox.rotation.y=-.08
 kit.top.add(inbox)
 kit.make(a=>{
   for(const s of [-1,1]){
     a.block(s*.231,.034,0,.023,.068,.255,oak,.004)
     a.block(0,.032,s*.114,.461,.064,.017,oak,.004)
     a.block(0,.059,s*.114,.479,.017,.021,brass,.004)
   }
   a.block(0,.004,0,.466,.009,.232,pine,.003)
 },inbox)
 const note=placard(kit,512,320,0,.029,0,.313,c=>letter(c,signed),inbox)
 note.rotation.set(.127,.042,0)
 const delivery=new T.Group();inbox.add(delivery)
 kit.make(a=>{
   a.block(0,.071,0,.373,.094,.218,0xbd7e42,.016)
   a.block(0,.103,0,.401,.026,.22,oatmeal,.008)
   a.block(.059,.079,0,.032,.107,.228,red,.006)
   a.block(0,.077,0,.392,.098,.026,red,.006)
   for(const s of [-1,1])a.oval(.058+.028*s,.143,0,.037,.024,.019,red,8)
   a.oval(.058,.141,0,.016,.02,.016,brass,7)
 },delivery)
 const goods={}
 return (t)=>{
   const delivered=count(fair,'received.'+desk.id)
   const arrival=fair['gift.'+desk.id]
   const ready=delivered>count(fair,'shared.'+desk.id)
   note.visible=!ready
   delivery.visible=ready
   if(!ready||!arrival)return
   delivery.position.y=.009*(1+sin(3.48*t))
   delivery.rotation.y=.061*sin(3.17*t)
   if(!goods[arrival]){
     for(const previous of Object.values(goods))previous.visible=false
     goods[arrival]=kit.make(a=>{
       a.at(-.089,.112,0,[0,.372,.32],()=>produce(a,arrival,0))
       a.at(-.139,.112,-.073,[0,-.155,.12],()=>produce(a,arrival,1))
     },delivery)
   }
   for(const [id,item] of Object.entries(goods))item.visible=id===arrival
 }
}
