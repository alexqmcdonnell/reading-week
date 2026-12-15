// A glint travels the two silk tails. Only the part of a glide
// for which the sky is actually helping you gets the extra ink.
import * as T from '../vendor/three.module.js'
import {TAU,sin,cos,clamp} from '../lake/kit.js'
export function starlight(ribbons,N){
 const shape=new T.BufferGeometry(),idx=[],hue=[]
 const points=new T.BufferAttribute(new Float32Array(8*9*3),3).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<8;i++){
   const tint=new T.Color(i%3===0?0xffe898:i%3===1?0xffffec:0xbbe9ff)
   for(let j=0;j<=8;j++){
     hue.push(tint.r,tint.g,tint.b)
     if(j<8)idx.push(i*9,i*9+1+j,i*9+1+((j+1)&7))
   }
 }
 shape.setIndex(idx)
 shape.setAttribute('position',points)
 shape.setAttribute('color',new T.Float32BufferAttribute(hue,3))
 const stars=new T.Mesh(shape,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 stars.frustumCulled=false
 stars.name='After vespers'
 let n
 function glint(t,x,y,z,r){
    points.setXYZ(n++,x,y,z)
    for(let j=0;j<8;j++){
       const a=j*.125*TAU+.32*sin(t),size=j%2?r*.205:r
       points.setXYZ(n++,x+.78*cos(a)*size,y+sin(a)*size,z+.52*sin(a)*size)
    }
 }
 function shine(t,light){
    stars.visible=light>.016
    if(!stars.visible)return
    n=0
    for(let j=0;j<8;j++){
       const sign=j<4?-1:1
       const a=t*.82+(j&3)*.25+(sign<0?.119:0),u=a-Math.floor(a)
       const h=t*6+sign+j*5.84
       const i=u*N+((sign>0)?N+1:0),k=Math.floor(i),f=i-k,s=k*6
       const size=(.056+.027*sin(h))*sin(u*Math.PI)*clamp(light*5.74)
       const x=ribbons[s]*(1-f)+ribbons[s+6]*f
       const y=ribbons[s+1]*(1-f)+ribbons[s+7]*f
       const z=ribbons[s+2]*(1-f)+ribbons[s+8]*f
       glint(h,x+sign*(.038+.167*u+.073*sin(h)),y+.042+.085*sin(h*1.91),z+.12+.56*u,size)
    }
    points.needsUpdate=true
 }
 return {shine,stars}
}
