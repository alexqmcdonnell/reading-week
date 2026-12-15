// The Commerce students have been swapping picnic provisions for dry
// socks since 1891. There is no seat. The post consists of one parcel,
// three party balloons, a little bell and lots of twine.
import * as T from '../vendor/three.module.js'
import {setup} from '../food/cart.js'
import {arms,forest,tan} from '../college/arms.js'
import {basket,brass,cream,red,pine,walnut,oatmeal} from './crafts.js'
const {sin,cos,min,max,PI,sqrt,hypot}=Math
const kites=[[0,.217,.389,.315],[-.319,.077,.05,.305],[.311,-.044,.028,.284]]
const colours=[pine,red,0xf0b233]
export function balloons(g,from){
 const root=new T.Group(),kit=setup(root)
 root.name='The Fair Share • '+from
 const source=from==='union'
 const twine=new T.Group()
 root.add(twine)
 const tone=source?pine:0x944229
 const hamper=kit.make(a=>{
   // Two shoes of the beam fold into one double hamper.
   for(const s of [-1,1]){
     for(const t of [-1,1])a.rod([s*.291,.16,t*.079],[s*.107,.634,t*.049],.009,oatmeal)
   }
   a.block(0,.017,0,.654,.046,.263,tone,.011)
   a.block(0,.097,0,.112,.181,.232,tone,.014)
   for(const z of [-1,1]){
     a.oval(0,.112,z*.121,.037,.037,.018,brass,9)
   }
   for(const s of [-1,1])a.block(s*.244,.079,0,.026,.161,.265,oatmeal,.004)
   a.rod([-.121,.63,0],[.121,.63,0],.021,brass,10,.019,true)
   a.rod([0,.614,0],[0,.792,0],.011,oatmeal)
   a.section(0,.461,0,brass,[[0,.068],[.014,.072],[.04,.041],[.087,.035],[.089,0]],12)
   a.oval(0,.458,0,.021,.017,.021,walnut)
   a.rod([0,.55,0],[0,.629,0],.007,brass)
 })
 kit.make(a=>{
   for(const [i,[x,y,z,r]] of kites.entries()){
     const hue=colours[(i+(source?0:1))%3]
     const h=1.301+y
     a.rod([0,.759,0],[x,h-r*1.117,z],.007,cream)
     a.section(x,h,z,hue,[[-1.27,.093],[-1.13,.316],[-1.02,.521],[-.751,.796],
      [-.491,.927],[0,1],[.362,.96],[.622,.842],[.856,.628],[.96,.399],[1.034,0]].map(([u,v])=>[u*r,v*r]),22)
     a.at(x-r*.471,h+r*.551,z+r*.784,[-.56,-.49,-.11],()=>{
       a.oval(0,0,0,.023,.051,.013,cream,10,6)
       a.oval(-.009,-.083,0,.009,.014,.009,cream,7,4)
     })
     a.section(x,h-r*1.302,z,hue,[[-.037,.038],[.046,.018],[.094,.061]],10)
     a.oval(x,h-.011-r*1.25,z,.034,.017,.034,brass)
   }
   a.oval(0,.766,0,.047,.054,.047,red)
   for(const s of [-1,1])a.oval(s*.082,.772,0,.071,.062,.033,red)
 },twine)
 const {ctx:c,tex,item}=kit.face(256,256,true)
 c.fillStyle=forest;c.fillRect(0,0,256,256)
 c.strokeStyle=tan;c.lineWidth=10;c.beginPath();c.arc(128,128,122,0,2*PI);c.stroke()
 arms(c,128,128,191,'trade');tex.needsUpdate=true
 // Fit the woven seal to the curve, including the upper edge.
 const vertices=item.geometry.attributes.position
 for(let i=0;i<vertices.count;i++){
   const r=hypot(vertices.getX(i),vertices.getZ(i))*.455
   vertices.setY(i,-.315*(1-sqrt(max(.001,1-r*r)))/.146)
 }
 item.position.set(0,1.518,.714)
 item.scale.setScalar(.146);item.rotation.x=PI/2
 twine.add(item)
 // A receipt and its carbon copies climb on the little column of air.
 const geometry=kit.geo(a=>{
   a.block(0,0,0,.182,.015,.094,cream,.004,5)
   a.block(.038,0,0,.018,.02,.095,red,.004,5)
 })
 const slips=new T.InstancedMesh(geometry,kit.mat,21)
 slips.frustumCulled=false
 const pos=new T.Object3D()
 g.scene.add(root,slips)
 root.visible=slips.visible=false
 const loads=new Map()
 let current
 function set(point,ground,u,t,intensity,chime,near,key){
   if(key!==current){
     if(current)loads.get(current).visible=false
     if(!loads.has(key))loads.set(key,kit.make(a=>{
       for(const s of [-1,1])a.at(s*.168,0,0,[0,s*.036,0],()=>basket(a,key,3,true))
     },hamper))
     current=key;loads.get(key).visible=true
   }
   const breath=sin(t*3.73)
   root.position.copy(point)
   root.rotation.set(.031*cos(t*1.873),(source?PI:0)+.722*sin(t*.326),.036*breath)
   root.scale.setScalar(1.36*intensity)
   const pulse=chime*sin(chime*18)
   twine.rotation.z=-.06*breath
   twine.scale.setScalar(1+.017*breath-.046*pulse)
   hamper.rotation.z=.07*sin(t*3.73+.462)+pulse*.1
   root.visible=intensity>0
   slips.visible=near&&u>.027&&u<.979&&point.y-ground>4
   if(!slips.visible)return
   const h=point.y-ground-.541
   for(let j=0;j<slips.count;j++){
     const v=(.161*t+.613*j)%1
     const a=3.819*j+t*2.2+v*2.1
     const r=(.37+sin(j*64)*.29+3.71*(1-v))*(1+.4*chime)
     pos.position.set(point.x+r*sin(a),ground+.24+h*v,point.z+r*cos(a))
     pos.rotation.set(a*.966,2*t+j,a*.21)
     pos.scale.setScalar((1+chime)*min(1,v*7,(1-v)*9))
     pos.updateMatrix();slips.setMatrixAt(j,pos.matrix)
   }
   slips.instanceMatrix.needsUpdate=true
 }
 return {root,set,hide(){root.visible=slips.visible=false}}
}
