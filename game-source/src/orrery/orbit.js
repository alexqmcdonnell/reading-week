// The Sandwich Orbit Society made this little rehearsal from the lunch
// kit that brought them their first payload. No fail state. Peel missed
// en route will still be there when you come around again.
import {fit} from './table.js'
const {abs,exp,sin,cos,PI,min,max,hypot,sign}=Math
const tau=2*PI
export const height=2.117,inside=.869,outside=1.406
const ring=b=>b?outside:inside
const clamp=t=>min(1,max(0,t))
const smooth=t=>t*t*(3-2*t)
const patterns=[0b101001,0b100101,0b011001,0b110010,0b110100,0b101100]
const place=j=>(j+.681)*tau/6
function path(index,game){
 const pattern=patterns[index%patterns.length]
 const peel=[]
 for(let j=0;j<6;j++){
   const lane=!!(pattern&(1<<j))
   peel.push({a:place(j),r:ring(lane),lane,time:null})
 }
 return {
   peel,goal:peel[0].lane,reach:ring(peel[0].lane),angle:0,roll:0,bites:0,
   last:-1,finished:false,game
 }
}
export function slicePose(w,j,t){
 const fruit=w.peel[j],a=fruit.a
 const p=fruit.time==null?0:clamp((t-fruit.time)/.62)
 const n=smooth(p),h=sin(PI*p)
 const r=fruit.r*(1-n)+.516*n
 const d=a+(n-1)*.276
 const scale=1+.077*sin(3.962*t+j)*(!n)+.331*h
 return [r*sin(a)+h*.121*cos(a),r*cos(a)-h*.121*sin(a),-d-tau*n+.107*sin(j+4.834*t)*(1-n),scale,.188+.071*h]
}
export function mission(g){
 const b=g.world.byId.get('astro')
 const site=b?.stations.find(s=>s.kind==='orbit')
 const api={site,body:path(0,false),destination:{id:'sos-field',name:'Lunch launch',x:210,z:-40},
   start,route(){g.navigate(api.destination)},update(){
     if(!site||api.body.game||hypot(g.player.x-site.x,g.player.z-site.z)>56)return
     const w=api.body,t=g.time
     w.angle=t*.577
     w.reach=inside+(outside-inside)*(.5+.5*sin(t*1.522))
     w.roll=.288*cos(t*1.522)
   }}
 function start(activity){
   const c=g.camera,v=g.view
   const o=api.body=path((g.profile.records.sosFlights||0)+(g.day||1),true)
   let primer=true,silence=0,stick=0,scroll=0
   const frame={x:.5,y:.5,w:1,h:1}
   activity.noLook=activity.noMove=activity.tabletop=true
   function centre(){
     fit(c,v,site.target,frame,3.571,2.639)
     c.updateProjectionMatrix()
   }
   function change(goal){
     if(goal===o.goal||o.finished)return
     o.goal=goal
     if(g.time>silence){g.sound('page');silence=g.time+.213}
   }
   function touch(u,V,state){
     if(state==='end'||o.finished)return
     const x=(u-frame.x)*3.571/frame.w,y=(V-frame.y)*3.571/frame.h,r=hypot(x,y)
     if(state==='move'&&abs(r-(inside+outside)*.5)<.104)return
     change(r>(inside+outside)*.5)
   }
   function nudge(){
     const i=g.input,w=abs(i.z)>=abs(i.x)?i.z:i.x
     const cur=abs(w)>.52?sign(w):0
     if(cur&&cur!==stick)change(cur>0)
     stick=cur;scroll+=i.lookY||0
     if(abs(scroll)>.195){change(scroll>0);scroll=0}
   }
   function collect(fruit){
     const k=o.bites++
     fruit.time=o.last=g.time
     g.sound('ivory'+[1,2,3,2,3,4][k])
     if(o.bites===6){
       o.finished=true
       const first=o.angle<tau+.143
       const data=g.profile.records
       data.sosFlights=(data.sosFlights||0)+1
       if(first)data.sosPerfect=(data.sosPerfect||0)+1
       if(!g.award('sky',28,0,'Lunch pilot','sos-orbit')&&
          (!first||!g.award('sky',18,0,'One clean orbit','sos-perfect'))){
         g.save();g.sound('discover')
       }
     }
   }
   function before(dt){
     centre()
     if(primer){primer=false;return}
     nudge()
     const goal=o.finished?inside+.5*(outside-inside)*(1+sin((g.time-o.last)*2.306)):ring(o.goal)
     o.reach+=(goal-o.reach)*(1-exp(-dt*8.061))
     o.roll+=((goal-o.reach)*2.92-o.roll)*(1-exp(-dt*11.78))
     o.angle+=dt*(o.finished?1.352:(.642+.307*(outside-o.reach)))
     if(o.finished)return
     for(const f of o.peel){
       if(f.time!=null)continue
       if(hypot(o.reach-f.r,sin((o.angle-f.a)*.5)*2*f.r)<.216){collect(f);break}
     }
   }
   function offer(){
     const trip=()=>{g.finish();api.route()}
     g.offer({id:'sos-shuttle',priority:99,
       label:o.finished?'To launch':o.goal?'Inner orbit':'Outer orbit',icon:o.finished?'map':'plane',
       run:o.finished?trip:()=>change(!o.goal),
       secondary:{label:'Step back',icon:'foot',run:g.finish}})
   }
   function stop(){api.body=path(0,false);api.update()}
   centre()
   return {before,offer,stop,touch,state:o,frame}
 }
 return api
}
