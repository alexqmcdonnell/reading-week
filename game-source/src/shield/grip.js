// Rock holds are offset across seams. Alternate the diagonals: each hand
// finds stone, closes, then the opposite shoe pushes the hip past it.
// This lives in the existing IK rig so held objects and outfits still fit.
import {clamp,smooth,mix} from '../shore.js'
const {PI,sin,cos,floor,abs,min,hypot}=Math
function beat(q,s,foot=false){
 const c=q.p.climb
 const t=c.phase*.25+(s<0?.5:0)+(foot?.413:0)
 const h=t-floor(t)
 const lead=smooth(.343,.964,h)
 q.open=sin(PI*lead)
 // Keep the sideways transfer periodic too. A plain easing ramp
 // teleports the planted boot on the first frame of each stride.
 const motion=hypot(c.side||0,c.up||0)
 const side=motion>.08?(c.side||0)/motion:c.reach*.913
 q.transfer=(lead-h+.112)*side
 return (lead-h)*4*c.step*(1-.626*side*side)
}
export function scramblePose(reach,toe,point){
 return {
   torso(q){
     const c=q.p.climb,k=c.grip,s=q.side=q.p.leadFoot||1
     const grip=sin(c.phase*PI*.5)
     const breath=cos(c.phase*PI)
     const pull=q.pull=smooth(.087,.555,c.over)
     const shift=(1-pull)*(.076*grip+.108*c.reach)
     q.x=mix(q.x,shift-.081*s*pull,k)
     q.y=mix(q.y,.831+.036*breath-.238*pull,k)
     q.z=mix(q.z,.027+.042*breath+.014*pull,k)
     q.tilt=mix(q.tilt,-.16-.076*breath-.427*pull,k)
     q.yaw=mix(q.yaw,-2.19*shift+.314*s*pull,k)
     q.roll=mix(q.roll,-1.41*shift+.178*s*pull,k)
     q.headPitch=mix(q.headPitch,.468-.561*pull+.039*breath,k)
     q.headYaw=mix(q.headYaw,-.563*c.reach+.098*grip,k)
     q.headRoll=mix(q.headRoll,-.079*grip,k)
   },
   feet(q,boot,s){
     const c=q.p.climb,k=c.grip,a=q.pull,lead=q.side===s
     const step=beat(q,s,true)
     const high=clamp(.517+step,.187,.809)
     const leg=.184+.094*q.open+.061*abs(c.reach)
     const foot=s*leg+.572*q.transfer
     toe(boot,k,mix(foot,.23*s,a),mix(high,lead?.314:.219,a),
         mix(-.264+.175*q.open,lead?-.413:.478,a),
         mix(-.406-.51*q.open,lead?-.231:-1.13,a),.289*s*(1-a))
     q.legX=mix(q.legX,s*(.682+.23*q.open),k)
     q.legY=mix(q.legY,-.279+.827*q.open,k)
     q.legZ=mix(q.legZ,-.592,k)
   },
   hands(q,target,s){
     const c=q.p.climb,k=c.grip,a=q.pull
     const step=beat(q,s)
     const high=min(clamp(1.79+step,1.191,1.854),c.lip+.827)
     const holding=1-smooth(.486,.753,c.over)
     const base=(.308+.112*q.open)*s+.473*q.transfer
     const x=mix(.587*s,mix(base,.312*s,a),holding)
     const y=mix(.839,mix(high,.657,a),holding)
     const z=mix(.19,-.407+.111*q.open*(1-a),holding)
     target.lerp(point.set(x,y,z),k)
     q.handPitch=mix(q.handPitch,1.694-.41*a-.236*q.open,k)
     q.handRoll=mix(q.handRoll,s*(.599+.273*q.open),k)
     q.elbowX=mix(q.elbowX,s*(.91+.253*q.open),k)
     q.elbowY=mix(q.elbowY,-.781+.61*a,k)
     q.elbowZ=mix(q.elbowZ,.81,k)
     reach(q,target,s,k*holding)
   }
 }
}
