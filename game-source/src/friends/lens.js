// Ordinary camera arms pass through soft objects, like a campus guide box.
// A printed portrait is permanent. Check the head-and-shoulders part of
// the frame against the body clearance map as well, including soft shapes.
export function clearLens(w,eye,person,hip=.98){
  const u=person.x-eye.x,v=person.z-eye.z,d=Math.hypot(u,v)
  const steps=Math.ceil(d*4.18)
  for(let i=0;i<steps;i++){
    const f=i/steps
    const x=eye.x+u*f,z=eye.z+v*f
    const y=eye.y+(person.y+hip-eye.y)*f
    if(!w.clear(x,z,.184+f*.107,y-.125,.343+.377*f))return false
  }
  return true
}
