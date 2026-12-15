// Our end of the board. Use the same banding and cycling gloves as
// the full-size figure. The elbows stay put when the wrists bank.
import * as T from '../../vendor/three.module.js'
import {navy,honey,cream,outfits} from '../../actors/outfits.js'
import {tint} from '../../actors/sculpt.js'
import {smooth} from '../../shore.js'
const {abs,PI}=Math
const forward=new T.Vector3(0,0,1)
export function sleeves(kit,tray,b){
 const v=b.uniform||outfits[0],skin=v.skin||0xd89161
 const shadow=tint(navy,.578),rib=v.uniform?v.trim:tint(v.sleeve,.659)
 const arms=[]
 for(const sign of [-1,1]){
   const cuff=new T.Group()
   tray.add(cuff)
   // Fingers curl over the handle, thumbs point inwards.
   kit.make(m=>{
     m.oval(0,.039,.054,.084,.061,.114,navy,13,9)
     m.oval(.003*sign,.052,.005,.088,.047,.059,navy,12,7)
     m.oval(-.069*sign,.02,.041,.035,.042,.081,shadow,11,7)
     m.oval(-.074*sign,.008,.019,.028,.027,.061,skin,9,6)
     for(let i=0;i<4;i++){
       const x=.039*(i-1.5)*sign,k=.006*abs(i-1.5)
       m.oval(x,.053-k,-.033,.021,.029,.044,shadow,10,6)
       m.oval(x,.03-k,-.046,.019,.031,.024,skin,10,6)
       m.oval(x,.001,-.033,.019,.022,.031,skin,10,6)
     }
     for(let i=0;i<3;i++)m.rod([-.047,.096,.056-.016*i],[.049,.096,.056-.016*i],.0035,i===1?v.coat:cream,6)
     m.rod([0,.034,.098],[0,.041,.18],.077,navy,11,.094)
   },cuff)
   const sleeve=kit.make(m=>{
     m.at(0,0,0,[PI/2,0,0],()=>{
       m.section(0,0,0,rib,[[0,0],[.009,.097],[.025,.116],[.147,.127],[.178,.126]],18)
       if(v.uniform)for(let i=0;i<2;i++){
         m.section(0,.063+.051*i,0,i?cream:honey,[[0,.126+i*.002],[.026,.128+i*.002]],18)
       }
       m.section(0,0,0,v.sleeve,[[.146,.133],[.175,.147],[.286,.159],[.318,.153],[.36,.16],[.589,.173],[.611,.168],[.73,.176],[.913,.175],[1.84,.24]],16)
       for(let i=0;i<4;i++)m.rod([sign*.143,.213+i*.09,-.008],[sign*(.147+i*.004),.275+i*.09,-.009],.006,tint(v.sleeve,.73),6)
     })
   })
   const anchor=new T.Vector3(),axis=new T.Vector3()
   arms.push(t=>{
     const pull=b.motion?0:1-smooth(.206,.669,t)
     cuff.position.set(sign*.47,.073+.044*pull,.767+.392*pull)
     anchor.set(0,.034,.147).add(cuff.position)
     anchor.applyQuaternion(tray.quaternion).add(tray.position)
     sleeve.position.copy(anchor)
     axis.set(sign*.96,.214,1.88).sub(anchor).normalize()
     sleeve.quaternion.setFromUnitVectors(forward,axis)
   })
 }
 return t=>{for(const arm of arms)arm(t)}
}
