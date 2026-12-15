// The pencil is absolute on glass and relative on sticks. Each drag is
// reduced to corners before it becomes starlight. A small stroke stays a
// small stroke, and winding the pencil back to its previous star snaps.
import {maxStars} from './figures.js'
const {hypot,min,max,round}=Math
export const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
export function confine(x,y){
 const q=min(1,1000/(hypot(x,y)||1))
 return [round(x*q),round(y*q)]
}
export function snap(tip,ink,r=79){
 let q=null
 for(const a of ink){
    const d=distance(tip,a)
    if(d<=r){r=d;q=a}
 }
 return q
}
function turn(pts,l,r,limit,into){
 let score=limit,k=-1
 const [x,y]=pts[l],dx=pts[r][0]-x,dy=pts[r][1]-y
 for(let i=l+1;i<r;i++){
   const u=pts[i][0]-x,v=pts[i][1]-y
   const t=max(0,min(1,(dx*u+dy*v)/(dx*dx+dy*dy||1)))
   const d=hypot(u-t*dx,v-t*dy)
   if(d>score){k=i;score=d}
 }
 if(k>0){turn(pts,l,k,limit,into);turn(pts,k,r,limit,into)}
 else into.push(pts[r])
}
export function stroke(base,points){
 const result=base.slice(),room=maxStars-base.length
 if(!points.length||room<=0)return result
 const front=points[0],last=base.at(-1)
 let pieces=[]
 for(let k=41;k<=3800;k*=1.498){
   pieces=[front]
   if(points.length>1&&room>1)turn(points,0,points.length-1,k,pieces)
   if(pieces.length<=room+(last&&distance(last,front)<82?1:0))break
 }
 // A flat roof with a little pencil wobble can cause the first pass
 // to split in the middle. Keep its corners and drop the false star.
 for(let i=1;i<pieces.length-1;){
   const keep=[]
   turn(pieces,i-1,i+1,14,keep)
   if(keep.length===1)pieces.splice(i,1)
   else i++
 }
 for(const p of pieces){
   const last=result.at(-1)
   if(last&&distance(last,p)<68)continue
   result.push(snap(p,result,64)||p)
   if(result.length===maxStars)break
 }
 return result
}
export const usable=ink=>new Set(ink.map(q=>q.join('/'))).size>=3
