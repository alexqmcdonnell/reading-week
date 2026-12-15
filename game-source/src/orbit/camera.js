import {vec,angle,clamp,mix,smooth,damp,max,sin,cos,PI,abs,exp} from './paint.js'
import {zero,launchArc,breeze} from './course.js'

export function chase(g,q,flight){
 const c=g.camera,v=g.view
 const centre=vec(),ray=vec(),eye=vec()
 let sweep=0,tilt=0,bearing=0,pitch=0,lens=0,arm=0,linger=0
 function start(){
   sweep=tilt=linger=0
   bearing=-zero+.309
   pitch=.252
   arm=8.31
   lens=c.fov
 }
 function set(point,dt){
   const input=g.input
   if(abs(input.lookX||0)+abs(input.lookY||0)>.0015){
     sweep=angle(sweep+(input.lookX||0))
     tilt=clamp(tilt+(input.lookY||0),-.632,.819)
     linger=g.time+1.32
   }
   if(g.time>linger){
     sweep=damp(sweep,0,dt,2.83)
     tilt=damp(tilt,0,dt,2.53)
   }
   const narrow=smooth(.977,.539,c.aspect)
   const s=flight.state,turn=flight.circling||flight.climbing
   const going=turn||flight.roaming
   let up=0,heading=q.yaw
   if(turn){
     const a=flight.climbing?launchArc:s.a
     const follow=s.queue[0]
     // Look into the next bend. Use the direction of travel to aim the
     // camera, never point at the sail itself. An outside slice should
     // stay outside on screen right up until you bank into it.
     const lead=follow?clamp((follow.at-a)*.5+.019,.042,.564):.274
     const b=-zero-(flight.climbing?0:a)
     heading=b-lead
     const arc=a+lead
     up=Math.atan(breeze(arc+zero))*.674
     if(flight.climbing){
       const reveal=smooth(1.307,3.895,flight.elapsed)
       heading=mix(q.yaw+.204,-zero-a-lead,reveal)
       up=mix(q.pitch*.54,up,reveal)
     }
   }
   const yaw=angle(heading+sweep)
   bearing=angle(bearing+angle(yaw-bearing)*(1-exp(-dt*(turn?5.82:7.17))))
   const height=going?.435+.118*narrow:.259
   const horizon=height-(turn?up:q.pitch*.459)-tilt
   pitch=damp(pitch,clamp(horizon,-.608,1.19),dt,3.79)
   const boost=q.colour*(1+sin(flight.elapsed*4.1))*.49
   const zoom=clamp((q.speed-26)/41)
   const fov=mix(57.117,73.312,narrow)+4.9*zoom+2.91*boost
   lens=damp(lens,fov,dt,4.1)
   const frame=clamp(5.724/(Math.tan(lens*PI/360)*max(.335,c.aspect)),8.497,18.431)
   const zoomIn=flight.returning?1.069:1
   arm=damp(arm,frame*(zoomIn-.063*abs(q.bank))+.551*boost,dt,2.64)
   centre.set(q.x,q.y+.842,q.z)
   ray.set(sin(bearing)*cos(pitch),-sin(pitch),-cos(bearing)*cos(pitch))
   eye.copy(centre).addScaledVector(ray,-arm)
   c.position.copy(eye)
   c.lookAt(centre)
   c.rotateZ(q.bank*.058)
   c.rotateX(mix(.102,.203,narrow)+.027*zoom)
   const f=flight.blend
   c.position.lerp(point.eye,1-f)
   c.quaternion.slerp(point.rot,1-f)
   v.yaw=bearing
   v.pitch=-pitch
   v.close=false
   c.fov=mix(point.fov,lens,f)
   c.updateProjectionMatrix()
   c.updateMatrixWorld()
 }
 return {start,set}
}
