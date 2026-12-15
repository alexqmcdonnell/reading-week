import {trained} from '../honours.js'

const {abs,atan2,sin,cos,hypot,min,max}=Math
const freeHands=new Set(['','hands','listen','think','talk','wave','cheer','clap','hum'])
// Waiting at the rails or on the grass, people deliberately join in
// a fraction late. Their feet, route, task and conversation never reset.
export function ripple(g){
 const p=g.player
 let last=-5,wave=-30,count=0,quiet=-1
 let swell=null
 const phrase=[]
 function willing(n,t){
   return n.visible&&(n.mode==='foot'||n.mode==='seat')&&!n.outing&&!n.aside&&!n.umbrella&&
     !n.jive&&!n.holdLeft&&!n.holdRight&&!n.lanternLight&&!n.room&&
     !(n.chatUntil>t||n.speaking>t||n.engageUntil>t)&&freeHands.has(n.gesture||'')
 }
 function cheer(t){
   // Start at the left of the gathering as the player sees it.
   const s=sin(g.view.yaw),c=cos(g.view.yaw),crowd=[]
   for(const n of g.life?.nearby||[]){
     if(!willing(n,t))continue
     const x=n.x-p.x,z=n.z-p.z,y=n.y-p.y
     const f=x*s-z*c,r=x*c+z*s,d=hypot(x,z)
     if(f<.2||abs(r)>f*1.2+2.3||d>19||abs(y)>3.9)continue
     if(g.world.boom(p.x,p.y+1.38,p.z,n.x,n.y+1.37,n.z,.06)<hypot(d,y)-.34)continue
     crowd.push({n,order:atan2(r,f)+d*.022})
   }
   if(crowd.length<3)return
   crowd.sort((a,b)=>a.order-b.order)
   wave=t
   swell=crowd.map(({n},i)=>({n,at:t+.21+i*min(.238,2/(crowd.length-1))}))
 }
 function ring(){
   const t=g.time
   if(count)return
   if(g.activity||g.menu||g.race?.active||g.world.indoor(p.x,p.z)){
      last=-5;phrase.length=0;return
   }
   const d=t-last
   last=t
   if(d<.93&&t-wave>14&&g.life?.ringUsedAt!==t&&trained(g,'social'))cheer(t)
   if(!trained(g,'music')||quiet>t||g.chimes?.playing){phrase.length=0;return}
   if(d>.891)phrase.length=0
   // A call and response. Long beats bring the tune down a stair,
   // quick beats climb. Keep the exact syncopation of the player's hand.
   if(phrase.length<8){
      const i=phrase.length,lastKey=phrase[i-1]?.key
      const up=d<.422
      const key=i===0?1:lastKey===0?1:lastKey===3?2:lastKey+(up?1:-1)
      phrase.push({at:t,key,x:p.x,z:p.z})
   }
 }
 function update(){
   const t=g.time
   if(g.activity||g.menu){phrase.length=0;swell=null;count=0;last=-5;return}
   if(swell)while(swell[0]?.at<=t){
     const {n,at}=swell.shift()
     if(willing(n,t)){
       n.terraceAt=at
       n.interestUntil=max(n.interestUntil,t+1.6)
       n.lastWave=t
       if(!swell.length)g.sound('clap',n.x,n.z,.47)
     }
     if(!swell.length){swell=null;break}
   }
   if(!phrase.length||count===0&&t-last<.896)return
   if(count===0){
     if(phrase.length<3||g.chimes?.playing){phrase.length=0;return}
     const delay=last+.90-phrase[0].at
     for(const v of phrase)v.at+=delay
     count=phrase.length
     quiet=phrase.at(-1).at+3.74
   }
   if(phrase[0].at<=t){
      const q=phrase.shift(),final=--count===0
      // Follow the bicycle: near ear, behind it on the curve it rode.
      const f=min(.81,7/max(.001,hypot(q.x-p.x,q.z-p.z)))
      const x=p.x+(q.x-p.x)*f,z=p.z+(q.z-p.z)*f
      g.sound('tinBell',x,z,final?.67:.57,{key:final?0:q.key,chorus:final})
      if(hypot(x-p.x,z-p.z)<.55)g.fx?.('ring',p.x,p.y+1.21,p.z)
   }
 }
 return {ring,update}
}

