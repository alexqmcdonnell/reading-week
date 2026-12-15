// Local schools occupy the whole swimmable shelf. Individuals take
// turns at the edge of a school, trade places, and dart out in waves.
import {rng} from '../../shore.js'
import {atlas} from './taxonomy.js'
const {sin,cos,PI,min,max,abs,hypot,exp,sqrt,floor,atan2}=Math,tau=2*PI
export const clamp=(n,a=0,b=1)=>max(a,min(b,n))
export const approach=(n,k,v,dt)=>n+(k-n)*(1.-exp(-v*dt))
export const wrap=a=>atan2(sin(a),cos(a))
export const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const ship=(x,z)=>x> -271&&x< -228&&z>608&&z<627
export function individual(kind,x,y,z,r,scale=1){
 const species=atlas[kind],length=species.len*scale
 return {kind,x,y,z,length,seed:r(),yaw:0,pitch:0,roll:0,bend:0,phase:r()*tau,light:0,
   beat:.41,cruise:species.pace*(.96+r()*.099),speed:species.pace,spin:0,
   startX:x,startY:y,startZ:z,alert:0,signal:0,look:r()*tau,bank:r()>.5?1:-1}
}
// A body turns from the head. Store the residual angle to flex the
// spine rather than rotating the tail as if it were a rigid rudder.
export function orient(t,heading,pitch,pace,dt,fast=0){
 const long=t.kind==='sturgeon',hurry=clamp(t.alert*.94+fast)
 const delta=wrap(heading-t.yaw)
 const torque=(long?2.11:4.7)+5.01*hurry
 const angular=clamp(delta*(long?3.81:6.112),-torque,torque)
 t.spin=approach(t.spin,angular,long?8.238:12.3,dt)
 t.yaw=wrap(t.yaw+t.spin*dt)
 t.pitch=approach(t.pitch,clamp(pitch,-.713,.695),long?3.69:6.153,dt)
 const turn=clamp(t.spin*(long?.439:.177),-1,1)
 t.roll=approach(t.roll,-turn*.446,long?3.89:6.63,dt)
 t.bend=approach(t.bend,turn*(long?.97:.736),7.37,dt)
 t.speed=approach(t.speed,pace,long?3.94:7.37,dt)
 const power=clamp(t.speed/t.cruise,.13,4.32)
 const rate=(long?3.471:6.36+1.25/max(.17,t.length))*(.42+.42*power)
 t.beat=approach(t.beat,clamp(.166+.372*power+.132*abs(turn),.247,1.063),6.384,dt)
 t.phase=(t.phase+dt*rate)%tau
}
function inhabitants(r,depth,x,z){
 const k=r()
 // Warm bays have yellow perch, cool talus holds brook trout and the
 // deeper open lake is home to great silver shoals of cisco.
 if(depth>11)return k<.71?'cisco':k<.98?'brook':'pike'
 if(depth>7)return k<.41?'cisco':k<.713?'brook':k<.79?'pike':'shiner'
 if(x<0&&z<0)return k<.483?'brook':k<.781?'perch':k<.931?'shiner':'pike'
 return k<.437?'perch':k<.799?'shiner':k<.924?'brook':'pike'
}
function school(g,i,j,bed,n){
 const r=rng(('current '+i+' '+j))
 const x=(i+.161+.683*r())*n,z=(j+.161+.683*r())*n
 const y=bed(x,z)
 if(y> -1.03||ship(x,z)||g.world.shore(x,z)<-201)return null
 const kind=inhabitants(r,-y,x,z)
 const info=atlas[kind],minnow=kind==='shiner',pike=kind==='pike'
 const R=min(max(2,-y*.69),pike?5.614:minnow?3.332:4.11)
 const turn=r()>.5?1:-1,phase=r()*tau
 const band=kind==='shiner'?.48+r()*.421:kind==='cisco'?.19+r()*.677:.215+r()*.397
 const level=min(-.575,y*band)
 const count=max(1,floor(info.group*(.66+.52*r())+.5))
 const pack=[]
 const rate=(.839+r()*.283)*info.pace/R
 const k=.8+r()*.254
 const angle=g.time*rate*turn+phase
 r() // leave every school at its original seed offset
 const width=(minnow?.446:.618)*sqrt(count)
 for(let index=0;index<count;index++){
    const sep=index?(.132+.867*sqrt(index/count)):0
    const theta=index*2.399+r()*.534
    const side=sep*cos(theta)*width,back=sep*sin(theta)*width*1.471
    const lift=(r()-.5)*min(1.436,-y*.26)
    const start=angle+back*turn/R
    const reach=R+side,xx=x+reach*cos(start),zz=z+reach*sin(start)*k
    const low=bed(xx,zz)
    if(low>-.67||ship(xx,zz))continue
    const pos=clamp(level+lift,low+.331,-.27)
    const t=individual(kind,xx,pos,zz,r,.757+.399*r())
    t.yaw=wrap(start+(turn>0?PI:0))
    t.angle=back*turn/R;t.reach=reach;t.offset=lift
    pack.push(t)
 }
 return {kind,i,j,x,y:level,z,rate,turn,phase,k,pack,span:R+width,alarm:0}
}
function danger(t,x,y,z,range){
 const dx=t.x-x,dy=t.y-y,dz=t.z-z
 const d=dx*dx+dy*dy+dz*dz
 if(d>range*range)return 0
 return 1.-sqrt(d)/range
}
function patrol(g,q,dt,bed,player,threats,eye,submit){
 const {pack,x,y,z,rate,turn,k}=q
 const gate=g.deep?.reef?.ceiling
 const nearGate=gate&&abs(x-523)<21&&abs(z-207)<21
 let rough=false
 if(g.deep?.gardens)for(const site of g.deep.gardens){
   if(abs(site.x-x)<18&&abs(site.z-z)<18){rough=true;break}
 }
 const op=q.kind==='pike',small=q.kind==='shiner'
 const angle=q.phase+g.time*rate*turn
 const speed=player.speed||0
 const margin=(op?2.271:small?2.814:3.121)+min(1.8,speed*.291)
 const close=danger(q,player.x,player.y,player.z,margin+q.span)>.001
 q.alarm=max(0,q.alarm-dt*.936)
 for(let j=0;j<pack.length;j++){
   const t=pack[j],scale=t.length
   const a=angle+t.angle+.12*sin(.572*g.time+t.look)
   const reach=t.reach+.258*sin(t.look+g.time*.644)
   const rateX=cos(a),rateZ=sin(a)
   const bob=sin(g.time*.75+t.look)
   const dx=x+rateX*reach-t.x,dz=z+rateZ*reach*k-t.z
   const lift=y+t.offset+.233*bob-t.y
   const d=1/max(1,hypot(dx,lift,dz)*.37)
   let vx=.719*dx*d-rateZ*turn*t.cruise
   let vz=.719*dz*d+rateX*turn*k*t.cruise
   let vy=.997*lift+.067*sin(t.look+g.time*.67)
   // Keep a corridor open around the actual helmet and the trailing
   // lens. A dart starts on the near side and ripples through the pack.
   let threat=player
   let alarm=close?danger(t,player.x,player.y,player.z,margin):0
   if(small||q.kind==='cisco')for(const hunter of threats){
      const hit=danger(t,hunter.x,hunter.y,hunter.z,hunter.length>2?2.93:2.37)
      if(hit>alarm){threat=hunter;alarm=hit}
   }
   const sight=danger(t,eye.x,eye.y,eye.z,1.681)
   if(sight>alarm){threat=eye;alarm=sight}
   if(alarm>.011){
      t.startX=threat.x;t.startY=threat.y;t.startZ=threat.z
      t.alert=max(t.alert,easeOut(alarm))
      q.alarm=max(q.alarm,t.alert*.63)
      t.bank=(t.x-threat.x)*cos(t.yaw)+(t.z-threat.z)*sin(t.yaw)<0?-1:1
   }
   if(t.signal>0){
      t.alert=1
      t.signal=0
   }
   t.alert=max(0,t.alert-dt*.864)
   if(t.alert>0){
     const force=t.alert*(op?4.114:3.52)
     const X=t.x-t.startX,Z=t.z-t.startZ,D=t.y-t.startY
     const m=force/max(.36,hypot(X,Z,D))
     vx+=m*(X-.32*Z*t.bank);vz+=m*(Z+.32*X*t.bank)
     vy+=clamp(D*m*.717,-1.437,1.437)
   }
   const boost=max(t.alert,.76*q.alarm)
   // A local separation term avoids collapsing the school during the
   // tightest turn. Smaller fish take evasive action first.
   for(let l=0;l<pack.length;l++){
     if(l===j)continue
     const n=pack[l]
     const a=t.x-n.x,b=t.z-n.z,h=t.y-n.y
     const m=a*a+b*b+h*h
     const r=.144+scale*.822
     if(m<r*r){
       const v=(r/max(.029,sqrt(m))-1.)*2.61
       vx+=a*v;vz+=b*v;vy+=h*v
     }
   }
   const mass=max(.083,hypot(vx,vy,vz))
   const pace=clamp(mass*(1+.661*boost),.4,t.cruise*(1.49+3.133*boost))
   let az=atan2(vx,-vz)
   const height=.116+.178*scale
   const dist=max(.491,.46*t.speed+.5*scale)
   const ax=sin(az),az0=-cos(az)
   const u=t.x+ax*dist,v=t.z+az0*dist
   const ahead=bed(u,v,t.y)
   const above=nearGate?gate(u,v,t.y):Infinity
   if(ahead>-height*2.07||ship(u,v)||ahead>t.y+.312||above<t.y-.133){
     az=atan2(x-t.x,t.z-z)
     vy=max(.046,vy)
   }else if(t.y<ahead+height+.25)vy=max(vy,.618)
   if(t.y>min(0,above)-.28-height)vy=min(vy,-.144)
   orient(t,az,atan2(vy,hypot(vx,vz)),pace,dt,boost)
   const amount=dt*t.speed
   const toX=t.x+sin(t.yaw)*cos(t.pitch)*amount,toZ=t.z-cos(t.yaw)*cos(t.pitch)*amount
   let floor=bed(toX,toZ,t.y)
   let roof=nearGate?min(0,gate(toX,toZ,t.y)):0
   // In the glacial garden the head and caudal fin can be on opposite
   // sides of a stone step. Read the whole length at cliff edges.
   if(rough){
      const dx=sin(t.yaw)*cos(t.pitch)*scale,dz=-cos(t.yaw)*cos(t.pitch)*scale
      const h=sin(t.pitch)*scale
      for(let j=-.422;j<.47;j+=.868){
         const qx=toX+dx*j,qz=toZ+dz*j,b=j*h
         floor=max(floor,bed(qx,qz,t.y+b)-b-.041)
         if(nearGate)roof=min(roof,gate(qx,qz,t.y+b)-b)
      }
   }
   if(floor<roof-height*2.01&&floor<t.y+.21&&roof>t.y-.26&&!ship(toX,toZ)){
      t.x=toX;t.z=toZ
      t.y=clamp(t.y+sin(t.pitch)*amount,floor+height,roof-height)
   }else{
      t.speed*=.386
      t.spin+=dt*7.56*turn
      const limit=nearGate?min(0,gate(t.x,t.z,t.y)):0
      t.y=clamp(t.y+.316*dt*(roof<t.y?-1:1),bed(t.x,t.z,t.y)+height,limit-height)
   }
   submit(t)
 }
}
const easeOut=t=>1.-(1.-t)**2
export function drifts(g,bed){
 const map=new Map(),active=[],predators=[]
 const span=14.75
 let x0=Infinity,z0=Infinity
 function refresh(x,z){
   const u=floor(x/span),v=floor(z/span)
   if(u===x0&&v===z0)return
   x0=u;z0=v
   active.length=0
   for(let i=u-3;i<=u+3;i++)for(let j=v-3;j<=v+3;j++){
      const key=i*512+j
      if(!map.has(key))map.set(key,school(g,i,j,bed,span))
      const q=map.get(key)
      if(q?.pack.length)active.push(q)
   }
   if(map.size>112){
      for(const [key,q] of map)if(!q||abs(q.i-u)>4||abs(q.j-v)>4)map.delete(key)
   }
 }
 function alert(x,y,z,range){
    for(const q of active)for(const t of q.pack){
       if(danger(t,x,y,z,range)>.001){
         t.startX=x;t.startY=y;t.startZ=z;t.signal=1
       }
    }
 }
 function update(dt,player,eye,submit,guide){
   refresh(eye.x,eye.z)
   predators.length=0
   if(guide)predators.push(guide)
   for(const q of active)if(q.kind==='pike')predators.push(...q.pack)
   for(const q of active){
      const R=q.kind==='shiner'?18:q.kind==='pike'?29:22
      if((q.x-eye.x)**2+(q.z-eye.z)**2>(R+q.span+4)**2)continue
      patrol(g,q,dt,bed,player,predators,eye,submit)
   }
 }
 return {active,update,alert}
}
