// A small bench for modelling one plant. Work in a unit pot: x and z in
// about [-.5,.5], y from 0 at the soil to 1 at the top of the old card.
// Every instance scales x,z by its breadth and y by its height, so one
// model serves a seedling and a full stand. Faces are flat, coloured at
// their corners and lit as facets. Nothing here runs after start-up.
import * as T from '../../vendor/three.module.js'
import {random} from '../leafprint.js'
const {sin,cos,PI,sqrt,min,max,abs,atan2}=Math
export const TAU=PI*2,GOLDEN=PI*(3-sqrt(5))
// The card ran this far below the soil so a stand still met a slope.
export const ROOT=-.12
const smooth=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
const inks=new Map()
// '#5e7b37' or 0x5e7b37 as painted (sRGB), returned as linear [r,g,b].
// A linear triple passes straight through, so blends can be nested.
export function ink(c){
  if(Array.isArray(c))return c
  let v=inks.get(c)
  if(!v){
    const n=typeof c==='string'?parseInt(c.replace('#',''),16):c
    v=[linear((n>>16&255)/255),linear((n>>8&255)/255),linear((n&255)/255)]
    inks.set(c,v)
  }
  return v
}
export function blend(a,b,t){
  a=ink(a);b=ink(b)
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
}
// Brighter or darker without changing hue. f=1 leaves it alone.
export function shade(c,f){c=ink(c);return [c[0]*f,c[1]*f,c[2]*f]}
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}
export const vec={add,sub,lerp,cross,unit}

export function kit(seed=1){
  const r=random(seed)
  const position=[],normal=[],colour=[]
  const m=new T.Matrix4(),stack=[],v=new T.Vector3()
  let stiff=1,triangles=0
  const K={r,TAU,GOLDEN,ROOT,ink,blend,shade,vec}
  // r() is 0..1. These keep a model's dice readable.
  K.range=(a,b)=>a+(b-a)*r()
  K.pick=list=>list[(r()*list.length)|0]
  K.sign=()=>r()<.5?-1:1
  const world=p=>{v.set(p[0],p[1],p[2]).applyMatrix4(m);return [v.x,v.y,v.z]}
  // Draw inside a moved, turned, leaned and scaled frame. yaw turns about
  // the vertical (0 faces +x, quarter turn faces +z). tilt then leans the
  // frame's own up axis toward that heading, in radians from vertical.
  // s scales evenly; sy stretches height only. Frames nest.
  K.at=function({x=0,y=0,z=0,yaw=0,tilt=0,s=1,sy=1},draw){
    stack.push(m.clone())
    const q=new T.Matrix4()
    m.multiply(q.makeTranslation(x,y,z))
    m.multiply(q.makeRotationY(-yaw))
    if(tilt)m.multiply(q.makeRotationZ(-tilt))
    m.multiply(q.makeScale(s,s*sy,s))
    draw()
    m.copy(stack.pop())
  }
  // Stiffness for everything drawn inside: 1 follows the wind like the
  // rest of the meadow, 0 does not move at all. A woody stem wants ~.4.
  K.flex=function(f,draw){const was=stiff;stiff*=f;draw();stiff=was}
  // One flat face. a,b,c are [x,y,z]; ca,cb,cc their colours (cb and cc
  // default to ca). The facet normal is turned to look up and away from
  // the plant's axis, or away from `heart` when a solid gives its centre.
  K.tri=function(a,b,c,ca,cb=ca,cc=ca,heart=null){
    a=world(a);b=world(b);c=world(c)
    let n=cross(sub(b,a),sub(c,a))
    const size=Math.hypot(n[0],n[1],n[2])
    if(size<1e-9)return
    n=[n[0]/size,n[1]/size,n[2]/size]
    const mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3,mz=(a[2]+b[2]+c[2])/3
    let out
    if(heart){const h=world(heart);out=[mx-h[0],my-h[1],mz-h[2]]}
    else out=[mx*1.6,.42,mz*1.6]
    if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=[-n[0],-n[1],-n[2]]
    const corners=[a,b,c],cols=[ink(ca),ink(cb),ink(cc)]
    for(let i=0;i<3;i++){
      const p=corners[i],k=cols[i]
      position.push(p[0],p[1],p[2])
      normal.push(n[0],n[1],n[2])
      colour.push(k[0],k[1],k[2],smooth(-.03,.82,p[1])*stiff)
    }
    triangles++
  }
  // a,b,c,d go round the outline. Two faces, folded along a-c.
  K.quad=function(a,b,c,d,ca,cb=ca,cc=cb,cd=ca,heart=null){
    K.tri(a,b,c,ca,cb,cc,heart);K.tri(a,c,d,ca,cc,cd,heart)
  }
  // The centre line of anything that rises and arches over: `seg` steps
  // of equal length from (x,y,z), heading yaw, starting `lean` radians
  // off vertical and ending lean+bend. Returns seg+1 points.
  K.arc=function({x=0,y=ROOT,z=0,yaw=0,len=1,lean=.2,bend=.8,seg=3}){
    const pts=[[x,y,z]],cx=cos(yaw),cz=sin(yaw)
    let p=pts[0]
    for(let i=0;i<seg;i++){
      const a=lean+bend*(i+.5)/seg,d=len/seg
      p=[p[0]+cx*sin(a)*d,p[1]+cos(a)*d,p[2]+cz*sin(a)*d]
      pts.push(p)
    }
    return pts
  }
  // A grass or reed blade: a tapering strip that leans out and curves
  // over. w is the full width near the base. twist turns the strip
  // about its length (radians by the tip). fold>0 lifts both edges into
  // a V keel and doubles the faces. c0 is the base colour, c1 the tip.
  // Faces: 2*seg-1, or 4*seg-2 folded. Returns the centre line.
  K.blade=function(o){
    const {yaw=0,w=.08,twist=0,seg=3,c0='#5e7b37',c1=c0,fold=0,blunt=0}=o
    const pts=K.arc({...o,seg})
    const half=t=>.5*w*(.72+.28*min(1,t*3.2))*(1-(1-blunt)*t**1.7)
    const row=i=>{
      const t=i/seg,a=yaw+PI*.5+twist*t,h=half(t),p=pts[i]
      const lift=fold*h
      return [[p[0]-cos(a)*h,p[1]+lift,p[2]-sin(a)*h],[p[0]+cos(a)*h,p[1]+lift,p[2]+sin(a)*h],p]
    }
    let A=row(0),ca=blend(c0,c1,0)
    for(let i=1;i<=seg;i++){
      const B=row(i),cb=blend(c0,c1,(i/seg)**.8),end=i===seg&&!blunt
      if(fold){
        if(end){K.tri(A[0],A[2],B[2],ca,ca,cb);K.tri(A[2],A[1],B[2],ca,ca,cb)}
        else{K.quad(A[0],A[2],B[2],B[0],ca,ca,cb,cb);K.quad(A[2],A[1],B[1],B[2],ca,ca,cb,cb)}
      }else if(end)K.tri(A[0],A[1],B[2],ca,ca,cb)
      else K.quad(A[0],A[1],B[1],B[0],ca,ca,cb,cb)
      A=B;ca=cb
    }
    return pts
  }
  // A single leaf from its stalk end `at`: heading yaw, raised `pitch`
  // radians above level, widest at `belly` of its length, both halves
  // folded up along the midrib by `fold`. 2 faces. Returns the tip.
  K.leaf=function({at=[0,0,0],yaw=0,pitch=.3,len=.2,w=.1,fold=.3,belly=.42,droop=0,c0='#5e7b37',c1=c0,c2=null}){
    const d=[cos(yaw)*cos(pitch),sin(pitch),sin(yaw)*cos(pitch)]
    const s=[-sin(yaw),0,cos(yaw)],u=cross(s,d)
    const mid=add(add(at,d,len*belly),u,-fold*w*.5)
    const tip=add(add(at,d,len),[0,-1,0],droop*len)
    const L=add(add(mid,s,w*.5),u,fold*w),R=add(add(mid,s,-w*.5),u,fold*w)
    const edge=c2||blend(c0,c1,.55)
    K.tri(at,L,tip,c0,edge,c1);K.tri(at,tip,R,c0,c1,edge)
    return tip
  }
  // A tapering stalk between two points. Three sides by default. r1=0
  // closes it to a point with half the faces. Radii are in pot units, so
  // about .012 reads as a flower stalk and .04 as a woody cane.
  // Faces: sides*2, or sides when r1 is 0.
  K.stem=function({from=[0,ROOT,0],to=[0,.6,0],r0=.014,r1=r0*.6,sides=3,c0='#697d2c',c1=c0,spin=0}){
    const axis=unit(sub(to,from))
    const side=unit(abs(axis[1])>.95?cross(axis,[1,0,0]):cross(axis,[0,1,0])),fore=cross(axis,side)
    const ring=(p,rad,i)=>{
      const a=spin+i*TAU/sides
      return add(add(p,side,cos(a)*rad),fore,sin(a)*rad)
    }
    for(let i=0;i<sides;i++){
      const a=ring(from,r0,i),b=ring(from,r0,i+1)
      if(r1>0){
        K.quad(a,b,ring(to,r1,i+1),ring(to,r1,i),c0,c0,c1,c1,lerp(from,to,.5))
      }else K.tri(a,b,to,c0,c0,c1,lerp(from,to,.3))
    }
  }
  // A stalk that follows a centre line from K.arc (or any list of
  // points), thinning from r0 to r1. Faces: sides*2 per span.
  K.stalk=function({pts,r0=.014,r1=r0*.5,sides=3,c0='#697d2c',c1=c0}){
    const n=pts.length-1
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      K.stem({from:pts[i],to:pts[i+1],r0:r0+(r1-r0)*a,r1:max(1e-4,r0+(r1-r0)*b),sides,
        c0:blend(c0,c1,a),c1:blend(c0,c1,b)})
    }
  }
  // An open flower seen from above: n petals round a raised eye. `at` is
  // the middle, yaw/tilt lean the whole face (tilt 0 looks straight up,
  // 1.2 looks sideways toward yaw). r is the petal reach, eye the centre
  // radius, cup lifts the tips (negative lets them hang). wide>0 makes
  // each petal a kite of two faces. Faces: n (+n if wide) + eye sides.
  K.flower=function({at=[0,.6,0],yaw=0,tilt=0,n=7,r=.08,eye=r*.3,cup=.25,wide=0,spin=0,
    c0='#f8fbda',c1=c0,centre='#efa727',top=null,dome=.6,sides=min(n,5)}){
    K.at({x:at[0],y:at[1],z:at[2],yaw,tilt},()=>{
      const heart=[0,-r,0]
      for(let i=0;i<n;i++){
        const a=spin+i*TAU/n,da=PI/n*.92
        const A=[cos(a-da)*eye,0,sin(a-da)*eye],B=[cos(a+da)*eye,0,sin(a+da)*eye]
        const tip=[cos(a)*r*cos(cup),r*sin(cup),sin(a)*r*cos(cup)]
        if(wide){
          const f=.55,q=r*f,h=q*sin(cup)*.8
          const L=[cos(a-da*(1+wide))*q,h,sin(a-da*(1+wide))*q],R=[cos(a+da*(1+wide))*q,h,sin(a+da*(1+wide))*q]
          const mid=blend(c0,c1,.6)
          K.tri(A,L,tip,c0,mid,c1,heart);K.tri(A,tip,B,c0,c1,c0,heart);K.tri(B,tip,R,c0,c1,mid,heart)
        }else K.tri(A,B,tip,c0,c0,c1,heart)
      }
      if(centre){
        const apex=[0,eye*dome,0],crown=top||blend(centre,'#fff391',.5)
        for(let i=0;i<sides;i++){
          const a=spin+(i+.5)*TAU/sides,b=spin+(i+1.5)*TAU/sides,e=eye*1.12
          K.tri([cos(a)*e,.004,sin(a)*e],[cos(b)*e,.004,sin(b)*e],apex,centre,centre,crown,heart)
        }
      }
    })
  }
  // A low faceted mound standing on `at`: seed heads, clover, moss
  // cushions, mushroom caps, berry bunches. r is the radius across, h
  // the height; rings of latitude between rim and crown. under>0 closes
  // the bottom with a shallow cone that deep (a full ball wants under=h).
  // Faces: sides*(2*rings-1) (+sides if under).
  K.dome=function({at=[0,.5,0],r=.1,h=r,sides=5,rings=2,c0='#5e7b37',c1=c0,under=0,cu=c0,spin=0,jitter=0}){
    const heart=[at[0],at[1]+h*.2,at[2]]
    const off=Array.from({length:sides},()=>1+jitter*(r()-.5)*2)
    const pt=(j,i)=>{
      const lat=j/rings*PI*.5,a=spin+(i+j*.5)*TAU/sides,q=r*cos(lat)*off[((i%sides)+sides)%sides]
      return [at[0]+cos(a)*q,at[1]+h*sin(lat),at[2]+sin(a)*q]
    }
    const col=j=>blend(c0,c1,j/rings)
    const apex=[at[0],at[1]+h,at[2]]
    for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){
      if(j===rings-1)K.tri(pt(j,i),pt(j,i+1),apex,col(j),col(j),col(rings),heart)
      else{
        K.tri(pt(j,i),pt(j,i+1),pt(j+1,i),col(j),col(j),col(j+1),heart)
        K.tri(pt(j,i+1),pt(j+1,i+1),pt(j+1,i),col(j),col(j+1),col(j+1),heart)
      }
    }
    if(under){
      const low=[at[0],at[1]-under,at[2]]
      for(let i=0;i<sides;i++)K.tri(pt(0,i+1),pt(0,i),low,c0,c0,cu,heart)
    }
  }
  // A spindle from `at` along yaw/tilt (tilt 0 stands upright): cattail
  // heads, goldenrod plumes, buds, seed spikes, a young conifer's tiers.
  // Widest (radius r) at `belly` of its length; belly 0 leaves an open
  // skirt with no underside. Faces: sides*2, or sides when belly is 0.
  K.spike=function({at=[0,.5,0],yaw=0,tilt=0,len=.3,r=.05,sides=4,belly=.35,c0='#844630',c1=c0,cm=null,spin=0,jitter=0}){
    K.at({x:at[0],y:at[1],z:at[2],yaw,tilt},()=>{
      const y=len*belly,heart=[0,len*.4,0],mid=cm||blend(c0,c1,max(.15,belly))
      const ring=Array.from({length:sides},(_,i)=>{
        const a=spin+i*TAU/sides,q=r*(1+jitter*(K.r()-.5)*2)
        return [cos(a)*q,y,sin(a)*q]
      })
      for(let i=0;i<sides;i++){
        const a=ring[i],b=ring[(i+1)%sides]
        K.tri(a,b,[0,len,0],mid,mid,c1,heart)
        if(belly>0)K.tri(b,a,[0,0,0],mid,mid,c0,heart)
      }
    })
  }
  // A feather: a curving midrib (same arguments as K.arc) with `pairs`
  // of leaflets. Each leaflet is one face whose foot runs along the rib,
  // so the frond is solid from above. reach is the longest leaflet as a
  // fraction of len, sweep rakes them toward the tip, droop lets them
  // hang (radians), rib>0 adds a 2-sided midrib that wide. Faces:
  // 2*pairs+1 (+ 2*seg... if rib). Returns the centre line.
  K.frond=function(o){
    const {yaw=0,len=1,pairs=5,reach=.26,sweep=.35,droop=.25,c0='#527438',c1='#82a149',
      rib=0,cr='#5a6533',profile=t=>sin(min(1,t*1.15+.12)*PI)**.7,alternate=.5}=o
    const pts=K.arc({...o,seg:pairs+1})
    const side=[-sin(yaw),0,cos(yaw)]
    for(let i=1;i<=pairs;i++){
      const a=pts[i-1],b=pts[i],c=pts[i+1],t=i/(pairs+1)
      const along=unit(sub(c,a)),up=cross(side,along)
      const L=len*reach*profile(t)
      for(const k of [-1,1]){
        const j=k<0?0:alternate
        const foot0=lerp(a,b,.35+j*.5),foot1=lerp(b,c,.1+j*.5)
        const root=lerp(foot0,foot1,.5)
        let tip=add(root,side,k*L*cos(droop))
        tip=add(add(tip,up,-L*sin(droop)),along,L*sweep)
        const tone=blend(c0,c1,t*.7+.3*r())
        K.tri(foot0,foot1,tip,blend(tone,c0,.35),tone,blend(tone,c1,.5))
      }
    }
    const n=pts.length-1,tip=pts[n],q=pts[n-1],e=len*reach*profile(pairs/(pairs+1))*.33
    K.tri(add(q,side,e),add(q,side,-e),tip,c1,c1,blend(c1,'#ffffff',.08))
    if(rib)for(let i=0;i<n-1;i++){
      const a=pts[i],b=pts[i+1],h=rib*.5*(1-.6*i/n),g=rib*.5*(1-.6*(i+1)/n)
      K.quad(add(a,side,h),add(a,side,-h),add(b,side,-g),add(b,side,g),cr)
    }
    return pts
  }
  // n spots spread evenly over a disc of radius R, sunflower fashion,
  // each nudged by `jitter` of its spacing. draw(x,z,i,angle,t) where t
  // runs 0 at the middle to 1 at the rim and angle points outward.
  K.scatter=function(n,R,draw,jitter=.5){
    const turn0=r()*TAU
    for(let i=0;i<n;i++){
      const t=sqrt((i+.5)/n),a=turn0+i*GOLDEN+(r()-.5)*jitter
      const d=R*t*(1+(r()-.5)*jitter*.5)
      draw(cos(a)*d,sin(a)*d,i,a,t)
    }
  }
  K.count=()=>triangles
  K.finish=function(){
    const geo=new T.InstancedBufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(position),3))
    geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(normal),3))
    geo.setAttribute('ink',new T.BufferAttribute(new Float32Array(colour),4))
    const lo=[9,9,9],hi=[-9,-9,-9]
    for(let i=0;i<position.length;i++){
      lo[i%3]=min(lo[i%3],position[i]);hi[i%3]=max(hi[i%3],position[i])
    }
    geo.userData={triangles,lo,hi}
    return geo
  }
  return K
}
