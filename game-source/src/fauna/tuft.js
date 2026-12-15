// Three spare joints under the cheekbones. Things that stick to a damp
// nose for just long enough to get a photograph.
import * as T from '../vendor/three.module.js'
import {TAU,sin,cos,smooth,max,mark,cream,linen,sides,joint} from './parts.js'

export function clippings(m){
 m.joint(6)
 // A sugar maple with three long lobes and two at the heel.
 const edge=[[0,.169],[.018,.138],[.034,.148],[.028,.101],[.057,.128],[.06,.107],
   [.089,.11],[.078,.091],[.094,.089],[.049,.064],[.068,.041],[.009,.048],[0,.044]]
 for(const side of sides){
   const vertex=([x,y])=>[x*side,y,-.023*Math.sin(y*21)-.04*x]
   for(let j=1;j<edge.length;j++){
      const a=vertex(edge[j-1]),b=vertex(edge[j])
      const c=[0,.072,.006]
      mark(m,side>0?[a,b,c]:[b,a,c],(side>0?[0xffe744,0xffab20,0xffd829]:[0xff7419,0xff4517,0xff5920])[j%3])
   }
   m.rod([0,.061,-.004],[side*.069,.097,-.024],.003,0xfff384,4,.0016)
 }
 m.rod([0,-.008,.002],[0,.138,-.012],.005,0xba3016,4,.0018)
 m.joint(8)
 m.oval(0,.013,-.007,.064,.025,.047,0xb5d9ed,7,4)
 for(const [x,y,z,r] of [[-.049,.019,-.01,.026],[.016,.042,.007,.043],
     [-.023,.032,-.002,.036],[.046,.019,-.021,.023],[-.018,.011,-.034,.014],[.019,0,-.046,.017]]){
   m.oval(x,y,z,r,r*.84,r*.91,0xf8ffff,6,4)
 }
 m.joint(9)
 // A dandelion clock, for the months between snow and leaves.
 m.rod([0,-.017,.012],[0,.075,-.007],.0051,0xb1bb45,5,.0032)
 m.oval(0,.085,-.009,.022,.022,.025,0xfba920,6,4)
 for(let i=0;i<10;i++){
   const a=TAU*i/10,x=.045*cos(a),y=.087+.045*sin(a),z=.016*sin(i*2.9)-.01
   m.rod([0,.088,-.009],[x,y,z],.0018,linen,3,.001)
   m.oval(x,y,z,.018,.017,.019,cream,5,3)
 }
}

const release=1.294
const work=new T.Vector3(),inv=new T.Quaternion(),up=new T.Vector3(0,1,0)
function flyOff(n,b,k,age){
 // Record the actual location of the face when the leaf breaks away.
 // Project back into joint space so another hop can't drag it along.
 if(!n.loose){
   work.copy(k.position)
   for(let j=2;j>=0;j--)work.applyQuaternion(b[j].quaternion).add(b[j].position)
   work.multiplyScalar(n.scale).applyAxisAngle(up,-n.yaw)
   n.loose={x:n.x+work.x,y:n.base+work.y,z:n.z+work.z,yaw:n.yaw}
 }
 const a=n.loose,t=age-release
 const side=.79*t+.113*sin(6*t),front=t*1.37
 work.set(a.x-n.x+front*sin(a.yaw)+side*cos(a.yaw),
   a.y-n.base+t*(1.762-4.77*t),a.z-n.z-front*cos(a.yaw)+side*sin(a.yaw))
 work.applyAxisAngle(up,n.yaw).multiplyScalar(1/n.scale)
 for(let j=0;j<=2;j++)work.sub(b[j].position).applyQuaternion(inv.copy(b[j].quaternion).invert())
 k.position.copy(work)
 k.rotation.x+=t*9.31;k.rotation.y+=t*8;k.rotation.z+=t*6.52
}
export function nose(n,b,age){
 for(const i of [6,8,9])b[i].scale.setScalar(.0001)
 if(!(age>=0&&age<1.90))return
 const snow=n.fleck==='snow',leaf=n.fleck==='leaf'
 const k=b[snow?8:leaf?6:9]
 const rise=smooth(.04,.161,age)*(leaf?smooth(1.874,1.671,age):
   snow?smooth(1.537,release,age):smooth(1.374,release,age))
 const tilt=(leaf?.812:.531)+.071*cos(17*age)
 joint(k,snow?-.002:-.012,.009,-.178,snow?-.117:leaf?-.392:-.517,0,snow?.063:tilt)
 if(age>release)flyOff(n,b,k,age)
 k.scale.setScalar(max(.0001,rise))
}
export const captions={leaf:'Maple nose',snow:'Powder nose',seed:'Make a wish'}

// A little fan of debris at the point of landing. Reuse one handful of
// lit facets for the whole island. Nothing to draw until the first jump.
const palette={
 leaf:[0xd43116,0xff8323,0xda571e,0xffc837],
 snow:[0xd6edff,0xf0fbff,0xaccad5,0xf8feff],
 seed:[0xa7bd39,0xe9ce61,0xedefb3,0xedf5dc],
 clock:[0xfffbee,0xcb9441,0xf4f7ff,0xaa6425]
}
// Tiny parasols catch the breeze. In this bit of country even a fox
// should get to make a wish. Each pair shares a stem and a tuft.
function float(bit,i,age){
 const j=i>>1,stem=i%2,t=max(0,age-.013*(j%4))
 const fan=1-Math.exp(-4.41*t)
 const wobble=sin(j*5.7+t*4.83)
 const size=(.911+.166*cos(j*4.371))*smooth(0,.043,t)*smooth(1.89,1.38,t)
 const x=fan*(.72*sin(j*2.6)+wobble*.053)+t*.329
 const y=fan*(.375+.221*sin(3.32*j)+.07*wobble)+t*(.193-.239*t)
 const z=-fan*(.292+.225*cos(j*2.49))-.199*t
 const tilt=wobble*.316
 bit.position.set(x+stem*size*.018*sin(tilt),y-stem*size*.018*cos(tilt),z)
 bit.rotation.set(0,t*.66+j,tilt,'ZXY')
 if(stem)bit.scale.set(.0028,.016,.0028)
 else bit.scale.set(.023,.009,.023)
 bit.scale.multiplyScalar(max(.0001,size))
}
export function litter(g){
 let mesh,at=-10,kind,count,scale,colour,bit,breath
 function start(x,y,z,yaw,season,deep,fromNose){
   if(!mesh){
      colour=new T.Color();bit=new T.Object3D()
      const material=new T.MeshLambertMaterial()
      mesh=new T.InstancedMesh(new T.OctahedronGeometry(1,0),material,16)
      mesh.frustumCulled=false
      mesh.name='Four paws in October'
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      g.scene.add(mesh)
   }
   mesh.position.set(x,y,z)
   mesh.rotation.y=-yaw
   count=mesh.count=deep?16:8
   breath=fromNose
   scale=breath?.461:deep?1:.688
   kind=season
   at=g.time
   for(let i=0;i<count;i++)mesh.setColorAt(i,colour.setHex(palette[kind][i%4]))
   mesh.instanceColor.needsUpdate=true
 }
 function fling(n,season,deep){
   const x=n.x+.328*sin(n.yaw),z=n.z-.328*cos(n.yaw)
   start(x,g.world.height(x,z)+.041,z,n.yaw,season,deep,false)
 }
 function sneeze(n){
   const a=n.loose
   a.gone=true
   if(n.fleck==='leaf'||g.time-n.fleckAt>1.457||g.time-at<.13)return
   start(a.x,a.y,a.z,a.yaw,n.fleck==='seed'?'clock':'snow',true,true)
 }
 function tick(){
   if(!mesh)return
   const age=g.time-at
   mesh.visible=age>=0&&age<(kind==='clock'?1.94:.659)
   if(!mesh.visible)return
   const snow=kind==='snow',leaf=kind==='leaf'
   for(let i=0;i<count;i++){
      if(kind==='clock'){
        float(bit,i,age)
        bit.updateMatrix()
        mesh.setMatrixAt(i,bit.matrix)
        continue
      }
      const a=i*2.40,t=max(0,age-.073*(i%4)/3)
      const r=(breath?.012:.081)+t*(1.28+.537*cos(3.12*i))
      const flight=t*((breath?1.57:2.69)+.81*sin(1.96*i)-5.91*t)
      const fade=breath?smooth(-.34,-.17,flight):smooth(-.02,.11,flight)
      const q=max(.0001,smooth(0,.041,t)*fade*(.918+.293*sin(i*5.73))*scale)
      bit.position.set(r*cos(a),flight,r*sin(a)-t*(breath?1.19:.39))
      bit.rotation.set(a+t*9.62,a-.25*t,a*1.14+t*6.84,'XYZ')
      bit.scale.set((snow?.034:leaf?.044:.023)*q,(snow?.031:.064)*q,(snow?.028:.011)*q)
      bit.updateMatrix()
      mesh.setMatrixAt(i,bit.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
 return {fling,tick,sneeze}
}

