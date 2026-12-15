import {grade,needed} from './journal.js'
// Work from academic credit. A student returning with an old exercise book
// gets the same privileges as one who just did the practical this morning.
export const third=needed(3)
export const trained=(g,k)=>(g?.profile?.xp?.[k]||0)>=third
export function skillLine(k,pr){
 const course=grade(pr.xp[k])
 const perk={
   pedal:'A faster bike',
   paddle:'A stronger paddle stroke',
   hike:'Longer strides',
   art:'Your Wren map on a sail',
   social:'Ring twice to start a wave',
   kitchen:'Two helpings from one recipe',
   photo:'A 6× field lens',
   sport:'More reach and spring',
   wild:'Bell in the woods',
   jump:'More lift at takeoff',
   sky:'Longer glides at night',
   music:'Tap out a tune on your bell'
 }
 if(course<2||!perk[k])return ''
 if(k==='photo'&&!pr.gear?.lens)return (course===2?'4×':'6×')+' lens waiting at The Press Box'
 if(course===2)return 'At 3 · '+perk[k]
 return perk[k]
}

