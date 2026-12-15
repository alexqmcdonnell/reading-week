import * as T from '../vendor/three.module.js'
import {Yard,PI,sin,smooth,mix} from './kit.js'
// Boat lights below the horizon at dusk. Each cabin has its own little
// lamp, frosted glass on the passenger launch and inboard brass on the
// training fleet. Keep all the glowing panes together as one draw.
export function runningLights(g,root,launch=false){
   let lens,last=0
   function build(){
      const a=new Yard()
      const amber=0xffdc8b,soft=0xf5a446,linen=0xfff0bb
      for(const side of [-1,1]){
         const colour=side<0?0xff4b24:0x4ff581
         if(launch){
            a.stud(side*2.371,3.297,3.258,.097,colour,9)
            a.post(side*1.45,2.897,4.348,.143,.223,amber,10)
            a.post(side*1.45,2.874,4.348,.133,.053,linen,10)
            for(let j=0;j<5;j++){
               const x=.859*(j-2)
               a.box(x,3.039,4.804+1.477*side,.732,.119,.064,j===3?amber:soft,.007)
            }
            for(let j=0;j<4;j++)a.box(2.154*side,3.037,3.7+.734*j,.118,.117,.621,amber,.008)
         }else{
            a.stud(.978*side,8.381,-.727,.073,colour,8)
            for(let j=0;j<3;j++){
               const z=(j-1)*.868-.341
               const tone=j===2?linen:j?soft:amber
               a.box(1.064*side,1.53,z,.026,.154,.288,tone,.007)
               a.box(1.064*side,1.53,z-.212,.026,.154,.077,soft,.007)
            }
         }
      }
      if(launch){
         a.stud(.734,5.641,4.448,.092,linen,8)
         a.box(0,2.126,3.332,.817,.036,.168,amber,.011)
      }else{
         a.stud(0,13.949,-.727,.136,linen,10)
         for(let j=0;j<3;j++)a.box(0,1.419+j*.077,1.473,.57,.019,.011,j===2?linen:amber,.003)
      }
      const glass=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false})
      lens=a.mesh('Navigation lights',glass,false)
      lens.renderOrder=2
      root.add(lens)
   }
   return ()=>{
      const night=smooth(.706,.185,g.light??1)
      if(!night&&!last)return
      last=night
      if(!lens)build()
      lens.visible=night>.005
      lens.material.opacity=night*(.971+.022*sin(g.time*2.79))
   }
}

// Aboard a moving sailboat the shadows must stay on the heeling deck.
// Two small contact shadows and a third for the wheel, all in deck space.
let discs,tint
export function footfall(root,bridge){
 if(!discs){
    const mesh=discs=new T.CircleGeometry(1,16).rotateX(-PI/2)
    const k=new T.BufferAttribute(new Float32Array(mesh.attributes.position.count*4),4)
    for(let i=0;i<k.count;i++)k.setXYZW(i,1,1,1,i===0?.596:0)
    mesh.setAttribute('color',k)
    tint=new T.MeshBasicMaterial({color:0x3f1a1a,vertexColors:true,transparent:true,
      depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 }
 const feet=new T.InstancedMesh(discs,tint,3)
 feet.name='Boot marks'
 feet.frustumCulled=false
 root.add(feet)
 const m=new T.Matrix4()
 function sole(x,z,r,d){
   m.makeScale(r,1,d).setPosition(x,1.168,z)
   feet.setMatrixAt(feet.count++,m)
 }
 return (s,b)=>{
    feet.visible=!!s&&s.distance<32
    if(!feet.visible)return
    feet.count=0
    sole(bridge.u,bridge.v-.68,.391,.42)
    sole(mix(bridge.u,-.887,s.offset),bridge.v-.86*s.offset,.53,.49)
    if(b.q?.ready)sole(bridge.u,bridge.v,.517,.624)
    feet.instanceMatrix.needsUpdate=true
 }
}
