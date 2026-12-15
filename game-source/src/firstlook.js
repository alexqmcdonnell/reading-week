// The landing on the old winter slide. One long whaleback of rock runs
// down through the birches. Ride the old trail, take the cut, or look up.
const {hypot,max,min,sin,cos,abs}=Math
const smooth=(a,b,t)=>(t=min(1,max(0,(t-a)/(b-a))),t*t*(3-2*t))
export const overlook={x:-238,z:-197,yaw:2.24}
export const longBike={x:-235.36,z:-197.29,yaw:1.22}
export function raiseSill(grid){
 const {side,step,row,samples}=grid
 for(let i=Math.floor((overlook.z-52+side)/step);i*step-side<overlook.z+29;i++){
  for(let j=Math.floor((overlook.x-44+side)/step);j*step-side<overlook.x+27;j++){
    const k=i*row+j,x=j*step-side-overlook.x,z=i*step-side-overlook.z
    const f=x*.786+z*.618,l=z*.786-x*.618
    // A leaning vein of feldspar. The lip faces the lake and the path
    // doubles back on the shaded side to rejoin Loose Leaf Descent.
    const knuckle=1.2*sin(.38*l+.03*f)+.57*sin(.61*l)
    const far=smooth(17.3,5.7,f+knuckle)
    const vein=l-min(0,f+5)*.208+.49*sin(f*.31)
    const out=vein<0?smooth(-15.7,-8.6,vein):smooth(13.92,6.51,vein)
    const back=smooth(-49.5,-35.5,f)
    const amount=far*out*back
    if(amount<=0)continue
    const target=56.75-.009*f+.184*min(0,f+5)+.034*sin(l*.68)+.084*sin(f*.38)
    const y=samples[k]
    samples[k]=y+max(0,target-y)*amount
  }
 }
}
