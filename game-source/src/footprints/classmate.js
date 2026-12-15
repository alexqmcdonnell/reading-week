import {hello} from '../life/welcome/glove.js'
import {gap,edges,clear} from './lawn.js'
const {hypot,atan2,sin,cos,min,abs}=Math

// Start at the arch. Follow the public side closest to the near end,
// take the player's line and come out by the library. No work on anybody
// else's roads or timetable. The edges below only ever belong to Kit.
function roundTrip(cut){
  const out=[]
  function add(q,grass=false){
    if(!out.length||gap(out.at(-1).q,q)>.14)out.push({q,grass})
  }
  const east=[-30,-26],deans=[-30,-60],alumni=[-69,-60]
  const highFirst=cut.first.s>cut.last.s
  const a=highFirst?cut.first:cut.last,b=highFirst?cut.last:cut.first
  const around=a.side===3&&b.s>edges[3]*.5
  const entry=around?b:a,exit=around?a:b
  add([-30,-22])
  if(entry.side===3){
    if(entry.point[0]< -35.4)add([-35,-26])
  }else{
    if(entry.side<2)add(east)
    if(entry.side<2)add(deans)
    if(entry.side<1)add(alumni)
  }
  add(entry.point)
  const line=entry===cut.first?cut.line:cut.line.slice().reverse()
  for(const xy of line)add(xy,true)
  add(exit.point)
  if(exit.side!==3){
    if(exit.side>1)add(deans)
    if(exit.side>0)add(alumni)
  }
  add([-67,-26])
  return out
}

const along=(a,b,d)=>{
 const t=min(.43,d/gap(a,b))
 return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
}
function bends(dots){
  const soft=[]
  for(let i=0;i<dots.length;i++){
    const p=dots[i]
    if(i===0||i===dots.length-1||p.grass){soft.push(p);continue}
    const a=along(p.q,dots[i-1].q,2.7),b=along(p.q,dots[i+1].q,2.7)
    soft.push({q:a},{q:[(a[0]+b[0]+2*p.q[0])/4,(a[1]+b[1]+2*p.q[1])/4]},{q:b})
  }
  return soft
}
export function cycle(w,cut){
  const dots=roundTrip(cut)
  const safe=line=>line.every((v,i)=>!i||clear(w,line[i-1].q,v.q,.7))
  const soft=bends(dots)
  return safe(soft)?soft:safe(dots)?dots:null
}

function ribbon(publicRoad,dots){
  const stop=publicRoad.edges?.[0],start=publicRoad.edges?.[2]
  // If the layout changes, just leave Kit on their ordinary route.
  if(!start||start.a.x!==-30||start.a.z!==-22||
     stop?.a?.x!==-67||stop.a.z!==-26)return
  const road={name:publicRoad.name,surface:'dirt',shoulder:.49,edges:[],w:1.86,len:0}
  const first={x:start.b.x,z:start.b.z,exits:[{edge:start,dir:-1}]}
  let a=first,prior=false
  for(const {q,grass} of dots){
    const b={x:q[0],z:q[1],exits:[]}
    const dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz)
    if(len<.01)continue
    const edge={path:road,a,b,len,from:road.len,index:road.edges.length,
      yaw:atan2(dx,-dz),fx:dx/len,fz:dz/len,worn:!!grass&&prior}
    road.edges.push(edge)
    a.exits.push({edge,dir:1})
    b.exits.push({edge,dir:-1})
    road.len+=len
    a=b;prior=!!grass
  }
  a.exits.push({edge:stop,dir:1})
  return {road,start}
}

export function school(g,cut){
  const dots=cycle(g.world,cut)
  if(!dots)return
  const p=g.player
  let kit,trip,glove,arm=-12,alert=-1,failed=false,said=false
  // Only a conversation initiated by the visitor. Leave appointments,
  // invitations and loans intact.
  before.reply=n=>{
    if(said||!trip||n!==kit||n.lent||n.edge?.path!==trip.road||
       !n.edge.worn||n.action&&n.action.kind!=='borrow')return
    said=true
    return 'Your shortcut works. I’ve been early twice. It’s alarming.'
  }
  return before
  function before(dt){
    if(failed||g.day<cut.raw.day+2||!dt)return
    if(!kit){
      kit=g.life?.locals?.find(n=>n.id==='local-co-op-73')
      if(!kit)return
      glove=hello(kit)
    }
    const n=kit,daylight=g.hour>=6.6&&g.hour<=20.3
    const available=n.edge&&n.mode==='bike'&&!n.lent&&!n.outing&&!n.club&&!n.aside
    const now=g.time
    if(arm>=0){
      if(now-arm>1.76||!available){glove.reset();arm=-12}
      else glove.pose(now,dt,p,true)
    }
    // Waiting with a camera out should still catch the commute.
    if(!available||g.fly||g.menu||g.cinema||g.activity&&!g.photos?.camera||n.chatUntil>now)return
    if(!trip&&n.edge.path.name==='ribbon'){
      trip=ribbon(n.edge.path,dots)
      if(!trip){failed=true;return}
    }
    if(!trip)return
    // A point on the exact same segment, facing in the same direction.
    // Cross the grass on a westbound leg and coast straight back onto
    // the public walk at the next corner. Ordinary loans still work.
    if(n.edge===trip.start&&daylight&&n.dir===-1&&n.cursor<8.1&&!n.stopFor&&
       now>n.passUntil&&n.usualPath==='ribbon'){
      n.edge=trip.road.edges[0];n.cursor=n.edge.len-n.cursor;n.dir=1
    }
    if(!n.edge.worn||n.edge.path!==trip.road||g.day===alert||n.speed<1.2||
       !n.visible||n.ring>.01||now-n.lastRing<3.8||abs(p.y-n.y)>2.4)return
    const x=p.x-n.x,z=p.z-n.z
    if(hypot(x,z)>9.12||x*sin(n.yaw)-z*cos(n.yaw)<-1.38||
       !g.world.clear(n.x,n.z,.36,n.y)||g.world.indoor(p.x,p.z))return
    arm=now;alert=g.day
    glove.wave(now,x*cos(n.yaw)+z*sin(n.yaw)>0?1:-1)
    n.ring=1;n.lastRing=now
    g.sound('bell',n.x,n.z,.77)
  }
}
