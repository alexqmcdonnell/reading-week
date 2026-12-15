// The sky procession carries one small light for each pin. Their colours
// come from the enamel club pins. The first few candles light the craft
// itself, so even the loneliest visitor sees the whole silhouette.
import * as T from '../vendor/three.module.js'
import {palette} from '../guide.js'
import {smooth,mix,clamp,rng} from '../shore.js'
import {vec,lemon,cream,flame,sky,gold,PI,tau,sin,cos,abs,max,min,hypot} from './cane.js'
const v=`
attribute vec4 flare;
attribute vec4 tint;
varying vec2 mark;
varying vec4 hue;
void main(){
 vec4 q=projectionMatrix*viewMatrix*vec4(flare.xyz,1.);
 float r=flare.w*(1.+max(.0,q.w-36.)*.0039);
 vec2 pix=position.xy*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*r;
 q.xy+=pix;
 q.z-=.00064*min(1.,r);
 gl_Position=q;
 hue=tint;
 mark=position.xy;
}`
const f=`
varying vec2 mark;
varying vec4 hue;
void main(){
 float r=length(mark);
 float halo=max(.0,1.-r);
 float light=halo*halo*halo;
 float core=1.-smoothstep(.026,.115,r);
 float star=pow(max(.0,1.-abs(mark.x)),63.)+pow(max(.0,1.-abs(mark.y)),69.);
 float a=light+core*.53+star*.21*halo*halo;
 gl_FragColor=vec4(hue.rgb,a*hue.w);
 #include <colorspace_fragment>
}`
function lights(g){
 const n=820
 const geo=new T.InstancedBufferGeometry()
 const make=()=>new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
 const shade=make(),spots=make()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 geo.setIndex([0,1,2,0,2,3])
 geo.setAttribute('flare',spots)
 geo.setAttribute('tint',shade)
 const m=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:v,fragmentShader:f,
     blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}))
 m.name='Lanterns and sparks'
 m.renderOrder=411;m.frustumCulled=false
 g.scene.add(m)
 const tone=new T.Color()
 let k=0
 function ignite(location,r,color,intensity){
   if(k>=n||intensity<=.002)return
   const {x,y,z}=location
   spots.setXYZW(k,x,y,z,r)
   tone.set(color)
   shade.setXYZW(k,tone.r,tone.g,tone.b,intensity)
   k++
 }
 function commit(){
   m.visible=k>0
   geo.instanceCount=k
   spots.clearUpdateRanges();spots.addUpdateRange(0,k*4)
   shade.clearUpdateRanges();shade.addUpdateRange(0,k*4)
   shade.needsUpdate=spots.needsUpdate=true
   k=0
 }
 return {ignite,commit,mesh:m}
}
const centres=[[-1,.01,1],[1,.01,1],[0,-1.31,-.06],[0,-1.11,1.914]]
const flareColour=[0xf85646,0xffab2d,0xfbe7ab,0x39bda4,0x78a0e9]
function pinLight(){
  const points=[[.052,-1.03],[.126,-.936],[.128,-.631],[.267,-.535],[.418,-.377],[.47,.197],[.372,.456],[.148,.682],[.099,.693],[.028,.797]]
  const geo=new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),13)
  const colour=[],pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const j=i%points.length,l=pos.getY(i)
    const rib=(i/points.length|0)%3===0?.83:1
    const hue=j===8||j===2||j===3?1.01:l<-.637?.37:l<.025?1.33:.88
    colour.push(hue*rib,hue*.95*rib,hue*rib*.79)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  return geo
}
export function procession(g,bird){
 const {ignite,commit}=lights(g)
 const pr=g.profile
 const pins=new T.InstancedMesh(pinLight(),new T.MeshBasicMaterial({vertexColors:true}),12)
 pins.frustumCulled=false;pins.name='Club lights'
 g.scene.add(pins)
 pins.visible=false
 const colors=new T.Color()
 const vecs=Array.from({length:12},()=>new T.Vector3())
 const tip=vec(),actor=new T.Object3D(),old=vec()
 const rand=rng(866)
 const autumn=[gold,lemon,flame,cream,sky]
 const particles=Array.from({length:300},(_,i)=>({
   u:rand(),a:rand()*tau,b:rand()*tau,h:rand(),d:rand(),position:vec(),tint:rand()<.62?lemon:autumn[i%5]
 }))
 let last=-10,count=-1,seeds=[]
 function update(dt,api){
  const t=g.time,root=bird.root,light=api.glow,n=api.count
  const power=clamp(api.finale),air=api.active?1:0
  const D=root.position.distanceTo(g.camera.position)
  pins.visible=D<838
  const fade=1-smooth(382,840,D)
  if(!fade){commit();return}
  const dim=light*fade
  root.updateMatrixWorld(true)
  const atRoot=(x,y,z)=>tip.set(x,y,z).applyMatrix4(root.matrixWorld)
  for(const a of centres)ignite(atRoot(...a),5.86,gold,dim*.269)
  // A glint at the joint of every outer spar and on each wing tip.
  for(const w of bird.wings){
    const k=w.outer.matrixWorld
    ignite(tip.set(.0,.11,.07).applyMatrix4(k),2.09,lemon,dim*.714)
    ignite(tip.set(4.73,.021,3.72).applyMatrix4(k),1.77,gold,dim*.497)
  }
  for(const side of [-1,1]){
    const k=bird.eye.matrixWorld
    ignite(tip.set(.992*side,1.186,-3.456).applyMatrix4(k),1.194,0xff5640,dim*.658)
  }
  if(n!==count){
    count=n
    seeds=pr.notes?.bunting?.length?pr.notes.bunting.slice():g.player.badges.slice()
    pins.count=n
    for(let j=0;j<n;j++){
      const base=colors.set(palette[seeds[j]]||0xf39b26)
      base.lerp(new T.Color(cream),.235).multiplyScalar(1.29)
      pins.setColorAt(j,base)
    }
    if(n>0)pins.instanceColor.needsUpdate=true
  }
  const cold=last<0||t-last>.25||old.distanceTo(root.position)>22
  last=t
  const echo=(vector,s)=>vector.lerp(s,1-Math.exp(-dt*4))
  old.copy(root.position)
  for(let j=0;j<n;j++){
    const far=2.8+(j>>1)*1.35
    const step=(j>>1)*.367,bank=(j%2?1:-1)
    const lag=sin(t*1.792+step*.5)*.461
    const h=.24+cos(t*.972+j)*.77+power*step*3
    const height=mix(-2.31,h,air)+.48*sin(t*.73+j*.863)
    const dest=atRoot(bank*(far+lag+power*4.2),height,4.98+step*4.03+lag)
    const place=vecs[j]
    if(cold)place.copy(dest)
    else echo(place,dest)
    actor.position.copy(place)
    actor.rotation.set(.218*air,.32*t,.17*sin(t*1.73+j))
    actor.scale.setScalar((.89+step*.236)*(1+power*.435))
    actor.updateMatrix()
    pins.setMatrixAt(j,actor.matrix)
    ignite(place,3.12+power*2,j%3===0?0xffbd78:j%3===1?0xffcea3:0xffedb0,dim*.67)
  }
  if(n)pins.instanceMatrix.needsUpdate=true
  // Tiny paper flecks become a broad shifting tail as it gains speed.
  const stream=min(1,api.speed/12)
  const globe=api.riding&&power>0
  for(let i=0;i<(g.quality===0?74:124);i++){
    const p=particles[i],s=(p.u+t*(.277+.16*p.h))%1
    const rr=.71+.912*p.d+s*4.08
    const side=sin(p.a+cos(t*.37+p.b)*1.772)
    const x=side*rr*(1+.6*power)
    const y=cos(p.a+s*tau)*rr*.33-1.08-s*(1.94+laggy(p))
    const z=5.196+s*(3.78+stream*18.34)+sin(p.b+t)
    const pulse=sin(s*PI)
    ignite(atRoot(x,y,z),(.138+.24*p.d)*pulse*(1+power*1.84),p.tint,dim*pulse*.91)
  }
  function laggy(p){return p.h*2.7-1}
  if(power>.025){
   for(let j=0;j<5;j++){
     const phase=(t*.361+j*.43)%1
     const axis=Math.floor(t*.361+j*.43)*3.71+j*1.532
     const ox=(j-2)*12+cos(axis)*4,oy=8+sin(axis)*5,oz=-42+cos(axis)*12
     for(let k=0;k<(g.quality?64:38);k++){
       const r=particles[(k*7+j*11)%particles.length],a=tau*r.u
       const radius=(1-(1-phase)**3)*12.8*(.412+r.d*.71)
       const x=ox+cos(a)*radius,y=oy+sin(a)*radius-phase*phase*6.71,z=oz+sin(r.a)*radius*.47
       const colour=k%7?flareColour[j]:lemon
       ignite(atRoot(x,y,z),(.36+sin(PI*phase)*.94)*(.53+r.h),colour,power*min(1,phase*13)*(1-phase**3))
     }
   }
  }
  commit()
 }
 return {update,pins}
}
