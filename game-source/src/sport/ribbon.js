// A small silk streamer lives in the flight itself. Its centre is the
// exact simulated track. The far end disappears into the fairway before
// the approach, never revealing basket or landing outcomes.
import * as T from '../vendor/three.module.js'
import {clamp,smooth,flightAt} from './flight.js'
const {min,max,hypot,PI,tan}=Math
const cuts=64,lanes=[-1,-.723,-.512,.512,.723,1],n=lanes.length

export function silk(g,parent){
 const mesh=new T.BufferGeometry(),index=[]
 const pts=new T.BufferAttribute(new Float32Array((cuts+1)*n*3),3)
 const tint=new T.BufferAttribute(new Float32Array((cuts+1)*n*4),4)
 mesh.setAttribute('position',pts.setUsage(T.DynamicDrawUsage))
 mesh.setAttribute('color',tint.setUsage(T.DynamicDrawUsage))
 for(let i=0;i<cuts;i++)for(let j=0;j<n-1;j++){
   const a=i*n+j
   index.push(a,a+1,a+n,a+1,a+n,a+n+1)
 }
 mesh.setIndex(index)
 const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true,toneMapped:false})
 mat.forceSinglePass=true
 const strip=new T.Mesh(mesh,mat)
 strip.name='Cider Press • Silk'
 strip.renderOrder=6
 strip.frustumCulled=false
 strip.visible=false
 parent.add(strip)
 const ink=new T.Color(0x162f32),pearl=new T.Color(0xfffada),sun=new T.Color(0xffad14),light=new T.Color()
 const ray=new T.Vector3(),dir=new T.Vector3(),side=new T.Vector3(),across=new T.Vector3()
 function show(s){
   const shot=s.preview,c=g.camera
   const stop=shot.events[0]?.t||shot.end
   const span=min(shot.targetTime,stop)
   const limit=min(s.range*.94,s.distance*.932)
   if(!(span>0&&limit>.17))return
   const scale=tan(c.fov*PI/360)*(c.aspect<1?.0092:.0125)
   const pulse=(g.time*.871)%1
   let q=flightAt(shot,0)
   const x=q.x,z=q.z
   across.set(1,0,0).applyQuaternion(c.quaternion)
   let far=0
   for(let i=0;i<=cuts;i++){
     const u=i/cuts,t=span*u
     const next=flightAt(shot,min(t+span/cuts,shot.end))
     ray.set(q.x-c.position.x,q.y-c.position.y,q.z-c.position.z)
     dir.set(next.x-q.x,next.y-q.y,next.z-q.z)
     side.crossVectors(ray,dir)
     if(side.lengthSq()<1e-9)side.copy(across)
     else side.normalize()
     if(side.dot(across)<0)side.negate()
     across.copy(side)
     const travel=hypot(q.x-x,q.z-z)
     const fade=max(travel/limit,smooth((u-.774)/.226))
     const strength=(1-smooth((Math.sqrt(fade)-.23)/.77))*smooth(travel/.278)
     const bright=smooth(1-Math.abs(fade-pulse)*9.6)
     light.copy(pearl).lerp(sun,bright)
     const width=clamp(ray.length()*scale,.009,.189)*(.61+.39*strength+.24*bright)
     for(let j=0;j<n;j++){
       const a=i*n+j,k=width*lanes[j]
       pts.setXYZ(a,q.x+side.x*k,q.y+side.y*k,q.z+side.z*k)
       const rim=j<2||j>3
       const col=rim?ink:light
       tint.setXYZW(a,col.r,col.g,col.b,strength*(j===0||j===n-1?0:rim?.72:.98))
     }
     far=i
     if(fade>=1)break
     q=next
   }
   mesh.setDrawRange(0,far*(n-1)*6)
   pts.needsUpdate=tint.needsUpdate=true
   strip.visible=true
 }
 return {strip,show}
}
