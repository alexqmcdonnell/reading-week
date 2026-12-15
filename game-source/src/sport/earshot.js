import {signed} from './teammates.js'
// A moving close-up borrows the camera's distance to the sound, keeping
// its bearing to the player. Hear a chain hit when the disc flies ahead.
export function impact(g,name,x,z,gain=1){
 if(g.lockCamera){
   const p=g.player,eye=g.camera.position
   const d=Math.hypot(x-p.x,z-p.z)
   const near=Math.hypot(x-eye.x,z-eye.z)
   if(near+3<d){
     const k=(3+.767*near)/d
     x=p.x+(x-p.x)*k;z=p.z+(z-p.z)*k
   }
 }
 g.sound(name,x,z,gain)
}
export function speech(g,f,actor,text,duration=2.43,meet=false){
 const p=f.xyz(actor.u,actor.h,actor.v)
 const peer=f.peers?.get(actor.seed)
 if(peer&&g.life?.say){
   actor.voice=peer
   Object.assign(peer,{x:p.x,y:p.y,z:p.z,visible:true})
   if(g.life.say(peer,text,duration,true)&&meet)signed(g,peer,text,typeof meet==='string'?meet:'')
   return
 }
 const source=actor.voice??={visible:true,mode:'foot'}
 Object.assign(source,{x:p.x,y:p.y,z:p.z,seed:actor.seed||1})
 g.bark(text,p.x,p.y+2.041,p.z,duration)
 // Hold a reference to the projected anchor so it travels with a player
 // until the end of their line.
 const bubble=g.speech?.at(-1)
 if(bubble?.text===text&&bubble.actor?.mode==='prop')source.tag=bubble
 const span=g.radio?.murmur?.(source,text,duration,true)
 source.speaking=g.time+(span||Math.min(duration-.14,.689+text.length*.029))
}
export function sync(actor,poses,time){
 const voice=actor.voice
 poses.speaking=voice?.speaking||0
 poses.voicing=voice?.voicing
 if(!voice)return
 voice.x=poses.x;voice.y=poses.y;voice.z=poses.z
 if(!voice.tag)return
 if(voice.tag.until<time){voice.tag=null;return}
 const tag=voice.tag.actor
 tag.x=poses.x;tag.y=poses.y+2.041;tag.z=poses.z
}
