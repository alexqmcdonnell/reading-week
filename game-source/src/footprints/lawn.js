// The patch behind Wren. Only these four walks surround a large, level,
// uninterrupted lawn. Distances here are metres along the public walks,
// starting at the southwest corner and going clockwise.
const {abs,hypot,max,min,ceil,round}=Math
const width=37,height=34
const corners=[[-67,-26],[-69,-60],[-30,-60],[-30,-26],[-67,-26]]
export const edges=[0,hypot(2,height)]
edges.push(edges[1]+width+2,edges[1]+width+2+height,edges[1]+width+2+height+width)
export const gap=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
export const lengthOf=line=>line.reduce((d,b,i)=>i?d+gap(line[i-1],b):0,0)
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
function closest(a,b,p){
  const x=b[0]-a[0],z=b[1]-a[1],k=x*x+z*z
  const t=k?max(0,min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/k)):0
  const point=mix(a,b,t)
  return {point,d:gap(point,p),t}
}
export function street(p){
  let best
  // Ribbon bends slightly as it reaches the cloister. Stay inside the
  // two paved shoulders even on that last little corner by the arch.
  for(let i=0;i<4;i++){
    const hit=closest(corners[i],corners[i+1],p)
    if(!best||hit.d<best.d)best={...hit,side:i,s:edges[i]+(edges[i+1]-edges[i])*hit.t}
  }
  return best
}
export function inside(x,z){
  return x>=-69.4&&x<=-29&&z>=-61&&z<=-25
}
export function clear(w,a,b,r=.76){
  const n=max(1,ceil(gap(a,b)/.29))
  let prev=w.height(...a)
  for(let i=0;i<=n;i++){
    const [x,z]=mix(a,b,i/n),y=w.height(x,z)
    if(y<15||y>20||!w.clear(x,z,r,y,2.21)||abs(y-prev)>.115||w.indoor(x,z))return false
    prev=y
  }
  return true
}
// Keep the player's line down to a palm's width. Split long straight
// stretches too, so a plane can recover halfway across after a stop.
function simplify(out,line,i,j){
  const a=line[i],b=line[j]
  let high=.128,mid=-1
  for(let m=i+1;m<j;m++){
    const d=closest(a,b,line[m]).d
    if(d>high){high=d;mid=m}
  }
  if(mid<0&&j>i+1&&gap(a,b)>6.6)mid=(i+j)>>1
  if(mid<0)out.push(b)
  else {simplify(out,line,i,mid);simplify(out,line,mid,j)}
}
export function record(w,line,day){
  if(line.length<3||line.length>154)return
  const dots=[line[0]]
  simplify(dots,line,0,line.length-1)
  const xy=[]
  for(const [x,z] of dots)xy.push(round(x*8),round(z*8))
  return read(w,{day,xy},day)
}
export function read(w,raw,day){
  if(!Number.isSafeInteger(raw?.day)||raw.day>day||raw.day<1)return
  const xy=raw.xy
  if(!Array.isArray(xy)||xy.length<6||xy.length>60||xy.length%2)return
  const line=[]
  let grass=0
  for(let i=0;i<xy.length;i+=2){
    if(!Number.isSafeInteger(xy[i])||!Number.isSafeInteger(xy[i+1]))return
    const p=[xy[i]/8,xy[i+1]/8]
    if(!inside(...p))return
    const a=line.at(-1)
    if(a){
      const d=gap(a,p)
      if(d<.11||d>7.21||!clear(w,a,p))return
      if(w.path(...mix(a,p,.5))>1.06)grass+=d
    }
    line.push(p)
  }
  const start=line[0],finish=line.at(-1),distance=gap(start,finish)
  const len=lengthOf(line)
  if(grass<8||distance<16||len>distance*1.142||len>54)return
  const first=street(start),last=street(finish)
  const arc=abs(last.s-first.s)
  const saving=min(arc,edges[4]-arc)-len-first.d-last.d
  // The ordinary map already rounds corners. Leave a few metres in
  // hand, so merely clipping the verge cannot claim the one memory.
  if(first.side===last.side||saving<5.8||max(first.d,last.d)>4.1)return
  if(!clear(w,first.point,start)||!clear(w,finish,last.point))return
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i]
    const forward=(b[0]-a[0])*(finish[0]-start[0])+(b[1]-a[1])*(finish[1]-start[1])
    if(forward<.32*distance*gap(a,b))return
  }
  return {line,first,last,len,raw:{day:raw.day,xy}}
}
// Only substitute a piece of an existing itinerary that really does
// pass both ends of the line. No edits to the shared campus graph.
// In one direction the public planner may prefer the opposite two
// sides of this rectangle by a fraction of a metre. Reach a corner
// along a paved shoulder if necessary. Never invent a second cut.
function onRoad(w,a,b,d){
  if(a[0]<-73||a[0]>-26||a[1]<-64||a[1]>-21)return false
  for(let i=0;i<d;i+=.43)if(w.path(...mix(a,b,i/d))>.68)return false
  return true
}
function ties(w,path,point){
  let start=0
  const hits=[]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],d=gap(a,b)
    if(min(a[0],b[0])<=point[0]+13&&max(a[0],b[0])>=point[0]-13&&
       min(a[1],b[1])<=point[1]+13&&max(a[1],b[1])>=point[1]-13){
      const hit=closest(a,b,point)
      if(hit.d<4.76||hit.d<13&&onRoad(w,hit.point,point,hit.d))hits.push({...hit,i,s:start+d*hit.t})
    }
    start+=d
  }
  return hits
}
export function route(w,path,cut){
  if(!cut||path.length<3)return path
  const {line,len}=cut
  let best,score=2.44
  const first=ties(w,path,line[0]),last=ties(w,path,line.at(-1))
  for(const a of first)for(const b of last){
    const saving=abs(b.s-a.s)-len-a.d-b.d
    if(saving<=score||!clear(w,a.point,line[0])||!clear(w,b.point,line.at(-1)))continue
    const near=a.s<b.s?a:b,far=a.s<b.s?b:a
    let local=true
    for(let i=near.i;i<far.i;i++){
      const [x,z]=path[i]
      if(x< -73||x> -26||z< -64||z> -21||w.indoor(x,z)){local=false;break}
    }
    if(!local)continue
    best={near,far,reverse:near===b};score=saving
  }
  if(!best)return path
  for(let i=1;i<line.length;i++)if(!clear(w,line[i-1],line[i]))return path
  const {near,far,reverse}=best
  const out=path.slice(0,near.i)
  if(gap(out.at(-1),near.point)>.19)out.push(near.point)
  out.push(...(reverse?line.slice().reverse():line))
  if(gap(far.point,path[far.i])>.19)out.push(far.point)
  return out.concat(path.slice(far.i))
}
