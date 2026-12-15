import * as T from '../../vendor/three.module.js'
import {predict} from './roll.js'
import {radius} from './routes.js'
const {sin,cos,hypot,PI}=Math
const tau=PI*2
const cream=0xfff9d3,gold=0xffcd39,mint=0x66ad75,berry=0xf02828

// One batch of grains. The taffy draws a sticky trail, the little apple
// sheds blossom and the dumpling leaves a wake on the stock.
export function sprinkles(kit,tray,b){
 const {keep}=kit
 const mesh=keep(new T.InstancedMesh(keep(new T.IcosahedronGeometry(1,0)),
   keep(new T.MeshBasicMaterial({toneMapped:false})),112))
 tray.add(mesh)
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const bean=new T.Object3D(),col=new T.Color()
 const trail=Array.from({length:29},()=>({time:-8,x:0,y:0,z:0}))
 const syrup=b.recipe==='syrup',cider=b.recipe==='cider'
 const p=b.piece
 let total=0,start=0,last=-1
 function dot(x,y,z,r,color,sy=1,sz=1,spin=0){
   if(r<=.0015||total>=112)return
   bean.position.set(x,y,z);bean.scale.set(r,r*sy,r*sz)
   bean.rotation.set(0,spin,0);bean.updateMatrix()
   mesh.setMatrixAt(total,bean.matrix)
   mesh.setColorAt(total,col.setHex(color));total++
 }
 function burst(x,z,t,extra=false){
   if(t<0||t>=.58)return
   const n=extra?19:11
   for(let i=0;i<n;i++){
     const a=tau*i/n,d=.046+t*(.245+.106*(i%3))
     const y=.04+t*(.96+.168*(i%4))-2.24*t*t
     if(y<=0)continue
     dot(x+d*sin(a),y,z+d*cos(a),.018*(1-.96*t),i%2?cream:i%4?gold:extra?berry:mint,.94,1.48,a+t*14)
   }
 }
 function crumbs(t){
   if(t-last>.018&&hypot(p.vx,p.vz)>.15&&!b.finish){
     start=(start+1)%trail.length
     const q=trail[start]
     q.time=last=t;q.x=p.x;q.y=p.y;q.z=p.z
   }
   for(let i=0;i<trail.length;i++){
     const q=trail[i],age=t-q.time,f=1-age/.69
     if(f<=0)continue
     const a=i*13.08
     if(syrup){
       dot(q.x,.018+.71*q.y*f,q.z,.029*f,0xd97421,.21)
       dot(q.x+.003,.022+.71*q.y*f,q.z,.017*f,gold,.46)
     }else if(cider){
       dot(q.x+sin(a)*age*.22,.017+.028*sin(age*6)+.72*q.y*f,q.z+cos(a)*age*.19,.014*f,i%3?0xffefe2:0xffb1b5,.5,1.75,i*1.4+t*13)
     }else{
       dot(q.x+sin(a)*age*.142,.017+.037*age+.91*q.y*f,q.z+cos(a)*age*.121,.026*f,i%3?gold:cream,.69)
     }
   }
 }
 const ghost={}
 function sugar(p,j){
   dot(p.x,p.y+radius,p.z,.021*(1-j/15),j%2?cream:gold)
 }
 function bubbles(t){
   const {x,z}=b.route.goal
   const steam=b.finish?t-b.finish:b.open?t-b.open:0
   if(!steam)return
   for(let j=0;j<8;j++){
     const a=tau*j/8,cycle=(steam*1.415+.194*j)%1,d=.089+cycle*.014
     if(steam<cycle*.682)continue
     dot(x+d*sin(a+t),.045+cycle*.217,z+d*cos(a+t),.01+.009*sin(cycle*PI),cream,1.46)
   }
 }
 return t=>{
   total=0
   predict(b,ghost,sugar)
   if(!b.motion){
     for(const q of b.route.bells)if(q.hit)burst(q.x,q.z,t-q.when)
     if(b.bonus)burst(b.route.star.x,b.route.star.z,t-b.bonus,true)
     if(b.finish)burst(b.route.goal.x,b.route.goal.z,t-b.finish-.444,true)
     crumbs(t);bubbles(t)
   }
   mesh.count=total;mesh.visible=!!total
   if(!total)return
   mesh.instanceMatrix.needsUpdate=true
   mesh.instanceColor.needsUpdate=true
 }
}
