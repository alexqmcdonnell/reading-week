import * as T from '../vendor/three.module.js'
import {clamp,mix,smooth} from '../shore.js'
import {card} from './linocut.js'
const {PI,abs,max,min,sqrt,cos,sin}=Math
// One uncut sheet, from the tin to the air. The stacked corner pleats
// collapse first, then the valley, then the two swept tips. The sun and
// the address of the destination stay printed through the fold.
export function broadsheet(g){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=768
 const ctx=canvas.getContext('2d')
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const geo=new T.BufferGeometry(),pos=[],uv=[],ind=[],points=[],pigment=[]
 const span=16
 const rows=[0,.0833,.197,.33,.51,.707,.846,1]
 for(const [j,t] of rows.entries())for(let i=0;i<=span;i++){
   pos.push(0,0,0)
   const u=i/span,v=1-t,k=i+j*(span+1)
   const s=2*u-1,flat=1-.027*(i%4===0?1:0)+.021*sin(9*u+t*4)
   points.push({u,s,t,flat})
   uv.push(u,v)
   pigment.push(flat,flat,flat)
   if(j&&i)ind.push(k-span-2,k-1,k,k,k-span-1,k-span-2)
 }
 const p=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
 const color=new T.Float32BufferAttribute(pigment,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',p);geo.setAttribute('color',color)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ind)
 const paper=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,vertexColors:true,toneMapped:false,fog:false})
 paper.forceSinglePass=true
 const sheet=new T.Mesh(geo,paper)
 sheet.name='The Union pocket guide';sheet.renderOrder=550;sheet.frustumCulled=false
 sheet.visible=false;g.scene.add(sheet)
 let current=-1
 function fold(progress){
   if(progress===current)return
   current=progress
   const corner=smooth(0,.68,progress),keel=smooth(.28,.81,progress),tip=smooth(.64,1,progress)
   const close=sin(keel*PI),turn=sin(corner*PI)
   for(const [i,{u,s,t,flat}] of points.entries()){
      const a=abs(s),right=s<0?-1:1
      const valley=min(1,a*4)
      const edge=max(0,(a-.75)*4)
      const spine=min(1,a*8)
      const sweep=.49*t*(.079+.921*(a-.25)/.75)
      const x=mix(.5*s,right*(a<.25?.168*a*t:sweep),corner)
      const y=mix(.375-t*.75,.61-t*(.94+.194*a),corner)
      const z=.004*cos(12.57*s)*(1-progress)-.006*t+.017*sin(u*PI)*sin(t*PI)*(1-progress)
         +turn*(1-t)*a*.28
         +close*valley*t*.41
         +keel*(-.211+.198*valley+.064*a)*t+tip*.14*edge*t
      p.setXYZ(i,x,y,z)
      const lum=mix(flat,(.68+.32*valley)*(1-edge*.23),keel)
      color.setXYZ(i,lum,lum,lum)
   }
   p.needsUpdate=true;color.needsUpdate=true
 }
 function print(q,distance,pins,num,count){
   card(ctx,q,distance,pins,num,count)
   map.needsUpdate=true
 }
 const c=g.camera
 const turn=new T.Quaternion(),zero=new T.Vector3(),rot=new T.Euler()
 // Held out towards the camera. Pinch the sheet between the safe area
 // for the hands and the strip reserved for E / F and the phone controls.
 function display(age,progress=0,open=1,slide=0){
   const d=.425,plane=2*Math.tan(PI*c.fov/360)*d
   const span=min(plane*c.aspect*.919,plane*(c.aspect>1.39?.82:.71))
   const by=c.aspect<.74?.063:.041
   zero.set((1-open)*span*.16+slide*.28*span,plane*(by-(1-open)*.61-.092*progress),-d-.28*progress)
   sheet.position.copy(zero.applyQuaternion(c.quaternion).add(c.position))
   rot.set(-.07-progress*1.11+(open-1)*.67,-.51*slide+.018*sin(age*1.861),.012*cos(age*1.4)+.083*(1-open)-.11*slide,'ZXY')
   sheet.quaternion.copy(c.quaternion).multiply(turn.setFromEuler(rot))
   sheet.scale.setScalar(span*(1-.368*progress))
   sheet.renderOrder=552
   sheet.visible=true
   paper.depthTest=false;paper.depthWrite=false
   paper.opacity=clamp(open*3)
   fold(progress)
 }
 function airborne(){
   fold(1);paper.depthTest=true;paper.depthWrite=true;paper.opacity=1
   sheet.renderOrder=13;sheet.visible=true
 }
 function hide(){sheet.visible=false}
 // Run the actual campus survey through the press, with identical folds.
 function chart(ink){
   ctx.save()
   try{ink(ctx,canvas.width,canvas.height)}finally{ctx.restore()}
   map.needsUpdate=true
 }
 return {sheet,print,chart,fold,display,airborne,hide}
}

