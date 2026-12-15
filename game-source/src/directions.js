// A lightweight routing graph built from the campus survey. Intermediate
// points allow informal routes to meet at arbitrary crossings. Edges don't
// assume that two trails crossing in plan also meet above the ground.
import {pilotage} from './lake/coastwise.js'
import {surveyFlight} from './press/survey.js'
import {journeys} from './press/journey.js'
import {clamp,mix,smooth} from './shore.js'
import {lanes} from './footprints/alleys.js'
import {overlook} from './firstlook.js'
const {abs,sin,cos,PI,min,max,ceil,hypot,floor,atan2}=Math
const sq=(a,b)=>((a.x-b.x)**2+(a.z-b.z)**2)
const delta=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const pair=m=>[m.x,m.z]
function add(queue,n){
 let i=queue.length
 queue.push(n)
 while(i){
  const j=(i-1)>>1
  if(queue[j].score<=n.score)break
  queue[i]=queue[j];i=j
 }
 queue[i]=n
}
function pop(queue){
 const head=queue[0],tail=queue.pop()
 if(queue.length){
  let i=0
  for(;;){
    const l=i*2+1
    if(l>=queue.length)break
    const j=l+1<queue.length&&queue[l+1].score<queue[l].score?l+1:l
    if(queue[j].score>=tail.score)break
    queue[i]=queue[j];i=j
  }
  queue[i]=tail
 }
 return head
}
// The fold-out guide follows real clearances from the sill to the
// equipment. Use a small local search only for a turn around a counter,
// seat, or partition. The grid is never built for unrelated interiors.
// Treat a stair as a short directed piece of path, bounded by two real
// landings. A route may begin halfway up, or across the well upstairs.
function corridor(w,b,a,goal){
 const loft=b.loft
 if(!loft)return levelPath(w,b,a,goal,b.y)
 function which(pt){
   const [u,v]=w.local(b,pt.x,pt.z)
   for(const stair of loft.stairs){
     if(v>stair.z&&v<stair.v&&abs(u-stair.x)<stair.w*.5)return {stair}
   }
   return {high:(pt.y??b.y)>loft.y-.72||!!pt.upstairs}
 }
 function landing(f,upper){
   const [x,z]=w.offset(b,f.x,upper?f.z-.72:f.v+.72)
   return {x,z,y:upper?loft.y:b.y}
 }
 const start=which(a),end=which(goal)
 if(start.stair&&start.stair===end.stair)return [pair(a),pair(goal)]
 const same=!start.stair&&!end.stair&&start.high===end.high
 if(same)return levelPath(w,b,a,goal,start.high?loft.y:b.y)
 if(start.stair||end.stair){
   // Routing from a moving actor on one stair to a second moving actor
   // on the other is uncommon. Use the closest shared landing.
   const high=start.stair&&end.stair?(a.y??b.y)+(goal.y??b.y)>loft.y+b.y:start.stair?end.high:start.high
   const from=start.stair?landing(start.stair,high):a,to=end.stair?landing(end.stair,high):goal
   const path=levelPath(w,b,from,to,high?loft.y:b.y)
   if(start.stair)path.unshift(pair(a))
   if(end.stair)path.push(pair(goal))
   return path
 }
 let low=Infinity,f
 for(const flight of loft.stairs){
   const price=delta(a,landing(flight,start.high))+delta(goal,landing(flight,end.high))
   if(price<low){low=price;f=flight}
 }
 const from=landing(f,start.high),to=landing(f,end.high)
 return [...levelPath(w,b,a,from,from.y),...levelPath(w,b,to,goal,to.y)]
}
function levelPath(w,b,a,goal,head){
 const simple=[pair(a),pair(goal)]
 const length=delta(a,goal)
 if(length<.41)return simple
 const clear=(x,z,r)=>w.clear(x,z,r,head,1.62)&&(!b.loft||abs(w.deck(x,z,head)-head)<.133)
 function passage(q,s,wide=.386){
    const d=delta(q,s),count=ceil(d/.136)
    for(let i=1;i<count;i++){
       const t=i/count
       const x=mix(q.x,s.x,t),z=mix(q.z,s.z,t)
       const r=min(wide,.339+min(i,count-i)*.013)
       if(!clear(x,z,r))return false
    }
    return true
 }
 if(passage(a,goal))return simple
 let best=null
 for(const [step,width] of [[.435,.414],[.249,.363],[.139,.348]]){
   const seen=new Map(),queue=[]
   const root={i:0,j:0,x:a.x,z:a.z,d:0}
   add(queue,{node:root,score:length})
   seen.set(0,root)
   let closest=root,estimate=length
   for(let iteration=0;queue.length&&iteration<5100;iteration++){
     const item=pop(queue)
     const q=item.node
     if(q.done)continue
     q.done=true
     const remain=delta(q,goal)
     if(remain<estimate){estimate=remain;closest=q}
     if(remain<step*3&&passage(q,goal,width)){
       best=q
       break
     }
     for(let i=q.i-1;i<=q.i+1;i++)for(let j=q.j-1;j<=q.j+1;j++){
       const key=i*4096+j
       let v=seen.get(key)
       if(v===false||v?.done)continue
       const diagonal=i!==q.i&&j!==q.j
       const d=q.d+(diagonal?step*1.41421356:step)
       if(v&&v.d<=d)continue
       if(!v){
         const x=a.x+i*step,z=a.z+j*step
         if(w.outline(b,x,z)>.086||!clear(x,z,width)){seen.set(key,false);continue}
         v={x,z,i,j,d:Infinity}
         seen.set(key,v)
       }
       if(!clear(.5*(v.x+q.x),.5*(v.z+q.z),min(width,.356)))continue
       v.d=d;v.prev=q
       const dx=abs(goal.x-v.x),dz=abs(goal.z-v.z)
       add(queue,{node:v,score:d+max(dx,dz)+.4142*min(dx,dz)})
     }
   }
   if(!best&&step<.14&&estimate<1.27)best=closest
   if(!best)continue
   const full=[]
   for(let n=best;n;n=n.prev)full.push(n)
   full.reverse();full.push(goal)
   const line=[pair(a)]
   for(let i=0;i<full.length-1;){
      let next=i+1
      for(let j=i+2;j<full.length;j++){
        if(passage(full[i],full[j],min(width,.425)))next=j
        else if(j>next+2)break
      }
      line.push(pair(full[next]));i=next
   }
   return line
 }
 return simple
}

export function trailNet(w){
 const vertices=[],buckets=new Map()
 const at=(i,j)=>i*4096+j
 const step=10
 let generation=0
 function each(x,z,r,fn){
  const i=floor((x-r)/step),j=floor((z-r)/step)
  const u=floor((x+r)/step),v=floor((z+r)/step)
  for(let a=i;a<=u;a++)for(let b=j;b<=v;b++){
    const l=buckets.get(at(a,b))
    if(l)for(const n of l){
      const d=(n.x-x)**2+(n.z-z)**2
      if(d<=r*r)fn(n,Math.sqrt(d))
    }
  }
 }
 function open(a,b,r=.28){
  const h=a.y??w.height(a.x,a.z),j=b.y??w.height(b.x,b.z)
  const d=delta(a,b)
  if(d<.01)return true
  if(abs(h-j)>d*.86+1)return false
  if(w.boom(a.x,h+1,a.z,b.x,j+1,b.z,r)<hypot(d,h-j)-.05)return false
  const k=max(1,ceil(d/3))
  for(let s=1;s<k;s++){
    const x=mix(a.x,b.x,s/k),z=mix(a.z,b.z,s/k)
    if(w.height(x,z)<-.14||w.indoor(x,z))return false
  }
  return true
 }
 function addNode(x,z,r,before){
   let n
   each(x,z,.12,k=>{n=k})
   if(!n){
    const key=at(floor(x/step),floor(z/step))
    if(!buckets.has(key))buckets.set(key,[])
    n={x,z,y:w.height(x,z),path:r,index:vertices.length,arcs:[],seen:0}
    each(x,z,6.6,(v,d)=>{
      if(v.path===r||!open(n,v,.17))return
      // Jump between close, overlapping road shoulders.
      const soft=d<.42*(v.path.width+r.width)+1.9
      link(n,v,d*(soft?1.018:1.48))
    })
    vertices.push(n);buckets.get(key).push(n)
   }
   if(before&&before!==n){
    const cost=delta(n,before)*(r.surface==='dirt'?1.071:1)
    link(n,before,cost)
   }
   return n
 }
 function link(n,v,d){n.arcs.push({v,d});v.arcs.push({v:n,d})}
 for(const r of w.paths){
   let last=null
   for(let i=1;i<r.points.length;i++){
     const [u,v]=r.points[i-1],[x,z]=r.points[i],pieces=max(1,ceil(hypot(u-x,v-z)/4.2))
     for(let j=last?1:0;j<=pieces;j++)last=addNode(mix(u,x,j/pieces),mix(v,z,j/pieces),r,last)
   }
 }
 function nearest(o){
   let result=null,cost=Infinity
   for(const radius of [9,23,75,218]){
    each(o.x,o.z,radius,(v,d)=>{
      const weight=(v.path.entry?1.19:1)*d
      if(weight>cost)return
      if(!open(o,v,.16))return
      result=v;cost=weight
    })
    if(result)return result
   }
   for(const v of vertices){const d=delta(o,v);if(d<cost){cost=d;result=v}}
   return result
 }
 // Narrow walks nearest the cottages. Only add a lane between known
 // survey points. Keep their corners out of the race and bike graph.
 let walked=false
 function addWalks(){
   walked=true
   for(const line of lanes){
     const points=line.map(([x,z])=>({x,z,y:w.height(x,z),arcs:[],seen:0}))
     const first=nearest(points[0]),last=nearest(points.at(-1))
     if(!first||!last||delta(first,points[0])>.18||delta(last,points.at(-1))>.18)continue
     points[0]=first;points[points.length-1]=last
     for(let i=1;i<points.length;i++){
       const a=points[i-1],b=points[i],d=delta(a,b)*1.16
       a.arcs.push({v:b,d,walk:true})
       b.arcs.push({v:a,d,walk:true})
     }
   }
 }
 function direct(a,b,foot=false){
   if(foot&&!walked)addWalks()
   const ends=[pair(a),pair(b)]
   if(delta(a,b)<16&&open(a,b))return ends
   const start=nearest(a),goal=nearest(b)
   if(!start||!goal||start===goal)return ends
   generation++
   const current=generation,queue=[]
   start.distance=0;start.previous=null;start.seen=current
   add(queue,{v:start,score:0})
   let best=start
   while(queue.length){
    const q=pop(queue),u=q.v
    if(u.closed===current)continue
    u.closed=current
    if(sq(u,best)!==0&&sq(u,goal)<sq(best,goal))best=u
    if(u===goal){best=u;break}
    for(const {v,d,walk} of u.arcs){
     if(walk&&!foot)continue
     const length=u.distance+d
     if(v.seen===current&&length>=v.distance||v.closed===current)continue
     v.previous=u;v.seen=current;v.distance=length
     add(queue,{v,score:length+delta(v,goal)})
    }
   }
   const path=[b]
   for(let n=best;n;n=n.previous)if(sq(n,path.at(-1))>.01)path.push(n)
   if(delta(a,path.at(-1))>.1)path.push(a)
   else path[path.length-1]=a
   path.reverse()
   const line=[pair(a)]
   let index=0
   while(index<path.length-1){
     let next=index+1
     for(let j=index+2;j<min(index+7,path.length);j++){
      if(delta(path[index],path[j])>21)break
      const start=path[index],goal=path[j]
      let gap=0
      const dx=goal.x-start.x,dz=goal.z-start.z
      for(let m=index+1;m<j;m++){
        const q=path[m]
        if(abs(dx*(q.z-start.z)-dz*(q.x-start.x))>1.18*hypot(dx,dz)){gap=2;break}
      }
      if(gap>1.2||!open(start,goal))break
      next=j
     }
     line.push(pair(path[next]))
     index=next
   }
   return line
 }
 function run(a,b,foot=false){
   const source=w.indoor(a.x,a.z),dest=w.indoor(b.x,b.z)
   if(source===dest&&dest)return corridor(w,dest,a,b)
   const best=(spot,goal,doors)=>{
    if(!doors?.length)return spot
    let d=Infinity,choice=spot
    for(const door of doors){
     const cost=delta(spot,door)+delta(door,goal)
     if(cost<d){d=cost;choice=door}
    }
    return choice
   }
   const first=best(a,b,source?.portals),last=best(b,a,dest?.portals)
   const list=direct(first,last,foot)
   if(first!==a)list.unshift(...corridor(w,source,a,first).slice(0,-1))
   if(last!==b)list.push(...corridor(w,dest,last,b).slice(1))
   return list
 }
 return {run,direct,nearest,open,vertices}
}
export function directions(g){
 let last=null,net=null,path=[],next=0,i=0,startRoom=null
 const w=g.world
 function clear(x,z){
   const p=g.player,d=hypot(p.x-x,p.z-z),k=ceil(d/.16)
   let height=p.y
   for(let j=1;j<k;j++){
      const t=j/k,u=mix(p.x,x,t),v=mix(p.z,z,t)
      const h=w.deck?.(u,v,height)??height
      if(!w.clear(u,v,.325,h)||j>1&&abs(h-height)>.33)return false
      height=h
   }
   return true
 }
 const guide=surveyFlight(g),marine=pilotage(g)
 let aimX=0,aimZ=0,directRoute=false
 function direct(o){
   return marine.active(o)||o.offshore||o.airmail||g.glider?.flying||g.player.airborneRoof||g.player.mode==='canoe'||g.player.mode==='swim'&&w.height(o.x,o.z)<-.4
 }
 function checkArrival(){
   const p=g.player,n=g.nav
   // A ride can cross the very square you were heading for.
   if(g.loonlight?.riding||g.orbit?.riding||!n?.airmail&&(p.airborneRoof||g.glider?.flying))return
   if(!n||n.guide||n.racing||hypot(p.x-n.x,p.z-n.z)>(n.bike?1.86:3.25))return
   const room=w.indoor(n.x,n.z)
   if(n.airmail){
     if(!p.airborneRoof||!p.grounded||abs(n.y-p.y)>.73)return
   }else if(room){
     // The sheet should still be fluttering ahead when you reach the
     // other side of a counter. Bring it right to the hand that can act.
     if(w.indoor(p.x,p.z)!==room||abs((n.y??room.y)-p.y)>1.58)return
     const range=hypot(p.x-n.x,p.z-n.z)
     if(range>1.36||range>.7&&!clear(n.x,n.z))return
   }
   else if(!room&&abs(p.y-(n.y??max(-.4,w.height(n.x,n.z))))>4.8)return
   guide.touchDown(n)
   if(!n.bike&&n.name)g.placeCue?.arrive(n.name)
   if(n.bike&&g.bikes?.endSearch)g.bikes.endSearch()
   else g.nav=null
   g.sound('discover')
 }
 function routes(){return net??=trailNet(g.world)}
 // The paved approach to the overlook runs around the back of the
 // ridge. Going down the old slide is a different proposition. Give
 // the player clear lines to Survey Road and the playing fields
 // without sending the neighbourhood up a cliff in the other direction.
 let landings
 function clearRun(a,b,d){
   if(!routes().open({x:a.x,z:a.z},b,.64))return false
   // The eye-level ray over the drop can clear a tree that a bike
   // rolling out at the bottom would still clip. Check at ground level.
   const n=ceil(d/.56)
   for(let i=1;i<n;i++){
     const x=mix(a.x,b.x,i/n),z=mix(a.z,b.z,i/n)
     if(!w.clear(x,z,.67,w.height(x,z)))return false
   }
   return true
 }
 function itinerary(a,b){
   const paths=routes()
   let best=paths.run(a,b,!b.racing&&g.player.mode==='foot')
   if(b.racing)return best
   const dx=a.x-overlook.x,dz=a.z-overlook.z
   const f=dx*sin(overlook.yaw)-dz*cos(overlook.yaw)
   const side=dx*cos(overlook.yaw)+dz*sin(overlook.yaw)
   if(f< -4||f>56||abs(side-.075*f)>9||delta(a,b)<52||w.indoor(a.x,a.z))return best
   landings??=[[-192,-148],[-188,-151],[-210,-175]].map(([x,z])=>paths.nearest({x,z}))
   const length=line=>line.reduce((d,[x,z],i)=>i?d+hypot(x-line[i-1][0],z-line[i-1][1]):0,0)
   let budget=length(best)-7
   for(const to of landings){
     if(!to||(to.x-a.x)*sin(overlook.yaw)-(to.z-a.z)*cos(overlook.yaw)<6)continue
     const d=delta(a,to)
     if(d+delta(to,b)>=budget||!clearRun(a,to,d))continue
     const lane=paths.run(to,b),cost=d+length(lane)
     if(cost<budget){
       best=[pair(a),...lane]
       budget=cost
     }
   }
   return best
 }
 function plan(){
  const p=g.player
  if(!g.nav)return null
  startRoom=w.indoor(p.x,p.z)
  last=g.nav;aimX=last.x;aimZ=last.z
  directRoute=!!direct(last)
  path=last.racing&&g.race?.plan?.(p)||(directRoute?[pair(p),pair(last)]:itinerary(p,last))
  if(!directRoute&&!last.racing&&g.footprints)path=g.footprints.guide(path,last)
  next=g.time+(startRoom?.22:.51);i=1
  last.points=path.slice()
  return path
 }
 function update(dt=1/60){
   const p=g.player,o=g.nav
   if(!o||g.loonlight?.riding||g.orbit?.riding){last=null;guide.update(dt,o);return}
   const room=w.indoor(p.x,p.z)
   const moved=hypot(o.x-aimX,o.z-aimZ)
   if(o!==last||startRoom!==room||!!direct(o)!==directRoute||moved>1.26&&g.time>next)plan()
   if(directRoute){
     o.points=marine.active(o)?marine.points(o):[pair(p),pair(o)]
     guide.update(dt,o)
     return
   }
   const r=p.mode==='bike'?4.8:2.1
   while(i<path.length-1){
    const [x,z]=path[i],[u,v]=path[i+1]
    const gap=hypot(p.x-x,p.z-z)
    const passed=(p.x-x)*(u-x)+(p.z-z)*(v-z)>0&&hypot(p.x-u,p.z-v)<hypot(x-u,z-v)+r
    if(!passed&&gap>=r)break
    // Give the corner its due. If the player can already see a clear
    // line to the next waypoint, the paper can start turning early.
    if(gap>.26&&(room||w.indoor(x,z))&&!clear(u,v))break
    i++
   }
   if(i<path.length&&g.time>next){
    const [u,v]=path[i-1],[x,z]=path[i],d=max(.1,hypot(x-u,z-v))
    const cross=abs((p.x-u)*(z-v)-(p.z-v)*(x-u))/d
    if(cross>(room?1.5:p.mode==='bike'?9:6)||hypot(p.x-x,p.z-z)>d+(room?1.52:4)||room&&!clear(x,z))plan()
    next=g.time+(room?.226:.42)
   }
   o.points=[[p.x,p.z],...path.slice(i)]
   if(o.points.length>1)o.points[o.points.length-1]=pair(o)
   guide.update(dt,o)
 }
 return {update,before:guide.before,plan,routes,itinerary,checkArrival,guide,journey:journeys(g,guide)}
}
