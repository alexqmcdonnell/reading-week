// Canadian Shield coastline. Shelves and lichened fault blocks follow
// shore contours. Fingers of shingle taper away into sheltered coves.
import * as T from '../vendor/three.module.js'
import {polar} from '../shore.js'
import {Batch,nearby} from './light.js'
import {random} from './leafprint.js'
import {colonies} from './castor.js'
import {builder} from './arbor.js'
const {abs,min,max,cos,sin,sqrt,hypot,atan2,PI,ceil,floor}=Math
const turn=PI*2,V=(x,y,z)=>new T.Vector3(x,y,z)
const clip=x=>max(0,min(x,1)),sq=x=>x*x
const smooth=t=>(t=clip(t),t*t*(3.-2*t))
const tints=[0x69463e,0x92513d,0xa47658,0x8b5c4f,0x6d4950,
   0x524954,0x4b4e56,0x6c6065,0x667580,0x847f76,
   0xb8a581,0x91745c,0x888778,0xb4ada4,0x676462,0x43384a].map(c=>new T.Color(c))
function site(w){
 const land=w.land||w.height
 const skerries=w.skerries||[]
 const spots=w.spots.filter(t=>w.shore(t.x,t.z)<55)
 const circles=[[477,156,33],[474,122,33],[-315,547,28],[-304,546,28],[247,457,33]]
 for(const degree of colonies)circles.push([...polar(degree*PI/180),9.3])
 const clear=(x,z,r)=>{
   if(z< -480+r&&x>15-r&&x<119+r||z>275-r&&x> -45-r&&x<174+r)return false
   for(const [u,v,d] of circles)if(sq(x-u)+sq(z-v)<sq(r+d))return false
   for(const t of spots)if(sq(x-t.x)+sq(z-t.z)<sq(5.6+r))return false
   for(const t of skerries)if(sq(x-t.x)+sq(z-t.z)<sq(t.R+r+1.4))return false
   return w.path(x,z)>r+1.88
 }
 return {land,skerries,clear}
}
function rockModel(large){
 const out=builder(),r=random(large?73794:411938)
 // A lip of rock left over after years of wave action. The long
 // axis follows a glacier's direction of travel across the headland.
 const levels=large?[[-1.49,.73],[-.29,1.06],[.11,.93],[.167,.977],[.41,1],[.79,.91],[.961,.643]]:
      [[-.57,.87],[.382,1],[.891,.617]]
 const n=large?12:6
 const shape=Array.from({length:n},(_,i)=>{
   const a=turn*(i+(r()-.5)*.297)/n
   const d=(.851+.122*r())/(1-.09*abs(sin(2*a)))
   return {x:d*cos(a),z:d*sin(a),u:r()-.5}
 })
 const rings=levels.map(([y,d],k)=>shape.map(({x,z,u})=>{
   const X=(x*d+.046*y+(r()-.5)*.048)
   const Z=z*d+.034*y+(r()-.5)*.064
   return V(X,y+.084*x-.106*z+.081*u+r()*.04,Z)
 }))
 function facet(a,b,c,lum){
   const A=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
   const base=out.count()
   for(const p of [a,b,c]){
     const N=A.clone().lerp(p.clone().normalize(),large?.214:.39).normalize()
     out.pt(p,N,0,0,0,0,lum,large?.972:.385)
   }
   out.indices.push(base,base+1,base+2)
 }
 for(let i=0;i<n;i++){
   const j=(i+1)%n
   for(let k=0;k<rings.length-1;k++){
     const a=rings[k][i],b=rings[k+1][i],c=rings[k+1][j],d=rings[k][j]
     const gain=large&&k===2?.16:.64+r()*.36
     facet(a,b,c,gain);facet(a,c,d,gain)
   }
   const top=rings[rings.length-1]
   facet(top[i],V(.086,.961,.13),top[j],1.)
 }
 return out.finish()
}
function shoreSites(w,info){
 const {land,clear}=info
 const r=random(20476439),formations=[],bars=[]
 // A sharp fold is part of the terrain itself. Do not bridge up the
 // inside of the bend with a rock the walker can pass underneath.
 function shelf(x,z,a,size,depth,colour){
   const y=land(x,z)
   if(y<-.083||!clear(x,z,size))return
   const sx=(land(x+size,z)-land(x-size,z))*.5/size
   const sz=(land(x,z+size)-land(x,z-size))*.5/size
   const dx=cos(a)*size,dz=sin(a)*size
   if(abs(land(x+dx,z+dz)-y-dx*sx-dz*sz)>.134||
      abs(land(x-dx,z-dz)-y+dx*sx+dz*sz)>.134)return
   if(abs(land(x-dz*depth,z+dx*depth)-y+depth*(dz*sx-dx*sz))>.149||
      abs(land(x+dz*depth,z-dx*depth)-y-depth*(dz*sx-dx*sz))>.149)return
   const h=.078+r()*.069
   formations.push({x,y:y-.031,z,radius:size,ax:dx,az:dz,sx,sz,h,depth,shade:colour,outcrop:true})
 }
 function block(x,z,a,size,lift,colour){
   // Only the far lip of isolated points gets vertical blocks. Everything
   // a little inland remains a continuous walkable surface.
   const h=lift+.24
   const d=w.shore(x,z)
   if(d< -11+size||d>-.23||!clear(x,z,size))return
   if(!w.clear(x,z,size*.615,-.21,h+.26))return
   let maxD=0,minD=0
   for(let i=0;i<8;i++){
     const theta=turn*i/8
     const u=x+cos(theta)*size,v=z+sin(theta)*size
     maxD=max(maxD,w.shore(u,v));minD=min(minD,w.shore(u,v))
   }
   if(minD< -12.1||maxD>1.41||maxD>.3&&lift>1.1)return
   const y=-.246
   const cap=lift+.026
   const depth=.851+r()*.143
   const t={x,y,z,radius:size,ax:cos(a)*size,az:sin(a)*size,sx:0,sz:0,h,depth,
     shade:colour,outcrop:true,wall:true}
   w.disc(x,z,size*.856,-8,cap,'stack')
   formations.push(t)
 }
 // The eastern cliffs are rich oolitic red. Inland schist dips below
 // the cool slate buff on the northern and sheltered western faces.
 const n=564
 for(let i=0;i<n;i++){
   const a=turn*(i+r())/n
   const [x,z]=polar(a),[u,v]=polar(a+.00294),[p,q]=polar(a-.00294)
   const along=atan2(v-q,u-p)
   const tx=cos(along),tz=sin(along)
   const ox=tz,oz=-tx
   const exposed=smooth((-z+68)/251)
   const copper=.42*sin(13*a)+.37*cos(a*7)+.21*sin(a*31)
   const family=copper>.254?0:copper<-.31?5:8
   const tint=()=>tints[family+floor(r()*4)]
   const shelfWidth=(.52+.42*exposed)*(.66+.27*cos(a*29)+.24*cos(a*47+.37))
   const strand=clip(.51+.42*cos(a*19)+.22*sin(a*54+2)+.33*exposed)
   if(r()<shelfWidth*.93){
     const indent=r()*7-.1
     const dominant=.67+r()*(1.13+1.79*exposed)
     const k=1+floor(r()*(3.54+exposed))
     for(let j=0;j<k;j++){
       const offset=(j%2?1:-1)*j*dominant*(.68+.3*r())
       const inset=indent+(r()-.5)*dominant
       const size=dominant*(1.-.203*j)*(.81+.4*r())
       shelf(x+tx*offset-ox*inset,z+tz*offset-oz*inset,along+r()*.47-.27,
         size,.43+r()*.48,tint())
     }
   }
   const point=(.05+.238*exposed)*(.54+.35*sin(17*a)+.35*cos(6*a-.36))
   if(r()<point){
     const d=1.51+r()*5.27
     const total=2+floor(r()*3.17)
     const scale=(1.13+r()*1.74)*(.62+.62*exposed)
     const lift=scale*(.43+r()*.69)
     const side=r()<.5?-1:1
     for(let j=0;j<total;j++){
       const offset=side*scale*j*(1.17+r()*.4)
       const inset=d+(r()-.5)*scale
       const size=scale*(1.-.16*j)*(.91+r()*.15)
       const front=lift*(1.-.218*j)*(.81+r()*.32)
       if(size>.536&&front>.46)block(x+tx*offset+ox*inset,z+tz*offset+oz*inset,
           along+r()*.671,size,front,tint())
     }
   }
   if(r()<strand*.936&&clear(x,z,5.1)){
     bars.push({x,z,tx,tz,ox,oz,family,exposed,seed:81726+137*i})
   }
 }
 return {formations,bars}
}
export function coast(g,mat,stones){
 const w=g.world
 if(!w.shore||!w.land||!w.spots||w.groveOnly)return {update(){}}
 const info=site(w)
 const {formations,bars}=shoreSites(w,info)
 for(const t of formations)stones.push(t)
 const skerries=skins(g,mat,info)
 const shingle=new Batch(g,rockModel(false),mat,1024,null,'Shield • shingle')
 const blocks=new Batch(g,rockModel(true),mat,192,null,'Shield • shelves')
 const scope=new T.Sphere(),lite=g.quality===0
 function add(mesh,eye,frustum,t,limit){
   const x=t.x-eye.x,z=t.z-eye.z,y=t.y-eye.y
   const d2=x*x+y*y+z*z
   if(d2>limit*limit)return
   scope.center.set(t.x,t.y+t.h*.37,t.z)
   scope.radius=t.radius*1.07+t.h
   if(!frustum.intersectsSphere(scope))return
   const f=clip((1.-d2/(limit*limit))*3.2),c=t.shade
   mesh.write(t.x,t.y,t.z,t.h*f,c.r,c.g,c.b,t.depth,t.ax*f,t.az*f,t.sx,t.sz)
 }
 const cap=t=>t.wall?(lite?260:467):(lite?58:104)*min(1.35,.31+t.radius*.47)
 const rocks=nearby(formations,cap)
 function update(frustum){
   const eye=g.camera.position
   for(const t of rocks(eye)){
     const limit=cap(t)
     add(blocks,eye,frustum,t,limit)
   }
   blocks.apply()
   const range=lite?28:48,C=sq(range+16)
   for(const bar of bars){
     const d2=sq(bar.x-eye.x)+sq(bar.z-eye.z)+sq(eye.y)
     if(d2>C){
       if(d2>C*7&&bar.pebbles)bar.pebbles=null
       continue
     }
     scope.center.set(bar.x,.97,bar.z)
     scope.radius=18
     if(!frustum.intersectsSphere(scope))continue
     const stones=bar.pebbles||(bar.pebbles=shoal(bar,info,lite))
     for(const t of stones){
       const limit=range*min(1,.54+t.radius*1.36)
       add(shingle,eye,frustum,t,limit)
     }
   }
   shingle.apply()
 }
 return {formations,bars,skerries,update}
}

// Borrow the exact land lattice used for player physics and split each
// triangle in four. This preserves a broad, safe landing face on the
// skerries. A fingernail of variation on top picks up the sun.
function skins(g,mat,info){
 const w=g.world
 if(!info.skerries.length||!w.grid)return []
 const collar=info.skerries[0]
 const u=collar.x+collar.r+.44,v=collar.z+1.17
 const rootCollar={value:V(u,w.height(u,v),v)}
 const shader=new T.ShaderMaterial({
   vertexShader:mat.vertexShader,fragmentShader:mat.fragmentShader,
   defines:{SKERRY:1},uniforms:{...mat.uniforms,rootCollar},vertexColors:true,fog:true
 })
 const result=[]
 for(const [i,site] of info.skerries.entries()){
   const {x,z,y,r,R}=site,step=w.grid.step*.5
   const base=i===0?0x815c51:i===1?0x5b5364:0xa28b70
   const foot=new T.Color(base),copper=new T.Color(i===0?0x9d5b43:0x99746f)
   const mica=new T.Color(0xb3aaa0),deep=new T.Color(0x4a4550)
   const limit=ceil((R+4)/step),row=limit*2+1
   const x0=Math.round(x/step)*step,z0=Math.round(z/step)*step
   const P=[],I=[],C=[],S=[]
   const rand=random(2210977+i*774)
   for(let j=-limit;j<=limit;j++)for(let k=-limit;k<=limit;k++){
     const u=x0+k*step,v=z0+j*step
     const top=w.land(u,v),d=hypot(u-x,v-z),h=top/y
     const edge=smooth((d-R+.58)/2.21)
     const shade=.5+.5*sin(u*.97-v*1.57+sin(v*.66+u*.83))
     const broad=sin(v*.41+u*.52)*.5+.5
     const ridge=smooth((d-r+1)/2)*(.075+.148*shade)
     const rise=.024+.017*rand()+(.012+ridge)*rand()**2
     const crest=1.-smooth((d-r+.991)/1.65)
     const colour=foot.clone().lerp(deep,.58*(1.-shade))
      .lerp(copper,.73*smooth(2.67*broad-1.61)).lerp(mica,.29*crest)
      .multiplyScalar(.79+.327*rand())
     const p=P.length/3
     P.push(u,top+rise-edge*.73,v)
     C.push(colour.r,colour.g,colour.b)
     S.push(.86+rand()*.26,.63+.37*clip(h),1.,1.)
     if(j<limit&&k<limit&&d<R+2.2)I.push(p,p+row,p+1,p+1,p+row,p+row+1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
   geo.setAttribute('traits',new T.Float32BufferAttribute(S,4))
   geo.setIndex(I)
   geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,shader)
   mesh.matrixAutoUpdate=false;mesh.name='Shield • '+['Split Rock','The Sounding','Strawberry Islet'][i]
   mesh.renderOrder=1
   result.push(mesh);g.scene.add(mesh)
 }
 return result
}
function shoal(bar,info,lite){
 const {x,z,tx,tz,ox,oz,family,exposed}=bar,r=random(bar.seed)
 const pebbles=[],n=lite?36:72
 const length=4.1+r()*8.3
 const shore=.83+r()**2*8
 const light=r()*.8+.66
 for(let i=0;i<n;i++){
   const direction=(r()-.5)*turn
   const along=length*sin(direction)*r()**.51
   const indent=shore+.55*sin(along*.51)+2.36*cos(direction)*r()**1.44
   const a=x+tx*along-ox*indent,b=z+tz*along-oz*indent
   const y=info.land(a,b)
   if(y<-.051||y>3.56||!info.clear(a,b,.58))continue
   const big=i<5
   const size=big?.261+r()*.287:.054+r()**1.47*(.232+.082*exposed)
   const h=big?.11+r()*.116:.025+size*(.286+.21*r())
   const sx=(info.land(a+size,b)-info.land(a-size,b))*.5/size
   const sz=(info.land(a,b+size)-info.land(a,b-size))*.5/size
   if(sx*sx+sz*sz>1.08)continue
   const glaze=r()
   const colour=glaze<.48?tints[family+floor(r()*5)]:tints[floor(r()*16)]
   const shade=colour.clone().multiplyScalar(light*(.57+r()*.73))
   const depth=.43+.54*r(),angle=r()*turn
   pebbles.push({x:a,y:y-.021,z:b,h,radius:size,sx,sz,depth,shade,ax:cos(angle)*size,az:sin(angle)*size})
 }
 return pebbles
}
