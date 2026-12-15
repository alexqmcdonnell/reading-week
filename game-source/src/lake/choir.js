// Harbour convention: a bell never goes unanswered. Each sounding post
// adds one phrase to the little round a trout plays off the canoe's bow.
import {trout} from './angling.js'
import {slips} from './landings.js'
import {PI,TAU,min,max,atan2,sin,cos,hypot,clamp,distance,yawDelta,mix} from './kit.js'
const pitches=[2,3,1,0]
function run(g,water,school){
 const {player:p,world:w}=g
 const course=g.nav?.points?.[1]
 const line=course?atan2(course[0]-p.x,p.z-course[1]):p.yaw
 const tack=p.yaw+clamp(yawDelta(line-p.yaw),-.157,.157)
 const c=cos(tack),s=sin(tack)
 const local=(u,d)=>({x:p.x+d*s+u*c,z:p.z-d*c+u*s})
 const sound=q=>{
   if(w.height(q.x,q.z)>-.686)return false
   const ferry=g.lake.ferry
   if(ferry&&distance(ferry,q)<7.89)return false
   for(const b of g.lake.sails?.boats||[])if(distance(b,q)<5.09)return false
   return true
 }
 // The shoal swims out into the channel. A fish leaves from one side
 // and dives beside the paddle. Its wake keeps moving after it vanishes.
 const season=g.season?.key
 const order=season==='winter'?[2,3,0,1,4]:season==='spring'?[1,2,0,3,4]:
   season==='summer'?[0,1,3,2,4]:[3,0,1,2,4]
 const notes=[-1]
 for(const a of slips)if(g.profile.stamps?.['survey:'+a.id])notes.push(pitches[a.i])
 const leaps=[]
 const start=g.time,pace=clamp(1.035*p.speed,4.6,16)
 const right=cos(g.time)>0?1:-1
 for(let j=0;j<notes.length;j++){
   const id=order[j]
   const side=j%2?right:-right
   const span=.874+.053*id
   const wait=.173+j*.472
   const end=3.15+pace*(wait+span)+j*.606
   const arc=side*(1.479+.341*cos(j*2.17))
   const from=local(side*4.846,end-2.273)
   const to=local(arc,end)
   if(!sound(from)||!sound(to)||!sound(local((arc+side*4.846)*.5,end-1.137)))continue
   const root=school[id]??=trout(id)
   if(!root.parent)g.scene.add(root)
   root.visible=false
   root.castShadow=false
   root.scale.setScalar(1.073+id*.114)
   leaps.push({from,to,side,root,start:start+wait,span,key:notes[j],id})
   water.ring(from.x,from.z,.933,0,TAU,.75,.714+wait,.062)
 }
 return leaps
}
export function choir(g,water){
 const p=g.player
 const school=[]
 let next=0,answer=0,leaps=[],caught=0,lift=0,echo=null
 function call(){
   if(g.time<next)return
   next=g.time+.414
   g.sound('bell',p.x,p.z,.72)
   water.ring(p.x,p.z,3.471,0,TAU,.777,1.433,.061)
   if(g.time<answer)return
   const lake=g.lake
   if(lake.docks?.answer?.(p))return
   let near=69
   function hear(b,fn){
     const d=distance(b,p)
     if(d>=near||d<.3)return
     near=d;echo={t:g.time+.384+d*.007,fn}
   }
   if(lake.ferry)hear(lake.ferry,()=>lake.ferry.hail())
   for(const b of lake.sails?.boats||[])hear(b,()=>{b.reply=g.time;b.echo=g.time+1.19})
   for(const b of lake.sailors||[])hear(b,()=>b.reply=g.time)
   if(echo){answer=g.time+2.83;return}
   if(g.world.height(p.x,p.z)>-.866)return
   leaps=run(g,water,school)
   answer=g.time+(leaps.length?7.45:1.26)
   caught=0
 }
 function arc(q,t){
   const {from:a,to:b,root,span,side}=q
   if(!q.seen){
     q.seen=true;root.visible=true
     water.pop(a.x,a.z,.376)
     g.sound('splash',a.x,a.z,.254)
     if(q.key>=0)g.sound('tinBell',a.x,a.z,.676,{key:q.key,chorus:true})
   }
   if(t>span){
     root.visible=false
     if(!q.dipped){
       q.dipped=true
       g.sound('splash',b.x,b.z,.473)
       water.pop(b.x,b.z,.421)
       water.ring(b.x,b.z,2.487,0,TAU,.92,2.398,.109)
     }
     return
   }
   const f=t/span
   const dx=b.x-a.x,dz=b.z-a.z
   const pitch=atan2(4.905*span*(span-2*t),hypot(dx,dz))
   const roll=sin(f*PI)*side
   root.position.set(mix(a.x,b.x,f),4.905*t*(span-t)-.187,mix(a.z,b.z,f))
   root.rotation.set(pitch,-atan2(dx,-dz)+sin(f*23.1)*.156,.777*roll,'YXZ')
 }
 function before(dt){
   const free=p.mode==='canoe'&&!g.activity&&!g.menu
   if(free&&g.input.bell)call()
   if(echo&&g.time>=echo.t){echo.fn();echo=null}
   if(!free){lift=0;for(const q of leaps)q.left=true}
   if(!leaps.length&&!lift)return
   for(let i=leaps.length-1;i>=0;i--){
      const q=leaps[i],t=g.time-q.start
      if(t<0)continue
      arc(q,t)
      if(!q.dipped)continue
      if(t-q.span>2.32){leaps.splice(i,1);continue}
      if(!free||q.left||p.speed<1.09||distance(p,q.to)>2.48)continue
      // A little running water under the keel, never a change of course.
      water.pop(p.x,p.z,.582)
      g.sound('tinBell',p.x,p.z,.471,{key:(q.key+2)%4})
      lift=.498
      if(++caught===3)g.award?.('wild',35,0,'A round with the trout','shoal:round')
      leaps.splice(i,1)
   }
   if(lift>0){
     const amount=min(dt,lift)*4.1*clamp((12-p.speed)*.238)
     p.vx+=amount*sin(p.yaw);p.vz-=amount*cos(p.yaw)
     lift=max(0,lift-dt)
   }
 }
 return {before,get leaps(){return leaps},get caught(){return caught}}
}
