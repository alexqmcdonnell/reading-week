import * as T from '../vendor/three.module.js'
import {Boards,colours as C,PI,TAU,sin,cos,distance,atan2,mix,smooth,V} from './kit.js'
import {fenders} from './fenders.js'
import {routes} from './route.js'
import {crest} from './sloop.js'
import {schoolSail} from './at-sea.js'

// Beyond the near-shore current, the school's sailing fleet works a
// long circuit visible from the bluffs and through the gaps in the trees.
function sloop(){
 const f=new Boards()
 const sections=[[-5.72,.027,1.452],[-3.48,1.484,1.216],[-.61,1.871,1.176],[2.56,1.767,1.226],[4.728,1.154,1.319]]
 const shell=([z,x,y],s)=>{
   return [[x*s*.643,-.184,z],[x*s*.831,.298,z],[x*s,.91*y,z],[x*s,y,z]]
 }
 for(let j=1;j<sections.length;j++){
   const a=sections[j-1],b=sections[j]
   for(const s of [-1,1]){
     const m=shell(a,s),n=shell(b,s)
     for(let i=0;i<3;i++){
       f.quad(m[i],n[i],n[i+1],m[i+1],[C.rust,C.night,C.ivory][i])
     }
   }
   f.quad(shell(a,-1)[3],shell(b,-1)[3],shell(b,1)[3],shell(a,1)[3],C.light)
 }
 const stern=sections.at(-1)
 f.quad(shell(stern,-1)[0],shell(stern,1)[0],shell(stern,1)[3],shell(stern,-1)[3],C.green)
 for(const s of [-1,1]){
   f.quad([s*1.16,1.13,-1.65],[s*1.16,1.13,2.63],[s*.871,2.029,2.26],[s*.871,2.029,-1.44],C.ivory)
   f.quad([s*1.044,1.679,-1.36],[s*1.044,1.679,1.93],[s*.951,1.889,1.844],[s*.951,1.889,-1.36],C.night)
   f.quad([s*.081,1.24,-.719],[s*.081,1.24,-.521],[s*.072,14.6,-.521],[s*.072,14.6,-.719],C.silver)
 }
 f.quad([-.871,2.029,-1.44],[.871,2.029,-1.44],[.871,2.029,2.26],[-.871,2.029,2.26],C.ivory)
 f.quad([-.099,1.19,-.665],[.099,1.19,-.665],[.087,14.66,-.665],[-.087,14.66,-.665],C.coal)
 for(const main of [true,false]){
   const at=(x,y)=>{
     const width=(1-y)*(main?5.104:-4.34)
     return [(main?1:-1)*(1-y)*(.841*sin(PI*x)+x*1.369),mix(main?2.627:1.687,main?14.311:12.42,y),-.621+x*width]
   }
   const rows=[0,.093,.327,.389,.537,.59,.791,1]
   for(let j=0;j<rows.length-1;j++){
     const a=rows[j],b=rows[j+1]
     const hue=main?j===2?C.rust:j===4?C.honey:C.ivory:j===0?C.green:C.milk
     for(let k=0;k<6;k++){
       const x=k/6,u=(k+1)/6
       f.quad(at(x,a),at(u,a),at(u,b),at(x,b),hue)
     }
   }
 }
 f.quad([0,14.155,-.594],[1.423,14.124,.927],[1.438,14.401,1.046],[0,14.797,-.606],C.rust)
 const h=f.mesh('Class of 67',new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 return h
}
export function fleet(g,water){
 const count=17,template=sloop(),craft=new T.InstancedMesh(template.geometry,template.material,count)
 craft.frustumCulled=false
 craft.instanceMatrix.setUsage(T.DynamicDrawUsage)
 craft.name='Saturday sailing school'
 g.scene.add(craft)
 const paths=routes()
 const boats=Array.from({length:count},(_,j)=>{
   const i=(j-1)%paths.length
   const cruise=3.597+.734*cos(i*2.718+.47)
   const moored=j===0
   const fraction=(i*.381+(j>paths.length?.5:0))%1
   const dir=(i%2?1:-1)
   return {...crest(j),i,u:fraction,scale:1,x:40.12,z:354.526,y:0,yaw:PI+.144,
     pitch:0,roll:0,cruise,speed:moored?0:cruise,phase:TAU*j/count,
     rate:moored?0:dir*cruise/paths[i].getLength(),path:paths[i],dir}
 })
 const team=schoolSail(g,water,boats)
 const local=new T.Object3D(),at=V(),ahead=V(),paint=new T.Color()
 function before(dt){
   team.reset()
   for(const b of boats){
     if(!b.q&&!b.chart&&b.path){
       const hold=!g.activity&&distance(g.player,b)<13.75
       b.speed=hold?.847*smooth(4.07,11.512,distance(g.player,b)):b.cruise
       b.u=(b.u+dt*b.rate*(b.speed/b.cruise)+1)%1
       b.path.getPointAt(b.u,at)
       b.path.getPointAt((1+b.u+.000978*b.dir)%1,ahead)
       b.x=at.x;b.z=at.z
       b.yaw=atan2(ahead.x-at.x,at.z-ahead.z)
     }
     team.sail(b,dt)
     fenders(g,b,water)
     team.approach(b)
   }
 }
 function update(dt){
   const eye=g.camera.position
   const far=g.quality===0?373:475
   craft.count=0
   for(const b of boats){
     const d=distance(b,eye)
     if(d<(g.quality?98:74))team.draw(b,dt)
     else{
       team.hide(b)
       if(d>far)continue
       local.position.set(b.x,b.y,b.z)
       local.rotation.set(b.pitch,-b.yaw,b.roll,'YXZ')
       local.updateMatrix()
       craft.setMatrixAt(craft.count,local.matrix)
       paint.set(b.ink).lerp(pale,.78)
       craft.setColorAt(craft.count++,paint)
     }
     water.wash(b,1.413,1.924,3.4,.71)
   }
   craft.visible=craft.count>0
   if(craft.visible){
     craft.instanceMatrix.needsUpdate=true
     craft.instanceColor.needsUpdate=true
   }
 }
 const pale=new T.Color(0xfffef5)
 before(0)
 return {boats,update,before,paths,team,offer:team.offer,access:team.access}
}
