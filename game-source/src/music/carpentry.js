// Three compact batches per room. Thin props share the same woodgrain
// and night lighting as their building, labels share a separate print.
import * as T from '../vendor/three.module.js'
import {Sheet,FLAT,WOOD,BOARD,SIGN,drawTo} from '../college/fabric.js'
import {printUV,imprint} from './imprint.js'
import {rng} from '../shore.js'
const {cos,sin,PI,hypot}=Math
export const black=0x17202a,coal=0x262c33,ivory=0xf8ddb0,gold=0xf4af41,steel=0xabaaa3,red=0xb63733,
  walnut=0x7a3d2e,oak=0xbd7243,teal=0x164747,green=0x288875,lemon=0xffcf66,white=0xffffff
export function stock(g){
 const wood=g.college?.all[0]?.main.material||new T.MeshLambertMaterial({vertexColors:true})
 const art=new T.MeshBasicMaterial({map:imprint(),vertexColors:true})
 const lights=new T.MeshBasicMaterial({vertexColors:true})
 return {wood,art,lights}
}
export function room(g,b,materials,label){
 const root=new T.Group()
 root.name=label
 root.position.set(b.x,b.y,b.z)
 root.rotation.y=b.rot
 const s=new Sheet(16384),signs=new Sheet(),lights=new Sheet()
 const R=rng('pressing '+b.id)
 const animations=[]
 let body,lamps,prints
 function pose(x=0,z=0,a=0){
    for(const h of [s,signs,lights])h.face(x,z,a)
 }
 function print(name,x,y,z,w,h,tint=white){
    signs.panel(x,y,z,w,h,tint,SIGN,0,printUV(name))
 }
 function decal(name,x,y,z,w,h,tint=white){
    const a=x-w*.5,b=x+w*.5,c=z-h*.5,d=z+h*.5
    signs.q([a,y,d],[b,y,d],[b,y,c],[a,y,c],tint,SIGN,printUV(name))
 }
 function glow(fn,strength){
   const i=lights.v
   fn(lights)
   const n=lights.v
   if(n<=i||!strength)return
   const [r,g,b]=lights.C.subarray(i*3,i*3+3)
   let was=-1
   animations.push((u,time)=>{
    const level=strength(u,time)
    if(Math.abs(level-was)<.002)return
    was=level
    const ink=lamps.geometry.attributes.color
    const R=Math.min(255,Math.round(r*level)),G=Math.min(255,Math.round(g*level)),B=Math.min(255,Math.round(b*level))
    for(let j=i;j<n;j++){const h=3*j;ink.array[h]=R;ink.array[h+1]=G;ink.array[h+2]=B}
    ink.needsUpdate=true
   })
 }
 function shade(fn,strength){
   const i=signs.v;fn();const n=signs.v
   if(n<=i)return
   let was=-1
   animations.push((u,time)=>{
    const level=strength(u,time)
    if(Math.abs(level-was)<.003)return
    was=level
    const ink=prints.geometry.attributes.color
    ink.array.fill(Math.min(255,Math.round(255*level)),i*3,n*3)
    ink.needsUpdate=true
   })
 }
 function kinetic(fn,motion){
   const i=lights.v
   fn(lights)
   const n=lights.v,initial=lights.P.slice(i*3,n*3)
   animations.push((u,time)=>{
    const attr=lamps.geometry.attributes.position
    motion(u,time,attr.array,i*3,initial)
    attr.needsUpdate=true
   })
 }
 function revolve(fn,axisX,axisY,speed,upright=false){
   const cx=lights.x+axisX*lights.c+(upright?0:axisY*lights.s)
   const cy=upright?axisY:lights.z-axisX*lights.s+axisY*lights.c
   let phase=0,prev=0
   kinetic(fn,(u,t,dst,at,pts)=>{
    phase+=(t-prev)*speed(u)
    prev=t
    const c=cos(phase),s=sin(phase),k=upright?1:2
    for(let j=0;j<pts.length;j+=3){
     const x=pts[j]-cx,y=pts[j+k]-cy
     dst[at+j]=cx+x*c-y*s
     dst[at+j+k]=cy+x*s+y*c
    }
   })
 }
 function finalize(){
   function mesh(sheet,material,name,shaded=false){
     const geo=sheet.geometry(false,shaded?{b,big:true,upper:0}:null)
     if(!geo)return
     const mesh=new T.Mesh(geo,material)
     if(!shaded)geo.attributes.uv.normalized=true
     mesh.name=label+' '+name
     mesh.receiveShadow=shaded
     root.add(mesh)
     return mesh
   }
   body=mesh(s,materials.wood,'fixtures',true)
   lamps=mesh(lights,materials.lights,'lamps')
   prints=mesh(signs,materials.art,'prints')
   g.scene.add(root)
 }
 function update(u){
   const p=g.camera?.position||g.player,d=hypot(p.x-b.x,p.y-b.y,p.z-b.z)
   root.visible=d<(g.quality===2?138:g.quality?106:79)
   if(!root.visible)return
   drawTo(body,Math.max(0,d-9)*(g.quality===2?.000813:g.quality?.00105:.00146))
   if(d>45)return
   for(const tick of animations)tick(u,g.time)
 }
 return {s,lights,signs,R,root,pose,glow,shade,kinetic,revolve,print,decal,finalize,update}
}
// Flat, tinted inlaid marquetry. The first surface is 1 cm above the
// shell floor. All of it remains completely flat for the walker.
export function rug(s,x,z,w,d,fill=0xba4030,trim=ivory){
 const rect=(u,v,y,a,b,c)=>s.box(u,y,v,a,.003,b,c,FLAT,'t',.061)
 rect(x,z,.031,w+.09,d+.09,0x4a2923)
 rect(x,z,.036,w,d,fill)
 for(const sign of [-1,1]){
  for(const [a,size] of [[.116,.05],[.241,.022]]){
    rect(x+sign*(w*.5-a),z,.043,size,d-.17,trim)
    rect(x,z+sign*(d*.5-a),.043,w-.17,size,trim)
  }
  const n=Math.floor((w-.8)/.35)
  for(let i=0;i<n;i++){
   const u=x+(i-(n-1)*.5)*.35,v=z+sign*(d*.5-.347)
   s.q([u-.13,.046,v],[u,.046,v+.082],[u+.13,.046,v],[u,.046,v-.082],trim,FLAT,null,.11)
  }
 }
}
export function table(s,x,z,w,d,h,trim=oak){
 s.box(x,h-.064,z,w,.128,d,trim,WOOD)
 s.box(x,h-.094,z,w+.019,.027,d+.018,walnut)
 s.box(x,h-.147,z,w-.13,.061,d-.132,black)
 for(const i of [-1,1])for(const j of [-1,1]){
   const a=x+i*(w*.5-.168),b=z+j*(d*.5-.14)
   s.box(a,.49*h,b,.087,h-.051,.084,walnut,WOOD)
   s.box(a,.137,b,.092,.13,.089,0xc78b46)
   s.box(a,.073,b,.157,.029,.157,0x603e31)
 }
}
export function couch(s,w,cushions,fabric){
 for(const i of [-1,1])for(const j of [-1,1])
  s.box(i*(w/2-.14),.164,j*.37,.077,.29,.077,walnut)
 s.box(0,.266,0,w,.202,1.074,walnut,WOOD)
 s.box(0,.313,0,w+.032,.089,1.093,oak)
 s.box(0,.671,-.487,w,.716,.182,fabric,BOARD)
 for(const sign of [-1,1]){
  s.box(sign*(w*.5-.082),.505,0,.161,.356,1.008,fabric)
  s.box(sign*(w*.5-.082),.693,0,.18,.057,1.03,oak,WOOD)
 }
 for(let j=0;j<cushions;j++){
  const x=(j-(cushions-1)*.5)*(w-.341)/cushions,b=(w-.341)/cushions-.031
  s.box(x,.429,.061,b,.201,.89,fabric)
  s.box(x,.468,.074,b+.012,.019,.881,0xe0a465)
  s.box(x,.763,-.265,b,.509,.242,fabric)
  s.box(x,.764,-.138,b*.97,.012,.021,0x6d4939)
  for(const i of [-1,1])s.round(x+i*b*.245,.773,-.126,.021,0,walnut,7)
 }
}
export function cable(s,pts,col=black,w=.023){
 for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i]
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=hypot(dx,dz)
   if(d<.001){
     s.box(a[0],(a[1]+b[1])*.5,a[2],w,Math.abs(dy),w,col)
     continue
   }
   const k=w*.5/d,u=dz*k,v=-dx*k
   const p=[a[0]+u,a[1],a[2]+v],q=[b[0]+u,b[1],b[2]+v],r=[b[0]-u,b[1],b[2]-v],t=[a[0]-u,a[1],a[2]-v]
   s.q(p,q,r,t,col)
   s.q(t,r,q,p,col)
   const l=[a[0],a[1]+w*.5,a[2]],m=[b[0],b[1]+w*.5,b[2]],n=[b[0],b[1]-w*.5,b[2]],o=[a[0],a[1]-w*.5,a[2]]
   s.q(l,m,n,o,col);s.q(o,n,m,l,col)
 }
}
export function pot(m,x,z,height=1.4){
 const {s,R}=m
 const k=height/1.5
 s.turn(x,.038,z,.193*k,.263*k,.435*k,12,0xad4e2c)
 s.turn(x,.411*k,z,.28*k,.28*k,.086*k,12,0xdc7240)
 s.turn(x,.482*k,z,.249*k,.249*k,.021*k,12,0x3d2726)
 for(let i=0;i<26;i++){
   const h=height*(i<6?1:.64+.33*R())
   const a=i*2*PI/9+.9*R(),r=(.17+R()*.33)*k,U=sin(a),V=cos(a)
   const x0=x+U*r*.074,z0=z+V*r*.074
   const x1=x+U*r*.41,z1=z+V*r*.41
   const x2=x+U*r,z2=z+V*r
   const y0=.494*k,y1=.91*h,y2=h-.44*r
   const b=(.063+.052*R())*k
   const A=[x0,y0,z0],B=[x1+b*V,y1,z1-b*U],C=[x2,y2,z2],D=[x1-b*V,y1,z1+b*U]
   const color=[0x1c5d43,0x537e38,0x365d34,0x92ad4f,0x477b3e][i%5]
   s.q(A,B,C,D,color);s.q(D,C,B,A,color)
 }
}
export function cup(s,x,y,z){
 s.turn(x,y,z,.063,.079,.158,10,ivory)
 s.turn(x,y+.036,z,.07,.079,.066,10,red)
 s.turn(x,y+.158,z,.068,.068,.003,10,0x622f1e)
 s.round(x+.079,y+.081,z,.048,.029,ivory,10,FLAT,0,-PI*.52,PI*.52)
}
export function racks(s,x,y,z,w,h,d,levels=2){
 s.box(x,y+h*.49,z-d*.46,w,h,.057,walnut,WOOD)
 for(const i of [-1,1])s.box(x+w*.49*i,y+h*.5,z,.088,h,d,oak,WOOD)
 for(let i=0;i<=levels;i++){
   const a=y+h*(i/levels)
   s.box(x,a,z,w,.067,d,oak,WOOD)
   s.box(x,a+.014,z+d*.49,w+.02,.027,.024,0xcb8947)
 }
}
export function signal(m,x,y,z,i=1){
 const {s}=m
 s.turn(x,y,z,.169,.169,.026,12,black)
 s.turn(x,y+.022,z,.024,.024,.411,8,steel)
 s.turn(x,y+.35,z,.035,.035,.119,8,black)
 s.bar(x,y+.445,x+.312*i,y+.592,z,.029,.028,steel)
 s.bar(x+.31*i,y+.598,x+.461*i,y+.658,z,.099,.094,coal)
 s.round(x+.43*i,y+.642,z+.052,.032,0,red,8)
 s.turn(x+.453*i,y+.592,z,.074,.087,.101,10,black)
 cable(s,[[x+.4*i,y+.634,z-.03],[x+.121*i,y+.591,z-.071],[x-.058*i,y+.428,z],[x-.062*i,y+.143,z+.044],[x-.067*i,y+.037,z+.061]],black,.014)
}
export function speaker(s,x,y,z,h=.79,w=.49,edge=walnut){
 s.box(x,y+h*.504,z,w,.99*h,w*.71,edge,WOOD)
 const f=z+w*.36
 s.box(x,y+h*.504,f,w*.913,h*.929,.039,black)
 for(const [v,r] of [[.337,.388],[.782,.222]]){
  const b=y+h*v
  s.round(x,b,f+.026,w*r,0,0xa58c61,20)
  s.round(x,b,f+.031,w*r*.942,0,coal,20)
  s.round(x,b,f+.038,w*r*.811,w*r*.716,0x414448,20)
  s.round(x,b,f+.042,w*r*.368,0,black,12)
 }
 s.panel(x+w*.32,y+h*.095,f+.032,w*.135,.021,gold)
}
export function philco(m,x,y,z){
 const {s}=m
 s.box(x,y+.299,z,1.04,.598,.312,walnut,WOOD)
 s.box(x,y+.298,z+.155,.982,.54,.043,0xb7a16c)
 const f=z+.18
 for(const i of [-1,1]){
   const u=x+i*.22,v=y+.347
   s.round(u,v,f+.01,.202,0,coal,22)
   s.round(u,v,f+.017,.187,0,steel,22)
   m.revolve(l=>{
    for(let j=0;j<3;j++){
     const a=j*PI*2/3
     l.round(u+.114*cos(a),v+.114*sin(a),f+.025,.053,0,0x362a25,10)
    }
   },u,v,d=>d.tape*(-3-i*.5),true)
   s.round(u,v,f+.042,.04,0,black,12)
   s.round(u,v,f+.047,.024,0,gold,9)
   for(const k of [-1,1])s.round(u+.09*k,y+.084,f+.03,.032,0,coal,9)
 }
 s.panel(x,y+.081,f+.016,.187,.074,black)
 m.glow(l=>l.panel(x,y+.081,f+.021,.151,.044,lemon),v=>v.tape?.97:.25)
}
