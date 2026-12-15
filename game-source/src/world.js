import {university,places,school} from './plan.js'
import {field,shore,mix,smooth,offset,clamp,local} from './shore.js'
import {raiseSill} from './firstlook.js'
import {slips} from './lake/landings.js'
import {approaches,onLanding} from './grove/aprons.js'
import {scarps} from './shield/faces.js'
import {planLevel,storeys} from './upstairs/levels.js'
import {index,solids} from './solids.js'

const {min,max,sqrt,cos,sin,floor,abs,PI,hypot}=Math
const side=704,SIZE=1024,STEP=side*2/SIZE,ROW=SIZE+1
function outline(obj,x,z,margin=0){
 const a=x-obj.x,b=z-obj.z
 return max(abs(obj.cs*a-obj.sn*b)-obj.w*.5,abs(obj.sn*a+obj.cs*b)-obj.d*.5)-margin
}
function squareGap(obj,x,z){
 const a=x-obj.x,b=z-obj.z
 const u=max(0,abs(obj.cs*a-obj.sn*b)-obj.w*.5),v=max(0,abs(obj.sn*a+obj.cs*b)-obj.d*.5)
 return sqrt(u*u+v*v)
}
function stamp(grid,o,pad){
 const c=o.cs=cos(o.rot||0),s=o.sn=sin(o.rot||0)
 const a=(o.w*abs(c)+o.d*abs(s))/2+pad,b=(o.w*abs(s)+o.d*abs(c))/2+pad
 grid.insert(o,o.x-a,o.z-b,o.x+a,o.z+b)
}
function segmentDistance(r,x,z){
 x-=r.x;z-=r.z
 const t=clamp((x*r.u+z*r.v)*r.inv)
 x-=t*r.u;z-=t*r.v
 return sqrt(x*x+z*z)-r.half
}
export function world(ready){
 const layout=university(),{buildings,paths,spots,groveSites,docks,lifeSlots,patches}=layout
 const segments=[],stamps=index(32),venues=index(24),lanes=index(18),port=index(14),byId=new Map()
 for(const b of patches)stamp(stamps,b,b.ramp+1)
 function blockHeight(x,z){
  let y=field(x,z)
  for(const p of stamps.get(x,z)){
   const gap=squareGap(p,x,z)
   if(gap<p.ramp)y=mix(p.y,y,smooth(0,p.ramp,gap))
  }
  return y
 }
 for(const b of buildings){
  b.y=blockHeight(...(b.pad||[b.x,b.z]))
  // Two sides of a terraced court share the grade at its doorways.
  if(b.id==='cottage2')b.y-=.79
  if(b.id==='cottage4')b.y+=.24
  if(b.id==='cottage7')b.y+=1.06
  if(b.id==='ferry'||b.id==='boathouse'||b.id==='chippy')b.y=1.88
  if(b.id==='dive')b.y=4.22
  // Set the foundations on the same granite benches as the old trails.
  if(b.id==='climber')b.y=44.4
  if(b.id==='lighthouse')b.y=14
  if(b.id==='lightkeeper')b.y=18.69
  b.ceiling=school.includes(b.kind)?4.7:3.4
  planLevel(b)
  stamp(venues,b,17)
  byId.set(b.id,b)
 }
 function indoor(x,z){
  for(const b of venues.get(x,z))if(outline(b,x,z)<.025)return b
  return null
 }
 // Shared entrances have their own pavement leading out to a street.
 // These are independent of the door mesh and retain a usable margin.
 for(const b of buildings)for(const door of b.doors){
  const ux=door==='left'?-1:door==='right'?1:0,uz=door==='front'?1:door==='back'?-1:0
  const end=ux?b.w*.5:b.d*.5
  const start=offset(b,ux*end,uz*end),stop=offset(b,ux*(end+5.5),uz*(end+5.5))
  paths.push({id:b.id+'-'+door,entry:b.id,points:[start,stop],width:school.includes(b.kind)?3.85:2.7,surface:'stone'})
 }
 approaches(paths,buildings)
 for(const p of paths)for(let j=1;j<p.points.length;j++){
  const [x,z]=p.points[j-1],[a,b]=p.points[j],u=a-x,v=b-z
  if(u*u+v*v<.001)continue
  const half=p.width/2,reach=half+9
  const seg={x,z,u,v,half,inv:1/(u*u+v*v),type:p.surface,entry:p.entry,id:p.id}
  segments.push(seg)
  lanes.insert(seg,min(x,a)-reach,min(z,b)-reach,max(x,a)+reach,max(z,b)+reach)
 }
 function path(x,z){
  let d=40
  for(const r of lanes.get(x,z)){
   d=min(d,segmentDistance(r,x,z))
  }
  return d
 }
 const decks=docks.map(([x,z,w,d])=>{
  const b={x,z:z+d*.5,w,d,y:1.13,rot:0}
  stamp(port,b,1)
  return b
 })
 function insideDock(x,z){
  for(const b of port.get(x,z))if(outline(b,x,z)<.001)return true
  return false
 }
 const skerries=[[-400,-162,4.8,8,3.18],[147,-548,3.1,5.7,2.16],[-406,519,2.2,5.8,1.75]].map(([x,z,r,R,y])=>({x,z,r,R,y}))
 const dunes=[[437,350,15,3.3],[379,452,13,2.5],[372,460,16,3.6],[366,472,15,2.7],
   [-83,509,15,2.9],[-164,535,14,2.3],[-184,534,14,3.6],[-195,536,15,2.9],[-444,462,16,3.6],[-504,394,14,2.6],
   [-524,373,17,3.7],[-557,322,17,2.9],[-566,252,18,3.8],[-576,233,14,2.8],[-567,212,18,3.6]]
 const samples=ready||new Float32Array(ROW*ROW)
 function terrainPoint(x,z){
  if(x*x+z*z>633616)return -28
  let y=blockHeight(x,z)
  if(y>0||x>15&&x<120&&z>250&&z<289){
   let bdist=15,level=0,n=0
   for(const b of venues.get(x,z)){
    const d=squareGap(b,x,z)
    if(d<1.61)return b.y
    if(d<14){
     const w=(1-d/14)**2/(d-.6)**2
     bdist=min(bdist,d);level+=w*b.y;n+=w
    }
   }
   if(n)y=mix(level/n,y,smooth(1.61,14,bdist))
  }
  // A continuous, shallow landing to the timber piers.
  if(x>15&&x<124&&z>276&&z<300){
    const edge=smooth(15,34,x)*smooth(124,100,x)
    const slope=mix(1.88,1.075,smooth(279,286,z))
    y=mix(y,slope,edge*smooth(276,279,z)*smooth(296,284,z))
  }
  return y
 }
 if(!ready){
 for(let v=0;v<=SIZE;v++)for(let u=0;u<=SIZE;u++)samples[v*ROW+u]=terrainPoint(STEP*u-side,STEP*v-side)
 // A glacial landscape needs long rolling grades. A separable low-pass
 // removes noise from trail heights without losing the granite terraces.
 const tmp=new Float32Array(samples.length),fine=new Uint8Array(samples.length)
 for(let i=0;i<samples.length;i++){
   const y=samples[i]
   if(y<0||y>0&&y<1.6)continue
   const x=(i%ROW)*STEP-side,z=floor(i/ROW)*STEP-side
   let r=13
   for(const b of venues.get(x,z))r=min(r,squareGap(b,x,z))
   for(const b of stamps.get(x,z))r=min(r,squareGap(b,x,z))
   fine[i]=255*smooth(1.74,11,r)*smooth(1.6,5,y)
 }
 // A repeated 17-tap box. Preserve building aprons that must sit flush.
 const soften=(span,stride)=>{
   const cross=stride===1?ROW:1
   for(let i=0;i<ROW;i++){
    const first=i*cross
    let total=samples[first]*span
    for(let j=0;j<=span;j++)total+=samples[first+j*stride]
    for(let j=0;j<ROW;j++){
     const at=first+stride*j
     const h=total/(span*2+1)
     tmp[at]=mix(samples[at],max(.02,h),fine[at]/255)
     total+=samples[first+min(SIZE,j+span+1)*stride]-samples[first+max(0,j-span)*stride]
    }
   }
   samples.set(tmp)
 }
 for(let j=0;j<3;j++){soften(8,1);soften(8,ROW)}
 // Use the same longitudinal limit whichever way the path is ridden.
 // Soften the banks outside its edge, with fixed floors and pitches.
 const nodes=[],bend=new Uint8Array(samples.length)
 for(const seg of segments){
   const k=Math.ceil(Math.sqrt(1/seg.inv)/STEP)
   for(let j=0;j<=k;j++){
    const u=Math.round((seg.x+seg.u*j/k+side)/STEP)
    const v=Math.round((seg.z+seg.v*j/k+side)/STEP)
    for(let a=u-8;a<=u+8;a++)for(let b=v-8;b<=v+8;b++){
      const n=a+b*ROW
      const e=sqrt((a-u)**2+(b-v)**2)*STEP-seg.half
      if(e>8||samples[n]<.03)continue
      const value=1+floor(254*smooth(8,2,e))
      if(!bend[n])nodes.push(n)
      bend[n]=max(bend[n],value)
    }
   }
 }
 for(const n of nodes)if(fine[n]===0){
  const x=(n%ROW)*STEP-side,z=floor(n/ROW)*STEP-side
  if(!venues.get(x,z).some(b=>outline(b,x,z,1.85)<0)&&!stamps.get(x,z).some(p=>outline(p,x,z,.5)<0))fine[n]=240
 }
 // Two distance envelopes raise the approaches and trim the crests.
 // Keep adjoining storefronts fixed, with gentle easements between.
 const low=new Float32Array(samples),high=new Float32Array(samples)
 const lbound=new Float32Array(samples.length).fill(-200),hbound=new Float32Array(samples.length).fill(200)
 const list=new Uint32Array(nodes).sort()
 for(const i of list)if(!fine[i])lbound[i]=hbound[i]=samples[i]
 const stride=[1,ROW,ROW+1,ROW-1]
 for(let pass=0;pass<8;pass++){
   const r=pass%2?-1:1
   for(let k=pass%2?list.length-1:0; k>=0&&k<list.length;k+=r){
     const i=list[k]
     for(let j=0;j<4;j++){
       const l=i-stride[j]*r
       if(!bend[l])continue
       const step=STEP*(.213+.66*(1-min(bend[l],bend[i])/255))*(j>1?1.414:1)
       low[i]=max(low[i],low[l]-step);high[i]=min(high[i],high[l]+step)
       lbound[i]=max(lbound[i],lbound[l]-step);hbound[i]=min(hbound[i],hbound[l]+step)
     }
   }
 }
 for(const i of list)if(fine[i]){
  const guess=(low[i]+high[i])*.5,b=bend[i]/255,lo=lbound[i],hi=hbound[i]
  samples[i]=mix(samples[i],lo>hi?(hi+lo)*.5:clamp(guess,lo,hi),b)
 }
 for(let k=0;k<4;k++){
  for(const i of list)if(fine[i])tmp[i]=.2*(samples[i]+samples[i-1]+samples[i+1]+samples[i+ROW]+samples[i-ROW])
  for(const i of list)if(fine[i])samples[i]=mix(samples[i],tmp[i],bend[i]/255)
 }
 // A packed-earth lip beside the paved hill. The long face carries
 // speed into the air. The short face falls away beneath the rider.
 for(let v=0;v<=SIZE;v++){
  const z=STEP*v-side
  if(z<124||z>145)continue
  for(let u=0;u<=SIZE;u++){
    const x=STEP*u-side-54,zz=z-135,along=x*.815+zz*.579,sideways=abs(x*.579-zz*.815)
    const roll=smooth(-5.8,-1,along)*smooth(2.45,-.1,along)*smooth(3.75,1.18,sideways)
    samples[v*ROW+u]+=1.46*roll
  }
 }
 // Packed gravel where the piers meet the beach. Ease the dry grades to
 // within a plank of deck height while retaining the boat channels.
 for(let v=0;v<=SIZE;v++){
   const z=STEP*v-side
   if(z<275||z>355)continue
   for(let u=0;u<=SIZE;u++){
     const x=STEP*u-side,i=v*ROW+u,y=samples[i]
     if(x<2||x>93||y<=-.12||y>=1.104)continue
     let gap=7
     for(const deck of decks)gap=min(gap,outline(deck,x,z))
     if(gap<4.97)samples[i]=mix(y,1.104,smooth(4.97,.75,gap)*smooth(-.12,.19,y))
   }
 }
 // Shore contours, including three landing places out on the lake.
 // Modify the shared mesh, collision, water depth and save surface at once.
 function disc(cx,cz,r,shape){
   const x=(cx+side)/STEP,z=(cz+side)/STEP,n=r/STEP
   for(let i=Math.ceil(z-n);i<=z+n;i++)for(let j=Math.ceil(x-n);j<=x+n;j++){
     const d=STEP*hypot(i-z,j-x)
     if(d<r)samples[i*ROW+j]=shape(samples[i*ROW+j],d)
   }
 }
 for(const [x,z,r,y] of dunes)disc(x,z,r,(h,d)=>h+y*smooth(r,1.03,d))
 // Soundings at each of the seven dive buoys. A protected patch of
 // lake bed keeps each surveyed reef at a comfortable dive depth.
 const shelves=[[429,487],[523,207],[614,-92],[366,-444],[40,-630],[-405,-502],[-623,92]]
 for(const [x,z] of shelves){
   const d=shore(x,z)
   disc(x,z,38,(h,r)=>h>=-.04?h:mix(h,-7.664+(7.664+.162*d)*smooth(6,25,r),smooth(38,13,r)*smooth(-.29,-1.36,h)))
 }
 // The deckheads are too low to be part of the ridge's road
 // grade envelope. Cut the last few metres into the gravel by hand.
 for(const a of slips){
   const r=208,grade=a.id==='ledge'?.279:.256
   disc(a.x,a.z,r,(h,d)=>{
      if(h<=0)return h
      const lip=1.13+max(.0,d-2.1)*grade+max(0,d-18)*(.332-grade)
      return mix(h,mix(min(h,lip),1.13,smooth(2.12,1.55,d)),smooth(r,r*.74,d)*smooth(.0,.35,h))
   })
 }
 // A submerged shelf beneath The Sounding, which stands free
 // between the two arms of the North Head inlet.
 disc(147,-548,34,(h,d)=>mix(h,-1.246-.041*d,smooth(34,7,d)))
 for(const a of skerries)disc(a.x,a.z,a.R,(h,d)=>mix(h,a.y,smooth(a.R,a.r,d)))
 raiseSill({side,step:STEP,row:ROW,samples})
 for(let i=0;i<samples.length;i++)samples[i]=Math.round(samples[i]*320)/320
 }
 // The same triangular interpolation as the near mesh. No different
 // collision height under the person's feet, even on the edge of a quay.
 function land(x,z){
   const u=(x+side)/STEP,v=(z+side)/STEP
   if(u<0||v<0||u>=SIZE||v>=SIZE)return -18
   const a=floor(u),b=floor(v),r=u-a,s=v-b,i=b*ROW+a
   if(r+s<1)return (1-r-s)*samples[i]+r*samples[i+1]+s*samples[i+ROW]
   return (r+s-1)*samples[i+ROW+1]+(1-r)*samples[i+ROW]+(1-s)*samples[i+1]
 }
 const shield=scarps(land)
 function height(x,z){
   const y=shield.height(x,z)
   return y<1.13&&insideDock(x,z)?1.13:y
 }
 function surface(x,z){
   if(insideDock(x,z)&&land(x,z)<1.19)return 'wood'
   const h=height(x,z)
   if(h>land(x,z)+.026)return 'stone'
   if(h<-.06)return 'water'
   if(indoor(x,z))return 'indoor'
   for(const b of venues.get(x,z))if(onLanding(b,x,z))return 'stone'
   if(z>=46.5&&z<=121.5&&abs(x-.65*clamp(floor((z-46.5)/15),0,4)**2)<7)return 'stone'
   for(const p of stamps.get(x,z))if(p.surface&&outline(p,x,z)<0)return p.surface
   let d=.03,s=h<1.85?'sand':'grass'
   for(const seg of lanes.get(x,z)){
     const gap=segmentDistance(seg,x,z)
     if(gap<d){s=seg.type;d=gap}
   }
   return s
 }
 const collision=solids(height)
 shield.reserve(collision)
 const restrictions=[]
 function reserve(x,z,radius,tag){restrictions.push({x,z,r:radius,tag})}
 for(const s of spots){
   s.y=height(s.x,s.z)
   reserve(s.x,s.z,s.kind==='rack'?3.6:3.05,s.id)
 }
 reserve(1.8,21,5,'quad')
 reserve(-238,-197,9.55,'spawn')
 reserve(-227,-189,12.5,'outlook')
 reserve(-215,-182,15.4,'way')
 for(const b of buildings)for(const door of b.doors){
   const ux=door==='left'?-1:door==='right'?1:0,uz=door==='front'?1:door==='back'?-1:0
   const inside=ux?b.w*.5:b.d*.5
   const [x,z]=offset(b,ux*(inside+1.95),uz*(inside+1.95))
   reserve(x,z,3.6,b.id)
 }
 const keep=index()
 for(const p of restrictions)keep.insert(p,p.x-p.r-8,p.z-p.r-8,p.x+p.r+8,p.z+p.r+8)
 function plantable(x,z,radius=0){
  if(shield.near?.(x,z,radius))return false
  if(shore(x,z)<3+radius||land(x,z)<.38||insideDock(x,z)||path(x,z)<radius+.2)return false
  // Main lawns, harbour pier and cider festival have curated shade.
  if(abs(x)<34&&z>-57&&z<50||x>13&&x<125&&z>242&&z<319)return false
  for(const b of venues.get(x,z))if(outline(b,x,z)<radius+2.2)return false
  for(const b of stamps.get(x,z))if(b.surface&&outline(b,x,z)<radius+1.5)return false
  for(const p of keep.get(x,z))if((p.x-x)**2+(p.z-z)**2<(radius+p.r)**2)return false
  for(const v of groveSites)if((x-v.x)**2+(z-v.z)**2<(radius+3.4)**2)return false
  return collision.clear(x,z,radius+.18)
 }
 function district(x,z){
   if(shore(x,z)<-21)return 'Lake Superior'
   if(z<-198)return places[x<-120?'mounts':'cliff']
   if(z<-80&&x< -185||x< -180&&z<134)return places.pitch
   if(x< -85&&z>140)return places.orchard
   if(x< -70&&z>-104)return places.low
   if(z<-64&&x<154)return places.chemist
   if(x>160&&z>165)return places.steps
   if(x>91&&z<146)return places.fens
   if(z>=144)return places.shore
   return places[z>43?'brock':'jubilee']
 }
 const levels=storeys(height,indoor)
 function deck(x,z,y){
   const h=levels.deck(x,z,y)
   return shield.deck?.(x,z,y,h)??h
 }
 return {...layout,shield,...collision,...levels,deck,dunes,skerries,byId,lanes,segments,stamps,port,decks,venues,insideDock,path,offset,local,district,outline,land,shore,indoor,
  height,surface,plantable,segmentDistance,grid:{size:SIZE,row:ROW,half:side,step:STEP,samples}}
}
export const buildWorld=world

