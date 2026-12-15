import * as T from '../vendor/three.module.js'
import {C,group,vec,signs,sin,cos,PI,tau,smooth,clamp,rng} from './paint.js'
import {drawing} from './coda.js'
import {peels} from './peel.js'

// One reusable page for the two party streamers, handbell notes and
// folded foil confetti. Thousands of flights use the original geometry.
function page(root){
 const geo=new T.BufferGeometry()
 const position=new T.BufferAttribute(new Float32Array(1536*3),3).setUsage(T.DynamicDrawUsage)
 const colour=new T.BufferAttribute(new Float32Array(1536*4),4).setUsage(T.DynamicDrawUsage)
 const indices=[]
 for(let i=0;i<1536;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3)
 geo.setAttribute('position',position)
 geo.setAttribute('color',colour)
 geo.setIndex(indices)
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,fog:false,depthWrite:false})
 const mesh=new T.Mesh(geo,material)
 mesh.name='Sewn on with orange thread'
 root.add(mesh)
 mesh.frustumCulled=false
 let n=0
 const palette=new Map(Object.values(C).map(hex=>[hex,new T.Color(hex)]))
 function dot(x,y,z,c,alpha){
   const paint=palette.get(c)
   position.setXYZ(n,x,y,z)
   colour.setXYZW(n++,paint.r,paint.g,paint.b,alpha)
 }
 function edge(pt,w,c,a){
   dot(pt.x-w,pt.y,pt.z,c,a)
   dot(pt.x+w,pt.y,pt.z,c,a)
 }
 function flash(x,y,z,k,c,a,u=1){
   dot(x-k,y,z,c,a)
   dot(x,y+k*u,z,c,a)
   dot(x+k,y,z,c,a)
   dot(x,y-k*u,z,c,a)
 }
 function finish(){
   mesh.visible=n>0
   geo.setDrawRange(0,n*1.5)
   position.needsUpdate=colour.needsUpdate=true
   n=0
 }
 return {dot,edge,flash,finish,mesh}
}
const seq=[C.ice,C.cream,C.foil,C.wax,C.lemon,C.foil,C.orange,C.cream]
export function wake(g){
 const root=group('Breaking for lunch',g.scene)
 const kites=peels(root)
 const coda=drawing(g,root,page)
 const ribbon=page(root)
 const {dot,flash}=ribbon
 const left=vec(),right=vec()
 function tail(q,side,t){
   const power=clamp(q.thrust+.318*q.colour)
   const b=q.bank*.448
   const w=1.451*cos(b)-.848*sin(b)*side
   const x=side*(.967+w)
   const y=-.216+.848*cos(b)+1.451*sin(b)*side
   left.set(x,y,.86)
   const air=1.31+power*2.361
   const n=18
   for(let i=1;i<=n;i++){
     const u=i/n
     const wave=.196*u*sin(u*5.366-t*8.312)
     right.set(x+(side*.102+q.bank*1.551)*u*u+wave,y-u*(.12+sin(u*11.41-t*14.251+side)*.181),.86+air*u)
     const dyed=[C.orange,C.cream,C.gold,C.cream][Math.floor(i/4)%4]
     const width=.094-.036*u
     const alpha=power*(1-u*u)
     dot(left.x-width,left.y,left.z,dyed,alpha)
     dot(left.x+width,left.y,left.z,dyed,alpha)
     dot(right.x+width,right.y,right.z,dyed,alpha)
     dot(right.x-width,right.y,right.z,dyed,alpha)
     left.copy(right)
   }
 }
 const rand=rng('twist ties')
 const bits=Array.from({length:59},(_,i)=>({
   angle:tau*rand(),size:.053+.112*rand(),f:rand(),r:rand(),c:seq[i%seq.length]
 }))
 function sparks(q,t){
   for(const side of signs){
     const x=side*.71
     const power=clamp(q.thrust*.896+.52*q.colour)
     const span=.132*(1+power*.33)
     for(let j=0;j<8;j++){
       const a=j*.7854-6.73*t
       const b=a+1.579
       const dx=.344*cos(a),dy=.344*sin(a)
       const ex=.344*cos(b),ey=.344*sin(b)
       const z=1.673+power*(1.07+.146*sin(6.533*t))
       dot(x+dx,.014+dy,1.583,C.gold,.72*power)
       dot(x+ex,.014+ey,1.583,C.gold,.72*power)
       dot(x+ex*span,.014+ey*span,z,C.wax,0)
       dot(x+dx*span,.014+dy*span,z,C.wax,0)
     }
     for(let i=0;i<19;i++){
       const b=bits[i+(side<0?19:0)]
       const u=(t*(1.43+b.f*.88)+b.r)%1
       const r=(.28+.33*u*u)*b.r
       const a=b.angle+side*u*.72
       const k=sin(PI*u)*power
       const z=1.616+u*3.36*power
       flash(x+r*cos(a),r*sin(a)+.014,z,b.size*.6*k,i%4?C.gold:C.cream,k,.592+2.159*b.f)
     }
   }
 }
 function music(s,t){
   if(!s||s.bell<=0)return
   const u=clamp(1-s.bell/.95),k=smooth(1,.34,u)
   const n=52
   for(let j=0;j<n;j++){
     const a=tau*(j/n+.093*u)
     const b=a+.76*tau/n
     const col=j%2===0?C.cream:C.wax
     const r=.63+8.68*u
     const h=.099*(1+.72*sin(a*3))
     const z=1.734-u*14.28
     dot((r-h)*sin(a),(r-h)*cos(a),z,col,k)
     dot((r+h)*sin(a),(r+h)*cos(a),z,col,k)
     dot((r+h)*sin(b),(r+h)*cos(b),z,col,k)
     dot((r-h)*sin(b),(r-h)*cos(b),z,col,k)
     if(j%4===0)flash(r*sin(a),r*cos(a),z,.224,C.white,k,1.68)
   }
 }
 function crumbs(q){
   if(!(q.colour>0))return
   const u=1-q.colour
   for(const b of bits){
     const r=u*(6+b.r*11.21)
     const a=b.angle+.413*u
     flash(sin(a)*r,cos(a)*r+.138,r*.28-2,b.size*(1+u*2.08),b.c,smooth(1,.344,u),.262+b.f*1.16)
   }
 }
 function show(f,q,frame,near=true){
   const s=f.state,t=g.time
   root.visible=true
   kites.show(f,q,frame)
   coda.show(f.returning?null:s,q)
   ribbon.mesh.visible=near&&q.thrust>.021
   if(!ribbon.mesh.visible)return
   ribbon.mesh.position.set(q.x,q.y,q.z)
   ribbon.mesh.rotation.copy(frame)
   tail(q,-1,t)
   tail(q,1,t)
   sparks(q,t)
   music(s,t)
   crumbs(q)
   ribbon.finish()
 }
 return {root,show}
}
