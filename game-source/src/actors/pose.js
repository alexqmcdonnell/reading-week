import * as T from '../vendor/three.module.js'
import {clamp,mix,PI,tau,sin,cos,abs,max,min,sqrt,atan2,hypot,vec} from './sculpt.js'
import {core,head,eyes,scarf,tail,pack,pelvis,limbs} from './outfits.js'
import {expression} from './expression.js'
import {strokePath,shaft} from './marine.js'
import {rainGrip} from './umbrella.js'
import {trail} from './cloth.js'
import {leap as flightStep,step,swing} from './leap.js'
import {finning} from './finning.js'
import {clip,pulse} from './acting.js'
import {handoff,easeBody,easeHead,easeHand,finishHand,turnElbow,climbingElbow,catchPose} from './handoff.js'
import {stance,plant,grade,pivotStep,waiting,hipHeight,fidget} from './standing.js'
import {cycleTilt,headset,grip,pedal,steerPoint} from '../cycles.js'
const down=vec(0,-1,0),sideAxis=vec(1,0,0)
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
function local(dst,bone,x,y,z){return dst.set(x,y,z).applyQuaternion(bone.quaternion).add(bone.position)}
function fraction(t){return t-Math.floor(t)}
// Radius of the circle where the upper and lower limb can meet. A small
// allowance near extension smooths the last few centimetres at toe-off.
const tangent=vec(),bend=vec(),middle=vec(),axis=vec(),V3=vec()
function beam(b,A,B){
 b.position.copy(A)
 axis.subVectors(B,A)
 const k=max(.0001,axis.length())
 b.scale.y=k
 b.quaternion.setFromUnitVectors(down,axis.multiplyScalar(1/k))
}
function ik(upper,lower,A,B,l,r,x,y,z,track){
 tangent.subVectors(B,A)
 const d=max(.002,tangent.length())
 tangent.multiplyScalar(1/d)
 bend.set(x,y,z)
 bend.addScaledVector(tangent,-tangent.dot(bend))
 if(bend.lengthSq()<.00001)bend.crossVectors(tangent,sideAxis)
 bend.normalize()
 if(track)turnElbow(track,tangent,bend)
 const flex=max(.0005,l*r*(1-((d*d-l*l-r*r)/(2*l*r))**2))
 const mid=clamp((d*d+l*l-r*r)/(2*d),.1*d,.9*d)
 const height=min(l,r,l*r/d*sqrt(flex/(l*r)))
 middle.copy(A).addScaledVector(tangent,mid).addScaledVector(bend,height)
 beam(upper,A,middle);beam(lower,middle,B)
}

function footwork(boot,s,phase,m,run,air,vy,wade,turn,ground,stance){
 const t=fraction(phase/tau+(s<0?.5:0))
 const contact=stance==null?.532-.203*run:clamp(stance,.185,.58)
 const step=.292+.095*run,heel=.29+.087*run
 let z,y=0,ax=0
 if(t<contact){
   const k=t/contact
   z=mix(-step,heel,k)
   ax=(.202-.113*run)*(1-smooth(k*5))-(.27+.27*run)*smooth((k-.64)/.36)
 }else{
   const k=(t-contact)/(1-contact),lift=sin(k*PI)
   const fold=sin(smooth(k)*PI)
   z=mix(heel,-step,smooth(k))+.186*run*sin(k*2*PI)*lift+.12*lift
   ax=mix(-.27-.27*run,.202-.113*run,smooth(k))-(.53+.53*run)*lift*(1-k)
   y=lift*(.076+.186*run+.115*wade)*(1.38-.98*k)+fold*.019
 }
 const tAir=smooth((vy+6)/11),jumpSide=s>0?1:-1
 const landY=clamp(ground||0,-.261,.261)
 let x=s*(.107-.016*run+.012*cos(tau*t)*m)+turn*.014
 z=mix(s*.051,z,m)
 y*=m;ax*=m
 if(air>0){
   z=mix(z,jumpSide>0?-.26+.355*(1-tAir):.417,air)
   y=mix(y,jumpSide>0?.17+.142*tAir:.162+.053*tAir,air)
   ax=mix(ax,jumpSide>0?-.17:-.78,air)
 }
 y+=.086*cos(ax)+(ax<0?.19:.073)*abs(sin(ax))
 boot.position.set(x,y+landY,z)
 boot.rotation.set(ax,-s*(.084-.063*m),s*.01,'YXZ')
}
// Carry the original shoe pose into its first lifting step. Between
// steps the subtraction cancels the actor's root motion exactly, leaving
// the supporting sole at a fixed world point on this piece of ground.
function sidelong(shoe,s,p,d,scale){
 const blend=s>0?d.blendR:d.blendL
 const lift=s>0?d.liftR:d.liftL
 const delta=((s>0?d.right:d.left)-d.progress)/scale
 const m=(1-blend)*clamp(d.speed/1.52)
 const run=(1-blend)*clamp(d.run??(d.speed-1.45)/3)
 footwork(shoe,s,d.stride,m,run,0,0,0,0,0)
 const boot=shoe.position,c=cos(p.yaw),a=sin(p.yaw)
 // If interrupted mid-stride, catch the trailing heel in place before
 // the leading foot is at its highest. Do not move the planted shoe.
 if(d.lead!==s&&!d.back){
   const settle=smooth(d.phase*4.5)
   boot.y=mix(boot.y,.086,settle)
   shoe.rotation.x*=1-settle
 }
 boot.x+=d.localX*delta
 boot.z+=d.localZ*delta
 const x=p.x+(boot.x*c-(boot.z-.039)*a)*scale,z=p.z+(boot.x*a+(boot.z-.039)*c)*scale
 boot.y+=clamp((d.ground(x,z)-p.y)/scale,-.23,.23)+(.107+.083*d.urgency)*lift
 shoe.rotation.x-=.23*lift
 shoe.rotation.y+=s*.18*lift
}
const anchorBoot={position:vec(),rotation:new T.Euler()}
// Reuse the exact heel path for small per-foot terrain probes. Return a
// world point at nominal grade so callers can safely compute an offset.
export function shoeAnchor(p,s,out=vec()){
 const speed=p.speed||0,move=clamp(speed/1.52)
 const run=clamp(p.run??(speed-1.45)/3)
 footwork(anchorBoot,s,p.stride||0,move,run,0,0,p.wade||0,clamp(p.turn||0,-4,4),0,p.stance)
 const weight=stance(p)
 if(weight)plant(anchorBoot,s,p,weight)
 const {x,z}=anchorBoot.position,c=cos(p.yaw||0),a=sin(p.yaw||0)
 const toe=z-.039
 out.x=(p.x||0)+x*c-toe*a
 out.z=(p.z||0)+x*a+toe*c
 out.y=p.y||0
 return out
}
const steer=new T.Quaternion(),target=vec(),ankle=vec(),pivot=vec(),shoulder=vec(),wrist=vec(),mountFoot=vec(),restFoot=vec()
const kitQ=new T.Quaternion(),kitEuler=new T.Euler()
function offsetRotate(b,q,x,y,z){
 b.quaternion.copy(q).multiply(kitQ.setFromEuler(kitEuler.set(x,y,z)))
}
function waveToward(f,s,t,phase){
 const k=sin(phase+t*5.4),dip=cos(t*5.4)
 if(s===1)f.set(.463+.101*k,1.677+.072*dip,-.129-.051*k)
}
function handGesture(target,gesture,s,t,phase,b,seat){
 const pulse=sin(t*2.05+phase),buzz=sin(t*5.31+phase)
 const y=b.position.y
 switch(gesture){
   case 'wave': case 'hello':
     if(s>0&&seat)target.set(.304+.052*buzz,y+.723+.031*pulse,-.129)
     else waveToward(target,s,t,phase)
     break
   case 'cheer':target.set(s*(.43+.107*pulse),y+.873+.126*buzz,-.095);break
   case 'point':if(s>0)target.set(.228,y+.497+.047*pulse,-.63);break
   case 'think':if(s>0)target.set(.013,y+.543,-.192)
                else target.set(-.008,y+.194,-.172);break
   case 'hands':target.set(.208*s,y+.585+.051*s*buzz,-.31-.022*pulse);break
   case 'talk':if(s>0)target.set(.276+.074*pulse,y+.322+.068*buzz,-.337-.07*pulse)
               else target.set(-.209,y+.126+.055*pulse,-.207-.076*buzz)
               break
   case 'read':target.set(.152*s,y+.248+.019*pulse,-.297-.039*s);break
   case 'sip':if(s>0){const k=smooth(2.4*(sin(phase+t*1.41)-.47));target.set(.177-.114*k,y+.307+.183*k,-.266+.032*k)}break
   case 'phone':if(s>0)target.set(.099,y+.346+.025*pulse,-.314)
                else target.set(-.015+.023*buzz,y+.368+.016*pulse,-.269)
                break
   case 'photo':target.set(.094*s,y+.612,-.246);break
   case 'carry':target.set(.206*s,y+.178,-.321);break
   case 'fish':target.set(.073*s,y+.231+.041*s,-.273-.053*s);break
   case 'play':target.set(.055+s*.249,y+.29+.097*s+.048*buzz*(s<0),-.297);break
   case 'garden':target.set(s*.167,y+.183+.086*s,-.328);break
 }
}

// A goose catches the player by surprise. The feet kick out in front,
// one palm flies higher, then the arms sweep wide to catch the landing.
const startled={
 torso(q){
   const {age,k,flinch,dip}=q
   q.y=mix(q.y,.904-.178*dip,k)
   q.z=mix(q.z,.018+.084*dip,k)
   q.tilt=mix(q.tilt,.46*flinch-.354*dip,k)
   q.yaw=mix(q.yaw,-.236*flinch+.095*dip,k)
   q.roll=mix(q.roll,.159*flinch-.113*dip,k)
   q.headPitch=mix(q.headPitch,.23*pulse(age,0,.068,.084,.164)-.21*flinch-.129*dip,k)
   q.headRoll-=.165*flinch
 },
 feet(q,shoe,s){
   const kick=q.k*(1-(1-q.air)**2)
   if(!kick)return
   const tucked=s>0
   shoe.position.lerp(tangent.set(s*.206,tucked?.403:.244,tucked?-.155:-.455),kick)
   shoe.rotation.x=mix(shoe.rotation.x,tucked?-.43:.39,kick)
   shoe.rotation.y=mix(shoe.rotation.y,-s*.326,kick)
   q.legX+=s*.23*kick
 },
 hands(q,target,s){
   const {age,k,dip}=q
   const up=pulse(age,s>0?.035:0,s>0?.188:.143,.229,.425)*(1-.54*dip)
   const out=.257+.123*up+.183*dip
   target.lerp(tangent.set(shoulder.x+s*out,shoulder.y-.221+(.468+.1*s)*up,shoulder.z-.267-.062*dip),k)
   q.handRoll=mix(q.handRoll,s*(1.29+1.466*up),k)
   q.handPitch=mix(q.handPitch,.55-.34*up,k)
   q.elbowX=mix(q.elbowX,s*.84,k)
   q.elbowY=mix(q.elbowY,-.89,k)
   q.elbowZ=mix(q.elbowZ,.16,k)
 }
}

export function pose(rig,v,p,dt,time){
 const b=rig.bones,body=b[core],face=b[head],hat=b[eyes],hip=b[pelvis],bag=b[pack]
 const ride=p.mode==='seat'&&p.loonRide
 const speed=ride?0:p.speed||0,phase=p.stride||0,lean=p.lean||0,turn=clamp(p.turn||0,-4,4)
 const cycle=p.mode==='bike',boat=p.mode==='canoe',swim=p.mode==='swim',seat=p.mode==='seat'&&!ride
 const sitting=seat||boat,slip=p.slip||0,steering=p.steer||0,stroke=p.stroke||1
 const run=clamp(p.run??(speed-1.45)/3),wade=p.wade||0,move=clamp(speed/1.52)
 const climbing=!!(p.climb?.ladder||p.climb?.gutter)
 const transferPose=v.hero?catchPose(rig,p,time,dt,climbing):null
 const catchFrom=transferPose?.on?transferPose.bones:null
 const release=transferPose&&!transferPose.on?transferPose.weight:0
 const inFlight=!climbing&&p.grounded===false&&!ride&&!swim&&!boat&&!seat?smooth((p.air||0)/.12):0
 const jumpPose=v.hero&&!climbing&&p.mode==='foot'&&(inFlight||p.touchdown>.001||rig.flightStep?.dip>.001)
    &&!(p.dive||p.pullUp||p.boardBoat||p.sportPose||p.dismount||p.flyingFins&&time-p.flyingAt<1)
    ?flightStep(rig,p,time,dt,inFlight):null
 const air=jumpPose?.air??inFlight
 const leap=time-(p.flyingAt??-10)
 const vault=p.flyingFins&&air&&!p.gliding&&leap>=0&&leap<1?smooth((1-leap)/.297):0
 const jump=p.takeoff||0,landing=jumpPose?.dip??p.touchdown??0
 const cadence=p.cadence??(cycle?speed*.819:0),gear=clamp(abs(cadence)/10)
 const transfer=clamp(p.mount??1),mount=smooth(transfer),over=sin(mount*PI),pump=cycle?clamp(p.pump||0):0
 const t=time+v.seed*.623,beat=sin(t*2.63),breath=sin(t*2.13+.8)
 const stroll=sin(phase),strike=cos(phase),drift=sin(t*.947)*.012
 const travel=move*(1-air)
 const angling=boat&&p.gesture==='fish'&&!!p.angling
 const nibble=p.gesture==='eat'?(p.eat??0):0
 const liftCup=p.sip==null?0:smooth(p.sip/.23)*smooth((1-p.sip)/.222)
 const sip=p.sip==null?smooth(2.4*(sin(t*1.41+v.seed)-.47)):smooth(1-abs(p.sip-.44)/.235)
 const liftFood=smooth(nibble/.218)*smooth((1-nibble)/.16)
 const bite=max(smooth(1-abs(nibble-.44)/.157),smooth(1-abs(nibble-.682)/.126))
 const pet=p.pet||0,love=smooth(pet/.262)*smooth((1-pet)/.238)
 // No phones on Bellwether. Anyone scrolling is reading a paperback instead.
 const gesture=(p.gesture==='phone'?(v.hero?'think':'read'):p.gesture)||'',look=clamp(p.lookYaw||0,-1.08,1.08)
 // Match a single world-space tap on two rigs of different heights.
 // The reach eases independently of the stride. Walking away is allowed.
 const five=p.mode==='foot'&&!p.glide&&!p.dive&&!p.sportPose&&!p.slopeMove&&!p.climb?p.highFive:null
 const rolling=cycle&&p.rollingTap
 const handSide=five?.side===-1?-1:1
 const raised=five?pulse(five.t,.035,.369,.582,.964):0
 const slap=five?pulse(five.t,.253,.483,.527,.764):0
 const scale=cycle||boat?1:v.scale
 rig.root.scale.setScalar(scale)
 // At a standstill the rider tips the bike a little and puts the left
 // foot down, the right still on its pedal. Settle in, push off smoothly.
 if(cycle){
   const want=p.grounded!==false&&speed<.45&&transfer>.98&&!air&&!(p.manual>.01)&&!(p.whip>.01)?1:0
   p.footDown=(p.footDown||0)+(want-(p.footDown||0))*(1-Math.exp(-dt*(want?4.5:9)))
 }else p.footDown=0
 if(cycle)p.glideK=(p.glideK||0)+((p.glideOff?1:0)-(p.glideK||0))*(1-Math.exp(-dt*7))
 else p.glideK=0
 if(cycle||boat)cycleTilt(rig.root,p)
 else{
   rig.root.position.set(p.x||0,p.y||0,p.z||0)
   if(ride){
     const u=clamp(p.birdSeat??1)
     rig.root.rotation.set((p.pitch||0)*u,-(p.yaw||0),(p.bank||0)*u,'YXZ')
   }else rig.root.rotation.set(0,-(p.yaw||0),0)
 }
 let x=drift*(1-move)+.024*stroll*travel
 let y=.913+.005*breath-(.022+.033*run)*cos(2*phase-.76-.424*run)*travel-.026*run
 let z=.012,tilt=-.009-(.055+.209*run)*travel,yaw=.044*beat*(1-move)-(.095+.112*run)*strike*travel
 let roll=.024*stroll*travel-.36*lean,headPitch=0,headYaw=-look+.028*sin(t*1.23),headRoll=.013*breath
 const sail=boat&&!angling?clamp(p.sail||0):0
 const pace=clamp(speed/11),effort=angling?0:(p.paddle||0)*(1-smooth(sail/.41))
 const oar=boat&&!angling?strokePath(rig,p,time,phase,stroke,effort):null
 const focus=v.hero&&rig.focus?.active&&rig.focus.owner===p&&time===rig.focus.last?rig.focus:null
 const rest=p.mode==='foot'&&!air&&(!gesture||gesture==='talk')?(1-move)*(1-clamp(abs(turn))):0
 const planted=climbing?smooth(((p.climb.over||0)-.638)/.35):stance(p)
 const still=planted?waiting(rig,v,p,time,dt,planted,focus):null
 const relax=still?.hip||0
 const glance=focus?0:rest*(1-clamp(abs(look)*4))*pulse(fraction(t*.118),.267,.388,.5,.627)*sin(t*1.634+.58)
 const drive=clamp((p.accel||0)/10,-1,1)*travel
 const contact=sin(phase*2+.32)*run*travel
 const drag=clamp(-turn*.081,-.28,.28)*travel
 const aside=!v.hero&&p.mode==='foot'&&!p.outing?p.aside:null
 const shift=aside?sin(PI*aside.progress):0
 const saluteAge=time-(p.saluteAt??-100)
 const salute=!v.hero&&saluteAge>=0&&saluteAge<1.168?pulse(saluteAge,.022,.21,.79,1.168):0
 const crestAge=time-(p.terraceAt??-100)
 const crest=crestAge>=0&&crestAge<1.08&&!v.hero&&!aside&&!cycle&&!p.umbrella&&!p.outing&&!p.holdLeft&&!p.holdRight&&
   (sitting||p.mode==='foot')&&(!gesture||['talk','wave','listen','think','hands','cheer','hum','clap'].includes(gesture))
   ?pulse(crestAge,.064,.408,.625,1.08):0
 let q=clip(rig,p,t,phase,seat,lean,time)
 if(!q&&v.hero&&p.mode==='foot'&&p.honkedAt!=null&&!gesture&&!five&&!p.sportPose&&!p.climb){
   const age=time-p.honkedAt
   if(age>0&&age<.62){
     // Use the leap solver's actual contact on a slope or a short hop.
     const dip=clamp(landing*1.89)
     q={act:startled,age,air,dip,k:pulse(age,0,.096,.405,.62),
       flinch:pulse(age,0,.123,.184,.335)*(1-dip)}
   }
 }
 if(cycle){
   headset(p,steer)
   const pedalDown=sin(p.pedal||0),pressure=cos(p.pedal||0)
   // Press onto the forward pedal, then switch weight over the next.
   // Three racers can have the same speed but a distinct rhythm and tuck.
   const balance=mount*(1-pump)*(1-air)*(1-clamp(abs(lean)*1.67))
   const push=v.hero?clamp((p.accel||0)*.144):.49+.427*sin(t*2.014+v.seed*1.52)
   const load=gear*balance*smooth((speed-1.05)*.34)
   const sprint=load*clamp(push+.294*pace+.371*max(0,p.pitch||0))
   const leanBack=balance*clamp(p.braking||0)*pace
   x=-.34*(1-mount)+.013*pedalDown*gear-.023*lean
   // Keep weight over the planted shoe until the inside knee
   // has cleared the step-through. Rise only as the heel lifts.
   const crouch=pulse(transfer,0,.157,.206,.424),swing=pulse(transfer,.318,.579,.641,.947)
   const seated=pulse(transfer,.67,.817,.858,1),grasp=smooth(transfer/.554)
   y=mix(.955,1.093,smooth((transfer-.203)/.797))+.073*swing-.081*crouch-.022*seated-.047*landing+.013*gear+.059*air-.074*pump
   z=mix(.014,.19+.016*pace+.016*landing,mount)-.074*over+.042*pump
   yaw=-steering*.46-.028*pedalDown*gear-.176*over
   // A rider at walking pace can turn the bars by almost 50°. Move
   // the outside shoulder into the reach without stretching the arm.
   const reach=abs(steering)*(1-smooth(pace*1.63))*grasp
   tilt=mix(-.017,-.414-.18*pace-.074*gear-.115*landing+.17*air,grasp)-.16*crouch-.231*pump-.294*reach
   roll=.16*lean-.025*pressure*gear-.104*over
   headYaw+=-steering*.54-.18*slip-.232*over
   headPitch=.114*pace-.08*(p.pitch||0)-.176*over+.116*pump
   headRoll=.48*lean
   x+=pressure*(.031*load+.055*sprint)
   y+=sprint*(.014+.059*pressure*pressure)+.005*load*cos(t*4.46)
   z-=.104*sprint-.049*leanBack
   tilt+=.238*leanBack-.162*sprint+.031*load*pedalDown
   roll-=pressure*(.041*load+.081*sprint)
   yaw+=pedalDown*(.046*load+.069*sprint)
   headRoll+=pressure*.046*load
   headPitch+=.108*sprint-.085*leanBack+.018*load*pedalDown
   // The secret dismount: both legs on the left, standing on one pedal.
   const gl=smooth(clamp(p.glideK||0))
   if(gl>.001){
     x-=.19*gl;y+=.15*gl;z-=.03*gl
     roll+=.1*gl;yaw+=.32*gl
     tilt=mix(tilt,-.22,gl)
     headYaw-=.25*gl
   }
   if(p.rivalry!=null){
     // The race solver supplies the passing side. Lead the turn with the
     // eyes and neck, let the shoulders follow without leaving the bars.
     const k=clamp(p.rivalry)
     yaw-=.164*look*k
     headYaw-=.331*look*k
     headRoll+=.077*look*k
     headPitch+=k*(.052+.036*sin(t*9.78))
   }else if(!v.hero&&!look){
     const glance=pulse(fraction(t*.149),.143,.177,.231,.293)*load
     const side=v.seed%3===0?-1:1
     headYaw+=side*glance*.792
     yaw+=side*glance*.114
   }
   if(rolling){
     // Look first, then rise out of the tuck, weight on the other bar.
     const {side:s,lift:k,look,reach,bounce}=rolling
     x+=s*.023*k
     y+=.029*k-.024*bounce
     tilt+=.139*k-.044*bounce
     roll-=s*(.093+.071*reach)*k
     yaw-=s*.129*k
     headYaw=mix(headYaw,-s*(1.088-.159*reach),look)
     headRoll+=s*(.071*look+.081*bounce)
     headPitch+=.044*look-.111*bounce
   }
 }else if(sitting){
   x=0
   y=(boat?.26:(p.seatHeight??.459))+.107+.004*breath
   z=boat?.073:0
   tilt=boat?-.16-.22*effort*cos(phase):-.09+.033*breath
   yaw=oar?oar.turn*.238*effort*cos(phase):0
   roll=oar?-.077*oar.turn*effort:0
   if(sail){
     const pull=smooth((sail-.316)/.641),lift=sin(PI*sail)
     z+=.026*pull-.057*lift
     tilt=mix(tilt,.137+.027*sin(t*3.41),pull)-.197*lift
     roll-=.074*pull+.073*lift
     yaw+=.106*pull+.131*lift
     headPitch+=.04*lift+.022*pull
     headYaw+=.097*pull*sin(t*1.27)
   }
 }else if(swim){
   x=0;y=1.051+.028*cos(phase*2);z=.122
   tilt=-.73-.36*move
   yaw=-.096*cos(phase)
   roll=.158*stroll*move
   headPitch=-.15;headYaw+=.18*stroll;headRoll=.157*stroll
   // The water polo pop: rise upright, chest out of the water.
   const hop=smooth(clamp((p.swimHop||0)*1.4))
   if(hop){tilt=mix(tilt,-.08,hop);headPitch=mix(headPitch,.12,hop);roll*=1-hop}
 }else{
   x+=.061*relax-.032*drag
   if(still){
     x-=drift*planted*.83
     z+=.019*planted+.008*still.chest
     tilt+=still.lean
     yaw+=still.turn-.019*beat*planted
     roll+=still.roll
     headYaw+=still.look
     headPitch+=still.pitch
     headRoll+=still.tilt
   }
   tilt-=.194*landing+.078*air+.067*drive+.029*contact
   y+=.023*air-.132*landing-.029*jump-.012*abs(relax)
   z+=.062*landing-.021*drive
   yaw+=.092*(still?.chest||0)
   roll+=-.091*(still?.chest||0)+.176*drag
   headYaw+=-.061*turn+(v.hero?.157:.275)*glance
   headRoll-=.277*lean-.057*relax
   headPitch+=.029*rest*breath+.043*drive+.014*contact
   if(focus){
     headYaw-=focus.yaw
     headPitch+=focus.pitch
     headRoll+=focus.tilt
     yaw-=.063*focus.yaw
   }
 }
 // The low shoe on a steep path sets the supporting hip. Ease the
 // remaining drop through both knees without changing either heel path.
 if(v.hero&&p.mode==='foot'&&!p.sportPose&&!p.glide&&!p.boardBoat&&!p.dive){
   const l=p.groundL||0,r=p.groundR||0
   const slope=p.grounded?clamp(r-l,-.24,.24):0
   const under=p.grounded?max(0,-.019-min(l,r)):0
   const k=clamp(dt*17.5)
   const sink=rig.sink=!rig.sink||time-rig.sinkAt>.12?under:mix(rig.sink,under,k)
   rig.sinkAt=time
   y-=.476*under+.274*sink
   roll+=.181*slope
   headRoll-=.091*slope
 }
 // Fit the hips once to the real footprints. Held objects, pets,
 // sports and landings add their own reaches and dips afterwards.
 let counter=0
 if(still){
   for(const {s,foot} of limbs){
     const g=(s>0?p.groundR:p.groundL)??p.footDelta?.[s>0?1:0]
     footwork(b[foot],s,phase,move,run,0,0,wade,turn,g,p.stance)
     plant(b[foot],s,p,planted)
     if(still.pivot)pivotStep(b[foot],s,still.pivot)
     grade(b[foot],still)
   }
   if(still.pivot?.s){
     x-=.39*still.pivot.rise*still.pivot.s
     roll-=.43*still.pivot.rise*still.pivot.s
   }
   const left=b[limbs[0].foot].position,right=b[limbs[1].foot].position
   counter=.084*relax+clamp(.864*(right.y-left.y),-.154,.154)*planted
   const rot=kitQ.setFromEuler(kitEuler.set(tilt*.34,-yaw*.39,roll*.44+counter))
   const tall=hipHeight(left,right,x,z,rot)
   y=mix(y,tall+.00071*breath-.132*landing-.029*jump,planted)
 }
 if(jumpPose){
   const {foot,fan,crest,down,up,weight,dip}=jumpPose
   y+=air*(.034*up-.068*crest)-.053*dip
   tilt+=air*(.037*up-.164*crest-.084*down)-.12*weight
   yaw-=.241*foot*air*(1-.709*fan)
   roll+=foot*air*(.126*up-.107*fan)
   headRoll-=.081*foot*crest*air
   headPitch+=air*(.252*up+.057*crest-.212*down)-.128*dip
 }
 if(!cycle&&!swim&&!boat){
   if(!still?.intent&&['read','phone','think','garden'].includes(gesture))headPitch-=.33
   if(gesture==='sip')headPitch+=.21*sip-.073*liftCup
   if(gesture==='eat'){
     headPitch+=liftFood*(-.213+.204*bite)
     headRoll+=.085*liftFood-.056*bite
     headYaw-=.148*(liftFood-bite)
   }
   if(gesture==='pet'||gesture==='paw'||gesture==='blink'){
     y-=.147*love;tilt-=.289*love;z-=.024*love
     headPitch-=.157*love;headRoll-=.086*love
   }
   if(gesture==='zip'){
     x=.018*beat;y=.934+.012*cos(t*2.77);z=.023+.031*sin(t*2.27)
     tilt=.037+.04*sin(t*2.27);roll=-.062*beat;yaw=.032*breath
     headRoll=-.03*beat;headPitch=-.079
   }else if(gesture==='balance'){
     roll=.119*beat+.097*lean
     headPitch-=.104;headRoll=-roll*.61
   }
   if(gesture==='talk')headPitch+=.041*sin(t*4.91)
   if(gesture==='photo')headPitch+=.034
   if(gesture==='wave')headRoll+=.049
   if(gesture==='peace'){
     headRoll+=.129+.023*sin(t*3.73)
     headPitch+=.058
     yaw+=.032
   }
 }
 if(catchFrom){
   const torso=catchFrom[core]
   x=torso.at.x;y=torso.at.y;z=torso.at.z
   tilt=torso.rot.x;yaw=torso.rot.y;roll=torso.rot.z
 }
 if(q){
   q.x=x;q.y=y;q.z=z;q.tilt=tilt;q.yaw=yaw;q.roll=roll
   q.headPitch=headPitch;q.headYaw=headYaw;q.headRoll=headRoll
   q.act.torso(q)
   x=q.x;y=q.y;z=q.z;tilt=q.tilt;yaw=q.yaw;roll=q.roll
   headPitch=q.headPitch;headYaw=q.headYaw;headRoll=q.headRoll
 }
 if(raised){
   const rise=pulse(five.t,.134,.393,.485,.714)
   const rebound=pulse(five.t,.522,.675,.701,.968)
   const crouch=pulse(five.t,.031,.151,.18,.31)
   x+=handSide*(.022*raised-.039*slap)
   z-=.037*slap
   y+=(.031*rise-.055*rebound-.077*crouch)*(1-travel)
   tilt+=.072*raised-.311*slap-.081*crouch
   yaw+=handSide*(.486*slap-.139*raised)
   roll+=handSide*(.126*raised-.062*rebound)
   headPitch+=.022*raised+.075*rise-.086*rebound
   headRoll-=handSide*.131*raised
 }
 if(aside){
   const sign=aside.lead*(aside.back?-1:1)
   const forward=aside.localZ/aside.shift
   const spread=abs(aside.right-aside.left)*aside.shift
   const weight=aside.back?.51:.57+.43*aside.urgency
   const brace=pulse(time-aside.start,.006,.096,aside.seconds*.68,aside.seconds+.33)
   y-=.179*spread+.037*brace+.014*shift
   x+=.031*sign*shift
   roll-=sign*weight*(.151*shift+.063*brace)
   tilt+=forward*.092*shift-.173*weight*brace
   yaw-=look*(.219*weight+.087)*max(shift,brace)
   headRoll+=sign*weight*.166*brace
   headPitch+=.115*weight*brace
 }
 if(salute){
   const nod=sin((saluteAge-.058)*PI*4.18)*salute
   headPitch-=.148*nod
   headRoll+=.082*salute
   if(!cycle&&!sitting)tilt-=.071*nod
 }
 if(crest){
   // Uncurl to greet the wave. The hip dips for a fraction before the
   // arms sweep up. Keep both soles planted and seated people in place.
   if(!sitting)y-=.097*pulse(crestAge,.064,.177,.264,.426)
   tilt-=crest*.149
   headPitch+=crest*.133
   roll+=.061*crest*sin(6*crestAge)
 }
 const flow=handoff(rig,p,dt,time,gesture,still)
 body.position.set(x,y,z)
 body.rotation.set(tilt+.007*breath,yaw,roll,'YXZ')
 if(release){
   body.position.lerp(transferPose.bones[core].at,release)
   body.quaternion.slerp(transferPose.bones[core].turn,release)
   x=body.position.x;y=body.position.y;z=body.position.z
 }
 if(flow){
   easeBody(flow,body)
   x=body.position.x;y=body.position.y;z=body.position.z
 }
 hip.position.copy(body.position)
 hip.rotation.set(tilt*.34,-yaw*.39,roll*.44+counter)
 local(face.position,body,0,.537,-.009)
 face.rotation.set(headPitch+clamp(p.lookPitch||0,-.73,.82)+.024*beat+tilt*.176,headYaw+.107*yaw,headRoll+.41*roll,'YXZ')
 if(transferPose)face.quaternion.slerp(transferPose.bones[head].turn,transferPose.weight)
 if(flow)easeHead(flow,face)
 local(hat.position,face,0,.118,0)
 hat.quaternion.copy(face.quaternion)
 // Eyelids close in 70 ms, then open a little more slowly.
 const blink=fraction(t*.277+v.seed*.1351)
 hat.scale.y=.07+.93*smooth(abs(blink-.5)*51)*(1-.767*bite*bite)*(1-.98*smooth(1-abs(pet-.487)/.164))
 if(q?.act===startled)hat.scale.y=mix(hat.scale.y,1.14,q.flinch)*(1-.96*pulse(q.age,0,.037,.052,.103))
 if(p.nap)hat.scale.y*=1-.923*p.nap
 if(v.hero||(p.distance??0)<30){
   const flying=jumpPose?jumpPose.crest*air*(1-(p.glide||0)):0
   const passing=rolling?rolling.look*(.72+.12*rolling.bounce):p.rivalry?clamp(p.rivalry)*(.831+.11*cos(t*5.22)):0
   expression(b,face,hat,p,time,t,gesture,max(love*.54,raised*.612+slap*.175,ride?.417+.142*sin(t*4.336):0,flying,passing,.622*salute,focus?.smile||0,still?.smile||0),focus)
 }
 local(bag.position,body,.013*relax,.247+.014*travel*stroll-.012*landing+.012*contact,.177+.008*beat+.014*air)
 offsetRotate(bag,body.quaternion,.035+.043*strike*travel-.066*landing,.042*drag,.035*stroll*travel-.023*relax)
 bag.scale.setScalar(swim||p.windowSeat ? .001 : 1)
 if(v.neckwear||rig.wool?.visible||rig.layers?.wrap){
   const a=b[scarf],c=b[tail]
   local(a.position,body,-.105,.506,.117)
   trail(rig,a,c,p,time,t,dt,tilt,travel,phase)
 }
 for(const limb of limbs){
   const {s,thigh,calf,foot,upper,lower,hand}=limb
   const shoe=b[foot],palm=b[hand]
   local(pivot,hip,s*.096,-.014,.005)
   let legX=s*.072,legY=0,legZ=-1
   if(cycle){
     const cr=p.pedal||0
     const ax=-.057-.133*s*cos(cr)
     let angle=ax
     pedal(s,cr,shoe.position)
     shoe.position.z+=.049
     shoe.position.y+=.095+ax*.051
     if(mount<1){
       const across=s>0,place=smooth((transfer-(across?.123:.314))/(across?.65:.609))
       const high=sin(place*PI)
       mountFoot.set(s*.121-.34*(1-mount),.086,.033+.041*s)
       angle=ax*place-.194*high
       shoe.position.lerp(mountFoot,1-place)
       shoe.position.y+=high*(across?.519:.163)
       shoe.position.x+=(across?.037:-.092)*high
       shoe.position.z-=(across?.11:-.167)*high
       if(across){
         const pass=pulse(transfer,.196,.318,.532,.698)
         angle=mix(angle,-.049,pass)
         shoe.position.y=mix(shoe.position.y,.782,pass)
         shoe.position.z=mix(shoe.position.z,-.076,pass)
       }
     }
     shoe.rotation.set(angle,0,0)
     legX=s*.106
     const glide=smooth(clamp(p.glideK||0))
     if(glide>.001){
       restFoot.set(s<0?-.11:-.26,s<0?.3:.44,s<0?.05:-.1)
       shoe.position.lerp(restFoot,glide)
       if(s>0){
         // The off leg swings up and back over the saddle, as it does
         // when getting on, instead of passing through the frame.
         const high=sin(glide*PI),pass=pulse(glide,.18,.34,.66,.82)
         shoe.position.y+=.519*high
         shoe.position.z-=.11*high
         shoe.position.y=mix(shoe.position.y,.782,pass)
         shoe.position.z=mix(shoe.position.z,-.076,pass)
       }
       shoe.rotation.x*=1-glide
       legX=mix(legX,s<0?-.1:-.14,glide)
     }
     const down=s<0?smooth(clamp(p.footDown||0)):0
     if(down>.001){
       restFoot.set(-.335,.04+.05*sin(PI*down)*(1-down),-.06)
       shoe.position.lerp(restFoot,down)
       shoe.rotation.x*=1-down
       legX=mix(legX,s*.16,down)
     }
   }else if(gesture==='zip'){
     const t0=sin(t*2.27+s*.58)
     shoe.position.set(.132*s+.044*beat,.256+.049*t0-.048*s,.197+.147*t0-.174*s)
     shoe.rotation.set(-.476+.12*s-.21*t0,-s*.153,0)
     legX=.136*s;legY=.023;legZ=-1
   }else if(sitting){
     shoe.position.set(.147*s,boat?.131:.086,boat?-.56:-.47+.049*s)
     shoe.rotation.set(boat?.21:0,-s*.155,0)
     legX=s*.104;legY=1;legZ=-.481
   }else if(swim){
     shoe.position.set(s*.124,1.01+s*.152*sin(phase*2),.887)
     shoe.rotation.set(-1.41+s*.358*cos(phase*2),0,0)
     legY=-1;legZ=-.22
   }else if(still){
     legX=mix(legX,-sin(shoe.rotation.y)*1.29,planted)
   }else{
     footwork(shoe,s,phase,move,run,jumpPose?0:air,p.vy||0,wade,turn,(s>0?p.groundR:p.groundL)??p.footDelta?.[s>0?1:0],p.stance)
     if(jumpPose&&air)step(jumpPose,shoe,s)
   }
   if(vault){
     const flutter=s*sin(leap*9.73)
     shoe.position.x=mix(shoe.position.x,s*.174,vault)
     shoe.position.y=mix(shoe.position.y,.245-.067*flutter,vault)
     shoe.position.z=mix(shoe.position.z,.256-.176*flutter,vault)
     shoe.rotation.x=mix(shoe.rotation.x,-1.682+.231*flutter,vault)
     shoe.rotation.y=mix(shoe.rotation.y,-.12*s,vault)
   }
   if(catchFrom){
     shoe.position.copy(catchFrom[foot].at)
     shoe.rotation.copy(catchFrom[foot].rot)
   }else if(release){
     shoe.position.lerp(transferPose.bones[foot].at,release)
     shoe.quaternion.slerp(transferPose.bones[foot].turn,release)
   }
   if(q?.act.feet){
     q.legX=legX;q.legY=legY;q.legZ=legZ
     q.act.feet(q,shoe,s)
     legX=q.legX;legY=q.legY;legZ=q.legZ
   }
   if(aside){
     sidelong(shoe,s,p,aside,scale)
     legX=s*.114+shift*.226*aside.lead
   }
   ik(b[thigh],b[calf],pivot,shoe.position,.44,.423,legX,legY,legZ)
   local(shoulder,body,s*.202*v.width,.419,.002)
   let handPitch=0,handYaw=0,handRoll=0
   let elbowX=s*.35,elbowY=-.05,elbowZ=1
   if(cycle){
     grip(s,steer,target)
     if(transfer<.639){
       const grab=smooth((transfer-(s>0?.103:.028))/(s>0?.508:.471))
       target.x=mix(x+s*.278,target.x,grab)+s*.044*sin(PI*grab)
       target.y=mix(.752,target.y,grab)+.177*sin(PI*grab)
       target.z=mix(-.054,target.z,grab)
     }
     handPitch=-.28;handYaw=-steering;handRoll=-s*.29
     if(!v.hero&&s>0&&p.ring>0){
       const press=pulse(1-p.ring,0,.203,.476,.914)
       target.lerp(steerPoint(tangent.set(.249,1.083,-.47),steer),press)
       handPitch-=.341*press;handRoll-=.44*press
     }
     elbowX=s*(.65+.433*pump);elbowY=-.5+.262*pump
   }else if(boat&&!angling){
     const k=shaft(oar,target,s)
     handRoll=s*1.05;handPitch=mix(-.52,-.13,k)+.827*oar.swap
     elbowX=s*(.73+.441*oar.swap);elbowY=-.321;elbowZ=.619
     if(sail){
       const right=s>0
       const reach=right?smooth((sail-.673)/.32):smooth((sail-.029)/.541)
       if(right)target.lerp(oar.bottom,smooth(sail/.33))
       else target.y+=.111*sin(reach*PI)
       tangent.set(right?.256:-.39,right?.593:.316,right?-.301:.034)
       target.lerp(tangent,reach)
       handRoll=mix(handRoll,s*.338,reach)
       handPitch=mix(handPitch,right?.918:.056,reach)
       elbowX=mix(elbowX,s*.894,reach);elbowY=mix(elbowY,-.787,reach);elbowZ=mix(elbowZ,.393,reach)
     }
   }else if(swim){
     const t=phase+(s>0?0:PI)
     target.set(s*(.213+.199*abs(sin(t))),1.128-.31*sin(t),-.333-.482*cos(t))
     handPitch=1.52+sin(t)*1.1
     elbowX=s;elbowY=-sin(t);elbowZ=.22
     const hop=smooth(clamp((p.swimHop||0)*1.4))
     if(hop){target.lerp(V3.set(s*.46,1.52,-.12),hop);handPitch=mix(handPitch,.3,hop)}
   }else if(seat||angling){
     target.set(s*.217,y+.041,-.277)
     handPitch=.92
   }else{
     const swing=s*cos(phase+.184),back=max(0,swing),front=max(0,-swing)
     const flow=jumpPose?move:travel,float=jumpPose?0:air
     const arc=(.221+.089*run)*swing*flow
     target.set(x+s*(.243*v.width+.038+.141*float-.036*run)+.011*sin(t*2.14),
       y-.168+.009*breath+.052*abs(swing)*flow+
         (.213+.314*front-.075*back)*run*flow+.21*float,
       z-.063+arc-.145*run+.018*cos(t*2.14)+float*s*.34-.034*s*relax)
     handPitch=.12-.43*flow*swing+.773*run+.512*front*run+.12*float
     elbowX=s*(.175-.11*run);elbowY=-.24-.87*front*run
     handRoll=s*(.071+.34*float)
     if(float)elbowX=s*.72
     if(jump)target.z+=.104*jump
   }
   if(jumpPose&&air){
     swing(jumpPose,target,s,y)
     handPitch=mix(handPitch,.841-.385*jumpPose.fan,air)
     handRoll=mix(handRoll,s*(.241+1.407*jumpPose.fan),air)
     elbowX=mix(elbowX,s*(.733+.331*jumpPose.fan),air)
     elbowY=mix(elbowY,-.813,air)
     elbowZ=mix(elbowZ,.473+.364*jumpPose.fan,air)
   }
   if(gesture&&!still?.intent&&!cycle&&!swim&&(!boat||angling)){
     if(still&&gesture==='talk'){
       const accent=Number.isFinite(p.voicing)?p.voicing:.54+.46*sin(t*5.31+v.seed)
       const spoken=.81*still.talk+.19*pulse(fraction(t*.172),.41,.55,.68,.91)
       const lead=s===still.hand
       tangent.copy(target)
       if(lead)target.set(x+s*(.259+.054*sin(t*4.174)),y+.197+.138*accent,z-.307-.065*accent)
       else target.set(x+s*.239,y+.106+.064*sin(t*5.14),z-.245-.037*accent)
       target.lerp(tangent,(1-spoken)*planted)
       handPitch+=1.058*spoken
       handRoll+=s*(lead?1.624:.837)*spoken
       elbowX+=s*.726*spoken;elbowY-=.813*spoken;elbowZ-=.791*spoken
     }else handGesture(target,gesture,s,t,v.seed,body,seat)
     if(gesture==='wave'&&s===1){
       elbowX=1;elbowY=-.882;elbowZ=.116;handPitch=.036
       handRoll=PI-.337*sin(v.seed*4.3+t*5.4)
     }
     else if(gesture==='eat'&&s>0){
       const u=.207-.166*bite,h=-.221+bite*.213,f=-.304+.056*bite
       local(tangent,face,u,h,f)
       target.lerp(tangent,liftFood)
       elbowX+=.714*liftFood;elbowY-=1.71*liftFood;elbowZ-=.962*liftFood
       handRoll=mix(handRoll,.06*(liftFood-bite),liftFood)
       handPitch=mix(handPitch,.094*(liftFood-bite),liftFood)
     }
     else if(gesture==='peace'&&s>0){
       local(target,face,.298,.054,-.147)
       handRoll=PI+.129;handPitch=.148
       elbowX=1;elbowY=-.79;elbowZ=0
     }
     else if(gesture==='cheer')handRoll=PI+s*.26
     else if(gesture==='point'&&s>0)handPitch=1.48
     else if(gesture==='sip'&&s>0){
       if(p.sip!=null){
         local(tangent,face,.164-.119*sip,-.208+.177*sip,-.331+.055*sip)
         target.lerp(tangent,liftCup)
         handPitch=.046+.63*sip
       }else handPitch=1.31
       elbowX=.837;elbowY=-1.915;elbowZ=.057
     }
     else if(gesture==='think'){
       elbowX=.771*s;elbowY=-1.113;elbowZ=.061
       handPitch=s>0?.16:.752;handRoll=s>0?2.74:-1.96
     }
     else if(gesture==='hands'&&!p.holdLeft&&!p.holdRight){
       elbowX=1.21*s;elbowY=-.979;elbowZ=.118
       handRoll=s*2.58;handPitch=.547
     }else if(gesture==='read')handPitch=1.18
     else if(gesture==='play')handRoll=1.2*s
     else if(gesture==='photo')handPitch=1.52
     else if(gesture==='carry')handPitch=1.27
     else if(gesture==='garden'||gesture==='phone')handPitch=1.25
     if(gesture==='phone'||gesture==='read'||gesture==='photo'){
       elbowX=.881*s;elbowY=-1.143;elbowZ=.286
       handRoll=s*(gesture==='phone'?1.916:.964)
     }
   }
   if(still&&fidget(still,target,s,body,face,v)){
     const k=still.factor
     elbowX=mix(elbowX,still.xElbow,k)
     elbowY=mix(elbowY,still.yElbow,k)
     elbowZ=mix(elbowZ,still.zElbow,k)
     handPitch=mix(handPitch,still.pitchHand,k)
     handRoll=mix(handRoll,still.rollHand,k)
     handYaw=mix(handYaw,still.yawHand,k)
   }
   if((gesture==='pet'||gesture==='paw')&&s<0){
     const swat=gesture==='paw'
     target.x=mix(target.x,swat?-.093:-.183+.068*sin(21*pet),love)
     target.y=mix(target.y,swat?1.014:1.291+.017*sin(17*pet),love)
     target.z=mix(target.z,swat?-.492:-.621+.063*sin(17*pet),love)
     handPitch=mix(handPitch,swat?2.982:1.53,love)
     elbowX=-.78;elbowY=-1.17;elbowZ=.33
   }
   if(gesture==='zip'){
     target.set(.178*s,1.855,-.102)
     handRoll=s*3.026;handPitch=.169
     elbowX=1.17*s;elbowY=-.321;elbowZ=.643
   }else if(gesture==='balance'){
     target.set(x+.743*s,y+.412+.136*s*beat-.048*cos(t*3.74+.15*s),-.083+.169*s*breath)
     handRoll=s*1.55;handPitch=.741;handYaw=-s*.183
     elbowX=.357*s;elbowY=-.139;elbowZ=1
   }
   if(vault){
     const flap=sin(leap*8.15-.82)*.391
     target.x=mix(target.x,x+s*(.752-flap*flap),vault)
     target.y=mix(target.y,y+.447+flap+.077*s,vault)
     target.z=mix(target.z,.051+.128*leap,vault)
     handRoll=mix(handRoll,s*(1.426+flap),vault)
     handPitch=mix(handPitch,.137,vault)
     elbowY=mix(elbowY,-.836,vault)
   }
   if(catchFrom){
     const start=catchFrom[hand]
     target.copy(start.at)
     handPitch=start.rot.x;handYaw=start.rot.y;handRoll=start.rot.z
   }
   if(q?.act.hands){
     q.elbowX=elbowX;q.elbowY=elbowY;q.elbowZ=elbowZ
     q.handPitch=handPitch;q.handYaw=handYaw;q.handRoll=handRoll
     q.act.hands(q,target,s,face)
     elbowX=q.elbowX;elbowY=q.elbowY;elbowZ=q.elbowZ
     handPitch=q.handPitch;handYaw=q.handYaw;handRoll=q.handRoll
   }
   if(aside&&(!gesture||gesture==='wave'||gesture==='talk'||gesture==='think'||gesture==='listen')){
     const brace=pulse(time-aside.start,.014,.135,aside.seconds*.84,aside.seconds+.53)
     const high=s!==aside.lead
     const k=aside.back?.43*shift:max(shift*.88,brace)
     const lift=high?.456+.158*aside.urgency:.106+.177*shift
     target.x=mix(target.x,x+s*(high?.272:.581),k)
     target.y=mix(target.y,y+lift,k)
     target.z=mix(target.z,high?-.327:.092,k)
     elbowX=mix(elbowX,s*.74,k);elbowY=mix(elbowY,-.83,k)
     handRoll=mix(handRoll,s*(high?2.68:1.19),k)
     handPitch=mix(handPitch,.231,k)
   }
   if(salute&&!crest&&s>0&&!aside&&!cycle&&!swim&&!boat&&!p.umbrella&&
     (!gesture||['talk','wave','listen','think','hands'].includes(gesture))){
     const hello=sin((saluteAge-.07)*PI*4.18)
     target.x=mix(target.x,.371+.113*hello,salute)
     target.y=mix(target.y,y+.738+.044*hello,salute)
     target.z=mix(target.z,-.162,salute)
     elbowX=mix(elbowX,1,salute);elbowY=mix(elbowY,-.87,salute)
     handRoll=mix(handRoll,PI+.473*hello,salute)
     handPitch=mix(handPitch,.176,salute)
   }
   if(crest){
     const turn=sin((crestAge-.31)*8.71)*(.12+s*.018)
     target.x=mix(target.x,x+s*.42+turn,crest)
     target.y=mix(target.y,y+.978+.06*s*turn,crest)
     target.z=mix(target.z,-.112,crest)
     elbowX=mix(elbowX,s*.748,crest);elbowY=mix(elbowY,-.612,crest)
     handRoll=mix(handRoll,PI-s*.283,crest);handPitch=mix(handPitch,.236,crest)
   }
   if(s>0&&p.umbrella){
     const k=rainGrip(p,target,x,y,time)
     handPitch=mix(handPitch,1.098,k);handRoll=mix(handRoll,.291,k)
     elbowX=mix(elbowX,.627,k);elbowY=mix(elbowY,-.917,k);elbowZ=mix(elbowZ,.313,k)
   }
   if(raised){
     if(s===handSide){
       const dx=(five.x-(p.x||0))/scale,dz=(five.z-(p.z||0))/scale
       const c=cos(p.yaw||0),a=sin(p.yaw||0)
       tangent.set(c*dx+a*dz,(five.y-(p.y||0))/scale,-a*dx+c*dz+.043)
       // Meet at the skin of the palms. Break reach gracefully if either
       // friend has already darted off towards class.
       tangent.sub(shoulder).clampLength(0,.67).add(shoulder)
       target.x=mix(target.x,mix(x+s*.384,tangent.x,slap),raised)
       target.y=mix(target.y,mix(y+.738,tangent.y,slap),raised)
       target.z=mix(target.z,mix(-.146,tangent.z,slap),raised)
       handPitch=mix(handPitch,.18*(1-slap),raised)
       handRoll=mix(handRoll,s*(PI-.296*(1-slap)),raised)
       handYaw*=1-raised
       elbowX=mix(elbowX,s*.923,raised);elbowY=mix(elbowY,-1.164,raised);elbowZ=mix(elbowZ,.126,raised)
     }else{
       target.x+=s*.132*raised
       target.y+=.093*raised
       target.z+=.167*slap
       handRoll+=s*.392*raised
     }
   }
   const gripPoint=s<0?p.holdLeft:p.holdRight
   if(gripPoint&&!p.slopeMove){
     target.set(gripPoint[0],gripPoint[1],gripPoint[2])
     handPitch=gripPoint[3]||0;handYaw=gripPoint[4]||0;handRoll=gripPoint[5]||0
   }
   if(rolling&&s===rolling.side){
     const {at,lift:k,reach:r,beat,bounce}=rolling
     tangent.set(s*(.51+.066*beat),1.803+.029*beat+.061*bounce,-.116+.028*beat)
     tangent.lerp(at,r).sub(shoulder).clampLength(0,.675).add(shoulder)
     target.lerp(tangent,k)
     target.x+=s*.095*sin(k*PI)
     handPitch=mix(handPitch,.144*(1-r),k)
     handRoll=mix(handRoll,s*mix(2.799-.368*beat,PI-.072,r),k)
     handYaw=mix(handYaw,s*.211*(1-r),k)
     elbowX=mix(elbowX,s*.751,k);elbowY=mix(elbowY,-1.081,k);elbowZ=mix(elbowZ,.226,k)
   }
   const carried=flow&&easeHand(flow,s,palm,elbowX,elbowY,elbowZ)
   palm.position.copy(target)
   palm.rotation.set(handPitch,handYaw,handRoll,'YXZ')
   if(release&&!gripPoint){
     palm.position.lerp(transferPose.bones[hand].at,release)
     palm.quaternion.slerp(transferPose.bones[hand].turn,release)
   }
   if(carried){
     finishHand(flow,s,carried,palm)
     elbowX=flow.elbow.x;elbowY=flow.elbow.y;elbowZ=flow.elbow.z
   }
   local(wrist,palm,0,.047,0)
   const guide=p.climb||release||p.skating?climbingElbow(rig,p,s,dt,time,b[upper],b[lower],catchFrom):carried
   ik(b[upper],b[lower],shoulder,wrist,.318,.274,elbowX,elbowY,elbowZ,guide)
 }
 if(swim&&p.diveKit>.001)finning(rig,v,p,time,dt,ik)
 q?.act.finish?.(q,rig)
}
