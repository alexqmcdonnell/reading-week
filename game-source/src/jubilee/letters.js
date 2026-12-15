// Every year the fourth-years cut announcements into these little
// letter-birds. On the return shot they cross the quad with the geese.
import * as T from '../vendor/three.module.js'
import {smooth,rng,clamp} from '../shore.js'
const {sin,cos,PI}=Math

function dart(){
 const v=[],color=[]
 function tri(a,b,c,h){
   v.push(...a,...b,...c)
   const tint=new T.Color(h)
   for(let i=0;i<3;i++)color.push(tint.r,tint.g,tint.b)
 }
 for(const k of [-1,1]){
   const tip=[0,.02,-.68],edge=[k*.573,.12,.517],spine=[k*.038,0,.416],fold=[0,-.19,.381]
   tri(tip,edge,spine,k<0?0xffcc3c:0xffed96)
   tri(tip,spine,fold,k<0?0xc84729:0xd59231)
   tri([.304*k,.081,-.014],[k*.489,.109,.504],[k*.423,.096,.492],0xb74230)
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(color,3))
 return geom
}
export function letters(g,b){
 const count=26,rand=rng('Bellwether, October 1902')
 const birds=new T.InstancedMesh(dart(),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),count)
 birds.name='Bell committee • outgoing mail'
 birds.frustumCulled=false;birds.visible=false
 const paths=[]
 for(let j=0;j<count;j++){
   const a=rand()*2*PI,drift=rand()-.5
   const x=(j%2?-1:1)*(3.2+rand()*24.7),z=-8+rand()*34
   paths.push({a,x,z,drift,size:.42+rand()*.289,delay:.042*j,y:rand()*8,duration:2.4+rand()*1.6})
 }
 const pose=new T.Object3D(),to=new T.Vector3()
 g.scene.add(birds)
 function point(u,q,dest){
   const arch=sin(u*PI),slide=smooth(0,1,u)
   const turn=(4.3+q.drift*4)*u+q.a
   dest.set(-1.76+slide*q.x+arch*5.28*sin(turn),
     b.y+28.59+sin(PI*1.52*u)*3.9*(1-slide)-(24.21-q.y)*slide+.63*arch*sin(turn),
     -25.6+u*(q.z+25.6)+arch*3.6*cos(turn))
   return dest
 }
 function flight(t){
   if(t<0||t>5.38){birds.visible=false;return}
   let n=0
   for(const q of paths){
     const u=(t-q.delay)/q.duration
     if(u<=0||u>=1)continue
     point(u,q,pose.position)
     pose.lookAt(point(clamp(u+.008),q,to))
     pose.rotateY(PI);pose.rotateZ(.94*cos(q.a+u*8.46))
     pose.scale.setScalar(q.size*smooth(0,.072,u)*smooth(1,.793,u))
     pose.updateMatrix()
     birds.setMatrixAt(n++,pose.matrix)
   }
   birds.count=n;birds.instanceMatrix.needsUpdate=true;birds.visible=n>0
 }
 function dispose(){
   birds.removeFromParent();birds.geometry.dispose();birds.material.dispose();birds.dispose()
 }
 return {flight,dispose}
}
