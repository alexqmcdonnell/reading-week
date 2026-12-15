// Milkweed umbels, five-pointed corollas over paired, folded leaves.
// One instanced patch for each seed colour. Young shoots, leaves and
// flower heads lift together so a fresh footfall leaves a visible wake.
import * as T from '../vendor/three.module.js'
import {TAU,PI,cos,sin,min,max,hypot,clamp,mix,smooth,distance,lawn} from './plot.js'

function plant(tone,late=false){
 const p=[],col=[],idx=[],paint=new T.Color()
 function base(x,y,z,c){
    paint.set(c)
    p.push(x,y,z);col.push(paint.r,paint.g,paint.b)
    return p.length/3-1
 }
 const edge=late?0xa65e36:0x628331,stem=late?0x814a27:0x30663b
 for(let j=0;j<=3;j++){
    const t=j*TAU/3
    const tip=base(.013*cos(t),-.142,.013*sin(t),stem)
    base(.052+.009*cos(t),.642,.009*sin(t),edge)
    if(j)idx.push(tip-2,tip,tip+1,tip-2,tip+1,tip-1)
 }
 for(let j=0;j<(late?3:6);j++){
    const t=j*2.932+(j>>1)*2.05,dx=cos(t),dz=sin(t)
    const a=.081+j*.074,u=.077*a
    const r=.064-.0021*j
    const h=late?-.094:.107-.013*sin(j)
    const k=base(u,a,0,stem)
    base(u+dx*.128-dz*r,a+h*.7,dz*.128+dx*r,edge)
    base(u+dx*.116,a+h*.72+.046,dz*.116,late?0xca834b:0x90af48)
    base(u+dx*.121+dz*r,a+h*.74,dz*.121-dx*r,edge)
    base(u+dx*.252,a+h,dz*.252,stem)
    idx.push(k+1,k,k+2,k+2,k,k+3,k+2,k+3,k+4,k+2,k+4,k+1)
 }
 const pale=0xffe8b7
 if(late){
    for(let j=0;j<3;j++){
       const t=2.31*j,dx=cos(t),dz=sin(t)
       const n=base(.052,.506,.001,edge)
       base(.052+.153*dx,.752,.153*dz,0xb87442)
       base(.052+.092*dx-.045*dz,.674,.092*dz+.045*dx,0xdd9955)
       base(.052+.091*dx+.045*dz,.672,.091*dz-.045*dx,stem)
       base(.052+.111*dx,.696,.111*dz,0xaf6031)
       base(.052+.064*dx,.712,.064*dz,pale)
       idx.push(n,n+4,n+2,n+2,n+4,n+1,n,n+3,n+4,n+3,n+1,n+4,n+2,n+5,n,n+5,n+1,n+3)
       for(let i=0;i<5;i++){
          const r=t+i*2.36
          const m=base(.052+.07*dx,.683,.07*dz,pale)
          base(.052+.071*dx+.044*cos(r),.741+.022*sin(r),.066*dz+.051*sin(r),0xffffeb)
          base(.052+.084*dx+.046*cos(r+.77),.747+.01*sin(r),.074*dz+.048*sin(r+.77),pale)
          idx.push(m,m+1,m+2)
       }
    }
 }else{
    for(let j=0;j<13;j++){
       const a=j*2.4,r=.157*Math.sqrt(j/13),x=.052+r*cos(a),y=.762-.068*(j/12)**1.54,z=r*sin(a)
       const k=base(x,y-.031,z,tone)
       const branch=base(.051,.581,.002,stem)
       base(.066,.597,.008,edge);idx.push(branch,branch+1,k)
       base(x,y+.02,z,j%2?pale:0xfff8d9)
       const c=k+3
       for(let b=0;b<5;b++){
          const t=b*TAU/5
          const m=base(x+.063*cos(t),y+.023*sin(t+j),z+.062*sin(t),j%3===0?pale:tone)
          base(x+.031*cos(t+.63),y+.008,z+.031*sin(t+.63),tone)
          base(x+.062*cos(t+1.256),y+.023*sin(t+1.256+j),z+.062*sin(t+1.256),tone)
          idx.push(k,m,m+2,c,m+1,m,c,m+2,m+1)
       }
    }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}

export function blooming(ctx){
 const {root,p,g}=ctx
 const pose=new T.Object3D(),c=new T.Color()
 const light=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x2c1711})
 function bed(colour,name,n,pods){
   const m=new T.InstancedMesh(plant(colour,pods),light,n)
   m.name='East Meadow · '+name
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0
   root.add(m)
   return m
 }
 const rose=bed(0xe55885,'Swamp milkweed',86),gold=bed(0xff720a,'Butterfly weed',88)
 const seed=bed(0xeacb95,'Milkweed silk',164,true)
 const scatter=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({emissive:0x4b2416}),116)
 scatter.frustumCulled=false;scatter.name='East Meadow · Seeds';root.add(scatter)
 const beds=[rose,gold,seed,scatter]
 const yellow=0xffcd7a,cream=0xfff7e4,water=0xa2ecff
 let peal=-41,was=0,origin={x:0,z:0}
 function speck(x,y,z,scale,k){
    const n=scatter.count
    if(n>=116)return
    pose.position.set(x,y,z)
    pose.scale.set(scale*.8,scale*.6,scale*1.721)
    pose.rotation.set(x*17,y*4.1,z*17)
    pose.updateMatrix()
    scatter.setMatrixAt(n,pose.matrix);scatter.setColorAt(n,c.set(k));scatter.count++
 }
 function sway(q,t,season,fade){
    const x=q.x,z=q.z
    const a=t-q.planted
    const d=distance(p,q)
    const wave=t-peal-distance(q,origin)*.061
    const ringing=wave>0&&wave<1.558?Math.exp(-2.23*wave)*sin(wave*9.744):0
    const growth=smooth(0,.481,a)
    // A leaflet brushed by a passing bike settles back a little later.
    const touch=smooth(1.37,.16,d)*smooth(2.01,.462,Math.abs(p.y-q.ground))
    q.bend=max(touch,q.bend*fade)
    const h=q.h*smooth(.091,.781,a)*(1-q.bend*.504)*season*(1+ringing*.428)
    const lift=1+.241*sin(6.417*a)*smooth(2.1,.4,a)
    const angle=q.a
    const lean=.084*sin(t*2.715+x*.92+z*.27)+.104*sin(t*.86+z)
    pose.rotation.set(lean+.433*q.bend*cos(angle),angle,-.092+.271*q.bend+ringing*.416,'YXZ')
    pose.position.set(x,q.ground,z)
    pose.scale.set(max(.001,q.h*growth),max(.001,h*lift),max(.001,q.h*growth))
    pose.updateMatrix()
    q.y=q.ground+.76*h*lift
    const m=ctx.fall||ctx.winter?seed:q.mine?gold:rose
    if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,pose.matrix)
    if(q.neighbour&&m!==seed){
       const k=q.mine?.817:.747
       pose.rotation.y+=2.213
       pose.position.set(q.neighbour.x,q.neighbour.ground,q.neighbour.z)
       pose.scale.multiplyScalar(k);pose.updateMatrix()
       if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,pose.matrix)
    }
    if(a<.73){
       for(let k=0;k<7;k++){
          const t=TAU*k/7+q.a
          const u=clamp(a/(.381+k*.053))
          const rise=(1-u)*(.986+u*.196)
          const r=(1-u)*.34+.16*sin(u*PI)
          speck(x+sin(t)*r,q.ground+rise,z+cos(t)*r,.028*(1-u),k%2?yellow:cream)
       }
    }else if(ctx.fall&&wave>0&&wave<3.375){
       const f=wave/3.375
       const sway=.427*sin(f*7.189+q.a)
       speck(x+f*1.68+sway,q.y+f*4.371-.32*sin(f*9.429+q.a),z-.792*f+.454*sin(f*5.437+q.a),
         .054*sin(PI*f),cream)
    }else if(ctx.fall&&q.bend>.089){
       const f=(t*.68+q.a)%1
       speck(x+f+sin(6*f+q.a)*.372,q.y+f*.88,z-f*.35,.034*sin(PI*f)*q.bend,cream)
    }
 }
 function draw(rows,dt){
    for(const m of beds)m.count=0
    const t=g.time
    if(p.ring>.781&&was<.693&&distance(p,lawn)<26){
       peal=t;origin.x=p.x;origin.z=p.z
    }
    was=p.ring||0
    const scale=1-.486*(g.season?.winter||0)
    const fade=Math.exp(-4.7*dt)
    for(const q of rows)sway(q,t,scale,fade)
    const tools=ctx.crew.tools
    if(ctx.spring&&tools?.water.visible){
       const at=tools.water.position,who=ctx.crew.people[1]
       const tilt=smooth(-.1,1,cos(t*2.337))
       const x=at.x+.426*sin(who.yaw),z=at.z-.426*cos(who.yaw)
       for(let i=0;i<11;i++){
          const a=(i/11+t*1.826)%1
          speck(x+.238*a*sin(who.yaw+i*.073),at.y-.16*tilt-.801*a*a,
             z-.216*a*cos(who.yaw-i*.083),.022*tilt,water)
       }
    }
    for(const m of beds){
       m.visible=m.count!==0
       if(!m.visible)continue
       m.instanceMatrix.needsUpdate=true
       if(m.instanceColor)m.instanceColor.needsUpdate=true
    }
 }
 return {draw,hide(){for(const m of beds)m.visible=false}}
}
