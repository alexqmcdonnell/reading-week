// A row of club flags becomes a pair of lamps and, eventually, an
// illuminated walk through Jubilee. The positions match the backpack.
import * as T from './vendor/three.module.js'
import {subjects} from './journal.js'
import {labels,wire,ink,oat} from './clubs/set.js'
import {bell,tan,forest} from './college/arms.js'
import {clamp,smooth,mix} from './shore.js'
const {PI,abs,min,max,cos,sin,floor,hypot}=Math
const order=Object.keys(subjects)
function heraldry(){
 const cloth=document.createElement('canvas')
 const S=232,H=281
 cloth.width=S*4;cloth.height=H*3
 const c=cloth.getContext('2d')
 for(let i=0;i<12;i++){
    const skill=order[i],[name,emblem]=subjects[skill]
    c.save()
    c.translate(i%4*S+1,floor(i/4)*H+1)
    const outline=(u,v)=>{
      c.beginPath()
      c.moveTo(u,v);c.lineTo(S-2-u,v);c.lineTo(S-2-u,H-5-v)
      c.lineTo(S/2,H-49-v);c.lineTo(u,H-5-v);c.closePath()
    }
    outline(0,0);c.fillStyle=forest;c.fill()
    outline(8,8);c.lineWidth=5;c.strokeStyle=tan;c.stroke()
    wire(c,0,23,S,23,11,oat)
    for(let j=0;j<50;j++){
      c.globalAlpha=.064;wire(c,11,j*4+17,S-12,j*4+17,1,ink)
    }
    c.globalAlpha=1
    bell(c,S/2,108,140,skill)
    labels(c,name.toUpperCase(),115,207,'23px Graduate',oat,198)
    c.restore()
 }
 const tex=new T.CanvasTexture(cloth)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
const threadColor=0x49352e
export function standards(g){
 const {world:w,profile:p}=g
 const strings=[],cloth=new T.Group(),flashes=new Map()
 cloth.name='Club colours · Jubilee'
 const mat=new T.MeshStandardMaterial({roughness:1,color:0xffeedf,map:heraldry(),side:T.FrontSide,alphaTest:.41})
 const coordinates=[],top=[],vertex=[],cloths=[],uv=[],index=[],points=[]
 let last=null
 const m=new T.MeshStandardMaterial({color:threadColor,roughness:.79})
 function closest(x,z){
   let nearest=null,d=3.5
   for(const l of g.commons.lamps){
     const r=hypot(l.x-x,l.z-z)
     if(r<d){nearest=l;d=r}
   }
   return nearest
 }
 function span(z,j){
   const a=closest(-4.04,z),b=closest(4.04,z)
   if(!a||!b)return
   const vert=t=>new T.Vector3(mix(a.x,b.x,t),mix(a.y,b.y,t)-.838*sin(t*PI)+.11,mix(a.z,b.z,t))
   const chain=Array.from({length:25},(_,i)=>vert(i/24))
   const strand=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(chain),24,.018,4,false),m)
   cloth.add(strand);strings.push(strand)
   for(let i=0;i<6;i++){
     const centre=(i+.5)/6,num=i+j*6
     const start=top.length
     const n=5,r=4
     const root=vert(centre)
     // Two lengths of silk sewn back-to-back. Both approaches to
     // Jubilee should read a proud unmirrored name and mark.
     for(const reverse of [true,false])for(let h=0;h<=r;h++){
      for(let x=0;x<=n;x++){
        const col=x/n,down=h/r
        const q=vert(centre+.121*(col-.5))
        const idx=top.length
        top.push(q)
        vertex.push({num,down,col,root,reverse})
        uv.push(((num%4)+.02+.96*col)/4,1-(floor(num/4)+.015+.968*down)/3)
        if(h&&x){
           if(reverse)index.push(idx-1,idx-n-2,idx,idx-n-2,idx-n-1,idx)
           else index.push(idx,idx-n-2,idx-1,idx,idx-n-1,idx-n-2)
        }
        coordinates.push(q.x,q.y-1.12*down,q.z)
      }
     }
     cloths.push({num,start,root})
     points.push(vert(centre+1/12))
     points.push(vert(centre))
   }
 }
 span(7.3,0);span(-14.9,1)
 const bulbs=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial({color:oat}),points.length)
 bulbs.frustumCulled=false
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(coordinates,3)
 pos.setUsage(T.DynamicDrawUsage)
 geo.setIndex(index);geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const flags=new T.Mesh(geo,mat);flags.frustumCulled=false
 if(coordinates.length){geo.computeVertexNormals();cloth.add(flags,bulbs)}
 cloth.visible=false;g.scene.add(cloth)
 const allocations=p.notes.bunting??=[]
 const stand=new T.Matrix4()
 let count=-1,tick=0
 function update(dt){
   const n=g.player.badges?.length||0
   if(n!==count){
     for(const id of g.player.badges||[]){
       if(!allocations.includes(id)){
        allocations.push(id)
        if(count>=0)flashes.set(id,g.time)
       }
     }
     count=n
     for(let j=0;j<strings.length;j++)strings[j].visible=count>j*6
     const mapping=allocations.map(id=>order.indexOf(id))
     let i=0
     for(const {num,col,down,reverse} of vertex){
       const page=mapping[num]||0
       geo.attributes.uv.setXY(i++,((page%4)+.02+.96*(reverse?1-col:col))/4,1-(floor(page/4)+.015+.968*down)/3)
     }
     geo.attributes.uv.needsUpdate=true
   }
   const eye=g.camera.position
   cloth.visible=count>0&&abs(eye.x)<153&&abs(eye.z)<164
   if(!cloth.visible)return
   tick+=dt
   if(tick<.039&&g.quality<2)return
   tick=0
   const time=g.time,breeze=g.weather?.wind??.17
   for(let i=0;i<vertex.length;i++){
     const {num,down,col,root}=vertex[i],t=top[i],id=allocations[num]
     const initial=flashes.get(id)??-10
     const open=num<count?smooth(initial,initial+.68,time):0
     const phase=time*2.769+root.x*.764-down*1.506
     const slip=sin(phase*1.12+col*5.85)*.067+sin(phase)*(.121+.274*breeze)
     pos.setXYZ(i,root.x+(t.x-root.x)*open+slip*down*.236,root.y+(t.y-root.y-down*(1.106-abs(slip)*.19))*open,root.z+(t.z-root.z)*open+slip*down)
   }
   pos.needsUpdate=true
   geo.computeVertexNormals()
   for(let i=0;i<points.length;i++){
     const t=points[i],p=.041+.025*max(sin(time*3.1+i),0)
     const scale=i>=12&&count<7?0:i%2===0||i/2<count?p:p*1.671
     stand.makeScale(scale,scale*1.45,scale);stand.setPosition(t.x,t.y-.046,t.z)
     bulbs.setMatrixAt(i,stand)
   }
   bulbs.instanceMatrix.needsUpdate=true
   mat.emissive.setScalar(.003+.075*(1-g.light))
 }
 return {update,cloth,strings,allocations,cloths}
}
