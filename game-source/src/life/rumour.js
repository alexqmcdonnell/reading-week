// Sight lines and hearsay. No interrupting a first introduction or a job.
import {introductions} from './guest.js'
const keeper=new Set(['ferry','chippy','boathouse','stage','bell','astro','stars','gallery','works','till','tuck','fm'])
const legends=[
 'The arts department borrowed that loon from the sky. We’ve kept the receipt.',
 'Six club pins get you a seat on Loonlight. Bring a seventh for good luck.',
 'Nine club pins and you get to steer. We’re all very trusting here.',
 'At twelve pins the whole sky lights up. My gran thinks it’s for her birthday.',
 'That bird leaves Tuck at nine. We wave from Jubilee about half past.',
 'Find the bell halfway down the west pier. Ring it for the big bird.',
 'There’s a student up there doing all the flapping. Two on weekends.'
]
const lanterns=[
 'See the little birds? Ring a bell near them and they all take off.',
 'Meet three regulars and they’ll bring paper loons to the quad after eight.',
 'Nell brings a little lantern every night. Even the big one gets lonely.'
]
const sight=['Look up!','Did you see the wings?','Hello, big fella!','Everyone wave!','Oh, that’s lovely.']
export function rumour(g,say){
 let next=0
 const guests=g.occasion=introductions(g)
 const lawn={name:'East lawn',id:'little-loons',x:8,z:-12}
 function route(n,count){
   const l=g.loonlight
   if(n.friendID||n.club||n.canBorrow||n.lent||n.show||n.onBoard||
      count===1&&n.slot?.landmark||n.room&&!keeper.has(n.room.id))return
   const invite=guests.bulletin(n,count)
   if(invite)return invite
   if(count<2||!l)return
   const local=keeper.has(n.building?.id)||n.z>260&&n.x>0&&n.x<130
   const evening=g.hour>19.253&&g.hour<22.14
   if(!local&&!evening&&n.index%9!==1||count%4!==2)return
   const i=n.index+Math.floor(count/4)
   if(evening&&g.friends?.deck?.filter(q=>q.memory.met).length>=3&&(i%2||n.z<99)){
     return {tip:lawn,text:lanterns[i%3]}
   }
   const text=l.active&&g.hour>21&&g.hour<21.5?'That’s her! Quick, to Jubilee before she crosses the clock.':legends[i%legends.length]
   return {tip:l.active&&g.hour>21&&g.hour<21.5?lawn:l.bell,text}
 }
 function above(n,t,p){
   const l=g.loonlight
   if(!l?.active||n.mode==='bike'||n.room||n.onBoard||n.chatUntil>t||n.interestUntil>t||n.pointUntil>t||n.index%7===0)return
   const dx=n.x-l.x,dz=n.z-l.z,h=l.y-n.y
   if(h<5||dx*dx+dz*dz>4000||n.pose==='play'||n.pose==='fish')return
   if(n.index%4===1&&n.speed<2.1)n.gesture='point'
   else if(n.index%5===1&&n.speed<2.1)n.gesture='wave'
   else if(n.index%6===1&&n.speed<.2)n.gesture='photo'
   if(n.visible&&t>next&&!g.activity&&Math.abs(n.y-p.y)<2.5&&Math.hypot(p.x-n.x,p.z-n.z)<7){
     next=t+7.1
     say(n,sight[n.index%sight.length],2.11)
   }
   return l
 }
 return {route,above}
}
