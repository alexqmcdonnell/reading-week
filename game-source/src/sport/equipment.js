// Red tape, rubbed ash, cork grips. The instruments are full scale and
// travel with the palms, including the follow-through after contact.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {pigskin,strip} from './pennants.js'
import {palette as C,clamp} from './fields.js'
const {sin,cos,PI,max,min,sqrt,hypot}=Math,tau=2*PI
function hoop(a){
 a.oval(0,0,0,.119,.119,.119,0xd65b1c,24,15)
 a.ring(0,0,0,.119,.0039,0x39251a,32,4)
 a.at(0,0,0,[0,PI/2,0],()=>a.ring(0,0,0,.119,.0039,0x39251a,32,4))
 for(const k of [-1,1]){
  const seq=[]
  for(let i=0;i<=36;i++){
   const t=i*tau/36,d=.46+.282*sin(2*t)
   seq.push([.119*cos(t)*cos(d),.119*k*sin(d),.119*sin(t)*cos(d)])
  }
  a.pipe(seq,.0036,0x39251a,4)
 }
}
function tennis(a){
 a.oval(0,0,0,.073,.073,.073,0xe0f52f,16,10)
 const seam=[]
 for(let i=0;i<=48;i++){
  const t=i*tau/48,b=.705*sin(t*2)
  seam.push([.073*cos(t)*cos(b),.073*sin(b),.073*sin(t)*cos(b)])
 }
 a.pipe(seam,.004,C.white,5)
}
function baseball(a){
 a.oval(0,0,0,.074,.074,.074,0xf0e5c9,14,11)
 const seam=[]
 for(let i=0;i<=56;i++){
  const t=i*tau/56,b=.826*sin(t*2)
  const point=d=>[.074*cos(t)*cos(b+d),.074*sin(b+d),.074*sin(t)*cos(b+d)]
  seam.push(point(0))
  if(i%2===0)a.rod(point(-.111),point(.102),.0024,C.port,4,.0024,false)
 }
 a.pipe(seam,.002,C.red,5)
}
function soccer(a){
 a.oval(0,0,0,.112,.112,.112,C.cream,19,12)
 const green=0x174844
 for(const s of [-1,1]){
  a.at(0,0,0,[0,0,s<0?PI:0],()=>{
    a.rod([0,.104,0],[0,.114,0],.039,C.night,5,.034)
    for(let k=0;k<5;k++){
     const theta=tau*k/5+.16+s*.164
     const x=sin(theta),z=cos(theta)
     a.rod([.086*x,.043,.086*z],[.102*x,.051,.102*z],.047,green,5,.033)
     const seam=[]
     for(let j=0;j<7;j++){
       const phi=.22+j*.124
       seam.push([.112*x*sin(phi),.112*cos(phi),.112*z*sin(phi)])
     }
     a.pipe(seam,.0021,C.red,4)
    }
  })
 }
}
// The borrowed rink bell hangs in the soccer goal during Three Post.
function chime(a){
 a.section(0,0,0,0x9e4b13,[[-.184,.345],[-.176,.309],[-.052,.211],[.164,.186],[.242,0]],18)
 a.section(0,0,0,0xffad17,[[-.18,.351],[-.123,.35],[-.081,.288],[.028,.246],[.153,.233],[.216,.212],[.266,.16],[.289,.038]],22)
 a.section(0,0,0,C.cream,[[-.115,.35],[-.092,.326],[.112,.239],[.137,.238]],22)
 a.section(0,0,0,C.port,[[.014,.261],[.109,.246]],22)
 a.rod([0,.257,0],[0,.347,0],.061,C.night)
 a.rod([0,.188,0],[0,-.261,0],.039,C.wood)
 a.oval(0,-.263,0,.091,.093,.091,C.night,12,7)
 a.block(0,.326,0,.253,.072,.096,C.red,.026)
 a.oval(0,.074,.249,.041,.041,.013,C.cream,8,4)
}
function hockey(a){
 a.section(0,0,0,0xe55419,[[-.041,0],[-.041,.107],[-.036,.113],[.036,.113],[.041,.109],[.041,0]],18)
 a.section(0,0,0,C.night,[[-.022,.115],[.023,.115]],18)
 a.section(0,.04,0,C.cream,[[.002,.068],[.003,.085]],14)
 a.rod([0,.038,0],[0,.045,0],.035,C.gold,8,.032)
}
function stick(a){
 const start=[-.159,1.193,-.252],bottom=[.388,.088,-.874]
 a.rod(start,bottom,.023,0xc08e53,7,.022)
 const point=t=>start.map((p,j)=>p+(bottom[j]-p)*t)
 for(const r of [[-.05,.108,C.port],[.258,.305,C.cream],[.465,.49,C.port],[.833,.982,C.night]]){
  a.rod(point(r[0]),point(r[1]),.026,r[2],7,.026,true)
 }
 a.pipe([[.383,.141,-.841],[.385,.073,-.889],[.348,.058,-.929],[.134,.067,-1.113],[.052,.09,-1.172]],.036,C.night,6)
 a.pipe([[.361,.078,-.922],[.297,.071,-.981]],.038,C.cream,6)
}
function bat(a){
 a.section(0,0,0,C.wood,[[-.146,0],[-.144,.025],[-.123,.027],[-.115,.014],[.224,.015],[.513,.035],[.731,.042],[.758,.031],[.76,0]],14)
 for(let i=0;i<10;i++){
  const y=-.114+i*.018
  a.section(0,0,0,i===1?C.sea:C.night,[[y,.017],[y+.017,.017]],10)
 }
 a.section(0,0,0,C.red,[[.526,.038],[.662,.041]],14)
 a.rod([0,.636,-.022],[0,.636,-.042],.011,C.cream,9)
}
function racket(a){
 const line=C.gold
 a.section(0,0,0,C.night,[[-.081,0],[-.074,.023],[.109,.019],[.164,.014]],10)
 for(const k of [-1,1])a.pipe([[0,.11,0],[.012*k,.153,0],[k*.116,.264,0]],.013,C.spruce,6)
 const seq=[]
 for(let j=0;j<=38;j++)seq.push([.159*cos(j*tau/38),.405+.212*sin(j*tau/38),0])
 a.pipe(seq,.014,C.port,7)
 for(let i=-5;i<=5;i++){
  const t=i/6,d=sqrt(1-t*t)
  a.rod([t*.155,.405-.211*d,0],[t*.155,.405+.211*d,0],.0028,line,4,.0028,false)
  a.rod([-.155*d,.405+t*.209,.001],[.155*d,.405+t*.209,.001],.0025,C.cream,4,.0025,false)
 }
}
function gander(a){
 // A plywood goose on training wheels, a coach's favourite free-kick wall.
 a.block(0,.063,0,.691,.114,.456,C.sea)
 for(const x of [-.298,.298]){
   a.ring(x,.071,-.161,.064,.026,C.night,11,5)
   a.rod([x,.12,-.008],[x*.46,.687,0],.034,C.gold,6,.031)
   a.block(x*.81,.904,.02,.216,.84,.143,C.wood,.04,8)
   a.block(x*.79,.963,.044,.21,.773,.145,C.port,.03,8)
 }
 a.oval(0,.842,0,.362,.552,.093,C.cream,12,9)
 a.oval(0,1.016,.048,.349,.353,.093,C.port,12,8)
 a.rod([0,.989,.109],[0,.989,.162],.097,C.gold,7,.096,true)
 a.oval(0,1.364,0,.127,.337,.113,C.ink)
 a.oval(-.042,1.612,0,.201,.174,.142,C.night)
 a.oval(-.045,1.574,.119,.119,.062,.027,C.white)
 a.oval(.007,1.666,.133,.023,.024,.011,C.white)
 a.rod([-.131,1.592,.082],[-.392,1.582,.131],.061,C.gold,6,.031,true)
 a.section(-.046,1.649,.011,C.red,[[0,.194],[.102,.183],[.18,.069],[.184,0]],12)
 a.oval(-.069,1.843,0,.071,.057,.063,C.cream)
}
function pads(a){
 // White canvas with two bands of rescue orange lets the keeper read
 // as a different role even from the far end of the floor.
 for(const d of [-1,1]){
  const x=d*.155
  a.block(x,.314,-.171,.278,.594,.116,C.cream,.045,10)
  for(let i=0;i<4;i++)a.block(x,.186+i*.124,-.214,.257,.084,.052,C.white,.017)
  for(const j of [.078,.491])a.block(x,j,-.248,.238,.059,.032,C.red,.006)
  a.block(x,.079,-.313,.264,.133,.174,C.cream)
  a.block(x,.099,-.416,.253,.057,.045,C.night)
 }
 a.rod([.443,1.264,-.178],[.292,.117,-.614],.023,C.wood,6,.029,true)
 a.rod([.339,.416,-.497],[.283,.072,-.626],.044,C.cream,6,.06,true)
 a.block(.057,.074,-.684,.492,.123,.073,C.night,.027)
 a.block(-.373,1.161,-.324,.226,.281,.164,C.sea,.037)
 a.block(-.386,1.147,-.414,.195,.117,.063,C.beige)
 a.block(.416,1.142,-.239,.178,.223,.104,C.cream)
}
const supplies={hoops:hoop,tennis,soccer,baseball,hockey,chime,stick,bat,racket,gander,pads,
 football:pigskin,pennant:strip,awayStrip:a=>strip(a,true)}
function refresh(mat){
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight+=diffuseColor.rgb*.31; \n#include <opaque_fragment>')
 }
 mat.customProgramCacheKey=()=> 'sports-enamel'
}
const up=new T.Vector3(0,1,0),right=new T.Vector3(1,0,0)
const front=new T.Vector3(0,0,1),q=new T.Quaternion(),q2=new T.Quaternion()
function shadow(){
 const a=document.createElement('canvas')
 a.width=a.height=72
 const c=a.getContext('2d'),r=c.createRadialGradient(36,36,2,36,36,36)
 r.addColorStop(0,'rgba(13,20,28,.82)');r.addColorStop(.49,'rgba(17,16,29,.56)');r.addColorStop(1,'rgba(19,20,27,0)')
 c.fillStyle=r;c.fillRect(0,0,72,72)
 return new T.CanvasTexture(a)
}
export function equipment(g){
 const root=new T.Group()
 root.name='Varsity equipment';g.scene.add(root)
 const store={},objects=[],out=new T.Vector3(),temp=new T.Object3D(),ink=new T.Color()
 const enamel=new T.MeshLambertMaterial({vertexColors:true})
 refresh(enamel)
 function piece(id,k=''){
  const key=id+k
  if(!store[key]){
    if(!store['geo-'+id]){
      const sculpt=new Sculpt()
      supplies[id](sculpt)
      store['geo-'+id]=sculpt.finish()
    }
    const o=new T.Mesh(store['geo-'+id],enamel)
    o.castShadow=o.receiveShadow=true;o.name='West Field · '+id
    root.add(o);store[key]=o;objects.push(o)
  }
  const o=store[key]
  o.visible=true
  return o
 }
 const disc=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadow(),transparent:true,depthWrite:false}))
 disc.renderOrder=10;disc.rotation.x=-PI*.5
 root.add(disc)
 const feet=new T.InstancedMesh(disc.geometry,disc.material.clone(),12)
 feet.frustumCulled=false;feet.material.opacity=.442;feet.renderOrder=6;root.add(feet)
 function set(geo,n){
   const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({transparent:true,opacity:.88,depthWrite:false,side:T.DoubleSide,toneMapped:false}),n)
   m.frustumCulled=false;m.material.forceSinglePass=true;m.renderOrder=7
   m.count=0;root.add(m)
   return m
 }
 const beads=set(new T.IcosahedronGeometry(1,0),125),hoops=set(new T.RingGeometry(.882,1,36),36)
 const patch=set(new T.CylinderGeometry(.5,.5,1,7),36)
 function instance(m,col){
  temp.updateMatrix()
  m.setMatrixAt(m.count,temp.matrix);m.setColorAt(m.count++,ink.set(col))
 }
 let area=null
 function begin(f){
  area=f
  root.visible=!!f
  disc.visible=false
  for(const o of objects)o.visible=false
  beads.count=hoops.count=patch.count=feet.count=0
 }
 function body(q){
  if(q.hidden||feet.count>=12)return
  area.xyz(q.u,.022,q.v,temp.position)
  const size=1.033+clamp(q.h)*.307
  temp.scale.set(size,size*.786,1)
  temp.rotation.set(-PI/2,-area.yaw,0,'YXZ');temp.updateMatrix()
  feet.setMatrixAt(feet.count++,temp.matrix)
 }
 function finish(){
  feet.visible=feet.count>0
  if(feet.visible)feet.instanceMatrix.needsUpdate=true
  for(const o of [beads,hoops,patch]){
    o.visible=o.count>0
    if(o.visible){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
  }
 }
 function ball(b,id=area.id,distant=false){
   if(b.hidden)return
   const o=piece(id)
   area.xyz(b.u,b.h,b.v,o.position)
   if(id==='football')o.rotation.set(b.pitch||0,-area.yaw-(b.heading||0),b.angle||0,'YXZ')
   else o.rotation.set(b.angle||0,area.yaw+(b.angle||0)*.13,id==='hockey'?0:.54)
   o.scale.setScalar(b.scale||1)
   const size=2.96*b.r+.077+.11*Math.min(2,b.h)
   if(!distant){
     disc.visible=true
     area.xyz(b.u,.021,b.v,disc.position)
     disc.scale.setScalar(size)
     disc.material.opacity=.79-clamp(b.h*.12,0,.43)
   }else if(feet.count<12){
     area.xyz(b.u,.023,b.v,temp.position)
     temp.rotation.set(-PI/2,0,0)
     temp.scale.setScalar(size)
     temp.updateMatrix();feet.setMatrixAt(feet.count++,temp.matrix)
   }
   if(id==='tennis'||id==='baseball'){
     const d=o.position.distanceTo(g.camera.position)
     const m=clamp(d*(g.touch?.0094:.006),.077,.239)
     o.scale.setScalar(m/.074)
   }else{
     // Preserve the ball's silhouette on the far side of a pitch.
     const d=o.position.distanceTo(g.camera.position)
     o.scale.multiplyScalar(clamp(d*(g.touch?.0098:.0082)/b.r,1,1.73))
   }
 }
 // Sample the last tenth of a second, rather than extrapolating a
 // line from velocity. A deflection off glass or the boards stays sharp.
 const tracks=new WeakMap()
 function wake(b,ink=C.cream){
   let path=tracks.get(b)
   if(!path){path=[];tracks.set(b,path)}
   const t=g.time
   if(path.length&&t===path.at(-1).t)return
   while(path.length&&t-path[0].t>.139)path.shift()
   const prev=path.at(-1)
   if(prev){
     const len=hypot(b.u-prev.u,b.v-prev.v,b.h-prev.h)
     if(len>(t-prev.t)*67+.216)path.length=0
   }
   path.push({u:b.u,v:b.v,h:b.h,t})
   const speed=hypot(b.du,b.dv,b.dh)
   const weight=clamp((speed-2.61)/10.6)
   if(weight<.01)return
   let last=b,since=t
   for(let k=path.length-2;k>=0;k--){
     const a=path[k]
     if(since-a.t<.015&&k>0)continue
     if(hypot(last.u-a.u,last.v-a.v,last.h-a.h)<.028)continue
     const width=.093*(1.-(t-a.t)/.16)*weight
     line(last.u,last.h,last.v,a.u,a.h,a.v,width,ink)
     since=a.t;last=a
   }
 }
 function gear(body,type,key='',grip=[0,0,0],tilt=[0,0,0]){
   const hand=piece(type,key)
   const scale=body.scale||1
   area.xyz(body.u,body.h,body.v,out)
   q.setFromAxisAngle(up,-(area.yaw+body.angle))
   hand.scale.setScalar(scale)
   hand.position.fromArray(grip).multiplyScalar(scale).applyQuaternion(q).add(out)
   hand.rotation.set(tilt[0],tilt[1],tilt[2],'YXZ')
   hand.quaternion.premultiply(q)
   return hand
 }
 function dot(u,h,v,r,col=C.cream){
   area.xyz(u,h,v,temp.position)
   temp.scale.setScalar(r);temp.quaternion.identity();instance(beads,col)
 }
 function ring(u,h,v,r,col=C.gold,vertical=false){
   area.xyz(u,h,v,temp.position)
   temp.scale.setScalar(r)
   temp.rotation.set(vertical?0:-PI*.5,-area.yaw,0,'YXZ')
   instance(hoops,col)
 }
 function line(ua,ha,va,ub,hb,vb,r,col=C.cream){
   const a=area.xyz(ua,ha,va,temp.position)
   area.xyz(ub,hb,vb,out).sub(a)
   temp.scale.set(r,out.length(),r)
   a.addScaledVector(out,.5)
   temp.quaternion.setFromUnitVectors(up,out.normalize())
   instance(patch,col)
 }
 // Contrasting inner and outer rims preserve the target when the
 // colour behind it changes from pitch to mesh, sky or autumn leaves.
 function accent(u,h,v,r,col=C.gold,vertical=false){
   const y=vertical?h:h+.003,z=vertical?v-.003:v
   ring(u,h,v,1.113*r,C.ink,vertical)
   ring(u,h,v,.842*r,C.ink,vertical)
   ring(u,y,z,r,col,vertical)
 }
 function pennant(u,h,v,r,col=C.gold){
   const t=r*(.6+.26*sin(4*g.time))
   for(const k of [-1,1]){
     line(u,h+t,v,u+k*r*.59,h+t+r*.533,v,.325*r,C.ink)
     line(u,h+t,v-.109*r,u+k*r*.57,h+t+r*.52,v-.121*r,.19*r,col)
   }
 }
 function target(u,h,v,r,col=C.gold,vertical=false){
  ring(u,h,v,r,col,vertical)
  ring(u,h+.005,v,r*.682,col,vertical)
  dot(u,h,v,r*.139,col)
 }
 return {piece,body,begin,finish,area(f){area=f},gear,ball,wake,dot,line,ring,target,accent,pennant,root}
}
