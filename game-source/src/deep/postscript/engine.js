// A second pull was the old signal to go ahead. The engine still tries.
import * as T from '../../vendor/three.module.js'
import {Yard,Boards,PI,TAU,cos,sin,min,max,abs,mix,smooth,rng,painted,ink as C} from './foundry.js'
export const shaft=-2.137
function buildPropeller(parent,yard){
 const a=new Yard()
 a.rail([-.109,0,0],[.207,0,0],.258,C.brass,11,.189,true)
 a.oval(-.101,0,0,.196,.201,.201,C.gold,13,8)
 a.ring(-.089,0,0,.239,.024,C.patina,17,4)
 for(let j=0;j<3;j++){
   a.at(0,0,0,[TAU*j/3+.095,0,0],()=>{
     a.at(0,.561,.082,[.244,0,.31],()=>{
       a.oval(0,0,0,.083,.549,.231,C.brass,12,8)
       a.pipe([[-.043,-.239,-.184],[-.026,.093,-.222],[.014,.368,-.169],[.009,.512,-.073]],.012,C.gold,5)
     })
   })
 }
 const m=a.mesh('One more crossing',yard.metal,false)
 m.position.set(-17.32,shaft,0)
 parent.add(m)
 return m
}
function glass(){
 return painted(64,64,c=>{
   const base=c.createRadialGradient(31,32,4,32,32,31)
   base.addColorStop(0,'rgba(255,221,105,.05)')
   base.addColorStop(.52,'rgba(255,232,180,.17)')
   base.addColorStop(.76,'rgba(255,200,105,.89)')
   base.addColorStop(.84,'rgba(255,196,97,.56)')
   base.addColorStop(1,'rgba(255,197,100,0)')
   c.fillStyle=base;c.fillRect(0,0,64,64)
   c.fillStyle='#fff8c1';c.beginPath();c.arc(23,14,5,0,TAU);c.fill()
   c.fillStyle='#fffefa';c.beginPath();c.arc(17,21,2.6,0,TAU);c.fill()
 })
}
// All the plumes are in this one batch. Rotate the little lenses to face
// whichever direction the diver is looking, even directly down a chimney.
function whistles(root,g){
 const rand=rng('Full ahead')
 const list=[]
 function puff(x,y,z,count,start,duration,life,r,dx,dz){
   const n=g.quality===0?Math.ceil(count*.65):count
   for(let j=0;j<n;j++){
      const a=TAU*rand(),f=rand(),scale=.51+.81*f
      list.push({x:x+(.5-rand())*r*.59,y,z:z+(.5-rand())*r*.59,
        start:start+duration*(j+rand())/n,life:life*(1.13-.344*f),r:r*scale,
        dx:dx*(.71+.49*rand()),dz:dz*(.8+.4*rand()),phase:a,spread:.3+.8*rand()})
   }
 }
 puff(10.66,1.034,0,11,.13,1.87,2.29,.047,-.16,.057)
 for(let j=0;j<3;j++){
    // A close succession, then one more answering peep.
    const x=-2.882,h=3.634+.279*j,z=(j-1)*.278
    puff(x,h,z,8,1.54+.391*j,.32,2.29,.067,-.11,(j-1)*.246)
    puff(x,h,z,6,6.07+.142*j,.14,2.434,.074,.01,(j-1)*.184)
 }
 for(const age of [1.327,2.827,6.357]){
    puff(-1.6,5.19,0,14,age,.774,1.4,.137,-.314,.139)
 }
 puff(.931,3.022,-1.373,17,.982,1.096,2.694,.095,1.642,-.487)
 puff(.03,2.36,1.079,21,1.394,1.284,2.381,.087,-1.111,-.69)
 puff(-17.38,-2.09,0,27,2.98,9.39,2.731,.094,-1.68,.167)
 const b=new Boards()
 for(const p of list)b.panel(p.x,p.y,p.z,p.r*2,p.r*2,0,0xffffff)
 const mat=new T.MeshBasicMaterial({map:glass(),side:T.DoubleSide,transparent:true,
   depthWrite:false,vertexColors:true,fog:false,blending:T.AdditiveBlending})
 mat.forceSinglePass=true
 const m=b.mesh('Three notes on the shift whistle',mat)
 m.visible=false;m.frustumCulled=false
 m.renderOrder=3;m.receiveShadow=false
 root.add(m)
 const pos=m.geometry.attributes.position,color=m.geometry.attributes.color
 pos.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage)
 return function update(age){
   if(!(m.visible=age>=.13&&age<15.82))return
   const u=g.camera?.matrixWorld.elements
   const ax=u?u[0]:1,ay=u?u[1]:0,az=u?u[2]:0,bx=u?u[4]:0,by=u?u[5]:1,bz=u?u[6]:0
   let k=0
   for(const q of list){
     const f=(age-q.start)/q.life
     if(f<0||f>1)continue
     const wave=sin(q.phase+f*11.6),curl=cos(q.phase+f*10.9),d=.1+f*.24
     const rise=q.x< -15?3:7.29-q.y
     const x=q.x+q.spread*wave*d+q.dx*(2*f-f*f)
     const y=q.y+rise*(.56*f+.44*f*f)
     const z=q.z+q.spread*curl*d+q.dz*(2*f-f*f)
     const r=q.r*(.771+.436*f+.095*wave)
     const h=r*(1+.148*curl)
     const warm=smooth(.016,.12,f)*(1-smooth(.673,.996,f))
     for(let j=0;j<4;j++){
        const left=j===1||j===2?r:-r,up=j<2?-h:h
        pos.setXYZ(k,x+ax*left+bx*up,y+ay*left+by*up,z+az*left+bz*up)
        color.setXYZ(k,warm,warm*.954,warm*.795);k++
     }
   }
   m.geometry.setDrawRange(0,k*1.5)
   if(!k)return
   for(const a of [pos,color]){a.clearUpdateRanges();a.addUpdateRange(0,k*3);a.needsUpdate=true}
 }
}
export function engine(parent,yard,g){
 const prop=buildPropeller(parent,yard),puffs=whistles(parent,g)
 let omega=0
 return (dt,age)=>{
   const step=min(.1,max(.001,dt||0))
   const want=age>2.28&&age<17.1?smooth(2.28,4.93,age)*(1-smooth(10.76,17.1,age)):0
   omega=mix(omega,want,1-Math.exp(-step*4.45))
   if(omega>.0002){
     const rps=(.89+.176*sin(age*4.21)+.052*sin(age*9.313))*omega
     prop.rotation.x+=rps*step
   }
   puffs(age)
 }
}
