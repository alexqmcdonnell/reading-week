// All four workshop upgrades share the loan bike's existing animation rig.
// The selected piece appears in the co-op before the student pays for it.
import * as T from '../vendor/three.module.js'
import {Sculpt,clamp,cos,sin,tau} from './sculpt.js'
const frame=0,fork=1,front=2,rear=3,hammer=8,saddle=9,coil=10
const smoke=0x282a37,black=0x161921,tan=0xc48a52,white=0xfff2db,red=0xab2c32,
  brass=0xe6a636,amber=0xf9bd40,copper=0xb76135,steel=0xbcceca,navy=0x24556a,leather=0x763e26
const gallery=new Map()
function treads(a){
 for(const wheel of [front,rear]){
   a.joint(wheel)
   // Gum walls split by a red pinstripe. The angular lugs have a slick
   // central strip so the rolling radius is unchanged at ground contact.
   for(const s of [-1,1]){
     a.ring(.0237*s,0,0,.3154,.0099,tan,52,4,0,tau,.413)
     a.ring(.0269*s,0,0,.313,.0022,red,52,4,0,tau,.697)
     a.ring(.0232*s,0,0,.324,.0054,black,52,4,0,tau,.568)
     for(let i=0;i<39;i++){
       const theta=tau*(i+(s>0?.46:0))/39
       const polar=(x,r,u)=>[x*s,r*cos(theta+u),r*sin(theta+u)]
       a.pipe([polar(.005,.342,0),polar(.018,.337,.016),polar(.025,.329,.036)],.0046,i%4===0?0x383c48:black,4)
     }
   }
 }
}
function touring(a){
 a.joint(rear)
 const axle=(x,dx,r,c,n=18)=>a.rod([x,0,0],[dx,0,0],r,c,n,r,true)
 axle(-.045,.045,.054,brass)
 axle(-.024,.024,.059,navy)
 for(const s of [-1,1]){
   axle(.025*s,.043*s,.066,brass)
   axle(.042*s,.048*s,.063,navy)
   a.ring(.033*s,0,0,.065,.0031,white,18,5)
   a.ring(.049*s,0,0,.061,.0034,steel,20,5)
   a.ring(.049*s,0,0,.038,.004,brass,20,5)
   for(let j=0;j<8;j++){
     const t=tau*j/8
     a.oval(.05*s,.05*cos(t),.05*sin(t),.003,.0045,.0045,white,6,4)
   }
 }
 // A copper keeper follows the line of the chain guard.
 a.joint(frame)
 a.block(.097,.382,.318,.007,.009,.413,copper,.003,5)
 a.rod([-.063,.345,.566],[-.068,.345,.566],.023,brass,8,.023,true)
}
function springs(a){
 for(const s of [-1,1]){
   const x=s*.065
   a.joint(frame)
   a.pipe([[s*.012,.843,.184],[s*.039,.842,.219],[x,.851,.257],[x,.855,.282]],.007,steel,7)
   a.rod([x,.849,.269],[x,.859,.269],.029,smoke,10,.029,true)
   // A cold-rolled coil beneath each side of the leather saddle.
   a.joint(coil)
   const line=[]
   for(let j=0;j<=52;j++){
     const k=j/52,u=k*tau*5.11
     line.push([x+.021*cos(u),.073*k,.269+.021*sin(u)])
   }
   a.pipe(line,.0043,copper,5)
   a.rod([x,0,.269],[x,.073,.269],.009,steel,8)
   a.joint(saddle)
   a.rod([x,.921,.269],[x,.934,.269],.029,black,10,.029,true)
   a.rod([x,.924,.269],[x,.929,.269],.031,amber,10,.031)
 }
 a.joint(saddle)
 a.oval(0,.969,.261,.106,.039,.113,leather,18,7)
 for(let j=0;j<5;j++){
   const t=(j-2)*.393
   a.oval(.108*sin(t),.966,.262+.111*cos(t),.004,.004,.0045,brass,6,4)
 }
}
function ding(a){
 a.joint(fork)
 function bell(x,y,z,k,c){
   a.at(x,y-.75,z+.482,null,()=>{
     const profile=[[-.036,.044],[-.03,.051],[-.023,.051],[-.019,.047],[.008,.046],[.028,.037],[.04,.02],[.044,.006],[.044,0]]
     a.section(0,0,0,c,profile.map(([v,r])=>[v*k,r*k]),20)
     a.section(0,0,0,red,[[-.026*k,.052*k],[-.019*k,.052*k]],20)
     a.section(0,0,0,white,[[-.017*k,.048*k],[-.013*k,.048*k]],20)
     a.oval(0,.046*k,0,.012*k,.007*k,.012*k,black,9,5)
     a.rod([0,-.07*k,0],[0,0,0],.012,smoke,7)
   })
 }
 bell(.187,1.115,-.493,1,amber)
 bell(.093,1.112,-.519,.746,copper)
 a.rod([.078,.324,-.036],[.181,.326,-.014],.014,brass,8)
 a.joint(hammer)
 a.rod([.006,.01,.006],[.014,.046,.013],.005,smoke,5)
 a.oval(.013,.044,.013,.011,.013,.011,brass,8,5)
}
function build(mask){
 let g=gallery.get(mask)
 if(g)return g
 const a=new Sculpt()
 if(mask&1)treads(a)
 if(mask&2)touring(a)
 if(mask&4)springs(a)
 if(mask&8)ding(a)
 g=a.finish();gallery.set(mask,g)
 return g
}
function inventory(p){
 const gear=p.upgrades,show=p.preview
 return (gear?.treads||show==='treads'?1:0)|(gear?.hub||show==='hub'?2:0)|
   (gear?.spring||show==='spring'?4:0)|(gear?.bell||show==='bell'?8:0)
}
export function fit(rig,p){
 const mask=(p.distance??0)<21?inventory(p):0
 const base=rig.mesh
 if(mask!==rig.parts){
   rig.parts=mask
   if(mask){
     const geo=build(mask)
     if(!rig.fittings){
       const extras=rig.fittings=new T.SkinnedMesh(geo,base.material)
       extras.name='Rubber Side Down · workshop'
       extras.bind(base.skeleton,base.bindMatrix)
       extras.boundingSphere=base.boundingSphere
       extras.boundingBox=base.boundingBox
       rig.root.add(extras)
     }
     rig.fittings.geometry=geo
     rig.fittings.visible=true
   }else if(rig.fittings)rig.fittings.visible=false
 }
 if(rig.fittings?.visible){
   rig.fittings.material=base.material
   rig.fittings.castShadow=base.castShadow
   rig.fittings.receiveShadow=base.receiveShadow
 }
 const load=mask&4?clamp(.796*(p.pump||0)+.626*(p.touchdown||0)):0
 rig.bones[saddle].position.y=-.024*load
 rig.bones[coil].position.y=.851
 rig.bones[coil].scale.y=1-.328*load
}
