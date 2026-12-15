import * as T from '../vendor/three.module.js'
import {setup} from '../food/cart.js'
import {signature,threads} from '../actors/embroidery.js'
import {clamp} from '../shore.js'
import {count,place,names} from './load.js'
import {produce,pine,oatmeal,cream,brass,walnut} from './crafts.js'
const {PI,abs,sin,cos,min,max,hypot}=Math
const crest=['0111110','0101010','0111110','0011100','0011100','0111110','0001000'].join('')
const baking={apple:'pie',sap:'taffy',honey:'cookie',scarf:'honeyTea',book:'pretzel',toque:'cider'}
const quips={
 apple:'You gave us apples. We added a crust.',
 honey:'The bees did most of the work.',
 sap:'I made taffy. Left the snow outside.',
 scarf:'A warm neck for a warm drink.',
 book:'That field guide has a bun in it now.',
 toque:'Much obliged. My ears say thanks.'
}
// A sample from both exchanges goes into any bicycle you borrow.
// The little wool square is cut from the actual donated scarf.
function sample(g,fair){
 const group=new T.Group(),kit=setup(group)
 group.name='One for the road'
 group.position.set(0,.098,-.256)
 const parcels=kit.make(a=>{
   a.at(-.022,.083,.03,[.53,.971,-.329],()=>produce(a,'book',1))
   a.at(-.084,.095,-.013,[.1,.376,.27],()=>produce(a,'apple',2))
   a.at(.074,.085,-.026,[0,0,-.26],()=>produce(a,'toque',3))
   a.block(0,.063,0,.25,.046,.169,pine,.018)
 })
 const square=(signature(fair.pattern)||crest)
 const wool=kit.make(a=>{
   a.block(0,0,0,.126,.126,.005,pine,.005,11)
   for(let j=0;j<7;j++){
     for(let i=0;i<7;i++){
       const k=+square[i+j*7]
       if(k)a.block((3-i)*.015,(3-j)*.015,-.004,.014,.014,.002,threads[k],.001,5)
     }
     a.rod([(j-3)*.017,-.06,0],[(j-3)*.017,-.085,0],.004,oatmeal,6)
   }
 })
 wool.position.set(.027,.067,-.161)
 const chime=kit.make(a=>{
   a.section(0,0,0,brass,[[0,.033],[.009,.035],[.029,.022],[.041,.018],[.052,0]],10)
   a.oval(0,0,0,.012,.012,.012,walnut)
   a.rod([0,.046,0],[0,.113,0],.003,cream)
 })
 chime.position.set(-.136,.048,-.169)
 function update(){
   const bike=g.bike
   if(!bike?.bones?.[1])return
   const stem=bike.bones[1]
   if(group.parent!==stem)stem.add(group)
   group.visible=bike.root.visible&&g.activity?.id!=='courier'
   if(!group.visible)return
   const p=g.player,k=p.mode==='bike'?clamp(abs(p.speed)/12):0
   parcels.position.y=.004*k*sin(g.time*11)
   wool.rotation.x=.19+.08*k*sin(g.time*15)
   chime.visible=!!fair.firstClass
   chime.rotation.z=sin(g.time*13)*((p.ring||0)*.73+.14*k)
 }
 return {update}
}
export function sharing(g,fair,desks){
 const p=g.player
 let present
 for(const d of desks){
   d.fair=fair
   d.partner=desks.find(a=>a!==d)
 }
 const receiver=(d)=>d.host?.name?.split(' ')[0]||place(d.id)
 const near=d=>hypot(p.x-d.station.x,p.z-d.station.z)<5&&abs(p.y-d.station.y)<1.77
 // Keep one bin per kind of goods, in the order of arrival. A spring
 // shipment can never turn yesterday’s apples into tomorrow’s syrup.
 function bins(id){
   const key='bins.'+id
   const row=fair[key]??={}
   if(!Object.keys(row).length){
     const old=fair['gift.'+id]
     const unclaimed=count(fair,'received.'+id)-count(fair,'shared.'+id)
     if(unclaimed>0&&Object.hasOwn(baking,old))row[old]=unclaimed
   }
   return row
 }
 function deliver(t){
   const from=desks.find(q=>q.id===t.from),d=from?.partner
   if(!d||!Object.hasOwn(baking,t.item))return
   const bin=bins(d.id)
   bin[t.item]=count(bin,t.item)+1
   const k='received.'+d.id
   fair[k]=count(fair,k)+1
   fair['gift.'+d.id]=Object.keys(bin)[0]
   if(t.perfect)fair.firstClass=true
   if(from.id==='union')fair.pattern=signature(t.stitch)||crest
   if(d.host){
     const n=d.host,text='A parcel from '+receiver(from)+'!'
     if(near(d)&&!g.activity){
       g.sound('basket')
       g.life.say?.(n,text,1.95,true)
       g.fx('stars',d.station.target.x,n.y+1.255,d.station.target.z)
     }else g.life.dedication?.(n.id,text)
   }
   g.save()
 }
 function collect(d){
   const {host:n,id}=d
   const k='shared.'+id
   const item=fair['gift.'+id],dish=baking[item]
   if(!dish||!n||!near(d)||g.activity||count(fair,k)>=count(fair,'received.'+id))return
   if(!g.pantry.grant(dish))return
   const bin=bins(id)
   if(--bin[item]<=0)delete bin[item]
   fair['gift.'+id]=Object.keys(bin)[0]
   fair[k]=count(fair,k)+1
   const name=g.pantry.foods[dish].name
   const words=quips[item]
   g.life.say?.(n,words,3.16,true)
   g.life.signed(n,words)
   g.life.remember(n,'seam','We traded '+names[item]+' for '+name.toLowerCase()+'.')
   g.sound('basket')
   g.notice(name)
   g.fx('stars',p.x,p.y+1.13,p.z)
   if(!g.award('social',9,0,name,'fair.courtesy.'+id))g.save()
 }
 function extra(d){
   const {id,partner}=d
   const dish=baking[fair['gift.'+id]]
   const food=g.pantry.foods[dish]
   if(food&&count(fair,'received.'+id)>count(fair,'shared.'+id))
     return {icon:food.icon,label:'Take '+(food.short||food.name).toLowerCase(),run:()=>collect(d)}
   if(!partner||count(fair,id)<=count(fair,'shared.'+partner.id))return
   return {label:'Find '+receiver(partner),icon:'plane',run:()=>{
     if(!near(d)||g.activity)return
     const name=receiver(partner)
     g.life.say?.(d.host,name+' runs the other counter.',2.44,true)
     g.navigate({...partner.station,name})
     g.signs?.guide?.receive?.(g.nav,d.host)
   }}
 }
 let dressed=-1,lastWord=''
 function update(){
   const deliveries=count(fair,'received.market')
   if(deliveries&&(dressed!==deliveries||lastWord!==fair.pattern)){
     const word=signature(fair.pattern)||crest
     const staff=g.life.locals.filter(n=>n.slot?.staff&&n.slot.home==='market'&&!n.friendID)
     staff.sort((a,b)=>+!!b.slot.cargo-+!!a.slot.cargo)
     for(const n of staff.slice(0,min(deliveries,4))){
       if(n.stitch&&!n.careKnit)continue
       n.stitch=word;n.careKnit=true
     }
     if(staff.length){dressed=deliveries;lastWord=fair.pattern}
   }
   if(count(fair,'shared.union')&&count(fair,'shared.market')){
     present??=sample(g,fair)
     present.update()
   }
 }
 return {deliver,extra,update}
}
