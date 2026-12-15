// A field guide for the underwater camera. Six native species, each
// school made from a single animated batch. The sturgeon has her own
// route; the great drifting shoals use the same spaces as the diver.
import * as T from '../vendor/three.module.js'
import {atlas} from './shoal/taxonomy.js'
import {drawing} from './shoal/paint.js'
import {drifts,distance,clamp} from './shoal/drift.js'
import {pilots} from './shoal/pilot.js'
import {smooth} from '../shore.js'
const {sin,cos,min,max,abs,hypot}=Math
export function shoal(g){
 const root=new T.Group()
 root.name='Schools of Superior'
 g.scene.add(root)
 const c=g.camera,p=g.player,eye=c.position
 const bed=(x,z,y)=>g.deep?.bed?g.deep.bed(x,z,y):g.world.height(x,z)
 const herd=drawing(g,root)
 const current=drifts(g,bed),buoys=pilots(g,bed)
 const visible=[],frustum=new T.Frustum(),matrix=new T.Matrix4()
 const sphere=new T.Sphere(),diver={x:0,y:0,z:0,speed:0}
 const lite=g.quality===0
 const reach=lite?[13.41,16.84,19.7,16.41,22.3,31.24]:[15.14,20.7,21.8,21.1,25.3,34.27]
 let echo=0,dt=.016,nearest=null,near=36
 function submit(t,scale=1){
    const k=atlas[t.kind].k,R=reach[k]
    const d2=(eye.x-t.x)**2+(eye.y-t.y)**2+(eye.z-t.z)**2
    if(d2>R*R)return
    if(d2<100&&scale>.5){
       const d=(diver.x-t.x)**2+(diver.y-t.y)**2+(diver.z-t.z)**2
       if(d<near){near=d;nearest=t}
    }
    sphere.center.set(t.x,t.y,t.z)
    sphere.radius=t.length*.693
    if(!frustum.intersectsSphere(sphere))return
    const d=Math.sqrt(d2)
    let fade=scale*(1.-smooth(R*.736,R,d))
    if(k===5)fade*=smooth(.28,1.33,d)
    if(fade<.026)return
    const ring=g.deep?.sonar
    let lit=0
    if(echo>0&&ring){
       const crest=distance(ring,t)-echo
       lit=1.-smooth(.09,1.47,abs(crest))
       if(crest<.13&&crest>-.92)t.alert=max(t.alert,.216)
    }
    t.light=max(lit,t.light-dt*.63)
    herd.enter(t,fade)
    if(fade>.35)visible.push(t)
 }
 function update(elapsed){
   dt=clamp(elapsed||.016,.0001,.083)
   visible.length=0;nearest=null;near=36
   c.updateMatrixWorld()
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
   diver.x=p.x;diver.y=p.y+1.07;diver.z=p.z;diver.speed=p.speed||0
   echo=g.deep?.echo||0
   const guide=buoys.update(dt,diver,eye,submit)
   current.update(dt,diver,eye,submit,guide)
   herd.apply()
 }
 function blocked(a,b,d){
   // Only sample the two or three plausible subjects. A printed image
   // cannot claim an animal on the other side of a granite outcrop.
   const steps=min(19,Math.ceil(d/.69))
   for(let i=1;i<steps;i++){
     const f=i/steps
     const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,z=a.z+(b.z-a.z)*f
     if(bed(x,z,y)>y-.031||g.deep?.reef?.ceiling?.(x,z,y)<y+.031)return true
   }
   return false
 }
 function photo(view,at=eye){
   if(!view)return null
   let fit=0,selected=null
   for(const t of visible){
     const dx=t.x-at.x,dy=t.y-at.y,dz=t.z-at.z
     const d=hypot(dx,dy,dz)
     if(d<.13||d>t.length*8.24+(t.kind==='shiner'?4.137:6.24))continue
     const dot=(dx*view.x+dy*view.y+dz*view.z)/d
     if(dot<.912)continue
     const span=Math.sqrt(max(0,1.-dot*dot))
     const width=min(.37,.107+.36*t.length/d)
     if(span>width)continue
     const rating=(1.-span/width)+.776*min(.473,t.length/d)+(t.kind==='sturgeon'?.149:0)
     if(rating<=fit||blocked(at,t,d))continue
     fit=rating;selected=t
   }
   if(!selected)return null
   const a=atlas[selected.kind]
   return {id:selected.kind,name:a.name,pts:a.points}
 }
 function bell(){
   buoys.bell()
   current.alert(-238,-6.4,618,15.51)
 }
 return {root,update,bell,photo,visible,guide:buoys,current,get nearest(){return nearest}}
}
