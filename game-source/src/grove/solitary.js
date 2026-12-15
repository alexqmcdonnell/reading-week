// The lee of a bare point. Repeated ice and prevailing wind have swept
// all but a few bare ribs from one side of this old eastern white pine.
import * as T from '../vendor/three.module.js'
import {nearTree} from './arbor.js'
import {random} from './leafprint.js'
import {Batch} from './light.js'

const {cos,sin,max,min,hypot,PI}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)
const tau=PI*2
const mix=(a,b,k)=>a.clone().lerp(b,k)
function icePine(w,at){
 const wood=[],sprays=[],rand=random(857132)
 const limb=(p,q,w,v,prio=1)=>wood.push({p,q,w,v,prio})
 const plume=(p,a,d,h,count=1)=>{
   for(let i=0;i<count;i++){
     const off=i===0?0:d*(rand()-.5)*.52
     const width=d*(i?.65+rand()*.29:1)
     const leaf=p.clone().add(V(cos(a)*off,h*(rand()-.45)*.397,sin(a)*off))
     sprays.push({p:leaf,a:a+(rand()-.5)*.61,width,height:h*(.79+rand()*.42),
       lift:.045+rand()*.31,shade:.075+rand()*.267,thin:i>0?1:0})
   }
 }
 function crooked(A,B,t,w,v,prio){
   const m=mix(A,B,t)
   const r=m.distanceTo(A)*.14
   m.x+=r*(rand()-.5);m.y+=r*(rand()-.5);m.z+=r*(rand()-.5)
   const k=(w*(1.-t)+v*t)
   limb(A,m,w,k,prio);limb(m,B,k*1.02,v,prio)
 }
 function trunk(points){
   const out=points.map(q=>V(q[0],q[1],q[2]))
   for(let i=0;i<points.length-1;i++){
     const p=out[i],q=out[i+1]
     const r=points[i][3],end=points[i+1][3]
     limb(p,q,r,end*1.017,2)
     if(i>0&&i%3!==0){
       const side=i*.84
       const u=mix(p,q,.31)
       const v=u.clone().add(V(cos(side)*r*1.37,.09+rand()*.17,sin(side)*r*1.37))
       limb(u,v,r*.49,r*.14)
     }
   }
   return out
 }
 const bole=trunk([
   [0,-.121,.01,.312],[-.075,.442,.066,.257],[.068,1.02,.103,.231],
   [.327,1.41,.078,.206],[.396,2.004,.01,.181],[.534,2.261,-.04,.175],
   [.915,2.94,-.023,.149],[.954,3.347,.073,.129],[1.283,3.829,.147,.122],
   [1.347,4.578,.113,.098],[1.52,4.94,.041,.089],[1.963,5.404,-.079,.067],
   [2.202,5.929,-.197,.051],[2.73,6.333,-.313,.032],[3.4,6.504,-.38,.012]
 ])
 // A pale old snag below the new crown.
 const snag=trunk([[.96,3.23,.09,.113],[.679,3.859,.163,.092],[.303,4.12,.091,.069],
    [.071,4.77,.126,.039],[-.451,5.073,.247,.011]])
 for(let i=1;i<4;i++){
    const p=snag[i]
    const v=p.clone().add(V(-.45*rand()-.36,.56*rand()-.25,rand()-.5))
    const q=v.clone().add(V(-.14,.29,.173))
    crooked(p,v,.52,.042,.018,1)
    limb(v,q,.017,.002,0)
 }
 const c=cos(at.yaw),s=sin(at.yaw)
 function root(u,v,h){
   const y=w.height(at.x+c*u-s*v,at.z+s*u+c*v)-at.y
   return V(u,y+h,v)
 }
 for(let i=0;i<11;i++){
   const a=tau*(i+.34*rand())/11
   const x=cos(a),z=sin(a),spread=.651+rand()*.784
   const b=.22+rand()*.31
   const p=V(.064*x,b,.089*z),q=root(x*.382,z*.41,.154)
   const v=root(x*spread*.73+.09,z*spread*.72-.02,.071)
   const end=root(x*spread+.14,z*spread+.04,-.13)
   limb(p,q,.158,.123,2);limb(q,v,.128,.076,1);limb(v,end,.078,.036,1)
   const s=i%2?1:-1
   limb(q,root(x*.58-z*.34*s,z*.58+x*.34*s,-.099),.076,.026,1)
 }
 // [fork, compass in local XZ, breadth, lift, droop, root diameter,
 //  painted needle plumes]. Bare fingers reach into the weather.
 const arms=[
   [3,.32,1.79,.42,.16,.061,0],[4,-2.19,1.08,.54,.32,.083,0],
   [5,2.65,1.27,.53,.29,.071,0],[5,-.47,2.95,.62,.18,.094,4],
   [6,-1.11,2.61,.631,.11,.086,4],[6,.44,3.3,.62,.23,.095,5],
   [7,1.2,2.83,.68,.38,.091,5],[7,-2.46,2.04,.94,.08,.082,3],
   [8,-.32,4.18,.41,.35,.08,7],[8,.3,4.81,.65,.29,.08,8],
   [9,.97,3.08,.38,.25,.073,6],[9,-1.56,2.17,.55,.23,.068,4],
   [10,.15,3.98,.54,.11,.067,5],[10,2.54,1.79,.61,.19,.067,3],
   [11,-.45,2.94,.53,.06,.059,5],[11,-2.57,1.43,.57,.19,.053,3],
   [12,.79,2.32,.73,.16,.047,5],[12,-1.026,1.81,.38,.179,.046,3],
   [13,.07,2.03,.53,.26,.041,5],[14,-.46,1.23,.472,.106,.028,3]
 ]
 for(const [k,a,d,h,l,r,n] of arms){
   const p=rand()<.43?bole[k]:mix(bole[k-1],bole[k],.743+rand()*.249)
   const dx=cos(a),dz=sin(a),side=rand()<.5?-1:1
   const place=(u,y,b)=>p.clone().add(V(dx*d*u-dz*b,y,dz*d*u+dx*b))
   const stem=place(.347,h*.629+l,side*.071)
   const elbow=place(.71,h*.872-l*.14,-side*.109)
   const tip=place(1,h,side*.07)
   limb(p,stem,r,r*.74);crooked(stem,elbow,.43,r*.78,.47*r,1)
   limb(elbow,tip,.5*r,.011,1)
   if(!n){
      for(let j=0;j<4;j++){
        const t=.33+j*.19
        const u=place(t+.03,h*(.96*t+.31)+(rand()-.5)*.23,(rand()-.5)*.52)
        const q=t<.71?mix(stem,elbow,(t-.32)/.39):mix(elbow,tip,(t-.71)/.29)
        limb(q,u,.026,.008,0)
      }
      continue
   }
   const size=.49+.106*n
   plume(tip,a,size*1.21,size*.617,2)
   for(let j=0;j<n;j++){
      const t=.28+.63*j/n
      const q=t<.71?mix(stem,elbow,(t-.347)/.363):mix(elbow,tip,(t-.71)/.29)
      const sigma=(j%2?1:-1)*(.26+.63*rand())*(1.25-.61*t)
      const u=q.clone().add(V(dx*.364-dz*sigma,.197+.281*rand(),dz*.276+dx*sigma))
      const v=mix(q,u,.53)
      v.y-=.111
      limb(q,v,.028,.018,0);limb(v,u,.019,.006,0)
      const width=size*(.77+.52*rand())
      plume(u,a+.61*sigma,width,width*.707,1+(j%2))
   }
 }
 // One storm pulls the whole crown downwind. The broken ribs and their
 // tips must bend together and maintain a clear, ragged silhouette.
 const bent=new Set()
 function bend(p){
   if(bent.has(p))return
   const t=max(0,p.y-1.16)
   p.x+=t*.132+t*t*.017+max(p.x,0)*min(.31,.197*t)
   p.y+=t*.143-max(0,p.x-4.74)*.145
   bent.add(p)
 }
 for(const b of wood){bend(b.p);bend(b.q)}
 for(const e of sprays){bend(e.p);e.height*=.817;e.width*=.946}
 return {kind:2,variant:1,wood,sprays}
}
export function watchPine(g,mat,depth){
 const w=g.world,s=w.skerries?.[0]
 if(!s)return ()=>{}
 const x=s.x+s.r+.44,z=s.z+1.17
 const at={x,z,y:w.height(x,z)+.04,yaw:1.292}
 const form=icePine(w,at)
 const obj=new Batch(g,nearTree(form,false),mat,1,depth,'The west wind')
 const shade=new T.Color(0x3d7458)
 const scope=new T.Sphere(V(x+1.36,at.y+3.58,z+2.81),7.86)
 const range=g.quality===0?289:507
 return function update(frustum){
    const eye=g.camera.position,d=hypot(eye.x-x,eye.y-at.y,eye.z-z)
    if(d<range&&(d<17||frustum.intersectsSphere(scope))){
      obj.write(x,at.y,z,min(1,(range-d)/28),shade.r,shade.g,shade.b,2,
        cos(at.yaw),sin(at.yaw),1,at.yaw)
    }
    obj.apply()
 }
}
