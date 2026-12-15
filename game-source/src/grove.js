// October on the north shore. A deterministic stand of plants for both
// render and simulation. Only substantial tree trunks block drivers.
import * as T from './vendor/three.module.js'
import {impression} from './grove/press.js'
import {leaves,random} from './grove/leafprint.js'
import {treeForm,nearTree,postcards,farTree,heights,radii,rootRadius,trimHeight,species,UWidth,Upright} from './grove/arbor.js'
import {watchPine} from './grove/solitary.js'
import {setbacks} from './grove/boughs.js'
import {avenues,forest} from './grove/range.js'
import {knotGrove} from './fieldwork/knot-plan.js'
import {granite} from './grove/granite.js'
import {duff} from './grove/duff.js'
import {meadow} from './grove/meadow.js'
import {spray} from './grove/spray.js'
import {wildlife} from './grove/wildlife.js'
import {Batch,nearby,sun,arborMaterial} from './grove/light.js'
const {sqrt,sin,cos,PI,hypot,abs,floor,min,max}=Math
const tau=2*PI
const clamp=x=>max(0,min(1,x))
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const palette=[
  [0xf2751c,0xe14c27,0xeba722,0xcf3028,0xfa6c21,0xad302c,0xedd042,0xce5124,0xe39524,0xef4921,0xe19c32,0xe35711],
  [0xffce32,0xe8a424,0xbbbd30,0xf1ba1f,0xeca420,0xe9c832],
  [0x336053,0x416851,0x2c615a,0x30564b,0x406653],
  [0x4b662e,0x346448,0x41602c,0x365532,0x34614d]
]
const colours=palette.map(p=>p.map(c=>new T.Color(c)))
function upland(x,z,shore,toss){
  if(toss>.781)return -1
  const north=smooth(-70,-262,z)
  const edge=smooth(96,24,shore)
  const west=smooth(-84,-310,x)
  const low=smooth(320,112,z)
  const wild=x*x+z*z>=52900?1:smooth(83,230,hypot(x,z))
  const glades=sin(x*.042+cos(z*.025))*.3+.22*cos(z*.043+x*.07)+.23*sin(z*.076-x*.039)+.18*cos(z*.015)+.13*cos(x*.018+z*.017)
  const basin=smooth(117,287,x)*smooth(-113,65,z)
  const shorepine=north*.41+west*.23+edge*.1
  const woods=clamp(.235+.185*west+.31*north+.13*low+.12*edge+.31*glades+.09*basin)
  const thick=woods*(.38+.62*wild)
  if(toss>thick*.781)return -1
  return {north,glades,basin,wild,shorepine}
}
function grow(g){
  const w=g.world,trees=[],sites=w.groveSites||[],knots=knotGrove(w)
  const cells=new Map()
  const code=(i,j)=>i*512+j
  function occupied(x,z,radius,store){
    const i=floor(x/10),j=floor(z/10)
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const list=cells.get(code(a,b))
      if(!list)continue
      for(const t of list){
        const rr=t.spacing+radius,dx=t.x-x,dz=t.z-z
        if(dx*dx+dz*dz<rr*rr)return true
      }
    }
    return false
  }
  function cover(x,z){
    const i=floor(x/10),j=floor(z/10)
    let v=0
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const list=cells.get(code(a,b))
      if(!list)continue
      for(const t of list){
        const rr=t.radius+1,dx=t.x-x,dz=t.z-z
        v+=clamp(1-(dx*dx+dz*dz)/(rr*rr))*(t.k===1?.54:t.k===0?.96:.82)
      }
    }
    return min(1,v)
  }
  function put(x,z,k,s,seed,site){
    const v=random(seed)
    const scale=s??(.73+v()*.49),breadth=scale*(.87+v()*.25)
    const variant=v()<.48||g.quality===0?0:1
    const R=radii[k]*breadth,H=heights[k]*scale
    const spacing=R*(k===3?.57:.59)
    if(!site){
      if(knots?.nearby(x,z)){
        const edge=knots.relocate(x,z,R,H,seed)
        if(!edge)return
        x=edge.x;z=edge.z
      }
      // A seed owns its own random stream. Resolve conflicts with the
      // existing stand before doing the more expensive campus clearance.
      if(occupied(x,z,spacing))return
      const setback=max(k===3?2.92:2.18,radii[k]*s*(k===1?.75:.6))
      if(!w.plantable(x,z,setback))return
      if(!w.grid&&w.path&&w.path(x,z)<setback)return
      if(w.surface&&w.surface(x,z)!=='grass')return
      const sx=w.height(x+.72,z)-w.height(x-.72,z),sz=w.height(x,z+.72)-w.height(x,z-.72)
      if(sx*sx+sz*sz>1.38)return
    }
    const h=w.height(x,z)
    if(!Number.isFinite(h))return
    const yaw=k===2?(v()-.5)*2.7:v()*tau
    const a=cos(yaw)*breadth,b=sin(yaw)*breadth
    const pal=colours[k]
    const paint=(site?.colour!=null?new T.Color(site.colour):pal[floor(v()*pal.length)].clone()).multiplyScalar(.81+v()*.36)
    const t={x,y:h,z,k,kind:species[k],variant,form:k*2+variant,seed,site,scale,breadth,a,b,yaw,
      height:H,radius:R,spacing,center:new T.Vector3(x,h+H*.52,z),bound:hypot(R,H*.57),paint}
    t.prune=setbacks(w,t)
    const id=code(floor(x/10),floor(z/10)),cell=cells.get(id)||[]
    cell.push(t);cells.set(id,cell)
    trees.push(t)
  }
  for(let i=0;i<sites.length;i++){
    const b=sites[i],seed=b.seed??(i*537+320)
    const k=max(0,species.indexOf(b.kind))
    put(b.x,b.z,k,b.scale,seed,b)
  }
  if(w.plantable&&w.shore&&!w.groveOnly){
    const r=random(1782349)
    const step=8.33
    const base=85
    for(let i=-base;i<=base;i++)for(let j=-base;j<=base;j++){
      const x=step*(i+.89*(r()-.5)),z=step*(j+.89*(r()-.5)),seed=(r()*0xffffffff)|0
      const edge=w.shore(x,z)
      if(edge<6.5||abs(x)<74&&z>-64&&z<132)continue
      const biome=upland(x,z,edge,r())
      if(biome===-1)continue
      const {north,glades,basin,shorepine,wild}=biome
      const roll=r()
      let k=0
      if(roll<.56*shorepine+.155*wild+.08-.104*basin)k=2
      else if(roll>.886-.15*basin-.035*north)k=3
      else if(roll>.741-.28*basin-.13*max(0,-glades))k=1
      const s=(.63+.31*r()+.33*r())*(k===3?.94:k===2?.98:1)
      put(x,z,k,s,seed,null)
    }
  }
  if(!w.groveOnly&&w.grid&&w.plantable){
    avenues(w,put,occupied)
    forest(w,trees)
  }
  // Only solid stems affect movement. Do this after all plants have
  // been sampled so a path test never sees the previous tree as a wall.
  if(w.disc)for(const t of trees){
    const r=rootRadius[t.k]*t.breadth
    w.disc(t.x,t.z,r,t.y-.72,t.y+max(2.37,trimHeight[t.k]*t.scale),'trunk')
  }
  // A few plant-science students linger just off the path, facing the
  // nearest piece of landscape. Keep every bike line clear.
  if(w.lifeSlots&&w.clear&&w.path){
    const walks=[[-311,-315,'photo'],[235,-394,'think'],[52,-479,'read'],[332,291,'garden'],
      [-322,236,'garden'],[14,-105,'photo'],[-171,-57,'think'],[86,171,'photo']]
    for(const [ax,az,pose] of walks){
      let place=null,cost=Infinity
      const i=floor(ax/10),j=floor(az/10)
      for(let u=i-9;u<=i+9;u++)for(let v=j-9;v<=j+9;v++){
       const row=cells.get(code(u,v))
       if(!row)continue
       for(const t of row){
        const d=(ax-t.x)**2+(az-t.z)**2
        if(d>86*86||d>cost)continue
        for(let i=0;i<8;i++){
          const a=.7854*i+t.yaw,span=pose==='photo'?3.45:1.53
          const x=t.x+span*cos(a),z=t.z+span*sin(a),gap=w.path(x,z)
          if(gap<.91||gap>4.6||!w.clear(x,z,.78)||w.surface(x,z)!=='grass')continue
          if(w.lifeSlots.some(b=>(b.x-x)**2+(b.z-z)**2<2.8**2))continue
          const y=w.height(x,z)
          if(abs(y-t.y)>.68)continue
          place={x,y,z,yaw:Math.atan2(t.x-x,z-t.z),pose,role:'naturalist'}
          cost=d;break
        }
       }
      }
      if(place)w.lifeSlots.push(place)
    }
  }
  return {trees,cover,cells}
}

function canopy(g,U,trees,closeTree){
  const lite=g.quality===0
  const atlas=(lite&&impression('leaf'))||leaves(lite)
  const forms=Array.from({length:lite?4:8},(_,i)=>lite?treeForm(i,0):treeForm(i>>1,i&1))
  const mat=arborMaterial(U,atlas,false)
  const depth=arborMaterial(U,atlas,false,true)
  const crag=watchPine(g,mat,depth)
  const small=arborMaterial(U,(lite&&impression('crown'))||postcards(forms,atlas,lite),true)
  const near=forms.map(t=>new Batch(g,nearTree(t,false),mat,32,depth,'Boughs • '+species[t.kind]))
  const mid=forms.map(t=>new Batch(g,nearTree(t,true),mat,96,null,'Stand • '+species[t.kind]))
  const far=new Batch(g,farTree(),small,max(trees.length,8),null,'Horizon woods')
  const add=(bins,t,f)=>bins[lite?t.k:t.form].write(t.x,t.y,t.z,f,t.paint.r,t.paint.g,t.paint.b,t.style??t.k,t.a,t.b,t.scale,t.prune)
  function submit(t,x,z,f){
    const oblique=lite?0:t.seed&1
    far.write(t.x,t.y,t.z,f,t.paint.r,t.paint.g,t.paint.b,t.style??t.k,
      UWidth[t.k]*t.breadth,Upright[t.k]*t.scale,(lite?0:t.variant*2+oblique),t.k)
  }
  const frustum=new T.Frustum(),m=new T.Matrix4()
  const sphere=new T.Sphere(),last=new T.Matrix4()
  const reach=[420,655,900],closeAt=[22,34,48],awayAt=[67,104,137]
  const candidates=nearby(trees,(t,q)=>reach[q]+t.height*.44,31)
  let lastQ=-1
  function update(){
    const camera=g.camera
    camera.updateMatrixWorld()
    m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const q=g.quality??1
    update.dirty=q!==lastQ||!m.equals(last)
    if(!update.dirty)return frustum
    last.copy(m);lastQ=q;closeTree.length=0
    frustum.setFromProjectionMatrix(m)
    const eye=camera.position
    const close=closeAt[q],away=awayAt[q],distant=reach[q]
    for(const t of candidates(eye,q)){
      const x=t.x-eye.x,y=t.y-eye.y+t.height*.43,z=t.z-eye.z
      const d2=x*x+y*y+z*z
      if(d2>distant*distant)continue
      sphere.center=t.center;sphere.radius=t.bound+1
      const frame=frustum.intersectsSphere(sphere)
      if(!frame&&d2>close*close)continue
      if(frame&&d2<74*74)closeTree.push(t)
      const d=sqrt(d2)
      if(d<close+8){
        const f=1-smooth(close-6,close+8,d)
        add(near,t,f)
        if(frame&&f<1)add(mid,t,-f)
      }else if(frame&&d<away+13){
        const f=1-smooth(away-13,away+13,d)
        add(mid,t,f)
        if(f<1)submit(t,x,z,-f)
      }else if(frame){
        submit(t,x,z,1-smooth(distant-38,distant,d))
      }
    }
    for(const b of near)b.apply()
    for(const b of mid)b.apply()
    far.apply();crag(frustum)
    return frustum
  }
  update.forms=forms
  update.atlas=atlas
  return update
}

export function grove(g){
  const planting=grow(g)
  const sky=sun(g)
  const closeTree=[]
  const overstory=canopy(g,sky.U,planting.trees,closeTree)
  const lawn=meadow(g,sky,planting)
  const trail=spray(g,sky.U,lawn.atlas)
  const ledges=granite(g,sky.U,overstory.atlas)
  const wild=wildlife(g,sky,planting,overstory.forms,lawn)
  const groundShade=duff(g,sky.U,lawn.atlas,planting.trees,ledges.stones)
  function update(dt){
    sky.update()
    const frustum=overstory()
    lawn.update(frustum,closeTree,overstory.dirty)
    wild.update(min(.126,max(0,dt||0)),frustum)
    lawn.contact.apply()
    trail(dt)
    if(overstory.dirty)ledges.update(frustum)
    groundShade()
  }
  update(0)
  return {...planting,stones:ledges.stones,update,rustle:lawn.rustle,shiver:lawn.shiver,wildlife:wild,startle:wild.startle,flora:lawn.flora}
}
