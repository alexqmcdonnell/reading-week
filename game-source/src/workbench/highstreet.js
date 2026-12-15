// A brake cable retired from the first loan bike. Anya runs the line
// from her second-floor window to Mel's. The odd red sock is waiting
// on a laundry game two blocks west. The street itself stays clear.
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {outfits} from '../actors/outfits.js'
import {signature,threads} from '../actors/embroidery.js'
import {clamp,mix} from '../shore.js'
import {patch} from './fabric.js'
import {handmedowns} from './handmedowns.js'
import {forest,tan,linen} from '../college/arms.js'
const {sin,cos,PI,max,min,abs,floor,exp}=Math
const brass=0xf3b033,trim=0xffefc2,wine=0xaf2827,iron=0x24343e
const code=v=>'#'+v.toString(16).padStart(6,'0')
const which=['treads','hub','spring','bell']
const iconIndex=[1,4,2,3,5,0]
const radius=7.13,base=5.94,sag=1.165
const arc=x=>base-sag*(1-(x/radius)**2)
// Two sports jerseys are always out to dry, dated 19 and 73 until
// their owner finishes a new club crest at any of the mending benches.
function laundryArt(size){
 const canvas=document.createElement('canvas')
 canvas.width=size*5;canvas.height=size*2
 const c=canvas.getContext('2d'),cream='#ffedc2',amber='#fcb538'
 const crest=document.createElement('canvas')
 crest.width=crest.height=128
 const atlas=new T.CanvasTexture(canvas)
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=3
 function tile(i){
   c.save()
   c.translate(i%5*size,floor(i/5)*size)
   c.scale(size/256,size/256)
   c.beginPath();c.rect(0,0,256,256);c.clip();c.clearRect(0,0,256,256)
 }
 function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function shape(col,...pts){
    c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.closePath();c.fillStyle=col;c.fill()
 }
 function stitch(col,size,...pts){
    c.beginPath()
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.lineWidth=size;c.strokeStyle=col;c.stroke()
 }
 for(let i=0;i<8;i++){
   tile(i)
   const shirt=outfits[i<6?i:i===6?0:2]
   const cotton=i===7?tan:code(shirt.coat),rib=i===7?forest:code(shirt.sleeve)
   const border=i===5?'#b0252c':i===6?tan:i===7?forest:cream
   shape(cotton,4,32,72,6,96,6,110,32,146,32,160,6,184,6,252,32,
    226,114,201,97,201,247,55,247,55,97,30,114)
   c.clip()
   fill(0,0,66,109,rib);fill(190,0,66,109,rib)
   for(const x of [1,190]){
     fill(x,72,65,14,border)
     fill(x,87,65,6,code(shirt.trim))
   }
   fill(0,210,256,11,border);fill(0,229,256,6,border)
   stitch(border,12,89,3,108,34,148,34,167,3)
   if(i>=6){
     c.textBaseline='middle';c.textAlign='center';c.fillStyle=border
     c.font='bold 31px Georgia,serif';c.fillText('LOONS',128,74,113)
     const number=i===6?'19':'73'
     c.lineWidth=7;c.strokeStyle=linen
     c.font='102px Graduate,serif'
     c.strokeText(number,128,142,115);c.fillText(number,128,142,115)
   }else{
     patch(crest,i)
     fill(68,61,120,120,border)
     c.drawImage(crest,72,65,112,112)
   }
   for(let i=0;i<34;i++)fill(i*8,0,2,256,'#28181f15')
   c.restore()
 }
 tile(8)
 shape('#af2827',16,6,159,6,159,155,221,155,250,183,247,223,225,249,48,249,17,223)
 c.clip()
 fill(0,23,256,31,cream);fill(0,67,256,14,amber)
 fill(194,150,62,100,cream);fill(0,181,75,87,cream)
 c.restore()
 function scarf(signature){
   tile(9)
   fill(7,4,242,228,'#b43324')
   fill(7,33,242,8,amber);fill(7,41,242,8,cream)
   for(let i=0;i<12;i++)fill(9+i*20,232,15,i%3?19:12,cream)
   for(let i=0;i<49;i++){
     const x=31+i%7*28,y=107+floor(i/7)*15
     const n=signature?.[i]||((floor(i/7)+i)%3===0?'2':'0')
     fill(x,y,27,14,code(threads[+n]))
   }
   c.restore()
   atlas.needsUpdate=true
 }
 return {scarf,atlas}
}
function harness(g){
 const props=new Sculpt()
 for(const d of [-1,1]){
   const x=d*radius
   props.block(x,base,0,.33,.621,.386,iron,.039)
   for(const sign of [-1,1])props.oval(x-.185*d,base+.215*sign,0,.053,.055,.057,brass)
   props.at(x-.213*d,base,0,[0,PI/2,0],()=>props.ring(0,0,0,.124,.023,brass,13))
 }
 const wire=x=>[x,arc(x),0]
 for(let j=0;j<26;j++)props.rod(wire(mix(-radius,radius,j/26)),wire(mix(-radius,radius,(j+1)/26)),.018,iron,5)
 const bells=new Sculpt()
 bells.rod([0,0,0],[0,-.172,0],.017,iron)
 bells.section(0,-.229,0,brass,[[-.189,.158],[-.173,.173],[-.134,.164],[-.102,.132],[.017,.109],[.073,.087],[.099,.028],[.099,0]],14)
 bells.section(0,-.229,0,wine,[[-.119,.151],[-.084,.14]],14)
 bells.oval(0,-.425,0,.052,.066,.052,trim)
 const pins=new Sculpt()
 pins.block(0,-.042,0,.056,.187,.058,brass,.006)
 pins.oval(0,0,0,.038,.029,.041,trim)
 const m=new T.MeshLambertMaterial({vertexColors:true})
 return {anchors:new T.Mesh(props.finish(),m),bells:new T.InstancedMesh(bells.finish(),m,4),pins:new T.InstancedMesh(pins.finish(),m,16)}
}
export function highStreet(g){
 if(!g.scene||!globalThis.document?.createElement)return null
 const left=g.world.buildings.find(b=>b.id==='bike'),right=g.world.buildings.find(b=>b.id==='sleeves')
 if(!left||!right)return null
 const group=new T.Group(),data=g.profile.records
 const x0=(left.x+right.x)/2,z0=(left.z+right.z)*.5-3.976,y0=max(left.y,right.y)
 group.position.set(x0,y0,z0);group.name='The High Street clothesline'
 const copies=handmedowns(g,x0,z0)
 const {anchors,bells,pins}=harness(g)
 const art=laundryArt(g.quality?160:112)
 const stuff=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.46,map:art.atlas,emissive:0x140e09})
 const points=[],plans=[],coord=[],triangles=[],matrix=new T.Object3D()
 function add(x,w,h,kind,slot,portrait=false){
   const across=kind==='shirt'?6:4,down=7
   const plan={x,w,h,kind,slot,portrait,visible:false,layer:0,seams:[],angle:0,push:0,speed:0}
   plans.push(plan)
   for(let r=0;r<=down;r++)for(let j=0;j<=across;j++){
     const i=points.length/3,u=j/across,d=r/down
     plan.seams.push({i,d,u,x:x+(u-.5)*w,y:d*h})
     coord.push(0,0);points.push(0,0,0)
     if(j>0&&r>0)triangles.push(i-1,i-across-2,i,i-across-2,i-across-1,i)
   }
 }
 for(let i=0;i<6;i++)add((i-2.5)*2.189,1.446,1.246,'shirt',iconIndex[i])
 add(-.211,.379,.587,'sock',8,true)
 add(.211,.379,.587,'sock',8)
 add(2.182,.459,1.529,'scarf',9)
 const geo=new T.BufferGeometry()
 const verts=new T.Float32BufferAttribute(points,3).setUsage(T.DynamicDrawUsage)
 const uv=new T.Float32BufferAttribute(coord,2)
 geo.setAttribute('position',verts);geo.setAttribute('uv',uv)
 geo.setIndex(triangles)
 const laundry=new T.Mesh(geo,stuff)
 for(const part of [laundry,pins,bells])part.frustumCulled=false
 group.add(anchors,pins,laundry,bells)
 group.visible=false;g.scene.add(group)
 let previous='',score=0,sewn=0,last=-100,pulse=-100,start=0,ring=0,flap=-100,age=0
 const notes=which.map((name,i)=>({x:(i<2?i-2:i-1)*2.19+(i===2?.367:0),active:false,queued:0}))
 function mount(dest,i,x,y,z,rot=0){
    matrix.position.set(x,y,z);matrix.rotation.set(rot,0,0)
    matrix.updateMatrix();dest.setMatrixAt(i,matrix.matrix)
 }
 function refresh(){
   const scarf=signature(g.profile.notes?.stitch)
   const progress=iconIndex.map(i=>data['co-op.mend.'+i]>0)
   const tone=which.map(id=>data['co-op.'+id]>0)
   const stamp=progress.join('')+tone.join('')+!!data.sockPlay+scarf
   if(previous===stamp)return
   previous=stamp;score=tone.filter(Boolean).length;sewn=progress.filter(Boolean).length
   let gaps=0
   art.scarf(scarf)
   for(const [i,plan] of plans.entries()){
     const {slot:s,kind,x}=plan
     const twin=x>0
     if(kind==='shirt'){
       plan.visible=progress[i]||s===1||s===0
       plan.layer=progress[i]?s:s===1?6:7
     }else{
       plan.visible=kind==='scarf'||!twin||!!data.sockPlay
       plan.layer=s
     }
     const tile=plan.layer
     for(const {i,u,d} of plan.seams){
       const side=plan.portrait?1-u:u
       uv.setXY(i,(tile%5+.008+.984*side)/5,1-(floor(tile/5)+.008+.984*d)/2)
     }
     if(!plan.visible)continue
     for(const d of kind==='shirt'?[-.26,.26]:[0])mount(pins,gaps++,x+d,arc(x+d),0,.211)
   }
   for(let n=0;n<4;n++)notes[n].active=tone[n]
   pins.count=gaps;pins.instanceMatrix.needsUpdate=true
   uv.needsUpdate=true
 }
 function reply(x){
   if(g.time-pulse<2.21)return
   start=x;pulse=g.time
   const reverse=x>0
   let delay=.412
   for(let j=0;j<4;j++){
     const bell=notes[reverse?3-j:j]
     if(!bell.active)continue
     bell.queued=pulse+delay;delay+=j%2?.31:.221
   }
   if(score===0)g.sound('rustle',x0,z0,.27)
 }
 function update(dt){
   const eye=g.camera.position,p=g.player,t=g.time
   const range=(eye.x-x0)**2+(eye.z-z0)**2
   copies(range<29*29)
   group.visible=range<128*128
   if(!group.visible){for(const note of notes)note.queued=0;return}
   const px=p.x-x0,pz=p.z-z0,y=p.y-y0
   if(!g.activity&&abs(px)<6.87&&abs(pz)<4.8&&p.ring>.56&&ring<p.ring)reply(px)
   ring=p.ring||0
   age+=dt
   if(range>34**2&&age<.095)return
   const step=min(.12,age);age=0
   if(t-last>.422||previous===''){refresh();last=t}
   const breeze=g.wind?.z??.28,windStrength=.54+.41*abs(g.wind?.x??.6)
   const winter=g.season?.winter||0
   const gust=windStrength*(1-.25*winter)
   let strikes=0
   for(const [j,note] of notes.entries()){
     if(!note.active)continue
     const {x,queued}=note
     if(queued&&t>=queued){
       note.queued=0;note.played=t
       if(t-queued<.24){
         g.sound('ivory'+(1+j),x+x0,z0,.54)
         g.fx?.('ring',x+x0,y0+arc(x)-.364,z0)
       }
       if(score===4&&sewn&&!notes.some(n=>n.queued)&&!g.profile.stamps['co-op.carillon']){
         g.award('music',18,0,'High Street carillon','co-op.carillon')
       }
     }
     const since=t-(note.played??-80)
     const strike=sin(since*19)*exp(-since*3)
     mount(bells,strikes++,x,arc(x),0,.09*gust*sin(t+x)+strike)
   }
   bells.count=strikes;bells.instanceMatrix.needsUpdate=true
   for(const part of plans){
     if(!part.visible){
       for(const s of part.seams)verts.setXYZ(s.i,0,base,0)
       continue
     }
     const wave=t-pulse-abs(start-part.x)*.076
     const ripple=wave>0&&wave<2.3?.559*sin(10*wave)*exp(-1.52*wave):0
     // A glider passing through folds the nearest panels aside. They
     // spring back with a little overshoot and never catch on a rider.
     const near=abs(px-part.x)<.71+.5*part.w&&abs(pz)<1.04&&y+1.95>=arc(part.x)-part.h&&y<arc(part.x)+.57
     if(near&&t-flap>.584){g.sound('rustle',p.x,p.z,.7);flap=t}
     const direction=p.vz||-cos(p.yaw||0)
     const target=near?(direction>0?1.52:-1.52):0
     part.speed=(part.speed+(target-part.push)*step*77)*exp(-step*9.4)
     part.push=clamp(part.push+part.speed*step,-1.64,1.64)
     const drift=(.26*breeze+.138*sin(t*2.14+part.x*.97))*gust
     for(const s of part.seams){
       const {d,u,x,i}=s
       const a=drift+ripple+part.push+.12*d*sin(7*u+2*t)
       const curl=d*d*gust*.089*sin(t*2+7.85*u-d*4.113)
       verts.setXYZ(i,x+.071*d*sin(t+part.x),arc(x)-s.y*cos(a),s.y*sin(a)+curl)
     }
   }
   verts.needsUpdate=true
   geo.computeVertexNormals()
 }
 return {update,group}
}
