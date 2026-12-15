import {sharing} from './cooperative/sharing.js'
import {crew} from './cooperative/crew.js'
import {ferry} from './cooperative/ferry.js'
import {instrument} from './cooperative/instrument.js'
import {meeting} from './cooperative/meeting.js'
import {cargo,count,challenge,stationIds,names,destination,place} from './cooperative/load.js'
const {hypot,abs}=Math
export function cooperative(g){
 const {world:w,player:p,profile:pr}=g,desks=[]
 const fair=pr.notes.fairShare??={}
 function round(d){
   const played=count(fair,'total')
   const saved=pr.records['fair.'+d.id]?.round
   return Number.isInteger(saved)&&saved>=0&&saved<=played?saved:played
 }
 function prepare(d){
   d.round=round(d)
   d.board=challenge(d.round,d.id==='market',pr.records['fair.'+d.id])
   d.key=cargo(d.id,g.season?.key)
 }
 for(const id of stationIds){
   const b=w.byId.get(id),station=b?.stations.find(s=>s.kind==='cargo')
   if(!station)continue
   const d={b,id,station,host:g.life.locals.find(n=>n.slot?.cargo===id),active:null}
   prepare(d)
   d.attend=crew(g,d)
   desks.push(d)
 }
 const exchange=sharing(g,fair,desks)
 const air=ferry(g,desks,fair,exchange.deliver)
 function dispatch(d,perfect){
   const which=d.id
   fair[which]=count(fair,which)+1
   fair.total=count(fair,'total')+1
   delete pr.records['fair.'+which]
   if(d.host)g.life.remember(d.host,'seam','Sent '+names[d.key]+' to '+place(destination(which))+'.')
   const flight=air.post(d,perfect)
   const stamp='fair.'+which+'.'+Math.min(fair[which],3)
   if(!g.award('social',perfect?21:16,0,'Fair Share',stamp))g.save()
   return flight
 }
 function offer(){
   if(g.activity){
     desks.find(q=>q.active)?.active?.offer()
     return
   }
   if(p.mode!=='foot'||!p.grounded||g.lockCamera)return
   for(const d of desks){
     const s=d.station
     if(hypot(p.x-s.x,p.z-s.z)>1.451||abs(p.y-s.y)>1.11)continue
     if(!d.tool)continue
     g.offer({...s,r:1.451,y:s.y+1.18,priority:19,secondary:exchange.extra(d),run:()=>meeting(g,d,perfect=>dispatch(d,perfect))})
   }
 }
 function before(dt){
   for(const d of desks){d.active?.before(dt);d.attend(dt)}
 }
 function update(dt){
   air.update();exchange.update()
   for(const d of desks){
     const s=d.station,q=d.active
     const near=q||hypot(p.x-s.x,p.z-s.z)<20||hypot(g.camera.position.x-s.x,g.camera.position.z-s.z)<14
     if(!near){if(d.tool)d.tool.base.visible=false;continue}
     if(!d.host)d.host=g.life.locals.find(n=>n.slot?.cargo===d.id)
     if(!q&&(d.round!==round(d)||d.key!==cargo(d.id,g.season?.key)))prepare(d)
     if(!d.tool)d.tool=instrument(g,d)
     d.tool.base.visible=true
     d.tool.update(dt,g.time,q||d.demo)
   }
 }
 return {desks,offer,before,update,fleet:air.fleet,lift:air.lift}
}
