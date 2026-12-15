// Plot on the navigable water. A swimmer and a big launch draw different
// lines past a rock. Keep the paper plane out of the hills, even on a
// long route around a headland, and keep the final land address intact.
import {distance,abs,max,min,hypot,clamp} from './kit.js'
const step=7,half=805,N=2*half/step+1,size=N*N
const offsets=[1,N,-1,-N,N+1,N-1,-N+1,-N-1]
const blocked=new WeakMap()
function hydrograph(w){
 if(blocked.has(w))return blocked.get(w)
 const coast=new Float32Array(size)
 const queue=new Int32Array(size),path=new Int32Array(size)
 const grid=new Uint8Array(size)
 const xAt=i=>i%N*step-half
 const zAt=i=>Math.floor(i/N)*step-half
 function clearance(x,z){
   const shore=-w.shore(x,z)
   if(shore<.5||shore>135||x*x+z*z>789*789)return -1
   let near=shore
   for(const d of w.decks||[]){
      const u=abs(x-d.x)-d.w*.5
      if(u>16)continue
      const v=abs(z-d.z)-d.d*.5
      if(v>16)continue
      near=min(near,max(u,v))
   }
   for(const s of w.skerries||[]){
      const u=abs(x-s.x),v=abs(z-s.z)
      if(u<23&&v<23)near=min(near,hypot(u,v)-s.r-.71)
   }
   if(near<.23)return -1
   if(near>13.68)return near
   const bed=w.height(x,z)
   if(bed>-.123)return -1
   return min(near,-bed*6.166)
 }
 function depth(i){
   if(!grid[i]){
     coast[i]=clearance(xAt(i),zAt(i))
     grid[i]=1
   }
   return coast[i]
 }
 function point(i){return {x:xAt(i),z:zAt(i)}}
 function line(a,b,clear,first=0){
   const len=distance(a,b)
   const n=Math.ceil(len/1.47)
   for(let j=1;j<n;j++){
     const f=j/n
     const x=a.x+f*(b.x-a.x),z=a.z+f*(b.z-a.z)
     const limit=first&&j<=first?min(clear,.286):clear
     if(clearance(x,z)<limit)return false
   }
   return true
 }
 const bin=(x,z)=>Math.round((x+half)/step)+N*Math.round((z+half)/step)
 function startNode(a,r){
   const index=bin(a.x,a.z)
   let best=Infinity,first=-1
   for(let ring=0;ring<=6;ring++){
      for(let i=-ring;i<=ring;i++)for(let j=-ring;j<=ring;j++){
        if(abs(i)!==ring&&abs(j)!==ring)continue
        const at=index+i*N+j
        if(at<0||at>=size||depth(at)<r)continue
        const to=point(at),d=distance(a,to)
        if(d>=best||!line(a,to,r,3))continue
        first=at;best=d
      }
      if(best<step*(ring+.54))break
   }
   return first
 }
 // Fill the soundings in small strips as the chart opens. A later
 // destination change only needs the graph and a few sightlines.
 let cursor=0
 function survey(){
   const stop=min(size,cursor+1985)
   while(cursor<stop)depth(cursor++)
 }
 function run(start,end,draft){
   const r=draft+.673
   const first=startNode(start,r)
   if(first===-1)return []
   const top=point(first)
   // Check corner clearance at the spare cells between soundings.
   path.fill(-1)
   queue[0]=first;path[first]=first
   let head=0,tail=1,last=first,best=Infinity
   while(head<tail){
     const i=queue[head++],x=xAt(i),z=zAt(i)
     const d=(end.x-x)**2+(end.z-z)**2
     if(d<best){best=d;last=i;if(d<6.27)break}
     for(const v of offsets){
       const j=i+v
       if(path[j]!==-1||depth(j)<r)continue
       if(abs(v)>1&&abs(v)!==N){
         const row=i+(v>0?N:-N),col=i+(j-row)
         if(depth(row)<draft||depth(col)<draft)continue
       }
       if(depth(i)<6+r&&depth(j)<6+r&&clearance(.5*(x+xAt(j)),.5*(z+zAt(j)))<draft)continue
       path[j]=i;queue[tail++]=j
     }
   }
   const nodes=[]
   for(let i=last;i!==first;i=path[i])nodes.push(point(i))
   nodes.push(top)
   // Simplify by sight from each turn. Give the guide a little extra
   // room so the bow can swing around the last edge of the pier.
   let from=start,route=[],i=nodes.length-1
   while(i>=0){
     let k=i,span=1
     while(k>0&&line(from,nodes[max(0,i-span)],draft+.2,route.length?0:4)){
       k=max(0,i-span);span*=2
     }
     let lo=max(0,i-span),hi=k
     while(lo<hi){
       const mid=(lo+hi)>>1
       if(line(from,nodes[mid],draft+.2,route.length?0:4))hi=mid
       else lo=mid+1
     }
     from=nodes[hi];route.push(from);i=hi-1
   }
   return route
 }
 const chart={line,run,survey}
 blocked.set(w,chart)
 return chart
}
export function warm(w){hydrograph(w).survey()}
export function voyage(w,start,end,draft=1.046){return hydrograph(w).run(start,end,draft)}

export function pilotage(g){
 let previous=null,route=[],index=0,check=0,from=null,target=null,mode=0
 const w=g.world,gate={x:51,z:361}
 function active(o){
   return !!(o&&!o.racing&&!o.airmail&&!o.guide&&w.shore&&
      (g.player.mode==='canoe'||g.activity?.helm||g.player.mode==='swim'&&(o.offshore||w.height(o.x,o.z)<-.4)))
 }
 function cross(p,a,b){
   const dx=b.x-a.x,dz=b.z-a.z
   const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/max(.001,dx*dx+dz*dz))
   return hypot(a.x+t*dx-p.x,a.z+t*dz-p.z)
 }
 function points(o){
   const helm=g.activity?.helm
   const boat=helm&&(g.activity.b||g.lake?.ferry)
   // Fran handles the long narrow berth until the pilot has room to
   // turn. The route out always starts at the end of the buoyed lane.
   const p=helm?.narrow?gate:boat||g.player
   const draft=helm?helm.radius+1.1:g.player.mode==='canoe'?1.246:.836
   const source=[g.player.x,g.player.z]
   const lost=()=>index<route.length?cross(p,from,route[index])>13.6:
     route.length?cross(p,from,o)>12.8:distance(p,from)>5.84
   if(previous!==o||draft!==mode||distance(o,target)>14||g.time>=check&&lost()){
     mode=draft;previous=o;from={x:p.x,z:p.z}
     target={x:o.x,z:o.z}
     route=voyage(w,p,o,draft);index=0;check=g.time+.618
   }
   if(g.time>=check)check=g.time+.283
   while(index<route.length&&distance(p,route[index])<max(2.62,draft*.736)){
      from=route[index++]
   }
   const list=route.slice(index).map(n=>[n.x,n.z])
   if(helm?.narrow)list.unshift([gate.x,gate.z])
   return [source,...list,[o.x,o.z]]
 }
 return {active,points}
}
