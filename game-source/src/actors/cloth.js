// Short, damped links for the two scarf panels. Their rest angles change
// with headwind, gusts, lift and cornering. The bottom panel lags the knot.
import {clamp,sin,cos,min,max} from './sculpt.js'
function band(q,x,rate,target,h,stiff,damping){
 const v=(q[rate]+stiff*h*(target-q[x]))/(1+damping*h)
 q[rate]=v
 q[x]+=v*h
}
export function trail(rig,a,c,p,time,t,dt,tilt,travel,phase){
 const swim=p.mode==='swim',high=p.mode==='bike'
 const flight=p.loonRide&&p.mode==='seat'?clamp((p.birdSeat??1)*.471+(p.speed||0)/22):0
 const wind=swim?.48:max(flight,clamp((p.speed||0)/12))
 const damp=swim||p.interior||p.surface==='indoor'?.16:1
 const gust=damp*(.15+.21*max(0,sin(t*.827)+.21*cos(t*1.562))+.18*wind)
 const climb=clamp((p.vy||0)/8,-1,1)
 const turn=clamp(p.turn||0,-4,4)
 const stride=sin(phase-.413)*travel
 const wave=sin(t*6.231+.911*sin(t*1.847))
 const flutter=sin(t*11.691+1.773*sin(t*2.227))
 const loose=wind*(high?1:.81)+.139*flight+.218*max(0,-climb)
 const angle=-.611-.343*flight-.752*loose+tilt*.102+.196*climb+.096*wave+.077*stride-gust*.324
 const sideways=clamp(-.554+flight*(p.bank||0)*.464+.094*cos(t*4.011)-turn*.097+gust*.221*wave,-1.037,-.244)
 const reset=!rig.knit||dt<=0||!Number.isFinite(dt)||time<rig.knit.at||time-rig.knit.at>.311||rig.knit.id!==p.id
 const q=rig.knit??={}
 if(reset){
   q.id=p.id
   q.lift=angle;q.twist=sideways
   q.end=angle+.38;q.side=sideways*.344
   q.v=q.w=q.x=q.y=0
 }
 q.at=time
 let left=clamp(dt,0,.077)
 while(left>.00001){
   const h=min(left,.014)
   left-=h
   band(q,'lift','v',angle,h,139,19)
   band(q,'twist','w',sideways,h,155,17.5)
   band(q,'end','x',q.lift+.531-.537*loose+wind*.098*flutter+.181*wave-.122*q.v,h,105,13.9)
   band(q,'side','y',q.twist*.51-.092*q.w+.36*gust*cos(t*3.3),h,92,13.4)
 }
 const fold=.027*wave+.024*wind*flutter
 a.rotation.set(q.lift+fold,.072*wave+.031*sin(t*2),q.twist+fold,'YXZ')
 c.position.set(0,-.195,0).applyQuaternion(a.quaternion).add(a.position)
 c.rotation.set(q.end+gust*.21*flutter,-.073*turn-.21*sin(t*2.84),q.side+.111*wave,'YXZ')
}
