// A downhill carve has its own frame. Pose the boots and glove on a
// level plane, then tip that plane into the hill after the limb solves.
// The camera and the movement capsule never inherit a shoulder roll.
import {Euler,Quaternion} from '../vendor/three.module.js'
import {clamp,mix,vec,cos,sin,tau,atan2,max,min} from './sculpt.js'
import {head,pack,pelvis,limbs,scarf,tail} from './outfits.js'

const spot=vec(),offset=vec(),normal=vec()
const spin=new Quaternion(),angle=new Euler()
const frame=new Quaternion(),probe=vec(),vertical=vec()
function ease(a,b,t){
  t=clamp((t-a)/(b-a))
  return t*t*(3-2*t)
}

// Gather speed early, keep the inversion readable even at 30 fps,
// then ease out as the lead foot reaches for the ground again.
function tumble(t){
  const u=clamp((t-.104)/.805),edge=.216
  const distance=min(u,1-u),ramp=min(distance,edge)
  const x=(distance-ramp+.5*ramp*ramp/edge)/(1-edge)
  return u>.5?1-x:x
}

function torso(q){
  const m=q.p.slopeMove,k=m.weight,s=m.side,t=m.roll,a=m.phase
  const pitch=q.pitch=atan2(m.grade,1)
  const bank=q.bank=atan2(m.sideGrade*cos(pitch),1)
  q.plant=m.ground?ease(0,.097,k)*(1-ease(.035,.18,t)+ease(.927,1,t)):0
  if(q.plant){
    frame.setFromEuler(angle.set(-pitch*k,-(q.p.yaw||0),bank*k,'YXZ'))
    vertical.set(sin(bank*k)*cos(pitch*k),cos(bank*k)*cos(pitch*k),sin(pitch*k))
  }
  // Compression, shoulder contact, heel strike. The legs close before
  // the shoulders dive and the lead knee opens first on the way out.
  const fold=ease(.014,.262,t)
  const open=ease(.686,.944,t)
  const sway=q.sway=sin(a*1.37)+.38*sin(a*2.91)
  const ripple=.008*sin(a*4.32)+.005*sin(a*7.13)
  const carve=m.turn
  const dip=.038*carve*s+.014*sway
  const from=1-fold,curled=fold-open
  q.x=mix(q.x,(s*.043+.056*carve)*from+s*(.073*curled-.04*open),k)
  q.y=mix(q.y,(.239-dip*.43+ripple)*from+.425*curled+.527*open,k)
  q.z=mix(q.z,(.094-.013*sway)*from+.126*curled+.063*open,k)
  q.tilt=mix(q.tilt,(.224+.442*pitch+.026*sway)*from-1.05*curled-.561*open,k)
  q.yaw=mix(q.yaw,(-s*.303-.117*carve)*from+s*(.566*curled-.137*open),k)
  q.roll=mix(q.roll,(-s*.489-.142*carve-.052*s*sway)*from+s*(.292*curled+.104*open),k)
  const tuck=ease(.006,.254,t)*(1-ease(.642,.884,t))
  q.headPitch=mix(q.headPitch,mix(.32*pitch-.081,-1.982-clamp(q.p.lookPitch||0,-.73,.82),tuck),k)
  q.headYaw=mix(q.headYaw,mix(.071*s-.284*carve,.838*s,tuck),k)
  q.headRoll=mix(q.headRoll,mix(-.62*bank+.064*s,.389*s,tuck),k)
}

// A rounded lip or a second facet of rock may be well above the
// average plane. Adjust the contact in world Y, keeping its XZ fixed.
function gap(p){
  probe.applyQuaternion(frame)
  return p.slopeMove.ground(p.x+probe.x,p.z+probe.z)-p.y-probe.y
}
function sole(p,shoe,z){
  probe.set(0,-.086,z).applyQuaternion(shoe.quaternion).add(shoe.position)
  return gap(p)
}

function feet(q,shoe,s){
  const m=q.p.slopeMove,k=m.weight,lead=s===m.side
  const draw=ease(lead?0:.028,lead?.231:.256,m.roll)
  const open=ease(lead?.612:.703,lead?.846:.94,m.roll)
  const flex=lead?.415+.064*q.sway:-.112
  // Brake with the heel of the long leg and the ball of the short
  // one. The short leg stays wide enough to clear the hem of the coat.
  const height=.086*cos(flex)+(lead?.081:-.199)*sin(flex)+.004
  spot.set(s*(lead?.182+.028*q.sway:.363),height,lead?-.716+.012*q.sway:-.034)
  spot.x=mix(mix(spot.x,s*.168,draw),s*.165,open)
  spot.y=mix(mix(spot.y,lead?.191:.236,draw),lead?.093:.296,open)
  spot.z=mix(mix(spot.z,lead?.054:.138,draw),lead?-.351:.441,open)
  shoe.position.lerp(spot,k)
  shoe.rotation.x=mix(shoe.rotation.x,mix(mix(flex,-.647,draw),lead?.047:-1.081,open),k)
  shoe.rotation.y=mix(shoe.rotation.y,s*mix(lead?-.159:-.68,-.173,draw),k)
  shoe.rotation.z=mix(shoe.rotation.z,s*mix(lead?.036:.083,0,draw),k)
  if(q.plant){
    const lift=max(sole(q.p,shoe,-.173),sole(q.p,shoe,.065))
    shoe.position.addScaledVector(vertical,clamp(lift,-.025*k,.35)*q.plant)
  }
  q.legX=mix(q.legX,s*mix(mix(lead?.28:.76,lead?.63:.51,draw),.218,open),k)
  q.legY=mix(q.legY,mix(mix(lead?1:.463,.231,draw),lead?.14:-.665,open),k)
  q.legZ=mix(q.legZ,mix(lead?-.254:-1,-1,draw),k)
}

function hands(q,target,s,reach){
  const m=q.p.slopeMove,k=m.weight,low=s===m.side
  const cross=ease(low?.036:.082,low?.307:.231,m.roll)
  const open=ease(low?.661:.698,low?.915:.986,m.roll)
  if(low){
    // Trail the fingertips. On release swing the glove outside the
    // thigh and tuck it to the opposite side of the chin.
    spot.set(s*(.535+.036*q.sway),.069+.007*sin(m.phase*3.69),.415+.192*q.pitch)
    spot.x=s*mix(mix(spot.x*s,.198,cross)+.255*sin(Math.PI*cross),.532,open)
    spot.y=mix(mix(spot.y,.586,cross)+.15*sin(Math.PI*cross),.872,open)
    spot.z=mix(mix(spot.z,-.442,cross),.225,open)
  }else{
    spot.set(s*(.517+.041*q.sway),.681-.103*m.turn*s+.07*q.sway,-.391+.035*q.sway)
    spot.x=mix(mix(spot.x,s*.458,cross)+s*.093*sin(Math.PI*cross),s*.323,open)
    spot.y=mix(mix(spot.y,.291,cross)-.123*sin(Math.PI*cross),.663,open)
    spot.z=mix(mix(spot.z,-.26,cross)-.116*sin(Math.PI*cross),-.573,open)
  }
  target.lerp(spot,k)
  q.handPitch=mix(q.handPitch,mix(low?-.49:.711,1.139,cross),k)
  q.handRoll=mix(q.handRoll,s*mix(low?.41:1.162,.584,cross),k)
  q.handYaw=mix(q.handYaw,-s*.263,k)
  q.elbowX=mix(q.elbowX,s*mix(.81,1.117,cross),k)
  q.elbowY=mix(q.elbowY,mix(low?-.033:.04,low?.731:-.462,cross),k)
  q.elbowZ=mix(q.elbowZ,mix(low?.68:.297,low?-.476:.482,cross),k)
  reach(q,target,s)
  if(low&&q.plant){
    probe.copy(target)
    probe.y-=.069
    const lift=clamp(gap(q.p),-.052*k,.38)*q.plant
    target.addScaledVector(vertical,lift)
    reach(q,target,s)
  }
}

// Find the supporting point in the rotating body frame. Using the
// solved knees, coat, toque and pack keeps the centre of the roll low
// as weight transfers from glove to shoulder to heel.
function bottom(b,x,y,z,r){
  return spot.set(x,y,z).applyQuaternion(b.quaternion).add(b.position).dot(normal)-r
}
function contact(b){
  const hat=b[head],bag=b[pack]
  let h=min(bottom(hat,0,.148,0,.154),bottom(hat,0,.247,.01,.18),
    bottom(b[pelvis],0,-.035,.019,.122))
  for(const {s,foot,upper,lower,hand,calf,thigh} of limbs){
    h=min(h,bottom(b[foot],0,-.06,.047,.046),bottom(b[foot],0,-.06,-.167,.046),
      bottom(b[calf],0,0,0,.079),bottom(b[thigh],0,0,0,.093),
      bottom(b[upper],0,0,0,.093),bottom(b[lower],0,0,0,.075),bottom(b[hand],0,0,0,.062),
      bottom(bag,s*.095,.098,.063,.105),bottom(bag,s*.095,-.098,.063,.105))
  }
  return h
}
function finish(q,{root,bones}){
  const m=q.p.slopeMove,k=m.weight,t=m.roll
  root.rotateX(-q.pitch*k)
  root.rotateZ(q.bank*k)
  if(t<=0||t>=1)return
  const rock=tumble(t),over=sin(Math.PI*rock)
  // Keep the loose scarf pressed to the pack on the backswing.
  const gather=ease(.26,.461,t)*(1-ease(.704,.824,t))
  const knot=bones[scarf],fringe=bones[tail]
  knot.rotation.x=mix(knot.rotation.x,-.536,gather)
  fringe.position.set(0,-.195,0).applyQuaternion(knot.quaternion).add(knot.position)
  fringe.rotation.x=mix(fringe.rotation.x,.342,gather)
  spin.setFromEuler(angle.set(-tau*rock,.236*over*m.side,.383*over*m.side))
  normal.set(0,1,0).applyQuaternion(spin.invert())
  spin.invert()
  offset.set(0,.445,-.085).applyQuaternion(spin).negate()
  offset.z-=.085
  offset.y=-contact(bones)*ease(.02,.13,t)*(1-ease(.924,1,t))
  root.position.addScaledVector(offset.applyQuaternion(root.quaternion),root.scale.y)
  root.quaternion.multiply(spin)
}

export function slopePose(reach){
  return {torso,feet,hands(q,target,s){hands(q,target,s,reach)},finish}
}
