// Clip-on blades from the outdoor cupboard. The buckskin ankle loops
// go over the player's own footwear, so costume changes still show.
import * as T from '../vendor/three.module.js'
import {limbs} from '../actors/outfits.js'
import {model} from '../fieldwork/art.js'
const sole=0x26314a,ice=0xf2faf6,brass=0xd1934e,silver=0xa8c7db
function blades(m,colour,detail=true){
  m.block(0,-.084,-.054,.14,.026,.293,sole,.013,10,2.81)
  for(const z of [-.139,.028]){
    m.block(0,-.11,z,.03,.051,.051,silver,.007,6)
    m.block(0,-.097,z,.076,.015,.083,ice,.004,8)
  }
  m.block(0,-.134,-.044,.019,.027,.299,silver,.006,6)
  m.block(0,-.146,-.044,.02,.01,.287,ice,.003,6)
  m.rod([0,-.134,-.18],[0,-.101,-.225],.012,silver,6)
  if(!detail)return
  for(const [z,y] of [[-.097,-.015],[.009,.004]]){
    m.pipe([[-.074,-.081,z+.01],[-.073,y,z],[-.047,y+.019,z],[.047,y+.019,z],[.073,y,z],[.074,-.081,z+.01]],.011,colour,7)
    for(const side of [-1,1]){
      m.block(side*.077,y-.021,z,.018,.041,.055,brass,.005,8)
      m.block(side*.086,y-.019,z,.008,.017,.034,sole,.001,6)
    }
  }
}
export function pair(rig,colour){
 const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.256,roughness:.428,emissive:0x131521})
 const fitted=limbs.map(({foot})=>{
   const boot=model(rig.bones[foot],m=>blades(m,colour),mat)
   boot.castShadow=boot.receiveShadow=true
   return boot
 })
 return show=>{for(const mesh of fitted)mesh.visible=show}
}
export function loans(m){
 for(const s of [-1,1]){
   m.at(.2475+s*.094,.749,.043,[.02,3.171+s*.157,0],()=>{
     blades(m,0xffb841)
     m.pipe([[-.055,.019,-.104],[-.022,.112,-.046],[.039,.109,.017],[.051,.02,.013]],.008,0xb93138,6)
     m.oval(.021,.112,-.004,.021,.018,.017,brass,7)
   })
 }
}
export function spare(m,x,y,z,yaw,colour){
 m.at(x,y,z,[.068,yaw,.054],()=>{
   blades(m,colour,false)
   m.section(0,0,-.061,colour,[[-.076,.065,.131],[-.064,.071,.142],[-.039,.07,.139],[.013,.06,.092,.028],[.044,.061,.068,.047],[.126,.064,.067,.051],[.135,.051,.053,.051],[.089,0,0,.051,0,.23]],8,2.67)
   m.section(0,.098,-.01,ice,[[0,.065,.068],[.019,.067,.068]],8,2.83)
   for(let i=0;i<5;i++){
     const t=i/4,y=.128*t-.04,z=-.183+.11*Math.sin(t*1.623)
     m.rod([-.034,y,z],[.032,y+.011,z],.006,ice,5)
   }
 })
}

