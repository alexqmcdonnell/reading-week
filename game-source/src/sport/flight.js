// The orchard circuit. Targets follow the grade. Each drive is an actual
// simulation, so a downhill skip or the inside of the basket can save it.
const {sin,cos,exp,hypot,max,min,abs,sqrt,PI,ceil,floor,atan2}=Math
const sq=x=>x*x
export const clamp=(x,a=0,b=1)=>max(a,min(x,b))
export const smooth=t=>(t=clamp(t),t*t*(3.-2*t))
export const mix=(a,b,t)=>a+(b-a)*t
export const wrap=a=>atan2(sin(a),cos(a))
export const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const heading=(p,q)=>atan2(q.x-p.x,p.z-q.z)
export const relative=(p,yaw,r,f)=>({x:p.x+r*cos(yaw)+f*sin(yaw),z:p.z+r*sin(yaw)-f*cos(yaw)})
const lines=[
 ['disc1','First Pick',2,-254,172,0xd94629],
 ['disc2','The Switch',3,-317,194,0x268288],
 ['disc3','Long Weekend',4,-229,191.9,0xf1a127]
]
export function fairways(g){
 const w=g.world
 const rows=lines.map(([id,name,par,x,z,tint],i)=>{
   const tee=w.spots?.find(a=>a.id===id)
   if(!tee)return null
   const basket={x,z,y:w.height(x,z)}
   const yaw=heading(tee,basket),length=gap(tee,basket)
   const pad={x:tee.x,z:tee.z,y:w.height(tee.x,tee.z)}
   const sign=relative(tee,yaw,-1.71,.254);sign.y=w.height(sign.x,sign.z)
   return {id,name,par,number:i+1,tint,tee,basket,yaw,length,pad,sign}
 }).filter(Boolean)
 for(let i=0;i<rows.length;i++)rows[i].next=rows[(i+1)%rows.length]
 return rows
}
const step=1/48
const drag=.212
const gravity=9.81
const radius=.137
const damp=(k,t)=>-Math.expm1(-k*t)/k
const along=(k,t)=>(t-damp(k,t))/k
// The disc loses speed to drag. Lift and bank decay with airspeed
// squared. Choose the launch angle from a playable range in metres.
// A wind reading is taken on the tee, so no timing is needed to aim.
function release(start,yaw,range,bank,wind,targetY){
 const d=clamp(range,.36,64),s=sin(yaw),c=cos(yaw)
 // Thirty degrees each way. Tilt continuously diverts lift into
 // lateral force. Preserve the speed of a flat putt at zero roll.
 const roll=clamp(bank,-1,1)*PI/6
 const speed=(3.97+sqrt(d)*2.731)*(1-.224*sq(sin(roll)))
 const time=-Math.log1p(-drag*d/speed)/drag
 const lift=clamp(.062*speed*speed,.31,7.53)
 const side=-2*sin(roll)*min(5.71,lift*.93)
 const vy=(clamp(targetY-start.y,-2.19,2.13)+.5*gravity*sq(time)-lift*along(drag*2,time))/time
 const lateral=-.5*side*damp(drag,time)
 const windX=(wind?.x||0)*.78,windZ=(wind?.z||0)*.78
 return {
   x:start.x,y:start.y,z:start.z,
   vx:s*speed+c*lateral,vy,vz:-c*speed+s*lateral,
   lx:c*side,ly:lift,lz:s*side,windX,windZ,
   time,roll,spin:19.41+.62*speed
 }
}
function treesOnLine(g,p,yaw,range){
 const list=g.grove?.cells
 if(!list)return []
 const a=relative(p,yaw,0,range+12)
 const result=[]
 // Follow the actual row of trees, including the lower birch and cedar
 // collars. A hooked drive can take the long way around a single trunk.
 const x0=floor((min(a.x,p.x)-10)*.1),x1=floor((max(a.x,p.x)+10)*.1)
 const z0=floor((min(a.z,p.z)-10)*.1),z1=floor((max(a.z,p.z)+10)*.1)
 for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
   const cell=list.get(i*512+j)
   if(!cell)continue
   for(const t of cell)result.push(t)
 }
 return result
}
function normal(w,x,z){
 const h=.16
 const dx=w.height(x-h,z)-w.height(x+h,z),dz=w.height(x,z-h)-w.height(x,z+h)
 const scale=1/hypot(dx,h*2,dz)
 return {x:dx*scale,y:h*2*scale,z:dz*scale}
}
function reflect(a,n,loss,bounce){
 const dot=a.vx*n.x+a.vy*n.y+a.vz*n.z
 if(dot>=0)return
 const kick=(1+bounce)*dot
 a.vx=(a.vx-kick*n.x)*loss;a.vz=(a.vz-kick*n.z)*loss
 a.vy=(a.vy-kick*n.y)*loss
}
// Entry time into a finite cylinder. Sampling the endpoint of the
// frame gave flickering good / bad outcomes on the very edge of a rim.
function entry(p,q,b,r,low,high){
 const x=b.x-p.x,z=b.z-p.z,y=p.y-b.y
 const dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y
 const len=dx*dx+dz*dz
 const d=x*x+z*z
 let begin=0,end=1,across=0
 if(len<1e-10){
   if(d>r*r)return null
   across=sqrt(d)
 }else{
   const u=(x*dx+z*dz)/len
   const e=max(0,d-u*u*len)
   if(e>r*r)return null
   const f=sqrt((r*r-e)/len)
   begin=max(0,u-f);end=min(1,u+f)
   across=sqrt(e)
 }
 if(abs(dy)<.00001){
    if(y<low||y>high)return null
 }else{
   const n=(low-y)/dy,m=(high-y)/dy
   begin=max(begin,min(n,m));end=min(end,max(n,m))
 }
 if(begin>end)return null
 return {x:p.x+dx*begin,z:p.z+dz*begin,h:y+dy*begin,across}
}
const dist3=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
function flightPoint(a,t,motion){
 const up=atan2(a.vy,hypot(a.vx,a.vz))
 return {x:a.x,y:a.y,z:a.z,t,yaw:atan2(a.vx,-a.vz),spin:a.spin*t,
    bank:a.roll*motion,pitch:up*.26*motion}
}
function interpolate(a,b,u){
 return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),t:mix(a.t,b.t,u),
    yaw:a.yaw+wrap(b.yaw-a.yaw)*u,spin:mix(a.spin,b.spin,u),bank:mix(a.bank,b.bank,u),pitch:mix(a.pitch,b.pitch,u)}
}
export function flightAt(shot,t){
 const list=shot.points
 if(t<=0)return list[0]
 if(t>=shot.end)return list.at(-1)
 let j=min(list.length-2,floor(t/step))
 while(j>0&&list[j].t>t)j--
 while(j<list.length-2&&list[j+1].t<t)j++
 const a=list[j],b=list[j+1]
 return interpolate(a,b,clamp((t-a.t)/max(.00001,b.t-a.t)))
}
export function flight(g,row,start,yaw,range,bank,wind){
 const w=g.world,b=row.basket
 const desired=relative(start,yaw,0,range)
 const targetY=w.height(desired.x,desired.z)+1.18
 const a=release(start,yaw,range,bank,wind,targetY)
 const points=[flightPoint(a,0,1)],events=[]
 const line=treesOnLine(g,start,yaw,range)
 let flying=1,t=0,bounce=0,scored=false,out=false,cut=false,chain=false,brief=''
 let minR=1e6,miss=0,free=0,stuck=0,rolling=false,safety=0
 let firstGround=null
 const mark=(id,payload,point=a)=>{
    events.push({id,t,x:point.x,y:point.y,z:point.z,payload})
 }
 const hit=(distance,label)=>{
   if(distance>=minR)return
   minR=distance;brief=label
 }
 for(let i=1;i<=step**-1*7;i++){
   const prev=points.at(-1)
   t=i*step
   // Analytic midpoint step keeps the guide and the flight exactly
   // paired, on a slow phone as on a fast desktop.
   if(!rolling){
     const d=exp(-drag*step),ad=damp(drag,step),slow=exp(-2*drag*(t-step))
     const up=along(drag*2,step),br=damp(drag*2,step)
     const ax=flying*a.windX,az=flying*a.windZ
     const f=along(drag,step),bend=flying*slow*ad*.5
     a.x+=a.vx*ad+ax*f+a.lx*bend*ad
     a.z+=a.vz*ad+az*f+a.lz*bend*ad
     a.y+=a.vy*step-.5*gravity*step*step+a.ly*flying*slow*up
     a.vx=d*(a.vx+2*a.lx*bend)+ax*ad;a.vz=d*(a.vz+2*a.lz*bend)+az*ad
     a.vy=a.vy-gravity*step+a.ly*flying*slow*br
   }else{
     const n=normal(w,a.x,a.z)
     a.vx=(a.vx+gravity*n.x*step)*.902
     a.vz=(a.vz+gravity*n.z*step)*.902
     a.x+=a.vx*step;a.z+=a.vz*step
     a.y=w.height(a.x,a.z)+.027;a.vy=0
   }
   const x=a.x,z=a.z
   const speed=hypot(a.vx,a.vz),height=a.y-w.height(x,z)
   // Closest point on the swept segment catches a very fast drive too.
   const dx=x-prev.x,dz=z-prev.z
   const l2=dx*dx+dz*dz
   const u=clamp(((b.x-prev.x)*dx+(b.z-prev.z)*dz)/max(.000001,l2))
   const cx=prev.x+dx*u,cz=prev.z+dz*u,clearance=hypot(cx-b.x,cz-b.z)
   const h=mix(prev.y,a.y,u)-b.y
   if(clearance<minR){
     hit(clearance,h>1.57?'High':h<.83?'Low':clearance>.67?'Wide':'Chains')
     miss=h-1.18
   }
   if(clearance<.679&&t>safety&&h>-.31&&h<2.18){
     const aperture=.364+radius+.083*clamp(1.-speed*.044)
     const body=entry(prev,a,b,aperture,.623,1.669)
     const cross=body||entry(prev,a,b,.042+radius,.015,.639)
     if(cross){
       const {x,z,h,across}=cross
       const chains=h>.842&&h<1.559
       const offset=across/aperture
       const yaw=atan2(a.vx,-a.vz)
       const p={x,y:b.y+h,z}
       const rx=x-b.x,rz=z-b.z,d=hypot(rx,rz)
       if(chains&&across<aperture-min(.086,.021+speed*.0027)){
           // Centre hits penetrate into the moving curtain, off-centre
           // hits pull a little sideways. Angular speed dies on contact.
           mark('chain',null,p)
           const y0=clamp(p.y,b.y+.88,b.y+1.51)
           const contact=relative(p,yaw,0,.111)
           a.x=contact.x;a.z=contact.z;a.y=y0
           const locked=flightPoint(a,t,.38)
           points.push(locked)
           const angle=atan2(rx,rz)
           for(let j=1;j<=22;j++){
             t+=step
             const f=j/22,k=smooth(f)
             const radius=.178+.074*exp(-6*f)*cos(f*PI*4)
             const phase=angle+.411*sin(PI*f)
             const bottom=b.y+.701
             const draw=1.-(1.-f)**4
             points.push({t,x:mix(locked.x,b.x+sin(phase)*radius,draw),
               z:mix(locked.z,b.z+cos(phase)*radius,draw),y:mix(y0,bottom,k)+.061*sin(PI*f),
               bank:(.45+offset*.291)*sin(PI*2*f)*(1.-f),yaw,spin:locked.spin+4.*(1.-exp(-5*f)),pitch:.161*sin(PI*f)})
             if(j===10)mark('sink',null,{x:b.x,y:b.y+.86,z:b.z})
           }
           scored=true
           break
       }
       const edge=d>.00001&&d>(body?aperture-.001:.178)
       const n=edge?{x:rx/d,y:0,z:rz/d}:{x:0,y:a.vy>0?-1:1,z:0}
       reflect(a,n,chains?.235:.394,.612)
       a.x=x+n.x*.027;a.z=z+n.z*.027;a.y=p.y+n.y*.024
       if(edge)a.vy=chains?-1.26:h<.622?-.312:h<1?.871:.441
       mark(chains?'chain':'rim')
       safety=t+.48;chain=chains;rolling=false;flying=0
     }
   }
   if(scored)break
   if(cut||t<free)cut=false
   else{
     const y=a.y
     let trunk=null
     for(const tree of line){
       if(abs(tree.x-x)>1.4||abs(tree.z-z)>1.4)continue
       const clearance=max(.137,(tree.k===2?.279:.239)*tree.scale)+radius
       if(y<tree.y-.21||y>tree.y+.716*tree.height)continue
       const d=l2?clamp(((tree.x-prev.x)*dx+(tree.z-prev.z)*dz)/l2):0
       const u=prev.x+dx*d-tree.x,v=prev.z+dz*d-tree.z
       if(u*u+v*v<clearance*clearance){trunk=tree;break}
     }
     if(trunk){
       const dist=max(.001,hypot(prev.x-trunk.x,prev.z-trunk.z))
       const n={x:(prev.x-trunk.x)/dist,z:(prev.z-trunk.z)/dist,y:0}
       reflect(a,n,.394,.65)
       a.x=prev.x+n.x*.106;a.z=prev.z+n.z*.106
       mark('trunk',trunk)
       cut=true;free=t+.182;flying=0;rolling=false
     }else if(!rolling&&flying&&w.boom&&dist3(prev,a)>.025){
       const bound=w.boom(prev.x,prev.y,prev.z,a.x,a.y,a.z,.098)
       if(bound<dist3(prev,a)-.012&&t>.066){
         a.x=prev.x;a.z=prev.z;a.y=prev.y
         a.vx*=-.22;a.vz*=-.22;a.vy=-.52
         cut=true;free=t+.161;flying=0
         mark('rim')
       }
     }
   }
   if(!rolling&&a.y<=w.height(a.x,a.z)+.031){
     const n=normal(w,a.x,a.z)
     a.y=w.height(a.x,a.z)+.031
     if(!firstGround)firstGround={x:a.x,y:a.y,z:a.z}
     bounce++
     const skip=bounce===1&&speed>7&&a.vy>-.64*speed
     if(skip||bounce<3&&a.vy<-.89){
       reflect(a,n,skip?.614:.349,.441);a.vy=max(.47,a.vy)
     }else{
       a.vy=0;a.vx*=.582;a.vz*=.582;rolling=true
     }
     if(bounce<=2)mark(skip?'skip':'grass')
     flying=0
   }
   const pose=flightPoint(a,t,rolling?0:flying?1:.54)
   if(rolling){
     const n=normal(w,a.x,a.z)
     pose.pitch=atan2(n.z,n.y);pose.bank=atan2(-n.x,n.y);pose.yaw=0
     pose.spin=points.at(-1).spin+.18*step*speed
   }
   points.push(pose)
   if(height<-.76||w.indoor(a.x,a.z)||w.height(a.x,a.z)<.22){
     out=true;break
   }
   if(rolling){
     if(speed<.64||++stuck>65)break
   }
 }
 const last=points.at(-1)
 const side=relative(row.tee,row.yaw,0,0)
 const lat=abs((last.x-side.x)*cos(row.yaw)+(last.z-side.z)*sin(row.yaw))
 if(lat>21||gap(last,b)>row.length+12||gap(last,row.pad)>row.length+12)out=true
 return {points,events,scored,out,chain,brief,miss,minR,end:t,last,firstGround,
   range,bank,yaw,wind,targetTime:a.time,reach:gap(start,last),start}
}
