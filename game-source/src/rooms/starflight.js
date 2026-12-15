// Twelve geese folded from club stationery. A gust at the window gets
// the brass hoop moving. At night the birds leave their strings.
import * as T from '../vendor/three.module.js'
import {palette} from '../guide.js'
import {Sculpt,PI,tau,sin,cos,clamp,mix} from '../actors/sculpt.js'
import {smooth} from '../shore.js'

const {abs,max,min,exp}=Math
const butter=0xffc353,linen=0xffecc4,pearl=0xfffbdf,navy=0x18283b,stamp=0xff00ff
function shapes(star){
 const a=new Sculpt()
 function fold(A,B,C,c){
   const i=a.v.length/3
   for(const [x,y,z] of [A,B,C])a.pt(x,y,z,0,1,0,c)
   a.index.push(i,i+1,i+2)
 }
 if(star){
   const pt=j=>[sin(j*PI/4)*(j%2?.254:.733),cos(j*PI/4)*(j%2?.246:1),0]
   for(let i=0;i<8;i++)fold([0,0,.151],pt(i),pt(i+1),i%2?butter:pearl)
 }else{
   const keel=[0,-.186,.119],breast=[0,.111,.229],stern=[0,.091,-.449]
   for(const s of [-1,1]){
     const side=[.116*s,.018,-.118],rim=[.266*s,.064,.089],tail=[.251*s,.018,-.361]
     const mid=[.471*s,.188,-.092],tip=[.746*s,.223,-.291]
     fold(keel,breast,side,linen)
     fold(keel,side,stern,pearl)
     fold(side,stern,tail,butter)
     fold(breast,side,rim,pearl)
     fold(side,rim,tail,linen)
     fold(rim,mid,tail,stamp)
     fold(mid,tail,tip,navy)
     fold([.52*s,.172,-.187],[.356*s,.096,-.258],[.391*s,.103,-.198],pearl)
   }
   a.rod([0,-.042,.154],[0,.212,.346],.086,navy,6,.047)
   a.oval(0,.214,.355,.091,.086,.112,navy,8,4)
   for(const s of [-1,1]){
     a.oval(.079*s,.18,.351,.021,.033,.061,pearl,6,4)
     a.oval(.086*s,.222,.379,.015,.016,.019,butter,6,4)
   }
   a.rod([0,.222,.409],[0,.203,.569],.047,butter,5,.008)
   a.rod([0,.054,.212],[0,.111,.247],.092,stamp,7,.093)
 }
 const geo=a.finish()
 for(const k of ['normal','uv','skinWeight','skinIndex'])geo.deleteAttribute(k)
 return geo
}
function flock(){
 return new T.ShaderMaterial({
   vertexColors:true,side:T.DoubleSide,
   vertexShader:`
     attribute float lift;
     varying vec3 tint;
     void main(){
       vec3 p=position;
       p.y+=max(0.,abs(p.x)-.094)*lift;
       float coloured=float(color.r>.91 && color.b>.91 && color.g<.1);
       tint=mix(color,instanceColor,coloured)*(.953+p.y*.21);
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
     }`,
   fragmentShader:`
     varying vec3 tint;
     void main(){
       gl_FragColor=vec4(tint,1.);
       #include <colorspace_fragment>
     }`
 })
}
const tones=Object.entries(palette).map(([key,col])=>({key,c:new T.Color(col)}))
const copper=new T.Color(0xc04b26)
export function constellation(g,root){
 const rods=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(3*196),3).setUsage(T.DynamicDrawUsage)
 rods.setAttribute('position',points)
 const lines=new T.LineSegments(rods,new T.LineBasicMaterial({color:0xffc971,transparent:true,opacity:.746}))
 const birds=new T.InstancedMesh(shapes(false),flock(),18)
 const stars=new T.InstancedMesh(shapes(true),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),52)
 const lift=new T.InstancedBufferAttribute(new Float32Array(18),1).setUsage(T.DynamicDrawUsage)
 birds.geometry.setAttribute('lift',lift)
 const item=new T.Object3D()
 const places=[]
 let count=3,velocity=0,turn=0,score=-1,event
 const X=10.333,Z=-7.756
 root.add(lines,birds,stars)
 for(const m of [lines,birds,stars])m.frustumCulled=false
 function refresh(){
   const xp=g.profile.xp
   const latest=g.receipt?.skill
   if(event===latest&&score===g.receipt?.start)return
   score=g.receipt?.start;event=latest
   places.length=0
   for(const tone of tones)if(xp[tone.key]>0)places.push(tone)
   places.sort((a,b)=>b.key===latest?1:a.key===latest?-1:xp[b.key]-xp[a.key])
   count=max(3,places.length)
 }
 function spin(power){
   velocity=clamp(velocity+power,-8.7,8.7)
 }
 function update(dt,q){
   refresh()
   const t=g.time
   const watch=q&&!q.sleep&&!q.book
   const observe=watch?smooth(0,.942,t-(q.turnAt??q.start)):0
   let j=0,k=0,n=0
   function thread(x,y,z,u,v,w){
     points.setXYZ(j++,x,y,z);points.setXYZ(j++,u,v,w)
   }
   function star(x,y,z,r){
     item.position.set(x,y,z);item.scale.setScalar(r)
     item.quaternion.copy(g.camera.quaternion)
     item.updateMatrix();stars.setMatrixAt(k++,item.matrix)
   }
   function bird(x,y,z,r,a,dye){
     item.position.set(x,y,z);item.scale.setScalar(r)
     item.rotation.set(.056*sin(t*3+n),a,.166*cos(t*2+n))
     item.updateMatrix();birds.setMatrixAt(n,item.matrix)
     birds.setColorAt(n,dye||copper)
     lift.setX(n++,.53*sin(6.09*t+3.23*n))
   }
   if(watch){
     spin((g.input.lookX||0)*4.7)
     q.wound=(q.wound||0)+velocity*dt
     if(abs(q.wound)>tau&&!g.profile.stamps['sky.folded']){
       g.award('sky',10,0,'Migration season','sky.folded')
       g.fx('stars',root.position.x+X,root.position.y+2.39,root.position.z+Z)
       g.sound('ring')
     }
   }
   turn+=velocity*dt;velocity*=exp(-dt*(watch?1.41:4.4))
   const high=3.659-.701*observe
   const a=turn+.319*t
   const r=.738+.129*observe
   const pos=i=>a+i*tau/12
   thread(X,4.58,Z,X,high,Z)
   star(X,high,Z,.109)
   for(let i=0;i<12;i++){
     const h=pos(i),x=X+r*cos(h),z=Z+r*sin(h)
     thread(x,high,z,X+r*cos(pos(i+1)),high,Z+r*sin(pos(i+1)))
     if(i%3===0)thread(x,high,z,X,high+.363,Z)
   }
   for(let i=0;i<12;i++){
     const h=a+tau*(i<count?i/count:(i-count+.27)/(12-count))
     const x=X+r*cos(h),z=Z+r*sin(h),y=high-.439-.113*sin(3*h+i)
     thread(x,high,z,x,y,z)
     if(i<count)bird(x,y,z,.274,-h,places[i]?.c)
     else star(x,y,z,.048+.014*sin(i+t*1.52))
   }
   if(q?.sleep){
     const f=(t-q.start)/q.duration
     let A=0,B=0,C=0
     const m=min(6,count)
     for(let i=0;i<m;i++){
       const u=clamp(f*1.402-.047-i*.083)
       const x=9.726+2.48*u,y=1.073+.66*sin(PI*u)+.047*cos(i*3.25),z=-7.653+.12*sin(t*.774+i)
       const e=sin(PI*u)*(g.player.nap||0)
       if(e>.074){
         bird(x,y,z,e*.254,PI*.511,places[i]?.c)
         star(x,y-.163,z,.044*e)
         if(A)thread(x,y-.163,z,A,B,C)
         A=x;B=y-.163;C=z
         for(let h=0;h<3;h++)star(x-.078*h,y-.157-.056*h,z+.097*h,.017*e)
       }
     }
   }
   birds.count=n;stars.count=k
   rods.setDrawRange(0,j)
   points.needsUpdate=lift.needsUpdate=birds.instanceMatrix.needsUpdate=birds.instanceColor.needsUpdate=stars.instanceMatrix.needsUpdate=true
 }
 return {update,spin}
}
