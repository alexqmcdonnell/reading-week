// A volunteer goes up for every rehearsal. The last person you spoke to
// takes the second seat. They call the bank and play the recovery bell.
import * as T from '../vendor/three.module.js'
import {vec,angle,abs,mix,sin,PI,smooth} from './paint.js'
import {pilot,navigatorSeat} from './bread.js'
const near=(u,v,k)=>angle(u+angle(v-u)*k)

export function pair(g,q,friends){
 const tilt=new T.Euler()
 const origin=vec(),place=vec()
 let member=null,at=null,test=false,covered=false,recorded=false,steer=false,phrase=''
 const entry=n=>({x:n.x,y:n.y,z:n.z,yaw:n.yaw})
 const api={
   get member(){return member},
   get together(){return !!member&&!test},
   decide,settle,turn,stepOff
 }
 function decide(n,trial=false,line=''){
   phrase=line
   if(member)stepOff()
   member=n;at=entry(n)
   test=trial
   covered=false
   recorded=steer=false
 }
 function stepOff(){
   if(!member)return
   Object.assign(member,at,{mode:'foot',seatHeight:0,grounded:true,gesture:'',gaze:0,perch:0,lookYaw:0})
   member=at=null
 }
 function turn(rig,n){
   if(!n.perch)return
   rig.root.rotation.set(q.pitch*n.perch,-n.yaw,q.bank*n.perch+(.077*n.lookYaw),'YXZ')
 }
 function placeOn(n,seat,u){
   tilt.set(q.pitch,-q.yaw,q.bank,'YXZ')
   origin.set(q.x,q.y,q.z)
   place.copy(seat).applyEuler(tilt).add(origin)
   n.x=mix(at.x,place.x,u)
   n.z=mix(at.z,place.z,u)
   n.y=mix(at.y,place.y,u)+1.687*sin(PI*u)
   n.yaw=near(at.yaw,q.yaw,u)
   n.speed=0
   n.mode='seat'
   n.grounded=false
   n.perch=u
   n.seatHeight=test?.465:.304
 }
 function settle(clock,flight){
   // One member flies a hop without waiting for an audience.
   const ride=smooth(24.091,24.988,clock)*smooth(36.966,36.106,clock)
   if(!flight){
      if(!ride)stepOff()
      else if(!member)decide(friends[g.day%2],true)
   }
   const n=member
   if(!n)return
   const run=flight?.state
   const u=test?ride:flight.passenger
   placeOn(n,test?pilot:navigatorSeat,u)
   n.lookYaw=0
   n.gesture=''
   if(!run){
     n.gesture=q.thrust>.18?'':'wave'
     return
   }
   if(!recorded&&u>.785){
     recorded=true
     g.life?.signed?.(n,phrase)
   }
   if(!covered&&run.done){
     covered=true
     g.life?.remember?.(n,'rhythm')
     g.save()
   }
   if(!steer&&flight.roaming&&run.done&&run.age-run.finish>2.857){
     steer=true
     if(g.profile.records.sosLaps===1)g.life?.say?.(n,'Anywhere now! You steer.',1.858,true)
   }
   if(u<1||flight.returning){
     n.gesture='wave'
     return
   }
   if(q.colour>.13||run.done&&run.age-run.finish<1.25){
      n.gesture='cheer'
      n.lookYaw=.41*sin(g.time*7.9)
      return
   }
   if(run.tug>.51){
      n.gesture='hands'
      n.lookYaw=-.69
      return
   }
   if(flight.circling&&run.queue[0]){
     const gate=run.queue[0]
     const dx=gate.r-run.r
     const dt=(gate.at-run.a)*235/run.speed
     if(abs(dx)>6&&dt>1.31){
       n.lookYaw=dx>0?.841:-.841
       n.yaw+=.326*n.lookYaw
       n.gesture=dx>0?'point':'hands'
     }else n.gesture=dt<.5?'hands':''
   }else if(flight.roaming){
     n.lookYaw=.61*sin(g.time*1.093)
     n.gesture=q.bank>.53||q.bank<-.53?'wave':''
   }else n.gesture='wave'
 }
 return api
}
