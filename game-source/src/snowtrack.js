// One small, camera-independent patch of compressed snow. Keep the
// impressions in metres. Come round the corner again and you can still
// see where you crossed the postie and who went after the goose.
import * as T from './vendor/three.module.js'
import {paw} from './fauna/step.js'
const {floor,ceil,sin,cos,hypot,min,max,abs}=Math
export function snowtrack(g){
 const N=512,S=20,buf=new Uint8Array(N*N),span=N/S
 const tex=new T.DataTexture(buf,N,N,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 const center=new T.Vector2()
 const memory=new WeakMap(),marks=new Array(1320),toe=new T.Vector3()
 let made=0,draw=0,redraw=0,expires=0
 function print(x,z,yaw,kind,scale){
   const id=made++%marks.length
   const m=marks[id]||(marks[id]={})
   m.x=x;m.z=z;m.c=cos(yaw);m.s=sin(yaw);m.kind=kind;m.t=g.time
   m.depth=scale
 }
 function dab(m){
   const d=max(abs(center.x-m.x),abs(center.y-m.z))
   if(d>12.15)return
   const {s,c}=m,x=m.x*S-.5,z=m.z*S-.5,w=m.depth
   const r=m.kind===1?4:m.kind===2?2:5
   for(let j=ceil(z-r);j<=z+r;j++)for(let i=ceil(x-r);i<=x+r;i++){
     const q=(i-x)*c+(j-z)*s,t=(i-x)*s-(j-z)*c
     let v=0
     if(m.kind===2)v=min(1,1.33-abs(q))*(1-.25*abs(t))
     else if(m.kind===1){
       // Three long toes with a faint triangle of webbing.
       const a=abs(q)
       if(t< -1.55||t>2.26||a>2.27)continue
       v=max(.0,1.-min(a,abs(a-.67*(t+1.44))))*.67
       if(t<1.44&&a<.65*(t+1.44))v+=.34
     }else if(m.kind===3){
       // The two halves of a cloven hoof narrow toward the tip.
       const a=abs(q)
       v=min(1,2.31-a-.15*t,t+2.88,2.82-t,1.48*a+.12)
       if(t>.61)v-=max(0,(a+t-2.5)*.68)
     }else if(m.kind===4){
       // Fox pads, small and round, with the heels overlapping.
       v=max(1.28-hypot(q,t+.34),.98-hypot(abs(q)-.57,t-.86))
     }else if(m.kind===5){
       // A long impression from each hind foot of a hare.
       v=min(1,1.57-hypot(q,t*.54))
     }else{
       // Round toe, gap in the middle and a narrow heel.
       const h=t<-.83
       v=h?min(1,1.85-abs(q),t+3.55,-t-.42):min(1,1.96-abs(q),3.77-t,t+1.22)
       if(!h)v-=max(0,(abs(t)+abs(q)-3.08)*.83)
     }
     if(v<=.0)continue
     const k=(j&511)*N+(i&511)
     buf[k]=max(buf[k],min(255,w*v))
   }
 }
 function stamp(n,bird=false){
   if(!n||n.y<.09||n.grounded===false||n.mode==='seat'||abs(n.y-g.world.height(n.x,n.z))>.26){if(n)memory.delete(n);return}
   const bike=n.mode==='bike'||!bird&&n.slide>.22
   const yaw=n.yaw||0,c=cos(yaw),s=sin(yaw)
   const x=n.x-(bike?.58*s:0),z=n.z+(bike?.58*c:0)
   let prev=memory.get(n)
   if(!prev||g.time-prev.at>.39||bike!==prev.bike){
     memory.set(n,prev={x,z,side:1,bike,phase:-1,at:g.time})
   }
   const dx=x-prev.x,dz=z-prev.z,d=hypot(dx,dz)
   prev.at=g.time
   if(d>4){prev.x=x;prev.z=z;return}
   if(bike){
     if(d<.054)return
     const steps=ceil(d/.069)
     for(let i=1;i<=steps;i++)print(prev.x+dx*i/steps,prev.z+dz*i/steps,yaw,2,214)
   }else if(n===g.player){
     const phase=n.stride<Math.PI?1:0
     if(prev.phase===phase)return
     prev.phase=phase
     const lead=phase?1:-1
     g.shoeAnchor(n,lead,toe)
     print(toe.x,toe.z,yaw+.062*lead,0,244)
   }else{
     if(d<(bird?.35:.73))return
     prev.side*=-1
     const step=prev.side*(bird?.095:.123)
     print(x+c*step,z+s*step,yaw+step,bird?1:0,bird?175:152)
   }
   prev.x=x;prev.z=z
 }
 const foot={}
 function animal(n){
   const x=n.x,z=n.z,c=cos(n.yaw),s=sin(n.yaw),big=n.kind==='moose'
   if(n.jump>.04)return
   let prev=memory.get(n)
   if(!prev||g.time-prev.at>2.1)memory.set(n,prev={x:1e5,z:1e5,at:0})
   prev.at=g.time
   if(n.kind==='hare'){
     if(hypot(prev.x-x,prev.z-z)<.323)return
     // The hind feet pass the fore feet through the air. The two front
     // prints end up behind them in a little line, not side by side.
     for(const side of [-1,1]){
       const a=.091*side*n.scale,b=(.197+.064*side)*n.scale
       print(x+c*a,z+s*a,n.yaw+side*.099,5,154)
       print(x+c*a*.32-b*s,z+s*a*.32+b*c,n.yaw,4,117)
     }
     prev.x=x;prev.z=z
     return
   }
   // Feet stay planted through each stance. Match the same gait even
   // when the animal is behind the player and hasn't drawn its rig.
   for(let i=0;i<4;i++){
     paw(n,i,foot)
     const leg=prev[i]??={x:1e5,z:1e5,up:true}
     if(foot.up>.048){leg.up=true;continue}
     const f=foot.p-(big?.036:.021)
     const X=x+(c*foot.x-f*s)*n.scale,Z=z+(s*foot.x+f*c)*n.scale
     const d2=(leg.x-X)**2+(leg.z-Z)**2
     if(d2<(leg.up?.0036:big?.071:.027))continue
     print(X,Z,n.yaw+foot.x*.26,big?3:4,big?211:163)
     leg.x=X;leg.z=Z;leg.up=false
   }
 }
 function advance(){
   const p=g.player,t=g.time
   if(g.season.winter<.12||g.menu){
     if(draw){buf.fill(0);tex.needsUpdate=true;draw=0;made=0}
     return
   }
   stamp(p)
   if(g.life){
     for(const n of g.life.nearby)if(abs(n.x-p.x)<13&&abs(n.z-p.z)<13)stamp(n)
     for(const b of g.life.geese)if(abs(b.x-p.x)<13&&abs(b.z-p.z)<13)stamp(b,true)
   }
   const woods=g.grove?.wildlife?.woodlot?.recent
   if(woods)for(const n of woods)if(abs(n.x-p.x)<13&&abs(n.z-p.z)<13)animal(n)
   if(t<redraw&&abs(center.x-p.x)<2.4&&abs(center.y-p.z)<2.4)return
   const move=abs(center.x-p.x)>1.58||abs(center.y-p.z)>1.58
   if(move||t>expires||made-draw>marks.length||draw%marks.length+(made-draw)>=marks.length){
     buf.fill(0)
     center.set(p.x,p.z)
     draw=max(0,made-marks.length)
     expires=t+2.8
   }else if(draw===made)return
   for(;draw<made;draw++){
     const m=marks[draw%marks.length]
     if(m.t+72>t)dab(m)
   }
   tex.needsUpdate=true
   redraw=t+(g.quality===0?.087:.049)
 }
 return {advance,tex,center,count:()=>made,span}
}

