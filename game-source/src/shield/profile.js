// The granite fronts face out from bedrock. Local +u follows the rim and
// +v points into it. Each cut was picked from a cross-section of the actual
// terrain and wrapped back into that same surface. The tops, footholds,
// jumping and camera collision all follow a single surveyed edge.
import {footway} from './footway.js'
import {mix,smooth,clamp} from '../shore.js'
const {abs,max,min,floor,ceil,cos,sin,hypot,PI,atan2}=Math

// Cross sections from left to right. The pairs are the setback and the
// exposed height above the ground at that point. High pink feldspar folds
// toward the western lake, broken dark diabase farther inland.
const cuts=[
  ['redwing',-424,-302,88,48,23,'rose',0,[
     [4,0],[.7,2.4],[.6,6.8],[-1,8],[-2.7,12.7],[-.6,14.7],[.5,11.1],
     [-.7,9.6],[-3.1,13.5],[-3.6,14.8],[-.6,11.3],[2.1,7.7],[2.3,4.1],[5,0]]],
  ['mantle',-397,-307,94,51,32,'fold',.21,[
     [6,0],[1.8,2],[-.4,4.9],[1.8,9.4],[3.4,10],[-.5,13.1],[-1.5,14.7],
     [.4,15.8],[-2.4,16.3],[-3.1,19.3],[.6,16.6],[4.1,11.3],[5.2,9],
     [3.7,5.9],[2.4,1.96],[4,0]]],
  ['east',-82,-392,88,36,21,'diabase',0,[
     [4,0],[2,4.1],[.6,7],[.31,7.3],[-.88,12.5],[-1.52,15.3],[.34,14.8],
     [.15,11.6],[-1.73,8.8],[-.88,7.1],[.5,4.3],[3.62,0]]],
  ['west',-91,-392,-92,31,24,'basalt',.48,[
     [3.9,0],[1.2,3.1],[-.32,4.7],[1.1,8.5],[-.5,7.9],[-.14,6.5],[1.4,8],
     [-.55,11.7],[-1.12,10.5],[1.25,6],[1.8,4.3],[4.1,0]]],
  ['cirrus',-97,-570,163,41,20,'white',.67,[
     [3.1,0],[2,3.1],[.42,4.3],[-1,8.2],[-2.35,9.8],[-2.1,10.2],[.81,9.3],
     [-.04,8.4],[1.6,6.1],[4.8,6.2],[3.3,3.64],[3.78,1.91],[6.1,0]]],
  ['pencil',-98,-199,-10,27,22,'gneiss',.84,[
     [5,0],[.48,1.2],[-.39,2.6],[1.33,3.51],[-.29,4.2],[-2.08,7.3],[-.56,7.8],
     [-1.1,6],[.16,4.7],[1.5,2.12],[4.5,0]]]
]

function profile(def,land){
  const [key,x,z,degrees,A,D,rock,phase,pair]=def
  const yaw=degrees*PI/180,c=cos(yaw),s=sin(yaw)
  const nx=ceil(A*2/.768),nz=ceil(D/1.46)
  const du=2*A/nx,dv=D/nz
  const toWorld=(u,v)=>({x:x+c*u+s*v,z:z+s*u-c*v})
  const toU=(a,b)=>c*(a-x)+s*(b-z)
  const toV=(a,b)=>s*(a-x)-c*(b-z)
  const bed=(u,v)=>land(x+c*u+s*v,z+s*u-c*v)
  const ridges=[]
  let extent=0
  for(let i=0;i<=nx;i++){
    const u=i*du-A,k=i/nx*(pair.length-1),a=min(pair.length-2,floor(k))
    const t=k-a
    const side=smooth(0,7,A-abs(u))
    // The same discontinuities travel over the edge to the other side of
    // the formation. Keep the cut readable as rock, not a cast ramp.
    const fine=.27*sin(.913*u+phase)+.1*sin(3.23*u+phase)
    const terrace=mix(t,smooth(.084,.91,t),.714)
    const rib=sin(u*1.09+phase)+.34*cos(u*1.77-2*phase)
    const column=.386*clamp(1.96*rib,-1,1)*side
    let front=mix(pair[a][0],pair[a+1][0],t)+fine+column
    if(i>0)front=clamp(front,ridges[i-1].v-.73,ridges[i-1].v+.73)
    const h=mix(pair[a][1],pair[a+1][1],terrace)+side*(column*.52+.19*cos(1.075*u+phase)+.11*sin(2.15*u))
    const base=bed(u,front),top=base+h
    const rows=[]
    extent=max(extent,abs(front))
    for(let j=0;j<=nz;j++){
      const q=j/nz,v=front+j*dv
      const r=smooth(0,.125,q)*smooth(.97,.69,q)
      const y=bed(u,v),b=cos(u*.83+v*.23+phase)*.154+sin(v*.82+u*.151)*.23
      // Carved slabs sunken into the grass at their two ends and back.
      // A short flat crest gives both feet room to stand after a mantle.
      const shoulder=top+.049*dv*j+(b+.71)*r
      const bulge=mix(shoulder,y-.27,smooth(.158,1,q))
      rows.push(mix(y-.18,bulge,smooth(0,3,A-abs(u))))
    }
    ridges.push({u,v:front,base,rows})
  }
  function segment(u){
    return clamp(floor((u+A)/du),0,nx-1)
  }
  function edge(u){
    const i=segment(u)
    const a=ridges[i],b=ridges[i+1]
    const f=clamp((u-a.u)/du)
    const v=mix(a.v,b.v,f),h=mix(a.rows[0],b.rows[0],f),toe=bed(u,v)
    const slope=(b.v-a.v)/du
    const bearing=yaw-atan2(slope,1)
    return {...toWorld(u,v),u,v,slope,top:h,base:toe,exposure:h-toe,yaw:bearing}
  }
  function read(a,b,y){
    const u=toU(a,b)
    if(abs(u)>=A)return y
    const v=toV(a,b)
    if(v< -extent||v>D+extent)return y
    const i=segment(u)
    const l=ridges[i],r=ridges[i+1],f=(u-l.u)/du
    const raw=(v-mix(l.v,r.v,f))/dv
    // A world-to-profile round trip at the exact lip can come back a
    // few ulps outside it. Keep those points on their surveyed crown.
    if(raw< -1e-8||raw>=nz)return y
    const depth=max(0,raw)
    const j=floor(depth),t=depth-j
    // Barycentric sampling matches the diagonal used by the rock mesh.
    const h=f+t<1?l.rows[j]*(1-f-t)+r.rows[j]*f+l.rows[j+1]*t:
       r.rows[j+1]*(f+t-1)+r.rows[j]*(1-t)+l.rows[j+1]*(1-f)
    return max(y,h)
  }
  const [left,right,bottom,top]=[-A,A,-extent,extent+D]
  const corners=[toWorld(left,bottom),toWorld(right,bottom),toWorld(left,top),toWorld(right,top)]
  const minX=min(...corners.map(q=>q.x)),maxX=max(...corners.map(q=>q.x))
  const minZ=min(...corners.map(q=>q.z)),maxZ=max(...corners.map(q=>q.z))
  function nearby(a,b,r){return a>minX-r&&b>minZ-r&&a<maxX+r&&b<maxZ+r}
  function reserve(w){
    for(let i=0;i<nx;i++){
      const a=ridges[i],b=ridges[i+1]
      const p=toWorld(a.u,a.v),q=toWorld(b.u,b.v)
      if(max(a.rows[0]-a.base,b.rows[0]-b.base)<.25)continue
      const turn=atan2(q.z-p.z,q.x-p.x)
      const half=hypot(q.x-p.x,q.z-p.z)*.5
      const lip=min(a.rows[0],b.rows[0])
      const o=w.box((p.x+q.x)*.5,(p.z+q.z)*.5,half*2+.042,.047,-turn,
        min(a.base,b.base)-1.23,lip-.109,'shield')
      o.face=key
    }
  }
  return {key,x,z,yaw,A,D,c,s,nx,nz,du,dv,ridges,rock,phase,nearby,read,edge,toU,toV,toWorld,bed,reserve}
}

export function scarps(land){
 const faces=cuts.map(def=>profile(def,land))
 // All cuts are on the northern headlands. The check here matters
 // because plants and shadows sample the island many times per frame.
 function height(x,z){
   let h=land(x,z)
   if(z> -167||z< -622||x> -43||x< -452)return h
   for(const f of faces)if(f.nearby(x,z,0))h=f.read(x,z,h)
   return h
 }
 function near(x,z,r=0){
   if(z> -154||z< -630||x> -42||x< -461)return false
   for(const f of faces)if(f.nearby(x,z,8+r)){
     const u=f.toU(x,z),v=f.toV(x,z)
     if(abs(u)>f.A+r+1.5)continue
     if(v< -13-r||v>f.D+7+r)continue
     const a=f.edge(u)
     if(v>=a.v-6.3-r&&v<=a.v+f.D+r)return true
   }
   return false
 }
 function reserve(solids){for(const f of faces)f.reserve(solids)}
 const bridge=footway(faces)
 return {faces,height,near,reserve,bridge,deck:bridge.deck}
}
