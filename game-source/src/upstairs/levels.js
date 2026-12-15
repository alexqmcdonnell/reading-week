// Plans live in the same local metres as the old ground-floor furniture.
// One rectangle is one light well. Flights rise towards local -Z.
// The other parts of each opening are clear down to the ground floor.
const drawings={
 bell:[
   [-6.08,6.08,-6.36,2.58,[-6.08,-3.28],[3.28,6.08]]
 ],
 archives:[
   [-2.52,4.68,-5.62,3.23,[1.78,4.68]]
 ],
 stage:[
   [-12.64,-9.76,-4.90,3.89,[-12.64,-9.76]],
   [-7.3,7.3,-7.69,1.03]
 ]
}
const {max,min}=Math
function clip(parts,[left,right,top,bottom]){
 const next=[]
 for(const [x,u,z,v] of parts){
   if(right<=x||left>=u||bottom<=z||top>=v){next.push([x,u,z,v]);continue}
   if(top>z)next.push([x,u,z,top])
   if(bottom<v)next.push([x,u,bottom,v])
   if(left>x)next.push([x,left,max(z,top),min(v,bottom)])
   if(right<u)next.push([right,u,max(z,top),min(v,bottom)])
 }
 return next
}
export function planLevel(b){
 const drawing=drawings[b.id]
 if(!drawing)return
 const rise=b.ceiling+.214
 const top=b.ceiling+(b.levels-1)*(b.kind==='hall'?3.99:3.47)-.047
 const stairs=[],rails=[],wells=[]
 let panels=[[-b.w/2+.13,b.w/2-.13,-b.d/2+.13,b.d/2-.13]]
 for(const [x,u,z,v,...flights] of drawing){
   wells.push([x,u,z,v])
   panels=clip(panels,[x,u,z,v])
   rails.push([x,v,u,v],[x,z,x,v],[u,z,u,v])
   let k=x
   for(const [left,right] of flights){
     if(k<left)rails.push([k,z,left,z])
     stairs.push({x:(left+right)/2,w:right-left,z,v,length:v-z,n:28})
     k=right
   }
   if(k<u)rails.push([k,z,u,z])
 }
 // Never occupy even part of the functioning lift and clock mechanism.
 if(b.id==='bell')panels=clip(panels,[-4.12,4.12,5.38,b.d/2])
 b.loft={stairs,rails,panels,wells,rise,top,y:b.y+rise,height:top-rise}
}
// Keep world.height strictly ground-level. Its hundreds of users include
// boat landings, wildlife, shadows and pedestrians walking under the loft.
// Returning to an old save with no Y hint therefore still starts downstairs.
export function storeys(height,indoor){
 function deck(x,z,y){
   const b=indoor(x,z),l=b?.loft
   if(!l||!Number.isFinite(y)||y>b.y+l.top+.065)return height(x,z)
   const u=b.cs*(x-b.x)-b.sn*(z-b.z),v=b.sn*(x-b.x)+b.cs*(z-b.z)
   for(const [left,right,top,bottom] of l.wells){
     if(u<=left||u>=right||v<=top||v>=bottom)continue
     for(const f of l.stairs)if(Math.abs(u-f.x)<=f.w/2&&v>f.z&&v<f.v){
       return b.y+(f.v-v)*l.rise/f.length
     }
     return b.y
   }
   return y>=l.y-.56?l.y:b.y
 }
 function headroom(x,z,y,b=indoor(x,z)){
   if(!b)return Infinity
   const l=b.loft,low=b.y+(b.ceiling||3.4)
   if(!l)return low
   const tall=b.y+l.top
   if(y>=l.y-.56)return tall
   const u=b.cs*(x-b.x)-b.sn*(z-b.z),v=b.sn*(x-b.x)+b.cs*(z-b.z)
   for(const [left,right,top,bottom] of l.wells){
     if(u>left&&u<right&&v>top&&v<bottom)return tall
   }
   return low
 }
 return {deck,headroom}
}
