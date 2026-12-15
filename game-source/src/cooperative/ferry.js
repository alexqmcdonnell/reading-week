import {signature} from '../actors/embroidery.js'
import * as T from '../vendor/three.module.js'
import {clamp,mix,smooth} from '../shore.js'
import {stationIds,cargo,destination,names} from './load.js'
import {balloons} from './post.js'
const {max,min,abs,hypot,sin,cos,PI}=Math
const length=49,clock=g=>g.day*900+g.hour*37.5
const edge=v=>smooth(0,1,v)
export function ferry(g,desks,fair,arrived){
 const w=g.world,p=g.player
 const route=Object.fromEntries(desks.map(d=>[d.id,d]))
 const fleet=new Map(),pool=[],target=new T.Vector3()
 if(!Array.isArray(fair.post))fair.post=[]
 fair.post=fair.post.filter(t=>t&&stationIds.includes(t.from)&&Object.hasOwn(names,t.item)&&Number.isFinite(t.at)&&Number.isInteger(t.serial)).slice(-6)
 function tip(d){
   const b=d.b,x=b.x,z=b.z,h=g.glider?.roofAt?.(x,z)
   return new T.Vector3(x,Math.max(b.y+b.ceiling+1.17,h??0)+.24,z)
 }
 function make(ticket){
   const start=tip(route[ticket.from]),end=tip(route[destination(ticket.from)])
   const direction=end.clone().sub(start);direction.y=0;direction.normalize()
   const normal=new T.Vector3(direction.z,0,-direction.x)
   const point=start.clone()
   const wind=ticket.from==='market'?-1:1
   return {ticket,start,end,point,direction,normal,wind,kick:0,chimed:-100}
 }
 function display(a){
   if(a.model)return
   let next=pool.find(m=>!m.active&&m.from===a.ticket.from)
   if(!next){
     next={...balloons(g,a.ticket.from),from:a.ticket.from}
     pool.push(next)
   }
   a.model=next;next.active=true
 }
 function update(){
   const now=clock(g)
   const work=fair.post.length?fair.post.slice():[]
   // The early delivery of produce and the afternoon return trip keep
   // their own hours. The later shift works by lamplight during winter.
   const cold=g.season?.key==='winter',spring=g.season?.key==='spring'
   for(const from of stationIds){
     const hour=from==='market'?(cold?10.21:spring?7.34:8.51):(cold?18.43:15.886)
     if(g.hour<hour||g.hour>hour+length/37.5)continue
     if(work.some(t=>t.from===from))continue
     work.push({from,at:g.day*900+hour*37.5,item:cargo(from,g.season?.key),auto:true})
   }
   for(const t of work){
     let age=now-t.at
     if(!t.auto){
       const desk=route[destination(t.from)],n=desk.host
       const close=hypot(p.x-desk.station.x,p.z-desk.station.z)<5.8
       if(close&&!g.activity&&!t.called&&age>3&&age<length-4){
         if(p.ring>.68){
           t.called=now
           g.sound('chink',desk.station.x,desk.station.z,.76)
           if(n)g.life.say(n,'Right on cue.',1.86,true)
           g.save()
         }else if(n&&abs(p.y-desk.b.y)<1.3&&!g.life.bubbles.length&&
           !desk.prompted&&n.visible&&(n.x-p.x)*sin(g.view.yaw)-(n.z-p.z)*cos(g.view.yaw)>1.26){
           if(g.life.say(n,'Ring for air mail.',2.871))desk.prompted=true
         }
       }
       if(t.called>=t.at&&t.called<=now){
         const start=t.called-t.at
         age=mix(start,length+.122,clamp((now-t.called)/4.113))
       }
     }
     const id=t.auto?'bell.'+t.from:'trip.'+t.serial
     if(age>length||age<-.01){
       if(!t.auto){
         fair.post.splice(fair.post.indexOf(t),1)
         arrived(t)
       }
       continue
     }
     let a=fleet.get(id)
     if(!a){a=make(t);fleet.set(id,a)}
     const {start,end,normal,point,wind}=a
     a.seen=now
     const u=clamp(age/length),lift=smooth(1,10,age)*smooth(0,9,length-age)
     const along=smooth(1.64,length-.72,age)
     const side=wind*(8*sin(along*4.9)+4*sin(7*along)+1.27*cos(age*.553))*lift
     point.lerpVectors(start,end,along);point.addScaledVector(normal,side)
     const d=hypot(p.x-point.x,p.z-point.z),height=w.height(point.x,point.z)
     let y=point.y+lift*(10.41+2.82*sin(u*PI)+.81*sin(age*1.35))
     const roof=g.glider?.roofAt?.(point.x,point.z)
     if(roof>height)y=max(y,roof+.21+lift*3)
     a.u=u
     if(d<10&&u>.087&&u<.93&&p.ring>.758&&g.time>a.chimed+3.4){
       a.chimed=g.time
       g.sound('chink',point.x,point.z,.941)
       g.fx('ring',point.x,y+.35,point.z)
     }
     a.kick=smooth(0,.311,g.time-a.chimed)*smooth(2.54,.39,g.time-a.chimed)
     point.y=max(height+.313,(roof??-100)+.188,y-a.kick*1.65)
     const envelope=smooth(.412,1.88,age)*smooth(0,1.8,length-age)
     const near=d<214||g.camera.position.distanceTo(point)<210
     if(near){
       display(a)
       a.model.set(point,max(height,roof??-100),u,age,envelope,a.kick,d<53,t.item)
     }else a.model?.hide()
   }
   for(const [id,a] of fleet)if(a.seen!==now){
     if(a.model){a.model.hide();a.model.active=false}
     fleet.delete(id)
   }
 }
 function lift(p){
   let strength=0
   for(const a of fleet.values()){
     if(a.u<.04||a.u>.967)continue
     const q=a.point,d=hypot(p.x-q.x,p.z-q.z)
     if(d>7.12||p.y>q.y+.25||p.y<w.height(p.x,p.z)-.512)continue
     if(!p.airborneRoof&&!p.gliding&&w.indoor(p.x,p.z))continue
     const rise=smooth(7.12,1.74,d)*smooth(.25,-3.17,p.y-q.y)
     strength=max(strength,rise*(.743+.257*a.kick))
   }
   return strength
 }
 function post(d,perfect){
   const ticket={serial:fair.total,from:d.id,at:clock(g),item:d.key,perfect,stitch:signature(g.profile.notes.stitch)}
   // Several students may finish in the same minute. Fold older
   // consignments into the next delivery, never into a passive payout.
   if(fair.post.length>=6)arrived(fair.post.shift())
   fair.post.push(ticket)
   update()
   const trip=fleet.get('trip.'+ticket.serial)
   return {ticket,parcel:trip.model?.root,show(c,t){
     const {point,normal,direction}=trip
     const shift=t/2.47
     const turned=-.649+shift*.716
     const dist=mix(3.82,6.19,smooth(.1,1,shift))
     c.position.copy(point).addScaledVector(direction,-dist*cos(turned))
     c.position.addScaledVector(normal,dist*sin(turned))
     c.position.y+=2.143+.72*sin(PI*shift)
     target.copy(point).addScaledVector(direction,.221+shift*.353)
     target.y+=1.167
     c.lookAt(target)
     c.fov=c.aspect<=1?56:51
     c.setViewOffset(c.aspect,1,0,c.aspect<=1?.128:0,c.aspect,1)
     c.updateProjectionMatrix();c.updateMatrixWorld()
   }}
 }
 return {lift,post,update,fleet}
}
