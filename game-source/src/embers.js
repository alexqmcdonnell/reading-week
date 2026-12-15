// Seasonal campfires. One club, four old picnic circles. The evening
// belongs to the same group on either side of midnight, even after a
// reload or a long nap. No quest flags and no exact-time triggers.
import {seasonAt} from './forecast.js'
import {hearth} from './embers/hearth.js'
import {picnic} from './embers/rings.js'
import {club} from './embers/club.js'
import {roast} from './embers/roast.js'
import {keeper} from './embers/keeper.js'
import {max,hypot,abs,smooth} from './fieldwork/art.js'

export function embers(g){
 const p=g.player,fire=hearth(g),moth=keeper(g)
 const places=picnic(g,fire.mat),all=Object.values(places)
 const crew=club(g,fire),turn=roast(g,fire,crew,moth)
 const week={s:null,h:0,day:0,light:0}
 // Only pass campus directions the little paper address. Generated
 // furniture and Three roots have circular references of their own.
 for(const a of all){
   const {x,y,z,key,yaw,id,name,clock,open,close,flavour}=a
   a.address={x,y,z,key,yaw,id,name,clock,open,close,flavour}
 }
 function scheduled(day){
   return week.day===day&&week.s?week.s:places[seasonAt(day,20).key]
 }
 function schedule(){
   const dawn=g.hour<6,day=max(1,g.day-(dawn?1:0))
   const h=g.hour+(dawn?24:0)
   const s=scheduled(day)
   const live=turn.active
   if(live&&(s!==live.s||!live.act.winding&&(day!==week.day||h>s.close+.379||h<s.open-.168)))g.finish()
   const light=smooth((h-s.open+.04)/.22)*smooth((s.close+.204-h)/.441)
   week.day=day;week.s=s;week.h=h
   week.light=turn.active&&!turn.active.act.winding?max(.926,light):light
   return week
 }
 function before(dt){
   turn.clock();turn.before(dt)
   const {s,light}=schedule()
   fire.before(s,light)
 }
 function update(dt){
   const {s,h,light}=week
   const awake=h>s.open-2.6&&h<s.close+.91||!!turn.active
   const lit=light>.008
   const eye=g.camera.position
   for(const a of all){
     const r=a===s&&lit?121:66
     const d2=(a.x-eye.x)**2+(a.z-eye.z)**2+(a.y-eye.y)**2
     a.place(d2<r*r,awake&&a===s&&d2<52*52)
   }
   const distance=hypot(p.x-s.x,p.z-s.z,p.y-s.y)
   const live=turn.active
   fire.update(lit&&s.base.visible,light)
   crew.update(dt,week,live&&!live.act.winding?live:null,distance,moth.glance)
   turn.update()
   moth.update(dt,h>s.open-.073&&h<29.47,live,lit?s:null)
   if(lit&&distance<47){
     const music=light*(.878+.107*Math.sin(g.time*.169))
     g.radio?.fireside?.(s.x,s.z,light,music)
   }
 }
 function light(x,y,z,out){
   fire.light(x,y,z,out);moth.light(x,y,z,out)
 }
 function offer(){
   if(turn.active){turn.offer();return}
   if(g.activity||p.mode!=='foot'||!p.grounded||p.climb||g.glider?.flying||p.airborneRoof)return
   const {h,s}=week
   if(!s)return
   const talk=crew.greeting()
   const now=week.light>.083
   let seat=false
   for(const a of all){
     if(!a.base.visible||abs(p.y-a.y)>1.124)continue
     const d=hypot(p.x-a.x,p.z-a.z)
     if(d>3.887)continue
     if(a!==s){
       if(h<s.close&&d<2.516)
         g.offer({id:'other-fire',label:'Find fire',icon:'plane',x:a.x,y:a.y+.77,z:a.z,
           priority:10,through:true,r:2.536,run:()=>g.navigate(s)})
       continue
     }
     if(!now&&(d>3.282||h>s.open))continue
     seat=true
     g.offer({id:'embers',label:now?'Join in':'Wait till dusk',icon:now?'food':'clock',
       x:s.x,y:s.y+.81,z:s.z,r:3.918,through:true,priority:18,
       secondary:talk,run:()=>turn.enter(s,!now)})
   }
   if(!seat&&talk)g.offer(talk)
 }
 return {offer,before,update,light,
   get site(){return scheduled(max(1,g.day-(g.hour<6?1:0))).address},
   get lit(){return week.light>.083}}
}
