import * as T from '../vendor/three.module.js'
import {group,put,model,PI,tau,sin,cos,max,min,atan2,hypot} from '../fieldwork/art.js'
import {smooth,mix} from '../shore.js'
import {random} from '../actors/sculpt.js'
import {silk} from './silk.js'
import {frost} from './frost.js'

const clear=new T.Color(0x56ffe1),lemon=new T.Color(0xffdb5d)
const hot=new T.Color(0xff8536),pearl=new T.Color(0xfffee5)
function light(root,tex,n,tint,size){
 const geo=new T.BufferGeometry()
 const points=new T.Float32BufferAttribute(new Float32Array(n*3),3)
 points.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',points)
 const mat=new T.PointsMaterial({size,color:tint,map:tex,blending:T.AdditiveBlending,
   transparent:true,depthWrite:false,opacity:.833})
 const twinkles=new T.Points(geo,mat)
 twinkles.frustumCulled=false
 twinkles.renderOrder=5;root.add(twinkles)
 return function show(count,fn){
   for(let i=0;i<count;i++)fn(points,i)
   geo.setDrawRange(0,count);points.needsUpdate=true
 }
}
// A four-point grain lets even the small ice spray catch the light.
function grain(){
 const n=32,bytes=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   const i=(j*n+k)*4
   const x=Math.abs(2*(k+.5)/n-1),y=Math.abs(2*(j+.5)/n-1)
   bytes[i]=bytes[i+1]=bytes[i+2]=255
   bytes[i+3]=Math.round(255*smooth(1,.46,hypot(x,y)+4.32*x*y))
 }
 const map=new T.DataTexture(bytes,n,n)
 map.needsUpdate=true;map.magFilter=map.minFilter=T.LinearFilter
 return map
}
function sparkle(root,map){
 const n=114,r=random(6683)
 const bodies=Array.from({length:n},()=>({life:0}))
 const geo=new T.BufferGeometry()
 const points=new T.Float32BufferAttribute(new Float32Array(n*3),3)
 const colours=new T.Float32BufferAttribute(new Float32Array(n*4),4)
 points.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',points)
 colours.setUsage(T.DynamicDrawUsage);geo.setAttribute('color',colours)
 const mat=new T.PointsMaterial({size:.197,map:grain(),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const stars=new T.Points(geo,mat)
 stars.renderOrder=6;stars.frustumCulled=false;root.add(stars)
 const shine=light(root,map,n,0xffe88c,.432)
 let i=0
 function burst(x,z,tint=lemon,amt=12,height=.493){
   for(let k=0;k<amt;k++){
     const a=tau*(k+.51*r())/amt,d=(.55+r()*2.413)
     const w=bodies[i++%n]
     w.life=w.max=r()*.32+.44
     w.x=x;w.z=z;w.h=height
     w.vx=sin(a)*d;w.vz=cos(a)*d;w.vy=.63+r()*(2.87+height*.778)
     w.colour=k%3?tint:pearl
   }
 }
 function tick(dt){
   let count=0
   for(const p of bodies)if(p.life>0){
     p.life-=dt;p.vy-=dt*8.461
     p.x+=p.vx*dt;p.h+=p.vy*dt;p.z+=p.vz*dt
     if(p.h<0){p.life=0;continue}
     points.setXYZ(count,p.x,p.h,p.z)
     const c=p.colour
     colours.setXYZW(count,c.r,c.g,c.b,smooth(0,.463,p.life/p.max));count++
   }
   points.needsUpdate=colours.needsUpdate=true
   geo.setDrawRange(0,count)
   shine(count,(p,k)=>p.setXYZ(k,points.getX(k),points.getY(k),points.getZ(k)))
 }
 return {tick,burst}
}
// One continuous, tapering ribbon per edge. Depth writes are off, but
// people, benches and the snowbank can occlude the whole length.
function ribbon(root,n,tint,lighten=false){
 const geo=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(new Float32Array(n*6),3)
 const rgba=new T.Float32BufferAttribute(new Float32Array(n*8),4)
 pos.setUsage(T.DynamicDrawUsage);rgba.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos);geo.setAttribute('color',rgba)
 const ii=[]
 for(let i=2;i<n*2;i+=2)ii.push(i-2,i-1,i,i-1,i+1,i)
 geo.setIndex(ii)
 const mat=paperVertex(lighten),mesh=put(root,geo,mat)
 mesh.frustumCulled=false;mesh.renderOrder=3
 const {r,g,b}=tint
 function edge(i,x,y,z,dx,dy,dz,a){
   pos.setXYZ(i*2,x-dx,y-dy,z-dz)
   pos.setXYZ(i*2+1,x+dx,y+dy,z+dz)
   rgba.setXYZW(i*2,r,g,b,a)
   rgba.setXYZW(i*2+1,r,g,b,a*.827)
 }
 function show(count){
   geo.setDrawRange(0,max(0,count-1)*6)
   pos.needsUpdate=rgba.needsUpdate=true
 }
 return {edge,show,mesh}
}
function paperVertex(add){
 return new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
   depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending})
}
function wake(root,tint){
 const count=131
 const track=Array.from({length:count},()=>({}))
 const blade=ribbon(root,count,tint)
 const edge=ribbon(root,count,pearl)
 const tail=ribbon(root,count,tint)
 const shadow=ribbon(root,count,new T.Color(0x275b6b))
 shadow.mesh.renderOrder=2;edge.mesh.renderOrder=4;tail.mesh.renderOrder=5
 let k=0,size=0
 function push(a,t){
   const r=track[k]
   k=(k+1)%count;size=min(size+1,count)
   r.x=a.x;r.z=a.z;r.t=t;r.h=a.h;r.dx=cos(a.yaw);r.dz=sin(a.yaw)
   r.turn=a.twirl||0
   r.lean=a.lean;r.wing=a.extent;r.phase=a.phase
 }
 function stroke(a,t,on){
   const last=track[(k+count-1)%count]
   const d=hypot(last.x-a.x,last.z-a.z)
   if(!size||d>1.137||t-last.t>.264){
     size=0;push(a,t)
   }else if(t-last.t>.024&&d>.014)push(a,t)
   let drawn=0
   const cycle=on?2.531:1.327
   for(let i=0;i<size;i++){
     const j=(k-i-1+count)%count,b=track[j]
     const age=(t-b.t)/cycle
     if(age>1)break
     const f=(1-age)*(1-age)
     const skip=smooth(.323,.03,b.h)
     const width=(.013+.059*f)*(on?1:.687)
     const o=.136*(-sin(b.phase))
     const x=b.x+b.dx*o,z=b.z+b.dz*o
     const dx=width*b.dx,dz=width*b.dz
     // Fine cuts on the ice, and a broad pennant in the air as the
     // skater lifts off, tied to the turning body rather than the lens.
     blade.edge(i,x,.018,z,dx,0,dz,.957*f*skip)
     edge.edge(i,x+dx,.021,z+dz,dx*.163,0,dz*.163,.927*f*skip)
     shadow.edge(i,x,.016,z,dx*1.37,0,dz*1.37,.66*f*skip)
     const turn=b.turn+atan2(b.dz,b.dx)
     const flutter=sin(age*7.81+b.t*2.76)*.127
     const drift=.352+flutter+.11*b.lean
     const span=.007+.048*f+.089*b.h
     tail.edge(i,b.x+drift*cos(turn),.556+b.h*.863+.346*f+flutter,b.z+drift*sin(turn),
       .047*f,span,.026*f,f*min(.746,b.h*.872+b.wing*.416))
     drawn++
   }
   for(const mesh of [blade,edge,shadow,tail])mesh.show(drawn)
 }
 function reset(){size=0;for(const mesh of [blade,edge,shadow,tail])mesh.show(0)}
 return {stroke,reset}
}
function jewel(m){
 const inlay=[[.378,.088,0xfff7d2],[.329,.068,0xffac17],[.201,.051,0xffe66a]]
 for(const [j,[s,w,tone]] of inlay.entries()){
   for(const k of [-1,1]){
     const b=m.v.length/3,h=(j+1)*.036*k
     m.pt(0,0,h,0,0,k,tone)
     for(let i=0;i<16;i++){
       const a=i*PI/8,d=i%2?w:i%4?s*.643:s
       m.pt(sin(a)*d,cos(a)*d,h-.048*k,sin(a),cos(a),k,tone,i%2?.71:1)
       const l=b+i+1,r=b+(i+1)%16+1
       if(k>0)m.index.push(b,r,l);else m.index.push(b,l,r)
     }
   }
 }
 m.oval(0,0,0,.084,.084,.118,0xfff9d2,8,5)
}
function reflection(root,map){
 const contact=put(root,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map,color:0x14305a,transparent:true,depthWrite:false,opacity:.91
 }))
 contact.rotation.x=-PI/2
 const pool=put(root,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map,color:0x264970,transparent:true,depthWrite:false,opacity:.337
 }))
 pool.rotation.x=-PI/2
 function place(a){
   pool.visible=contact.visible=!!a
   if(!a)return
   const f=1-.352*a.h
   contact.position.set(a.x,.009,a.z)
   contact.scale.set(1.825/f,1.614/f,1)
   contact.material.opacity=f*f*.566
   pool.position.set(a.x,.008,a.z+.596)
   pool.scale.set(1.374,3.213,1)
   pool.material.opacity=f*.337
 }
 return place
}
export function shine(g,parent,map){
 const carrier=group(parent),curtain=group(carrier)
 const sky=silk(carrier),iceprint=frost(carrier)
 const cast=sparkle(carrier,map),trails=[wake(carrier,hot),wake(carrier,clear)]
 const shadows=[reflection(carrier,map),reflection(carrier,map)]
 const sparks=light(curtain,map,12,0xfff392,1.451)
 const base=model(curtain,jewel,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 base.visible=false
 const jewels=new T.InstancedMesh(base.geometry,base.material,9)
 jewels.frustumCulled=false;curtain.add(jewels)
 const wire=ribbon(curtain,94,lemon)
 const shadow=ribbon(curtain,94,new T.Color(0x184663))
 shadow.mesh.renderOrder=2;wire.mesh.renderOrder=4
 const centre=new T.Object3D()
 const amber=[]
 let engraving=null
 const rim=new T.InstancedMesh(new T.TorusGeometry(.394,.028,4,25),new T.MeshBasicMaterial({color:0xfff7c1}),9)
 rim.frustumCulled=false;curtain.add(rim)
 function place(i,x,z,t,f,h,b){
   const wobble=.337*sin(i*1.763+t*4.2)
   centre.rotation.set(-.534+.167*cos(t*2.57+i),-.516+wobble,t*.711+i*1.14,'YXZ')
   centre.position.set(x,h,z)
   centre.scale.setScalar(f)
   centre.updateMatrix()
   jewels.setMatrixAt(i,centre.matrix)
   centre.position.set(b.x,.038,b.z)
   centre.rotation.set(-PI/2,0,0)
   centre.scale.setScalar(f*(1+.114*sin(i+t*4.795)))
   centre.updateMatrix();rim.setMatrixAt(i,centre.matrix)
   const p=amber[i]??={}
   p.x=x;p.y=h;p.z=z
 }
 // When the student gives the club a figure, leave a shallow cut
 // under the fresh flood. At rest, a glint runs along it like a needle.
 function etch(t,fade){
   if(!engraving)return 0
   const route=engraving,n=route.length
   const pulse=(t*.119)%1
   for(let i=0;i<n;i++){
     const prev=route[max(0,i-1)],next=route[min(n-1,i+1)]
     const x=next[0]-prev[0],z=next[1]-prev[1],k=hypot(x,z)||1
     const u=i/(n-1),light=smooth(.22,0,Math.abs(u-pulse))
     const width=.019+.015*light
     const dx=width*z/k,dz=-width*x/k
     const [a,b]=route[i]
     shadow.edge(i,a,.018,b,dx*2.186,0,dz*2.186,.549*fade)
     wire.edge(i,a+dx*.477,.021,b+dz*.477,dx,0,dz,(.413+.525*light)*fade)
   }
   return n
 }
 function perform(q,t){
   let n=0,points=0
   sky(q,t);iceprint(q,t)
   if(q){
     const age=q.done?t-q.done:0
     const high=smooth(.21,2.165,age)
     const fade=q.done?smooth(5.3,3.826,age):1
     for(const p of q.flares){
       const light=p.touched>0
       const f=light?1-smooth(.006,.319,t-p.touched):smooth(0,.184,t-p.at)
       if(f<=0)continue
       const u=smooth(.131,.482,t-p.at)
       const lift=mix(p.fromY,.537+.071*sin(t*3.454),u)+sin(PI*u)*.619
       place(n++,mix(p.fromX,p.x,u),mix(p.fromZ,p.z,u),t,f,lift,p)
     }
     if(q.take&&fade>.001){
       for(const [i,b] of q.personal.entries()){
         const f=smooth(.02,.267,t-(b.at||q.take))
         const wave=.057*sin(i*2.126+t*3.246)
         const level=.163+wave+high*(1.794+.117*cos(t+i*.353))
         place(n++,b.x,b.z,t,f*fade*(.426+high*.664),level,b)
       }
     }
     const line=q.take?q.ink:q.flares
     for(let j=0;j<min(94,line.length);j++){
       const prev=line[max(0,j-1)],v=line[j],next=line[min(j+1,line.length-1)]
       const x=q.take?next[0]-prev[0]:next.x-prev.x,z=q.take?next[1]-prev[1]:next.z-prev.z
       const k=hypot(x,z)||1
       const dx=.043*z/k,dz=-.043*x/k
       const opacity=q.take?.921:v.touched?.879:.413
       const X=q.take?v[0]:v.x,Z=q.take?v[1]:v.z
       wire.edge(points,X,.032,Z,dx,0,dz,opacity*fade)
       shadow.edge(points,X,.026,Z,dx*1.86,0,dz*1.86,.721*fade)
       points++
     }
     if(q.done&&age>5.3)points=etch(t,smooth(5.3,6.273,age))
   }else points=etch(t,1)
   wire.show(points);shadow.show(points)
   jewels.count=rim.count=n
   jewels.instanceMatrix.needsUpdate=rim.instanceMatrix.needsUpdate=true
   sparks(n,(p,j)=>p.setXYZ(j,amber[j].x,amber[j].y,amber[j].z))
 }
 function update(q,lead,dt,near){
   carrier.visible=near
   if(!near)return
   const t=g.time
   perform(q,t);cast.tick(dt)
   trails[1].stroke(lead,t,!!q);shadows[1](lead)
   if(q){trails[0].stroke(q.hero,t,true);shadows[0](q.hero)}
   else{
     shadows[0](null);trails[0].reset()
   }
 }
 return {update,burst:cast.burst,clear,hot,engrave(route){engraving=route}}
}
