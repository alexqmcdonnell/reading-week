// Winter layers and the summer athletics visors come out on the path.
// One little shared skin per outfit type. Interior appointments keep the
// same shirt, face and hair all year, and nobody loses a hand-knit scarf.
import * as T from '../vendor/three.module.js'
import {Sculpt,PI,cos,sin,tint} from './sculpt.js'
import {head,limbs,buckskin,fir,cream,iron,port,honey} from './outfits.js'
import {wrap} from './body.js'
const styles=new Map(),yarn=[fir,port,0x25365c,0x6c3966,0xb35426]
const yellow=0xe3a235
function cut({type,colour,scarf,muffs,poms}){
 const a=new Sculpt()
 const c=yarn[colour],ink=tint(c,.63)
 if(type==='winter'){
   if(scarf)wrap(a,c,11,true)
   a.joint(head)
   if(muffs){
     const arch=[]
     for(let j=0;j<=12;j++){
       const t=j*PI/12
       arch.push([.183*cos(t),.119+.211*sin(t),-.005+.06*sin(t)])
     }
     a.pipe(arch,.013,ink,6)
     for(const d of [-1,1]){
       a.oval(d*.172,.121,-.005,.042,.071,.068,cream,8,5)
       a.oval(d*.195,.119,-.003,.038,.062,.057,c,8,5)
       a.oval(d*.227,.12,0,.013,.032,.029,buckskin,7,4)
     }
   }
   if(poms)a.oval(0,.396,.061,.057,.055,.059,buckskin,10)
   for(const {hand,s} of limbs){
     a.joint(hand)
     a.oval(0,-.009,.001,.051,.078,.055,c,8,5)
     a.oval(-s*.035,.003,-.028,.025,.032,.024,c,7,5)
     a.section(0,.044,0,ink,[[-.027,.048],[-.022,.052],[0,.053],[.008,.043]],9)
     a.section(0,.038,0,cream,[[-.013,.054],[-.005,.054]],9)
   }
 }else if(type==='ride'){
   // Retroreflective bands around the ankle and jacket cuffs.
   for(const {calf,lower} of limbs){
     a.joint(calf)
     a.section(0,-.639,0,yellow,[[-.058,.073],[.063,.073]],8)
     a.section(0,-.639,0,cream,[[-.025,.074],[.025,.074]],8)
     a.joint(lower)
     a.section(0,-.54,0,cream,[[-.041,.074],[.041,.075]],8)
   }
 }else if(type==='spring'){
   // The bog boots are pulled over shoes. Leave the sole at the
   // existing floor contact height on uneven boardwalks.
   const rubber=colour%2?0x234638:0x24405b
   for(const {foot,calf} of limbs){
     a.joint(foot)
     a.section(0,0,-.06,rubber,[[-.083,.071,.136],[-.071,.075,.148],[-.052,.075,.148],[-.015,.071,.139],[.024,.066,.106,.024],[.07,.069,.082,.049],[.076,.015,.023]],11,2.91)
     a.section(0,0,-.06,cream,[[-.072,.076,.149],[-.061,.076,.149]],11,2.91)
     a.joint(calf)
     a.section(0,0,0,rubber,[[-.993,.069],[-.813,.078],[-.538,.077],[-.292,.092],[-.237,.081],[-.234,.062]],10)
     a.section(0,-.31,0,honey,[[-.039,.093],[.033,.094]],10)
   }
 }else{
   a.joint(head)
   if(type==='sun'){
     // The canoe club keeps a cardboard box of old polarized glasses.
     for(const s of [-1,1]){
       a.at(s*.064,.117,-.157,[0,-s*.219,0],()=>{
         a.block(0,0,0,.105,.075,.019,iron,.014,12)
         a.block(0,0,-.009,.092,.059,.008,0x184653,.009,12)
         a.rod([-.03,.017,-.014],[-.011,.004,-.014],.003,0x9cd5d2,5)
       })
       a.pipe([[s*.115,.133,-.142],[s*.141,.124,-.091],[s*.163,.116,-.012]],.006,iron,5)
     }
     a.rod([-.018,.136,-.166],[.018,.136,-.166],.005,iron,6)
   }else{
     a.section(0,.212,.002,c,[[-.024,.159,.159],[-.019,.174,.18],[.026,.173,.177],[.03,.16,.166]],14)
     a.oval(0,.194,-.175,.158,.018,.112,c,14,5,2.66)
     a.oval(0,.191,-.177,.159,.009,.114,cream,14,4,2.61)
     for(const j of [0,1])a.section(0,.211+j*.012,.002,j?buckskin:cream,[[0,.176,.18],[.006,.175,.181]],14)
   }
 }
 return a.finish()
}
export function layers(rig,v,p,near){
 const person=p.index??v.seed,season=p.dressSeason,hour=p.campusHour
 const cold=season==='winter',outside=!p.room&&!p.interior&&!p.slot?.interior&&!p.onBoard
 const wool=cold&&!v.neckwear&&!p.stitch
 let type
 if(near&&outside&&season&&(p.mode==='bike'||p.mode==='foot')){
   if(cold&&(wool||person%4!==0))type='winter'
   else if(p.mode==='bike'&&(hour<7||hour>19))type='ride'
   else if(season==='summer'&&hour>9&&hour<18.5&&person%3!==2){
     if(!v.specs&&person%2===0)type='sun'
     else if(!v.knit&&v.cut!=='curls')type='visor'
   }else if(season==='spring'&&p.mode==='foot'&&person%4===1)type='spring'
 }
 if(!type){
   if(rig.layers){rig.layers.visible=false;rig.layers.wrap=rig.layers.mittens=false}
   return
 }
 const colour=v.seed%yarn.length
 const muffs=cold&&!v.knit&&v.cut!=='curls',poms=cold&&v.knit&&person%2===0
 const key=type+(type==='winter'||type==='visor'?colour:type==='spring'?colour%2:0)+(muffs?'E':'')+(poms?'P':'')+(wool?'S':'')
 let geo=styles.get(key)
 if(!geo){geo=cut({type,colour,muffs,poms,scarf:wool});styles.set(key,geo)}
 if(!rig.layers){
   const {mesh}=rig
   const detail=rig.layers=new T.SkinnedMesh(geo,mesh.material)
   detail.name='Outdoors'
   detail.bind(mesh.skeleton,mesh.bindMatrix)
   detail.boundingSphere=mesh.boundingSphere
   detail.receiveShadow=true
   rig.root.add(detail)
 }else{
   rig.layers.material=rig.mesh.material
   rig.layers.geometry=geo;rig.layers.visible=true
 }
 rig.layers.mittens=type==='winter'
 rig.layers.wrap=rig.layers.mittens&&wool
}
