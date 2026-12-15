import * as T from '../../vendor/three.module.js'
import {atlas} from './taxonomy.js'
const {cos,sin,max,min,floor,abs,sqrt,hypot,PI}=Math
const tau=PI*2,v=(x,y,z)=>[x,y,z]
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>v(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t))
const unit=(x,y,z)=>{
 const d=1/(hypot(x,y,z)||1)
 return [x*d,y*d,z*d]
}
const cross=(a,b)=>unit(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
const sub=(a,b)=>v(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const colors=new Map()
function tint(c){
 if(typeof c!=='number')return c
 if(!colors.has(c))colors.set(c,new T.Color(c))
 return colors.get(c)
}
const tone=(a,b,k)=>tint(a).clone().lerp(tint(b),min(1,max(0,k)))
const dark=0x10222a,cream=0xfff5c8,white=0xfffef0
// Local +X right, +Y up, +Z towards the tail. One mesh, including the
// barbels, gill covers and the glint on each iris. No separate eye draw.
export function shape(id){
 const f=atlas[id],big=id==='sturgeon',minnow=id==='shiner',salmon=id==='brook'
 const xyz=[],normals=[],rgb=[],features=[],index=[]
 const add=(p,n,c,key=0,ray=0,edge=0,flap=0)=>{
    const color=tint(c),k=xyz.length/3
    xyz.push(p[0]*.001,p[1]*.001,p[2]*.001-.44)
    normals.push(...n);rgb.push(color.r,color.g,color.b)
    features.push(key,ray,edge,flap)
    return k
 }
 const join=(a,b,c,d)=>index.push(a,b,c,b,d,c)
 function triangle(p,q,r,color,key){
   const n=cross(sub(q,p),sub(r,p))
   const i=add(p,n,color,key)
   add(q,n,color,key);add(r,n,color,key)
   index.push(i,i+1,i+2)
 }
 function line(a,b,r,R,col,n=4,key=0){
   const axis=unit(...sub(b,a))
   const A=cross(axis,abs(axis[1])>.964?[1,0,0]:[0,1,0]),B=cross(axis,A)
   const start=xyz.length/3
   for(let i=0;i<n;i++){
     const angle=i*tau/n,x=cos(angle),y=sin(angle)
     const N=v(x*A[0]+y*B[0],x*A[1]+y*B[1],x*A[2]+y*B[2])
     add([a[0]+N[0]*r,a[1]+N[1]*r,a[2]+N[2]*r],N,col,key)
     add([b[0]+N[0]*R,b[1]+N[1]*R,b[2]+N[2]*R],N,col,key)
     const l=start+i*2,j=start+((i+1)%n)*2
     join(l,j,l+1,j+1)
   }
 }
 function oval(x,y,z,r,h,d,col,n=8,m=4,key=0){
   const base=xyz.length/3
   for(let j=0;j<=m;j++){
     const phi=(j/m-.5)*PI,c=cos(phi),b=sin(phi)
     for(let i=0;i<n;i++){
       const a=i*tau/n,X=c*cos(a),Z=c*sin(a)
       const p=v(x+r*X,y+h*b,z+d*Z)
       add(p,unit(X/r,b/h,Z/d),col,key)
       if(!j)continue
       const k=base+(j-1)*n+i,o=base+(j-1)*n+((i+1)%n)
       join(k,k+n,o,o+n)
     }
   }
 }
 const profile=f.profile
 function at(s){
   let i=1
   while(i<profile.length-1&&profile[i][0]<s)i++
   const a=profile[i-1],b=profile[i],u=min(1,max(0,(s-a[0])/(b[0]-a[0])))
   return [s,mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)]
 }
 function flank(s,y,side,lift=0){
   const [,w,H,h]=at(s),q=2*(y-.5*(H+h))/(H-h||1)
   return side*(w*sqrt(max(.002,1.-q*q))+lift)
 }
 function section(p,u){
   return v(cos(u)*p[1],.5*(p[2]+p[3]+sin(u)*(p[2]-p[3])),p[0])
 }
 function colour(v){
   if(v>.45)return tone(f.side,f.back,(v-.46)*1.9)
   if(v>-.36)return tone(f.mid,f.side,(v+.36)*1.23)
   return tone(f.belly,f.mid,(v+.98)*1.61)
 }
 function body(){
   const n=big?18:minnow?7:10
   for(let j=0;j<profile.length;j++){
     const p=profile[j],prev=profile[max(0,j-1)],next=profile[min(j+1,profile.length-1)]
     const start=xyz.length/3
     for(let i=0;i<n;i++){
       const u=tau*i/n
       const a=section(prev,u),b=section(p,u),c=section(next,u)
       const x=cos(u)/max(.5,p[1]),y=2*sin(u)/(p[2]-p[3])
       const m=unit(x,y,-((c[0]-a[0])*x+(c[1]-a[1])*y)/(c[2]-a[2]))
       add(b,m,colour(sin(u)),1,0,0,0)
       if(j>0){
         const o=start+i,k=start+((i+1)%n)
         join(o-n,k-n,o,k)
       }
     }
   }
 }
 function eye(side){
   const [s,y,rad]=f.iris,r=id==='cisco'?rad*.79:salmon||id==='pike'?rad*.918:rad
   const n=big?14:minnow?7:10
   // A wide bevel on the orbital rim, a gold cornea and a dark pupil.
   const tones=[dark,f.eye,0x111821]
   const widths=[r,r*.84,r*.59]
   // The orbit follows the head, especially on the trout and pike.
   const ridge=(a,b,h)=>[flank(b,a,side,r*h),a,b]
   for(let i=0;i<3;i++){
     const origin=xyz.length/3
     const lift=.021+i*.121
     for(let k=0;k<n;k++){
       const a=k*tau/n,dy=cos(a),dz=sin(a)
       add(ridge(y+dy*widths[i],s+dz*widths[i]-i*r*.04,lift),unit(side,dy*.466,dz*.466),tones[i],2)
       if(!i)continue
       const a0=origin+k,b0=origin+(k+1)%n
       join(a0-n,a0,b0-n,b0)
     }
     if(i===2){
        const core=add(ridge(y,s-.12*r,.393),[side,0,0],dark,2)
        for(let k=0;k<n;k++)index.push(origin+k,origin+(k+1)%n,core)
     }
   }
   if(!minnow)oval(...ridge(y+r*.225,s-.291*r,.391),r*.084,r*.152,r*.159,white,5,3,2)
   if(big)oval(...ridge(y-.177*r,s+.251*r,.401),r*.064,r*.103,r*.117,cream,5,3,2)
 }
 function featuresOfHead(side){
   eye(side)
   if(minnow)return
   const [s,h,r]=f.iris
   const head=f.head
   // Thin, recurved operculum with a narrow pale rim.
   let a,b
   const n=big?9:4
   for(let k=0;k<=n;k++){
     const t=k/n,station=head-37*(2*t-1)**2
     const [,w,H,l]=at(station)
     const y=mix(l*.87,H*.62,t),x=flank(station,y,side,1.09)
     const p=[x,y,station],q=[x+side,y,station-4]
     if(k){
       line(a,p,1.94,1.61,0x273638)
       if(big||salmon)line(b,q,1.46,1.21,cream)
     }
     a=p;b=q
   }
   if(big){
     const u=[flank(75,3,side,.9),3,75]
     oval(...u,1.8,2.31,4.28,dark,6,3)
     line([flank(89,15,side,.37),15,89],[flank(128,21,side,1),21,128],2.2,3.26,0x719489)
     line([flank(128,21,side,1),21,128],[flank(186,32,side,.2),32,186],3.26,1.89,0x658582)
   }else{
     let last
     for(let k=0;k<=4;k++){
       const v=k/4,z=3+(s+4)*v,y=f.lip+f.curve*v*(.26-v*.14)-2.6*sin(v*PI)
       const q=[flank(z,y,side,1.34),y,z]
       if(k)line(last,q,2.52,2.4,dark)
       last=q
     }
   }
 }
 // The leading rays of each paired fin remain anchored under the
 // shoulder. The web between the rays folds in during a fast turn.
 function web(base,tips,side,color,flap=0,trim=false){
   const count=tips.length
   const rows=big?4:minnow?1:2
   const start=xyz.length/3
   const normal=side===0?[1,0,0]:unit(.485*side,.861,.077)
   for(let j=0;j<=rows;j++){
     const d=j/rows
     for(let k=0;k<count;k++){
       const t=k/(count-1)
       const a=base(t),p=lerp(a,tips[k],d)
       p[0]+=sin(d*PI)*(side?side*9:6)*sin(t*2.51)
       const paint=trim&&k===0?tint(cream):trim&&k===1?tone(color,dark,.44):tone(color,f.rays,d*(.31+.17*(k%2)))
       add(p,normal,paint,3,k,d,flap)
       if(k&&j){
          const i=start+j*count+k
          join(i-count-1,i-count,i-1,i)
       }
     }
   }
 }
 function fins(){
   const low=f.lower
   const base=(s1,s2,bottom=false)=>u=>{
     const q=at(mix(s1,s2,u));return v(0,q[bottom?3:2]*.67,q[0])
   }
   for(const p of f.dorsal){
     const tips=p.map(([s,y])=>v(0,y,s))
     const first=p[0][0],last=p.at(-1)[0]
     web(base(first,last),tips,0,f.edge)
   }
   const [a,b,z,y]=low
   web(base(a,b,true),[[0,.86*y,a],[0,.93*y,a+12],[0,y,z],[0,y*.89,z+29],[0,at(b)[3],b]],0,f.fin,0,salmon)
   const tail=big?t=>[0,mix(104,-15,t),mix(962,773,t)]:t=>[0,mix(29,-19,t),mix(813,816,t)]
   web(tail,f.tail.map(([s,y])=>[0,y,s]),0,big?f.edge:f.rays)
   for(const sign of [-1,1])for(let i=0;i<2;i++){
     const from=f.fins[2*i],to=f.fins[2*i+1],pelvic=i===1
     const [,W,H,L]=at(from)
     const Y=L*(pelvic?.86:.461)
     const X=flank(from,Y,sign,-8)
     const D=to-from,Lx=sign*D*(pelvic?.388:big?.849:.573)
     const p=(t,y,w)=>[X+w*Lx,Y-y*D,from+t*D]
     const outline=pelvic?
       [p(.014,.018,0),p(.28,.31,.51),p(.48,.46,.96),p(.625,.501,1),p(.915,.39,.783),p(.803,.073,.147)]:
       [p(0,0,0),p(.115,.051,.37),p(.453,.178,.893),p(.61,.266,1),p(.941,.407,.92),p(1,.434,.704),
         p(.971,.422,.46),p(.829,.343,.26),p(.61,.192,0)]
     web(t=>p(.023+t*.448,.053*t,-.11),outline,sign,pelvic?f.fin:big?f.edge:f.fin,pelvic?.75:1,salmon)
   }
 }
 function armour(){
   // Rows of ivory scutes, the ridged shields of a lake sturgeon.
   function keel(s,u,size){
     const q=at(s),p=section(q,u)
     const N=v(cos(u),sin(u),0),D=v(-sin(u),cos(u),0)
     const offset=(n,d,z)=>[p[0]+size*(n*N[0]+d*D[0]),p[1]+size*(n*N[1]+d*D[1]),s+z*size]
     const l=offset(-.21,-.69,0),r=offset(-.21,.69,0)
     const tip=offset(.677,0,.32),aft=offset(-.192,.05,1.44),fore=offset(-.183,.02,-1.24)
     triangle(l,tip,r,0xe8cb95,4)
     triangle(r,tip,aft,0x78938a,4)
     triangle(l,aft,tip,0x9c9a7d,4)
     triangle(l,fore,tip,0xf1dfba,4)
     triangle(r,tip,fore,0xdbb982,4)
   }
   for(let j=0;j<13;j++)keel(187+j*32,PI*.5,11+3*sin(j*.39))
   for(const side of [-1,1]){
     for(let j=0;j<31;j++)keel(246+16.68*j,(side===1?0:PI)+side*(.04828+.046*cos(.376*j)),7.08-.109*j)
     for(let j=0;j<10;j++)keel(296+28.21*j,(side===1?0:PI)-side*.939,6.5)
     // Four unfringed barbels ahead of the extendible ventral mouth.
     for(let j=0;j<2;j++){
       const x=(10+17*j)*side,y=-21+j,z=87-j*5
       const a=[x,y,z],b=[x*1.11,y-21,z+5],c=[x*1.14,y-39+6*j,z+14],end=[x*1.25,y-49+4*j,z+26]
       line(a,b,2.06,1.86,0xe3d3aa,6,5)
       line(b,c,1.86,1.331,0xecdbb2,5,5)
       line(c,end,1.331,.739,0xcdba86,5,5)
     }
   }
   oval(0,-37,155,28,10,22,0xcba573,13,6,6)
   oval(0,-44,152,23,5.2,17,0x2e2721,12,5,6)
 }
 body();fins()
 for(const side of [-1,1])featuresOfHead(side)
 if(big)armour()
 const mesh=new T.InstancedBufferGeometry()
 const attr=(key,list,n)=>mesh.setAttribute(key,new T.Float32BufferAttribute(list,n))
 attr('position',xyz,3);attr('normal',normals,3);attr('color',rgb,3);attr('physique',features,4)
 mesh.setIndex(index)
 return mesh
}
