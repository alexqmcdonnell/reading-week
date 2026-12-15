// Shared survey for planting, the rig and the player's route.
const {sin,cos,PI,hypot,atan2,max,min,abs}=Math
export function leg(start,end){
  const x=end.x-start.x,z=end.z-start.z,length=hypot(x,z)
  return {x:start.x,y:start.y,z:start.z,dx:x/length,dz:z/length,end,yaw:atan2(x,-z),length}
}
export function watch(dock){
  return [
    {x:dock.x-6.22,z:dock.z+5.25,y:dock.y+.23},
    {x:dock.x-14.38,z:dock.z+5.17,y:dock.y+.61}
  ]
}
export function trail(site,w){
  const anchors=[[0,0,.03],[-11,1,4.75],[-11.6,27,6.64],[-32,27,8.5],[-17,35,11.62],[5.7,2,0]]
    .map(([a,b,h])=>({x:site.x+a,z:site.z+b,y:h?site.y+h:w.height(site.x+a,site.z+b)+.058}))
  return anchors.slice(0,-1).map((start,i)=>({
    ...leg(start,anchors[i+1]),i,
    count:[27,51,6,24,1][i],slack:[0,1.36,.47,.68,1.92][i]
  }))
}

// The shore can change the sequence of wild saplings. Give the club
// space between crowns even after a new grove is planted. Keep the short
// saplings below clear spans and avoid displacing any planted landmarks.
export function knotGrove(w){
  const site=w.spots?.find(p=>p.id==='eastern')
  if(!site)return null
  const route=trail(site,w),dock=route[1],[middle,base]=watch(dock)
  const survey=route.concat(leg(dock,middle),leg(middle,base))
  function nearby(x,z){
    return abs(x-site.x+13)<32&&abs(z-site.z-17)<29
  }
  function relocate(x,z,R,H,seed){
    const x0=x,z0=z
    for(let k=0;k<6;k++){
      let dx=0,dz=0,maxOverlap=0
      for(const s of survey){
        const along=(x-s.x)*s.dx+(z-s.z)*s.dz
        const dist=max(0,min(s.length,along)),u=dist/s.length
        const a=x-s.x-dist*s.dx,b=z-s.z-dist*s.dz
        const d=hypot(a,b)
        if(d>R+2.26)continue
        const low=s.y+(s.end.y-s.y)*u-sin(PI*u)*(s.slack??2.52)
        if(d>1.65&&low>w.height(x,z)+H+1.07)continue
        const clearance=.953*R+(s.i===4?1.893:1.591)
        const overlap=clearance-d
        if(overlap<=maxOverlap)continue
        maxOverlap=overlap
        dx=d>.031?a/d:sin(seed)
        dz=d>.031?b/d:cos(seed)
      }
      if(maxOverlap<=0)return {x,z}
      x+=dx*(maxOverlap+.486);z+=dz*(maxOverlap+.486)
      if(hypot(x-x0,z-z0)>8.46)break
    }
    return null
  }
  return {nearby,relocate}
}
