import * as T from '../vendor/three.module.js'
import {TAU,PI,sin,cos,abs,max,min,hypot,clamp,mix,smooth,pattern} from './plot.js'
import {canvas} from '../fieldwork/art.js'
import {butterfly} from './silk.js'
import {model} from './cradle.js'

const V=()=>new T.Vector3()
function strip(parent,n,colour,accent,steps){
 const geo=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(new Float32Array(n*6),3)
 const idx=[],rgb=[],tint=new T.Color()
 for(let i=0;i<n;i++){
    tint.set(i%steps===1?0xffd478:i%steps===2?accent:colour)
    for(let j=0;j<2;j++)rgb.push(tint.r,tint.g,tint.b)
    if(i){
       const k=i*2
       idx.push(k-2,k-1,k,k,k-1,k+1)
    }
 }
 geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false
 parent.add(mesh)
 return pos
}
// The bridle goes to the hand at one end and through the real eyespot
// at the other. A slack line bows under its own weight when the flyer rests.
function rigging(parent,pale){
 const n=21
 const cloth=strip(parent,n,0xffedd0,pale?0xa1e1ee:0xff7840,7)
 const axis=V(),cross=V()
 const geo=new T.BufferGeometry()
 const marks=new T.Float32BufferAttribute(new Float32Array(54),3)
 geo.setAttribute('position',marks.setUsage(T.DynamicDrawUsage))
 const bows=new T.Mesh(geo,new T.MeshBasicMaterial({color:pale?0xf2e098:0xff5727,side:T.DoubleSide}))
 bows.frustumCulled=false;parent.add(bows)
 // Tiny bells tied into the bows chime when the line takes the strain.
 const caster=model(parent,'Reel bell',m=>{
    m.section(0,-.084,0,0xb9621b,[[-.056,.048],[-.049,.063],[-.034,.061],[-.013,.048],[.028,.039],[.051,.019],[.059,0]],7)
    m.section(0,-.084,0,0xffd665,[[-.047,.064],[-.03,.062],[-.008,.051],[.022,.043],[.047,.032],[.053,.01]],8)
    m.oval(0,-.142,0,.022,.027,.022,0x7b2f0e,6)
    m.rod([0,-.046,0],[0,0,0],.007,0x514520,5)
 })
 const bells=[caster,caster.clone(),caster.clone()]
 parent.add(bells[1],bells[2])
 return (o,k,t,eye,pull,won)=>{
    axis.subVectors(k,o)
    cross.subVectors(eye,o).cross(axis).normalize()
    const d=axis.length(),weight=min(.92,.059*d)*(1.143-.983*pull)
    const width=clamp(eye.distanceTo(o)*.0027,.012,.035)
    let count=0
    for(let i=0;i<3;i++)bells[i].visible=i<won
    for(let i=0;i<n;i++){
       const u=i/(n-1)
       const sag=u*(1-u)*4*weight
       const drift=.239*sag*sin(t*4.31-u*5.55)
       const x=o.x+axis.x*u+cross.x*drift
       const y=o.y+axis.y*u-sag
       const z=o.z+axis.z*u+cross.z*drift
       const r=width*(1-.36*u)
       cloth.setXYZ(i*2,x-cross.x*r,y-cross.y*r,z-cross.z*r)
       cloth.setXYZ(i*2+1,x+cross.x*r,y+cross.y*r,z+cross.z*r)
       if(i%5===0&&i>0&&i<20&&won>=i/5){
          const bell=bells[i/5-1]
          bell.position.set(x,y,z)
          bell.rotation.set(.331*sin(4.783*t-i),0,.411*sin(7.111*t+i))
          for(let j=-1;j<=1;j+=2){
             const span=.19*j
             const a=span*cos(t*5-3*u),f=span*.496*sin(t*6-2*u)
             const u0=x+cross.x*span-f*cross.z
             const v0=y+cross.y*span+a*.51
             const w0=z+cross.z*span+f*cross.x
             marks.setXYZ(count++,x,y,z)
             marks.setXYZ(count++,u0,v0-.069,w0)
             marks.setXYZ(count++,u0,v0+.069,w0)
          }
       }
    }
    bows.visible=count>0
    geo.setDrawRange(0,count)
    cloth.needsUpdate=marks.needsUpdate=true
 }
}
// Two lengths of old rowing silk travel independently. The cloth
// narrows, twists and trails as more line pays out in the breeze.
function pennons(parent,pale){
 const n=24
 const strips=[strip(parent,n,pale?0x126a80:0xf54a12,0xffe3a9,8),strip(parent,n,pale?0x62c4b2:0xed8c18,0x631c1e,7)]
 return (t,pull,turn,height)=>{
   const length=min(3.101,1.151+.716*pull+height*.215)
   for(let j=0;j<2;j++){
     const s=j===0?-1:1
     const ribbon=strips[j]
     for(let i=0;i<n;i++){
       const a=i/(n-1)
       const wave=t*6.114-7.236*a+j
       const angle=t*3.078-6.139*a-j*.71
       const dx=s*(.363+(.19+.31*pull)*a)
       const x=dx+.286*a*sin(wave)+.17*sin(.9*wave)*a+turn*a*a*.23
       const y=max(.07-height,-.438-length*a*(.81-.357*pull)+.086*a*cos(wave-.16))
       const z=.021-.051*dx*dx+a*(.131+pull*1.812)+.314*sin(angle)*a
       const w=.066-.022*a
       ribbon.setXYZ(i*2,x+w*cos(angle),y+w*.112,z+w*sin(angle))
       ribbon.setXYZ(i*2+1,x-w*cos(angle),y-w*.112,z-w*sin(angle))
     }
     ribbon.needsUpdate=true
   }
 }
}
export function cloth(ctx,pale=false){
 const {g,root,book}=ctx,house=new T.Group(),sail=new T.Group()
 root.add(house);house.add(sail)
 house.name=pale?'Silver blue · practice kite':'Monarch · borrowed kite'
 let current=null
 const map=canvas(480,343,(c,w,h)=>butterfly(c,w,h,null,pale))
 const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x776047,
   side:T.DoubleSide,alphaTest:.457})
 const shape=new T.PlaneGeometry(2.871,2.048,18,10)
 const face=new T.Mesh(shape,mat)
 face.name='Milkweed · silk'
 face.castShadow=true;sail.add(face)
 const p=shape.attributes.position
 p.setUsage(T.DynamicDrawUsage)
 const ropes=rigging(house,pale),ties=pennons(sail,pale)

 function show(q){
   house.visible=true
   const value=pattern(book)
   if(!pale&&value!==current){
      current=value
      if(map){
         butterfly(map.image.getContext('2d'),map.image.width,map.image.height,current)
         map.needsUpdate=true
      }
   }
   const t=g.time+(pale?17:0),pull=q.pull
   const h=q.pin.y-q.ground
   const angle=clamp(.107*h,.15,.67)
   const flap=.19+.071*cos(t*3.11)+.139*(1-pull)*sin(t*6.19)
   const lean=clamp(q.spin*.184,-.746,.746)
   const bank=lean+.154*sin(t*1.81)+q.barrel
   sail.position.copy(q.pin)
   sail.rotation.set(angle,-q.yaw,bank,'YXZ')
   sail.scale.setScalar((pale?.812:1)*(.771+.229*pull))
   for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i)
      p.setZ(i,-abs(x)*flap+.118*cos(y*3.4)*abs(x)+.051*sin(y*3.37+x*2.9+t*2.61))
   }
   p.needsUpdate=true
   ropes(q.origin,q.pin,t,g.camera.position,pull,q.bows)
   ties(t,pull,lean,h)
 }
 return {sail,show,hide(){house.visible=false}}
}
