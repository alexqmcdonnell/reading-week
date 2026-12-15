// When running off a kerb, the first shoe down should be the next foot in
// the running cycle. Follow that foot through the arc. A generous jump
// opens the shoulders, then brings the arms back in before the heel lands.
import {cos,max,min,sqrt,clamp,mix} from './sculpt.js'
const ease=t=>(t=clamp(t),t*t*(3-2*t))
export function leap(rig,p,t,dt,up){
 const j=rig.flightStep??={weight:0,dip:0}
 const vy=p.vy||0,h=p.clearance
 const gone=!(p.grounded===false&&up>0)
 const intact=h!=null&&h>=0
 // The solver accelerates down at 20 m/s². This is exact in descent over
 // level ground, with new terrain sampled by motion every physics tick.
 const contact=intact&&!gone?(vy+sqrt(vy*vy+40*h))*.05:1
 const spread=up*ease((contact-.008)/.213)
 j.air=spread
 j.up=ease((vy+.47)/5.916)
 j.down=ease((-vy-.047)/5.46)
 j.fan=ease((2.48-vy)/4.21)
 j.crest=(1-j.up)*(1-j.down)
 j.foot=cos((p.stride||0)-.058)>0?1:-1
 // Squash and rebound are phase-shifted from the actual impact. Keep the
 // player's collider and camera on the exact physics trajectory throughout.
 const imminent=gone?0:ease(1-contact/.128)*clamp(-vy*.13)
 const target=max(imminent,clamp((p.touchdown||0)*2.77))
 if(!(dt>0)||t<j.at||t-j.at>.142||j.last!==p){j.weight=0;j.dip=0}
 j.at=t;j.last=p
 let left=min(.08,dt)
 while(left>.0001){
   const k=min(left,.009)
   j.weight+=(target-j.weight)*min(.98,k*23)
   j.dip+=(j.weight-j.dip)*min(.98,k*32)
   left-=k
 }
 return j
}
export function step(j,shoe,s){
 const f=s*j.foot>0,k=j.air
 const rise=j.up,tuck=j.crest,reach=j.down
 const foot=shoe.position
 foot.x=mix(foot.x,s*(.137+.038*tuck),k)
 foot.y=mix(foot.y,f?.176+.147*rise+.235*tuck:.251+.117*rise+.182*tuck,k)
 foot.z=mix(foot.z,f?-.319+.128*tuck-.044*reach:.517+.116*tuck-.095*reach,k)
 shoe.rotation.x=mix(shoe.rotation.x,f?-.212-.27*tuck+.301*reach:-1.032-.136*rise+.271*reach,k)
 shoe.rotation.y-=s*k*.119
}
export function swing(j,target,s,y){
 const f=s*j.foot,fan=j.fan,k=j.air
 const out=.34+.383*fan+.049*j.crest
 target.x=mix(target.x,s*out,k)
 target.y=mix(target.y,y+.378-.246*f+.088*j.up+.112*fan*f-.193*j.down,k)
 target.z=mix(target.z,-.142+f*(.399-.271*fan)+.077*fan,k)
}
