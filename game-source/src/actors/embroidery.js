// A 7-by-7 piece of colourwork fits in 49 save characters. Its actual
// stitches follow the two moving scarf panels and the fold at the collar.
import * as T from '../vendor/three.module.js'
import {wrap} from './body.js'
import {Sculpt,PI} from './sculpt.js'
import {core,tail,scarf,cream,brass} from './outfits.js'
import {threads} from '../rooms/samples.js'
export {threads}
export function signature(s){
 return typeof s==='string'&&/^[0-6]{49}$/.test(s)&&/[1-6]/.test(s)?s:null
}
function stitch(a,x,y,z,k,c){
 const b=a.v.length/3
 // Two sloping slips catch the light differently as the scarf turns.
 for(const side of [-1,1]){
   a.pt(x,y-k,z,0,-.19,1,c,.78)
   a.pt(x+k*side,y-k*.337,z,side*.303,.13,1,c,.927)
   a.pt(x+k*side,y+k,z,side*.331,.21,1,c,1)
   a.pt(x,y+k*.564,z+.001,0,.15,1,c,1.181)
 }
 a.index.push(b,b+3,b+2,b,b+2,b+1,b+4,b+5,b+6,b+4,b+6,b+7)
}
function panel(a,word,w){
 const pitch=w/7
 a.block(0,0,-.005,w+.017,w+.016,.009,threads[0],.002,12)
 for(let i=0;i<49;i++){
   if(word[i]==='0')continue
   stitch(a,(i%7-3)*pitch,(3-(i/7|0))*pitch,0,pitch*.459,threads[+word[i]])
 }
 for(const u of [-1,1]){
   const x=u*(w*.5+.005)
   for(let i=0;i<5;i++){
     const k=(i/5-.5)*w
     a.rod([x,k+.002,0],[x,k+.012,0],.0008,cream,4)
   }
 }
}
export function threadDye(word){
 let dominant=1,count=0
 for(let i=1;i<=6;i++){
   const n=word.split(i+'').length-1
   if(n>count){count=n;dominant=i}
 }
 return threads[dominant]
}
function woven(word,bare){
 const a=new Sculpt()
 const dye=threadDye(word)
 if(bare)wrap(a,dye)
 a.joint(tail)
 // The end curls towards negative Z, so the two patches sit on opposite
 // sides of the folded hem. Only the outward face is visible from either side.
 a.at(0,-.077,.017,[.077,0,0],()=>panel(a,word,.093))
 a.at(0,-.077,-.029,[.077,PI,0],()=>panel(a,word,.093))
 a.section(0,-.176,0,dye,[[0,.057,.021],[.012,.057,.021]],9,2.8)
 a.joint(scarf)
 for(let j=0;j<3;j++){
   const z=j===2?.005:.002
   a.section(0,-.174+.022*j,z,j===1?cream:dye,[[0,.061,.021],[.011,.061,.021]],9,3)
 }
 a.joint(core)
 a.at(.008,.429,-.158,[.049,PI,.132],()=>{
   a.block(0,-.016,-.018,.122,.169,.026,dye,.009,12)
   panel(a,word,.091)
   a.block(0,-.067,-.001,.118,.012,.009,cream,.003,8)
   a.block(0,-.082,-.001,.117,.007,.008,brass,.002,8)
   for(let i=-4;i<=4;i++)a.rod([i*.012,-.091,-.005],[i*.012,-.11+.004*(i%2),-.004],.004,dye,5)
 })
 return a.finish()
}
export function embroidery(rig,word,bare=false,near=true){
 const mesh=rig.mesh
 // A friend can wear a copy of the actual knit they were given. The
 // impression stays with this wearer even if the artist changes scarves.
 // A pooled cast member needs no new draw when the scarf is out of sight.
 if(rig.wool){
   rig.wool.visible=near&&word===rig.stitch
   rig.wool.material=mesh.material
 }
 if(!near||!word||word===rig.stitch||!signature(word))return
 rig.stitch=word
 const g=woven(word,bare)
 if(rig.wool){
   rig.wool.visible=true
   rig.wool.geometry.dispose()
   rig.wool.geometry=g
   return
 }
 const detail=rig.wool=new T.SkinnedMesh(g,mesh.material)
 detail.name='Second Hand • colourwork'
 detail.bind(mesh.skeleton,mesh.bindMatrix)
 detail.boundingSphere=mesh.boundingSphere
 detail.receiveShadow=true
 rig.root.add(detail)
}

// A second pair of needles on High Street. Both the palm solver and
// the two sticks share the same moving pivots. The motif on the needles
// is read from the student's own seven rows, just like the collar.
function project(word,left){
 const a=new Sculpt()
 if(left){
   a.at(.143,-.042,-.037,[0,PI,-.207],()=>{
     a.block(0,-.016,-.013,.166,.209,.027,0x245443,.016,12)
     panel(a,word,.135)
     for(let j=0;j<2;j++)a.block(0,-.079-.021*j,.004,.177,.009,.007,j?brass:cream)
     for(let j=0;j<10;j++){
       const x=-.078+.017*j
       a.rod([x,.064,0],[x,.094,-.018],.006,0x245443,5)
     }
   })
   a.pipe([[.222,.019,-.037],[.257,-.079,-.022],[.302,-.162,-.018],
     [.349,-.123,-.019],[.318,-.051,.006],[.303,-.024,.011]],.0039,cream,4)
 }
 const s=left?1:-1
 a.rod([-.09*s,-.031,0],[.266*s,.105,-.021],.0081,0xdab36d,7,.003)
 a.oval(-.093*s,-.032,0,.013,.013,.013,brass,8)
 const shape=a.finish()
 shape.deleteAttribute('skinIndex');shape.deleteAttribute('skinWeight')
 return shape
}
export function knitting(rig,n,t,near){
 const word=near&&n.needlework&&n.chatUntil<t&&!n.umbrella&&!n.holdLeft&&!n.holdRight&&signature(n.needlework)
 if(rig.needles)rig.needles.left.visible=rig.needles.right.visible=!!word
 if(!word)return
 if(!rig.needles){
   const left=new T.Mesh(project(word,true),rig.mesh.material)
   const right=new T.Mesh(project(word,false),rig.mesh.material)
   rig.root.add(left,right)
   rig.needles={left,right,word,one:[0,0,0,1.413,.217,-.47],two:[0,0,0,1.317,-.234,.446],
     dispose(){left.geometry.dispose();right.geometry.dispose()}}
 }
 const frame=rig.needles,{left,right,one,two}=frame
 if(word!==frame.word){
   left.geometry.dispose();left.geometry=project(word,true)
   frame.word=word
 }
 const loop=t*7.22,pause=Math.min(1,Math.max(0,Math.sin(t*.66)+.76))
 const turn=pause*Math.sin(loop),roll=pause*Math.cos(loop)
 left.material=right.material=rig.mesh.material
 left.position.set(-.164+.009*turn,1.253+.011*roll,-.317+.009*roll)
 right.position.set(.154-.021*turn,1.253-.014*roll,-.297-.018*roll)
 right.rotation.z=.121*turn-.134
 left.rotation.z=.069*roll
 left.position.toArray(one);right.position.toArray(two)
 n.holdLeft=one;n.holdRight=two
 return frame
}
