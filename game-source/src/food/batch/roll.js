import {clamp,mix} from '../../shore.js'
import {depth,width,radius,deck} from './routes.js'
const {sin,cos,min,max,hypot,abs,exp,sqrt,PI}=Math
const STEP=1/144,gravity=10.36
const xmax=width-radius,zmax=depth-radius
// Resolve all boards in the tray's frame. A rim is a rail with a
// semicircular cap, so you can bank off a log or skim either end.
// No screen-size constants, even for direct play with a finger.
export function launch(p,b){
 p.vy=1.93+b.charge*.766
 p.vx+=b.tx*b.charge*.47;p.vz+=b.tz*b.charge*.47
}
// Both the praline trail and the real piece use the same forces at
// 144 Hz. A preview assumes this tilt is held until the first bounce.
function slide(p,b,dt){
 const ice=b.recipe==='syrup',soup=b.recipe==='soup'
 const tilt=hypot(b.tx,b.tz),air=p.y>.002
 const drag=air?.47:(ice?1.67:soup?3.02:2.31)
 const push=(ice?5.6:soup?7.3:6.22)*(air?.54:1)/max(1,tilt)
 const soften=exp(-dt*(drag+(!air?(1-min(1,tilt))*2.43:0)))
 // The chef stirs the soup. Even at rest the dumpling
 // circles gently in the current. Steering overcomes it.
 const drift=(soup&&!air?1.94:0)*b.route.sign*(1-.83*min(1,tilt))
 p.vx=p.vx*soften+dt*(b.tx*push-drift*p.z)
 p.vz=p.vz*soften+dt*(b.tz*push+drift*p.x)
 const cap=ice?1.97:soup?1.52:1.73
 const brake=min(1,cap/max(.01,hypot(p.vx,p.vz)))
 p.vx*=brake;p.vz*=brake
 p.x+=dt*p.vx;p.z+=dt*p.vz
 if(p.y>0||p.vy>0){
   p.vy-=dt*gravity;p.y+=dt*p.vy
 }
}
function gap2(o,p){
 const t=clamp(((p.x-o.x)*o.dx+(p.z-o.z)*o.dz)*o.inv)
 const dx=p.x-o.x-o.dx*t,dz=p.z-o.z-o.dz*t
 return dx*dx+dz*dz-(radius+o.r)**2
}
export function predict(b,p,show){
 if(b.charge<=0)return
 Object.assign(p,b.piece)
 launch(p,b)
 const {goal,obstacles}=b.route
 for(let j=1;j<80;j++){
   slide(p,b,STEP)
   if(p.y<=0||abs(p.x)>xmax||abs(p.z)>zmax)return
   if(b.caught<3&&p.y<=.107&&hypot(p.x-goal.x,p.z-goal.z)<.159+radius)return
   for(const o of obstacles)if(p.y<=o.h&&gap2(o,p)<0)return
   if(!(j%6))show(p,j/6)
 }
}
export function rolling(b,onPost,onPot,onChime,onStar){
 const {piece:p,route:{obstacles,star,goal,bells},recipe}=b
 const lid={...goal,r:.159,dx:0,dz:0,inv:0,h:.107,kind:'lid'}
 const soup=recipe==='soup'
 let carry=0
 function plane(dt,targetX,targetZ){
   const u=1-exp(-dt*21)
   b.tx=mix(b.tx,targetX,u);b.tz=mix(b.tz,targetZ,u)
   const size=max(1,hypot(b.tx,b.tz))
   const gain=b.motion?.077:.157
   b.roll=-b.tx*gain/size
   b.pitch=b.tz*gain/size
 }
 function grips(){
   const x=cos(b.roll),y=sin(b.roll),u=cos(b.pitch),v=sin(b.pitch)
   // Both cooks dip the tray, then flick it upwards. Raise it
   // slightly on a steep bank so the low edge clears the worktop.
   const pulse=sin(PI*clamp((b.age-b.toss)/.216))
   b.heave=.056*(b.tx*b.tx+b.tz*b.tz)+(b.motion?0:.043*pulse-.018*b.charge)
   for(let i=0;i<2;i++){
     const q=b.grips[i],side=(2*i-1)*.47
     const a=side*y+.073*x
     q.x=side*x-.073*y
     q.y=deck+b.heave+a*u+.767*v
     q.z=-.767*u+a*v
   }
 }
 function knock(nx,nz,d,restore,o){
   p.x+=nx*d;p.z+=nz*d
   const incoming=-(p.vx*nx+p.vz*nz)
   if(incoming<=0)return
   const spring=o?.kind==='spring'
   const kick=spring?max(1.024,incoming*1.21):restore*incoming
   p.vx+=(incoming+kick)*nx;p.vz+=(incoming+kick)*nz
   if(incoming>.33||spring)onPost(o,incoming)
 }
 // A bell on a bumper behaves like a spring cap. Bias the kick
 // towards the incoming line, then away from the edge of the tray.
 // Otherwise a ball in a back corner can bounce on the same lid forever.
 function pop(o){
   const dx=p.vx+b.tx*.45,dz=p.vz+b.tz*.45
   let best=-Infinity,x=0,z=0
   for(let i=0;i<20;i++){
     const a=i*.3141592654,u=cos(a),v=sin(a)
     const reach=soup?.367:.412
     const q=p.x+u*reach+b.tx*.077,r=p.z+v*reach+b.tz*.077
     let gap=min(.097,xmax-abs(q),zmax-abs(r))
     for(const post of obstacles){
       const k=clamp(((q-post.x)*post.dx+(r-post.z)*post.dz)*post.inv)
       const room=hypot(q-post.x-post.dx*k,r-post.z-post.dz*k)-post.r-radius
       gap=min(gap,room)
     }
     if(b.caught<3)gap=min(gap,hypot(q-lid.x,r-lid.z)-lid.r-radius)
     const score=gap*52+u*dx+v*dz
     if(score>best){best=score;x=u;z=v}
   }
   p.y=o.h;p.vx=x*1.675;p.vz=z*1.675;p.vy=1.31
   onPost(o,.861)
 }
 function contact(o,prevY){
   const t=clamp(((p.x-o.x)*o.dx+(p.z-o.z)*o.dz)*o.inv)
   const dx=p.x-o.x-o.dx*t,dz=p.z-o.z-o.dz*t
   const rr=radius+o.r,d2=dx*dx+dz*dz
   if(d2>=rr*rr)return
   const d=sqrt(d2)||.0001
   if(prevY>=o.h-.00001||p.y>o.h){
     // A well-placed hop onto the raised sweet lands on it and rings
     // a fourth chime, even if the marble rolls away before the next tick.
     if(o===star&&d<.146&&!b.bonus)onStar()
     if(p.y<=o.h)pop(o)
     return
   }
   knock(dx/d,dz/d,rr-d,o.kind==='bank'?.57:.71,o)
 }
 function step(dt){
   const speed=hypot(p.vx,p.vz)
   const prevY=p.y
   slide(p,b,dt)
   p.travel+=dt*speed
   if(p.y<0){
     if(p.vy<-.82){onPost(null,-p.vy*.49);p.vy*=-.213}
     else p.vy=0
     p.y=0
   }
   if(p.x>xmax)knock(-1,0,p.x-xmax,.653)
   if(p.x< -xmax)knock(1,0,-xmax-p.x,.653)
   if(p.z>zmax)knock(0,-1,p.z-zmax,.653)
   if(p.z< -zmax)knock(0,1,-zmax-p.z,.653)
   for(const o of obstacles)contact(o,prevY)
   if(b.caught<3)contact(lid,prevY)
   p.x=clamp(p.x,-xmax,xmax);p.z=clamp(p.z,-zmax,zmax)
   if(p.y<.122)for(const q of bells)if(!q.hit&&hypot(p.x-q.x,p.z-q.z)<.144)onChime(q)
   if(b.caught===3&&p.y<.146&&hypot(goal.x-p.x,goal.z-p.z)<.139)onPot()
 }
 function play(dt,x,z){
   carry+=min(dt,.1)
   while(carry+1e-8>=STEP){
     plane(STEP,x,z)
     if(!b.finish)step(STEP)
     carry-=STEP
   }
   grips()
 }
 grips()
 return play
}
