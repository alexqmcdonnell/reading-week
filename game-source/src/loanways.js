// Loan points belong to campus, not to the camera. Fit a step-through
// lengthwise to the verge, avoiding a user's path through every entrance.
// The keys are tied to the survey so they're stable across saves.
import * as T from './vendor/three.module.js'
import {trainer} from './runup.js'
import {races} from './derby.js'
const {abs,max,min,sin,cos,atan2,hypot,ceil,PI}=Math
const dist=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const hash=s=>[...s].reduce((n,c)=>Math.imul(31,n)+c.charCodeAt(0)|0,9713)>>>0
export function shares(w){
 const all=[],origins=[]
 const within=(x,z,r)=>all.some(q=>(x-q.x)**2+(z-q.z)**2<r*r)
 function put(o){all.push(o);return o}
 for(const s of [...w.spots,trainer])if(s.kind==='rack'||s===trainer){
   put({x:s.x,z:s.z,yaw:s.yaw,id:s.id,s,seed:s===trainer?7:s.id==='gardenRack'?1:all.length})
 }
 // Reject steep side slopes or occluded wheels, including trees and
 // flowerbeds. A radius of clear space on both sides for a walker.
 function tryStand(id,x,z,yaw,interval,kind='path',seed=hash(id)%8){
   if(within(x,z,interval)||w.insideDock(x,z)||w.shore(x,z)<3)return
   const y=w.height(x,z),u=sin(yaw),v=-cos(yaw)
   if(y<.21||!w.clear(x,z,.71,y)||w.indoor(x,z))return
   for(const s of [-1,1]){
     const a=x+s*u*.68,b=z+s*v*.68,h=w.height(a,b)
     if(abs(h-y)>.132||!w.clear(a,b,.42,h)||abs(w.height(x+s*v*.64,z-s*u*.64)-y)>.174)return
     if(w.indoor(a,b)||!w.clear(x+s*v*.68,z-s*u*.68,.38,y))return
   }
   const pitch=atan2(w.height(x+u*.55,z+v*.55)-w.height(x-u*.55,z-v*.55),1.1)
   return put({id,x,z,yaw,kind,seed,pitch})
 }
 // Visible spares at every cycling event, including when the first bike
 // has already been parked elsewhere. No on-demand materialisation.
 function club(id,s,gap=2.63){
   let n=0
   origins.push({id,...s})
   for(const along of [-1.58,.52,-2.84,1.64])for(const side of [gap,-gap,gap+1,-gap-1]){
     const {yaw}=s,a=cos(yaw),b=sin(yaw)
     const x=s.x+a*side+b*along,z=s.z+b*side-a*along
     if(tryStand('club-'+id+'-'+n,x,z,yaw,1.43,'event'))n++
     if(n>=2)return
   }
 }
 for(const race of races(w).filter((_,i)=>i%2===0))club(race.station,race.start,3.39)
 const mugs=w.byId.get('mugs')
 if(mugs){
   const [x,z]=w.offset(mugs,-4.45,mugs.d*.5+2.2)
   club('coffee',{x,z,yaw:PI-mugs.rot},2.02)
 }
 const reserve={x:trainer.x-3.4*sin(trainer.yaw),z:trainer.z+3.4*cos(trainer.yaw)}
 tryStand('swoop-spare',reserve.x,reserve.z,trainer.yaw,1.9,'event')
 // Try the front walk of each building before filling sparse portions
 // of the network. Preserve plentiful space beside the threshold.
 for(const path of w.paths)if(path.entry){
   const [[x,z],[x1,z1]]=path.points
   if(within(x,z,15))continue
   const d=max(.001,hypot(x1-x,z1-z)),u=(x1-x)/d,v=(z1-z)/d
   const sign=hash(path.id)%2?1:-1
   scan:for(const q of [4.82,6.12,3.91,7.2,8.73])for(const s of [sign,-sign])for(const back of [.48,1.13]){
     const side=(path.width*.5+back)*s
     const a=x+q*u+v*side,b=z+q*v-u*side
     if(w.path(a,b)<-.51)continue
     if(tryStand('door-'+path.id,a,b,atan2(u,-v),9,'entry'))break scan
   }
 }
 const fill=(tolerance,pass)=>{
   for(const path of w.paths)if(!path.entry){
    let along=0,prev=path.points[0]
    for(let i=1;i<path.points.length;i++){
     const [a,b]=prev,[x,z]=prev=path.points[i]
     const d=hypot(a-x,b-z)
     if(d<.001)continue
     const u=(x-a)/d,v=(z-b)/d,yaw=atan2(u,-v),step=max(1,ceil(d/7))
     for(let k=0;k<step;k++){
       const q=(k+.5)*d/step,sx=a+q*u,sz=b+q*v
       if(within(sx,sz,tolerance))continue
       const id='path-'+path.id+'-'+Math.round(along+q)+'-'+pass
       const s=hash(id)%2?1:-1
       seek:for(const offset of [.61,1.31,-.07])for(const side of [s,-s]){
         const h=side*(path.width*.5+offset),tx=sx+v*h,tz=sz-u*h
         if(w.path(tx,tz)<-.39)continue
         if(tryStand(id,tx,tz,yaw+(s<0?PI:0),tolerance*.66))break seek
       }
     }
     along+=d
    }
   }
 }
 fill(58,1);fill(39,2)
 return {all,origins}
}
// The inverted U and two enamel rings mark a co-op point from either
// side, even if somebody has just taken the bicycle.
export function stands(g,racks){
 const obj=new T.Object3D(),parts=[],v=new T.Vector3(),paint=new T.Color()
 const rail=0x31625f,cream=0xffedd0,brass=0xf3b238
 const add=(x,y,z,a,s,hue)=>parts.push([x,y,z,a,s,hue])
 for(const k of [-1,1]){
   add(.34,.28,k*.355,0,.92,rail)
   add(.34,.618,k*.355,0,.065,cream)
   add(.34,.742,k*.355,0,.039,brass)
   add(.34,.829,k*.30,-k*.7854,.173,rail)
 }
 add(.34,.892,0,PI*.5,.502,rail)
 const count=racks.length*parts.length
 const mesh=new T.InstancedMesh(new T.CylinderGeometry(.028,.028,1,6),new T.MeshStandardMaterial({roughness:.61,metalness:.12}),count)
 mesh.name='Bellwether • Wednesday loan posts'
 mesh.frustumCulled=false
 let x0=1e5,z0=1e5
 const spin=new T.Quaternion(),up=new T.Vector3(0,1,0)
 const tilt=parts.map(q=>new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),q[3]))
 g.scene.add(mesh)
 return function draw(c){
   if(abs(x0-c.x)+abs(z0-c.z)<2.1)return
   x0=c.x;z0=c.z
   let i=0
   for(const {s,home:b} of racks){
     if(!s.kind||s.kind==='rack'||dist(c,s)>55*55)continue
     spin.setFromAxisAngle(up,-s.yaw)
     for(let j=0;j<parts.length;j++){
       const [x,y,z,,size,col]=parts[j]
       obj.position.copy(v.set(x,y,z).applyQuaternion(spin)).add(b)
       obj.quaternion.copy(spin).multiply(tilt[j])
       obj.scale.set(1,size,1);obj.updateMatrix()
       mesh.setMatrixAt(i,obj.matrix)
       mesh.setColorAt(i++,paint.set(col))
     }
   }
   mesh.count=i
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}
