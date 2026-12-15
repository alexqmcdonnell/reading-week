// The buildings come right to the pavement. Give each of their frontages
// a thin strip of tended ground. The coping is low enough to step over,
// and the soft plants bend in the wake of a person or a passing bicycle.
import {rng} from '../shore.js'
import {inlays} from './threshold.js'
import {porchcraft} from './porchcraft.js'
import {seminar} from './glasshouse.js'
const {PI,cos,sin,ceil,abs,min,max,round}=Math

// Species pairs in the existing meadow atlas, tall growth at the back and
// a lighter, shorter carpet in front. Group by exposure and soil.
const recipes={
 rose:[17,4,10,4], amber:[11,6,22,4], aster:[10,21,8,5],
 bracken:[8,16,22,6], dune:[18,4,20,6], fir:[19,22,8,16], plum:[17,5,11,21]
}
const schools={
 bell:'rose',archives:'amber',stage:'rose',fm:'plum',union:'aster',prints:'amber',
 finch:'amber',eden:'rose',harvey:'aster',lark:'plum',till:'aster',works:'rose',
 geology:'bracken',botany:'rose',astro:'fir',glass:'plum',orchid:'aster',arena:'rose',
 aquatic:'dune',gallery:'plum',pavilion:'bracken',chapel:'fir',stars:'aster',tuck:'rose'
}
// A few foundations extend into the grass further. The long garden under
// Jubilee Hall's clock is mirrored from the two flanking wings.
const spacing={
 bell:[3.24,18.56],archives:[3.07,15.44],stage:[3.34,14.62],
 gallery:[3.03,12.3],glass:[2.84,17.14],union:[3.11,8.36],
 works:[3.3,17.45],till:[3.21,17.13],arena:[3.3,20.55]
}
const timber=new Set(['house','barn','boathouse'])
const stone=0xc4af95,cream=0xe6d6b8,sand=0xb59b7c,granite=0x6d6865,cast=0x4f685c,soil=0x513427
const trim={
 old:[sand,cream,0x72614e],new:[cast,0xc7bc9e,0x435152],
 shore:[0x82614a,0xb99366,0x51372b],wood:[0x734a34,0xb4794f,0x50372c]
}
const grass=[0x496636,0x6d782e,0x6c882e,0x366049,0x838f39,0x4e763b]
const dark=[0x354c39,0x385e48,0x513e31,0x2b4634]
function bands(b,style){
 const frontage=b.ceiling>4||b.kind==='greenhouse',large=frontage&&b.w>18
 const house=b.kind==='house'
 const type=timber.has(b.kind)?'wood':b.district==='shore'?'shore':b.year>=1950?'new':'old'
 const spec=schools[b.id]||(
   b.district==='mounts'||b.district==='cliff'?'fir':
   b.district==='shore'?'dune':
   b.district==='orchard'?'amber':
   b.district==='fens'||b.district==='steps'?'bracken':
   ['amber','aster','rose','bracken','plum'][style%5])
 const range=spacing[b.id]||[frontage?3.02:2.58,b.w*.5-(large&&(b.kind==='dorm'||b.kind==='science')?5.08:.85)]
 return {large,house,type,spec,range,frame:trim[type]}
}
function cultivate(bed,plan,R){
 const {x,z,c,s,y,length}=bed,herbs=recipes[plan.spec]
 const n=max(2,round(length/.39)),bush=plan.large?.99:plan.house?.65:.82
 const plants=[]
 for(let i=0;i<n;i++){
  for(let j=0;j<2;j++){
   const k=herbs[j+(i%7>3?2:0)]
   const spruce=k===19
   if(spruce&&i%2)continue
   const f=abs(2*(i+.5)/n-1)
   const height=(.87+.24*R())*(j?.62:spruce?1.24:.93)*bush*(.95+.19*f)
   const width=(.82+R()*.16)*(spruce?.69:j?.65:.92)
   const u=((i+.5+(R()-.5)*.43)/n-.5)*(length-.1),v=(j?1:-1)*(.087+R()*.135)
   const a=R()*PI
   plants.push(x+u*c-v*s,y+.104,z+v*c+u*s,k,1.09+R()*.32,cos(a)*width,sin(a)*width,height)
  }
 }
 bed.sprays=new Float32Array(plants)
}
// A bank of coarse leaves stays visible beyond the animated stems. Its
// shadowed side is deliberately low, so the blossoms can part around you.
function plantCover(v,h,r,R){
 const n=max(2,ceil(2*r/.72))
 const ridge=[]
 for(let i=0;i<=n;i++){
   const u=r*(i*2/n-1)
   const t=u/r
   ridge.push([u,.13+h*(1-t*t*.47)*(.89+R()*.27),-.079+.12*R()])
 }
 for(let i=0;i<n;i++){
   const a=ridge[i],b=ridge[i+1],leaf=grass[(R()*grass.length)|0]
   const A=[a[0],.117,.277],B=[b[0],.117,.277]
   const m=[.5*(a[0]+b[0]),.154+h*(.47+R()*.3),.294]
   v.q(A,B,m,null,dark[i%4])
   v.q(A,m,a,null,grass[(i+3)%grass.length])
   v.q(a,m,b,null,leaf)
   v.q(m,B,b,null,grass[(i+2)%grass.length])
   v.q([a[0],.1,-.293],a,b,[b[0],.1,-.293],0x37583a)
 }
}
// A chamfered stone or cedar lip and a second recessed course. Don't put
// a body collider on a bed that a child could hop in one step.
function border(ctx,b,plan,u,length,R){
 const {w,v}=ctx
 const depth=plan.house?.893:.941
 const [x,z]=w.offset(b,u,b.d/2+depth)
 const y=w.height(x,z)
 const yaw=-b.rot,c=cos(yaw),s=sin(yaw),r=length*.5
 const bed={x,y,z,c,s,length,id:b.id}
 const [body,cap,foot]=plan.frame
 const chamfer=min(.194,r*.245)
 const d=plan.large?.396:.349
 const rim=[[-r,-d],[-r,d-chamfer],[-r+chamfer,d],[r-chamfer,d],[r,d-chamfer],[r,-d]]
 const ring=(p,h,bias=0)=>[p[0]*(r+bias)/r,h,p[1]*(d+bias)/d]
 // Sink the footing through the bank so the full length meets the soil.
 v.at(x,y,z,yaw,74,r+1,'Foundation bed')
 for(let i=1;i<rim.length;i++){
   const a=rim[i-1],b=rim[i]
   v.q(ring(a,-.49),ring(b,-.49),ring(b,.102),ring(a,.102),body)
   v.q(ring(a,.102,.027),ring(b,.102,.027),ring(b,.154,.027),ring(a,.154,.027),cap)
   v.q(ring(a,.154,.027),ring(b,.154,.027),ring(b,.131,-.067),ring(a,.131,-.067),i&1?cap:body)
 }
 v.q([-r+.027,.12,d-.027],[r-.027,.12,d-.027],[r-.027,.12,-d+.027],[-r+.027,.12,-d+.027],soil)
 plantCover(v,plan.large?.357:.252,r-.105,R)
 const n=max(1,ceil(length/1.95))
 for(let j=0;j<n;j++){
  const du=length*((j+.5)/n-.5)
  ctx.shade(x+c*du,z+s*du,.866)
 }
 if(length>2.15){
   v.limit(35)
   const n=ceil((length-2*chamfer)/1.07)
   for(let i=1;i<n;i++){
     const dx=(r-chamfer)*(i*2/n-1),near=d+.034
     v.q([dx-.011,.021,near],[dx+.011,.021,near],[dx+.011,.154,near],[dx-.011,.154,near],foot)
   }
 }
 cultivate(bed,plan,R)
 w.borders.push(bed)
}
// Keep space for every existing stall, bike rack, civic planter and
// resident on a stoop. Trim a bed, never displace a neighbour.
function freeRuns(ctx,b,plan,side){
 const {w,claims}=ctx
 const [start,end]=plan.range
 const free=[]
 if(b.id==='glass')free.push([4.611,12.659])
 function reserve(x,z,rx,rz){
   const [u,v]=w.local(b,x,z)
   if(abs(v-b.d*.5-.923)<rz+.39)free.push([side*u-rx-.1,side*u+rx+.1])
 }
 for(const c of claims){
   if(abs(c.x-b.x)>b.w+b.d||abs(c.z-b.z)>b.w+b.d)continue
   if(c.tag==='yew'||c.tag==='petiole'){
     // Evergreen hedging is a narrow ribbon, despite the round placement
     // reservation. Allow its daisies to run up to the edge of the hedge.
     reserve(c.x,c.z,2,.289)
   }else reserve(c.x,c.z,c.r+.12,c.r+.07)
 }
 for(const s of w.lifeSlots)reserve(s.x,s.z,.44,.39)
 const gaps=[]
 let a=start
 free.sort((a,b)=>a[0]-b[0])
 for(const [u,v] of free){
   if(u>end)break
   if(v<a)continue
   if(u>a+1.231)gaps.push([a,min(u,end)])
   a=max(a,v)
 }
 if(a+1.231<end)gaps.push([a,end])
 return gaps
}
function borders(ctx,b){
 const R=rng('school garden '+b.id)
 const plan=bands(b,Math.floor(31*R()))
 for(const side of [-1,1]){
   const gaps=freeRuns(ctx,b,plan,side)
   for(const [a,end] of gaps){
     const n=max(1,ceil((end-a)/(plan.large?5.81:4.63)))
     const pitch=(end-a)/n,length=pitch-(n>1?.384:.11)
     for(let j=0;j<n;j++)border(ctx,b,plan,side*(a+(j+.5)*pitch),length,R)
   }
 }
}

export function facades(ctx){
 const w=ctx.w
 w.borders=[]
 for(const b of w.buildings){
   borders(ctx,b)
   inlays(ctx,b)
   porchcraft(ctx,b)
   if(b.id==='glass')seminar(ctx,b)
 }
}
