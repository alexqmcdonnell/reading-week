// The old survey party's four launch points. A common description for
// the collision deck, nautical chart, mooring, brass bell and hand‑rail.
const sites=[
 // id, station, canoe, foot x/z, outward x/z, length, width, hull, bag
 ['sounder','Sounding Slip','Lead Line',149,-473,-1,0,10,3.18,0x725486,0xeda625],
 ['ledge','Stairs Narrows','Echo Lake',-169,-433,0,-1,11,3.02,0x277471,0xdc6546],
 ['comb','Osprey Landing','Kite Tail',320,-190,1,0,15,3.84,0xcf5a3e,0x185980],
 ['sawyer','Sawyer’s Cut','Cedar Waxwing',-407,96,0,1,36,3.32,0xac9022,0x872e35]
]
export const slips=sites.map(([id,name,craft,x,z,a,b,d,w,hull,bag],i)=>{
 const yaw=Math.atan2(a,-b)
 const pt=(u,v)=>[x+v*a-u*b,z+v*b+u*a]
 const way=(u,v)=>{const [x,z]=pt(u,v);return {x,z}}
 const berth=way(0,d+2.83)
 return {id,name,craft,x,z,a,b,d,w,hull,bag,yaw,i,pt,way,berth}
})
// x centre, z minimum, width and depth in the same coordinates as Tuck.
export const floatPlans=slips.map(({x,z,a,b,d,w})=>{
 const depth=b?d:w
 return [x+a*d*.5,z+b*d*.5-depth*.5,a?d:w,depth]
})
export const hulls=slips.map(s=>[s.id,s.craft,s.berth.x,s.berth.z,s.yaw,s.hull,s.bag])
