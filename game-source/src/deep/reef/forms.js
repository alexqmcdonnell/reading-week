// A garden of glacial erratics. Crown planes are cut by one crack,
// then the shoulder is rounded and pulled under by the waves. Keep
// the same facets for the renderer and the swimmer's depth query.
import * as T from '../../vendor/three.module.js'
import {rng} from '../../shore.js'
const {PI,sin,cos,sqrt,min,max,abs,floor}=Math,TWO=2*PI
const palette=new Map()
function colour(code,gain=1){
 let c=palette.get(code)
 if(c==null){
  c=new T.Color(code);palette.set(code,c)
 }
 return [min(1,c.r*gain),min(1,c.g*gain),min(1,c.b*gain)]
}
class Form{
 constructor(name,type=0){
  this.name=name;this.type=type;this.pos=[];this.col=[];this.surfaces=[];this.n=0
 }
 face(a,b,c,r,g=r,h=g){
  this.pos.push(...a,...b,...c)
  this.col.push(...r,...g,...h)
  this.n++
  if(this.type!==0)return
  const x=a[0],z=a[2],u=b[0]-x,v=b[2]-z,p=c[0]-x,q=c[2]-z
  const det=u*q-v*p
  if(abs(det)<1e-6)return
  this.surfaces.push({x,z,u,v,p,q,r:1/det,y:a[1],b:b[1]-a[1],c:c[1]-a[1],
   x0:min(x,b[0],c[0]),x1:max(x,b[0],c[0]),z0:min(z,b[2],c[2]),z1:max(z,b[2],c[2])})
 }
 strip(a,b,c,d,x,y=x,z=y,w=z){
  this.face(a,b,c,x,y,z)
  this.face(c,d,a,z,w,x)
 }
 finish(){
  const pos=new Float32Array(this.pos),ink=new Uint8Array(this.col.length)
  let radius=0
  for(let j=0;j<ink.length;j+=3){
   ink[j]=this.col[j]*255+.5
   ink[j+1]=this.col[j+1]*255+.5
   ink[j+2]=this.col[j+2]*255+.5
   radius=max(radius,pos[j]*pos[j]+pos[j+2]*pos[j+2])
  }
  const lookup=[]
  if(this.type===0)for(let j=-3;j<3;j++)for(let i=-3;i<3;i++){
   const x=i*.5,z=j*.5
   lookup.push(this.surfaces.filter(t=>t.x1>=x&&t.x0<=x+.5&&t.z1>=z&&t.z0<=z+.5))
  }
  const top=(x,z)=>{
   if(abs(x)>=1.5||abs(z)>=1.5)return -Infinity
   const patch=lookup[6*floor(z*2+3)+floor(x*2+3)]
   let H=-Infinity
   for(let j=0;j<patch.length;j++){
    const t=patch[j]
    const dx=x-t.x,dz=z-t.z
    const a=(dx*t.q-dz*t.p)*t.r
    if(a<-.00001||a>1.00001)continue
    const b=(dz*t.u-dx*t.v)*t.r
    if(b>=-.00001&&a+b<1.00001)H=max(H,t.y+a*t.b+b*t.c)
   }
   return H
  }
  return {name:this.name,type:this.type,n:this.n,pos,ink,top,radius:sqrt(radius)}
 }
}
function block(name,R,size,profile,tints){
 const S=new Form(name),ring=[]
 const steep=(R()-.5)*.231,cross=(R()-.5)*.153
 const shear=R()*.27-.094
 for(let i=0;i<size;i++){
  const a=TWO*(i+.191+R()*.271)/size,r=.869+R()*.197
  // Bevelled square. A north shore outcrop isn't a circular cone.
  const u=sin(a),v=cos(a),span=1/max(.836,abs(u),abs(v))
  ring.push([u*r*span,v*r*span,.848+R()*.286,R()*.106])
 }
 let old
 for(let k=0;k<profile.length;k++){
  const [height,radius,damp,shift]=profile[k]
  const row=[]
  for(const [u,v,gain,wear] of ring){
   const x=u*radius+height*shear+(R()-.5)*.056
   const z=v*radius+shift+(R()-.5)*.069
   const h=height+steep*x+cross*z+wear+(R()-.5)*.041
   row.push([[x,h,z],colour(tints[min(k,tints.length-1)],gain*damp)])
  }
  if(old)for(let j=0;j<size;j++){
   const i=(j+1)%size
   S.strip(old[j][0],old[i][0],row[i][0],row[j][0],old[j][1],old[i][1],row[i][1],row[j][1])
  }
  old=row
 }
 const centre=[shear,1.06,.02]
 for(let j=0;j<size;j++){
  const i=(j+1)%size
  S.face(old[j][0],old[i][0],centre,old[j][1],old[i][1],colour(tints[tints.length-1],1.136))
 }
 return S.finish()
}
function pebbles(R){
 const S=new Form('Shore wash',2)
 const colours=[0x9a6657,0xd1ad78,0xb6bab3,0x8c94a1,0xad8464,0xba694c,0xefd19a,0x847d78]
 for(let i=0;i<9;i++){
  const a=i*2.39,h=.039+R()*.204
  const x=sin(a)*R(),z=cos(a)*R(),r=h*(1.33+R()*.339)
  const code=colours[i%8]
  const top=[x+.044,h,z],side=colour(code,.481),crown=colour(code,1.019)
  let p=[x,-.041,z+r]
  for(let j=1;j<=5;j++){
   const u=j*TWO/5
   const q=[x+r*1.13*sin(u),-.041,z+r*cos(u)]
   S.face(p,q,top,side,side,crown)
   p=q
  }
 }
 return S.finish()
}
// Wild celery grows in fans, not in a uniformly scattered lawn.
// Cross the ribbon once so that the light and dark sides twist.
function celery(R){
 const S=new Form('Wild celery',1)
 const shades=[0x85ac57,0x649c75,0xb4c467,0x688f3c,0x428749]
 for(let i=0;i<8;i++){
  const q=i*2.397,st=.078+.14*R(),x=st*cos(q),z=st*sin(q)
  const lean=.097+R()*.426,h=.51+.49*R(),A=.033+.039*R()
  const shade=shades[i%5]
  let a,b,c
  for(let j=0;j<=5;j++){
   const t=j*.2,u=q+2.07*t+.419*sin(t*4+i),w=A*(1-.967*t**6)
   const X=x+sin(q)*lean*t**1.3+.094*sin(5.17*t),Z=z+cos(q)*lean*t+.159*t*t
   const Y=h*t-.046
   const D=[X-w*cos(u),Y,Z-w*sin(u)],E=[X+w*cos(u),Y,Z+w*sin(u)]
   const tint=colour(shade,.212+1.017*t)
   if(j)S.strip(a,b,E,D,c,c,tint,tint)
   a=D;b=E;c=tint
  }
 }
 return S.finish()
}
function blades(S,x,y,z,dir,length,width,tint,angle=.68){
 const r=sin(dir),u=cos(dir),h=sin(angle),v=cos(angle)
 const a=[x,y,z],b=[x+length*v*r*.547,y+length*h*.69,z+length*v*u*.547]
 const p=[b[0]-width*u,b[1]-.037,b[2]+width*r],q=[b[0]+width*u,b[1]-.032,b[2]-width*r]
 const tip=[x+length*v*r,y+length*h*.917,z+length*v*u]
 const root=colour(0x427447,.671),light=colour(tint,1.371),dusk=colour(tint,.68),face=colour(tint)
 S.face(a,b,p,root,light,dusk)
 S.face(a,q,b,root,face,light)
 S.face(p,b,tip,dusk,light,face)
 S.face(b,q,tip,light,face,light)
}
function pondweed(R){
 const S=new Form('Clasping-leaf pondweed',1)
 const tones=[0x87ae51,0x72a357,0xa8b95a,0x679f76]
 for(let j=0;j<3;j++){
  let X=(R()-.5)*.446,Z=(R()-.5)*.491,Y=-.044
  const q=R()*TWO,high=.709+R()*.241
  for(let i=0;i<6;i++){
   const t=(i+1)/6,x=X+.066*cos(6*t+q)+.033,z=Z+.057*sin(5*t+q),y=t*high
   const c=colour(0x669450,.516+.466*t)
   S.strip([X-.011,Y,Z],[X+.011,Y,Z],[x+.011,y,z],[x-.011,y,z],c)
   const a=q+i*2.46
   blades(S,x,y-.034,z,a,.164+R()*.177,.052+R()*.043,tones[(i+j)%4],.317+.169*t)
   X=x;Y=y;Z=z
  }
 }
 return S.finish()
}
function stargrass(R){
 const S=new Form('Stonewort',1)
 for(let j=0;j<11;j++){
  const a=j*2.397,r=.083+.17*R(),q=.297+.963*R()
  blades(S,sin(a)*r,-.043,cos(a)*r,a,.496+.519*R(),.069+.059*R(),[0x62905e,0xb9a253,0xc5b35c,0x9cab45][j%4],q)
 }
 return S.finish()
}
function whorls(R){
 const S=new Form('Watermilfoil',1)
 for(let i=0;i<2;i++){
  const j=i===1?1:-1
  let X=j*.094,Z=.092*j
  for(let k=0;k<5;k++){
   const a=1.047*k+i*3.13,h=.182*k-.029,d=.078*sin(a)+.053
   const tint=k>3?0xc2884c:k>2?0x9e9f4c:0x4e8a61
   const c=colour(tint,.633),top=colour(tint,1.088)
   S.strip([X-.011,h,Z],[X+.011,h,Z],[X+.011+d,h+.191,Z],[X-.011+d,h+.191,Z],c,c,top,top)
   for(let n=0;n<6;n++){
    const q=TWO*n/6+a,r=.115+.131*R(),u=cos(q),v=sin(q)
    S.face([X,h,Z],[X+.084*u-.034*v,h+.039,Z+.084*v+.034*u],[X+r*u,h+.176,Z+r*v],c,c,top)
   }
   X+=d
  }
 }
 return S.finish()
}
export function specimens(){
 const R=rng(12912)
 return [
  block('Glacial granite',R,7,[[-.46,.842,.391,0],[.41,1,.719,.04],[.884,.651,1,.091]],
    [0x504956,0x9f8e89,0xbca99a,0xb8ac94]),
  block('Dark diabase',R,8,[[-.421,.834,.339,0],[.198,.975,.719,.015],[.622,.908,.889,.04],[.927,.652,1,.057]],
    [0x433f43,0x686974,0x797975,0x879585,0x8ea287]),
  block('Glacial shelf',R,9,[[-.504,.642,.22,0],[.163,.812,.417,-.077],[.384,.742,.469,-.076],[.564,1,.812,.121],[.767,1,.973,.169],[.953,.877,1,.143]],
    [0x54545b,0x7b6256,0x493a3d,0xad7661,0xa7866a,0xb69f7f,0x93906a]),
  block('Banded iron',R,9,[[-.579,.719,.372,0],[.194,.936,.669,0],[.421,.968,.971,.016],[.551,.916,.871,.036],[.632,.976,.841,.055],[.721,.963,.932,.108],[.915,.688,1,.099]],
    [0x533a44,0x723b30,0xba6437,0xf8bd75,0xa6553f,0x82392c,0xd78752,0xd69a66]),
  pebbles(R),celery(R),pondweed(R),stargrass(R),whorls(R)
 ]
}
