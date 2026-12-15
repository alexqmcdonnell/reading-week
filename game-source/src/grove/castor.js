// The night shift at the Faculty of Engineering. Two families make a
// loop from a lodge to an aspen cache and carry cut willow home. A bell
// or sudden boat approach is met with a warning slap and a shallow dive.
import {polar} from '../shore.js'
const {cos,sin,PI,hypot,min,max,exp,floor,atan2}=Math
const ease=t=>(t=min(1,max(0,t)),t*t*(3.-2*t))
const wrap=a=>atan2(sin(a),cos(a))
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const colonies=[-1,167.75]
function engineer(w,degree,index){
 const a=degree*PI/180,sign=index?-1:1
 const [ax,az]=polar(a-.002),[bx,bz]=polar(a+.002)
 const r=hypot(bx-ax,bz-az)/.004
 function node(front,side,job){
   const [x,z]=polar(a+sign*side/r,-front)
   return {x,z,job}
 }
 const house={...node(.24,0),yaw:atan2(bz-az,bx-ax),kind:'lodge',scale:1,base:.012,beat:0,nod:0,look:0,
    pitch:0,bank:0,rise:0,busy:0}
 const points=[
   node(1.98,-.481,'place'),node(2.87,1.74),node(4.21,4.71),node(3.49,6.66),
   node(1.26,7.03,'cut'),node(1.93,5.44),node(3.12,3.61),node(3.04,1.59),
   node(1.98,.481,'place'),node(3.04,-1.79),node(4.53,-5.67),node(2.73,-7.55),
   node(1.23,-7.05,'cut'),node(2.1,-5.11),node(3.15,-3.57),node(3.04,-2.46)
 ]
 const links=[]
 for(let i=0;i<points.length;i++){
   const A=points[(i+15)%16],B=points[i],C=points[(i+1)%16],D=points[(i+2)%16]
   const len=max(.18,gap(B,C))
   const slope=(a,b,c)=>(c-a)*.433
   function axis(a,b,c,d,t){
      const u=t*t,v=u*t
      return b+(c-b)*(3*u-2*v)+slope(a,b,c)*(v-2*u+t)+slope(b,c,d)*(v-u)
   }
   const sample=t=>({x:axis(A.x,B.x,C.x,D.x,t),z:axis(A.z,B.z,C.z,D.z,t)})
   links.push({sample,len,start:B})
 }
 const first=index===1?13:6,pos=links[first].sample(.13)
 const q={house,links,kind:'beaver',scale:index?1:1.083,
   x:pos.x,z:pos.z,y:.18,base:-.072,yaw:atan2(points[first+1].x-pos.x,pos.z-points[first+1].z),
   speed:0,age:index*.72,leg:first,u:.13,pitch:0,bank:0,beat:0,look:0,nod:0,busy:1,wait:0,
   splash:0,rise:0,last:-10,spook:false,carry:true,lastRing:0,turn:0,drops:0,cuts:0}
 w.disc?.(house.x,house.z,1.12,-2,.81,'lodge')
 return q
}
function dive(q,dt,fx,g){
 if(q.splash<=0)return 0
 const t=2.27-q.splash
 q.rise=ease(t/.337)*(1.-ease((t-.337)/.158))
 if(t+dt>=.427&&t<.427){
   const x=q.x-sin(q.yaw)*.436,z=q.z+cos(q.yaw)*.436
   fx?.pop(x,z,1.05);fx?.ring(x,z,1.36,0,6.29,.79,1.39,.078)
   g.sound?.('splash',x,z,.828)
 }
 q.splash=max(0,q.splash-dt)
 return ease((t-.289)/.47)*(1.-ease((t-1.597)/.637))
}
function swim(g,q,dt,p){
 const fx=g.lake?.water
 q.age+=dt
 const d=gap(q,p),r=p.mode==='canoe'?1.91:1.26
 const danger=d<r+min(3.1,.37*(p.speed||0))&&p.y<2.72
 if((danger||q.spook)&&q.age-q.last>6.19&&q.splash<=0){
   q.last=q.age;q.splash=2.27;q.wait=0
 }
 q.spook=false
 const depth=dive(q,dt,fx,g)
 q.speed=0
 if(q.wait>0){
   q.wait=max(0,q.wait-dt)
   if(q.wait<=0){
     q.carry=!q.carry
     if(q.carry)q.cuts++
     else q.drops++
   }
 }else{
   const link=q.links[q.leg]
   const slow=q.splash>1.94?.19:1
   const pace=1.03-.137*sin(.73*q.age)+(q.carry?0:.16)+depth*1.51
   q.u=min(1,q.u+dt*pace*slow/link.len)
   const next=link.sample(q.u),dx=next.x-q.x,dz=next.z-q.z
   const rate=hypot(dx,dz)
   q.turn=rate>.00001?wrap(atan2(dx,-dz)-q.yaw):q.turn
   q.yaw+=q.turn*(1.-exp(-dt*8.2))
   q.speed=dt>0?min(4,rate/dt):0
   q.x=next.x;q.z=next.z
   if(q.u>=1){
     q.u=0;q.leg=(q.leg+1)%q.links.length
     const action=q.links[q.leg].start.job
     if(action&&q.splash<=0&&q.carry===(action==='place')){
       q.wait=action==='place'?1.21:1.65
     }
   }
 }
 q.beat+=dt*(5.34+min(1,q.speed)*2.92)
 q.busy=q.carry?1:-1
 q.look=.144*sin(2.37*q.age)+min(.42,max(-.42,q.turn*.47))
 q.nod=q.wait>.04?.174*sin(q.age*12)-.07:.032*sin(q.beat)
 q.pitch=.037*sin(q.beat*.72)-.44*depth*(q.splash>1.3?1:-1)
 q.bank=.029*sin(q.beat*.41)+q.turn*.073
 q.base=-.074+.018*sin(q.beat*.53)-depth*.467
 q.y=q.base+.232*q.scale
 if(depth<.45){
   if(q.wait<=0)fx?.wash(q,.163,.181,1.21,.646)
   if(q.age-q.lastRing>.974){
      fx?.ring(q.x,q.z,.552,0,6.29,.224,.927,.022);q.lastRing=q.age
   }
 }
}
export function beavers(g,draw,scope){
 const w=g.world
 const sites=w.grid&&w.shore&&!w.groveOnly?colonies.map((a,i)=>engineer(w,a,i)):[]
 function startle(x,z){
   for(const q of sites)if((q.x-x)**2+(q.z-z)**2<13**2)q.spook=true
 }
 function update(dt,p,eye,frustum,visible){
   for(const q of sites){
     const d=gap(q.house,eye)
     if(d>107)continue
     const h=q.house
     scope.center.set(h.x,.39,h.z);scope.radius=2.2
     if(frustum.intersectsSphere(scope))draw.enter(h,ease((105-d)/19))
     if(d>72)continue
     swim(g,q,dt,p)
     const r=hypot(eye.x-q.x,eye.y-q.y,eye.z-q.z)
     const range=g.quality===0?41:62
     scope.center.set(q.x,q.y,q.z);scope.radius=.91
     if(r>=range||!frustum.intersectsSphere(scope))continue
     draw.enter(q,ease((range-r)/9))
     if(q.y>.031)visible.push(q)
   }
 }
 return {sites,startle,update}
}
