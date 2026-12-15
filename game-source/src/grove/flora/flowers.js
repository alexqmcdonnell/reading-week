// Flowering plants of the meadow and the tended beds.
const {PI,cos,sin}=Math
export default {
  // Ox-eye daisies: a knot of narrow leaves and a handful of white
  // flowers on thin stalks, the tallest about .66 up the card.
  4:{name:'daisy',build(K,lod){
    const stems=['#808937','#697d2c','#638444','#707433']
    const whites=['#f8fbda','#ffedd4','#fffffa','#ffebc5']
    if(lod){
      K.scatter(4,.2,(x,z,i,a,t)=>{
        K.blade({x:x*.6,z:z*.6,yaw:a,len:.3,w:.2,lean:.5,bend:.6,seg:1,c0:stems[1],c1:stems[2]})
        K.flower({at:[x*1.25,.42+.2*K.r(),z*1.25],yaw:a,tilt:.3,n:4,r:.115,eye:.012,cup:.1,spin:K.r()*3,
          c0:'#efa727',c1:whites[i],centre:null})
      },.4)
      return
    }
    K.scatter(7,.2,(x,z,i,a)=>K.leaf({at:[x*.5,K.ROOT,z*.5],yaw:a+K.range(-.5,.5),pitch:K.range(.55,1.05),
      len:K.range(.26,.4),w:.085,fold:.35,droop:.12,c0:'#56702f',c1:K.pick(stems)}),.6)
    K.scatter(5,.26,(x,z,i,a,t)=>{
      const top=[x*1.25,.36+.3*(1-t*.7)+K.range(-.04,.04),z*1.25]
      const foot=[x*.35,K.ROOT,z*.35],knee=[(foot[0]+top[0])*.5+K.range(-.03,.03),top[1]*.5,(foot[2]+top[2])*.5+K.range(-.03,.03)]
      const green=K.pick(stems)
      K.stem({from:foot,to:knee,r0:.016,r1:.011,c0:'#56702f',c1:green,sides:2+1})
      K.stem({from:knee,to:top,r0:.011,r1:0,c0:green,c1:green})
      K.flower({at:top,yaw:a+K.range(-.5,.5),tilt:K.range(.2,.55),n:7,r:K.range(.085,.105),eye:.03,cup:.16,
        spin:K.r()*3,c0:K.blend(whites[i%4],'#cfd6a8',.35),c1:whites[i%4],centre:'#efa727',sides:3})
    },.5)
  }}
}
