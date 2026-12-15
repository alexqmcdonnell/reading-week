// The island's ground flora as small faceted models, one per species
// and two levels of detail each. A species with no model yet keeps its
// painted card, so the meadow is whole at every stage of planting.
import {Batch} from '../light.js'
import {kit} from './kit.js'
import {plantMaterial} from './shader.js'
import grasses from './grasses.js'
import flowers from './flowers.js'
import ferns from './ferns.js'
import shrubs from './shrubs.js'
// k is the old atlas tile (row*4+col) and still travels in sprout.w.
// Each entry: {name, build(K,lod), near?} where lod 0 is the close
// model and 1 the distant one; `near` stretches the switch distance
// for a species big enough to be read from further off.
export const species={...grasses,...flowers,...ferns,...shrubs}
export const NEAR=0,FAR=1
export function model(k,lod){
  const K=kit(7919+k*131)
  species[k].build(K,lod)
  return K.finish()
}
// Metres at which the close model hands over, by quality setting.
const handover=[8,16,22]
export function plantBatches(g,U,brush,cards){
  const material=plantMaterial(U,brush)
  const swap=handover[g.quality??1]
  const slots=[],all=[]
  for(const key of Object.keys(species)){
    const k=Number(key),s=species[k]
    const reach=swap*(s.near??1)
    const make=lod=>{
      const b=new Batch(g,model(k,lod),material,lod?256:64,null,'Flora '+k+(lod?' far ':' near ')+(s.name||''))
      all.push(b)
      return b
    }
    slots[k]={near:make(NEAR),far:make(FAR),reach2:reach*reach}
  }
  const flora={
    material,slots,cards,
    // Set true to see every plant as its old card again.
    flat:false,
    // The same record the card batch takes, plus the squared distance
    // from the eye that decides which model stands in.
    write(x,y,z,k,R,G,B,dark,u,v,h,size,away=0){
      const s=slots[k]
      const batch=!s||flora.flat?cards:away<s.reach2?s.near:s.far
      batch.write(x,y,z,k,R,G,B,dark,u,v,h,size)
    },
    apply(){
      for(const b of all)b.apply()
      cards.apply()
    }
  }
  return flora
}
