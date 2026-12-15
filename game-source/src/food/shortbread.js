// The biscuit is a little piece of the player's actual drawing.
// We sample a path, snap the next sugar pearl and keep the rest freehand.
const {hypot,min,max,round,sin,cos,PI}=Math
export const frost=[
 ['Vanilla',0xfff4d7],['Raspberry',0xc62a48],['Spruce',0x057a6d],
 ['Cocoa',0x562926],['Blueberry',0x4356b8]
]
const shapes=[
 ['The sail',[[0,-9],[6,1],[-6,1],[0,-9],[0,4],[-8,4],[-5,7],[5,7],[8,4],[0,4]]],
 ['Copper roof',[[0,8],[-6,8],[-6,-1],[-9,-1],[0,-9],[9,-1],[6,-1],[6,8],[2,8],[2,3],[-2,3],[-2,8],[0,8]]],
 ['Lakeside',[[0,8],[-5,3],[-9,-1],[-9,-4],[-6,-7],[-3,-7],[0,-4],[3,-7],[6,-7],[9,-4],[9,-1],[5,3],[0,8]]],
 ['The maple',[[0,9],[0,5],[-6,6],[-5,3],[-10,-2],[-6,-3],[-4,-1],[-5,-6],[-2,-5],[0,-10],[2,-5],[5,-6],[4,-1],[6,-3],[10,-2],[5,3],[6,6],[0,5]]],
 ['North star',Array.from({length:11},(_,i)=>{
   const t=PI*i/5,r=i%2?4:10
   return [sin(t)*r,-cos(t)*r]
 })],
 ['Big mitten',[[-4,8],[-4,4],[-7,0],[-9,-4],[-6,-5],[-3,-2],[-3,-7],[0,-9],[4,-9],[7,-6],[7,0],[5,4],[5,8],[-4,8],[-4,4],[5,4]]],
 ['A northern fir',[[0,9],[0,6],[-8,6],[-4,1],[-7,1],[-3,-4],[-5,-4],[0,-10],[5,-4],[3,-4],[7,1],[4,1],[8,6],[0,6]]],
 ['Eastbound',[[0,8],[-5,7],[-9,3],[-9,-3],[-5,-7],[0,-8],[5,-7],[9,-3],[9,3],[5,7],[0,8],[0,0],[5,0]]]
]
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const copy=(q,i)=>({x:q.x,z:q.z,i})
// Simplify tiny mouse jitters but preserve bends, tips and colour changes.
// A drawing has a fixed cap so a long freehand session cannot bloat saves.
function tidy(path){
 const out=[]
 let d=0
 const include=ix=>{
   const point=path[ix]
   out.push(point)
 }
 include(0)
 for(let i=1;i<path.length-1;i++){
   const p=out.at(-1),m=path[i],n=path[i+1]
   d+=gap(m,path[i-1])
   if(!m.fixed&&m.i===n.i&&d<.144){
     const len=gap(n,p)
     const cross=(m.x-p.x)*(n.z-p.z)-(m.z-p.z)*(n.x-p.x)
     if(len>1e-6&&Math.abs(cross)/len<.008)continue
   }
   include(i);d=0
 }
 if(path.length>1)include(path.length-1)
 return out
}
const digit=x=>max(1,min(126,64+round(x*96)))
function pack(path){
 const q=tidy(path),n=min(q.length,144)
 return Array.from({length:n},(_,j)=>{
  const {x,z,i}=q[round(j*(q.length-1)/max(1,n-1))]
  return (i<<14)+(digit(x)<<7)+digit(z)
 })
}
export function sketch(values){
 if(!Array.isArray(values)||values.length<2||values.length>144)return null
 const points=[]
 for(const v of values){
   if(!Number.isInteger(v)||v<0||v>=(frost.length<<14))return null
   const x=((v>>7&127)-64)/96,z=((v&127)-64)/96
   if(hypot(x,z)>.68)return null
   points.push({x,z,i:v>>14})
 }
 return points
}
export function shortbread(round=0,friend=false,emit=()=>{}){
 const [title,template]=shapes[round%shapes.length]
 const dots=template.map(([x,z])=>({x:x*.055,z:z*.055}))
 const b={name:'Iced shortbread',type:'icing',title,dots,friend,
  guest:friend?'That old icing bag was mine. Let’s trace the orange sugar pearls.':
     'Move the icing tip to each gold pearl. Change colours all you want.',
  index:1,rev:0,tone:friend?1:round%frost.length,finished:false}
 const points=b.points=[{...copy(dots[0],b.tone),fixed:true}]
 const cursor=b.cursor=copy(dots[0],b.tone)
 const starts=[0]
 let age=0
 function move(p){
   const last=points.at(-1)
   if(gap(last,p)<.011)return
   points.push(copy(p,b.tone))
   b.rev++
 }
 function nextDot(){
   const target=dots[b.index]
   points.push({...copy(target,b.tone),fixed:true})
   starts.push(points.length-1)
   Object.assign(cursor,target)
   b.rev++;b.index++
   if(b.index===dots.length){
    b.finished=true
    b.drawing=pack(points)
    const length=v=>v.reduce((l,q,i)=>i?l+gap(q,v[i-1]):0,0)
    b.fit=min(100,roundPct(length(dots)/length(points)))
    emit('chink',.79)
    return {done:true,won:true}
   }
   emit('pearl',.72)
   if(b.index%4===0)b.company?.react('grin')
 }
 function roundPct(x){return Math.round(100*x)}
 function act(side){
   if(b.finished)return null
   if(!side){
     b.tone=(b.tone+1)%frost.length
     b.rev++
     return {sound:'chink'}
   }
   if(points.length===starts.at(-1)+1&&b.index>1){
      b.index--;starts.pop()
   }
   points.length=starts.at(-1)+1
   Object.assign(cursor,points.at(-1))
   b.rev++
   return {sound:'sweep'}
 }
 let ink=false
 function touch(x,z,phase){
    if(phase==='cancel'||phase==='end'){ink=false;return}
    if(b.finished)return
    if(phase==='start'){
      if(x<-.736&&Math.abs(z)<.618){
        b.tone=max(0,min(frost.length-1,2+Math.round(z/.235)))
        b.rev++;ink=false
        return {sound:'chink'}
      }
      ink=hypot(x,z)<.726
    }
    if(!ink)return
    const dx=x-cursor.x,dz=z-cursor.z
    const n=min(38,Math.ceil(hypot(dx,dz)/.041))
    for(let i=0;i<n;i++){
      const result=advance(dx/n,dz/n)
      if(result)return result
    }
 }
 function update(dt,input={}){
   age+=dt
   if(age<.456||b.finished)return
   const x=(input.x||0)*dt*.786+(input.lookX||0)*.92
   const z=-(input.z||0)*dt*.786-(input.lookY||0)*.92
   return advance(x,z)
 }
 function advance(x,z){
   const length=hypot(x,z)
   if(length<1e-5)return
   const t=min(1,.072/length)
   const nx=cursor.x+x*t,nz=cursor.z+z*t
   const r=max(1,hypot(nx,nz)/.631)
   cursor.x=nx/r;cursor.z=nz/r
   // A pearl has a small forgiving catchment. This is deliberately
   // constant at any frame rate, including a slow phone.
   if(gap(cursor,dots[b.index])<(round===0?.097:.082)){
      return nextDot()
   }
   move(cursor)
   // Merge old points only on the current stroke, never across stars.
   // At most 90 samples per segment, even for a long freehand detour.
   const j=starts.at(-1)
   if(points.length-j>90){
      const keep=points.slice(j+1).filter((_,i)=>i%2===1)
      points.splice(j+1,90,...keep)
   }
 }
 function prompt(){
   return {labels:['Colour','Undo'],icons:['art','arrow'],
    brief:{title:'Join the gold dots',sub:frost[b.tone][0],stat:(b.index-1)+' / '+(dots.length-1)}}
 }
 return Object.assign(b,{act,prompt,update,touch,surface:.089})
}
