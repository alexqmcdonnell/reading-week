import * as T from '../vendor/three.module.js'
import {rng} from '../shore.js'
import {frost} from './shortbread.js'
const {sin,cos,max,min,PI,hypot,sqrt}=Math,tau=2*PI
function piped(kit,b){
 // The icing is a single mutable mesh whose cost is bounded even if a
 // player spends a whole afternoon doodling before the next point.
 const n=b.dots.length*90+2,sides=8
 const g=kit.keep(new T.BufferGeometry())
 const mesh=kit.mesh(g)
 mesh.frustumCulled=false
 const colours=frost.map(([,value])=>new T.Color(value))
 const index=[]
 for(let i=1;i<n;i++)for(let j=0;j<sides;j++){
   const u=i*sides+j,v=i*sides+(j+1)%sides
   index.push(u-sides,u,v,u-sides,v,v-sides)
 }
 g.setIndex(index)
 function channel(name){
   const attribute=new T.BufferAttribute(new Float32Array(n*sides*3),3)
   g.setAttribute(name,attribute)
   attribute.setUsage(T.DynamicDrawUsage)
   return attribute
 }
 const positions=channel('position'),normals=channel('normal'),colors=channel('color')
 let rev=-1
 function refresh(){
   if(rev===b.rev)return
   rev=b.rev
   const a=b.points,m=min(a.length,n)
   g.setDrawRange(0,max(0,(m-1)*sides*6))
   for(let i=0;i<m;i++){
     const p=a[i],lo=a[max(0,i-1)],hi=a[min(m-1,i+1)]
     const u=hi.x-lo.x,v=hi.z-lo.z,len=hypot(u,v)||1
     const c=colours[p.i],r=p.fixed?.023:.015+sin(i*.934)*.0012
     for(let j=0;j<sides;j++){
       const theta=tau*j/sides
       const k=i*sides+j,y=sin(theta),x=-v/len*cos(theta),z=u/len*cos(theta)
       const bright=j===1?1.39:j===2?1.04:.82
       positions.setXYZ(k,p.x+r*x,.084+r*y+i*.000007,p.z+r*z)
       normals.setXYZ(k,x,y,z)
       const sheen=j===1?.129:0
       colors.setXYZ(k,c.r*bright+sheen,c.g*bright+sheen,c.b*bright+sheen)
     }
   }
   for(const a of [positions,normals,colors]){
     if(a.clearUpdateRanges&&a.addUpdateRange){a.clearUpdateRanges();a.addUpdateRange(0,m*sides*3)}
     a.needsUpdate=true
   }
 }
 return refresh
}
function shortbread(c,b){
 const R=rng('roasted flour '+b.title)
 const ring=(x,z,r,fill,stroke=0)=>{
  c.beginPath();c.arc(x,z,r,0,tau)
  if(stroke){c.lineWidth=stroke;c.strokeStyle=fill;c.stroke()}
  else{c.fillStyle=fill;c.fill()}
 }
 const brown=c.createRadialGradient(-72,-76,135,12,16,508)
 brown.addColorStop(0,'#f9c677');brown.addColorStop(.64,'#efae54')
 brown.addColorStop(.82,'#df8a38');brown.addColorStop(.94,'#c36521');brown.addColorStop(1,'#9b3b13')
 c.translate(512,512)
 c.fillStyle=brown;c.fillRect(-512,-512,1024,1024)
 for(let j=0;j<10000;j++){
  const x=R()*1024-512,z=R()*1024-512,r=R()*R()
  ring(x,z,1+r*6,R()<.49?'#ffeba635':'#8a410d21')
 }
 for(let i=0;i<64;i++){
  const t=tau*i/64
  c.save();c.rotate(t)
  c.beginPath();c.ellipse(0,-469,10,23,-.33,0,tau)
  c.lineWidth=6;c.strokeStyle='#ffda765e';c.stroke()
  c.fillStyle='#98501e96';c.fill()
  c.restore()
 }
 ring(0,0,426,'#a24b2361',6);ring(0,-4,439,'#ffe29980',9)
 const f=512/.691
 c.beginPath()
 b.dots.forEach(p=>c.lineTo(f*p.x,f*p.z))
 c.setLineDash([12,16]);c.strokeStyle='#752e29bf';c.lineWidth=5;c.stroke();c.setLineDash([])
 for(const {x,z} of b.dots){
  ring(x*f,z*f,13,'#9c4319')
  ring(x*f-1,z*f-2,10,'#fbd483')
  ring(x*f-3,z*f-4,4,'#ffffff')
 }
}
export function pastryBag(kit,b){
 const {make}=kit
 const R=rng('sugar biscuit')
 make(a=>{
  a.section(0,0,0,0xd58738,[[.015,0],[.018,.665],[.04,.711],[.064,.693],[.069,.68],[.069,0]],64)
  for(let j=0;j<83;j++){
    const t=j*tau/83,k=R()
    a.oval(cos(t)*.693,.051,sin(t)*.693,.012+k*.009,.013,.012+k*.009,0xad5721,6,4)
  }
  for(let j=0;j<24;j++){
    const t=R()*tau
    const r=.736+.051*R(),x=cos(t)*r,z=sin(t)*r
    a.oval(x,.012,z,.004+.007*R(),.005,.01,0xfec669,6,4)
  }
 })
 const sticker=kit.face(1024,1024,true)
 sticker.item.position.y=.072
 sticker.item.scale.set(.691,1,.691)
 shortbread(sticker.ctx,b);sticker.tex.needsUpdate=true
 const pipe=piped(kit,b)
 const tip=make(a=>{
   a.rod([0,.022,0],[.073,.095,.046],.019,0x86999c,10,.044,true)
   a.rod([.064,.087,.04],[.086,.11,.053],.049,0x1b4941,10,.053,true)
   a.rod([.076,.101,.047],[.242,.258,.151],.051,0xffe9bd,12,.089,true)
   a.rod([.219,.237,.136],[.29,.304,.18],.084,0xffecd0,12,.035,true)
   a.rod([.28,.295,.173],[.317,.329,.203],.044,0xa72822,10,.039,true)
   a.rod([.304,.319,.196],[.354,.365,.227],.029,0xfff4dc,9,.065,true)
 })
 const glaze=make(a=>{
  a.oval(0,.009,0,.029,.024,.029,0xffffff,13)
  a.rod([.14,.162,.087],[.19,.21,.117],.072,0xffffff,12,.082,true)
 })
 const tone=kit.keep(new T.MeshBasicMaterial())
 glaze.material=tone
 const star=make(a=>{
   a.oval(0,.004,0,.049,.019,.049,0x9f2e1a,18)
   a.oval(0,.021,0,.039,.022,.039,0xffb90f,19)
   a.oval(-.008,.039,-.009,.011,.004,.012,0xfffdde,9)
   a.at(0,.027,0,[0,0,PI/2],()=>a.ring(0,0,0,.073,.009,0xfff6c5,32,6))
   for(let j=0;j<4;j++){
     a.at(0,.029,0,[0,j*PI/2,0],()=>a.rod([0,0,.082],[0,0,.112],.009,0xffd630,6,.002))
   }
 })
 const dips=[]
 for(let i=0;i<frost.length;i++){
   const cup=make(a=>{
     a.section(0,0,0,0xffedc6,[[0,0],[0,.071],[.042,.079],[.054,.075],[.054,.068],[.041,.067],[.04,0]],18)
     a.oval(0,.05,0,.068,.008,.068,frost[i][1],18,6)
     a.oval(-.029,.059,-.017,.016,.004,.008,0xffe3c7)
   })
   cup.position.set(-.854,.005,(i-2)*.235)
   dips.push(cup)
 }
 const chosen=make(a=>a.at(0,.017,0,[0,0,PI/2],()=>a.ring(0,0,0,.098,.009,0xffd861,23,6)))
 const collect=make(a=>{
   for(let i=0;i<7;i++){
     const t=tau*i/7
     a.rod([cos(t)*.19,0,sin(t)*.19],[cos(t)*.365,.018,sin(t)*.365],.026,0xffdb48,6,.004,true)
   }
 })
 let age=0,last=0
 return function update(e,t,time){
   pipe()
   const target=b.dots[b.index]
   if(last!==b.index){last=b.index;age=time}
   const pulse=min(1,(time-age)*2.85)
   collect.visible=pulse<1&&b.index>1
   if(collect.visible){
     const p=b.dots[b.index-1]
     collect.position.set(p.x,.123,p.z);collect.scale.setScalar(pulse*(1.09-pulse)*1.7)
     collect.rotation.y=pulse*.65
   }
   chosen.position.copy(dips[b.tone].position)
   tone.color.set(frost[b.tone][1])
   star.visible=tip.visible=glaze.visible=!b.finished
   if(!target)return
   const {x,z}=b.cursor
   tip.position.set(x,.083,z)
   glaze.position.copy(tip.position)
   star.position.set(target.x,.09,target.z)
   star.scale.setScalar(.948+.135*sin(time*6.7))
   // Keep the bag clear of the next point, including left-handed turns.
   const reverse=target.x>x&&target.z>z-.08
   tip.rotation.y=glaze.rotation.y=reverse?-1.74:0
 }
}
