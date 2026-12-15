// Classes practise near the coves a little way beyond their boat sheds.
// Orient each training reach along the local soundings. Only the old
// timetable and the ferry cross the slalom course inside Tuck Bay.
import {sin,cos,TAU,V} from './kit.js'
// Measured against the coast on the 1921 chart. Keep the expensive
// full-ellipse shallow-water test in harbour/soundings.mjs, out of startup.
const sectors=[
 [72,472,49,24,.291], [63,-642,32,18,-.31],
 [541,137,49,31,1.64], [181,467,38,22,1.023],
 [-309,613,56,31,-.58],[-250.384,-632.848,32,18,-1.23],
 [-542.747,-225.596,32,18,1.29],[541.202,-345.593,32,18,-.117]
]
function oval(x,z,l,s,rotation){
 const east=cos(rotation),south=sin(rotation)
 const major=TAU*l,minor=TAU*s
 function getPointAt(t,out=V()){
   const i=cos(TAU*t)*l,j=sin(TAU*t)*s
   return out.set(x+east*i-south*j,0,z+south*i+east*j)
 }
 function getLength(){return .5*(major+minor)*(1+.25*((major-minor)/(major+minor))**2)}
 return {getPointAt,getLength,x,z,l,s}
}
export function routes(){
 return sectors.map(s=>oval(...s))
}
