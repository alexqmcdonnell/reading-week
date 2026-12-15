import {wardrobe} from './wardrobe.js'
import * as T from '../vendor/three.module.js'
import {limbs} from '../actors/outfits.js'
import {actor} from '../actors.js'
import {cycle} from '../cycles.js'
import {sin,cos,hypot,abs,max,min,clamp} from './walks.js'

// A soft occlusion patch keeps toes attached even under a cloudy sky.
// Sloping patches follow the local terrain tangent. One draw for all.
function shade(g){
  const N=48,bits=new Uint8Array(N*N*4)
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=(x+.5)/N-.5,dz=(y+.5)/N-.5,r=4*(dx*dx+dz*dz)
    const i=(x+y*N)*4
    bits[i]=bits[i+1]=bits[i+2]=255
    bits[i+3]=Math.round(255*max(0,1-r)**2)
  }
  const map=new T.DataTexture(bits,N,N)
  map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  const material=new T.MeshBasicMaterial({color:0x28192c,map,transparent:true,opacity:.48,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:false})
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),material,264)
  mesh.name='Local ground shade';mesh.frustumCulled=false;mesh.count=0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  g.scene.add(mesh)
  const h=g.world.height,m=mesh.instanceMatrix.array
  for(let i=0;i<m.length;i+=16)m[i+5]=m[i+15]=1
  function write(x,y,z,depth,width,c,s,dx,dz){
    if(mesh.count===264)return
    const i=16*mesh.count++
    m[i]=c*width*2;m[i+1]=(c*dx+s*dz)*width*2;m[i+2]=s*width*2
    m[i+8]=-s*depth*2;m[i+9]=(c*dz-s*dx)*depth*2;m[i+10]=c*depth*2
    m[i+12]=x;m[i+13]=y+.024;m[i+14]=z
  }
  function shadow(x,y,z,depth,width,yaw){
    const dx=clamp((h(x+.21,z)-h(x-.21,z))/.42,-.54,.54)
    const dz=clamp((h(x,z+.21)-h(x,z-.21))/.42,-.54,.54)
    write(x,y,z,depth,width,cos(yaw),sin(yaw),dx,dz)
  }
  return {mesh,shadow,write}
}
// Visible residents reuse rigs of the same outfit. The cheap simulation
// never depends on a body being in the render pool.
export function company(g){
  const {mesh,shadow,write}=shade(g)
  const warm=wardrobe(g)
  const people=new Map(),cycles=new Map()
  const work=[],used=[]
  const anchor=new T.Group()
  anchor.name='Bellwether • Residents'
  g.scene.add(anchor)
  function show(cache,maker,key,n,dt){
    let pool=cache.get(key)
    if(!pool){pool=[];cache.set(key,pool)}
    let model
    for(let i=0;i<pool.length;i++){
      const item=pool[i]
      if(item.root.visible)continue
      if(item.resident===n){model=item;break}
      model??=item
    }
    if(!model){
      model=maker(key)
      pool.push(model)
      anchor.add(model.root)
    }
    used.push(model.root)
    model.root.visible=true
    if(model.resident!==n||n.distance<11||n.distance<17&&n.speed>2||n.speaking>g.time||
       n.mode!==model.lastMode||n.gesture!==model.lastGesture||g.time>=model.nextPose){
      model.update(n,model.resident===n?min(.165,g.time-model.sampled||dt):dt,g.time)
      model.sampled=g.time
      model.resident=n
      model.lastMode=n.mode
      model.lastGesture=n.gesture
      // Tiny background poses are sampled at a distance-dependent rate.
      // Roots move every frame. Keep passing riders at a higher cadence.
      const period=n.distance<15?.032:n.distance<24?.047:n.distance<36?.064:n.distance<65?.083:.109
      const seed=n.index&255
      const stagger=period*seed/256
      model.nextPose=(Math.floor((g.time+stagger)/period)+1)*period-stagger
    }else{
      // Distant gestures are subpixel. Continue root motion at the full
      // render rate while sampling the slower joint animation separately.
      model.root.position.set(n.x,n.y,n.z)
      const e=model.root.rotation
      if(e.y!==-n.yaw||e.z!==-n.lean||e.x!==(n.pitch||0))e.set(n.pitch||0,-n.yaw,-n.lean,'YXZ')
    }
    return model
  }
  // Feet and tyres all share the tangent of the local ground patch.
  // Refresh that plane after movement. A seated reader can breathe or
  // look around without asking the terrain for another twelve normals.
  const h=g.world.height
  function contact(n,body){
    if(n.onBoard)return
    const x=n.x,y=n.y,z=n.z,c=cos(n.yaw),s=sin(n.yaw)
    const step=n.distance<9?.079:.206
    if(n.shadeX===undefined||abs(x-n.shadeX)>step||abs(z-n.shadeZ)>step){
      n.shadeX=x;n.shadeZ=z
      n.shadeU=clamp((h(x+.21,z)-h(x-.21,z))/.42,-.54,.54)
      n.shadeV=clamp((h(x,z+.21)-h(x,z-.21))/.42,-.54,.54)
    }
    const upper=!!n.slot?.upstairs
    const dx=upper?0:n.shadeU,dz=upper?0:n.shadeV
    if(n.mode==='bike'){
      write(x,y,z,1.28,.49,c,s,dx,dz)
      if(n.distance<32){
        const u=.555*s,v=.555*c
        write(x-u,h(x-u,z+v),z+v,.313,.128,c,s,dx,dz)
        write(x+u,h(x+u,z-v),z-v,.313,.128,c,s,dx,dz)
      }
      return
    }
    write(x,y,z,.57,.48,c,s,dx,dz)
    if(n.distance>26)return
    for(let i=0;i<limbs.length;i++){
      const p=body.bones[limbs[i].foot].position,k=body.root.scale.x
      if(p.y>.18)continue
      const u=x+(p.x*c-(p.z-.036)*s)*k,v=z+(p.x*s+(p.z-.036)*c)*k
      write(u,upper?y:h(u,v),v,.223,.122,c,s,dx,dz)
    }
  }
  const lamp={}
  let d,projection,fx=0,fy=0,fz=0,tanH=0,tanV=0,edgeH=0,edgeV=0,eyeY=0,cap=0
  function begin(eye){
    mesh.count=0
    for(let i=0;i<used.length;i++)used[i].visible=false
    used.length=0;work.length=0
    cap=g.quality===0?24:g.quality===2?65:43
    const camera=g.camera
    d=camera?.matrixWorld?.elements
    eyeY=eye.y
    fx=d?-d[8]:sin(g.view?.yaw||0);fz=d?-d[10]:-cos(g.view?.yaw||0);fy=d?-d[9]:0
    projection=camera?.isPerspectiveCamera&&camera.projectionMatrix?.elements
    tanH=projection?1/projection[0]:5;tanV=projection?1/projection[5]:5
    edgeH=Math.sqrt(1+tanH*tanH);edgeV=Math.sqrt(1+tanV*tanV)
  }
  // Animal minds follow sound and proximity even outside the view.
  // Only skip posing the bones and shadows where no lens can see them.
  function inView(n,eye){
    if(!d||!projection)return true
    const x=n.x-eye.x,y=n.y+.595+(n.lift||0)-eyeY,z=n.z-eye.z
    const front=x*fx+z*fz+y*fy
    return front>=-2.73&&abs(x*d[0]+y*d[1]+z*d[2])<=front*tanH+2.73*edgeH&&
      abs(x*d[4]+y*d[5]+z*d[6])<=front*tanV+2.73*edgeV
  }
  // Cull as the population is stepped. Static appointments and patrons
  // reuse the exact distances measured by the neighbourhood pass.
  function consider(n,x,z,r2,d2){
    const height=n.y-eyeY,y=height+.974,was=n.visible
    n.visible=false
    const front=x*fx+z*fz+y*fy
    // Reject bodies wholly outside the view, reserving generous elbow
    // room for bikes, props, shadows, mirrors and nearby conversation.
    if(d&&projection&&d2>=17.22&&!n.friendID&&n.room?.id!=='sleeves'){
      const reach=n.mode==='bike'||n.gesture==='fish'?2.94:2.12
      if(front < -reach||abs(x*d[0]+y*d[1]+z*d[2])>front*tanH+reach*edgeH||
        abs(x*d[4]+y*d[5]+z*d[6])>front*tanV+reach*edgeV)return
    }
    n.distance=Math.sqrt(r2+height*height)
    n.rank=n.distance*(front<-.07?1.25:1)*(was?.86:1)
    work.push(n)
  }
  const byRange=(a,b)=>a.rank-b.rank
  function draw(dt){
    work.sort(byRange)
    const night=1-g.light,blend=1-Math.exp(-dt*9)
    for(let i=0;i<work.length&&i<cap;i++){
      const n=work[i]
      n.visible=true
      if(g.lantern){
        n.night=night
        if(night>.016&&n.distance<66){
          const power=g.lantern(n.x,n.y,n.z,lamp).amount*night
          n.streetlight+=(power-n.streetlight)*blend
        }else if(n.streetlight){
          n.streetlight=n.streetlight<.0001?0:n.streetlight*(1-blend)
        }
      }
      n.dressSeason=g.season?.key;n.campusHour=g.hour
      warm?.worn(n,n.distance)
      const body=show(people,actor,n.seed,n,dt)
      n.actor=body
      n.slot?.onPose?.(body)
      if(n.mode==='bike')show(cycles,cycle,n.seed%8,n,dt)
      contact(n,body)
    }
    mesh.visible=mesh.count>0
    if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
    return min(cap,work.length)
  }
  return {begin,shadow,consider,draw,warm,inView}
}
