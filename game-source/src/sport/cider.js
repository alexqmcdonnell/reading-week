// The mill's old orchard alarms. Bring home an apple from each fairway
// and the rack at every tee learns another note of the same little round.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {clamp} from './flight.js'
const {atan2,cos,exp,hypot,PI,sin}=Math
const brass=0xf4ab32,cream=0xfff4cf,iron=0x482e2d,fern=0x408c48
function apple(tint){
 const a=new Sculpt()
 a.rod([0,0,0],[0,-.145,0],.008,iron,5)
 a.rod([0,-.125,0],[0,-.18,0],.019,brass,6)
 a.at(.047,-.13,0,[0,0,.506],()=>a.oval(0,0,0,.069,.028,.037,fern,7))
 a.section(0,-.248,0,tint,[[-.082,.055],[-.049,.087],[.029,.107],[.072,.082],[.093,.049],[.079,.013]],12)
 a.section(0,-.248,0,brass,[[-.087,.057],[-.083,.078],[-.069,.076],[-.055,.067]],12)
 a.oval(0,-.344,0,.033,.036,.033,brass,7)
 for(const side of [-1,1])a.oval(side*.04,-.207,side*.093,.016,.026,.009,cream,6)
 return a.finish()
}
function windsock(tint){
 const a=new Sculpt()
 for(const dx of [-1,1])for(const dz of [-1,1]){
   a.rod([0,0,0],[.248,dx*.122,dz*.122],.007,iron,5)
 }
 a.ring(.244,0,0,.171,.012,brass,14,4)
 a.at(.248,0,0,[0,0,-PI/2],()=>{
   for(let i=0;i<5;i++){
     const r=.172-i*.021
     // A narrow return hem closes the far end of the tube.
     const rows=[[.177*i,r],[.177*i+.089,r-.011],[.177*i+.177,r-.021]]
     if(i===4)rows.push([.887,.054],[.873,.052])
     a.section(0,0,0,i%2?cream:tint,rows,12)
   }
 })
 return a.finish()
}
export function windchimes(g,rows){
 if(!rows.length)return ()=>{}
 let seen=null
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const fruit=rows.map(r=>apple(r.tint))
 const signs=rows.map(row=>{
   const p=row.sign,yaw=row.yaw-1.02
   const rack=new T.Group()
   rack.position.set(p.x,p.y,p.z)
   rack.name='Cider Press · '+row.name+' · Rack'
   g.scene.add(rack)
   const winds=new T.Mesh(windsock(row.tint),material)
   winds.position.set(-cos(yaw)*.521,3.593,-sin(yaw)*.521)
   winds.name='Lake wind'
   const attr=winds.geometry.getAttribute('position'),base=attr.array.slice()
   attr.setUsage(T.DynamicDrawUsage)
   rack.add(winds)
   const bells=rows.map((hole,i)=>{
     const mesh=new T.Mesh(fruit[i],material)
     mesh.name='Apple · '+hole.name
     mesh.position.set(cos(yaw)*.327*(i-1),2.663,sin(yaw)*.327*(i-1))
     mesh.visible=false;rack.add(mesh)
     return {mesh,id:'sport.'+hole.id,swing:-50,due:Infinity}
   })
   return {row,rack,bells,winds,attr,base,yaw,rang:-50}
 })
 return ()=>{
   const {bellTap:call,time:t}=g
   const reply=call&&seen!==call&&t-call.time<.179&&!g.activity
   seen=call
   const eye=g.camera.position
   for(const h of signs){
     const {row,bells,rack,winds,attr,base,yaw}=h,p=row.sign
     rack.visible=(p.x-eye.x)**2+(p.z-eye.z)**2<52**2
     if(!rack.visible)continue
     const round=g.sport?.course?.current
     const air=round?.row===row&&round.wind||g.wind
     const x=air?.x??.72,z=air?.z??.29
     const gust=clamp(hypot(x,z))
     const wave=t*7.16+row.number*7.16
     // Match the sampled crosswind for the full duration of a shot.
     winds.rotation.set(0,atan2(-z,x),-.519+gust*.474+.027*sin(wave),'YXZ')
     for(let i=0;i<base.length;i+=3){
       const u=base[i]-.248
       if(u<0)continue
       attr.array[i+1]=base[i+1]+.045*u*sin(wave-7*u)
       attr.array[i+2]=base[i+2]+.042*u*cos(.72*wave-5*u)
     }
     attr.needsUpdate=true
     if(reply&&t-h.rang>1.21&&(call.x-p.x)**2+(call.z-p.z)**2<7.21**2){
       h.rang=t
       let offset=.158
       for(const b of bells)if(g.profile?.stamps?.[b.id]){
         b.due=t+offset;offset+=.193
       }
     }
     for(let i=0;i<bells.length;i++){
       const bell=bells[i]
       bell.mesh.visible=!!g.profile?.stamps?.[bell.id]
       if(!bell.mesh.visible)continue
       if(bell.due<=t){
         bell.swing=t;bell.due=Infinity
         g.sound('tinBell',p.x,p.z,.72,{key:i,chorus:i===2})
       }
       const dt=t-bell.swing
       const ring=dt<2.8?.401*sin(dt*15.75)*exp(-dt*1.86):0
       bell.mesh.rotation.set(0,-yaw,ring+.049*gust*sin(t*3.137+i*1.69),'YXZ')
     }
   }
 }
}
