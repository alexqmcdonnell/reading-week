import {smooth,clamp,mix} from '../shore.js'
const {min,max,abs,hypot,sin,cos,PI,exp}=Math
const remarks={
 union:['A lighter read on this side.','Everything evens out. Eventually.','Bryn’s law of supply and mittens.'],
 market:['Our apples are local. Until takeoff.','Those apples have frequent flier miles.','A kilo of honey is mostly little trips.']
}
// When no one joins, the volunteers test-weigh the inner two baskets.
// Leave a hand on the other side to catch the beam as it comes down.
export function crew(g,d){
 const p=g.player
 const hands=[[-.326,1.06,-.519,.962,.08,-.29],[.326,1.06,-.519,.962,-.08,.29]]
 const demo=d.demo={passive:true,age:0,selected:-1}
 let last=-3,line=0
 return dt=>{
   const n=d.host,t=g.time,q=d.active
   if(!n)return
   const h=hands
   const local=hypot(n.x-p.x,n.z-p.z)
   const shift=g.hour>7&&g.hour<21.85
   const busy=n.chatUntil>t||n.gestureUntil>t||n.speaking>t||n.interestUntil>t
   const can=q||local<24&&shift&&!busy&&n.musicUntil<t&&n.pealUntil<t&&!(g.hour>11.59&&g.hour<13.41)
   if(!can){
     demo.selected=-1
     if(n.holdLeft===h[0])n.holdLeft=null
     if(n.holdRight===h[1])n.holdRight=null
     return
   }
   const period=7.936,phase=t+(d.id==='union'?1.25:4.316)
   const half=d.board.cargo.length>>1
   const swing=phase%period,side=Math.floor(phase/period)%2
   const scale=n.actor?.appearance.scale||1
   demo.selected=!q&&swing>1.41&&swing<2.81?half-1+side:-1
   const pick=q?.cursor??demo.selected
   const eye=pick<0?.18*sin(t):.57*(pick-half+.5)/half
   n.lookYaw+=(eye-n.lookYaw)*(1-exp(-dt*12))
   n.lookPitch+=((q?.done?.099:-.189)-n.lookPitch)*(1-exp(-dt*9))
   const test=!q&&(swing>.941&&swing<3.16)
   const lift=smooth(.937,1.67,swing)*smooth(3.181,2.563,swing)
   for(let i=0;i<2;i++){
     const hand=h[i],s=2*i-1
     const at=q?.assist?.drop
     const aim=q?.done?1:q?.assist&&(at>=half?i===0:i===1)?1:0
     const wish=test&&side!==i?lift:0
     const y=mix(.992+.019*sin(4.1*t+i),q?.done?1.514:1.34,aim||wish)
     const x=.308+aim*.196+wish*(half===2?.129:.031)
     const z=mix(-.475+.013*cos(i*PI+t),-.557,wish)
     const step=1-exp(-dt*14)
     hand[0]=mix(hand[0],x*s/scale,step)
     hand[1]=mix(hand[1],y/scale,step)
     hand[2]=mix(hand[2],z/scale,step)
     hand[3]=1.26-.689*aim
     hand[5]=s*(.311+aim*.43)
   }
   n.holdLeft=h[0];n.holdRight=h[1]
   if(!q&&test&&swing>2.45&&swing<2.66&&local<5.7&&last+63<t&&!g.activity&&
     n.visible&&abs(p.y-n.y)<1.24&&g.life.bubbles.length===0&&
     (n.x-p.x)*sin(g.view.yaw)-(n.z-p.z)*cos(g.view.yaw)>local*.51){
     const m=remarks[d.id]
     if(g.life.say(n,m[line%m.length],2.78)){last=t;line++}
   }
 }
}
