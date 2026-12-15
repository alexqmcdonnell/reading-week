// Planted soles, a long supporting leg and a free knee. Each person
// keeps the same footprint between shifts of weight. Terrain probes,
// snow, the shoe model and the leg solver all use these same offsets.
import {abs,atan2,clamp,cos,hash,max,min,mix,PI,sin,sqrt,up,vec} from './sculpt.js'
import {Quaternion} from '../vendor/three.module.js'
import {ease,pulse} from './acting.js'

// Half-width, stagger, heel line, turnout. +Z points behind the actor.
const pairs=[
 [.122,.041,.033,.127],[.101,-.049,.037,.095],[.143,.029,.024,.177],
 [.113,-.062,.041,.134],[.132,.014,.017,.112],[.117,.057,.041,.162]
]
function pair(p){
 const i=p.seed==null?p.outfit||0:hash(43+p.seed)
 return pairs[(i>>>0)%pairs.length]
}
export function stance(p){
 if(p.mode!=='foot'||p.grounded===false||p.climb||p.slopeMove||p.knots?.kind||p.glide||p.gliding||p.dive||p.helm||
    p.sportPose||p.dismount>.302||p.boardBoat||p.pullUp||p.aside||p.slide>.001||p.bound||p.longJump||
    p.gesture==='zip'||p.gesture==='balance')return 0
 const recover=p.dismount?1-ease(p.dismount/.302):1
 return recover*(1-ease((p.speed||0)/1.38))
}
export function plant(shoe,s,p,weight){
 const [x,z,line,a]=pair(p)
 shoe.position.x+=s*(x-.107)*weight
 shoe.position.z+=((z-.051)*s+line)*weight
 shoe.rotation.y-=s*(a-.084+z*s*.49)*weight
 shoe.rotation.z-=s*.01*weight
}

// Rotate the sole into the supporting plane, then solve the ankle
// height so the point 39 mm ahead of it stays at the sampled grade.
const tilt=new Quaternion(),normal=vec()
export function grade(shoe,j){
 const u=j.gradeU,v=j.gradeV
 if(!u&&!v)return
 if(j.neighbour)shoe.position.y+=u*shoe.position.x+v*(shoe.position.z-.039)
 const length=normal.set(-u,1,-v).length()
 shoe.position.y+=.086*(length-1)+.039*v
 shoe.quaternion.premultiply(tilt.setFromUnitVectors(up,normal.multiplyScalar(1/length)))
}
const pivot=vec()
function reach(s,shoe,x,z,rot){
  pivot.set(s*.096,-.014,.005).applyQuaternion(rot)
  const u=pivot.x+x-shoe.x,w=pivot.z+z-shoe.z
  // 440 mm thigh, 423 mm calf. Leave two millimetres in reserve,
  // so a breath never snaps the knee through full extension.
  return shoe.y-pivot.y+sqrt(max(.001,.861*.861-u*u-w*w))
}
export function hipHeight(left,right,x,z,rot){
 const l=reach(-1,left,x,z,rot),r=reach(1,right,x,z,rot)
 // Ease through the crossover where both legs bear equal weight.
 return .5*(l+r-sqrt((l-r)*(l-r)+.00000144))
}

// A neighbour turns to the person calling them. Plant the inside
// foot and open the stance one shoe at a time. Work in accumulated
// radians to cross the north bearing without any special case.
function turning(j,p,t,dt,fresh){
 if(p.distance>19||!p.slot||p.onBoard||p.speed>.027||p.gesture==='dance'||!dt||!Number.isFinite(p.yaw)){
   j.pivot=null;return
 }
 const a=j.pivot
 if(!a||fresh||t-a.last>.21||abs(p.x-a.x)+abs(p.z-a.z)>.014){
   j.pivot={x:p.x,z:p.z,yaw:p.yaw,last:t,heading:0,left:0,right:0,s:0,rise:0}
   return
 }
 const delta=atan2(sin(p.yaw-a.yaw),cos(p.yaw-a.yaw))
 a.heading+=delta;a.yaw=p.yaw;a.last=t
 if(abs(delta)>.638){j.pivot=null;return}
 if(!a.s){
   const l=abs(a.left-a.heading),r=abs(a.right-a.heading)
   if(max(l,r)<.103)return
   a.s=abs(l-r)<.01?(delta>0?1:-1):r>l?1:-1
   a.from=a.s>0?a.right:a.left
   a.since=t-min(dt*.531,.032)
   a.span=.209-.066*clamp(abs(delta)/dt*.352)
 }
 const u=clamp((t-a.since)/a.span)
 const lift=sin(PI*u)
 const predict=clamp(delta/dt*.059,-.176,.176)
 const end=a.heading+predict
 const angle=mix(a.from,end,ease(u))
 a.rise=lift*(.033+.039*clamp(abs(end-a.from)*1.27))
 if(a.s>0)a.right=angle
 else a.left=angle
 if(u===1){a.rise=0;a.s=0}
}
export function pivotStep(shoe,s,a){
 const offset=(s>0?a.right:a.left)-a.heading
 const c=cos(offset),u=sin(offset),pos=shoe.position
 const lift=a.s===s?a.rise:0
 pos.set(pos.x*c-pos.z*u,pos.y+lift,pos.z*c+pos.x*u)
 shoe.rotation.y-=offset
 shoe.rotation.x-=lift*2.32
}
// Hips lead the shoulders. Hands and breath keep different rhythms.
const student=['strap','shade','gloves','hip','straps','think','wool','quiet']
const musings=['think','fold','temple','gloves','think','hip']
const neighbour=['hip','quiet','strap','fold','shade','gloves','think','straps','wool','quiet','hip','temple']
export function waiting(rig,v,p,t,dt,planting,focus){
 const j=rig.still??={}
 const key=p.id??p
 const fresh=key!==j.person||t-j.time>.32||t<j.time||!(dt>0)||abs(j.x-p.x)+abs(j.z-p.z)>1.55
 j.x=p.x;j.z=p.z
 if(fresh){
   j.person=key
   const salt=hash((p.index??v.seed)+731)
   j.period=v.hero?8.72:7.42+(salt&511)*.007
   j.offset=v.hero?0:(salt>>>9)%275*.1431
   j.hand=v.hero?1:salt&1?-1:1
   j.pick=v.hero?0:(salt>>>16)%neighbour.length
   j.energy=v.hero?.924:.727+((salt>>>16)&255)*.00123
   j.weight=planting
 }
 j.time=t
 j.neighbour=!v.hero
 j.gradeU=p.soleX||0;j.gradeV=p.soleZ||0
 // Residents already have a local tangent for their contact shadow.
 // Reuse it outdoors on the same deck, including for smaller bodies.
 if(!v.hero){
   turning(j,p,t,dt,fresh)
   if(!p.room&&!p.onBoard&&!p.slot?.upstairs&&!p.interior&&!p.footDelta&&
      p.groundL==null&&p.groundR==null&&abs(p.shadeX-p.x)+abs(p.shadeZ-p.z)<.486){
     const a=sin(p.yaw||0),c=cos(p.yaw||0),u=p.shadeU||0,w=p.shadeV||0
     const wgt=planting*planting
     j.gradeU=(c*u+a*w)*wgt;j.gradeV=(c*w-a*u)*wgt
   }
 }
 // Settle into a stand after the landing dip. Don't immediately
 // reach back up for a strap on the first frame after a run.
 const speaking=p.speaking>t
 const talking=p.gesture==='talk'&&(speaking||p.engageUntil>t||p.chatUntil>t)
 const voice=talking?(speaking?1:.241):0
 j.talk=fresh?voice:mix(j.talk,voice,1-Math.exp(-max(0,dt)*(talking?11.69:4.3)))
 const available=planting>.68&&!p.climb&&!p.dismount&&!p.holdLeft&&!p.holdRight&&!p.highFive&&!p.umbrella&&
    !p.pet&&!(p.jumpAside>t)&&!(p.touchdown>.012)&&!(abs(p.turn)>.41)&&!speaking
 const free=available&&(!p.gesture||p.gesture==='talk'&&!talking)
 if(!free||fresh)j.since=fresh&&free?t-(v.hero?.46:1.64):t
 j.weight=mix(j.weight,planting,1-Math.exp(-max(0,dt)*(planting>j.weight?13:22)))
 const clock=t/j.period+j.offset
 const turn=Math.floor(clock),age=clock-turn
 const leading=(turn&1?-1:1)*j.hand
 const sweep=1-2*ease((age-.014)/.153)
 const lag=1-2*ease((age-.059)/.158)
 const stress=planting*j.weight*j.energy
 const balance=-leading*stress
 j.hip=balance*(.844*sweep+.062*cos(clock*15.971))
 j.chest=balance*(.873*lag+.065*sin(clock*16.53))
 j.side=leading
 const phrases=v.hero?student:neighbour
 const seek=phrases[((turn+j.pick)%phrases.length+phrases.length)%phrases.length]
 const inside=p.interior||p.room||p.slot?.interior||p.surface==='indoor'
 const name=(seek==='strap'||seek==='straps')&&!v.pack?'hip':
    seek==='wool'&&!v.neckwear?'temple':seek==='shade'&&(inside||p.night>.57)?'think':seek
 j.name=name
 const awake=free?ease((t-j.since-.33)/.566):0
 const daydream=(focus||abs(p.lookYaw)>.18||abs(p.lookPitch)>.17)?0:1
 const special=name==='shade'||name==='think'||name==='temple'||name==='gloves'
 const express=awake*planting*(special?daydream:1)
 const close=special?.518:v.hero?.641:.781
 const start=v.hero?.302:special?.319:.233
 const a=j.factor=name==='quiet'?0:express*pulse(age,start,start+.087,close,close+.098)
 j.nod=express*pulse(age,start-.044,start+.079,close-.033,close+.073)
 const tick=(age-start)*j.period
 j.tug=pulse(tick,.69,.995,1.136,1.611)
 j.turn=0;j.lean=0;j.roll=0;j.look=0;j.pitch=0;j.tilt=0;j.smile=0
 if(a||j.nod){
   const k=j.nod,waft=sin(tick*2.33)
   switch(name){
   case 'strap':case 'straps':
     j.lean=-.054*a-.059*a*j.tug
     j.roll=.048*a*leading
     j.pitch=daydream*(.032-.152*j.tug)*k
     j.turn=.054*leading*a
     j.smile=.084*a
     break
   case 'hip':
     j.turn=-.123*leading*a
     j.look=daydream*.157*leading*k
     j.lean=.052*a
     j.roll=-.051*leading*a
     break
   case 'shade':
     j.pitch=k*(.174+.034*waft)
     j.look=k*leading*(.17+.273*cos(tick*1.481))
     j.turn=.25*j.look
     j.tilt=.042*k*leading
     j.smile=.294*j.tug*k
     j.lean=-.036*a
     break
   case 'gloves':
     j.pitch=-.452*k
     j.turn=-.121*leading*a
     j.tilt=.079*leading*k
     j.lean=-.096*a
     break
   case 'think':
     j.pitch=k*(.033-.131*waft)
     j.look=-.23*leading*k
     j.tilt=.112*k*leading
     j.turn=-.068*leading*a
     j.smile=.156*a*j.tug
     break
   case 'fold':
     j.roll=.047*leading*a
     j.turn=-.151*leading*a
     j.pitch=-.032*daydream*k
     break
   case 'wool':case 'temple':
     j.tilt=-.116*k*leading
     j.pitch=-.164*k
     j.lean=-.031*a
     j.smile=.124*a
     break
   }
 }
 // Birches in the wind, or the bell? Give listeners at the same
 // gathering independent reactions. The attention system supplies
 // the actual bearing and pitch to the tower.
 const onDuty=available&&!v.hero&&p.slot&&!p.outing&&(!p.gesture||p.gesture==='talk'||p.gesture==='think')
 const peal=onDuty&&p.pealUntil>t&&!(p.chatUntil>t)
 const muse=onDuty&&p.gesture==='think'
 j.intent=peal?(j.pick%3===1&&p.night<.52?'shade':'ear'):muse?musings[j.pick%musings.length]:''
 if(j.intent){
   j.name=j.intent;j.factor=planting;j.side=j.hand
   j.turn=.083*j.hand;j.lean=peal?.013:-.024;j.roll=.047*j.hand
   j.look=0;j.pitch=muse&&!peal?-.114+.059*sin(t*2.136):0
   j.tilt=peal?.137*j.hand:.054*j.hand
   j.tug=.44+.34*sin(t*2.58)
   j.smile=peal?.361:0
 }else if(talking&&!speaking){
   // Answering nod rather than a second person delivering the line.
   j.pitch-=.096*pulse(age%.307,.11,.16,.17,.241)
   j.tilt+=j.hand*.057
 }
 return j
}

const end=vec()
function attach(bone,x,y,z){
 end.set(x,y,z).applyQuaternion(bone.quaternion).add(bone.position)
}
// The hand always meets the moving thing it is meant to touch.
// Wrist direction and elbow pole are adjusted before the common IK.
export function fidget(q,target,s,body,head,v){
 const a=q.factor
 if(!a)return
 const side=q.side,lead=side===s
 let x=s*.724,y=-.92,z=.281,roll=s*1.423,pitch=1.347,yaw=-s*.314
 switch(q.name){
 case 'straps':case 'strap':
   if(!lead&&q.name!=='straps')return
   attach(body,s*.178*v.width,.351-.037*q.tug-(lead?0:.054),-.169-.018*q.tug)
   pitch=.282
   roll=s*2.91
   x=s*.833;y=-1.561;z=-.038
   break
 case 'hip':
   if(!lead)return
   attach(body,s*.226*v.width,.061,-.047)
   pitch=.392;roll=s*.973;y=-.391;z=.911;x=1.464*s
   break
 case 'shade':
   if(!lead)return
   attach(head,s*.103,.206,-.226)
   pitch=.157;roll=s*3.986;y=.014;z=-.26;x=s*1.156
   break
 case 'think':
   if(lead){
     attach(head,.044*s,-.013,-.171)
     pitch=.116;roll=s*2.964;x=.413*s;y=-1.628;z=-.093
   }else{
     attach(body,-s*.086,.209,-.224)
     roll=s*1.972;x=s*1.162;y=-1.093;z=.235
   }
   break
 case 'gloves':
   if(lead){
     attach(body,-s*.028,.234,-.319)
     roll=s*1.693;pitch=.893
   }else{
     attach(body,-s*(.073+.046*q.tug),.209,-.304)
     roll=s*1.629;pitch=.724
   }
   x=s*.942;y=-1.238
   break
 case 'fold':
   attach(body,-s*.167,lead?.289:.206,lead?-.221:-.198)
   pitch=.458;roll=s*1.85;y=-1.18;z=.296;x=1.142*s
   break
 case 'wool':
   if(!lead)return
   attach(body,s*.132,.478-.027*q.tug,-.163-.034*q.tug)
   roll=s*2.776;pitch=.151;y=-1.29
   break
 case 'ear':
   if(!lead)return
   attach(head,s*.221,.101,-.006)
   roll=s*3.14;pitch=.134;yaw=-s*1.207;x=s*1.162;y=-.571;z=-.104
   break
 case 'temple':
   if(!lead)return
   attach(head,s*.192,.135+.036*q.tug,v.specs?-.102:-.047)
   roll=s*3.01;pitch=.196;z=-.276;y=-.812;x=s*1.139
   break
 default:return
 }
 const sweep=a*(1-a)
 target.lerp(end,a)
 target.x+=s*sweep*.194;target.z-=sweep*.447
 q.pitchHand=pitch;q.rollHand=roll;q.yawHand=yaw
 q.xElbow=x;q.yElbow=y;q.zElbow=z
 return true
}
