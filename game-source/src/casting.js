// The bronze at Bellwether is mostly very well behaved.
import {motionCarried} from './casting/motion.js'
import {encore} from './casting/encore.js'
import {nightSchool} from './casting/night.js'
export function casting(g){
 const {player:p}=g
 const voter=motionCarried(g),stage=encore(g),shoal=nightSchool(g)
 const pieces=[voter,stage,shoal]
 let lastTap=null
 function update(dt){
   const tap=g.bellTap
   const struck=tap&&tap!==lastTap&&g.time-tap.time<.17
   lastTap=tap
   // Photographs don't scare them off. A frozen player can't take any
   // new steps on stage, but the performance continues for the lens.
   const open=!g.menu&&(!g.activity||g.activity.id==='photos')&&!g.cinema&&!g.fly
   for(const s of pieces){
     const d=Math.hypot(s.x-p.x,s.y-p.y,s.z-p.z)
     s.update(dt,d,open,open&&!g.activity&&struck?tap:null)
   }
 }
 function photo(consider){
   // The Loon only runs the story if there is photographic evidence.
   if(voter.phase!=='still'&&voter.phase!=='wake'){
     const b=voter.voter.position
     consider(b.x,b.y+.61,b.z,'castVote','The Abstention',16,49,3.77)
   }
   if(stage.phase==='finale')consider(stage.x,stage.y+2.74,stage.z,'castEncore','The Understudy',17,55,4.11)
   const fish=shoal.fish.position
   if(shoal.phase!=='still'&&shoal.phase!=='wake'&&fish.y>.068)
     consider(fish.x,fish.y,fish.z,'castClass','Field Trip',19,52,4.21)
 }
 return {pieces,update,photo,get ready(){return pieces.some(s=>s.ready)}}
}
