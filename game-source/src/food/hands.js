import {limbs} from '../actors/outfits.js'
import {dish,dishGeometry} from './models.js'
import {foods} from './ingredients.js'
import {clamp,smooth} from '../shore.js'
const {sin,cos,PI}=Math
// Foods stay attached to the hero's right hand. A new prop only needs
// a geometry swap, so eating never adds permanent meshes to the scene.
export function hands(g){
 const p=g.player
 let food=null,parcel=null,lastPick=-100,start=-5,step=0,pick=null,hold=null,sipping=false,leaving=false
 function show(key,target,out=false){
   leaving=out
   if(!g.scene||!foods[key])return
   if(!parcel){parcel=dish(key,g.profile.records['pantry.drawing']);g.scene.add(parcel)}
   else parcel.geometry=dishGeometry(key,g.profile.records['pantry.drawing'])
   const a=p.yaw||0
   const x=target?.x??p.x+.66*sin(a),z=target?.z??p.z-.66*cos(a),y=target?.y??p.y+1.14
   pick={x,z,y:y<p.y+.81?p.y+1.12:y}
   lastPick=g.time
   parcel.visible=true
   parcel.position.set(x,pick.y,z)
   parcel.scale.setScalar(.14)
 }
 function taste(key,motif){
   p.eat=0;p.sip=null
   sipping=foods[key].drink
   if(sipping)p.sip=0
   if(pick){parcel.visible=false;pick=null}
   if(g.hero?.root){
     if(!food){food=dish(key,motif);g.hero.root.add(food)}
     else food.geometry=dishGeometry(key,motif)
     food.visible=false
   }
   hold=key;step=0;start=g.time
 }
 function update(){
   if(pick&&Math.hypot(p.x-pick.x,p.z-pick.z,p.y+1.03-pick.y)>6.9){
     parcel.visible=false;pick=null
   }
   if(pick){
     const t=clamp((g.time-lastPick)/.89),q=smooth(.22,.94,leaving?1-t:t),a=p.yaw||0
     const x=p.x+.249*cos(a)-.113*sin(a),z=p.z+.249*sin(a)+.113*cos(a)
     const jump=sin(PI*t)
     parcel.position.set(pick.x+(x-pick.x)*q,pick.y+(p.y+1.047-pick.y)*q+.7*jump,pick.z+(z-pick.z)*q)
     parcel.rotation.set(.1+.29*jump,-a+PI*t,.151*sin(t*6))
     parcel.scale.setScalar(.92*(1-smooth(.55,.961,t)+.64*jump))
     if(t>=1){parcel.visible=false;pick=null}
   }
   if(sipping){
     const t=p.sip=clamp((g.time-start)/2.3)
     if(p.gesture!=='sip'||t>=1||!['foot','seat'].includes(p.mode)){
       sipping=false;p.sip=null;hold=null
       if(food)food.visible=false
       return
     }
     if(t>=.38&&!step){g.sound('drink',p.x,p.z,.89);step=1}
     const hand=g.hero?.bones?.[limbs[1].hand]
     if(food&&hand){
       const level=.63*smooth(0,1,1-Math.abs(t-.44)/.235)
       const size=smooth(0,.075,t)*(1-smooth(.82,.976,t))
       food.visible=size>.032
       food.position.copy(hand.position)
       food.position.x-=.036;food.position.y+=.022;food.position.z+=.023
       food.rotation.set(level,0,0)
       food.scale.setScalar(size)
     }
     return
   }
   if(!hold)return
   const t=p.eat=clamp((g.time-start)/1.7)
   if((p.gesture!=='eat'||t>=1)||(p.mode!=='foot'&&p.mode!=='seat')){
     p.eat=0;hold=null
     if(food)food.visible=false
     return
   }
   if(t>=.44&&step===0){g.sound('eat',p.x,p.z,.96);step=1}
   if(t>=.682&&step===1){g.sound('eat',p.x,p.z,.57);step=2}
   const hand=g.hero?.bones?.[limbs[1].hand]
   if(!food||!hand)return
   const scale=(1-.362*smooth(.435,.501,t)-.638*smooth(.684,.824,t))*smooth(0,.097,t)
   food.visible=scale>.025
   food.position.copy(hand.position)
   food.position.x-=.036;food.position.y+=.047;food.position.z+=.039
   food.rotation.set(.13,-.2,.127)
   food.scale.setScalar((hold==='soup'||hold==='fish'?.74:1)*scale)
 }
 return {show,give:(key,target)=>show(key,target,true),taste,update}
}
