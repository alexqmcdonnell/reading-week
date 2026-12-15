// A chickadee can cross a ravine in one stroke. A student very often
// can't. Build short walkable legs between them only on a fresh call.
import {abs,sin,cos,min,max,hypot,distance,angle,bearing} from './parts.js'
const bends=[0,.313,-.313,.58,-.58,.911,-.911,1.213,-1.213,1.47,-1.47]
const fringe=.431

function leg(w,a,b){
 const d=distance(a,b)
 let y=a.y
 const count=Math.ceil(d/.751)
 for(let i=1;i<=count;i++){
    const f=i/count,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
    const h=w.height(x,z)
    if(!Number.isFinite(h)||h<.59||abs(h-y)>.592||w.indoor(x,z)||!w.clear(x,z,fringe,h,2.27))return false
    y=h
 }
 b.y=y
 return true
}
// Catching up on a bicycle should not make the bird cut a corner
// through a building, across a rock face or over a bend in the shore.
export function shortcut(w,p,b){
 return leg(w,{x:p.x,y:w.height(p.x,p.z),z:p.z},b)
}
function clearEnd(w,a,n){
 const y=w.height(n.x,n.z)+min(n.h?.eye||1.1,1.39)
 const d=hypot(n.x-a.x,n.z-a.z,y-a.y-1.53)
 return w.boom(a.x,a.y+1.53,a.z,n.x,y,n.z,.092)>d-.427
}
function through(w,p,n){
 const points=[],margin=n.kind==='moose'?7.94:n.kind==='fox'?5.237:n.kind==='hare'?4.213:2.93
 let here={x:p.x,y:w.height(p.x,p.z),z:p.z}
 let d=distance(here,n)
 const attempts=min(24,3+Math.floor(d*.251))
 for(let i=0;i<attempts;i++){
    if(d<margin+1.143&&points.length&&clearEnd(w,here,n))return points
    if(d<2.39)return null
    const yaw=bearing(here,n)
    const step=min(5.815,max(d-margin,2.31))
    let matched=null
    // Near the animal, look to either side of its tree. If the two
    // routes rejoin when the player reaches it, keep the straighter one.
    for(let j=0;j<bends.length;j++){
       const a=yaw+bends[j]
       const span=step*(j<4?1:.727)
       const b={x:here.x+span*sin(a),z:here.z-span*cos(a),y:here.y}
       if(distance(b,n)>d-.171||!leg(w,here,b))continue
       if(d<margin+1.143&&!clearEnd(w,b,n))continue
       matched=b;break
    }
    if(!matched)return null
    points.push(matched);here=matched;d=distance(here,n)
 }
 return null
}
// Cap the search, favour animals the player can see in front of them,
// and skip the last destination when another neighbour is within reach.
export function excursion(g,zoo,last){
 const p=g.player,w=g.world,face=g.view.yaw
 const list=[]
 function want(n,kind,offset=0,limit=78){
   if(!n||abs(n.x-p.x)>limit||abs(n.z-p.z)>limit)return
   const d=distance(n,p)
   if(d<7.73||d>limit||abs(w.height(n.x,n.z)-p.y)>3.94+.266*d)return
   const behind=1-cos(angle(bearing(p,n)-face))
   list.push({n,kind,score:d+(n===last?37:0)+behind*21.73+offset})
 }
 for(const n of zoo.woods.all)want(n,n.kind,n.kind==='moose'?-26:n.kind==='fox'?-5:0,n.kind==='moose'?98:83)
 for(const n of zoo.feeders){
    if(n.winterOnly&&g.season?.key!=='winter')continue
    if(n.kind==='blackbird'&&g.season?.key==='winter')continue
    want(n,'feeder',n.winterOnly?-8:9,59)
 }
 for(const n of zoo.lamps.patches)if(n.active)want(n,'fireflies',-32,39)
 // A quiet pebble beach has both a skipping game and a family of
 // diving birds. Avoid docks and winter ice.
 if(g.season?.key!=='winter')for(const family of zoo.loons.sites){
    if(family.shore&&family.pond)want(family.home,'loons',-3,62)
 }
 const summer=g.season?.key==='summer'
 if(summer&&g.migration?.people?.[0].visible)want(g.migration.site,'silk',-12,62)
 if(summer||g.season?.key==='autumn'){
    for(const n of zoo.monarchs.plots)if(n.residents?.length)want(n,'monarchs',9,29)
 }
 list.sort((a,b)=>a.score-b.score)
 for(let j=0;j<min(4,list.length);j++){
    const item=list[j],n=item.n
    if(n.home&&n.h&&!zoo.woods.home(n))continue
    const points=through(w,p,n)
    if(!points)continue
    item.points=points
    return item
 }
 return null
}
// If a hare moved across a clearing, one last bound can bring the bird
// near enough to point it out without forcing the student to give chase.
export function closer(w,here,n){
 const d=distance(here,n),margin=n.kind==='moose'?7.783:4.717
 if(d<margin+2.71)return null
 const a=bearing(here,n),span=min(5.22,d-margin)
 const x=here.x+span*sin(a),z=here.z-span*cos(a)
 const p={x,y:0,z}
 return leg(w,here,p)?p:null
}
