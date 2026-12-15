// A flexible umbilical from each brass stopcock to the helmet. The bends
// are evaluated on the moving anatomy so even a steep bank keeps its seal.
import * as T from '../vendor/three.module.js'
import {sin,cos,tau,vec} from './sculpt.js'
const rings=24,verts=7
const up=vec(),axis=vec(),horizontal=vec(),vertical=vec()
const C=vec(),D=vec(),A=vec(),B=vec(),P=vec(),V=vec(),q=vec()
export function airline(root,mat){
 const geom=new T.BufferGeometry()
 const n=verts*rings*2
 const pos=new T.BufferAttribute(new Float32Array(n*3),3)
 const norm=new T.BufferAttribute(new Float32Array(n*3),3)
 const colour=new T.BufferAttribute(new Float32Array(n*3),3)
 const bronze=new T.Color(0xc48637),jet=new T.Color(0x15252b),rib=new T.Color(0x313539)
 const index=[],circle=[]
 for(let i=0;i<verts;i++)circle.push([sin(tau*i/verts),cos(tau*i/verts)])
 for(let i=0;i<2;i++)for(let j=0;j<rings;j++){
   const k=i*rings*verts+j*verts
   const shade=j<3||j>rings-4||j===7||j===18?bronze:j%2?jet:rib
   for(let m=0;m<verts;m++){
     const a=k+m,b=k+(m+1)%verts
     colour.setXYZ(a,shade.r,shade.g,shade.b)
     if(j>0)index.push(a-verts,a,b,a-verts,b,b-verts)
   }
 }
 geom.setAttribute('position',pos.setUsage(T.DynamicDrawUsage))
 geom.setAttribute('normal',norm.setUsage(T.DynamicDrawUsage))
 geom.setAttribute('color',colour)
 geom.setIndex(index)
 const line=new T.Mesh(geom,mat)
 line.name='Air line';line.frustumCulled=false
 root.add(line)
 function route(body,head,s,start,t){
   A.set(s*.255,-.008,.052).applyQuaternion(head.quaternion).add(head.position)
   D.set(s*.083,.462,.204).applyQuaternion(body.quaternion).add(body.position)
   B.set(s*.095,-.154,.181).applyQuaternion(head.quaternion).add(A)
   C.set(s*.172,.037+.021*sin(t*2.945+s),.159).applyQuaternion(body.quaternion).add(D)
   for(let j=0;j<rings;j++){
     const u=j/(rings-1),v=1-u
     P.copy(A).multiplyScalar(v*v*v).addScaledVector(B,3*u*v*v)
       .addScaledVector(C,3*u*u*v).addScaledVector(D,u*u*u)
     axis.copy(A).multiplyScalar(-v*v).addScaledVector(B,v*v-2*u*v)
       .addScaledVector(C,2*u*v-u*u).addScaledVector(D,u*u).normalize()
     if(!j){
       up.set(1,0,0).applyQuaternion(head.quaternion)
       vertical.crossVectors(axis,up).normalize()
     }
     horizontal.crossVectors(vertical,axis).normalize()
     vertical.crossVectors(axis,horizontal).normalize()
     const r=j<3||j>rings-4?.019:j%2?.0126:.0146
     for(let m=0;m<verts;m++){
       const i=start+j*verts+m
       V.copy(horizontal).multiplyScalar(circle[m][0]).addScaledVector(vertical,circle[m][1])
       q.copy(P).addScaledVector(V,r)
       norm.setXYZ(i,V.x,V.y,V.z)
       pos.setXYZ(i,q.x,q.y,q.z)
     }
   }
 }
 function update(body,head,t,active){
   line.visible=active
   if(!active)return
   route(body,head,-1,0,t)
   route(body,head,1,rings*verts,t)
   pos.needsUpdate=norm.needsUpdate=true
 }
 function dispose(){line.removeFromParent();geom.dispose()}
 return {line,update,dispose}
}
