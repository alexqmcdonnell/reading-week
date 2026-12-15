// The compass in the ice is also an octave. Once the lesson is over
// every jump can play it. Her answer fits into the gaps in your print.
import * as T from '../vendor/three.module.js'
import {canvas,PI,sin} from '../fieldwork/art.js'
import {smooth} from '../shore.js'
import {pad,radius} from './edge.js'

export function interval(a){
 const theta=radius(a.x,a.z)>.173?Math.atan2(a.x/pad.r,-a.z/pad.l):a.yaw
 return (Math.round(theta*4/PI)%8+8)%8
}
export function chord(q,pupil,t,pen,effect){
 const cuts=q.cuts,a=q.hero
 if(a.landed){
   const note=interval(a)
   cuts.push({x:a.x,z:a.z,note,at:t,sign:a.turn})
   pen(a,note,.663)
 }
 for(const p of cuts){
   if(p.echo||t-p.at<.635)continue
   p.echo=t
   // A third above, inverted below on the two high points.
   pen(pupil,p.note+(p.note>5?-5:2),.434)
   effect.burst(pupil.x,pupil.z,effect.clear,5,.097)
 }
 while(cuts.length&&t-cuts[0].at>6.467)cuts.shift()
}
function print(c,w,h){
 c.translate(w*.5,h*.5)
 c.lineCap='round';c.lineJoin='round'
 for(const [size,tone] of [[10,'#285582ba'],[6,'#ffffff']]){
   c.strokeStyle=tone;c.lineWidth=size
   for(let i=0;i<4;i++){
     c.beginPath()
     c.moveTo(0,-8);c.lineTo(0,-103)
     c.moveTo(-17,-81);c.lineTo(0,-67);c.lineTo(17,-81)
     c.moveTo(0,-59);c.lineTo(-13,-39);c.lineTo(0,-15);c.lineTo(13,-39);c.closePath()
     c.stroke()
     c.beginPath();c.arc(0,-104,6,0,2*PI);c.stroke()
     c.rotate(PI/2)
   }
 }
}
export function frost(parent){
 const map=canvas(224,224,print)
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.944})
 const motifs=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),mat,24)
 motifs.frustumCulled=false;motifs.renderOrder=3;motifs.visible=false;parent.add(motifs)
 const mint=new T.Color(0x83fff5),honey=new T.Color(0xffdb74)
 const stamp=new T.Object3D()
 function pattern(i,cold,p,t){
   const age=t-(cold?p.echo:p.at)
   const f=smooth(0,.247,age)*(1+.081*sin(PI*smooth(0,.476,age)))
   const leave=smooth(6.436,5.351,t-p.at)
   const r=f*leave*(cold?1.143:1.461)
   stamp.position.set(p.x,cold?.034:.033,p.z)
   stamp.rotation.y=(cold?PI/4:0)+(1-f)*.762*p.sign
   stamp.scale.set(r,1,r)
   stamp.updateMatrix()
   motifs.setMatrixAt(i,stamp.matrix)
   motifs.setColorAt(i,cold?mint:honey)
 }
 return function show(q,t){
   const cuts=q?.cuts
   motifs.visible=!!cuts?.length
   if(!motifs.visible)return
   let i=0
   for(const p of cuts){
     pattern(i++,false,p,t)
     if(p.echo)pattern(i++,true,p,t)
   }
   motifs.count=i
   motifs.instanceMatrix.needsUpdate=motifs.instanceColor.needsUpdate=true
 }
}
