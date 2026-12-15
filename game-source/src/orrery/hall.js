import * as T from '../vendor/three.module.js'
import {mounting} from './brass.js'
import {cabinet,spread,trials} from './figures.js'
import {layer,receiver,exposure} from './engrave.js'
import {lensRadius,trace} from './trace.js'
import {guest} from './visitor.js'
import {nocturne} from './sky.js'
const {min,cos,sin,floor,hypot,abs}=Math
// The two observatories are much further apart than either demonstration
// radius. Carry one pair of drawing surfaces from one to the other.
// Keep each room's engraved background and signed plates independent.
function imprint(g,album){
 const root=new T.Group()
 let active,big,ground
 const grounds=[]
 g.scene.add(root)
 function print(width,height,w,h,round=false){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    const ctx=canvas.getContext('2d')
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const geo=round?new T.CircleGeometry(lensRadius,96):new T.PlaneGeometry(w,h)
    const mat=new T.MeshBasicMaterial({map,toneMapped:false})
    const mesh=new T.Mesh(geo,mat)
    root.add(mesh)
    return {mesh,map,ctx}
 }
 const {mesh,map,ctx}=print(768,768,null,null,true)
 ctx.translate(384,384);ctx.scale(.384,.384)
 // Four sheets share a press run. One draw call and one texture, even
 // with a different observation or the player's own art on every sheet.
 const sheet=print(1024,1280,1,1)
 sheet.mesh.geometry.dispose()
 const positions=new T.BufferAttribute(new Float32Array(4*4*3),3).setUsage(T.DynamicDrawUsage),tex=[],ix=[]
 for(let i=0;i<4;i++){
    for(const [j,k] of [[0,0],[1,0],[1,1],[0,1]]){
      tex.push(((i%2)+j)*.5,(1-floor(i*.5)+k)*.5)
    }
    const a=i*4
    ix.push(a,a+1,a+2,a,a+2,a+3)
 }
 const geo=sheet.mesh.geometry=new T.BufferGeometry()
 geo.setAttribute('position',positions)
 geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 geo.setIndex(ix)
 function show(b,site){
   root.visible=true
   if(active===b)return false
   active=b;big=b.id==='stars'
   root.name=big?'MacLeod • the night watch':'Star Club • proof room'
   ground=grounds[+big]??=layer(big)
   const {target}=site
   mesh.position.set(target.x,target.y,target.z);mesh.rotation.y=-target.yaw
   for(let i=0,n=0;i<4;i++){
     const {x,y,z,r,width:w,height:h}=mounting(big,i)
     const s=sin(r),c=cos(r)
     for(const [j,k] of [[0,0],[1,0],[1,1],[0,1]]){
       positions.setXYZ(n++,b.x+x+(j-.5)*w*c+.039*s,b.y+y+(k-.5)*h,b.z+z-(j-.5)*w*s+.039*c)
     }
   }
   positions.needsUpdate=true
   geo.computeBoundingSphere()
   ctx.clearRect(-1000,-1000,2000,2000)
   return true
 }
 function hide(b){if(active===b)root.visible=false}
 function plates(){
   const c=sheet.ctx
   for(let j=0;j<4;j++){
     c.save();c.translate(j%2*512,floor(j*.5)*640)
     exposure(c,album.plates[j],j,big)
     c.restore()
   }
   sheet.map.needsUpdate=true
 }
 function draw(q,t,visitor){
   ctx.save();receiver(ctx,ground,q,t,visitor);ctx.restore()
   map.needsUpdate=true
 }
 return {plates,draw,show,hide}
}
function club(g,album,b,site,pool){
 const big=b.id==='stars'
 let q=null,dirty=true,previous=null,frame=-1,redraw=-1,hello=-1e3,reply=-1
 let invited=false,hold=-1
 const members=[]
 function started(a){q=a;reply=-1}
 function changed(){dirty=true;hold=g.time+25}
 function finished(kept){q=null;redraw=frame=-1;dirty=true;if(kept)reply=g.time+.48}
 // Their cardboard plates make a short stop-motion demonstration while
 // nobody has the pencil. The club sometimes demonstrates yours.
 function update(){
   const p=g.player,eye=g.camera.position
   const d=hypot(eye.x-b.x,eye.z-b.z,eye.y-b.y-1.9)
   if(d>67&&!q){pool.face?.hide(b);return}
   if(typeof document!=='undefined'){
     const face=pool.face??=imprint(g,album)
     if(face.show(b,site)){dirty=true;previous=null;if(q)q.dirty=true}
     if(dirty){face.plates();dirty=false;frame=-1}
     if(q&&(q.mode!=='watch'||q.opening<1)){
       if(q.dirty||q.mode==='draw'&&!q.erase&&g.time>redraw){
         face.draw(q,g.time,null)
         redraw=g.time+.074;q.dirty=false
       }
     }else{
       const t=g.time+(big?6:0)
       const k=floor(t/9.7),j=g.time<hold?album.latest:k%4
       const plate=album.plates[j]||trials[j]
       const loc=g.time<hold?Infinity:t-k*9.7
       const flying=g.north?.ink?.flight?.b===b
       const n=flying?-2:d<19?min(plate.ink.length,floor(loc/.172)):Infinity
       if(frame!==n||plate!==previous){
         face.draw(null,t,[plate,j,n])
         previous=plate;frame=n
       }
     }
   }
   if(q||d>33||!g.life)return
   if(!members.length)for(const n of g.life.locals||[])if(n.slot?.home===b.id&&n.slot.proof)members.push(n)
   if(!members.length)return
   const [lead]=members
   const r=hypot(lead.x-p.x,lead.z-p.z)
   if(g.activity||p.mode!=='foot'||!p.grounded||abs(p.y-b.y)>1||g.world.indoor(p.x,p.z)!==b)return
   if(reply>0&&reply<g.time){
     reply=-1
     const latest=album.plates[album.latest]
     if(latest&&r<8){
       g.life.say(lead,'“'+latest.title+quips[(latest.ink.length+album.latest)%quips.length],2.73)
       lead.response='point';lead.gestureUntil=g.time+2.35
       hello=g.time
     }
   }
   if(!invited&&r<7.21&&r>2.459&&p.speed<6&&g.time-hello>120&&!album.plates.some(Boolean)){
     if(g.life.say(lead,big?'Want to invent a star?':'Room for another constellation.',2.812)){
       invited=true;hello=g.time
     }
   }
 }
 return {b,site,started,finished,changed,update}
}
const quips=['” goes up front.','”. Mum’ll love it.','”. In ink, then.','” gets the window.']
export function orrery(g,sky){
 const album=cabinet(g.profile),{print,sample}=spread(album),projector=nocturne(g,sky,album)
 const venues=[],pool={}
 for(const id of ['astro','stars']){
   const b=g.world.byId.get(id)
   const site=b?.stations.find(s=>s.kind==='starPlate')
   if(site)venues.push(club(g,album,b,site,pool))
 }
 const visitor=guest(g,album,venues,mounting)
 function start(g,b,activity){
   const room=venues.find(s=>s.b===b)
   if(!room)return
   const proxy={...room,changed(){for(const s of venues)s.changed()}}
   return trace(g,sky,album,projector,proxy,activity)
 }
 function update(){
    for(const v of venues)v.update()
    projector.update();visitor.update()
 }
 return {start,update,print,sample,projector,ring:()=>visitor.ring()||projector.ring(),get flight(){return visitor.flight},get latest(){return album.plates[album.latest]||null}}
}
