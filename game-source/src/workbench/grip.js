// The ordinary keyboard and controller actions always work. The gesture
// paths replay those actions, so a phone draft resumes on the same stitch.
import * as T from '../vendor/three.module.js'
import {clamp} from '../shore.js'
import {peg} from './silkscreen.js'
import {outfits} from '../actors/outfits.js'
const {abs,hypot,atan2,cos,sin,min,max,floor,round}=Math
const PI=Math.PI

export function turntable(g,q,kiosk,pick){
 const source=kiosk?.origin,style=kiosk?.style
 const ray=new T.Raycaster(),uv=new T.Vector2()
 const norm=source&&new T.Vector3(-sin(source.yaw),0,cos(source.yaw))
 const plane=source&&new T.Plane(norm,-norm.dot(source))
 const p=new T.Vector3()
 let down,dx
 function point(x,y){
   if(!source)return
   ray.setFromCamera(uv.set(x*2-1,1-y*2),g.camera)
   if(!ray.ray.intersectPlane(plane,p))return
   const h=p.y-source.y,u=(p.x-source.x)*norm.z-(p.z-source.z)*norm.x
   if(h<.063||h>1.853)return
   for(let j=0;j<style.n;j++){
     if(abs(u-peg(style.w,style.n,j))<.374)return (j+(style.start||0))%outfits.length
   }
 }
 return {
   mouse:true,
   key(k){
     if(k==='ArrowLeft'||k==='ArrowRight'){
       pick((q.index+(k==='ArrowLeft'?5:1))%6)
       return true
     }
     if(/^Digit[1-6]$/.test(k)){pick(+k[5]-1);return true}
   },
   touch(x,y,phase){
     if(q.task||q.done||g.activity!==q)return
     if(phase==='start'){down=x;dx=0;return}
     if(down===undefined)return
     if(phase==='move'){
       if(abs(x-down)>.017||dx!==0){
         q.spin=(q.spin??q.angle??0)+(x-down-dx)*5.98
         dx=x-down
       }
       return
     }
     down=undefined
     if(phase==='cancel'||dx||g.time-q.since<.33)return
     const j=point(x,y)
     if(j!==undefined&&abs(x-.5)*g.camera.aspect>.13)pick(j)
     else q.flip=(q.spin??q.angle??0)+PI
   }
 }
}
export function spin(q,input,dt){
 const left=(input?.x||0)*dt*2.86,right=(input?.lookX||0)*1.25
 if(abs(left)+abs(right)>.001){
   q.spin=(q.spin??q.angle??0)+left+right
   q.flip=undefined
 }
 if(q.flip!==undefined){
   const t=q.spin??q.angle??0
   q.spin=t+(q.flip-t)*min(1,dt*9)
   if(abs(q.flip-q.spin)<.002)q.flip=undefined
 }
}
// Position the temporary bench along the aisle, with room in front for
// the partner to stand on the floor and behind for the camera to pull out.
export function aisle(g,s){
 const p=g.player,w=g.world
 if(!w.boom)return s
 let best=-1,target
 const origin=atan2(s.target.x-p.x,p.z-s.target.z)
 for(const offset of [-PI/2,PI/2,PI,-.88,.88,0]){
   const yaw=origin+offset,dx=sin(yaw),dz=-cos(yaw)
   const distance=(d,side=0)=>w.boom(p.x,p.y+1,p.z,p.x+d*dx-side*dz,p.y+1,p.z+d*dz+side*dx,.18)
   const score=min(1.67,distance(1.72))+.62*min(1.08,distance(.702,.838),distance(.702,-.838))+.24*min(.57,distance(-.66))
   if(score<=best)continue
   best=score
   target={x:p.x+dx*1.165,y:p.y+1.026,z:p.z+dz*1.165}
 }
 return target?{...s,target}:s
}
function piece(x,z){
 if(x<-.927||x>.247||abs(z)>.594)return -1
 return (x>-.329?1:0)+(z>0?2:0)
}
function pick(b,index,n){
 for(let i=0;i<n&&b.index!==index;i++)b.act(1)
}
function manual(b,x,z,act){
 if(abs(x)>1.06||abs(z)>.9||b.done)return
 function select(index,n){
   pick(b,index,n)
   act(0)
 }
 switch(b.type){
   case 'mend':
     if(piece(x,z)!==-1)select(piece(x,z),4)
     break
   case 'crest':{
     const k=b.hit(x,z)
     if(k!==undefined)act(k)
     break
   }
   case 'treads':{
     const n=b.blocks.length
     const v=x*n/1.752+(n-1)*.5
     const index=abs(v-b.index-.5)<1?b.index:clamp(floor(v),0,n-2)
     if(abs(z)<.716)select(index,n-1)
     break
   }
   case 'paint':
     if(z>.164)select(clamp(round(x/.453+1.5),0,3),4)
     break
   default:if(abs(x)>.02)act(x>0?1:0)
 }
}
export function tools(g,q,act){
 const b=q.task
 let held
 const level=b.type==='crest'?.061:b.type==='mend'?.094:.15
 return {
   mouse:true,
   key(k){
     if(b.type==='crest'&&(k==='ArrowLeft'||k==='ArrowRight')){
       act((b.index+(k==='ArrowLeft'?-1:1)+b.keys.length)%b.keys.length+2)
       return true
     }
   },
   touch(x,y,phase){
     if(q.done||g.activity!==q)return
     if(phase==='cancel'&&b.drag)b.drag=null
     if(phase==='cancel'){held=null;return}
     const p=q.table?.project(x,y,level)
     if(phase==='start'){
       held=p&&{x:p.x,z:p.z}
       if(b.type==='bell'&&p){manual(b,p.x,p.z,act);held=null}
       if(b.type==='mend'&&p){
         const at=piece(p.x,p.z)
         if(at===-1)return
         const x0=-.329+(at%2-.5)*.549,z0=(floor(at/2)-.5)*.549
         const rim=hypot(p.x-x0,p.z-z0)>.08
         b.drag={at,x:x0,z:z0,rim,last:atan2(p.z-z0,p.x-x0),turn:0,moved:false}
       }
     }else if(b.drag&&held){
       // A drag around the centre turns the cloth in either direction.
       // From the exact middle, sliding one square gives a quarter-turn.
       const d=b.drag
       if(p){
         if(hypot(p.x-held.x,p.z-held.z)>.071)d.moved=true
         if(!d.rim)d.turn=(p.x-held.x)/.494
         else if(hypot(p.x-d.x,p.z-d.z)>.055){
           const angle=atan2(p.z-d.z,p.x-d.x),change=angle-d.last
           d.last=angle
           d.turn+=atan2(sin(change),cos(change))*2/PI
         }
       }
       if(phase!=='end')return
       b.drag=null;held=null
       const wanted=d.moved?round(d.turn):1,turns=(wanted%4+4)%4
       if(!p||!turns)return
       pick(b,d.at,4)
       act(0,{turns,snap:d.moved?wanted-d.turn:1})
     }else if(phase==='end'&&held){
       if(p&&hypot(p.x-held.x,p.z-held.z)<.263)manual(b,held.x,held.z,act)
       held=null
     }
   }
 }
}
