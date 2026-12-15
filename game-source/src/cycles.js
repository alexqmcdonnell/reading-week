import {sampled} from './actors/sampling.js'
// Crown Works public bicycle • step-through frame. Geometry, rider contacts
// and crank phase use one reference, even as the headset turns on its rake.
import {fit} from './actors/fittings.js'
import * as T from './vendor/three.module.js'
import {Template,skin,clamp,mix,tint,hash,vec,sin,cos,PI,tau} from './actors/sculpt.js'

const frame=0,fork=1,front=2,rear=3,hub=4,lPedal=5,rPedal=6,tag=7,hammer=8
const stem=vec(0,.75,-.482),steering=vec(0,.976,.219).normalize()
const hues=[0x0d736f,0xbc4140,0xe99524,0x2767a3,0xfecc58,0x563e70,0x528375,0xd66342]
const brass=0xe09b3c,copper=0xb46528,honey=0xffbd35,dark=0x192630,rim=0xb2c5cb,
  silver=0xe5ded0,rubber=0x202936,cream=0xffedd0,saddle=0x80412c,night=0x29303d
const bar=vec(.285,1.064,-.399),crank=vec(0,.325,.045)
export const wheelRadius=.345,wheelbase=1.112
const pivot=vec(),rearHub=vec(0,wheelRadius,.566)
export function cycleTilt(root,p){
 const f=clamp(p.mount??1)
 const shift=p.mode==='bike'?.34*(1-f*f*(3-2*f)):0
 const y=(p.y??0)+(p.mode==='bike'?p.suspension||0:0)
 root.position.set((p.x??0)+shift*cos(p.yaw||0),y,(p.z??0)+shift*sin(p.yaw||0))
 const rest=p.mode==='bike'?clamp(p.footDown||0):0
 root.rotation.set(p.pitch||0,-(p.yaw||0),-(p.lean||0)-.105*rest*rest*(3-2*rest),'YXZ')
 if(p.mode==='bike'){
   const lift=p.manual||0,whip=p.whip||0
   // Rider and frame share the transform. Rotate about the rear hub,
   // not the middle of the frame, so the load-bearing tyre stays put.
   if(lift>.001){
     root.position.add(pivot.copy(rearHub).applyQuaternion(root.quaternion))
     root.rotation.x+=lift*(.526+.018*sin((p.wheel||0)*2))
     root.position.sub(pivot.copy(rearHub).applyQuaternion(root.quaternion))
   }
   if(whip){
     root.rotation.y-=.812*whip
     root.rotation.z-=.468*whip
     root.rotation.x+=.074*whip*whip
   }
 }
}
export function steerPoint(v,q){
 return v.sub(stem).applyQuaternion(q).add(stem)
}
export function headset(p,out=new T.Quaternion()){
 return out.setFromAxisAngle(steering,-clamp((p.steer||0)-.54*(p.whip||0),-.92,.92))
}
export function grip(side,q,out=vec()){
 out.copy(bar);out.x*=side
 return steerPoint(out,q)
}
export function pedal(side,phase,out=vec()){
 return out.set(.131*side,.325-.169*side*sin(phase),.045-.169*side*cos(phase))
}

function makeBike(lod){
 const a=new Template(lod,false),hi=lod===0,mid=lod<2
 const hue=hues[0],edge=tint(hue,.52),line=tint(hue,1.4)
 const enamel=[]
 a.paint=(x,y,z,c,light)=>{
   if(c===hue||c===edge||c===line)enamel.push(a.v.length-3,c===hue?0:c===edge?1:2,light)
   return c
 }
 const N=hi?10:mid?7:5,tubes=hi?28:mid?18:10
 const R=(u,v,r,c,n=N,r2=r,cap=false)=>a.rod(u,v,r,c,n,r2,cap)
 const P=(pts,r,c,n=N)=>a.pipe(pts,r,c,n)
 const O=(x,y,z,w,h,d,c,n=N)=>a.oval(x,y,z,w,h,d,c,n)
 const B=(x,y,z,w,h,d,c,b=.006,n=hi?12:8)=>a.block(x,y,z,w,h,d,c,b,n)
 const A=(x,y,z,r,w,c,n=tubes,m=6,start=0,span=tau,ratio=1)=>a.ring(x,y,z,r,w,c,n,m,start,span,ratio)
 for(const wheel of [front,rear]){
   a.joint(wheel)
   const seg=hi?56:mid?30:16
   A(0,0,0,.32,.025,rubber,seg,hi?9:6)
   if(mid){
     A(0,0,0,.288,.011,rim,seg,6,0,tau,1.37)
     for(const side of [-1,1]){
       A(side*.0206,0,0,.306,.006,0xe5c593,seg,4,0,tau,.49)
       if(hi)A(side*.0225,0,0,.317,.0028,0x675749,seg,4,0,tau,.66)
     }
     R([-.051,0,0],[.051,0,0],.026,rim,N,.026,hi)
     if(hi){
       for(const s of [-1,1])R([s*.038,0,0],[s*.043,0,0],.042,night,N,.042,true)
       for(let j=0;j<36;j++){
         const t=(j+.25)*tau/36
         R([-.009,.344*cos(t),.344*sin(t)],[.008,.344*cos(t+.018),.344*sin(t+.018)],.00165,0x34383b,4)
       }
     }
   }
   const count=hi?28:mid?12:6
   for(let j=0;j<count;j++){
     const t=j*tau/count,s=j&1?1:-1
     const u=t+(j%4<2?.85:-.85)
     R([s*.03,.034*cos(u),.034*sin(u)],[0,.284*cos(t),.284*sin(t)],hi?.0016:.0028,j%3===0?0x99a2a5:0x596874,4)
   }
   if(mid)for(const i of [0,1]){
     const t=i*PI+.1
     a.at(0,0,0,[t,0,0],()=>{
       B(0,.235,0,.012,.024,.071,0xef8c1a,.006,6)
       if(hi)B(0,.239,0,.013,.008,.056,0xffcd62,.003,6)
     })
   }
 }
 a.joint(frame)
 // Coupled curved tubes dip beneath the knee for a proper step-through.
 P([[0,.883,-.45],[0,.77,-.419],[0,.641,-.352],[0,.515,-.252],[0,.43,-.15],[0,.392,-.061],[0,.383,.061]],.032,hue)
 P([[0,.927,-.439],[0,.791,-.379],[0,.674,-.302],[0,.592,-.211],[0,.541,-.133],[0,.523,-.046],[0,.522,.109]],.015,hue)
 R([0,.325,.045],[0,.823,.175],.026,hue,N,.023)
 R([0,.784,.165],[0,.957,.21],.019,rim)
 R([0,.807,.172],[0,.835,.179],.031,dark)
 R([0,.706,-.493],[0,.95,-.437],.032,hue,N,.029)
 for(const s of [-1,1]){
   P([[s*.038,.794,.165],[s*.056,.652,.292],[s*.061,.345,.566]],.013,hue,hi?8:5)
   P([[s*.047,.325,.045],[s*.066,.33,.195],[s*.061,.345,.566]],.014,hue,hi?8:5)
   if(mid){
     R([s*.05,.345,.566],[s*.075,.345,.566],.02,rim,N,.02,hi)
     R([s*.061,.351,.566],[s*.063,.41,.917],.004,dark,5)
     R([s*.062,.345,.566],[s*.081,.731,.788],.006,dark,5)
     R([s*.062,.345,.566],[s*.081,.731,.471],.006,dark,5)
   }
 }
 if(mid){
   for(const y of [.732,.88,.928]){
     const z=-.493+(y-.706)*.23
     R([0,y,z],[0,y+.012,z+.003],.033,y>.8?brass:dark)
   }
   for(const y of [.56,.605,.634]){
     const z=.045+(y-.325)*.261
     R([0,y,z],[0,y+.014,z+.0037],.027,y===.605?cream:line)
   }
   A(0,.345,.566,.369,.013,edge,tubes,6,-1.24,2.83,2.59)
   A(0,.345,.566,.377,.01,hue,tubes,6,-1.24,2.83,2.4)
   B(0,.333,.94,.055,.081,.015,dark)
   B(0,.351,.948,.042,.014,.008,honey)
   // Rear rack with sprung clamp and tethered loan tag.
   for(const x of [-.078,.078]){
     R([x,.744,.366],[x,.744,.801],.009,dark,6)
   }
   for(let i=0;i<5;i++){
     const z=.366+i*.109
     R([-.078,.744,z],[.078,.744,z],.0085,dark,5)
   }
   B(0,.702,.823,.121,.072,.03,dark)
   B(0,.71,.843,.096,.044,.021,0xe8382a)
   B(0,.72,.856,.072,.012,.006,0xffb29a)
   if(hi){
     P([[-.07,.744,.61],[-.07,.758,.39],[-.044,.763,.382],[.046,.763,.382],[.063,.758,.396],[.063,.744,.62]],.004,rim,6)
     for(const side of [-1,1])P([[side*.014,.954,.154],[side*.047,.913,.239],[side*.064,.941,.286]],.006,rim)
   }
   // Chain, painted chain guard and a ribbed gear case.
   R([.071,.427,.048],[.071,.387,.573],.007,0x383c3f,6)
   R([.071,.224,.048],[.071,.301,.573],.007,0x383c3f,6)
   R([.053,.345,.566],[.077,.345,.566],.049,night,N,.049,true)
   B(.079,.386,.317,.029,.088,.486,hue,.013)
   B(.095,.403,.329,.005,.012,.41,cream)
   A(.080,.325,.045,.111,.014,hue,hi?24:14,5,-2.61,3.84,1.21)
 }
 R([-.084,.325,.045],[.084,.325,.045],.043,dark,N,.043,mid)
 // Leather saddle with brass rivets.
 a.joint(9)
 O(0,.96,.253,.108,.04,.109,saddle,hi?18:N)
 O(0,.965,.145,.058,.031,.119,saddle,N)
 if(hi){
   a.at(0,.965,.253,[0,0,PI/2],()=>A(0,0,0,.105,.0027,0xc28c54,28,4))
   for(const s of [-1,1])for(let i=0;i<3;i++)O(s*(.078-.01*i),.957,.321+.008*i,.003,.004,.004,brass,5)
 }
 a.joint(fork) // Local to stem, painted head tube and dropouts.
 const head=(x,y,z)=>[x,y-.75,z+.482]
 for(const s of [-1,1]){
   P([head(0,.722,-.49),head(s*.053,.659,-.506),head(s*.061,.398,-.536),head(s*.061,.345,-.546)],.016,hue,N)
   if(mid){
     R(head(.06*s,.345,-.546),head(.068*s,.36,-.897),.004,rim,5)
     P([head(s*.053,.35,-.546),head(s*.067,.53,-.689),head(s*.1,.801,-.787)],.006,dark,5)
   }
 }
 if(mid){
   A(...head(0,.345,-.546),.371,.014,edge,tubes,6,-1.64,2.91,2.52)
   A(...head(0,.345,-.546),.381,.009,hue,tubes,6,-1.61,2.87,2.55)
 }
 R(head(0,.93,-.442),head(0,1.044,-.414),.019,rim)
 R(head(0,1.028,-.425),head(0,1.06,-.539),.022,rim,N,.018,mid)
 for(const s of [-1,1]){
   P([head(0,1.063,-.534),head(.142*s,1.063,-.528),head(.198*s,1.052,-.493),head(.287*s,1.064,-.399),head(.33*s,1.062,-.365)],.014,rim,N)
   R(head(.241*s,1.061,-.448),head(.331*s,1.063,-.366),.023,saddle,N,.023,mid)
   if(mid){
     R(head(.224*s,1.058,-.461),head(.245*s,1.06,-.442),.024,dark)
     R(head(.219*s,1.055,-.463),head(.329*s,1.037,-.431),.007,dark,6)
     if(hi){
       P([head(.217*s,1.047,-.46),head(.174*s,.969,-.549),head(.131*s,.724,-.514),head(.065*s,.69,-.475),head(.036*s,.797,-.462)],.004,dark,5)
       R(head(.327*s,1.064,-.369),head(.337*s,1.062,-.359),.023,brass,N,.024,true)
     }
   }
 }
 // Brass bell and cap.
 O(...head(.194,1.077,-.489),.04,.02,.04,dark)
 O(...head(.194,1.099,-.489),.037,.027,.037,honey)
 if(hi)O(...head(.194,1.127,-.489),.009,.005,.009,silver,7)
 // Enamel headlamp.
 R(head(0,.773,-.563),head(0,.777,-.642),.048,dark,N,.06,true)
 R(head(0,.777,-.642),head(0,.777,-.65),.055,cream,N,.051,true)
 if(mid){
   // Airy basket, steamed ash rails with dark enamel straps.
   const wood=0xb37239,bark=0x78442b
   B(...head(0,.814,-.746),.323,.027,.254,bark)
   for(const s of [-1,1]){
     for(let j=0;j<4;j++){
       const y=.849+j*.046,t=j*.006
       R(head(s*(.161+t),y,-.871-t),head(s*(.161+t),y,-.616+t),.014,wood,6)
       R(head(-.16-t,y,-.747+s*(.128+t)),head(.16+t,y,-.747+s*(.128+t)),.014,wood,6)
     }
     for(const k of [-1,1]){
       R(head(.156*s,.81,-.747+.121*k),head(.182*s,1.005,-.747+.151*k),.012,bark,5)
       R(head(.078*k,.81,-.747+.125*s),head(.091*k,1.005,-.747+.148*s),.007,dark,5)
     }
     R(head(.181*s,1.003,-.897),head(.181*s,1.003,-.598),.013,bark,6)
     R(head(-.181,1.003,-.747+.15*s),head(.181,1.003,-.747+.15*s),.013,bark,6)
     if(hi){
       R(head(.164*s,.817,-.742),head(.182*s,1.007,-.742),.009,bark,5)
       R(head(.11*s,.808,-.618),head(.069*s,1.059,-.531),.005,dark,5)
     }
   }
   B(...head(0,.926,-.905),.139,.097,.023,honey,.011)
   O(...head(0,.927,-.92),.029,.029,.007,dark)
   O(...head(0,.931,-.925),.013,.012,.004,cream,6)
 }else B(...head(0,.903,-.743),.369,.18,.25,0xb37239,.02,6)
 a.joint(hub)
 if(mid){
   A(.076,0,0,.089,.012,silver,tubes,6)
   for(let i=0;i<5;i++){
     const t=i*tau/5
     R([.076,0,0],[.076,.088*cos(t),.088*sin(t)],.012,dark,5)
   }
 }
 for(const s of [-1,1]){
   R([s*.09,0,0],[s*.09,0,-s*.169],.014,rim,6,.009)
   R([s*.087,0,-s*.169],[s*.161,0,-s*.169],.009,dark,6)
 }
 for(const s of [-1,1]){
   a.joint(s===1?rPedal:lPedal)
   B(0,0,0,.093,.026,.086,dark,.005,8)
   if(mid)B(0,0,s*.045,.075,.015,.004,0xffad39,.001,6)
 }
 a.joint(tag)
 if(mid){
   P([[0,.009,0],[.016,.009,.014],[.014,-.048,.021],[0,-.049,.017],[-.002,-.005,0]],.005,saddle,5)
   B(0,-.088,.017,.078,.094,.009,honey,.004,8)
   O(0,-.09,.023,.024,.024,.003,0x223f3d,10)
   O(0,-.09,.026,.016,.016,.003,honey,10)
   R([0,-.073,.029],[0,-.107,.029],.003,0x324943,5)
 }
 a.joint(hammer)
 if(mid)R([0,0,0],[.011,.033,0],.007,dark,6,.011,true)
 const geometry=a.finish()
 return {geometry,enamel}
}
// The eight loan-bike colours share the exact same wheels, tubing,
// joints and index buffers. Change just the enamel chips in the paint.
const kits=new Map(),frames=[]
function kit(i,lod){
 const key=i*3+lod
 if(kits.has(key))return kits.get(key)
 const {geometry:base,enamel}=frames[lod]??=makeBike(lod)
 if(!i){kits.set(key,base);return base}
 const g=new T.BufferGeometry()
 for(const [name,a] of Object.entries(base.attributes))g.setAttribute(name,a)
 g.setIndex(base.index)
 g.boundingBox=base.boundingBox;g.boundingSphere=base.boundingSphere
 const col=base.attributes.color.clone(),p=col.array
 const palette=[tint(hues[i],1),tint(hues[i],.52),tint(hues[i],1.4)]
 for(let j=0;j<enamel.length;j+=3){
   const k=enamel[j],c=palette[enamel[j+1]],f=enamel[j+2]*65535
   p[k]=clamp(c.r*f+.5,0,65535);p[k+1]=clamp(c.g*f+.5,0,65535);p[k+2]=clamp(c.b*f+.5,0,65535)
 }
 g.setAttribute('color',col)
 kits.set(key,g)
 return g
}
const cycleLevel=distance=>distance<16?0:distance<47?1:2
export function warmCycle(seed,distance=4){
 const i=Math.abs(seed|0)%hues.length,lod=cycleLevel(distance)
 if(kits.has(i*3+lod))return false
 kit(i,lod)
 return true
}
export function cycle(seed=0){
 const i=Math.abs(seed|0)%hues.length
 let level=-1
 const rig=skin(kit(i,2),11,'metal',true),{root,bones:b}=rig
 root.name='Crown Works public bicycle'
 b[hub].position.copy(crank)
 b[rear].position.set(0,.345,.566)
 b[fork].position.copy(stem)
 b[tag].position.set(.058,.748,.815)
 const spin=new T.Quaternion(),axis=vec(1,0,0)
 function update(p,dt=.016,time=0){
   const distance=p.distance??1,next=cycleLevel(distance)
   if(next!==level){level=next;rig.setGeometry(kit(i,next),!level)}
   if(p.upgrades||p.preview||rig.fittings)fit(rig,p)
   sampled(rig.mesh,distance>35)
   cycleTilt(root,p)
   const head=headset(p,b[fork].quaternion),phase=p.pedal||0
   steerPoint(b[front].position.set(0,.345,-.546),head)
   spin.setFromAxisAngle(axis,-(p.wheel||0))
   b[rear].quaternion.copy(spin)
   b[front].quaternion.multiplyQuaternions(head,spin)
   b[hub].rotation.x=-phase
   pedal(-1,phase,b[lPedal].position);pedal(1,phase,b[rPedal].position)
   const pulse=p.ring||0
   steerPoint(b[hammer].position.set(.234,1.067,-.487),head)
   b[hammer].quaternion.copy(head).multiply(spin.setFromAxisAngle(axis,.47*sin(pulse*24)*pulse))
   b[tag].rotation.set(-.1-clamp((p.speed||0)*.048,0,.94)+.14*sin(time*7),.11*sin(time*2.9),.09*sin(time*4.1))
 }
 return {...rig,update}
}
