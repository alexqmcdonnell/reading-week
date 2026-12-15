// Student sky survey and the North Head volunteer watch. Stations share
// real bearings in island metres, the game clock and the passing canoe crews.
import {heavens} from './north/firmament.js'
import {atlas} from './north/atlas.js'
import {sweep,lens} from './north/light.js'
import {desk} from './north/desk.js'
import {nightClass} from './north/owl.js'
import {field} from './north/field.js'
import {mission} from './orrery/orbit.js'
import {orrery} from './orrery/hall.js'
import {follow} from './pursuit.js'
import {resetMotion} from './motion.js'
const {hypot,abs}=Math
const valid=new Set(['orbit','starPlate','telescope','light','radio','map'])
export function north(g){
 const {world:w,player:p,view:v}=g
 const sky=heavens(g),head=w.buildings.find(b=>b.id==='lighthouse')
 const ink=orrery(g,sky),orbit=mission(g)
 const beam=sweep(g,head)
 const owl=nightClass(g,w.spots.find(s=>s.id==='owlWatch'))
 const book=field(g)
 const spots=book.markers.map(site=>({site}))
 spots.push({site:owl.site})
 for(const b of w.buildings)for(const site of b.stations||[]){
  if(!valid.has(site.kind))continue
  if(site.kind==='map'&&b.id!=='ranger')continue
  if(site.kind==='radio'&&!['lightkeeper','rescue'].includes(b.id))continue
  spots.push({b,site})
 }
 let active=null,job=null
 function play(b,site){
  if(g.activity||g.lockPlayer||p.mode!=='foot'||!p.grounded||active)return
  const oldPosition=g.noPosition
  const saved={yaw:v.yaw,pitch:v.pitch,close:v.close,fov:g.camera.fov}
  const activity={id:'north-'+site.id,title:b?.name||site.name,freeze:true,exclusive:true,noJump:true,stop(reason){
   if(activity!==active)return
   active=null
   job?.stop?.(reason);job=null
   g.northActive=false;g.noPosition=oldPosition
   g.lockCamera=g.lockPlayer=false
   g.camera.fov=saved.fov;g.camera.updateProjectionMatrix()
   Object.assign(v,saved)
   p.gesture='';p.gestureEnd=0
   resetMotion(g)
   follow(g,0,true)
  }}
  if(!g.begin(activity))return
  active=activity
  p.speed=p.vx=p.vz=0;p.turn=p.run=p.lean=0
  p.gesture='';p.gestureEnd=0
  v.close=true;g.noPosition=g.lockCamera=g.lockPlayer=g.northActive=true
  if(site.kind==='telescope')job=atlas(g,sky,b,activity)
  if(site.kind==='orbit'){job=orbit.start(activity);activity.job=job}
  if(site.kind==='starPlate'){job=ink.start(g,b,activity);activity.job=job}
  if(site.kind==='light')job=lens(g,b,g.lake.sailors.slice(0,2),activity)
  if(site.kind==='radio')job=desk(g,b,site,activity)
  if(site.kind==='map')job=book.plan(site,activity)
  if(site.kind==='survey')job=book.stamp(site,activity)
  if(site.kind==='watch')job=owl.start(activity)
  if(!job)g.finish()
 }
 function before(dt){job?.before?.(dt)}
 function update(dt){
  sky.update()
  ink.update();orbit.update()
  beam(dt)
  owl.update(dt)
  book.update()
  job?.update?.(dt)
 }
 function offer(){
  if(active===g.activity&&job)return job.offer()
  if(g.activity||p.mode!=='foot'||!p.grounded||p.speed>5.7)return
  for(const {b,site} of spots){
   if(abs(site.y-p.y)>1.719||hypot(p.x-site.x,p.z-site.z)>2.7)continue
   if(b&&w.indoor(p.x,p.z)!==b)continue
   if(site.kind==='light'&&!(g.lake?.sailors?.length>=2))continue
   const other=site.kind==='telescope'&&b.stations.find(s=>s.kind==='starPlate')
   const secondary=site.kind==='orbit'?{label:'To launch',icon:'map',run:orbit.route}:other?{label:other.label,icon:other.icon,run:()=>play(b,other)}:undefined
   g.offer({id:site.id,label:site.label,icon:site.icon,x:site.x,y:site.y+1.162,z:site.z,r:2.74,priority:20,run:()=>play(b,site),secondary})
  }
 }
 return {before,update,offer,sky,ink,orbit,spots,owl,get job(){return job}}
}
