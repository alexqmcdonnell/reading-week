// Tin, glass and India ink. The club's four plates sit between the
// northern survey figures. Each is circumpolar from Bellwether. The
// drawing is gnomonic, so a straight mark is an arc of a great circle.
import {equatorial} from '../north/catalog.js'
const {min,max,hypot,cos,sin,atan2}=Math
const windows=[[7.725,68.5],[18.7,63.75],[3.875,62.5],[14.85,59.5]]
export const colours=['#ffd08a','#89eada','#ffbcb5','#b4ceff']
export const cells=windows.map(([ra,dec],id)=>{
 const f=equatorial(ra,dec)
 const e=equatorial(ra+6,0)
 return {id,f,e,n:f.clone().cross(e),colour:colours[id]}
})
// The top of the drawing points up at the instant it was published.
// A plate revisited a day later retains that orientation among the stars.
export function rollFor(id,matrix){
 const {e,n}=cells[id]
 return atan2(e.clone().applyMatrix3(matrix).y,n.clone().applyMatrix3(matrix).y)
}
export function axes(id,roll){
 const {e,n,f}=cells[id]
 return {f:f.clone(),right:e.clone().multiplyScalar(cos(roll)).addScaledVector(n,-sin(roll)),up:e.clone().multiplyScalar(sin(roll)).addScaledVector(n,cos(roll))}
}
export const maxStars=32
export function valid(ink,n=0){
 return Array.isArray(ink)&&ink.length>=n&&ink.length<=maxStars&&ink.every(q=>
   Array.isArray(q)&&q.length===2&&Number.isInteger(q[0])&&Number.isInteger(q[1])&&hypot(...q)<=1002)
}
export function cabinet(profile){
 let a=profile.orrery
 if(!a||typeof a!=='object'||Array.isArray(a))a=profile.orrery={}
 if(!Array.isArray(a.plates))a.plates=[]
 if(!Array.isArray(a.drafts))a.drafts=[]
 a.plates.length=a.drafts.length=4
 for(let i=0;i<4;i++){
   const p=a.plates[i],d=a.drafts[i]
   if(!p||!valid(p.ink,3)||!Number.isFinite(p.roll)||typeof p.title!=='string')a.plates[i]=null
   if(!d||!valid(d.ink,1))a.drafts[i]=null
 }
 if(!Number.isInteger(a.latest)||!a.plates[a.latest])a.latest=a.plates.findIndex(q=>q)
 return a
}
// Centre an uneven hand without letting a tiny loop overpower the whole
// sky. Find the smallest enclosing circle. Four plates, 32 dots at most.
export function centred(ink){
 let r=Infinity,x=0,y=0
 function trial(a,b){
   let d=0
   for(const [u,v] of ink){
     d=max(d,(u-a)**2+(v-b)**2)
     if(d>=r)return
   }
   r=d;x=a;y=b
 }
 for(let j=0;j<ink.length;j++){
   const [a,b]=ink[j]
   trial(a,b)
   for(let k=0;k<j;k++){
     const u=ink[k][0]-a,v=ink[k][1]-b
     trial(a+u/2,b+v/2)
     for(let h=0;h<k;h++){
       const m=ink[h][0]-a,n=ink[h][1]-b,t=2*(u*n-v*m)
       if(t)trial(a+((u*u+v*v)*n-(m*m+n*n)*v)/t,b+((m*m+n*n)*u-(u*u+v*v)*m)/t)
     }
   }
 }
 r=max(95,Math.sqrt(r))
 return ink.map(([a,b])=>[(a-x)/r,(b-y)/r])
}
export function project(id,plate){
 const {f,right,up}=axes(id,plate.roll)
 return centred(plate.ink).map(([x,y])=>f.clone().addScaledVector(right,x*.192).addScaledVector(up,-y*.192).normalize())
}
export function transfer(c,shape,x,y,size,colour){
 if(!shape.length)return false
 c.save();c.translate(x,y);c.scale(size/2,size/2)
 c.strokeStyle=c.fillStyle=colour;c.lineJoin=c.lineCap='round'
 c.beginPath();shape.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))
 c.lineWidth=.029;c.stroke()
 for(const [a,b] of shape){
   c.beginPath();c.arc(a,b,.067,0,Math.PI*2);c.fill()
 }
 c.restore()
 return true
}
// The trial and exhibition sheets, student signs, glider and fireflies all
// use the same normalised design. Cache the last polyline and a point cloud.
export function spread(album){
 let previous,pattern=[],cloud=[]
 function sample(n){
   const plate=album.plates[album.latest]
   if(!plate)return []
   if(plate!==previous){previous=plate;pattern=centred(plate.ink);cloud=[]}
   if(!(n>0&&Number.isInteger(n)))return pattern
   if(cloud.length===n)return cloud
   const distances=[0]
   for(let i=1;i<pattern.length;i++){
     const [x,y]=pattern[i-1],[X,Y]=pattern[i]
     distances[i]=distances[i-1]+hypot(X-x,Y-y)
   }
   const step=distances.at(-1)/max(1,n-1)
   let j=1
   cloud=[]
   for(let i=0;i<n;i++){
     while(j<pattern.length-1&&distances[j]<i*step)j++
     const k=(step*i-distances[j-1])/(distances[j]-distances[j-1]||1)
     const [x,y]=pattern[j-1],[X,Y]=pattern[j]
     cloud.push([x+(X-x)*k,y+(Y-y)*k])
   }
   return cloud
 }
 function print(c,x,y,size,colour='#ffe9bf'){return transfer(c,sample(),x,y,size,colour)}
 return {print,sample}
}
// The club's trial exposures. The little open book is also a moth.
// A ferry lifebuoy was diplomatically reclassified as a doughnut.
export const trials=[
 {title:'The Book Moth',ink:[[-4,-3],[0,-1],[4,-3],[3,1],[2,3],[0,1],[-2,3],[-3,1],[-4,-3],[0,1],[4,-3]]},
 {title:'First Crossing',ink:[[-5,0],[5,0],[3,2],[-3,2],[-5,0],[-1,0],[-1,-4],[3,-1],[-1,-1]]},
 {title:'Last Call',ink:[[-4,-3],[2,-3],[2,-1],[4,-2],[5,0],[4,1],[2,1],[1,3],[-3,3],[-4,-3]]},
 {title:'The Pike',ink:[[-5,0],[-2,-2],[1,-2],[3,0],[5,-2],[5,2],[3,0],[1,2],[-2,2],[-5,0]]}
].map(q=>({...q,ink:q.ink.map(([x,y])=>[x*147,y*147])}))
