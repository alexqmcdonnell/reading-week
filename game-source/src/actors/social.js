import {PI,sin,cos,abs,clamp,mix,vec} from './sculpt.js'

const actions=new Set(['dance','clap','offer','share','cheese','laugh','stretch','listen','hum','pull'])
const before=vec()
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function pulse(t,a,b,c,d){return smooth((t-a)/(b-a))*smooth((d-t)/(d-c))}
export function socialCue(rig,p,time){
 if(p.mode!=='foot'&&p.mode!=='seat')return null
 const key=p.gesture,valid=actions.has(key)
 const active=rig.cue
 if(active&&active.source!==p&&p.id!=null&&p.id!==active.id)rig.cue=null
 if(valid&&(!rig.cue||rig.cue.id!==p.id||active?.key!==key||time<active.last)){
   // A pre-existing performance enters view mid-beat. A neighbour who
   // changes poses eases through the first few frames of the new one.
   const start=time-(rig.seen!=null&&time-rig.seen<.22?.008:.33)
   rig.cue={source:p,key,id:p.id,since:start,released:null,last:time,opacity:1}
 }
 rig.seen=time
 const cue=rig.cue
 if(!cue)return null
 const duration=cue.key==='pull'?.072:.231
 cue.last=time
 const incoming=smooth((time-cue.since)/duration)
 if(valid){
   cue.released=null
   cue.opacity=incoming
   return cue
 }
 if(key||p.speed>.93){rig.cue=null;return null}
 if(cue.released==null)cue.released=time
 const outgoing=1-smooth((time-cue.released)/.223)
 cue.opacity=incoming*outgoing
 if(cue.opacity<=.001)rig.cue=null
 return rig.cue
}
function torso(q){
 const {cue,t,seat,p}=q,g=cue.key,k=cue.opacity
 const still=1-clamp((p.speed||0)/1.3)
 const jump=seat?0:still
 const sway=sin(t*2.972),bop=sin(t*6.23)
 q.step=jump*k
 switch(g){
 case 'dance':{
   const u=q.u=t*5.82+q.variant*.317
   const left=q.left=sin(u),sync=q.sync=.5+.5*sin(u*2-.75)
   const roll=.145*sin(u-.82)
   q.x+=.117*left*k*(seat?.24:still)
   q.y+=jump*k*(.027-.122*sync)
   q.z+=.037*k*cos(u)
   q.tilt+=k*(-.044-.121*sin(u*2-.161))
   q.yaw+=k*.418*sin(u+.51)
   q.roll+=k*roll
   q.headRoll-=k*(.97*roll+.053*sin(u+.937))
   q.headPitch+=k*(.058+.115*cos(u*2-.829))
   q.headYaw-=k*.211*sin(u+.715)
   break
 }
 case 'clap':{
   const u=t*12.78,drive=q.drive=.5+.5*cos(u)
   q.touch=1-smooth((drive-.087)*1.1)
   q.roll+=.051*sway*k
   q.tilt-=.052*k*(1-drive)
   q.y-=.032*(1-drive)*jump*k
   q.headPitch+=.07*k*sin(u-.753)
   break
 }
 case 'offer':
 case 'share':{
   const reach=q.reach=.39+.37*cos(t*2.551)+.204*abs(sin(t*3.043))
   q.tilt-=k*(.077+.112*reach)
   q.headRoll+=k*(.092+.023*sway)
   q.headPitch+=k*(.076*reach-.052)
   q.y-=jump*k*.026*reach
   q.yaw+=k*.093*sway
   break
 }
 case 'cheese':
   q.yaw+=k*.171
   q.headRoll-=k*(.177+.023*sway)
   q.headPitch+=k*.046
   q.z-=k*.068
   q.tilt-=k*.076
   q.roll+=k*.106
   q.x-=k*jump*.073
   q.y-=k*jump*.061
   break
 case 'laugh':{
   const open=q.open=sin(t*4.43),chuckle=q.chuckle=cos(t*17.63)
   q.y-=k*jump*(.042+.019*chuckle)
   q.headPitch+=k*(.161+.134*open+.093*chuckle)
   q.headRoll-=k*.137*sway
   q.tilt+=k*(.153*open-.063+.04*chuckle)
   q.roll+=k*.068*cos(t*2.727)
   break
 }
 case 'stretch':{
   const u=t*.321%1
   const high=q.high=pulse(u,.03,.34,.634,.96)
   const side=q.side=sin(u*PI*3.37+.829)
   q.y+=k*jump*.072*high
   q.tilt+=k*high*.146
   q.roll+=k*high*side*.191
   q.headPitch+=k*.185*high
   q.headRoll-=k*.099*side*high
   break
 }
 case 'listen':{
   q.headRoll+=k*(.089+.058*sway)
   q.headPitch+=k*(.093*cos(t*5.861)-.089)
   q.tilt-=k*(.071+.028*sway)
   q.yaw-=k*.122
   break
 }
 case 'hum':
   q.headRoll-=k*(.027+.121*sway)
   q.headPitch+=k*(.034-.084*bop)
   q.yaw+=k*.094*sway
   q.roll+=k*.079*cos(t*3.112)
   q.y-=jump*k*.037*(.5+.5*bop)
   break
 case 'pull':{
   const u=q.u=p.pull??(q.time/.72)%1
   const load=q.load=smooth((u-.037)/.593)
   const release=q.release=smooth((u-.681)/.307)
   const pull=load*(1-release)
   q.y-=.209*pull*k
   q.z+=.016*pull*k
   q.tilt+=k*(-.142+.119*pull)*(1-release)
   q.roll+=k*.049*sin(PI*u)
   q.headPitch+=k*(.408-.335*load)*(1-release)
   break
 }
 }
}
function feet(q,shoe,s){
 if(!q.step)return
 const g=q.cue.key
 const a=q.step
 if(g==='dance'){
   const k=smooth((q.left*s-.063)*1.21)
   const kick=sin(q.u+.419*s)*k*a
   shoe.position.x+=a*s*(.049+.118*k)
   shoe.position.y+=a*.166*k
   shoe.position.z+=kick*.171+.084*cos(q.u)*a*k
   shoe.rotation.x-=.543*k*a
   shoe.rotation.y-=s*.243*a
   q.legX=s*.491
 }else if(g==='cheese'&&s>0){
   shoe.position.z+=a*.234
   shoe.position.x+=a*.117
   shoe.position.y+=a*.091
   shoe.rotation.x-=.607*a
 }else if(g==='stretch'){
   const r=a*q.high
   shoe.position.y+=r*.067
   shoe.rotation.x-=r*.448
 }else if(g==='hum'&&s>0){
   const tap=.5+.5*cos(q.t*6.147-.437)
   shoe.rotation.x+=.233*tap*a
   shoe.position.y+=.016*tap*a
 }else if(g==='pull'){
   shoe.position.z-=a*.17*s
   shoe.position.x+=a*.05*s
   q.legX=.316*s
 }
}
function hands(q,o,s,face){
 const {t,cue,seat}=q,g=cue.key
 const y=q.y
 before.copy(o)
 let pitch=q.handPitch,roll=q.handRoll,yaw=q.handYaw
 let u=q.elbowX,v=q.elbowY,w=q.elbowZ
 switch(g){
 case 'dance':{
   const b=sin(q.u+s*.912),beat=sin(q.u*2+.357)
   const raised=q.variant===1?1:q.variant===2?s>0?1:0:s<0?1:0
   const h=.391+.234*b+.199*raised
   o.set(q.x+s*(.421+.171*cos(q.u+s)),y+h+.071*beat,-.193-.186*sin(q.u+s))
   pitch=.671+.347*b;roll=s*(2.349+.417*b)
   u=s*.781;v=-.486;w=.613
   break
 }
 case 'clap':{
   const side=.043+.166*q.drive
   o.set(s*side+.073*sin(t*3.136),y+.383+.053*cos(t*6.38)+s*.019,-.349-.027*q.touch)
   pitch=.441;roll=s*2.951;yaw=-s*1.073
   u=s*.724;v=-.953;w=.17
   break
 }
 case 'offer':
 case 'share':{
   const page=g==='share'
   o.set((page?.107:.062)*s+.043*sin(t*2.97),y+(page?.237:.245)+.062*q.reach,-.323-.138*q.reach-(seat?.034:0))
   pitch=1.344;roll=s*(page?1.735:1.424);yaw=-s*.651
   u=s*.624;v=-.984;w=.139
   break
 }
 case 'cheese':{
   o.set(s*.269,.016,-.121).applyQuaternion(face.quaternion).add(face.position)
   pitch=.192;roll=s*2.942
   u=s*1.079;v=-.913;w=.096
   break
 }
 case 'laugh':{
   if(s>0){
     o.set(.067+.036*q.open,.004+.019*q.chuckle,-.215-.047*q.open).applyQuaternion(face.quaternion).add(face.position)
     pitch=-.323;roll=2.852
   }else{
     o.set(.024,y+.174+.012*q.chuckle,-.166-.047*cos(t*4.373))
     pitch=1.04;roll=1.973
   }
   u=s*.827;v=-.919;w=.119
   break
 }
 case 'stretch':{
   const angle=2.68*q.high+.174
   const l=.56+.099*q.high
   o.set(s*(.171+l*sin(angle)),y+.372-l*cos(angle),-.135+.119*q.high)
   o.x-=.183*q.high*q.side
   pitch=.343;roll=s*angle
   u=s*1.017;v=-.133;w=.127
   break
 }
 case 'listen':{
   if(s>0){
     o.set(.221,.107,-.013).applyQuaternion(face.quaternion).add(face.position)
     pitch=.193;roll=3.036;yaw=-1.218
     u=1.167;v=-.92;w=-.076
   }else{
     o.set(.056,y+.184,-.177)
     pitch=1.157;roll=1.826
     u=-.936;v=-.819;w=.293
   }
   break
 }
 case 'hum':{
   if(s>0){
     o.set(.204+.049*sin(t*3.011),y+.275+.067*sin(t*6.211),-.262)
     pitch=1.557;roll=s*2.017
     u=.652;v=-.948;w=.163
   }else{
     o.set(-.226,y+.093+.045*cos(t*3.11),-.072)
     pitch=.089;roll=1.166
     u=-1.125;v=-.139;w=.671
   }
   break
 }
 case 'pull':{
   const height=1.28-.38*q.load
   const force=1-q.release
   o.x=mix(o.x,.024*s,force)
   o.y=mix(o.y,height+.056*s,force)
   o.z=mix(o.z,-.445,force)
   pitch=1.64;roll=s*1.304
   u=s*.76;v=-1.081;w=.22
   break
 }
 }
 const f=cue.opacity
 o.lerp(before,1-f)
 q.handPitch=mix(q.handPitch,pitch,f);q.handRoll=mix(q.handRoll,roll,f);q.handYaw=mix(q.handYaw,yaw,f)
 q.elbowX=mix(q.elbowX,u,f);q.elbowY=mix(q.elbowY,v,f);q.elbowZ=mix(q.elbowZ,w,f)
}
export const social={torso,feet,hands}
