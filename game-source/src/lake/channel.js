// Signed distance to the closest shore, including the inside of each
// inlet. Keep the return current just inside the edge of a valid save.
export function offshore(w,x,z){
 return Math.max(-w.shore(x,z),Math.hypot(x,z)-652)
}
