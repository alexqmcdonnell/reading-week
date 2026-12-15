// Use the same ankle, hip and elbow solves as the walking rig. Both
// blades touch through a crossover; an inside stroke leaves the ice
// heel-first. The free leg opens back into a spiral while coasting.
import {Euler} from '../vendor/three.module.js'
import {vec,clamp,mix,sin,cos} from '../actors/sculpt.js'
const rot=new Euler(),hand=new Euler(),wrist=vec(),reach=vec()
export const skatingPose={
 torso(q){
   const a=q.p.skating
   const k=q.strength=clamp(a.speed*.361)
   const coast=q.coast=a.extent*(1-a.sweep)
   const arc=q.arc=a.sweep
   const weight=q.weight=sin(a.phase)*k*a.push*(1-arc)
   const press=q.press=cos(a.phase*2)*k*a.push*(1-arc)
   const stop=q.stop=a.brake*(1-arc)
   const turn=a.lean
   const load=.026*press+.04*a.land+.113*stop
   q.x=-.046*weight+.036*turn
   q.y=.935-.076*k-load-.054*a.tuck-.055*coast
   q.z=.012-.033*coast+.041*stop
   q.tilt=-.061-.287*k-.081*press-.326*coast+.127*stop+.312*arc-.144*a.land
   q.yaw=.21*weight-.23*turn-.344*stop+.287*coast+.461*a.tuck
   q.roll=.121*weight-.302*turn-.084*coast+.017*arc
   q.headYaw=.132*weight-.337*turn-.188*coast-.32*a.tuck
   q.headPitch=.085*k+.048*press+.117*coast+.144*arc-.089*stop
   q.headRoll=-.17*turn+.082*coast
   rot.set(q.tilt,q.yaw,q.roll,'YXZ')
 },
 feet(q,shoe,s){
   const a=q.p.skating,k=q.strength,w=q.weight
   // Transfer support onto the inside blade before extending the
   // free leg. At least one runner stays down throughout the change.
   const glide=clamp(q.coast*3.71)
   const balance=mix(w,.4,glide)
   const side=clamp(s*balance)*k
   const edge=q.coast*(s>0?clamp(balance/.273):1)
   const kick=clamp(side*1.497-.42)
   const free=s>0
   let x=s*(.12+.194*side+.065*q.stop)-.043*a.lean
   let y=.086+.092*k*side+.034*k*kick
   let z=(.064-.129*s)*(.321+.679*k)+.146*side
   let turn=-s*(.091+.298*side)+.147*a.lean+.713*q.stop
   let pitch=-.412*kick
   if(edge){
     x=mix(x,s*(free?.223:.046),edge)
     z=mix(z,free?.672:-.084,edge)
     y=mix(y,free?.533:.086,edge)
     turn=mix(turn,free?-.352:0,edge)
     pitch=mix(pitch,free?-.966:0,edge)
   }
   x=mix(x,s*(free?.118:.077),q.arc)
   y+=q.arc*(free?.151:.268)
   z=mix(z,free?.119:-.19,q.arc)
   turn=mix(turn,s*.319,q.arc)
   pitch=mix(pitch,free?-.928:-.339,q.arc)
   shoe.position.set(x,y,z)
   shoe.rotation.set(pitch,turn,.011*s*k-.079*a.lean*(1-q.arc),'YXZ')
   q.legX=s*(.106+.23*side+.137*q.arc)+.213*a.lean
   q.legY=.072-.153*q.arc
   q.legZ=-1
 },
 hands(q,target,s){
   const a=q.p.skating,k=q.strength
   const arc=q.arc,tuck=a.tuck
   const lead=-s*q.weight
   const fan=clamp(q.coast*.91+.468*k+.682*arc+.22*q.stop)
   const breathe=.032*sin(q.time*3.52+q.variant)
   const cross=clamp(tuck*.978)
   const toss=clamp((a.send||0)*s)
   const x=mix(mix(.104+.33*fan,.044,cross),.301,toss)
   const y=mix(mix(-.542+.418*fan+.097*lead+breathe-.106*s*a.lean,.246+s*.069,cross),.221,toss)
   const z=mix(mix(-.046+.301*lead-.111*q.stop,-.213,cross),-.412,toss)
   q.handPitch=.294+.081*k+.667*cross-.651*toss
   q.handRoll=s*(.167+1.18*fan+1.416*cross+.747*toss)
   q.handYaw=-.446*s*(1-cross)
   q.elbowX=.826*s
   q.elbowY=-.846+.576*fan-.757*cross
   q.elbowZ=.521-.359*cross
   // Keep the wrist within the reach circle even during a steep
   // edge change and a simultaneous pull into a double-foot spin.
   wrist.set(0,.047,0).applyEuler(hand.set(q.handPitch,q.handYaw,q.handRoll,'YXZ'))
   reach.set(s*x,y,z).applyEuler(rot).add(wrist).clampLength(0,.562).sub(wrist)
   target.set(.202*s,.419,.002).applyEuler(rot).add(reach)
   target.x+=q.x;target.y+=q.y;target.z+=q.z
 }
}
