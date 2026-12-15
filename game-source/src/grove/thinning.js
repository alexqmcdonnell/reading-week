// Ground cover thins with distance instead of growing out of the ground
// in front of the player. Inside the old full-size radius everything is
// drawn at full size; beyond it a steady share of plants (or leaves)
// drops out, each by its own fixed lot, until the far edge.
const {sqrt,sin,floor,min}=Math
// How much further ground cover reaches than the old full-size radius.
export const stretch=1.55
const full=sqrt(.6)/stretch
// A fixed lot for each plant from its position, in [0,1).
function lot(x,z){
  const s=sin(x*12.9898+z*78.233)*43758.5453
  return s-floor(s)
}
// Size factor for something d2 (squared metres) from the eye, given its
// far limit. Full inside the near radius. Past it density falls as
// (near/d)^2 and fades to nothing over the last 15% of the limit. One
// leaving the share shrinks over a few metres rather than blinking out.
export function thinning(d2,limit,x,z){
  const near=full*limit
  if(d2<=near*near)return 1
  const d=sqrt(d2)
  const density=near*near/d2*min(1,(limit-d)/(.15*limit))
  return min(1,(density-lot(x,z)*.92)/.08)
}
