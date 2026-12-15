// Outside steering stand. The wheel can travel fifty degrees either way
// without the student skipper ever having to let go of the same spoke.
import * as T from '../vendor/three.module.js'
import {Yard,Boards,colours as C,plain,PI,TAU,sin,cos,blend,yawDelta,max,abs} from './kit.js'

export function stand(root,x,y,z,ink=C.green){
 const base=new Yard(),wood=new Yard(),dial=new Boards()
 const h=1.155,centre=z-.48
 base.post(x,y,centre-.198,.187,.072,C.coal,10)
 base.post(x,y+.06,centre-.198,.109,1.218,ink,10,.132)
 base.post(x,y+1.213,centre-.198,.151,.072,C.gold,14,.168)
 base.post(x,y+1.281,centre-.198,.157,.014,C.milk,24)
 base.post(x,y+.811,centre-.198,.138,.028,C.gold)
 base.rail([x,y+h,centre-.134],[x,y+h,centre+.039],.075,C.coal,9,.063,true)
 for(let j=0;j<28;j++){
   const a=TAU*j/28
   base.rail([x+.146*cos(a),y+1.296,centre-.198+.146*sin(a)],
      [x+(j%7?.126:.097)*cos(a),y+1.296,centre-.198+(j%7?.126:.097)*sin(a)],.004,C.night,4)
 }
 for(let i=0;i<2;i++){
   const s=i?1:-1
   dial.quad([-.027,0,-.003],[0,0,.125*s],[.027,0,-.003],[0,0,-.009*s],i?C.night:C.red)
 }
 const needle=dial.mesh('True north',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 needle.position.set(x,y+1.303,centre-.198)
 const copper=0xd99742
 wood.at(0,0,0,[0,PI*.5,0],()=>{
   wood.ring(0,0,0,.32,.027,C.light,40,8)
   for(const side of [-1,1])wood.ring(side*.023,0,0,.32,.006,C.gold,36,6)
   for(let j=0;j<8;j++)wood.ring(0,0,0,.32,.028,j===0?C.red:C.oak,5,6,j*PI*.25-.21,.42)
 })
 for(let j=0;j<8;j++){
   const a=TAU*j/8
   const at=r=>[r*sin(a),r*cos(a),0]
   wood.rail(at(.057),at(.313),.021,copper,8,.017)
   wood.rail(at(.101),at(.262),.018,C.oak,7,.023)
   wood.rail(at(.332),at(.423),.016,copper)
   wood.rail(at(.359),at(.425),.022,j===0?C.red:C.oak,8,.023,true)
   wood.stud(...at(.426),.024,j===0?C.honey:copper)
 }
 wood.rail([0,0,-.058],[0,0,.048],.071,C.oak,15,.071,true)
 wood.rail([0,0,.038],[0,0,.068],.051,copper,6,.043,true)
 wood.stud(0,0,.068,.021,C.gold)
 const turn=wood.mesh('Boxwood',plain(),false)
 turn.position.set(x,y+h,centre)
 root.add(base.mesh('Compass stand',plain(),false),turn,needle)
 return (yaw,k)=>{
   turn.rotation.z=-.868*k
   needle.rotation.y=yaw
 }
}
export function lookAhead(g,b,h,dt,angle,up=-.32,offset=0){
 // Drift back behind the wheel after looking off to one side. Turning
 // the rudder never changes the angle of a deliberate look over the rail.
 const v=g.view,i=g.input
 h.glance=abs(i.lookX||0)+abs(i.lookY||0)>.0002?1.6:max(0,(h.glance||0)-dt)
 v.yaw=yawDelta(v.yaw+angle)
 if(h.glance<=0){
   const change=yawDelta(b.yaw+offset-v.yaw)*(1-Math.exp(-(h.settled?3.84:5.1)*dt))
   v.yaw=yawDelta(v.yaw+Math.sign(change)*Math.min(abs(change),2.862*dt))
   v.pitch=blend(v.pitch,up,h.settled?2.7:5,dt)
   h.settled=abs(yawDelta(v.yaw-b.yaw-offset))<.071
 }
}
