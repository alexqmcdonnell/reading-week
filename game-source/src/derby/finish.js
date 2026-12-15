// Shared between every race. Only the painted stripes live at their sites.
// A big club balloon makes the line legible from either approach. A thin
// paper tape gives way to the very first bicycle. Everyone gets a shower.
import * as T from '../vendor/three.module.js'
import {Sculpt,random} from '../actors/sculpt.js'
import {clamp,mix,smooth} from '../shore.js'
import {branch} from './chime.js'
const {sin,cos,hypot,PI,min,max,abs,atan2,sqrt}=Math
const gold=0xfac348,red=0xbd322c,cream=0xfff3ca,cedar=0x0d4430
const tau=2*PI

function balloon(){
 const rigging=new Sculpt()
 // A rope high above both sides of the lane carries a few small flags.
 for(const side of [-1,1]){
   const pt=t=>[side*5.43*(1-t),5.96+4.53*t,0]
   rigging.rod(pt(0),pt(1),.022,0xcb9b57,6)
   for(let i=1;i<=9;i++){
    const [x,y,z]=pt(i/11)
    rigging.at(x,y,z,[0,0,side*.22],()=>{
      rigging.section(0,0,0,[cedar,cream,red,gold][i%4],[
       [-.401,.003,.026,.127,-side*.10],[-.22,.069,.028,.042],[-.02,.136,.027],[-.014,.013,.026]
      ],6,4)
    })
   }
   // Two small tied bunches at the posts.
   for(let j=0;j<3;j++){
    const x=side*(5.014+j*.498),y=6.63+(j%2)*.52
    const z=cos(j*2)*.23
    rigging.rod(pt(0),[x,y-.44,z],.013,cream,5)
    rigging.oval(x,y,z,.315,.409,.299,[cream,red,gold][j],10)
    rigging.oval(x-.115,y+.232,z+.137,.049,.095,.071,cream,7)
   }
   // The winners' laurel is a cast acorn in the club's autumn colours.
   for(let i=0;i<4;i++){
    const y=.71+i*.271
    rigging.rod([side*5.43,y,0],[side*5.43,y+.267,0],.105,i%2?gold:cream,8)
   }
 }
 const root=new T.Group(),pivot=new T.Group()
 pivot.position.y=10.48
 const rope=new T.Mesh(rigging.finish(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 root.add(rope,pivot)
 // The balloon is cut into 16 gores. Four rows of chequerboard are sewn
 // into its widest circumference, so the mark reads all the way around.
 const skin=new Sculpt(),slices=20
 const rows=[[0,.08],[.14,.20],[.22,.18],[.48,.48],[.82,.91],[1.45,1.464],[2.1,1.846],
   [2.58,2.036],[3.12,2.085],[3.68,2.046],[4.22,1.823],[4.39,1.71],[4.86,1.284],[5.27,.536],[5.341,.14],[5.35,.002]]
 for(let i=0;i<slices;i++)for(let j=0;j<rows.length-1;j++){
   const colour=j<2||j===5||j===10||j===14?gold:
    j<6||j>10?i%2?red:0xe34834:(i+j)%2?cedar:cream
   const ref=skin.v.length/3
   const first=rows[j],last=rows[j+1]
   const t=atan2(first[1]-last[1],last[0]-first[0])
   for(const u of [0,1]){
    for(const [y,r] of [first,last]){
     const a=(i+u)*tau/slices
     skin.pt(r*sin(a),y,r*cos(a),sin(a)*cos(t),sin(t),cos(a)*cos(t),colour)
    }
   }
   skin.index.push(ref,ref+2,ref+1,ref+1,ref+2,ref+3)
 }
 const balloon=new T.Mesh(skin.finish(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.49}))
 pivot.add(balloon)
 return {root,tick(t){
   pivot.rotation.z=.045*sin(.83*t)+.073*cos(.493*t)
   pivot.rotation.x=.041*sin(1.131*t)+.083
   balloon.rotation.y=.141*sin(t*.46)
 }}
}

// Two halves of the finish tape start pressed together. Integrate along
// the paper, from each support, so the strip curls without stretching.
function ribbon(){
 const geo=new T.BufferGeometry(),pos=[],colour=[],faces=[]
 const tint=[cream,red,cream].map(c=>new T.Color(c)),n=18
 for(let i=0;i<2;i++){
  const base=pos.length/3
  for(let j=0;j<=n;j++)for(let k=0;k<3;k++){
   pos.push(0,0,0)
   const c=tint[k]
   colour.push(c.r,c.g,c.b)
   if(j===n||k===2)continue
   const a=base+j*3+k
   faces.push(a,a+1,a+3,a+1,a+4,a+3)
  }
 }
 const points=new T.Float32BufferAttribute(pos,3)
 points.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',points)
 geo.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 geo.setIndex(faces)
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,1.3,0),8.1)
 const cloth=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true}))
 const tab=new T.Group()
 tab.add(cloth)
 let cut=0,split=0,direction=1
 function tear(at,x,d){
   if(cut)return
   cut=at
   split=clamp(x,-5.28,5.28)
   direction=d
 }
 function ready(){tab.visible=true;cut=0;split=0;cloth.material.opacity=1}
 function tick(time){
   if(!tab.visible)return
   const age=cut?time-cut:0
   if(age>1.62){tab.visible=false;return}
   const pull=smooth(0,.48,age)
   const fly=smooth(.39,1.45,age)
   cloth.material.opacity=smooth(1.61,.88,age)
   let idx=0
   for(const side of [-1,1]){
    let x=side*5.43,z=0
    const step=side*(x-split)/n
    for(let j=0;j<=n;j++){
      const u=j/n
      const curl=pull*(1.184+u*.53+.51*sin(10*(u-age)))+fly*1.06
      if(j){
        x-=side*step*cos(curl)
        z+=direction*step*sin(curl)
      }
      const edge=1-(x/5.43)**2
      const flap=sin(x*2.92+time*3.21)
      const sag=.119*edge*(1-pull)
      const y=1.48+.024*flap-sag+pull*u*(.11+.23*sin(u*8.7-time*14))-1.296*fly*u
      const tilt=flap*.214+pull*1.56*u*sin(time*12+u*7)
      for(const k of [-1,0,1])points.setXYZ(idx++,x,y+k*.076*cos(tilt),z+.025*flap+k*.076*sin(tilt))
    }
   }
   points.needsUpdate=true
 }
 return {root:tab,ready,tear,tick}
}
function looseLeaves(){
 // The paper scraps are folded maple leaves, hand punched from the
 // club's three-colour posters. Camera and bike move among the pieces.
 const outline=[[0,-1.22],[.1,-.77],[.79,-.91],[.69,-.61],[1.24,-.16],[1.01,-.022],[1.042,.5],[.625,.39],
  [.51,.61],[.317,.218],[.39,.91],[.185,.812],[0,1.26]]
 const ring=[...outline,...outline.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
 const pos=[0,0,.177],faces=[]
 for(let i=0;i<ring.length;i++){
   const [x,y]=ring[i]
   pos.push(x,y,abs(x)*.18-.105*y)
   faces.push(0,i+1,(i+1)%ring.length+1)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setIndex(faces)
 geometry.computeVertexNormals()
 const count=112,randomize=random(61783),bits=[]
 const scraps=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide}),count)
 const colours=[gold,cream,0xdc4329,red,cream,0xf5ae18,0xec6b21,0xffcf42].map(c=>new T.Color(c))
 for(let i=0;i<count;i++){
   const a=2*PI*randomize()
   scraps.setColorAt(i,colours[i%colours.length])
   bits.push({side:i%2?1:-1,a,dx:2.01*randomize()+.34,dy:randomize()*6.182+1.6,
    dz:randomize()*8.27-4.33,lift:.831+randomize()*1.37,scale:randomize()*.068+.031,w:randomize()*14+4})
 }
 scraps.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scraps.boundingSphere=new T.Sphere(new T.Vector3(0,2.6,0),21)
 scraps.visible=false
 const pose=new T.Object3D()
 let start=0,x=0,y=0,forward=1,fade=1
 function burst(t,left,h,d,still){
   x=left;y=h;start=t;forward=d;fade=still?.68:1
   scraps.count=still?38:count
   scraps.visible=true
 }
 function tick(time){
   if(!scraps.visible)return
   const t=time-start
   if(t>1.75){scraps.visible=false;return}
   for(let i=0;i<scraps.count;i++){
    const o=bits[i]
    const {side,dx,dy,dz,lift,a,w,scale}=o
    const drag=t/(1+t*.462)
    const flap=sin(a+t*w)
    const u=mix(x,x+side*.864,.9)+side*dx*drag+.271*flap
    const v=y+lift+t*dy-t*t*5.36
    const z=drag*(dz+3.95*forward)+.19*cos(t*4+a)
    pose.position.set(u,v,z)
    pose.rotation.set(a+3.19*t,t*w*.77,flap+a+1.2*t)
    pose.scale.setScalar(scale*fade*smooth(-.101,0,t)*smooth(1.71,1.037,t)*smooth(-.05,.224,v-y))
    pose.updateMatrix()
    scraps.setMatrixAt(i,pose.matrix)
   }
   scraps.instanceMatrix.needsUpdate=true
 }
 return {root:scraps,burst,tick}
}
export function finish(g){
 const sky=balloon(),paper=looseLeaves(),tape=ribbon(),bell=branch(g)
 const root=new T.Group()
 root.name='Finish · Loose Leaf Cycling Club'
 root.add(sky.root,paper.root,tape.root)
 let gate,finish
 function show(a){
   gate=a.gate
   finish=a.finish
   gate.add(root)
   gate.visible=true
   root.visible=true
   tape.ready()
   paper.root.visible=false
   bell.show(a)
 }
 function hide(){
   if(gate)gate.visible=false
   root.visible=false
   bell.hide()
 }
 function crossed(who,player,still=false){
   const c=cos(finish.yaw),s=sin(finish.yaw)
   const x=who.x-finish.x,z=who.z-finish.z
   const u=x*c+z*s
   const direction=cos(who.yaw-finish.yaw)>0?-1:1
   tape.tear(g.time,u,direction)
   if(player){
     bell.hide()
     paper.burst(g.time,u,who.y-gate.position.y,direction,still)
     paper.tick(g.time)
     g.sound('cloth',who.x,who.z,.71)
   }
 }
 function tick(q,photo){
   if(!root.visible)return
   const c=g.camera
   sky.tick(g.time)
   bell.tick(q)
   tape.tick(g.time)
   paper.tick(g.time)
   if(photo&&!photo.still&&!g.view.close&&!g.lockCamera){
     // A fleeting head turn to keep the whole bike in the frame.
     // Never take control of the rig or uncouple it from the rider.
     const t=photo.elapsed
     const pulse=smooth(0,.347,t)*smooth(2.013,1.211,t)
     c.rotation.z+=.018*pulse
     c.fov-=pulse*4.36
     c.updateProjectionMatrix()
     c.updateMatrixWorld()
   }
 }
 return {show,hide,crossed,tick}
}
