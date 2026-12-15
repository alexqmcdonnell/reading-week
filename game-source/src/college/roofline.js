// Gliders query the finished masonry directly. The upper surface of a
// skylight, coping stone, chimney or lantern counts just like the roof.
// Only build a local index when someone actually crosses that roof.
const {abs,min,max,floor,ceil}=Math
const cell=2.4,margin=4.8,epsilon=.000003
const meshes=r=>[r.main,r.trim,r.pane]
function survey(b,row){
 const X=b.w*.5+margin,Z=b.d*.5+margin
 const columns=ceil(X*2/cell),rows=ceil(Z*2/cell)
 const bins=Array(columns*rows)
 const source=meshes(row).filter(Boolean).map(mesh=>{
  const g=mesh.geometry
  return {p:g.attributes.position.array,i:g.userData.original||g.index.array,k:mesh.scale.y}
 })
 for(let s=0;s<source.length;s++){
  const {p,i,k}=source[s]
  const limit=(b.eaveY-b.y-.51)/k
  for(let j=0;j<i.length;j+=3){
   const a=i[j]*3,d=i[j+1]*3,e=i[j+2]*3
   if(p[a+1]<limit&&p[d+1]<limit&&p[e+1]<limit)continue
   const x=p[a],z=p[a+2],u=p[d],v=p[d+2],h=p[e],l=p[e+2]
   if(abs((u-x)*(l-z)-(v-z)*(h-x))<.0000001)continue
   const x0=max(0,floor((X+min(x,u,h)*k-epsilon)/cell))
   const x1=min(columns-1,floor((X+max(x,u,h)*k+epsilon)/cell))
   const z0=max(0,floor((Z+min(z,v,l)*k-epsilon)/cell))
   const z1=min(rows-1,floor((Z+max(z,v,l)*k+epsilon)/cell))
   for(let m=z0;m<=z1;m++)for(let n=x0;n<=x1;n++){
    const id=m*columns+n
    ;(bins[id]??=[]).push(j*4+s)
   }
  }
 }
 return {columns,bins,source,X,Z}
}
function height(b,grid,x,z){
 const {columns,bins,source,X,Z}=grid
 const refs=bins[floor((x+X)/cell)+columns*floor((z+Z)/cell)]
 let top=abs(x)<=b.w*.5&&abs(z)<=b.d*.5?b.eaveY-b.y-.084:-Infinity
 if(refs)for(let n=0;n<refs.length;n++){
  const record=refs[n],{p,i,k}=source[record&3],j=record>>2
  const a=3*i[j],d=3*i[j+1],e=3*i[j+2]
  const ax=p[a],az=p[a+2],dx=p[d]-ax,dz=p[d+2]-az,ex=p[e]-ax,ez=p[e+2]-az
  const rx=x/k-ax,rz=z/k-az,area=dx*ez-dz*ex
  const D=(rx*ez-rz*ex)/area
  if(D< -epsilon||D>1+epsilon)continue
  const E=(rz*dx-rx*dz)/area
  if(E< -epsilon||D+E>1+epsilon)continue
  const y=p[a+1]
  top=max(top,(y+D*(p[d+1]-y)+E*(p[e+1]-y))*k)
 }
 return top===-Infinity?null:b.y+top
}
export function roofline(world,finish){
 const buildings=new Map(),cache=new Map()
 world.roofY=(b,u,v)=>{
  const row=buildings.get(b)
  if(!row||!Number.isFinite(u)||!Number.isFinite(v)||
     abs(u)>=b.w*.5+margin||abs(v)>=b.d*.5+margin)return null
  let grid=cache.get(b)
  if(!grid){
   if(!row.trim)finish(row)
   grid=survey(b,row)
   if(cache.size>=8)cache.delete(cache.keys().next().value)
   cache.set(b,grid)
  }
  return height(b,grid,u,v)
 }
 const mount=(s,row)=>{
  const b=s.b
  buildings.set(b,row)
  b.eaveY=b.y+s.cap
  b.terrace=s.ribbon&&s.form!=='dome'&&s.form!=='saw'&&s.form!=='rink'
  let high=max(s.cap,Math.round((s.fine.crest||0)*512)/512)
  for(const mesh of meshes(row)){
   if(!mesh)continue
   const p=mesh.geometry.attributes.position.array,k=mesh.scale.y
   let y=high/k
   for(let i=1;i<p.length;i+=3)y=max(y,p[i])
   high=y*k
  }
  b.apexY=b.y+high
 }
 mount.evict=b=>cache.delete(b)
 return mount
}
