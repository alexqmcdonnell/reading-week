// Press the shortcut into the existing distance field. Blue is packed
// earth. The ordinary grass, loose gravel, night light, snow and rain
// shaders still draw the verge. No new mesh, decal, collider or path.
export function flatten(g,line){
  const tex=g.footbed,im=tex?.image,bytes=im?.data
  if(!tex?.isDataTexture||!(bytes instanceof Uint8Array)||im.width!==im.height||
     im.width<512||im.width>4096||bytes.length!==4*im.width*im.width)return
  const n=im.width,half=g.world.grid.half,unit=2*half/n
  const {min,max,ceil,floor,sin,round}=Math
  let pressed=false
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z
    const l=floor((min(x,a)+half-1.6)/unit),r=ceil((max(x,a)+half+1.6)/unit)
    const t=floor((min(z,b)+half-1.6)/unit),d=ceil((max(z,b)+half+1.6)/unit)
    const part={x,z,u,v,half:.247+unit*.154,inv:1/(u*u+v*v)}
    for(let j=t;j<=d;j++)for(let k=l;k<=r;k++){
       const px=(k+.5)*unit-half,pz=(j+.5)*unit-half
       const edge=g.world.segmentDistance(part,px,pz)
       const shade=round(127-44*edge+3.2*sin(px*1.3+pz*.47))
       const index=(j*n+k)*4+2
       if(shade>76&&shade>bytes[index]){bytes[index]=shade;pressed=true}
    }
  }
  if(pressed)tex.needsUpdate=true
  return pressed
}
