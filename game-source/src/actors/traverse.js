// Alternate grips, feet and gaze use the same two-bone solve as ordinary
// travel. These are local to the rider. Cameras never inherit a trick.
import {abs,min,max,sin,cos,clamp,mix,vec,PI} from './sculpt.js'
import {scramblePose} from '../shield/grip.js'
import {slopePose} from './slope.js'
import {ascentClip} from './ascent.js'
import {Euler} from '../vendor/three.module.js'
const point=vec(),arm=vec(),wrist=vec(),axis=new Euler()
const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
function reach(q,target,s,stone=0){
  // Keep the wrist on the arm's arc through a big shoulder turn.
  arm.set(.202*s,.419,.002).applyEuler(axis.set(q.tilt,q.yaw,q.roll,'YXZ'))
  arm.x+=q.x;arm.y+=q.y;arm.z+=q.z
  wrist.set(0,.047,0).applyEuler(axis.set(q.handPitch,q.handYaw,q.handRoll,'YXZ'))
  target.add(wrist).sub(arm)
  if(q.p.climb&&q.p.climb.grip<1&&!q.p.climb.over){
    // Circle a trailing hand out past the shoulder as the runner
    // catches stone. A straight interpolation crosses the biceps.
    const k=q.p.climb.grip
    const sweep=4*k*(1-k)*(1-ease(.147,.45,target.length()))
    target.x+=s*.187*sweep
    target.z-=.052*sweep
  }
  // On an open rock face slide a high placement down a little to
  // meet the rock, instead of shortening the reach into thin air.
  if(stone>0){
    const limit=Math.sqrt(max(.001,.588*.588-target.x*target.x-target.z*target.z))
    target.y=mix(target.y,clamp(target.y,-limit,limit),stone)
  }
  target.clampLength(0,.589).add(arm).sub(wrist)
}
function toe(boot,k,x,y,z,pitch,yaw=0){
  boot.position.lerp(point.set(x,y,z),k)
  boot.rotation.x=mix(boot.rotation.x,pitch,k)
  boot.rotation.y=mix(boot.rotation.y,yaw,k)
}
const bicycle={
  torso(q){
    const {manual:m,whip:w,salute:h}=q.p
    // The front wheel rises as the hips travel behind the saddle. A
    // thrown frame turns farther than the shoulders or the eyeline.
    q.z=mix(q.z,.254,m)-.047*abs(w)
    q.y=mix(q.y,1.059,m)+.019*abs(w)+.041*h
    q.tilt=mix(q.tilt,-.567,m)+.044*abs(w)+.132*h
    q.yaw+=.242*w+.134*h
    q.roll+=.136*w+.119*h
    q.headPitch-=.447*m
    q.headYaw+=.731*w+.121*h
    q.headRoll+=.283*w
  },
  feet(q,shoe,s){
    const h=q.p.salute
    if(s>0&&h){
      toe(shoe,h,.753,.787,.546,-.711,-.856)
      q.legX+=h*.63
    }
  },
  hands(q,target,s){
    // The bell is on the right of the bars. Wave with the other hand.
    const h=q.p.salute
    if(s<0&&h){
      target.lerp(point.set(-.675,1.753,.012),h)
      q.handPitch=mix(q.handPitch,.061,h)
      q.handRoll=mix(q.handRoll,-1.968,h)
      q.elbowX-=.77*h
      reach(q,target,s)
    }else{
      q.elbowX-=.282*q.p.whip
      q.elbowY+=.252*s*q.p.whip
    }
  }
}
const steps={
  torso(q){
    const p=q.p,s=q.side=p.leadFoot||1
    const slide=p.slide||0
    const r=q.arc=(p.bound||p.longJump)&&!p.grounded?ease(.012,.202,p.air)*ease(.015,.82,p.clearance):0
    const high=q.high=p.bound===2?r:0
    const long=q.long=p.longJump?r:0
    const lift=q.lift=cos(PI*clamp(p.air/.964))
    q.y=mix(q.y,.389+.016*sin(q.t*18),slide)-.047*r
    q.x=mix(q.x,-.038*s,slide)
    q.z=mix(q.z,-.041,slide)
    q.tilt=mix(q.tilt,.075,slide)-.18*long+.065*high
    q.yaw+=s*(.326*slide+.133*r+.476*high)
    q.roll+=s*(.177*slide+.214*lift*high)
    q.headPitch-=.141*slide-.053*long
    q.headYaw-=s*(.316*high+.214*slide)
    q.headRoll-=.212*s*slide
  },
  feet(q,shoe,s){
    const lead=q.side===s,r=q.arc,k=q.p.slide||0
    if(lead){
      toe(shoe,r,.148*s,.257+.239*q.high,-.497-.181*q.long-.086*q.high,.119)
      toe(shoe,k,.146*s,.117,-.767,.332,-.086*s)
    }else{
      toe(shoe,r,.189*s,.33+.171*q.high,.6+.063*q.long,-1.03)
      toe(shoe,k,.251*s,.204,.537,-1.231,-.387*s)
      q.legX=mix(q.legX,s*.844,k)
      q.legY=mix(q.legY,-.88,k)
      q.legZ=mix(q.legZ,-.67,k)
    }
  },
  hands(q,target,s){
    const lead=q.side===s,h=q.high,k=q.p.slide||0
    const sweep=(lead?1:-1)*q.lift
    if(q.arc){
      target.lerp(point.set(s*(.486+.225*h),q.y+.211+.284*sweep+.178*h,.316*q.long-.302*sweep),q.arc)
      q.handRoll+=s*(.42*q.long+.615*h)
    }
    if(lead)target.lerp(point.set(s*.49,.337,.256),k)
    else target.lerp(point.set(s*.359,.871,-.562),k)
    q.handRoll=mix(q.handRoll,s*(lead?.45:1.26),k)
    q.elbowX=mix(q.elbowX,s*.725,k)
    q.elbowY=mix(q.elbowY,-.412,k)
    reach(q,target,s)
  }
}

// Let a planted hand stay on its actual rung while the root rises.
// Alternating pairs transfer weight across the diagonal of the body.
function rung(q,s,hand){
  const {step,phase}=q.p.climb
  const center=hand?1.632:.522
  const k=(phase+center/step)*.25+((hand?s>0:s<0)?.5:0)
  const t=k-Math.floor(k)
  q.release=sin(PI*ease(.292,1,t))
  return center+(ease(.292,1,t)-t)*4*step
}
const climbing={
  torso(q){
    const p=q.p,c=p.climb,k=c.grip,s=q.side=p.leadFoot||1
    const pull=q.pull=c.ladder?ease(.031,.489,c.over):1
    const sway=q.sway=c.ladder?.069*sin(c.phase*PI*.5):0
    q.x=mix(q.x,sway*(1-pull)-s*.094*pull,k)
    q.y=mix(q.y,.877-.248*pull,k)
    q.z=mix(q.z,.024+.002*pull,k)
    q.tilt=mix(q.tilt,-.139-.494*pull,k)
    q.yaw=mix(q.yaw,-sway*1.54+.304*s*pull,k)
    q.roll=mix(q.roll,-sway+.221*s*pull,k)
    q.headPitch=mix(q.headPitch,.49-.532*pull,k)
    q.headYaw=mix(q.headYaw,-.141*s*pull,k)
  },
  feet(q,shoe,s){
    const c=q.p.climb,lead=q.side===s,a=q.pull
    const h=c.ladder?rung(q,s,false):.295
    const z=c.ladder?-.232+.19*q.release:.073
    // The rung centre is 394 mm ahead and its radius is 36 mm.
    // Put the tread on the top of the bar and clear it on recovery.
    const pitch=c.ladder?-.079-.309*q.release:-.197
    toe(shoe,c.grip,s*mix(.157,.23,a),mix(h+(c.ladder?.135:.092),lead?.33:.25,a),
       mix(z,lead?-.436:.447,a),mix(pitch,lead?-.206:-1.14,a))
    q.legX=mix(q.legX,s*(.91+.393*a),c.grip)
  },
  hands(q,target,s){
    const c=q.p.climb,lead=q.side===s
    const lift=c.ladder?rung(q,s,true):1.05
    const weight=c.ladder?ease(.049,.47,c.over):1
    const holding=c.ladder?1-ease(.471,.766,c.over):lead||c.tall?1:0
    const high=c.ladder?min(lift,c.lip+.77):max(.375,c.lip+.186)
    const depth=c.ladder?-.401+.112*q.release:-.46+.321*c.over
    const grasp=mix(high,c.ladder?.657:high,weight)
    target.lerp(point.set(s*mix(.618,c.ladder?.333:.349,holding),mix(.821,grasp,holding),
      mix(.189,depth,holding)),c.grip)
    q.handPitch=mix(q.handPitch,1.71-.426*weight,c.grip)
    q.handRoll=mix(q.handRoll,s*.72,c.grip)
    q.elbowX=mix(q.elbowX,s*.741,c.grip)
    q.elbowY=mix(q.elbowY,-.868+.771*weight,c.grip)
    q.elbowZ=mix(q.elbowZ,.74,c.grip)
    reach(q,target,s)
  }
}
const gutter={
  torso(q){
    const c=q.p.climb,k=c.grip
    // The physics shimmy stops on the first frame of a hoist. Let
    // the last hand and shoe finish the transfer under the weight.
    if(q.rim!==c||!c.over){
      q.rim=c;q.lastShift=c.shift;q.leading=q.p.leadFoot||1
    }
    q.cross=mix(q.lastShift,c.shift,ease(0,.33,c.over))
    const wave=sin(PI*c.phase)*q.cross
    const high=q.hoist=ease(.032,.494,c.over)
    const lead=q.side=q.p.leadFoot||1
    q.x=mix(q.x,.042*wave-.074*lead*high,k)
    q.y=mix(q.y,.878-.199*high,k)
    q.z=mix(q.z,.067+.043*wave-.032*high,k)
    q.tilt=mix(q.tilt,-.127-.522*high,k)
    q.roll=mix(q.roll,-.083*wave+.196*lead*high,k)
    q.yaw=mix(q.yaw,.098*wave+.282*lead*high,k)
    q.headPitch=mix(q.headPitch,.649-.647*high,k)
    q.headYaw=mix(q.headYaw,-.317*wave,k)
  },
  feet(q,shoe,s){
    const c=q.p.climb,lead=s===q.side
    const up=ease(.211,.627,c.over)
    const hang=c.grip+.639*c.dip*(1-c.grip)
    const wave=.098*cos(PI*c.phase)*s*q.cross
    const stance=mix(s===q.leading?1:0,lead?1:0,ease(.011,.292,c.over))
    toe(shoe,hang,s*.192,.275+.107*stance+wave+.136*c.dip,
      -.411+.125*stance,-.42)
    toe(shoe,up*(1-ease(.596,.878,c.over)),.244*s,lead?.446:.314,
      lead?-.436:.392,lead?-.131:-.923)
    q.legX=mix(q.legX,s*(.772+.436*up),hang)
    q.legY=mix(q.legY,.327,hang)
  },
  hands(q,target,s){
    const c=q.p.climb,k=c.grip
    const t=(c.phase+(s>0?1:0))*.5
    const f=t-Math.floor(t)
    const offset=.903*(ease(.194,.806,f)-f)*q.cross
    const loose=sin(PI*ease(.194,.806,f))*q.cross
    target.lerp(point.set(.277*s+offset,max(.532,c.lip)-.018-.124*loose,-c.depth+.016+.117*loose),k)
    q.handPitch=mix(q.handPitch,1.439-.41*q.hoist,k)
    q.handRoll=mix(q.handRoll,.749*s,k)
    q.elbowX=mix(q.elbowX,s*.854,k)
    q.elbowY=mix(q.elbowY,-.445,k)
    q.elbowZ=mix(q.elbowZ,.92,k)
    reach(q,target,s)
  }
}
const scrambling=scramblePose(reach,toe,point)
const downhill=slopePose(reach)
const uphill=ascentClip(reach,toe,point)
export function traverseClip(p){
  if(p.mode==='foot'&&p.knots?.kind)return p.knots.pose
  if(p.mode==='foot'&&p.climb?.rock)return scrambling
  if(p.mode==='foot'&&p.climb?.gutter)return gutter
  if(p.mode==='bike'&&(p.manual>.001||abs(p.whip)>.001||p.salute>.001))return bicycle
  if(p.mode==='foot'&&p.climb)return climbing
  if(p.mode==='foot'&&p.slopeMove?.kind==='slide')return downhill
  if(p.mode==='foot'&&p.slopeMove?.kind==='climb')return uphill
  if(p.mode==='foot'&&(p.slide>.001||p.bound||p.longJump))return steps
  return null
}
