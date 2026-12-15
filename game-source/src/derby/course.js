// The line the club rides is simply one legal way through. Only the
// finish is checked. Entries come in pairs so both rides can share a
// start, spare bikes, interviews, and their invitation on the map.
import {clamp} from '../shore.js'
const {min,max,sin,cos,hypot,atan2}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export function official(points){
 const route=[],verts=[]
 function knot(x,z){
  const last=verts.at(-1)
  if(!last||hypot(x-last.x,z-last.z)>.06)verts.push({x,z})
 }
 function connect(x,z){
  const last=route.at(-1)||{x,z,s:0}
  const d=hypot(x-last.x,z-last.z)
  if(d<.005&&route.length)return
  last.yaw=atan2(x-last.x,last.z-z)
  route.push({x,z,s:last.s+d,yaw:last.yaw})
 }
 for(const point of points)knot(...point)
 connect(verts[0].x,verts[0].z)
 for(let i=1;i<verts.length-1;i++){
  const a=verts[i-1],q=verts[i],b=verts[i+1]
  const r=min(3.85,gap(a,q)*.34,gap(q,b)*.34)
  const u=r/gap(a,q),j=r/gap(q,b)
  for(let n=0;n<=9;n++){
   const t=n/9
   connect(q.x+u*(a.x-q.x)*(1-t)**2+j*(b.x-q.x)*t*t,q.z+u*(a.z-q.z)*(1-t)**2+j*(b.z-q.z)*t*t)
  }
 }
 const finish=verts.at(-1)
 connect(finish.x,finish.z)
 const len=route.at(-1).s
 function at(s,side=0){
   let a=0,b=route.length-1
   while(a+1<b){
     const m=(a+b)>>1
     if(route[m].s<s)a=m;else b=m
   }
   const q=route[a],angle=q.yaw,dx=sin(angle),dz=-cos(angle)
   return {x:q.x+(s-q.s)*dx-side*dz,z:q.z+(s-q.s)*dz+side*dx,yaw:angle}
 }
 return {route,at,len,verts,finish:at(len),start:at(0)}
}

export const meetings={
 sprint:'Spillway Sprint',drop:'Gravity Club',timer:'Loose Leaf Descent',
 nightboat:'The Night Boat',bullpen:'The Bullpen',tailwind:'Tailwind Beach',
 treeline:'Timberline',windfall:'The Windfall',beaver:'The Causeway'
}
export function races(w){
 const rows=[]
 const path=id=>w.paths.find(x=>x.id===id).points
 function road(id,from=0,to=path(id).length-1){
   const a=path(id)
   return to>=from?a.slice(from,to+1):a.slice(to,from+1).reverse()
 }
 function meet(station){
   return (id,name,to,points,rate,word)=>{
     const r=official(points)
     rows.push({id,station,name,to,rate,speed:rate,word,...r})
     return rows.at(-1)
   }
 }
 const hill=road('highStreet'),east=road('foundry')
 const main=meet('sprint')
 main('harbour','Spillway Sprint','Tuck Harbour',[...hill,...road('spillway',1,6)],14.26,'CHIPS')
 main('big-band','The Late Show','Bandstand',[...hill,...road('spillway',1,3),...road('station'),...road('theBend',1,3)],14.97,'MUSIC')
 const drop=meet('drop')
 drop('glass','Hot Glass','The Huntsman',[...road('scienceDrive',5),...east.slice(1,3),[47,16],[30,17],[30,-5]],13.72,'DOORS')
 drop('lantern','Lamp Lighter','North Light',[...road('north',0,3),...road('light',1,6)],14.36,'LIGHT')
 const loose=meet('timer')
 loose('pomme','Loose Leaf Descent','Cider Works',[...road('downhill'),...road('team',5,0),...road('lowerDrive',1,2),...road('orchard',1,4),[-193,245]],14.84,'CIDER')
 loose('summit','The Dean’s Dash','Jubilee Quad',[...road('downhill'),...road('baseline',1),...road('scienceDrive',3,2),[-67,-26],...road('ribbon',1,3),[0,-4]],14.84,'QUAD')
 // Start by the boat sheds. One turns north at the ferry and one keeps
 // going along the water. A paper route never leads down a hidden cut.
 const boat=meet('nightboat')
 const landing=road('wharf',5,3)
 boat('stacks','Due at Midnight','Wren Library',[...landing,...road('wharf',2,0),...road('rimWest',6,0),...road('alumniWay',4,2),[-67,-3]],13.94,'WREN')
 boat('static','On the Air','Radio Loon',[...landing,...road('spillway',5,3),...road('station'),...road('rimEast',4,0),...road('foundry',5,3),[69,32]],14.6,'RADIO')
 const field=meet('bullpen')
 const benches=road('club',4,0)
 field('greenhouse','Bloom or Bust','Glasshouse',[...benches,...road('team',2,4),...road('eastEnd',7),...road('circle',0,0),...road('cedarDrive'),...road('stoneGarden',1,3)],14.38,'GLASS')
 field('market','Last Bushel','Market',[...benches,[-193,49],...road('exchange',4,0),...road('printers',1),...road('foundry',4),...road('rimEast',1,5),...road('station',4,2),[89,213]],14.6,'STALLS')
 const cove=meet('tailwind')
 const causeway=road('lakeshorePath',14)
 cove('regatta','Port Tack','Gull Club',[...causeway,...road('theBend',7,12),[190,395]],14.62,'GULLS')
 cove('aboard','Last Sailing','Tuck Ferry',[...causeway,...road('theBend',5,0),...road('rimEast',6,6),...road('fisher',4,2),[54,258]],14.36,'FERRY')
 const ridge=meet('treeline')
 const ridgeway=road('north',5)
 ridge('bog','Marsh Madness','Wetlands',[...ridgeway,...road('apiaryPath',1,5),[298,-9]],14.45,'MARSH')
 ridge('fine','Pay the Piper','The Late Fee',[...ridgeway,...road('stoneGarden',7,6),...road('scienceDrive',9),...road('foundry',1,4),[69,77],...road('cedarLane',5,3),[3,84],[6,99]],14.14,'TAVERN')
 const cider=meet('windfall')
 const rowsOfTrees=road('orchard',8,0)
 cider('shinny','Morning Skate','The Barn',[...rowsOfTrees,...road('lowerDrive',1,0),...road('team',1,2)],14.22,'ICE')
 cider('birch','Bean There','Owl & Birch',[...rowsOfTrees.slice(0,-1),...road('lowerDrive',4),...road('rimWest',1,0),...road('circle',19,18)],14.41,'LATTE')
 const pond=meet('beaver')
 const dam=road('lakeshorePath',9,7)
 pond('chime','Class Change','Clock Walk',[...dam,...road('willow',6,0),[70,-26],...road('ribbon',5,3),[0,7]],14.6,'CHIMES')
 pond('common','Laundry Day','Pine Common',[...dam,...road('lakeshorePath',6,0),...road('deans',3,0),[-67,-39],...road('mill',1,2)],14.47,'PINERY')
 for(const route of rows)shortcut(route)
 return rows
}

// Each line leaves the signed route and rejoins without a checkpoint.
// These are rideable cuts the club knows. No restriction on others.
const cuts={
 harbour:[7,12],
 'big-band':[6,16,[81,153],[146,174]],
 glass:[1,10,[26,-146],[30,-59]],
 lantern:[1,8],
 pomme:[11,18,[-190,68],[-176,228]],
 summit:[5,13,[-84,-90]],
 stacks:[2,14,[60,250],[-64,90]],
 static:[3,15,[64,248]],
 greenhouse:[1,9,[-249,-51],[-216,-78]],
 market:[1,28,[-12,120]],
 regatta:[0,9,[407,222],[301,355],[234,386]],
 aboard:[1,12],
 bog:[1,9,[166,-182]],
 fine:[1,17,[68,-76],[2,34]],
 shinny:[1,11,[-192,42]],
 birch:[1,14],
 chime:[1,13,[36,-24]],
 common:[1,16,[274,8],[234,26],[14,12],[-38,-24]]
}
function shortcut(a){
 const data=cuts[a.id]
 if(!data)return
 const [i,j,...detour]=data
 const pts=a.verts.map(q=>[q.x,q.z])
 const cut=official([...pts.slice(0,i+1),...detour,...pts.slice(j)])
 cut.id=a.id+'*'
 cut.finish=a.finish
 cut.leave=a.verts[i];cut.resume=a.verts[j]
 a.cut=cut
}

// A straight projection, rather than a waypoint index. Crossing a side
// path does not force a rider to go back for missed checkpoints.
export function project(course,p){
 let near=Infinity,s=0
 const line=course.route
 for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i]
   const x=b.x-a.x,z=b.z-a.z
   const t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z))
   const d=(a.x+t*x-p.x)**2+(a.z+t*z-p.z)**2
   if(d<near){s=a.s+t*(b.s-a.s);near=d}
 }
 return {d:Math.sqrt(near),s}
}
// Feed the actual signed route to the paper plane. Wander beyond the
// shoulders and let the usual campus planner find a new line from there.
export function ribbon(course,p,shoulder=6.25){
 const {s,d}=project(course,p)
 if(d>shoulder)return null
 const path=[[p.x,p.z]]
 let last=s
 for(const pt of course.bends){
   if(pt.s<=s+3.6||pt.s>=course.len-4)continue
   if(pt.s-last<7.1)continue
   path.push([pt.x,pt.z]);last=pt.s
 }
 path.push([course.finish.x,course.finish.z])
 return path
}
export function prepare(course,w){
 const {cut}=course
 const at=project(cut,cut.leave).s
 for(const line of [course,cut])line.bends=line.verts.map(q=>({...q,s:project(line,q).s}))
 // Place a single low-set club bell on a safe verge just inside a cut.
 // A quiet detail that rewards the line but never marks a required gate.
 let best=-Infinity
 for(let s=at+7;s<min(cut.len-13,at+96);s+=1.75){
   const p=cut.at(s),h=w.height(p.x,p.z)
   const off=project(course,p).d
   if(off<3.8||h<.31)continue
   let good=true,lo=h,hi=h
   for(const d of [-2.05,-1.3,-.49,.49,1.3,2.05]){
     const t=cut.at(s,d),y=w.height(t.x,t.z)
     if(y<.16||w.indoor(t.x,t.z)||!w.clear(t.x,t.z,.616,y)){good=false;break}
     lo=min(lo,y);hi=max(hi,y)
   }
   if(!good||hi-lo>.82)continue
   const rating=min(off,8.4)-.089*(s-at)-(hi-lo)*1.83
   if(rating>best){
     best=rating;course.chime={...p,y:h,s}
   }
 }
}
