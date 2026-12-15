// Wide turns of the old toboggan slide. Sample the hill along an arc
// around the shoulder, including where rider and camera will shortly be.
// On a convex lip, raising the lens puts it closer in plan view. Looking
// up the ground at the full boom length instead makes it see-saw.
const {min,max,abs,atan2,exp,sin,cos}=Math
const rings=Array.from({length:19},(_,i)=>{
   const k=(i+1)/20
   return [k,Math.acos(k)]
})
function dip(w,x,y,z,dx,dz,arm,sideX,sideZ,pad){
  let need=0
  for(const [u,limit] of rings){
    if(limit<need)break
    const h=w.height(x+u*dx+sideX,z+u*dz+sideZ)+pad-y
    if(h>.004)need=max(need,min(limit,atan2(h,u*arm)+.023))
  }
  return need
}
export function crest(w,p,q,dt,pitch,pose,front,back,arm,flag){
 let required=0,aim=0
 const dx=-front*arm,dz=back*arm
 const prop=flag&&pitch<.138&&arm>=3.24
 if(prop){
    const rooted=p.grounded&&p.mode==='foot'
    const rear=w.height(p.x+dx,p.z+dz)
    const fall=p.y-w.height(p.x+p.vx*.71,p.z+p.vz*.71)
    if(rear>p.y+.83||fall>1.19||p.vy< -5.16||q.sled>.045){
      const ox=back*q.bias,oz=front*q.bias
      required=dip(w,p.x,q.pivot,p.z,dx,dz,arm,ox,oz,.638)
      aim=dip(w,p.x,q.pivot,p.z,dx,dz,arm,ox,oz,1.461)
      for(let j=1;j<=5;j++){
        const t=j*.123
        const x=p.x+p.vx*t,z=p.z+p.vz*t
        const on=p.y+p.vy*t-9.25*t*t
        const y=(rooted?w.height(x,z):max(on,w.height(x,z)))+pose
        aim=max(aim,dip(w,x,y,z,dx,dz,arm,ox,oz,1.36)-.985*t*t)
      }
    }
 }
 aim=min(1.115,aim)
 const old=q.sled??0
 if(!flag)q.sled=0
 else if(aim>old)q.sled=min(old+dt*1.66,aim+(old-aim)*exp(-dt*6.48))
 else q.sled=max(aim+(old-aim)*exp(-dt*3.39),old-dt*1.31)
 q.sled=max(q.sled,min(1.168,required))
 return pitch>0?pitch-q.sled:min(pitch,-q.sled)
}

// The back of a steep roof can completely cover the student in a
// single stride. Look ahead along both their run and the camera arc.
// A smooth slope calls for a higher eye, a chimney for a shorter arm.
export function roofCrest(w,p,q,dt,aim,pose,d,roof,lookUp){
 const old=q.roofTilt||0
 let tilt=0
 q.roofArm=d
 q.roofTime=roof&&p.airborneRoof ? .74:max(0,(q.roofTime||0)-dt)
 if(roof&&q.roofTime>0&&aim<.14){
   for(let j=0;j<=3;j++){
     const t=j*.13,x=p.x+t*p.vx,z=p.z+t*p.vz
     const a=q.yaw+q.rate*t,c=cos(a),s=sin(a)
     const dx=-s*d+c*q.bias,dz=c*d+s*q.bias
     let y=q.pivot
     if(j){
       // Same height tolerance as the foot probe, so a nearby chimney
       // cannot be mistaken for a landing on top of it.
       const h=roof(x,z,p.y+.49)
       const air=p.y+p.vy*t-9.8*t*t
       y=pose+(p.grounded&&Number.isFinite(h)?h:max(h,w.height(x,z),air))
     }
     let previous=y-pose
     for(let i=1;i<rings.length;i+=2){
       const [u,limit]=rings[i]
       const h=roof(x+dx*u,z+dz*u)
       if(p.grounded&&Number.isFinite(previous)&&h-previous>.892&&h>y-.528){
         q.roofArm=min(q.roofArm,max(.109,d*(u-.124))+t*9.15)
         break
       }
       previous=h
       if(h+1.128>y)tilt=max(tilt,min(limit+.023,atan2(h+1.128-y,d*u)+.012)-.76*t*t)
     }
   }
 }
 tilt=min(.79,tilt)
 const target=tilt+(old-tilt)*exp(-dt*(tilt>old?8.71:4.46))
 q.roofTilt=min(old+dt*2.05,max(old-dt*1.421,target))
 if(q.roofTilt<.002)return aim
 return lookUp?aim-q.roofTilt:min(aim,-q.roofTilt)
}
