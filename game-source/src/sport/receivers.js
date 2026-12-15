import {advance,blend,clamp,smooth,toward,runner} from './fields.js'
import {athlete,belt} from './pennants.js'
import {palm,homeNames,numbers} from './playbook.js'
const {PI,sin,cos,floor,hypot,atan2}=Math
// A live corner of the field. The student who caught the last spiral
// turns upfield, sells a fake, then leads their friend into the gap.
function warm(s,t){
 const {a,c,b,kit,call}=s
 if(!a.uniform){athlete(a,true,55);athlete(c,true,12)}
 const half=3.434,k=floor(t/half),v=t-half*k,sign=k%2?1:-1
 const passer=k%2?a:c,catcher=k%2?c:a
 a.u=-16.417+1.558*sin(t*1.316)
 a.v=-12.683+1.928*cos(t*1.114)
 c.u=-11.844+2.582*sin(t*1.617+.9)
 c.v=-2.193+3.211*cos(t*.916+.6)
 const fake=sin(PI*clamp((v-.49)*1.293))
 passer.h=0;passer.duck=.584*fake
 catcher.h=.31*sin(PI*clamp((v-2.876)*2.16))
 catcher.duck=0
 passer.angle=toward(passer,catcher)-.573*fake*sign
 catcher.angle=toward(catcher,passer)
 const up=smooth((v-1.376)/.56),toss=smooth((v-1.741)/.236)
 const hand=palm(passer,1,.221+.123*up-.176*toss,1.17+.479*up-.223*fake,-.239+.271*up-.56*toss,1.236)
 palm(passer,-1,-.091-.268*up,1.163,-.416)
 const signal=smooth((v-.352)/.168)*smooth((1.487-v)/.348)
 const open=smooth((v-2.44)/.552)
 palm(catcher,1,.227-.108*open,1.151+.688*signal+.231*open,-.252-.212*open)
 palm(catcher,-1,-.149,1.151+.272*open,-.237-.232*open)
 const a1=advance(passer,hand[0],.071-hand[2])
 const a2=advance(catcher,.196-.141*open,.324+.209*open)
 const f=clamp((v-1.934)/1.219)
 b.u=blend(a1.u,a2.u,f);b.v=blend(a1.v,a2.v,f)
 b.h=blend(hand[1],1.172+open*.246+catcher.h,f)+7.449*f*(1-f)
 b.pitch=f>0&&f<1?.703-1.401*f:.364*fake
 b.heading=atan2(a2.u-a1.u,a2.v-a1.v)
 call(v,1.937,'toss');call(v,3.144,'catch')
 belt(kit,a);belt(kit,c)
 // A separate shadow drill. The defender has to guess which foot
 // will plant first. Notice the vest number next time someone snaps.
 if(!s.pair){
    const green=athlete(runner(),true,91),red=athlete(runner(),false,76)
    green.seed=numbers[2];red.seed=numbers[3]
    s.pair=[green,red]
 }
 const [centre,shadow]=s.pair
 for(const q of s.pair){
   const lastU=q.u,lastV=q.v
   const actor=q===centre
   const theta=(t-(actor?0:.271))*.873
   const u=sin(theta*2.12)
   q.u=-20.27+1.597*sin(theta*1.619)+(actor?1.342:-.872)
   q.v=-7.234+4.731*sin(theta)+.73*u
   q.angle=toward(q,actor?shadow:centre)
   q.lean=.23*sin(theta*2.621)
   q.duck=.329+.273*sin(4.612*theta)
   q.sportPose='readPass';q.sportPhase=.036;q.sportStrength=.411
   q.run=clamp(hypot(lastU-q.u,lastV-q.v)/(s.dt||.033),0,5.891)
   for(let j=-1;j<=1;j+=2)palm(q,j,j*(actor?.21:.453),1.066+.128*u,-.319)
   belt(kit,q)
 }
}
export const flagClub={
 seeds:numbers,names:homeNames,point:[-14.72,-7.18],r:.102,play:warm,
 talk:[
    ['Throw it out wide. I’ll run onto it.','Ten yards in three tries. All the way to the Loons.'],
    ['I get a running start. Canadian rules.','Third down? Pull back for a field goal.'],
    ['I trail the runner. Jump to toss it back.','I had the same hands in hockey. Different gloves.'],
    ['Throw it to the same side twice. I dare you.','Watch the yellow flag. They cut, you reach.']
 ]
}
