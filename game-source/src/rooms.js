// All floors share outside coordinates and time. The world knows
// about every desk and counter from tick zero. Drawings are built on approach.
import * as T from './vendor/three.module.js'
import {adaptAtrium,furnished} from './upstairs/gallery.js'
import {galleryPlay} from './upstairs/play.js'
import {frameArt} from './upstairs/joinery.js'
import {bellArt} from './upstairs/bells.js'
import {mapArt} from './upstairs/atlas.js'
import {minuteArt} from './upstairs/minute.js'
import {lanternArt} from './upstairs/lantern.js'
import {planRoom} from './rooms/objects.js'
import {publish,noticeboard} from './rooms/bills.js'
import {interiorPaint} from './rooms/press.js'
import {stream,erase,display} from './rooms/studio.js'
import {basics} from './rooms/home.js'
import {drapery} from './rooms/drape.js'
import {pantry} from './rooms/pantry.js'
import {charter} from './rooms/charter.js'
import {heritage} from './rooms/jubilee.js'
import {mugs,jubilee,wren,union} from './rooms/featured.js'
import {stage,showArt} from './rooms/huntsman.js'
import {arena,sportArt} from './rooms/arena.js'
import {foodStreet,foodFields} from './rooms/dining.js'
import {houseArt} from './rooms/cookhouse.js'
import {farmArt} from './rooms/farms.js'
import {dockArt} from './rooms/marine.js'
import {marinePlans} from './rooms/harbour.js'
import {opticsArt} from './rooms/optics.js'
import {sciences} from './rooms/science.js'
import {flowerArt,flowerPlans} from './rooms/botanic.js'
import {labArt} from './rooms/labware.js'
import {tradeArt} from './rooms/trades.js'
import {studioArt} from './rooms/studio-art.js'
import {tailoring} from './rooms/stitch.js'
import {fitting} from './rooms/mirror.js'
import {fittingArt} from './rooms/atelier.js'
import {tailorDesk} from './rooms/needlework.js'
import {mainstreet} from './rooms/mainstreet.js'
import {lodgeArt,residences} from './rooms/lodge.js'
import {artsCollection,artsVenues} from './rooms/arts.js'
import {cats,felineArt} from './rooms/cats.js'
import {homes,homeArt} from './rooms/homes.js'
const {min,max,cos,sin,abs,hypot}=Math
const designs={mugs,bell:jubilee,archives:wren,union,stage,arena,...foodStreet,...foodFields,...marinePlans,...sciences,...flowerPlans,...mainstreet,...residences,...artsVenues,...homes}
const render={...fittingArt,tailorDesk,...basics,...drapery,...pantry,...heritage,...charter,...showArt,...sportArt,...houseArt,...farmArt,...dockArt,...opticsArt,...flowerArt,...labArt,...tradeArt,...studioArt,...lodgeArt,...artsCollection,...homeArt,...felineArt,...frameArt,...bellArt,...mapArt,...lanternArt,...minuteArt}
const draw=(art,item)=>render[item.kind](art,item.o)
export function rooms(g){
 const all=[],galleries=[],queue=[],loaded=new Set(),lit=new Map()
 const root=new T.Group()
 root.name='Bellwether • Interiors'
 g.scene.add(root)
 const {mat,daylight}=interiorPaint(g)
 const friends=cats(g,root)
 let tick=0
 for(const [number,b] of g.world.buildings.entries()){
   if(b.id==='fm'||b.id==='pavilion')continue
   const plan=planRoom(g,b)
   designs[b.id](plan)
   adaptAtrium(plan)
   publish(plan)
   friends.plan(plan)
   plan.finish()
   add(all,plan,number)
 }
 // Use a second streamed workbench, preserving downstairs keys, random
 // seeds, noticeboards and meeting places even when the loft is unloaded.
 for(const {b,number} of all)if(b.loft)add(galleries,furnished(g,b),number)
 const floors=all.concat(galleries),gallery=galleryPlay(g,galleries)
 function add(list,plan,number){
   const {b}=plan
   list.push({b,number,plan,cs:cos(b.rot),sn:sin(b.rot),model:null,distance:Infinity,age:0})
   const lights=lit.get(b.id)||[]
   for(const l of plan.lights)lights.push({
     x:b.x+cos(b.rot)*l.x+sin(b.rot)*l.z,y:b.y+l.h,z:b.z-sin(b.rot)*l.x+cos(b.rot)*l.z,
     power:l.w,inv:1/(l.r*l.r)
   })
   lit.set(b.id,lights)
 }
 function lamp(x,y,z,out){
   const b=g.world.indoor(x,z),lights=b&&lit.get(b.id)
   if(!lights||y>b.y+(b.loft?.top??b.ceiling)+.35||y<b.y-.81)return out
   const h=y<(b.loft&&y>b.loft.y-.1?b.loft.y:b.y)+.53?y+1.21:y
   let best=out.amount||0
   for(const p of lights){
     const u=p.x-x,v=p.z-z,w=p.y-h
     const q=(u*u+v*v+.614*w*w)*p.inv
     if(q>=1)continue
     const k=min(1,p.power*(1-q)*(1-q))
     if(k<=best)continue
     out.x=p.x;out.y=p.y;out.z=p.z
     out.amount=best=k
   }
   return out
 }
 const notices=noticeboard(g,all)
 const sleeves=all.find(o=>o.b.id==='sleeves')
 const glass=sleeves&&fitting(g,root,sleeves.b)
 const tailor=sleeves&&tailoring(g,root,sleeves)
 function ensure(o,deadline=Infinity){
   if(!o.model){
     const tasks=o.tasks??=stream(o.plan,mat,o.number,draw,root)
     let next
     do{
       next=tasks.next()
       if(!next.done&&performance.now()>=deadline)return null
     }while(!next.done)
     o.model=next.value
     o.tasks=null
     loaded.add(o)
   }
   return o.model
 }
 function distance(o,x,y,z){
   const {b,cs,sn}=o,dx=x-b.x,dz=z-b.z
   return hypot(max(0,abs(dx*cs-dz*sn)-b.w*.5),
     max(0,abs(dx*sn+dz*cs)-b.d*.5),max(0,y-b.y-b.ceiling))
 }
 function update(dt=0){
   if(!g.camera&&!g.player)return
   const eye=g.camera?.position||g.player,light=g.light??1,q=g.quality??1
   const range=[47,65,87][q],keep=[12,18,26][q]
   friends.update(dt,eye)
   gallery.update()
   tick++
   daylight.value=light
   queue.length=0
   // The chase camera is almost five metres behind the walker. Rank an
   // entrance using both feet and lens so a doorstep teleport is dressed
   // before the first frame, even while the camera looks back down the road.
   const p=g.player
   const approach=p&&!p.airborneRoof&&!p.gliding&&Number.isFinite(p.x+p.y+p.z)
   const speed=approach?p.speed||0:0
   const fx=approach?sin(p.yaw||0):0,fz=approach?-cos(p.yaw||0):0
   for(const o of floors){
     const {b,model}=o
     const d=o.depth=distance(o,eye.x,eye.y,eye.z)
     const footsteps=approach&&abs(p.y-b.y)<3.57&&abs(p.x-b.x)<b.w+22&&abs(p.z-b.z)<b.d+22
     const near=footsteps?distance(o,p.x,p.y,p.z):Infinity
     o.distance=min(d,near)
     if(model)model.root.visible=d<range
     if(o.distance>=range){if(o.tasks&&o.distance>range+30)o.tasks=null;continue}
     o.age=tick
     if(model){
       if(d<range)display(model,d,g.time||0,light,q,g.hour||0)
       continue
     }
     o.priority=d<4?d-100:d
     if(near<23){
       o.priority=min(o.priority,near+.83)
       if(!g.menu&&near<.44)o.priority=-500
       for(const door of b.upstairs?[]:b.portals||[]){
         const dx=door.x-p.x,dz=door.z-p.z
         const gap=hypot(dx,dz,p.y-b.y)
         const ahead=max(0,fx*dx+fz*dz)/max(.01,gap)
         if(!g.menu&&gap<5.2)o.priority=min(o.priority,gap-300)
         else o.priority=min(o.priority,gap-ahead*min(12,.53*gap+.58*speed)-2.1)
       }
     }
     queue.push(o)
   }
   if(queue.length){
     queue.sort((a,b)=>a.priority-b.priority)
     const deadline=performance.now()+(q===0?2.35:3.75)
     for(const o of queue){
       const immediate=o.priority<=-90
       if(!immediate&&performance.now()>=deadline)break
       const model=ensure(o,immediate?Infinity:deadline)
       if(!model)break
       model.root.visible=o.depth<range
       if(model.root.visible)display(model,o.depth,g.time||0,light,q,g.hour||0)
     }
   }
   tailor?.update(sleeves.model,dt)
   glass?.update(sleeves.model,tailor?.group)
   if(loaded.size>keep){
     // The cooldown is for flying past an open doorway, not for carrying
     // every previous neighbourhood through a long sequence of map jumps.
     // Never remove a room inside either the camera or player radius.
     const pressure=loaded.size>keep+(q===0?5:8)
     for(const o of loaded){
       if(o.distance<range+8||!pressure&&o.age>tick-115)continue
       erase(o.model);o.model=null;loaded.delete(o)
       if(loaded.size<=keep)break
     }
   }
 }
 function dispose(){
   for(const o of floors){
     if(o.model)erase(o.model)
     o.model=o.tasks=null
   }
   queue.length=0
   tailor?.dispose();glass?.dispose();friends.dispose();loaded.clear();root.removeFromParent();mat.map?.dispose();mat.dispose()
 }
 const show={open:null,moon:0,boat:0,bird:0}
 const score={home:0,away:0,seconds:60}
 return {root,all,galleries,gallery,update,ensure,dispose,lamp,show,score,cats:friends,tailor,offer(){gallery.offer();friends.offer();tailor?.offer();notices.offer()}}
}
