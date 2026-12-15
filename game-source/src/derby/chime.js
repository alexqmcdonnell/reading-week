import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {smooth} from '../shore.js'
import {project} from './course.js'
const {sin,cos,min,max,hypot}=Math
const gold=0xfac348,bronze=0x9c541d,clay=0xac322c,cream=0xffedc2,cedar=0x1b4635

// A little branch of the cycling club. Birch saplings, borrowed laundry
// cord and a salvaged brass bell. You can brush the clapper as you pass.
function posts(){
 const a=new Sculpt()
 for(const side of [-1,1]){
  const end=side*1.994
  const at=y=>[end+side*.114*(y/3.42),y,sin(y+side)*.034]
  a.pipe([at(-1),at(1.3),at(2.7),at(3.63)],.057,cream,8)
  a.oval(...at(3.65),.082,.083,.081,gold)
  for(let i=0;i<9;i++){
    const y=i*.37+.32*sin(i+side)
    a.rod(at(y),at(y+.021),.058,bronze)
  }
  for(const y of [1.11,1.35,2.90,3.38]){
    a.rod(at(y),at(y+.12),.084,y>2?clay:cedar,8)
    a.rod(at(y-.016),at(y+.012),.09,gold,8)
  }
  a.rod(at(2.61),[end+side*.56,2.85,0],.041,cedar,6,.027)
  // A tiny swallowtail instead of an arrow.
  for(let i=0;i<9;i++){
   const t=i/9
   const h=i<6?.368:.136
   const x=side*(2.123+.077*i),z=.071*sin(i*.81)
   const y=3.247+.128*t+.02*sin(i*.94)
   for(const s of [1,-1])a.block(x,y+s*(.184-h*.25),z,.084,h*.5,.057,i>2&&i<5?cream:clay,0,6)
  }
 }
 const wire=[]
 for(let i=-7;i<=7;i++)wire.push([i*.302,3.236+.222*(i/7)**2,0])
 a.pipe(wire,.019,cedar)
 const mesh=new T.Mesh(a.finish(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 return mesh
}
function casting(){
 const a=new Sculpt()
 a.rod([0,0,0],[0,-.21,0],.036,bronze)
 a.oval(0,-.15,0,.088,.085,.083,gold)
 a.section(0,-.16,0,gold,[
  [-.565,0],[-.565,.363],[-.544,.38],[-.512,.365],[-.49,.318],
  [-.46,.308],[-.408,.252],[-.297,.224],[-.197,.208],
  [-.12,.179],[-.098,.149],[-.061,.108],[-.06,.063],[-.025,.035],[-.012,0]
 ],18)
 for(const [y,r] of [[-.686,.367],[-.62,.313],[-.386,.217],[-.349,.208]])a.rod([0,y,0],[0,y+.022,0],r,bronze,16,r-.008)
 a.oval(0,-.745,0,.103,.097,.103,bronze)
 a.oval(0,-.745,0,.103,.047,.11,gold)
 const metal=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.32,metalness:.23,emissive:0xe49b22})
 const bell=new T.Mesh(a.finish(),metal)
 bell.position.y=3.236
 return bell
}
// A pair of old wheel marks just where the shortcut leaves the asphalt.
// Leave the far side open to discovery. Trails never lay over the road.
function tyreMarks(g){
 const count=70
 const shape=new T.PlaneGeometry(1,1)
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,color:0x765435,opacity:.35,transparent:true,depthWrite:false})
 const trails=new T.InstancedMesh(shape,material,count)
 const pen=new T.Object3D(),w=g.world
 trails.visible=false
 g.scene.add(trails)
 return {
  lay(a){
   let n=0
   const {cut,chime}=a
   const first=project(cut,cut.leave).s
   for(let s=first+.6; s<min(first+32,chime.s+2)&&n<count-1; s+=.926){
    for(const side of [-1,1]){
     const dx=side*.198+.079*sin(s*.57+side)
     const p=cut.at(s,dx)
     if(project(a,p).d<2.97||w.path(p.x,p.z)<.22||sin(s*.38-side*1.3)>.87)continue
     const back=cut.at(s-.426,dx),front=cut.at(s+.426,dx)
     const pitch=Math.atan2(w.height(front.x,front.z)-w.height(back.x,back.z),.852)
     const x=p.x,z=p.z
     pen.position.set(x,w.height(x,z)+.046,z)
     pen.rotation.set(pitch-Math.PI*.5,-p.yaw,0,'YXZ')
     pen.scale.set(.074+.021*cos(s),.91,1)
     pen.updateMatrix()
     trails.setMatrixAt(n++,pen.matrix)
    }
   }
   trails.count=n
   trails.instanceMatrix.needsUpdate=true
   trails.computeBoundingSphere()
   trails.visible=!!n
  },
  hide(){trails.visible=false}
 }
}
export function branch(g){
 const root=new T.Group(),bell=casting(),ruts=tyreMarks(g)
 root.name='Loose Leaf · ringer'
 root.add(posts(),bell)
 g.scene.add(root)
 root.visible=false
 return {
  show(a){
   const b=a.chime
   if(!b)return
   root.position.set(b.x,b.y,b.z)
   root.rotation.y=-b.yaw
   root.visible=true
   ruts.lay(a)
  },
  hide(){root.visible=false;ruts.hide()},
  tick(q){
    if(!root.visible)return
    const t=g.time,p=g.player
    const b=root.position
    const d=hypot(b.x-p.x,b.z-p.z)
    const pass=q.ringer?q.clock-q.ringer:10
    const heard=q.listening===true?q.clock-q.call:10
    const echo=min(pass,heard)
    const velocity=smooth(1.6,.025,echo)
    const swing=sin(echo*12.4)*velocity*1.07
    bell.rotation.z=.09*sin(t*1.65)+swing
    bell.rotation.x=.048*sin(t*2.16)+.56*swing
    bell.material.emissiveIntensity=.105+smooth(32,0,d)*.192+1.08*velocity
  }
 }
}
