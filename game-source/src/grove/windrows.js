// Autumn moves. Maples lose their broad leaves and pairs of keys,
// the west wind piles them in the gutter. A rider can scatter them.
// Keep the field in compact, bounded tiles so a day-long expedition
// never builds up a heap of old leaves in memory.
import {sweetheart} from './sweetheart.js'
import {random} from './leafprint.js'
import {stretch,thinning} from './thinning.js'
const {sin,cos,hypot,PI,min,max,floor,sqrt,abs}=Math
const turn=PI*2
const stride=12
function row(s,amount,lite,w){
  const sparse=lite?.59:1
  const count=Math.floor(amount*sparse)
  const data=new Float32Array(count*stride),r=random(s.seed^35262)
  const c=s.paint||{r:.85,g:.29,b:.017}
  let p=0
  const sapling=s.k===1
  const needle=s.k>=2
  const hill=s.line,airCount=needle?0:floor((hill?(s.seed%3?2:1):sapling?23:37)*sparse)
  const land=w.land||w.height
  // Group leaves in small eddies, allowing bare ground between them.
  let dx=0,dz=0,eddy=1
  for(let i=0;i<count;i++){
    if(i%7===0){
      const a=r()*turn,dist=s.radius*(.14+r()*.85)
      dx=cos(a)*dist;dz=sin(a)*dist
      eddy=.24+r()*1.33
    }
    const falling=i<airCount,key=falling&&!hill&&!sapling&&i%5===1
    const spread=!falling&&i%7<5
    const a=turn*r(),d=needle?s.radius*(.13+.686*sqrt(r())):spread?eddy*sqrt(r()):s.radius*(.14+1.33*sqrt(r()))
    let x=s.x+cos(a)*d+(spread?dx:0)
    let z=s.z+sin(a)*d+(spread?dz:0)
    if(hill){
      const u=(r()-.5)*s.length
      const dist=(r()-.5)*(.18+(r()<.72?.92:4.37)*r())
      x=s.x+s.shear*u+s.tangent*dist
      z=s.z+s.tangent*u-s.shear*dist
    }else if(s.site&&r()<.26){
      x+=(s.x<0?1:-1)*r()*6.6;z+=r()*4.15
    }
    const y=land(x,z)
    if(y<.19||w.indoor?.(x,z)||y<1.37&&w.insideDock?.(x,z))continue
    const sx=(land(x+.085,z)-land(x-.085,z))/.17
    const sz=(land(x,z+.085)-land(x,z-.085))/.17
    if(sx*sx+sz*sz>.81)continue
    const air=falling?1.34+r()*.68*s.height:0
    const size=(.128+.156*r())*(falling?(hill?.849:1.062):.871)*(sapling?.828:1)*(key?.713:1)
    const omega=r()*47.6
    const shade=falling?.81+r()*.54:.52+r()*.69
    const golden=r()**2,copper=r()
    data[p++]=x;data[p++]=y+.012+r()*.028;data[p++]=z;data[p++]=air
    data[p++]=needle?.38+.51*golden:key?.91:(.26+c.r*.772+.16*golden)*shade
    data[p++]=needle?.11+.34*golden:key?.58:(c.g*(.54+.56*copper)+golden*(.41-.26*c.g)+.012)*shade
    data[p++]=needle?.04+.065*golden:key?.169:(c.b+.004+.019*(1.-copper))*shade
    data[p++]=needle?4:key?3:s.style===8||s.style===5?5:s.k
    data[p++]=size
    data[p++]=omega
    data[p++]=cos(omega)*sx+sin(omega)*sz
    data[p++]=-sin(omega)*sx+cos(omega)*sz
  }
  return data.subarray(0,p)
}
function swept(x,z,length,heading,seed,amount){
  return {x,z,length,shear:sin(heading),tangent:cos(heading),seed,amount,line:true,k:0,height:3.2,radius:length*.5}
}
function dunes(){
  const rows=[]
  // Two different curves meet just past Rubber Side Down. Follow the
  // slate channel, where leaves collect in long amber ribbons.
  for(let i=0;i<18;i++){
    const z=48.59+i*4.16
    const k=max(0,(z-54)/15)
    const mid=.65*k*k,slope=1.3*k/15
    for(const sign of [-1,1]){
      const n=i*91+sign*33
      const amount=11+floor(42*(.5+.5*cos(n))**2)
      rows.push(swept(mid+sign*3.557,z,4.3,Math.atan(slope),9113+n,amount))
    }
  }
  // Windswept lawns. Keep the bike loan route open, with drifts on
  // either side and a few wandering leaves across the first paving.
  const a=PI*.5
  for(const [x,z,l,yaw,n] of [
    [-2.76,20.17,8.83,.027,42],[2.83,19.77,9.35,-.04,57],
    [-1.32,18.79,6.2,a+.16,18],[.51,21.53,6.2,a+.12,15],
    [.04,15.81,7.8,a+.1,42],[-1.92,5.1,6.2,.05,22],
    [2.61,-9,12,.21,38],[-2.74,-11.3,12,-.06,35],
    [7.3,24.58,9,a-.26,46],[-7.3,24.25,9,a+.21,37],
    [-24,16.93,12,a,45],[20.3,17.4,9,a,44],
    [-2.4,45.21,6.2,.37,54],[2.29,43.6,6.1,-.25,53],
    [-34,4.37,11.6,.01,52],[34,4.32,11.7,.09,65]
  ])rows.push(swept(x,z,l,yaw,3101+rows.length*41,n))
  return rows
}
export function windrows(g,leafBatch){
  const w=g.world,archive=new Set()
  const book=sweetheart(g,leafBatch)
  const lite=g.quality===0,rows=dunes()
  // Ground leaves thin out with distance rather than growing in.
  const far=(lite?23.5:36)*stretch
  const limit=max(far,lite?36:56),range=far*far,air=limit*limit
  function visit(t,cam){
    const radius=limit+t.radius
    const d=(cam.x-t.x)**2+(cam.z-t.z)**2
    if(d>radius*radius||t.k>1&&d>(far+t.radius)**2)return
    if(!t.litter){
      const amount=t.amount||(t.k===0?267:t.k===1?131:t.k===2?54:29)
      t.litter=row(t,amount,lite,w)
      if(!t.line)archive.add(t)
    }
    const leaves=t.litter
    const ground=d<(far+t.radius*1.6)**2
    for(let i=0;i<leaves.length;i+=stride){
      const flight=leaves[i+3]>0
      if(!flight&&!ground)break
      const r2=flight?air:range
      const x=leaves[i],y=leaves[i+1],z=leaves[i+2]
      const dist=(cam.x-x)**2+(cam.y-y)**2+(cam.z-z)**2
      if(dist>=r2)continue
      const size=leaves[i+8]*(flight?min(1,(r2-dist)*2.67/r2):thinning(dist,far,x,z))
      if(size<=0)continue
      leafBatch.write(x,y,z,leaves[i+3],leaves[i+4],leaves[i+5],leaves[i+6],leaves[i+7],
        size,leaves[i+9],leaves[i+10],leaves[i+11])
    }
  }
  // Gliding through a crown breaks a handful of leaves loose. These
  // share a single draw with ground leaves and remain at the struck tree
  // after the glider moves on. Hard cap even when several crowns meet.
  const shower=[],gross=lite?80:181,r=random(14682)
  function shiver(tree,x,y,z){
    if(!tree||!Number.isFinite(x+y+z))return
    const fur=tree.k>1,c=tree.paint||{r:.77,g:.235,b:.027}
    const count=lite?14:23
    const dx=g.player?.vx||0,dz=g.player?.vz||0
    if(shower.length+count>gross)shower.splice(0,shower.length+count-gross)
    for(let i=0;i<count;i++){
      const a=(i+r())*turn/count,s=.387+.71*r()
      const vx=cos(a),vz=sin(a)
      const drift=.817+2.41*r(),ink=.77+.7*r()
      const q=r()*.31+.088
      const color=fur?[c.r*ink+.093,c.g*ink+.153,c.b*ink+.06]:
        [c.r*ink+.227,c.g*ink+r()*.25,c.b*ink+.008]
      shower.push({x:x+vx*s,y:y+r()*1.17-.294,z:z+vz*s,
        vx:vx*drift+dx*q,vy:1.64+r()*2.213,vz:vz*drift+dz*q,
        at:g.time||0,phase:r()*turn,life:1.02+r()*.943,
        color,size:(fur?.062:.146)*(.71+r()*.94),k:tree.k?1:0,base:tree.y||0})
    }
  }
  function spill(){
    for(let i=shower.length-1;i>=0;i--){
      const t=shower[i],age=(g.time||0)-t.at
      const y=t.y+age*(t.vy-3.64*age)
      if(age<0||age>t.life||y<t.base+.09){shower[i]=shower[shower.length-1];shower.pop();continue}
      const phase=t.phase+3.43*age
      const x=t.x+t.vx*age+.136*sin(phase)
      const z=t.z+t.vz*age+.173*cos(phase)
      const size=t.size*min(1,age*18,(t.life-age)*3.12,(y-t.base)*2.)
      leafBatch.write(x,y,z,-1,t.color[0],t.color[1],t.color[2],t.k,
        size,phase,1.481*sin(phase*1.127),.94*cos(phase*1.37))
    }
  }
  let litter=0,active=false
  function update(close,frustum,dirty=true){
    const inBloom=book.enabled()
    if(!dirty){
      if(!active&&!shower.length&&!inBloom)return
      leafBatch.count=litter
      active=!!shower.length||inBloom
      if(shower.length)spill()
      if(inBloom)book.draw()
      leafBatch.apply()
      return
    }
    const eye=g.camera.position
    for(const t of close)visit(t,eye)
    if(abs(eye.x)<78&&eye.z>-86&&eye.z<195){
      for(const t of rows)visit(t,eye)
    }
    if(archive.size>(lite?132:217)){
      for(const t of archive)if((eye.x-t.x)**2+(eye.z-t.z)**2>92*92){t.litter=null;archive.delete(t)}
    }
    litter=leafBatch.count
    active=!!shower.length||inBloom
    if(shower.length)spill()
    if(inBloom)book.draw()
    leafBatch.apply()
  }
  update.shiver=shiver
  return update
}
