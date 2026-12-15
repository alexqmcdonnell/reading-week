import * as T from '../vendor/three.module.js'
import {PI,TAU,sin,cos,abs,max,min,clamp,distance,rng,colours as C} from './kit.js'

// A seal on a piling, a paddle stroke and a herring all displace the
// surface differently. Keep all the moving whitewater in two draws.
export function surface(g){
 const rand=rng('COLD WATER')
 const slots=88,parts=128,pieces=28
 const waves=Array.from({length:slots},()=>({t:0,max:0}))
 const drops=Array.from({length:parts},()=>({t:0,max:0}))
 const tracks=new Map()
 const pos=new Float32Array(slots*pieces*12),index=[]
 const colour=new Float32Array(slots*pieces*16)
 const geometry=new T.BufferGeometry()
 const P=new T.BufferAttribute(pos,3),K=new T.BufferAttribute(colour,4)
 P.setUsage(T.DynamicDrawUsage);K.setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',P);geometry.setAttribute('color',K)
 for(let i=0;i<slots*pieces;i++){
   const n=i*4;index.push(n,n+1,n+3,n+3,n+1,n+2)
 }
 geometry.setIndex(index)
 const foam=new T.Mesh(geometry,new T.MeshBasicMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true}))
 foam.material.forceSinglePass=true
 foam.name='Paddle eddies'
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1),
   new T.MeshLambertMaterial({color:C.foam,emissive:0x163d41}),parts)
 spray.name='Lake spray'
 const tmp=new T.Object3D()
 for(const mesh of [foam,spray]){mesh.visible=false;mesh.frustumCulled=false;g.scene.add(mesh)}
 let head=0,mist=0,step=0
 function ring(x,z,r=.72,start=0,span=TAU,alpha=.61,life=1.23,thickness=.064){
   if(distance(g.camera.position,{x,z})>135)return
   const w=waves[head++%slots]
   Object.assign(w,{x,z,start,span,r,alpha,t:0,max:life,seed:rand()*TAU,thickness})
 }
 function pop(x,z,k=1,bow=null){
   if(distance(g.camera.position,{x,z})>103)return
   if(bow==null){
     ring(x,z,.53+.81*k,0,TAU,.73,1.09)
     ring(x,z,.24+.39*k,0,TAU,.49,1.27)
   }else{
     // The hull carries the other half of the ripple away. A brief
     // asymmetric crest is all that remains behind a fast moving bow.
     ring(x,z,.59+.91*k,bow-1.04,2.08,.71,.643,.072)
   }
   for(let i=0;i<6+12*k;i++){
     const d=drops[mist++%parts],a=rand()*TAU,r=k*(.63+rand()*1.35),velocity=1+k*rand()*3.6
     Object.assign(d,{x,z,t:0,max:velocity*.203,dx:sin(a)*r,dz:cos(a)*r,k,v:velocity})
   }
 }
 // Sampling actual travel rather than painting two lines behind a boat
 // leaves the wake behind when a paddler turns, slows or reverses.
 function wash(ship,beam,stern,fade=2.35,weight=.63){
   const t=g.time
   if(distance(g.camera.position,ship)>316||ship.speed<.48)return
   let track=tracks.get(ship)
   if(!track){track={samples:[],next:0};tracks.set(ship,track)}
   if(track.next>t)return
   const d=track.samples,old=d.at(-1)
   const small=beam<.3
   const c=cos(ship.yaw),s=sin(ship.yaw)
   const x=ship.x-stern*s,z=ship.z+stern*c
   if(old){
     const dx=x-old.x,dz=z-old.z
     if(dx*dx+dz*dz>16||t-old.t>.51)d.length=0
     else if(dx*dx+dz*dz<(small?.0013:.023))return
   }
   track.next=t+(small?max(.025,min(.063,.062/ship.speed)):max(.108,min(.227,.636/ship.speed)))
   d.push({x,z,c,s,t,beam,fade,weight:weight*clamp(ship.speed/2.26,.24,1)})
 }
 function update(dt){
   const p=g.player
   if(p.mode==='swim'&&p.speed>.45){
     if(step<0){
       const s=Math.sign(sin(p.stride))||1
       ring(p.x+.37*s*cos(p.yaw),p.z+.37*s*sin(p.yaw),.59+p.speed*.043,-p.yaw-.8,1.6,.69,.84)
       step=.286
     }
     step-=dt
   }
   let i=0,j=0
   for(const w of waves){
     if(w.t>=w.max)continue
     w.t+=dt
     const t=min(1,w.t/w.max),r=w.r*(.16+.84*(1-(1-t)**2)),h=.014+.005*sin(w.seed)
     const th=w.thickness*(.5+t)*(.6+min(1,w.r)*.4)
     const alpha=w.alpha*(1-t)**1.3
     const count=max(5,Math.floor(pieces*abs(w.span)/TAU))
     const wave=s=>r*(1+.058*sin(s*6+w.seed)+.092*sin(4*s-w.seed))
     for(let k=0;k<count;k++){
       const a=w.start+w.span*k/count,b=w.start+w.span*(k+.986)/count
       const x=sin(a),z=cos(a),X=sin(b),Z=cos(b),ri=wave(a),rj=wave(b)
       const w0=.69+.286*sin(k*2.91+w.seed)
       pos[i++]=w.x+x*ri;pos[i++]=h;pos[i++]=w.z+z*ri
       pos[i++]=w.x+X*rj;pos[i++]=h;pos[i++]=w.z+Z*rj
       pos[i++]=w.x+X*(rj+w0*th);pos[i++]=h;pos[i++]=w.z+Z*(rj+w0*th)
       pos[i++]=w.x+x*(ri+w0*th);pos[i++]=h;pos[i++]=w.z+z*(ri+w0*th)
       for(let n=0;n<4;n++){
         colour[j++]=.72;colour[j++]=.94;colour[j++]=1;colour[j++]=alpha*w0*(n<2?.32:1)
       }
     }
   }
   for(const [id,track] of tracks){
     const samples=track.samples,t=g.time
     while(samples.length&&t-samples[0].t>samples[0].fade)samples.shift()
     if(!samples.length){tracks.delete(id);continue}
     if(samples.length<2)continue
     for(const side of [-1,1]){
       let x,z,X,Z,a
       for(let k=0;k<samples.length;k++){
         const pt=samples[k],age=clamp((t-pt.t)/pt.fade)
         const small=pt.beam<.3
         // Keep a swimmer's bow wave close, narrow and tapered. A large
         // vessel displaces a much broader fan of water.
         const swell=small?pt.beam*2.12:1.189+.371*pt.beam
         const ripple=sin(21.36*pt.t)
         const r=side*(pt.beam+age*swell+(small?.008*ripple:0))
         const w=side*(small?.023:.061+.106*pt.beam)*(.56+.81*age+.21*ripple)
         const u=pt.x+r*pt.c,v=pt.z+r*pt.s
         const U=u+w*pt.c,W=v+w*pt.s
         const alpha=pt.weight*(1-age)*(1-age)
         if(k>0&&i+12<=pos.length){
           pos[i++]=x;pos[i++]=.031;pos[i++]=z
           pos[i++]=u;pos[i++]=.031;pos[i++]=v
           pos[i++]=U;pos[i++]=.031;pos[i++]=W
           pos[i++]=X;pos[i++]=.031;pos[i++]=Z
           for(let n=0;n<4;n++){
             colour[j++]=.75;colour[j++]=.97;colour[j++]=1
             colour[j++]=(n===0||n===3?a:alpha)*(n<2?.45:1)
           }
         }
         x=u;z=v;X=U;Z=W;a=alpha
       }
     }
   }
   const light=.31+.69*clamp(g.light??1)
   foam.material.color.setScalar(light)
   foam.visible=i>0
   if(i){
     geometry.setDrawRange(0,i/2)
     P.clearUpdateRanges();K.clearUpdateRanges();P.addUpdateRange(0,i);K.addUpdateRange(0,j)
     P.needsUpdate=K.needsUpdate=true
   }
   spray.count=0
   for(const d of drops){
     if(d.t>=d.max)continue
     const t=d.t+=dt,h=t*(d.v-4.905*t)
     if(h<=0)continue
     const r=(.014+d.k*.026)*(1-.73*t/d.max)
     tmp.position.set(d.x+d.dx*t,h,d.z+d.dz*t)
     tmp.scale.set(r,r*1.716,r)
     tmp.rotation.set(.33*cos(d.v+t),0,.45*sin(d.v+t))
     tmp.updateMatrix();spray.setMatrixAt(spray.count++,tmp.matrix)
   }
   spray.visible=spray.count>0
   if(spray.visible)spray.instanceMatrix.needsUpdate=true
 }
 return {ring,pop,wash,update}
}
