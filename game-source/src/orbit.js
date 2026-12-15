import * as T from './vendor/three.module.js'
import {address,crew} from './orbit/company.js'
import {lunchbox,pilot} from './orbit/bread.js'
import {flyer} from './orbit/flight.js'
import {wake} from './orbit/wake.js'
import {chase} from './orbit/camera.js'
import {vec,angle,abs,mix,hypot,sin,cos,PI} from './orbit/paint.js'
import {resetMotion} from './motion.js'
import {follow} from './pursuit.js'
import {orbitTheme} from './orbit/theme.js'

export function orbit(g){
 const p=g.player,w=g.world,c=g.camera,v=g.view
 const q={x:0,y:0,z:0,yaw:0,pitch:0,bank:0,thrust:0,signal:-10,windup:0,speed:0,colour:0,hello:0}
 const site=address(w),company=crew(g,site,q)
 const flight=flyer(g,q,company.home),camera=chase(g,q,flight)
 const origin=vec(),seat=vec(),slope=new T.Euler()
 let saved=null,drift=false,box=null,cool=0,wind=null
 if(g.north?.orbit)g.north.orbit.destination=site
 const api={
   site,craft:q,crew:company.friends,lead:company.lead,photo,
   picnic:company.tray.plate,
   get riding(){return !!saved},
   get phase(){return flight.phase},
   get state(){return flight.state},
   launch,before,offer,update
 }
 const clear=()=>!saved&&!g.activity&&g.time>=cool&&!flight.returning&&p.mode==='foot'&&p.grounded&&!p.airborneRoof
 function launch(open=false){
   if(!clear()||hypot(p.x-q.x,p.z-q.z)>4.19||abs(p.y-q.y)>2.24)return
   const point={x:p.x,y:p.y,z:p.z,yaw:p.yaw,view:v.yaw,pitch:v.pitch,
     fov:c.fov,eye:c.position.clone(),rot:c.quaternion.clone()}
   if(!g.begin({id:'sos-flight',freeze:true,exclusive:true,noJump:true,stop}))return
   saved=point
   if(g.nav&&g.nav.id===site.id)g.nav=null
   v.close=false
   g.lockPlayer=g.lockCamera=g.noPosition=true
   Object.assign(p,{mode:'seat',seatHeight:.465,grounded:false,air:0,wade:0,
     yaw:q.yaw,lean:0,pitch:0,bank:0,gesture:'',gestureEnd:0,speed:0,vx:0,vy:0,vz:0})
   resetMotion(g)
   drift=false
   flight.board(company.boarding(open),open)
   camera.start()
 }
 function free(){
   if(!saved||!flight.glide())return
   drift=true
   g.finish()
 }
 function step(){
   company.stepOff()
   flight.reset()
 }
 function stop(){
   if(!saved)return
   const point=saved
   saved=null
   g.lockPlayer=g.lockCamera=g.noPosition=false
   cool=g.time+.546
   v.close=false
   c.fov=point.fov;c.updateProjectionMatrix()
   Object.assign(p,{mode:'foot',grounded:false,turn:0,roll:0,bank:0,pitch:0,seatHeight:0,lean:0,gesture:'',gestureEnd:0,mount:1})
   let launched=false
   if(drift){
     const yaw=q.yaw+.427
     Object.assign(p,{x:q.x+1.8*sin(yaw),y:q.y+3.38,z:q.z-1.8*cos(yaw),yaw,vx:17*sin(yaw),vz:-17*cos(yaw),vy:3.26,air:.18})
     v.yaw=yaw;v.pitch=-.24
     resetMotion(g)
     launched=g.glider.launch(yaw,17)
     if(launched){
       flight.recall()
       g.sound('loonDive')
       g.award('jump',24,0,'Airmail lunch','sos-glide')
     }
   }
   if(!launched){
     step()
     const place=w.clear(point.x,point.z,.34,point.y)?point:site
     Object.assign(p,{x:place.x,y:place.y,z:place.z,yaw:point.yaw,grounded:true,vx:0,vy:0,vz:0,air:0})
     v.yaw=point.view;v.pitch=point.pitch
     resetMotion(g)
     g.sound('land',p.x,p.z)
   }
   drift=false
   follow(g,0,true)
 }
 function before(dt){
   if(saved||flight.returning){
     if(saved){
       if(g.input.jump&&flight.glide()){free();return}
       if(g.input.bell)flight.ring()
     }
     flight.advance(dt)
     if(flight.arrived){
       g.sound('loonLand',q.x,q.z,.84)
       if(saved)g.finish()
       else step()
     }
   }
   company.settle(dt,saved||flight.returning?flight:null)
   if(!saved)return
   const f=flight.seated
   slope.set(q.pitch,-q.yaw,q.bank,'YXZ')
   origin.set(q.x,q.y,q.z)
   seat.copy(pilot).applyEuler(slope).add(origin)
   p.x=mix(saved.x,seat.x,f)
   p.z=mix(saved.z,seat.z,f)
   p.y=mix(saved.y,seat.y,f)+1.678*sin(PI*f)
   p.yaw=angle(q.yaw+(1-f)*angle(saved.yaw-q.yaw))
   p.speed=q.speed
   camera.set(saved,dt)
 }
 function offer(){
   if(saved){
     if(flight.returning){
       g.offer({id:'sos-home',label:'Touch down',icon:'foot',run:g.finish,priority:64})
       return
     }
     if(flight.elapsed<.93)return
     const glide=flight.glide()
     g.offer({id:'sos-toll',label:glide?'Glide off':'Ring',icon:glide?'plane':'bell',
       run:glide?free:flight.ring,priority:66,secondary:{label:'Land',icon:'stop',run:flight.recall}})
   }else if(clear())company.offer(launch)
 }
 function photo(pt,eye){
   if(!box?.root.visible||saved)return
   const {x,y,z}=q
   const high=y-company.home.y>3.1
   pt.set(x,y+.75,z)
   const d=eye.distanceTo(pt)
   if(d<1.4||d>(high?109:23.7))return
   pt.project(c)
   if(pt.z<0||pt.z>1||hypot(pt.x,pt.y)>(high?.356:.437))return
   if(w.boom(eye.x,eye.y,eye.z,x,y+.75,z,.021)<d-1.67)return
   return high?{id:'sosFlight',name:'Flying lunch',pts:48,x,y,z}:{id:'sosClub',name:'Sandwich Orbit Society',pts:28,x,y,z}
 }
 const theme=orbitTheme(g)
 function update(dt){
   theme.update()
   company.update(dt)
   if(saved&&flight.seated>=.98)g.hero.root.rotation.copy(slope)
   const eye=c.position
   const d=hypot(q.x-eye.x,q.y-eye.y,q.z-eye.z)
   const visible=!!saved||d<231
   if(wind)wind.root.visible=false
   if(!visible){if(box)box.root.visible=false;return}
   box??=lunchbox(g)
   box.root.visible=true
   box.pose(q,!!saved||d<55,flight.state?.score||0)
   if(saved||q.thrust>.018&&d<69){
     wind??=wake(g)
     wind.show(flight,q,box.root.rotation)
   }
 }
 return api
}

