import {fixedChannels} from '../residency.js'
import * as T from '../vendor/three.module.js'
import {Sheet,FLAT,SIGN,drawTo} from '../college/fabric.js'
import {rng} from '../shore.js'
import {plate} from './plates.js'
import {stamp,graphics} from './press.js'
import {noticeUV} from './bills.js'
export const oak=0x93532f,pine=0xbe7b45,ash=0xd19458,walnut=0x4e2d25,ink=0x182934,
   port=0x902f36,spruce=0x154e44,sea=0x407f76,cream=0xffebbf,paper=0xfff4dc,
   copper=0xae6031,brass=0xe5a850,steel=0x889e9e,tile=0xcee1ce,honey=0xffbd32,
   dark=0x252223,navy=0x294360,clay=0xc05732,leaf=0x6a914b,moss=0x587e5c,
   WOOD=4,STONE=3,LINEN=5,TILE=7,FLATINK=17
export const paint=[port,spruce,sea,honey,navy,moss,cream,clay,ash,ink]
const {cos,sin,PI,floor,min,max,hypot,abs}=Math
export const tau=PI*2
let shadowMaterial
const fixtureTime={value:0}
function shadows(){
 // Small pools of light, contact shadows and the air near fixtures share
 // one transparent pass. No extra scene copy, point lights or bloom chain.
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.clubTime=fixtureTime
   shader.vertexShader='attribute vec4 lantern; uniform float clubTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     if(lantern.w!=0.){
       float depth=-mvPosition.z;
       float fade=smoothstep(.53,1.62,depth);
       if(lantern.w>0.){
         float phase=clubTime*.843+lantern.w;
         float gleam=.62+.38*sin(phase*2.32);
         mvPosition.xyz+=vec3(.123*cos(phase*.723),.18*sin(phase),.19*cos(phase*1.14));
         fade*=gleam*(1.-smoothstep(4.,9.,depth));
       }else{
         mvPosition.z+=lantern.z;
         fade*=1.-smoothstep(13.,32.,depth);
       }
       mvPosition.xy+=lantern.xy;
       gl_Position=projectionMatrix*mvPosition;
       #ifdef USE_COLOR_ALPHA
         vColor.a*=fade;
       #endif
     }
   `)
 }
 mat.customProgramCacheKey=()=> 'lamp-air-1'
 return mat
}
function masks(dataset,lamps){
 const g=new T.BufferGeometry(),pos=[],col=[],ix=[],offset=[]
 for(const spot of dataset){
   const [x,z,u,v,c,s,alpha,height,lit]=spot
   const base=pos.length/3,n=12
   pos.push(x,height,z);col.push(lit?1:.032,lit?.446:.012,lit?.105:.023,alpha)
   for(let j=0;j<n;j++){
     const a=tau*j/n,l=cos(a)*u,k=sin(a)*v
     pos.push(x+c*l+s*k,height,z-s*l+c*k)
     col.push(lit?1:.032,lit?.446:.012,lit?.105:.023,0)
     ix.push(base,base+1+(j+1)%n,base+1+j)
   }
 }
 for(let i=pos.length/3;i>0;i--)offset.push(0,0,0,0)
 for(const [x,y,z,r,alpha,front,phase] of lamps){
   const b=pos.length/3
   function dot(u,v,a){
     pos.push(x,y,z);col.push(1,phase?.824:.629,phase?.456:.247,a)
     offset.push(u*r,v*r,front,phase||-1)
   }
   if(phase){
     dot(-1,-.451,alpha);dot(.48,-.866,alpha);dot(.354,1,alpha*.43)
     ix.push(b,b+1,b+2)
     continue
   }
   dot(0,0,alpha)
   for(let j=0;j<10;j++){
     const t=tau*j/10,k=b+1+2*j,p=b+1+2*((j+1)%10)
     const u=cos(t),v=sin(t)
     dot(u*.381,v*.381,alpha*.321)
     dot(u,v,0)
     ix.push(b,k,p,k,k+1,p,p,k+1,p+1)
   }
 }
 g.setAttribute('lantern',new T.Float32BufferAttribute(offset,4))
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,4))
 g.setIndex(ix)
 if(lamps.length){g.computeBoundingSphere();g.boundingSphere.radius+=1.25}
 return new T.Mesh(g,shadowMaterial??=shadows())
}
export class Work extends Sheet{
 constructor(room,count=6000){
   super(count);this.room=room;this.b=room.plan.b;this.rnd=room.rand
 }
 overhead(){
   const b=this.b
   if(b.id!=='orchid'&&b.id!=='glass')return b.ceiling
   const t=this.z/(b.d*.5+.292)
   if(b.id==='orchid')return 3.483+(1-abs(t))*2.776
   const a=[[-1,0],[-.746,.732],[-.361,1],[-.204,1.079],[-.204,1.48],[.109,1.48],[.109,1.101],[.426,1],[.754,.76],[1,0]]
   for(let j=1;j<a.length;j++){
     const [u,y]=a[j-1],[v,z]=a[j]
     if(t>=u&&t<=v&&v>u)return 3.48+3.831*(y+(z-y)*(t-u)/(v-u))
   }
   return 3.441
 }
 at(x,z,theta,run){
   const {x:X,z:Z,c,s}=this
   this.x=X+c*x+s*z;this.z=Z-s*x+c*z
   this.c=c*cos(theta)-s*sin(theta);this.s=s*cos(theta)+c*sin(theta)
   run()
   this.c=c;this.s=s;this.x=X;this.z=Z
 }
 spot(x,z,u,v=u,alpha=.43,y=.046,lit=false){
   this.room.spots.push([this.x+this.c*x+this.s*z,this.z-this.s*x+this.c*z,u,v,this.c,this.s,alpha,y,lit])
 }
 halo(x,y,z,r=.471,alpha=.233,front=.13,phase=0){
   this.room.lamps.push([this.x+this.c*x+this.s*z,y,this.z-this.s*x+this.c*z,r,alpha,front,phase])
 }
 dust(x,y,z,w,h,d,count=15){
   for(let j=0;j<count;j++){
     const q=this.room.fuzz
     this.halo(x+w*(q()-.5),y+h*(q()-.5),z+d*(q()-.5),
       .0038+.0035*q(),.236+q()*.422,0,.1+q()*196)
   }
 }
 // A turned elliptical form for cushions, crockery and small fruit.
 oval(x,y,z,u,v,w,c,n=8,light=0){
   const parts=n>=10?6:4
   let ring
   for(let k=0;k<=parts;k++){
     const ang=PI*k/parts-PI/2,scale=max(.001,cos(ang)),Y=y+v*sin(ang)
     const next=[]
     for(let i=0;i<n;i++){
       const t=i*tau/n
       next.push([x+u*scale*sin(t),Y,z+w*scale*cos(t)])
     }
     if(ring)for(let j=0;j<n;j++)this.q(ring[j],ring[(j+1)%n],next[(j+1)%n],next[j],c,FLAT,null,light)
     ring=next
   }
 }
 pole(a,b,r,c,n=5,end=r,light=0){
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)
   if(!l)return
   const w=hypot(dx,dz)
   const x=w?dz/w:1,z=w?-dx/w:0
   const xx=-dy*z/l,yy=(dx*z-dz*x)/l,zz=dy*x/l
   let A,B
   for(let i=0;i<=n;i++){
     const t=tau*i/n,f=sin(t),g=cos(t),u=x*g+xx*f,v=yy*f,m=z*g+zz*f
     const p=[a[0]+r*u,a[1]+r*v,a[2]+r*m],q=[b[0]+end*u,b[1]+end*v,b[2]+end*m]
     if(i)this.q(A,B,q,p,c,FLAT,null,light)
     A=p;B=q
   }
 }
 cushion(x,y,z,w,h,d,c,t=LINEN,b=.069){
   const rx=w*.5,rz=d*.5,hh=h*.5,e=min(rx*.49,rz*.49,hh*.72,b)
   let old
   for(const [a,q] of [[-hh,e],[-hh+e,0],[hh-e,0],[hh,e]]){
     const ww=rx-q,dd=rz-q,k=min(ww*.51,dd*.51,b*.9)
     const next=[[-ww+k,dd],[ww-k,dd],[ww,dd-k],[ww,-dd+k],[ww-k,-dd],[-ww+k,-dd],[-ww,-dd+k],[-ww,dd-k]].map(([i,j])=>[x+i,y+a,z+j])
     if(old)for(let j=0;j<8;j++)this.q(old[j],old[(j+1)%8],next[(j+1)%8],next[j],c,t)
     old=next
   }
   for(let i=0;i<8;i++)this.q([x,y+hh,z],old[i],old[(i+1)%8],null,c,t)
 }
 picture(x,y,z,w,h,id='brand',border=oak,glow=.062){
   const tileId=(id==='brand'?plate(this.b.id):graphics[id])??graphics.grand
   if(border){
     this.box(x,y,z,w+.115,h+.115,.062,border,WOOD)
     this.box(x,y,z+.035,w+.042,h+.042,.023,cream)
   }
   const uv=typeof id==='number'?noticeUV(this.room.plan.g.world,id):stamp(tileId)
   this.panel(x,y,z+(border?.051:.002),w,h,0xffffff,SIGN,glow,uv)
 }
 line(x,y,z,w,h,c,t=FLAT,l=0){this.box(x,y,z,w,h,.022,c,t,'ftur',l)}
 moving(x,y,z,update,paint){
   const obj=new Work(this.room,640)
   paint(obj)
   const mesh=this.room.add(obj,true)
   if(!mesh)return
   mesh.position.set(this.x+x*this.c+z*this.s,y,this.z-x*this.s+z*this.c)
   mesh.rotation.y=Math.atan2(this.s,this.c)
   this.room.motion.push({mesh,update,theta:mesh.rotation.y})
 }
}
// Pre-bin local light sources. A long lamp-lit hall can exceed one hundred
// thousand vertices. Most of them are far from any given light.
function fixtureBins(plan){
 const {lights,b}=plan
 const w=2+Math.ceil(b.w*.25),h=2+Math.ceil(b.d*.25)
 const bins=Array.from({length:w*h},()=>[])
 const x0=b.w*.125+1,z0=b.d*.125+1
 for(const l of lights){
   const x=l.x*.25+x0,z=l.z*.25+z0,r=l.r*.25
   const lamp={x:l.x,h:l.h,z:l.z,w:l.w,inv:1/(l.r*l.r),side:.368/(127*l.r)}
   for(let j=max(0,floor(z-r));j<=min(h-1,floor(z+r));j++){
     for(let i=max(0,floor(x-r));i<=min(w-1,floor(x+r));i++)bins[i+j*w].push(lamp)
   }
 }
 return {bins,w,x0,z0}
}
function illuminate(geometry,plan,grid){
 const {b}=plan
 const {bins,w,x0,z0}=grid
 const d=geometry.attributes.detail.array,positions=geometry.attributes.position.array
 const cols=geometry.attributes.color.array,ns=geometry.attributes.normal.array
 // A signed short with uniform object scaling is enough to distinguish
 // seams smaller than half a millimetre, even in Jubilee's west wing.
 const k=floor(32751/max(b.w*.5+2,b.d*.5+2,b.ceiling+3,8))
 const packed=new Int16Array(positions.length)
 const detail=new Uint8Array(d.length/2)
 let left=Infinity,right=-Infinity,front=-Infinity,back=Infinity
 let fits=true
 for(let i=0,j=0,n=0;i<positions.length;i+=3,j+=4,n+=2){
   const x=positions[i],y=positions[i+1],z=positions[i+2]
   left=min(x,left);right=max(x,right);front=max(z,front);back=min(z,back)
   if(abs(x)*k>32766||abs(y)*k>32766||abs(z)*k>32766)fits=false
   packed[i]=Math.round(x*k)
   packed[i+1]=Math.round(y*k)
   packed[i+2]=Math.round(z*k)
   detail[n]=d[j];detail[n+1]=d[j+1]
   if(d[j+1]>140)continue
   const edge=min(b.w*.5-abs(x),b.d*.5-abs(z))
   let warmth=0
   const near=bins[floor(x*.25+x0)+floor(z*.25+z0)*w]
   if(near)for(let k=0;k<near.length;k++){
     const l=near[k],dx=l.x-x,dz=l.z-z,dy=l.h-y
     const q=(dx*dx+dz*dz+dy*dy*.47)*l.inv
     if(q>1)continue
     const side=max(0,(dx*ns[i]+dy*ns[i+1]+dz*ns[i+2])*l.side)
     warmth+=l.w*(1-q)*(1-q)*(.091+side)
   }
   const shade=.71+min(.29,max(0,edge-.19)*.34)
   if(shade<1){
     cols[i]*=shade;cols[i+1]*=shade;cols[i+2]*=shade
   }
   detail[n+1]=min(255,d[j+1]+floor(255*warmth))
 }
 geometry.userData.limits={left,right,front,back}
 geometry.setAttribute('detail',new T.BufferAttribute(detail,2))
 if(!fits)return 1
 geometry.setAttribute('position',new T.BufferAttribute(packed,3))
 geometry.boundingSphere.center.multiplyScalar(k)
 geometry.boundingSphere.radius=geometry.boundingSphere.radius*k+1
 return 1/k
}
export function* stream(plan,mat,number,draw,group){
 const {b}=plan,root=new T.Group()
 root.name=b.name+' • interior'
 root.position.set(b.x,b.y,b.z);root.rotation.y=b.rot
 const m={root,c:cos(b.rot),s:sin(b.rot),plan,mat,number,motion:[],static:[],spots:[],lamps:[],fuzz:rng('lamps-'+b.id),rand:rng('windows-'+b.id)}
 const grid=fixtureBins(plan)
 m.add=(art,moving=false)=>{
   const g=art.geometry()
   if(!g)return null
   const mesh=new T.Mesh(g,mat)
   if(!moving){
     mesh.scale.setScalar(illuminate(g,plan,grid))
     if(plan.g?.reloadOnRestore)fixedChannels(g,'position','normal','color','detail','uv','index')
     mesh.matrixAutoUpdate=false
     mesh.updateMatrix()
   }
   mesh.receiveShadow=true
   root.add(mesh)
   if(!moving)m.static.push(mesh)
   return mesh
 }
 // Yield the workbench between pieces. Keep the detached room out of 
 // the scene until all minor props, contact spots and lamps are ready.
 // A large hall has separate bays. Keep building in plan order so a
 // curtain or bookcase always gets the same colour on every visit.
 const bays=plan.prop.length>65?3:plan.prop.length>44&&b.w*b.d>392?2:1
 const span=max(b.w,b.d)
 const parts=Array.from({length:bays},()=>new Work(m))
 let since=0
 for(const item of plan.prop){
   const u=b.w>=b.d?item.x:item.z
   const i=max(0,min(bays-1,floor((.5+u/span)*bays)))
   let w=parts[i]
   if(w.v>34400){m.add(w);w=parts[i]=new Work(m,9000);since=0;yield}
   else if(since>=1840){since=0;yield}
   const start=w.v
   w.face(item.x,item.z,item.r)
   draw(w,item)
   since+=w.v-start
 }
 for(const w of parts){if(w.v>5100)yield;m.add(w)}
 m.add=null
 if(m.spots.length||m.lamps.length){
   m.pools=masks(m.spots,m.lamps)
   root.add(m.pools)
 }
 group.add(root)
 return m
}
export function erase(room){
 room.root.removeFromParent()
 for(const child of room.root.children)child.geometry.dispose()
}
export function display(room,distance,time,day,quality,hour){
 // Drop the fine edges behind distant glazing before the larger silhouettes.
 // A long lens preserves the details that the viewfinder magnifies.
 const zoom=max(1,min(room.plan.g.magnification||1,3.5))
 const pitch=(quality===2?.00175:quality===1?.00235:.00385)/zoom
 const g=room.plan.g,eye=g.camera?.position||g.player||room.root.position
 const dx=eye.x-room.root.position.x,dz=eye.z-room.root.position.z
 const x=dx*room.c-dz*room.s,z=dx*room.s+dz*room.c
 for(const obj of room.static){
   const {left,right,front,back}=obj.geometry.userData.limits
   const r=max(0,left-x,x-right),v=max(0,back-z,z-front)
   drawTo(obj,max(distance,Math.sqrt(r*r+v*v))*pitch)
   obj.visible=obj.geometry.drawRange.count!==0
 }
 if(room.pools)room.pools.visible=distance<35
 fixtureTime.value=time
 for(const {mesh,update,theta} of room.motion){
   mesh.visible=distance<37*zoom
   if(mesh.visible){
     update(mesh,time,theta,day,hour)
     const dx=mesh.position.x-x,dz=mesh.position.z-z
     const near=Math.sqrt(dx*dx+dz*dz)-mesh.geometry.boundingSphere.radius
     drawTo(mesh,max(distance,near)*pitch*.67)
     mesh.visible=mesh.visible&&mesh.geometry.drawRange.count!==0
   }
 }
}
