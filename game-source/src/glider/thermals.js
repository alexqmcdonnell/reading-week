// Warm pockets over lawns, sunny outcrops and the roofs of boiler rooms.
// Look for the maple keys rising past the treetops.
import * as T from '../vendor/three.module.js'
import {PI,sin,cos,TAU,hypot,mix,smooth,rng} from '../lake/kit.js'
const pockets=[
  [0,-3,19,54],[-306,-271,19,54],[76,-9,18,39],[0,-88,19,51],
  [-205,-122,24,59],[-248,30,23,47],[-167,170,22,47],[108,157,21,44],
  [321,225,24,48],[359,-7,23,34],[218,-201,22,48],[110,-318,24,56],
  [-26,-321,23,52],[-210,-350,22,51],[-365,292,22,44],[45,-473,20,54],
  [216,16,20,43],[-307,428,19,44],[249,316,21,42],[-47,142,22,48]
]
export function columns(w){
 if(!w.venues)return []
 return pockets.map(([x,z,r,h],i)=>{
   const y=w.height(x,z)
   return {x,y,z,r,h,top:y+h,dir:i%3?-1:1}
 })
}
function whirligig(){
 const geo=new T.BufferGeometry()
 const rim=[[-.009,-.148],[-.091,-.089],[-.121,.006],[-.106,.122],[-.06,.178],[.009,.197],[.048,.154],[.071,.004],[.052,-.093],[.018,-.132]]
 const P=[.018,.003,.016],C=[1,.94,.68],I=[]
 for(const [x,z] of rim){
    P.push(x,-.016+z*.27,z)
    C.push(1,.64+.34*Math.abs(z*4),.56)
 }
 for(let i=0;i<rim.length;i++)I.push(0,1+i,1+(i+1)%rim.length)
 P.push(.029,-.024,-.127,-.081,-.064,-.246,.004,-.034,-.133)
 C.push(.5,.31,.16,.58,.34,.24,.41,.3,.2)
 I.push(11,12,13)
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
 geo.setIndex(I);geo.computeVertexNormals()
 return geo
}
function swirl(){
 const geo=new T.BufferGeometry()
 const p=[],c=[],idx=[]
 // Light through a rising leaf catches the edge of a current. A fine
 // broken line inside the longer, diffuse ribbon keeps it legible from
 // aloft without drawing a solid ring around the launch spot.
 for(const [width,alpha,sweep,base,phase] of [
   [.128,.066,4.77,0,0],[.032,.173,4.16,.054,.56],[.011,.53,3.21,.09,.887],
   [.014,.36,1.87,.184,1.08],[.019,.46,.857,.31,2.02]
 ]){
   for(let j=0;j<=30;j++){
     const t=j/30,a=t*sweep+phase,k=sin(t*PI)
     for(const side of [-1,1]){
       const r=.93+.041*t+.159*base+.69*side*k*width
       p.push(r*cos(a),t*sweep*.094+base+side*k*width,r*sin(a))
       c.push(1,.81-.18*width,.33,alpha*k)
     }
     if(j){const n=p.length/3-2;idx.push(n-2,n,n-1,n-1,n,n+1)}
   }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(c,4))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
const shades=[0xffb324,0xffe671,0xec661d,0xfff3c3,0xffbf18,0xf77324,0xffe65a,0xffca38]
export function windfalls(g,vents){
 if(!g.scene||!vents.length)return {update(){}}
 const n=g.quality===0?38:69
 const paper=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0xbf5812})
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,
   blending:T.AdditiveBlending,opacity:.84,forceSinglePass:true})
 const flecks=new T.InstancedMesh(whirligig(),paper,vents.length*n)
 const winds=new T.InstancedMesh(swirl(),mat,vents.length*6)
 for(const o of [flecks,winds]){
    o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    o.visible=false;g.scene.add(o)
 }
 flecks.name='Maple keys'
 winds.name='Updraft'
 const colour=new T.Color(),rand=rng(1975)
 const model=new T.Object3D()
 for(let i=0;i<flecks.count;i++)flecks.setColorAt(i,colour.setHex(shades[i%8]))
 const keys=Array.from({length:n},(_,i)=>({
    t:rand(),speed:.73+rand()*.69,r:.26+rand()*.67,theta:TAU*rand(),s:.7+rand()*.71
 }))
 function update(dt,api){
    const p=g.player,t=g.time,reach=api.flying?295:117
    if(!api.can){flecks.visible=winds.visible=false;return}
    let leaves=0,lines=0
    for(const v of vents){
       const d=hypot(v.x-p.x,v.z-p.z)
       if(d>reach)continue
       const fade=smooth(reach,reach*.55,d)
       const gust=(g.weather?.gust||0)
       const scale=(1.22+1.84*smooth(7,153,d))*fade
       const h=v.h
       for(const k of keys){
          const a=(k.t+t*3.75*k.speed/h)%1
          const phi=v.dir*(k.theta+t*(.57+.07*k.speed))
          const r=(4.14+a*v.r*.61)*k.r*(1+.098*sin(phi*1.77))
          const x=v.x+r*cos(phi),z=v.z+r*sin(phi)
          const y=v.y+.31+h*a
          const size=k.s*scale*smooth(0,.06,a)*smooth(1,.77,a)
          model.position.set(x,y,z)
          model.scale.setScalar(size)
          model.rotation.set(phi*4.6,phi,phi*5.1)
          model.updateMatrix()
          flecks.setMatrixAt(leaves++,model.matrix)
       }
       for(let i=0;i<6;i++){
          const u=(t*3.35/h+i/6)%1,rad=3.12+v.r*.366*u
          const y=v.y+.14+u*(h-5)
          const sc=fade*smooth(1,.77,u)*smooth(0,.059,u)
          model.position.set(v.x,y,v.z)
          model.scale.set(rad*sc,rad*sc*(1+.21*gust),rad*sc)
          model.rotation.set(0,-v.dir*(t*.847+i*3.42),0)
          model.updateMatrix()
          winds.setMatrixAt(lines++,model.matrix)
       }
    }
    for(const o of [flecks,winds]){
       o.count=o===flecks?leaves:lines;o.visible=o.count>0
       if(o.visible)o.instanceMatrix.needsUpdate=true
    }
 }
 return {update}
}
