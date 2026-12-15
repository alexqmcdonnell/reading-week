// The tailor on the sidewalk, then two regular walkers who cut down
// High Street. Use people already in the neighbourhood. Nobody is moved,
// and no friendship scarf is borrowed or overwritten.
import {signature} from '../actors/embroidery.js'
const {abs,hypot}=Math
const first='local-shopper-sleeves',second='local-walk-highStreet-0',third='local-walk-clockWalk-1'
const swatch=value=>Number.isInteger(value)&&value>=0&&value<6?value:null
export function handmedowns(g,x,z){
 const a=g.profile,records=a.records
 let shop,runner,reader,previous='',next=-1,line=null,lineAt=0
 function pass(n,word,coat){
   if(!n||n.friendID||n.stitch&&!n.adopted)return
   // A garment already in the frame stays put. Keep new copies on the
   // hook until the person can change out of view.
   if(n.visible&&g.time>1&&hypot(n.x-g.player.x,n.z-g.player.z)<18&&!g.activity)return
   if(word||coat!==null||n.adopted){
     n.stitch=word;n.streetPatch=coat;n.adopted=true
   }
 }
 function unpack(){
   const residents=g.life?.locals
   if(!residents)return
   if(!shop){
     shop=residents.find(n=>n.id===first)
     runner=residents.find(n=>n.id===second)
     reader=residents.find(n=>n.id===third)
   }
   if(!shop)return
   const word=signature(a.notes?.stitch)
   const coat=swatch(records['co-op.lastCoat'])
   let order=records['co-op.order']
   if(!word&&coat===null&&!order)return
   if(!order||word!==order.word||coat!==order.coat){
     // Just the current work and the previous pattern, however long the
     // player stays. A copy already on the road remembers the old design.
     const prior=word&&signature(order?.word)
     order=records['co-op.order']={day:g.day,word,coat,prior:prior!==word?prior:null}
   }
   const issued=g.day>order.day
   const winter=g.season?.key==='winter'
   pass(shop,word,coat)
   pass(runner,winter&&issued?word:null,coat)
   pass(reader,issued?word:signature(order.prior),null)
   const code=String(word)+':'+coat
   if(previous!==code){
     previous=code
     const awake=records['co-op.seen']!==code
     line=awake&&(word||coat!==null)?code:null
     lineAt=g.time+1.317
   }
 }
 function update(close){
   const t=g.time
   if(t>=next){unpack();next=t+(close?.52:2.41)}
   if(!shop||!close||!shop.adopted)return
   const n=shop,p=g.player,h=g.hour
   const daylight=h>8.05&&h<18.72+(g.season?.summer||0)*2
   const sewing=daylight&&(g.weather?.rain||0)<.45&&n.speaking<t&&n.chatUntil<t&&
     n.pealUntil<t&&n.musicUntil<t&&n.gestureUntil<t&&n.jumpAside<t
   n.needlework=sewing?n.stitch:null
   if(n.needlework)n.lookPitch=-.271
   if(!line||t<lineAt||!sewing||g.activity||g.menu||!n.visible||!n.adopted||
       g.life.bubbles?.length||abs(p.speed)>2.67||p.mode!=='foot'||!p.grounded)return
   const dx=p.x-n.x,dy=p.y-n.y,dz=p.z-n.z
   const gap=hypot(dx,dz)
   if(gap>6.638||abs(dy)>1.062||g.world.boom?.(p.x,p.y+1.243,p.z,n.x,n.y+1.28,n.z,.065)<gap-.16)return
   // Only speak if the player is looking at the maker, not from behind
   // their shoulder. Stay out of conversations and club choreography.
   const way=g.view?.yaw??p.yaw
   if(-dx*Math.sin(way)+dz*Math.cos(way)<gap*.36)return
   const words=n.stitch?(g.season?.key==='winter'?'Your pattern. Double knit. Toque weather.':'Your pattern fits my needles exactly.'):'Made myself a twin. Hope you don’t mind.'
   if(g.life.say?.(n,words,2.71)){
     records['co-op.seen']=line;line=null
     n.suggest={x:x+2.179,z};n.pointUntil=t+1.513
     n.response='point';n.gestureUntil=t+1.513;n.nextLine=t+9
     n.needlework=null
   }
 }
 return update
}
