// The Foundry's rejected test castings. Students walking round the
// cottages turn them into music on the way to the Sock Exchange.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../fieldwork/art.js'
import {flatten} from './grass.js'
import {rounds} from '../jubilee/song.js'
const {hypot,sin,cos,PI,atan2,min,max}=Math
// Foot bridges between existing nodes. The two gardens aren't at the
// same height. Wind up to the pines above Seven, not over the retaining
// bank behind Nine. Farther east, cut the corner on the way to coffee.
export const lanes=[
 [[-127.74900717283363,22.281820211698765],[-127.5,16],[-126.7,9.5],[-124.3,6.08],[-117-1/3,8/3]],
 [[-102,8],[-102.2,12.3],[-105.4,23.27],[-105.4,30],[-104.25,40.75]],
 [[-82-5/9,12+4/9],[-80,15.8],[-80.1,19.4],[-81.25,22]],
 [[20.25,16],[15.3,18.6],[13.2,21.7],[14.8,25.44],[16,27]]
]
const len=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
const length=line=>line.reduce((d,v,i)=>d+(i?len(line[i-1],v):0),0)
function point(line,t){
 let d=t*length(line)
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],h=hypot(u-x,v-z)
   if(d<=h||i===line.length-1)return [x+(u-x)*d/h,z+(v-z)*d/h,atan2(u-x,v-z)]
   d-=h
 }
}
const basalt=0x555558,ochre=0xe2a34f,bronze=0x574733,ivory=0xf9e4aa
const enamel=[0x146858,0xb54c35,0x245f74,0x9f4736]
const up=new T.Vector3(0,1,0)
function instrument(w,line,num,m){
 const marks=[],h=w.height,rise=new T.Vector3(),q=new T.Quaternion()
 function onStone(x,z,doit){
   const y=h(x,z)
   rise.set(h(x-.21,z)-h(x+.21,z),.42,h(x,z-.21)-h(x,z+.21)).normalize()
   q.setFromUnitVectors(up,rise)
   m.at(x,y,z,q,doit)
   return y
 }
 const L=length(line)
 const start=(num===3?4:2)/L,end=1-1.88/L
 for(let i=0;i<4;i++){
   const [x,z,yaw]=point(line,start+(end-start)*i/3)
   const y=onStone(x,z,()=>{
     m.rod([0,-.13,0],[0,.034,0],.545,basalt,12,.514,true)
     m.rod([0,.031,0],[0,.061,0],.435,bronze,18,.424,true)
     m.rod([0,.06,0],[0,.067,0],.38,ochre,18,.38,true)
     m.rod([0,.065,0],[0,.074,0],.339,enamel[i],18,.339,true)
     m.at(0,.075,0,[0,yaw,0],()=>{
       // A hole for every note, a tiny bell tongue, four peened rivets.
       for(let k=0;k<=i;k++){
         const u=(k-.5*i)*.105
         m.rod([u,-.002,-.138],[u,.005,-.138],.037,ivory,7,.035,true)
       }
       m.block(0,.002,.023,.094,.012,.233,ivory,.003,7,4)
       m.block(.052,.004,.127,.182,.015,.084,ivory,.004,7,4)
       for(let k=0;k<4;k++){
          const dx=.4*sin(k*PI*.5),dz=.4*cos(k*PI*.5)
          m.rod([dx,-.009,dz],[dx,.004,dz],.017,bronze,6,.015,true)
       }
     })
   })
   marks.push({x,z,y,q:q.clone(),i,due:0,quiet:-1,on:-2})
 }
 // Flat grey shore stones, left then right. Follow the actual grade.
 for(let i=0;i<L;i+=.82){
   let [x,z,yaw]=point(line,i/L)
   const foot=sin(i/.82*PI+1)
   x+=foot*.151*cos(yaw);z-=foot*.151*sin(yaw)
   if(w.path(x,z)<.34||marks.some(m=>hypot(x-m.x,z-m.z)<.86))continue
   onStone(x,z,()=>m.at(0,0,0,[0,yaw+.23*foot,0],()=>{
     m.rod([0,-.106,0],[0,.024,0],.307,foot>0?0xac9376:0x917e6f,7,.298,true)
   }))
 }
 return marks
}
export function alleys(g){
 const p=g.player,m=new Sculpt()
 const rides=lanes.map((line,i)=>{
    flatten(g,line)
    return instrument(g.world,line,i,m)
 })
 const mesh=new T.Mesh(m.finish(),new T.MeshLambertMaterial({vertexColors:true}))
 mesh.name='Cedar Row • Four spare bells'
 g.scene.add(mesh)
 // Only the ink in an activated casting glows.
 const ring=new T.RingGeometry(.337,.383,24).rotateX(-PI*.5)
 const mat=new T.MeshBasicMaterial({color:0xffdc88,transparent:true,opacity:.87,depthWrite:false})
 const circles=new T.InstancedMesh(ring,mat,16)
 circles.frustumCulled=false;circles.visible=false
 g.scene.add(circles)
 const tmp=new T.Object3D()
 let last=-2,near=false
 const heard=g.profile.notes.paving||0
 let mapped=heard
 function update(){
   const t=g.time
   const close=p.x<58&&p.x> -160&&p.z<68&&p.z> -31
   mesh.visible=close
   if(!close){circles.visible=false;near=false;return}
   const tap=g.bellTap
   const sounded=tap?.hand&&tap.time>last&&t-tap.time<.22
   if(sounded)last=tap.time
   const free=p.grounded&&(p.mode==='foot'||p.mode==='bike')&&!g.activity&&!g.cinema&&!p.airborneRoof
   let count=0
   for(let i=0;i<rides.length;i++){
     const r=rides[i]
     const ds=r.map(o=>hypot(p.x-o.x,p.z-o.z))
     if(sounded&&free&&min(...ds)<4.7){
       const reverse=ds[3]<ds[0]
       for(const o of r)o.due=t+.218+.26*(reverse?3-o.i:o.i)
     }
     for(const o of r){
        const d=ds[o.i]
        const stepped=free&&d<.79&&Math.abs(o.y-p.y)<.58
        const echo=o.due&&o.due<=t
        if((stepped&&!o.under||echo&&free)&&t>o.quiet&&near){
           const order=rounds(g.profile.notes.firstPins||[])
           for(const k of [0,1,2,3])if(!order.includes(k))order.push(k)
           g.sound('tinBell',o.x,o.z,stepped?.655:.456,{key:order[o.i]})
           o.on=t;o.quiet=t+.39
           if(stepped&&!(mapped&(1<<i))){
             mapped|=1<<i;g.profile.notes.paving=mapped
           }
        }
        if(echo)o.due=0
        o.under=stepped
        const age=t-o.on
        if(age<.68){
           tmp.position.set(o.x,o.y+.086,o.z)
           tmp.quaternion.copy(o.q)
           tmp.scale.setScalar(1+.67*age)
           tmp.updateMatrix()
           circles.setMatrixAt(count++,tmp.matrix)
        }
     }
   }
   near=true
   circles.count=count;circles.visible=count>0
   if(count)circles.instanceMatrix.needsUpdate=true
 }
 function ink(c,k){
   if(!mapped||k<1.19)return
   c.save()
   c.lineCap='round';c.lineWidth=.58
   for(let i=0;i<lanes.length;i++){
     if(!(mapped&(1<<i)))continue
     c.beginPath()
     for(const [x,z] of lanes[i])c.lineTo(x,z)
     c.strokeStyle='#825438ac';c.stroke()
     c.fillStyle='#ffd380';c.strokeStyle='#71442b';c.lineWidth=.25
     for(const o of rides[i]){
       c.beginPath();c.arc(o.x,o.z,.54,0,PI*2);c.fill();c.stroke()
     }
     c.lineWidth=.58
   }
   c.restore()
 }
 return {ink,update}
}
