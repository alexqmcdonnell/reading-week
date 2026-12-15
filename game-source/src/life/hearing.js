// Like the pencil strokes on a music stand. The bell, a bird's bill and
// a passer's shoulder are all real, depth-tested points in the world.
// Listen to gestures before the mixer, including on a muted phone.
import * as T from '../vendor/three.module.js'
import {cycleTilt,headset,steerPoint} from '../cycles.js'
import {clamp,smooth} from '../shore.js'
const {sin,cos,max,min,hypot,abs}=Math
const paper=new T.Color(0xfff8d6),brass=new T.Color(0xffbd41),ink=new T.Color(0x102929)
const arcs=36,steps=7

// One little dynamic mesh, with an outline so a light stroke reads on
// the snow and against a dark uniform alike. No atlas or per-call meshes.
function brush(g){
 const geo=new T.BufferGeometry(),index=[]
 const total=arcs*(steps+1)*2
 const verts=new T.BufferAttribute(new Float32Array(total*3),3).setUsage(T.DynamicDrawUsage)
 const tint=new T.BufferAttribute(new Uint8Array(total*4),4,true).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',verts);geo.setAttribute('color',tint)
 for(let i=0;i<arcs;i++){
   const start=i*(steps+1)*2
   for(let k=0;k<steps;k++){
     const j=start+2*k
     index.push(j,j+1,j+2,j+2,j+1,j+3)
   }
 }
 geo.setIndex(index)
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
   depthWrite:false,forceSinglePass:true,toneMapped:false})
 const art=new T.Mesh(geo,material)
 art.name='Earshot'
 art.frustumCulled=false;art.visible=false;art.renderOrder=121
 g.scene.add(art)
 let drawn=0,x,y,z,w,h,strength
 const m=g.camera.matrixWorld.elements
 function point(at,gap,up,diameter,side,opacity){
   const distance=-((at.x-m[12])*m[8]+(at.y-m[13])*m[9]+(at.z-m[14])*m[10])
   if(distance<.99||distance>29||opacity<.018)return false
   // Keep a familiar stroke weight as the player steps closer. Let
   // distant replies become tiny and disappear with their source.
   const span=distance/g.camera.projectionMatrix.elements[5]
   h=diameter*clamp(.76+.107*span,.64,1.81)
   h=min(h,.169*span)
   w=h*side
   x=at.x+m[0]*w*gap+m[4]*h*up
   y=at.y+m[1]*w*gap+m[5]*h*up
   z=at.z+m[2]*w*gap+m[6]*h*up
   strength=opacity*smooth(.99,1.51,distance)*smooth(29,16,distance)
   return strength>.018
 }
 function vertex(i,u,v,c,a){
   const X=u*w,Y=v*h
   verts.setXYZ(i,x+m[0]*X+m[4]*Y,y+m[1]*X+m[5]*Y,z+m[2]*X+m[6]*Y)
   tint.setXYZW(i,c.r,c.g,c.b,a)
 }
 function stroke(a,b,c,d,e,f,rad,col){
   if(drawn+2>arcs)return
   for(let layer=0;layer<2;layer++){
     let i=drawn++*(steps+1)*2
     const color=layer?col:ink
     const alpha=strength*(layer?1:.79)
     for(let j=0;j<=steps;j++){
       const t=j/steps,s=1-t
       const u=s*s*a+2*s*t*c+t*t*e,v=s*s*b+2*s*t*d+t*t*f
       const du=s*(c-a)+t*(e-c),dv=s*(d-b)+t*(f-d)
       const r=(rad*(.21+3.3*t*s)+(layer?0:.041))/max(.001,hypot(du,dv))
       vertex(i++,u+r*dv,v-r*du,color,alpha)
       vertex(i++,u-r*dv,v+r*du,color,alpha)
     }
   }
 }
 function finish(){
   art.visible=drawn>0
   if(!drawn)return
   geo.setDrawRange(0,drawn*steps*6)
   for(const attr of [tint,verts]){
     attr.clearUpdateRanges()
     attr.addUpdateRange(0,drawn*(steps+1)*2*attr.itemSize)
     attr.needsUpdate=true
   }
   drawn=0
 }
 return {point,stroke,finish}
}

// Use the same lane offset as the passing rider. If the path is busy
// they wait instead, and there is no audible or visible warning.
function passingSide(q,n,p){
 const x=n.x-p.x,z=n.z-p.z,c=cos(p.yaw),s=sin(p.yaw)
 const behind=z*c-x*s,side=x*c+z*s,aligned=cos(n.yaw-p.yaw)
 const gain=n.speed*aligned-(p.vx||0)*s+(p.vz||0)*c
 // A welcome ride is on a track independent of ordinary lane traffic.
 const lane=n.warned===q.at&&n.passUntil>q.at
 if(!lane&&(!n.outing||behind<1.54||behind>8.75||abs(side)>5.1||aligned<.42))return
 const t=clamp(lane?n.passUntil-q.at-.58:behind/max(.7,gain),.33,1.46)
 const a=lane?n.line:p.yaw
 const shift=lane?n.passGoal-n.sweep-n.avoid:0
 const dx=x-(p.vx||0)*t,dz=z-(p.vz||0)*t
 q.side=dx*cos(a)+dz*sin(a)+shift>0?1:-1
 q.pass=t;q.duration=t+.427
}

export function hearing(g){
 if(!g.camera?.isPerspectiveCamera||!g.scene?.isScene)return ()=>{}
 const p=g.player,still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const at=new T.Vector3(),head=new T.Quaternion(),bike=new T.Object3D()
 const notes=[],recent=new WeakMap()
 let pen
 function add(n,kind,key=0){
   const t=g.time,prior=recent.get(n)
   const stamp=kind==='bell'?t:kind==='honk'?n.replyAt:n.sang
   if(prior!=null&&(kind==='bell'?t-prior<.321:prior===stamp))return
   if((n.x-p.x)**2+(n.z-p.z)**2>21**2||abs(n.y-p.y)>(kind==='fee'?8.5:5))return
   recent.set(n,stamp)
   // A quick second syllable replaces the first without stacking.
   for(let i=notes.length-1;i>=0;i--)if(notes[i].n===n){notes.splice(i,1);break}
   const duration=kind==='honk'?.598:kind==='fee'?(n.state==='approach'?.871:.629):.775
   const q={n,kind,key,at:t,side:0,pass:0,duration}
   if(kind==='bell')passingSide(q,n,p)
   if(notes.length>=5){
     if(!q.side)return
     notes.shift()
   }
   notes.push(q)
 }
 function direction(dx,dz){
   const m=g.camera.matrixWorld.elements
   return dx*m[0]+dz*m[2]<0?-1:1
 }
 // In portrait the rider can be next to you before they fit in the
 // frame. Don't let a bell hang in space along the edge of the glass.
 function inFrame(n){
   const m=g.camera.matrixWorld.elements
   const x=n.x-m[12],y=n.y+1.24-m[13],z=n.z-m[14]
   const depth=-x*m[8]-y*m[9]-z*m[10]
   if(depth<.08)return 0
   const across=x*m[0]+y*m[1]+z*m[2]
   return smooth(.977,.794,abs(across)*g.camera.projectionMatrix.elements[0]/depth)
 }
 function play(q,t){
   const n=q.n,age=t-q.at,u=age/q.duration
   if((n.x-p.x)**2+(n.z-p.z)**2>23**2||abs(n.y-p.y)>9)return
   const opacity=smooth(0,.082,age)*smooth(1,.54,u)
   const breath=still?.matches?.34:1-(1-u)**3
   if(q.kind==='bell'){
     if(n.mode!=='bike')return
     const frame=inFrame(n)
     let lane=0
     if(q.side){
       const c=cos(p.yaw),s=sin(p.yaw)
       const behind=(p.x-n.x)*s-(p.z-n.z)*c
       const forward=smooth(.12,.76,cos(p.yaw-(g.view?.yaw??p.yaw)))
       const approaching=max(smooth(1.23,2.41,behind),(1-frame)*smooth(.46,1.38,behind))
       lane=forward*approaching*smooth(q.pass+.206,q.pass*.716,age)
       if(lane>.01){
         const across=(p.mode==='bike'?.553:.406)*q.side
         at.set(p.x+across*c-.07*s,p.y+1.279,p.z+across*s+.07*c)
         if(pen.point(at,.137+.142*breath,0,.342,direction(q.side*c,q.side*s),opacity*lane))ding()
       }
     }
     if(lane>.979||!n.visible||frame<.02)return
     cycleTilt(bike,n)
     steerPoint(at.set(.234,1.067,-.487),headset(n,head))
     at.applyQuaternion(bike.quaternion).add(bike.position)
     const side=direction(at.x-n.x,at.z-n.z)
     if(pen.point(at,.182+.225*breath,.339,.34,side,opacity*(1-lane)*frame))ding()
   }else if(q.kind==='honk'){
     if(!n.visible||n.lift>1)return
     const s=sin(n.yaw),c=cos(n.yaw),r=n.size
     at.set(n.x+.409*r*s,n.y+(n.swim?.614:.823)*r+(n.lift||0),n.z-.409*r*c)
     if(!pen.point(at,.106+.29*breath,.32,.263*r,direction(s,-c),opacity))return
     if(q.key!==2)pen.stroke(.036,.082,.228,.304,.608,.496,.099,paper)
     if(q.key!==1)pen.stroke(.049,-.014,.418,.098,.731,.046,.089,brass)
     if(q.key>1)pen.stroke(.045,-.194,.28,-.176,.584,-.345,.086,paper)
   }else{
     if(n.state==='away')return
     at.set(n.x,n.y,n.z)
     const side=n.state==='perch'?direction(n.x-p.x,n.z-p.z):direction(sin(n.yaw),-cos(n.yaw))
     if(!pen.point(at,.366+.203*breath,.504+.153*breath,.251,side,opacity))return
     if(!q.key)pen.stroke(0,.24,.467,.671,.934,.53,.08,paper)
     else{
       pen.stroke(.032,.432,.369,.213,.86,.263,.082,paper)
       pen.stroke(.03,.135,.322,-.062,q.key===1?.67:.431,.013,.067,brass)
     }
   }
 }
 function ding(){
   pen.stroke(.02,.406,.452,.074,.167,-.421,.066,brass)
   pen.stroke(.282,.619,.901,.106,.492,-.569,.072,paper)
 }
 return function update(near,geese){
   const t=g.time
   if(g.menu||g.fly||g.cinema||g.activity||p.mode!=='foot'&&p.mode!=='bike'){
     if(notes.length){notes.length=0;pen?.finish()}
     return
   }
   for(const n of near)if(n.mode==='bike'&&n.ring>.36)add(n,'bell')
   for(const n of geese)if(n.replyAt>=t-.09&&n.replyAt<=t&&n.index<3)add(n,'honk',n.replyBeat)
   const bird=g.grove?.wildlife?.guide?.bird
   if(bird?.sang===t)add(bird,'fee',bird.phrase)
   if(!notes.length)return
   pen??=brush(g)
   for(let i=notes.length-1;i>=0;i--){
     const q=notes[i]
     if(t-q.at>=q.duration||t<q.at)notes.splice(i,1)
     else play(q,t)
   }
   pen.finish()
 }
}
