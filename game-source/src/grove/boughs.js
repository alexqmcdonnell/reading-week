// Prune the wall side of a crown without moving its trunk or making the
// rest of the tree smaller. Pack the four setbacks in one unused instance
// scalar. Each is in quarter metres, up to the widest reach of a branch.
// The level changes and the shadow pass use the same eased branch shape.
const {abs,max,min,floor}=Math
export function setbacks(w,t){
 if(!w.venues)return 0
 let west=63,east=63,north=63,south=63
 const reach=t.radius*1.42+1.18
 for(const b of w.venues.get(t.x,t.z)){
   const ax=t.x-b.x,az=t.z-b.z
   // All current campus footprints follow the cardinal shoreline axes.
   const x=abs(ax)-(abs(b.cs)*b.w+abs(b.sn)*b.d)*.5
   const z=abs(az)-(abs(b.cs)*b.d+abs(b.sn)*b.w)*.5
   const gap=max(x,z)
   if(gap>=reach)continue
   const stop=max(2,min(63,floor((gap-.765)*4)))
   if(x>=z){
    if(ax>0)west=min(west,stop)
    else east=min(east,stop)
   }else if(az>0)north=min(north,stop)
   else south=min(south,stop)
 }
 if(west+east+north+south===252)return 0
 return west+east*64+north*4096+south*262144
}

// Apply the exact same bend to the two ends of each roosting branch that
// light.js applies to its vertices. A bird still lands on the branch after
// the gardeners make room for a second-storey window.
function trim(d,r){
 const k=max(0,abs(d)-r*.69)
 return d-Math.sign(d)*k*k/(.31*r+k)
}
export function branchPoint(t,p){
 let x=t.a*p.x-t.b*p.z,y=t.scale*p.y,z=t.b*p.x+t.a*p.z
 if(t.style===6){
   const h=max(0,min(1,p.y/17)),bend=max(0,min(1,(h-.32)/.14))
   const tip=max(0,min(1,(h-.23)/.22))
   y+=.2244*Math.sin(4.7*h)*max(0,x)
   x+=t.scale*(2.63*h*h+.89*bend*bend*(3-2*bend))+max(0,-x)*.61*tip*tip*(3-2*tip)
 }
 if(t.prune){
   const n=t.prune
   x=trim(x,((x<0?n:n>>6)&63)*.25)
   z=trim(z,((z<0?n>>12:n>>18)&63)*.25)
 }
 return {x:t.x+x,y:t.y+y,z:t.z+z}
}

