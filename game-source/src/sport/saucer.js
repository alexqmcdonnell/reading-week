// Macintosh, the 149 g loan disc, and the Cider Press sight line.
import * as T from '../vendor/three.module.js'
import {line,oval,round,fill} from '../commons/press.js'
import {silk} from './ribbon.js'
import {Sculpt} from '../actors/sculpt.js'
import {clamp,mix,gap,smooth,relative,flightAt} from './flight.js'
const {hypot,max,min,abs,sin,cos,PI}=Math
const cream=0xfff2c4,gold=0xffbc14,ruby=0xc42624,shell=0xff6717,deep=0x182531,pale=0xfff9ea
export function mould(){
 const d=new Sculpt()
 d.section(0,0,0,shell,[
  [-.014,.112],[-.016,.128],[-.004,.14],[.001,.139],[.011,.106],[.013,.072],[.013,0]
 ],32)
 d.at(0,0,0,[0,0,PI/2],()=>{
   d.ring(.002,0,0,.136,.004,cream,34,5)
   d.ring(.012,0,0,.082,.003,gold,32,5)
   for(let i=0;i<3;i++)d.ring(.012,0,0,.103,.003,deep,9,4,2.093*i,.712)
 })
 d.oval(-.014,.013,0,.034,.004,.041,cream,12,4)
 d.oval(.014,.013,0,.034,.004,.041,cream,12,4)
 d.rod([0,.018,-.031],[.017,.018,-.058],.004,deep)
 d.oval(-.013,.016,-.049,.018,.003,.006,0x305544)
 d.oval(.017,.016,.014,.013,.002,.011,ruby)
 return d.finish()
}
const right=[
 [0,.467,1.267,-.437],[.32,-.267,1.223,-.268],[.56,.231,1.157,-.531],
 [.86,.721,1.244,-.041],[1,.436,.986,.227]
]
const left=[
 [0,-.231,1.062,-.29],[.32,-.556,1.223,.211],[.56,-.659,1.061,.137],
 [.86,-.375,.931,-.213],[1,-.314,.861,-.167]
]
function interpolate(path,t){
 let j=1
 while(j<path.length-1&&t>path[j][0])j++
 const a=path[j-1],b=path[j],u=smooth((t-a[0])/(b[0]-a[0]))
 return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)]
}
export function hands(p,phase,strength,bank=0){
 p.sportPhase=phase;p.sportPose='backhand';p.sportStrength=clamp(strength,.121,1)
 p.holdLeft=interpolate(left,phase)
 p.holdRight=interpolate(right,phase)
 p.holdRight[5]=bank*PI/6*(1-smooth((phase-.56)/.28))
}
export function launchPoint(w,lie){
 return {x:lie.x,y:w.height(lie.x,lie.z)+1.157,z:lie.z}
}
// A tiny version of the enamel target on the approach sign. It stays
// readable through trees without obscuring the actual target.
function targetPrint(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const c=canvas.getContext('2d')
 const ink='#133430',honey='#ffb625',paper='#fffbcd'
 const bg=ink,fg=paper
 const tail=(col,x,y,z)=>{
   c.beginPath();c.moveTo(64-x,y);c.lineTo(64,z);c.lineTo(64+x,y);c.fillStyle=col;c.fill()
 }
 tail(ink,29,92,127)
 oval(c,ink,64,54,54)
 oval(c,bg,64,54,47)
 round(c,honey,64,54,46,5)
 tail(honey,18,96,118)
 c.lineCap='round';c.lineJoin='round'
   line(c,fg,5,64,34,64,85)
   for(let i=-1;i<2;i++)line(c,fg,5,64+18*i,34,64+6*i,59)
   line(c,fg,5,36,60,92,60,84,72,44,72,36,60)
   line(c,honey,9,41,31,87,31)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})
}
export function saucer(g){
 const root=new T.Group(),w=g.world,c=g.camera,p=g.player
 root.name='Cider Press • Loan disc'
 g.scene.add(root);root.visible=false
 const disc=new T.Mesh(mould(),new T.MeshLambertMaterial({vertexColors:true,emissive:0x210a02}))
 disc.castShadow=true;disc.receiveShadow=true;disc.name='Macintosh · 149 g'
 root.add(disc)
 const trail=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
   new T.MeshBasicMaterial({transparent:true,opacity:.843,depthWrite:false,toneMapped:false}),156)
 const halo=new T.InstancedMesh(new T.RingGeometry(.853,1.,44),
   new T.MeshBasicMaterial({transparent:true,opacity:.795,depthWrite:false,side:T.DoubleSide,toneMapped:false}),12)
 const thread=silk(g,root)
 const witness=new T.Mesh(new T.TorusGeometry(.181,.016,6,38),
   new T.MeshBasicMaterial({color:cream,transparent:true,depthWrite:false,toneMapped:false}))
 witness.name='Cider Press • Wrist angle'
 witness.renderOrder=7
 const shadow=new T.Mesh(new T.CircleGeometry(.143,20),
   new T.MeshBasicMaterial({color:0x16101d,opacity:.372,transparent:true,depthWrite:false}))
 trail.frustumCulled=halo.frustumCulled=false
 trail.renderOrder=6;halo.renderOrder=7
 root.add(trail,halo,witness,shadow)
 const marker=new T.Sprite(targetPrint())
 marker.name='Disc golf · sight'
 marker.renderOrder=38;root.add(marker)
 const obj=new T.Object3D(),ink=new T.Color()
 function instance(mesh,x,y,z,r,col,tilt){
   obj.position.set(x,y,z)
   obj.scale.setScalar(r)
   if(tilt===true)obj.rotation.set(-PI*.5,0,0)
   else if(tilt===false)obj.quaternion.copy(c.quaternion)
   else obj.rotation.set(0,0,0)
   obj.updateMatrix()
   mesh.setMatrixAt(mesh.count,obj.matrix)
   mesh.setColorAt(mesh.count,ink.setHex(col))
   mesh.count++
 }
 const dot=(p,r,col)=>instance(trail,p.x,p.y,p.z,r,col)
 const ring=(p,r,col,flat=true)=>instance(halo,p.x,p.y,p.z,r,col,flat)
 function target(row){
   const b=row.basket
   const distance=gap(b,c.position)
   if(distance<8.6)return
   const size=(.31+distance*(c.aspect<1?.044:.052))*smooth((distance-8.6)/4)
   marker.visible=true
   marker.position.set(b.x,b.y+2.67+.673*size,b.z)
   marker.scale.setScalar(size)
 }
 function line(s){
   const shot=s.preview
   if(!shot)return
   thread.show(s)
   // A pale outline shows the same angle as the disc under your thumb.
   // It remains in sight even when your shoulder obscures the throwing hand.
   const power=smooth(Math.abs(s.bank)*6.8)
   if(power>.005&&s.range>2.3){
     const q=flightAt(shot,Math.min(.259,shot.targetTime*.208))
     witness.visible=true
     witness.position.set(q.x,q.y,q.z)
     witness.rotation.set(q.pitch,-q.yaw,q.bank,'YXZ')
     witness.rotateX(-PI*.5)
     witness.material.opacity=.93*power
     witness.scale.setScalar(clamp(gap(q,c.position)*.163,.87,1.54))
   }
   target(s.row)
 }
 function piece(q,t=0){
   disc.visible=true
   disc.position.set(q.x,q.y,q.z)
   disc.rotation.set(q.pitch||0,-(q.yaw||0),q.bank||0,'YXZ')
   disc.rotateY(t)
   const y=w.height(q.x,q.z)
   const d=q.y-y
   if(d>.026&&d<8.2){
     const r=.15
     const n=new T.Vector3(w.height(q.x-r,q.z)-w.height(q.x+r,q.z),r*2,w.height(q.x,q.z-r)-w.height(q.x,q.z+r)).normalize()
     shadow.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n)
     shadow.position.set(q.x,y+.018,q.z)
     shadow.material.opacity=clamp(.34-.075*d,.055,.369)
     shadow.scale.setScalar(1+.219*d)
     shadow.visible=true
   }
 }
 function inHand(s){
   const h=p.holdRight
   if(!h)return
   const hold=1-smooth(p.sportPhase/.206)
   const q=relative(p,p.yaw,h[0]-.101+.178*hold,-h[2]+.093+.036*hold)
   piece({x:q.x,y:p.y+h[1]+.01*hold,z:q.z,yaw:p.yaw,bank:h[5]||0,pitch:.067-.14*hold})
 }
 function jet(s){
   const t=s.progress
   const path=s.shot
   const q=flightAt(path,t)
   piece(q,q.spin)
   if(s.mode==='fly'){
     for(let i=1;i<=19;i++){
       const d=i*.012
       if(t<d)break
       const p=flightAt(path,t-d)
       if(gap(q,p)<.11)continue
       dot(p,.061*(1.-i/21),i%5?cream:gold)
     }
     if(t<path.targetTime-.14)target(s.row)
   }
   if(s.mode==='result'&&s.age<1.83){
     const t=s.age
     const b=s.row.basket
     for(let i=0;i<37;i++){
        const a=i*2.397,h=1.53+2.14*sin(i*.531)+.64*cos(i*2.731)
        const d=.18+(.97+.81*sin(i*4.42))*t
        const x=b.x+cos(a)*d,z=b.z+sin(a)*d
        const y=b.y+1.01+h*t-3.157*t*t+.552*Math.sqrt(t)
        if(y>w.height(x,z)+.13)dot({x,y,z},.029*(1.-clamp((t-.61)*1.09)),i%4===0?0xff7b35:i%3?gold:cream)
     }
   }
 }
 function present(s){
   root.visible=!!s
   if(!s)return
   trail.count=0;halo.count=0
   disc.visible=thread.strip.visible=witness.visible=shadow.visible=marker.visible=false
   switch(s.mode){
     case 'aim':inHand(s);line(s);break
     case 'wind':inHand(s);break
     case 'fly':
     case 'result':
     case 'return':
     case 'fall':jet(s);break
     case 'jog':
     case 'walk':{
       const d=gap(p,s.lie)
       if(!s.fresh)piece({x:s.lie.x,y:s.lie.y+.066,z:s.lie.z})
       // Let the disc itself catch the light. No arrows crossing the grass.
       const t=(g.time*.912)%1
       const view=clamp((d-1.38)/5.4)
       if(view>0){
         const base={x:s.lie.x,y:s.lie.y+.109,z:s.lie.z}
         const size=.289+.666*view*t
         ring(base,size*(1.-smooth((t-.68)/.32)),gold)
         for(let i=0;i<4;i++){
           const j=(t+i*.25)%1,angle=i*3.92
           const pt={x:base.x+.205*cos(angle),y:base.y+.113+j*1.02,z:base.z+.205*sin(angle)}
           dot(pt,(.043+.002*d)*sin(j*PI)*view,i%2?cream:gold)
         }
       }
     }
   }
   for(const batch of [halo,trail]){
     batch.visible=batch.count>0
     if(!batch.visible)continue
     batch.instanceMatrix.needsUpdate=true
     batch.instanceColor.needsUpdate=true
   }
 }
 return {present,root}
}
