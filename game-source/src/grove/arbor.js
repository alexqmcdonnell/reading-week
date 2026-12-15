// Skeletons of Bellwether. All LODs follow the same limbs, including
// the distant tiny silhouettes painted from their individual branches.
import * as T from '../vendor/three.module.js'
import {random,paintedTexture,line} from './leafprint.js'
const {sin,cos,PI,abs,max,min,sqrt,hypot,floor,pow}=Math
const turn=PI*2,phi=PI*(3-sqrt(5)),V=(x,y,z)=>new T.Vector3(x,y,z)
const along=(p,a,d,h)=>V(p.x+d*cos(a),p.y+h,p.z+d*sin(a))
const mix=(a,b,t)=>a.clone().lerp(b,t)
const clamp=x=>max(0,min(x,1))

export const species=['maple','birch','pine','cedar']
// nominal specimen dimensions, in metres. Walkable clearance is measured
// separately since most of a tree's volume is overhead.
export const heights=[12,13.2,17,9.5],radii=[6.15,4.4,5.8,3.27]
export const rootRadius=[.307,.219,.315,.197]
export const trimHeight=[3,2.7,4.85,.95]
export function treeForm(kind,variant){
  const r=random(kind*6927+121+variant*3784)
  const wood=[],sprays=[]
  const maple=kind===0,birch=kind===1,pine=kind===2,cedar=kind===3
  const H=heights[kind],R=rootRadius[kind]
  const limb=(p,q,w,v,prio=1)=>{wood.push({p,q,w,v,prio})}
  const spray=(p,a,width,height,lift=0,shade=0,thin=0)=>{
    sprays.push({p,a,width,height,lift,shade,thin})
  }
  function fork(A,B,bow,width,quality){
    const med=mix(A,B,.51)
    med.x+=(r()-.5)*.33;med.y+=bow;med.z+=(r()-.5)*.33
    limb(A,med,width,width*.67,quality);limb(med,B,width*.72,.018,quality)
    return med
  }
  // The collar splays into several tapering buttress roots. Half of
  // each one is below the soil so a slight slope cannot float the trunk.
  for(let i=0;i<(birch?5:7);i++){
    const a=i*phi,d=R*(1.4+r()*.65)
    const a0=along(V(0,.28+r()*.16,0),a,.11,0)
    const a1=along(a0,a,d*.56,-a0.y+.035)
    const a2=along(a1,a+.3-r()*.65,d*.73,-.1)
    limb(a0,a1,R*.6,R*.43,0);limb(a1,a2,R*.41,.02,0)
  }
  function leader(direction,strength,height,radius,hole,curve){
    const stem=t=>{
      const bend=strength*(t*t+.22*sin(PI*t))+.15*t*sin(t*8)
      const c=along(V(hole,height*t,0),direction,bend,0)
      c.x+=curve*t*sin(t*8);c.z+=curve*t*cos(t*11)
      return c
    }
    const segments=[-.095,0,.045,.147,.248,.344,.46,.58,.72,.82,.94,1]
    const w=t=>radius*((1-clamp(t))**.79*.968+.039)*(t<=0?1.36:1)
    for(let j=0;j<segments.length-1;j++){
      const a=segments[j],b=segments[j+1]
      limb(stem(a),stem(b),w(a)*1.035,w(b)*1.01,2)
    }
    return t=>{
      for(let i=1;i<segments.length;i++){
        if(t<=segments[i])return mix(stem(segments[i-1]),stem(segments[i]),(t-segments[i-1])/(segments[i]-segments[i-1]))
      }
      return stem(t)
    }
  }
  if(maple){
    const stem=leader(1.36+variant*1.3,.75+r()*.44,9.89,R,0,.21)
    const whorls=variant===1?14:13
    for(let i=0;i<whorls;i++){
      const t=(i+.09*r())/whorls,a=i*phi+variant*1.1+r()*.25
      const base=stem(.263+t*.605)
      const d=(3.93-.69*t-1.7*t*t)*(.79+r()*.32)
      const up=(2.67+r()*1.68)*(1-.33*t*t)
      const j=along(base,a-.18+r()*.26,d*.39,up*(i%3?.39:.54))
      const k=along(j,a+.4*r()-.2,d*.37,up*(i%3?.28:.16))
      const end=along(k,a-.24+.6*r(),d*.24,up*.31)
      const b=(1.01-t*.63)*(.124+r()*.054)
      limb(base,j,b,b*.77,2);limb(j,k,b*.82,b*.54);limb(k,end,b*.6,.04)
      const leafShade=r()*.18-.1
      for(let s=0;s<4;s++){
        const sign=s%2?-1:1
        const start=s===0?mix(base,j,.57):s===1?j:s===2?k:end
        const dir=a+sign*(s===3?r()*.77:.63+r()*.82)
        const d2=(s<2?1.53:1.09)*(.86+r()*.49)*(1-.28*t)
        const stop=along(start,dir,d2,s===3?.17+r()*.69:s===2?.23+r()*.65:.95+r()*1.26)
        const pos=fork(start,stop,r()*.67-.34,b*(s<2?.5:.36),0)
        const w=1.73+r()*.71
        spray(stop,dir,w,w*(.79+r()*.38),s===3?.43:.65,leafShade)
        if(s===2||s===0||r()<.24){
          const tw=along(pos,dir+sign*1.53,.65+r()*.49,.58+r()*.82)
          limb(pos,tw,.029,.009,0)
          spray(tw,dir+1.5,w*.73,w*.68,.41,leafShade+.07,1)
        }
      }
      // Extra pendulous limbs at the lower rim, lets the player inspect
      // individual twigs against the lake without covering the path.
      if(i<6||i%4===0){
        const a2=a-.48
        const low=along(k,a2,1.52+r()*.66,-.27-r()*.45)
        fork(j,low,-.42,.047,0)
        spray(low,a2,1.61,1.27,-.11,leafShade-.06)
      }
    }
    const cap=stem(.96)
    for(let i=0;i<6;i++)spray(along(cap,i*phi,r()*1.25,.55+r()*.64),i*phi,2.1,1.85,.4,.05)
  }else if(birch){
    const stems=variant===1?3:2
    for(let n=0;n<stems;n++){
      const a0=n*2.19+.64+variant
      const h=H*(n===0?.92:.69+r()*.18)
      const stem=leader(a0,(n?1.2+r()*.67:.65),h,n?R*.54:R*.72,n===0?-.067:.092,.19)
      for(let i=0;i<13;i++){
        const t=(i+.3*r())/13,a=i*phi+.27*r()+a0
        const d=(2.3+r()*.78)*(1-t*.74)*(n?.93:1)
        const origin=stem(.205+.751*t)
        const mid=along(origin,a,d*.58,.82+r()*.65)
        const end=along(mid,a+.31-r()*.62,d*.55,.56+r()*.92)
        const b=.069*(1.13-t*.6)
        limb(origin,mid,b,b*.5);limb(mid,end,b*.55,.012)
        const w=1.25+r()*.8
        spray(end,a,w,w,.58,r()*.22-.1)
        for(let j=0;j<2;j++){
          const m=j===0?end:mix(mid,end,.31)
          const b=a+(j?1.22:-.85)
          const k=along(m,b,.49+r()*.41,-.14-r()*.47)
          fork(m,k,.22,.021,0)
          spray(k,b,w*.74,w*.83,-.22,r()*.22-.145,1)
        }
      }
      spray(stem(1),a0,1.36,1.73,.28,.02)
    }
  }else if(pine){
    // A white pine's old branches grow long and step down in the wind.
    const stem=leader(variant===0?.348:-.16,variant===0?2.41:1.09,H*.946,R,0,.36)
    for(let i=0;i<39;i++){
      const t=i/39,a=phi*i+(r()-.5)*.31
      const phase=floor(t*9)/9
      const source=stem(.29+phase*.68+.028*r())
      const d=(3.76-2.77*phase**1.8)*(.74+r()*.42)*(.84+cos(a)*.19)
      const j=along(source,a,d*.45,.49+r()*.67)
      const k=along(j,a+r()*.21-.16,d*.38,-.37+r()*.52)
      const end=along(k,a+.15-r()*.35,d*.32,.14+r()*.53)
      const w=(.104-t*.072)*(.67+r()*.52)
      if(i<5||i<13&&i%4===0){
        const broken=along(source,a,d*(r()*.35+.25),-.12+r()*.74)
        limb(source,broken,w,.029)
        limb(mix(source,broken,.75),along(broken,a+1.5,.23,.28),.028,.006,0)
      }else{
        limb(source,j,w,w*.69);limb(j,k,w*.73,w*.48);limb(k,end,w*.5,.013,0)
        const breadth=(2.41-1.11*t)*(.85+r()*.53)
        spray(end,a,breadth,breadth*.54,.23,r()*.22-.12)
        for(const side of [-1,1]){
          const start=side<0?j:k
          const d2=a+side*(.85+r()*.86)
          const q=along(start,d2,breadth*.37,.17+r()*.47)
          limb(start,q,.032,.012,0)
          spray(q,d2,breadth*.74,breadth*.43,.15,r()*.14-.05,1)
        }
      }
    }
    for(let i=0;i<6;i++)spray(along(stem(.963),i*phi,.57,.28+r()*.91),i*phi,1.42,1.56,.29,.06)
  }else{
    const stem=leader(.37,.23,H*.92,R,0,.12)
    for(let i=0;i<61;i++){
      const t=i/61,a=phi*i+(r()-.5)*.21
      const d=(1.81*(1-t**1.26)+.18)*(.74+r()*.42)
      const base=stem(.13+.815*t),end=along(base,a,d,r()*.62+.21)
      limb(base,end,.072*(1-t*.8),.011,1)
      const w=2.41*(1-.58*t)
      spray(end,a,w,w*.87,.04,r()*.15-.085)
    }
    spray(stem(1),0,.94,1.81,.19,.16)
  }
  return {kind,variant,wood,sprays}
}

export function builder(vertices=0,elements=0){
  // Allocate once when the branch skeleton already tells us the exact
  // size. Other tools can still build an open-ended mesh.
  const stream=n=>vertices?new Float32Array(vertices*n):[]
  const positions=stream(3),normals=stream(3),uvs=stream(2),traits=stream(4)
  const indices=elements?new Uint16Array(elements):[]
  let vertex=0,item=0
  const a=V(0,0,0)
  function pt(p,n,u,v,tile,k,lum,phase){
    const x=vertex*3,y=vertex*2,z=vertex*4
    positions[x]=p.x;positions[x+1]=p.y;positions[x+2]=p.z
    normals[x]=n.x;normals[x+1]=n.y;normals[x+2]=n.z
    uvs[y]=u;uvs[y+1]=v
    traits[z]=tile;traits[z+1]=k;traits[z+2]=lum;traits[z+3]=phase
    vertex++
  }
  const count=()=>vertex
  function quad(b,d=1){
    // Branch strips use a different vertex order from rectangular cards.
    const j=b+d,k=b+3,l=b+3-d
    if(elements){
      indices[item++]=b;indices[item++]=j;indices[item++]=d===1?l:k
      indices[item++]=b;indices[item++]=d===1?l:k;indices[item++]=d===1?k:l
    }else indices.push(b,b+1,b+2,b,b+2,b+3)
  }
  function panel(p,dx,dy,normal,tile,k,lum,phase){
    const b=count()
    pt(a.copy(p).sub(dx).sub(dy),normal,0,1,tile,k,lum,phase)
    pt(a.copy(p).add(dx).sub(dy),normal,1,1,tile,k,lum,phase)
    pt(a.copy(p).add(dx).add(dy),normal,1,0,tile,k,lum,phase)
    pt(a.copy(p).sub(dx).add(dy),normal,0,0,tile,k,lum,phase)
    quad(b)
  }
  function finish(){
    const geo=new T.InstancedBufferGeometry()
    const attr=(name,data,n)=>geo.setAttribute(name,new T.BufferAttribute(vertices?data:new Float32Array(data),n))
    attr('position',positions,3);attr('normal',normals,3)
    attr('uv',uvs,2);attr('traits',traits,4)
    geo.setIndex(elements?new T.BufferAttribute(indices,1):indices)
    return geo
  }
  return {pt,count,quad,panel,finish,indices}
}

export function nearTree(tree,mid){
  const {wood,sprays,kind:k,variant}=tree
  let verts=0,faces=0
  const rings=(priority,width)=>mid?
    priority===0||priority===1&&width<.047?0:priority===2?4:3:
    priority===2?10:priority===1?6:4
  for(const b of wood){
    const sides=rings(b.prio,b.w)
    if(sides){verts+=2*sides+2;faces+=sides}
  }
  for(const s of sprays){
    const n=mid?(s.thin?1:2):(s.thin?3:5)
    verts+=4*n;faces+=n
  }
  const kit=builder(verts,faces*6)
  const axis=V(),t=V(),z=V(),normal=V(),x=V(),y=V(),center=V()
  const Y=V(0,0,1),X=V(1,0,0)
  const r=random(54712+k*35+variant*617)
  const fur= k>=2
  for(const {p,q,w,v,prio} of wood){
    const sides=rings(prio,w)
    if(!sides)continue
    axis.copy(q).sub(p).normalize()
    t.copy(axis).cross(abs(axis.x)>.84?Y:X).normalize()
    z.copy(axis).cross(t).normalize()
    const b=kit.count()
    const rows=(k===1?.95:.53)
    for(let i=0;i<=sides;i++){
      const n=normal.copy(t).multiplyScalar(cos(i/sides*turn)).addScaledVector(z,sin(i/sides*turn))
      const pos=x.copy(p).addScaledVector(n,w).addScaledVector(axis,-.24*w)
      const end=y.copy(q).addScaledVector(n,v).addScaledVector(axis,.29*v)
      kit.pt(pos,n,i/sides,p.y*rows,2,k,(.61+clamp(p.y*1.1)*.4)*(.98+.04*r()),0)
      kit.pt(end,n,i/sides,q.y*rows,2,k,(.66+clamp(q.y*1.1)*.34)*(.98+.04*r()),0)
      if(i===sides)continue
      kit.quad(b+i*2,2)
    }
  }
  // The sprays are arranged about the branch, using the direction from
  // stem to sprig for smooth normals. This keeps the foliage volumetric.
  for(const {p,a,width,height,lift,shade,thin} of sprays){
    const n=mid?(thin?1:2):(thin?3:5)
    for(let i=0;i<n;i++){
      const angle=a+phi*i+r()*.43
      const tile=i%3===2?3:i%3
      const ax=x.set(sin(angle),r()*.74-.37,-cos(angle)).normalize()
      const lean=(i===1?r()*.63+.95:(r()-.45)*1.22)+(fur?.27:0)
      const ay=y.set(cos(angle)*sin(lean),cos(lean),sin(angle)*sin(lean)).normalize()
      const shift=(mid?.135:.235)*width
      const d=shift*(r()*.65+.38)
      center.set(p.x+d*cos(angle),p.y+height*(.23*lift+r()*.44-.19),p.z+d*sin(angle))
      const size=(mid?1.29:1)*(.85+r()*.31)
      normal.set(cos(angle)*.63+p.x*.16,r()*.83+lift*.68-.33+k*.055,sin(angle)*.63+p.z*.16).normalize()
      const tonal=shade+.83+(.21*r())+(.36*(center.y/heights[k]-.58))
      kit.panel(center,ax.multiplyScalar(width*size*.5),ay.multiplyScalar(height*size*.5),normal,tile,k,tonal,r()*turn)
    }
  }
  return kit.finish()
}

// Far tree impostors inherit branch positions and individual canopy gaps.
// Red holds value, green is used to separate wood from foliage, blue is
// asymmetrical side light. Leaves and trunks remain independently tintable.
export function postcards(forms,leafmap,lite){
  // The mobile skyline uses the first view of each species. Omit the
  // other three transparent columns rather than sending them to the GPU.
  return paintedTexture(lite?1:4,4,lite?.59:.84,(c,row,column)=>{
    const t=forms.length===4?forms[row]:forms[row*2+(column>>1)],side=column%2!==0
    const k=t.kind, ratio=Upright[k],w=UWidth[k]
    const sx=256/w,sy=256/ratio
    const X=p=>128+sx*(side?p.z:p.x),Y=p=>252-sy*p.y
    const card=(x,y,p)=>{
      const th=max(.94,1.8*p.w*sx)
      line(c,X(x),Y(x),X(y),Y(y),th,'rgb('+(k===1?185:109)+',7,45)')
    }
    const z=p=>side?-p.x:p.z
    const flecks=t.sprays.slice().sort((a,b)=>z(a.p)-z(b.p))
    const r=random(920+row*99+column*778)
    for(const p of t.wood)if(p.p.y>-.9)card(p.p,p.q,p)
    const canvas=leafmap.image;const tile=canvas.width/4
    for(const b of flecks){
      const x=X(b.p),y=Y(b.p)
      for(let j=0;j<(b.thin?1:2);j++){
        const size=1.18+r()*.25
        c.save()
        c.translate(x+(r()-.5)*sx*b.width*.48,y+(r()-.5)*sy*b.height*.61)
        c.rotate((r()-.5)*(k>=2?.95:2.3))
        const width=sx*b.width*size,height=sy*b.height*size
        c.drawImage(canvas,(j===2?3:j)*tile,k*tile,tile,tile,-width*.5,-height*.5,width,height)
        c.restore()
      }
    }
  })
}
export const Upright=[14.45,15.75,19.37,10.92],UWidth=[14.35,11.56,15.8,6.4]
export function farTree(){
  const kit=builder()
  kit.panel(V(0,.5,0),V(.5,0,0),V(0,.5,0),V(0,0,1),0,0,1,0)
  return kit.finish()
}
