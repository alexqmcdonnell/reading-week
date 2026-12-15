import {course} from './fieldwork/course.js'
import {watching} from './fieldwork/watching.js'
import {glass} from './fieldwork/orchid.js'
import {workshop} from './fieldwork/workshop.js'
import {geology} from './fieldwork/geology.js'
import {balance} from './fieldwork/scale.js'
import {botany} from './fieldwork/botany.js'
import {pollen} from './fieldwork/pollen.js'
// Student-led fieldwork and the places where an outing becomes an experiment.
import {woodland} from './fieldwork/field.js'
import {orchard} from './fieldwork/orchard.js'
import {flight} from './fieldwork/flight.js'
import {clip,hypot,max,min} from './fieldwork/art.js'
const valid=new Set(['kite','plant','herbarium','rock','flower','tank','bird','knots','carve','experiment'])
export function fieldwork(g){
  const {player:p,world:w,profile:profile}=g
  const notes=profile.notes??={}
  const book=notes.fieldwork??={}
  const entries=book.entries??={}
  const journal=[]
  const spots=Object.fromEntries(w.spots.map(s=>[s.id,s]))
  let current=null
  function page(id,name,desc,icon='leaf'){
    journal.push({id,name,desc,icon})
  }
  function pages(){
    return journal.map(({id,...row})=>({id,...row,found:!!entries[id]}))
  }
  function collect(id){
    if(entries[id])return false
    entries[id]=g.day||1
    g.save?.()
    return true
  }
  function prize(id,title,skill='wild',xp=54,_reserved=0,again=0){
    const stamp='field.'+id
    const paid=profile.stamps?.[stamp]
    if(!paid)return g.award?.(skill,xp,0,title,stamp)
    if(!again)return false
    return g.award?.(skill,again,0,title)
  }
  function leave(){
    if(current&&current===g.activity)g.cancel()
  }
  function done(){
    if(current&&current===g.activity)g.finish()
  }
  function begin(spec){
    if(current||g.activity||g.lockCamera||g.lockPlayer)return
    const save={yaw:g.view.yaw,pitch:g.view.pitch,close:g.view.close,fov:g.camera.fov,lock:g.lockCamera}
    const a={freeze:true,exclusive:true,noJump:true,brief:{},...spec,stop(reason){
      if(a!==current)return
      current=null
      a.dispose?.(reason)
      if(a.camera){
        g.lockCamera=save.lock
        g.camera.fov=save.fov;g.camera.updateProjectionMatrix()
        Object.assign(g.view,{yaw:save.yaw,pitch:save.pitch,close:save.close})
      }
      if(a.freeze){p.gesture='';p.gestureEnd=0}
    }}
    if(!g.begin(a))return
    current=a
    if(a.camera){g.lockCamera=true;g.view.close=true}
    if(a.freeze){p.speed=0;p.vx=0;p.vz=0}
    a.init?.()
    return a
  }
  function act(label,icon,run){return {label,icon,run}}
  const cancel=act('Back','stop',leave)
  function controls(primary,secondary=cancel){
    if(!primary||!current)return
    g.offer({id:'field-'+current.id,priority:99,...primary,secondary})
  }
  function offerAt(site,primary,secondary,priority=19,r=2.86){
    if(!site||!primary)return
    const head=site.target||site,y=site.target?head.y:(site.y??w.height(head.x,head.z))+1.05
    const dis=hypot(site.x-p.x,site.z-p.z)
    if(dis>r)return
    g.offer({id:'field-'+site.id,priority,x:head.x,y,z:head.z,
      r:site.target?r+2:r,through:!!site.target,...primary,secondary})
  }
  const ctx={g,w,p,book,entries,spots,page,collect,prize,begin,leave,done,act,cancel,controls,offerAt}
  const systems=[flight(ctx),woodland(ctx),orchard(ctx),pollen(ctx),botany(ctx),geology(ctx),balance(ctx),workshop(ctx),glass(ctx),watching(ctx),course(ctx)]
  function before(dt){
    if(current&&g.activity===current){
      current.tick?.(dt)
      current?.camera?.(dt)
    }
  }
  function offer(){
    if(current&&g.activity===current){current.controls?.();return}
    if(g.activity||p.gliding||p.airborneRoof||!p.grounded||p.speed>4.85)return
    if(p.mode==='bike'){
      for(const system of systems)system.riding?.()
      return
    }
    if(p.mode!=='foot')return
    const room=(w.insidePlayer?w.insidePlayer(p):w.indoor(p.x,p.z))
    if(room){
      for(const station of room.stations||[])if(valid.has(station.kind))
        for(const system of systems)system.inside?.(station,room)
    }else for(const system of systems)system.outside?.()
  }
  function update(dt){
    for(const system of systems)system.update?.(dt)
    current?.post?.(dt)
  }
  return {offer,before,update,pages,systems,ring(x,z){for(const system of systems)system.ring?.(x,z)},get active(){return current}}
}
