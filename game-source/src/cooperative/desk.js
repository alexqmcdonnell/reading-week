// The shop's long green beam is a teaching instrument. Its twin is
// at the nearest corner of the market. Leave all four barn aisles clear.
export function depot(l){
 const market=l.b.id==='market'
 const x=market?3.267:-.695,z=market?2.827:-5.018,r=market?-Math.PI/2:0
 const {sin,cos}=Math
 l.block(x,z,2.499,1.057,r,1.36)
 l.rug(x+sin(r)*.495,z+cos(r)*.495,2.83,2.305,r,'woven',{c:0x174933})
 l.glow(x,z,2.373,3.061,.89)
 l.mark('cargo',x,z,r,1.422,1.215,{label:'Balance the baskets',icon:'pack',skill:'social'})
 return {x:x-.92*sin(r),z:z-.92*cos(r),r:r+Math.PI}
}
