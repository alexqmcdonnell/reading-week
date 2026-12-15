import {attend} from './actors/attention.js'
import {sampled} from './actors/sampling.js'
import {cast,boneCount,outfits} from './actors/outfits.js'
import {displayPins} from './actors/merit.js'
import {skin} from './actors/sculpt.js'
import {sculptPerson} from './actors/body.js'
import {equipment} from './actors/equipment.js'
import {umbrella} from './actors/umbrella.js'
import {accessory} from './actors/belongings.js'
import {layers} from './actors/layers.js'
import {livery,workwear} from './actors/aprons.js'
import {colours} from './actors/colours.js'
import {spirit} from './actors/spirit.js'
import {embroidery,knitting} from './actors/embroidery.js'
import {heroLight} from './actors/lamplight.js'
import {pose} from './actors/pose.js'
import {diving} from './actors/diving.js'

const templates=new Map()
const bodyLevel=distance=>distance<9?0:distance<29?1:2
// Schedule one shape ahead of approaching guests. This never creates a
// skeleton, lights, textures, GPU attributes or a renderable.
export function warmActor(seed,distance=16){
 const id=Math.abs(seed|0)%48,lod=bodyLevel(distance)
 if(templates.has(id+':'+lod))return false
 baked(cast(id,false),lod)
 return true
}
function baked(v,lod){
 const key=(v.hero?'P'+(v.id||0):v.seed)+':'+lod
 if(!templates.has(key))templates.set(key,sculptPerson(v,lod))
 return templates.get(key)
}
export function actor(seed=0,hero=false){
 const v=cast(hero?0:Math.abs(seed|0)%48,hero)
 if(hero)Object.assign(v,outfits[0])
 let lod=hero?0:2
 const rig=skin(baked(v,lod),boneCount,'cloth',!hero)
 rig.hero=hero
 if(hero)rig.attend=(g,dt)=>attend(rig,g,dt)
 const light=hero?heroLight(rig):null
 rig.root.name=hero?'Reading Week':'Bellwether '+v.seed
 rig.setGeometry(rig.mesh.geometry,lod===0)
 function update(p,dt=.016,time=0){
   if(hero){
     const outfit=outfits[p.outfit|0]||outfits[0]
     if(v.id!==outfit.id){
       Object.assign(v,outfit)
       rig.setGeometry(baked(v,0),true)
     }
     displayPins(rig,p.badges)
     colours(rig,p,dt,time)
     equipment(rig,p)
   }
   const distance=p.distance??(hero?1:18)
   const next=hero?0:bodyLevel(distance)
   if(next!==lod){lod=next;rig.setGeometry(baked(v,lod),lod===0)}
   const lit=!!(p.slot?.interior||p.interior||p.surface==='indoor'||p.lanternLight)
   if(light)light.update(p,lit,dt)
   else rig.setLamp(lit,p.streetlight)
   if(hero||p.stitch||rig.wool)embroidery(rig,p.stitch,!v.neckwear,hero||lod<2)
   if(!hero&&(p.dressSeason||rig.layers))layers(rig,v,p,distance<17)
   const job=!hero&&distance<15&&livery(p)
   if(job||rig.apron)workwear(rig,job,v)
   if(hero||lod===0||rig.spirit)spirit(rig,v,p,lod===0,job)
   if(!hero)sampled(rig.mesh,distance>35)
   const hands=!hero&&(p.needlework||rig.needles)&&knitting(rig,p,time,distance<14)
   pose(rig,v,p,dt,time)
   if(hands){p.holdLeft=null;p.holdRight=null}
   if(hero&&(p.diveKit>.001||rig.dive?.active||p.flyingFins&&time-p.flyingAt<.95))diving(rig,p,time)
   accessory(rig,p,time)
   if(p.umbrella||rig.rain)umbrella(rig,p,time)
 }
 const original=rig.dispose
 rig.dispose=()=>{rig.dive?.dispose();rig.needles?.dispose();light?.dispose();rig.wool?.geometry.dispose();rig.spirit?.geometry.dispose();rig.pins?.geometry.dispose();rig.rain?.dispose();original()}
 return Object.assign(rig,{update,appearance:v})
}

export {shoeAnchor} from './actors/pose.js'

export {outfits} from './actors/outfits.js'
export {pinNames} from './actors/merit.js'
