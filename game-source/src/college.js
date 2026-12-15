import {fixedChannels} from './residency.js'
import {livery} from './college/livery.js'
import {boxoffice} from './college/boxoffice.js'
import {sweets} from './college/sweets.js'
import {arbours} from './college/arbours.js'
import {headland} from './college/headland.js'
import {signal} from './college/quarter.js'
import {lunch} from './college/lunch.js'
import {majors} from './college/majors.js'
import {astronomy} from './college/nightschool.js'
import {scholars} from './college/surveyors.js'
import {music} from './college/score.js'
import {listen} from './college/peal.js'
import {titleFlight} from './tour.js'
import {skyline} from './college/skyline.js'
import {sections} from './college/sections.js'
import {muted} from './college/sink.js'
import {roofline} from './college/roofline.js'
import {welcome} from './college/open.js'
import {frontage,swing} from './college/porch.js'
import {faculty} from './college/faculty.js'
import {seasons} from './college/autumn.js'
import {cutTower,gallery} from './college/clockspace.js'
import {history} from './college/past.js'
import {beacon,slip} from './college/harbour.js'
import * as T from './vendor/three.module.js'
import {offset,rng} from './shore.js'
import {atelier} from './college/atelier.js'
import {Sheet,drawTo,releaseBench,STONE,BRICK,SLATE,SEAM,WOOD,BOARD,ASHLAR,FLAT} from './college/fabric.js'
import {survey} from './college/survey.js'
import {walls,reserve} from './college/walls.js'
import {roof} from './college/roof.js'
import {lineage} from './college/years.js'
export {constructionYear} from './college/years.js'
import {draught} from './college/draught.js'
import {quad} from './college/quad.js'
import {street,cornerShops} from './college/street.js'
import {jubilee} from './college/jubilee.js'

const {min,max,abs,hypot,sin,cos,PI,floor}=Math
const trades=['shop','pub','bike','cafe','bakery']
const schools=['hall','library','arts','dorm','science','sports']
const pick=(R,a)=>a[floor(R()*a.length)]
// 0 complete, 1 shell and glazing, 2 trim and joinery, 3 survey only.
function drawing(b,mode=0,reloadOnRestore=false){
 const L=lineage(b)
 const R=rng('mason'+b.id),big=schools.includes(b.kind),trade=trades.includes(b.kind)
 const hall=b.kind==='hall',dorm=b.kind==='dorm',science=b.kind==='science'
 const style=floor(R()*4),sign=R()>.5?1:-1
 b.ceiling=big?4.7:3.4
 const storey=hall?3.99:big?3.47:3.065
 const upper=L.form==='light'||L.form==='glass'?0:max(0,b.levels-1)
 const cap=b.ceiling+upper*storey+.044
 const timber=!big&&!trade||trade&&R()>.69
 const mat=L.ribbon?ASHLAR:L.harbour?BOARD:L.form==='factory'?BRICK:hall?STONE:big?(dorm||b.id==='works'||b.id==='stage'?BRICK:science?ASHLAR:STONE):timber?BOARD:BRICK
 const trim=L.stark?0xe2d9c4:L.harbour?0xffe2bd:big?0xffedcf:trade?0xffe6b1:0xffefd1
 const wall=L.ribbon?L.era===4?0xa2b7af:0xd5cabb:L.harbour?b.id==='lighthouse'?0xffedd1:b.id==='tuck'?0xe1cb98:b.colour:L.form==='factory'?0xa1523b:hall?0xe4ddd0:mat===STONE?0xe9d7ba:mat===ASHLAR?0xdbd5c7:mat===BOARD?b.colour:pick(R,[0xb35943,0xb5704e,0x995a40,0x964e38])
 const frame=big?0x243740:pick(R,[0x442d26,0x25414b,0x29393e,0xffebc1])
 const edge=hall?0x525151:big?0x444647:0x46352c
 const mansard=(trade&&style!==3)||science||b.kind==='sports'
 const roofTile=mat===BOARD||science?SEAM:SLATE
 const cover=L.harbour?0x737b76:b.id==='archives'?0x509283:L.form==='factory'?0x394349:hall?0x43515e:science?0x619586:pick(R,[0x40515e,0x514c4b,0x42485b,0x486057,0x7e4841,0x375156])
 const rise=hall?5.16:mansard?2.15+R():big?3.69+R()*1.46:min(b.d*.45,2.6+R()*.97)
 const root=new T.Group()
 root.name=b.name;root.position.set(b.x,b.y,b.z);root.rotation.y=b.rot
 return {...L,b,R,root,reloadOnRestore,big,trade,upper,storey,cap,mat,trim,wall,frame,edge,style,sign,rise,mansard,roofTile,roof:cover,
   inside:pick(R,[0xe9d5b6,0xdcb891,0xc8d5c5,0xe6dac4]),core:mode>=2?muted:new Sheet(),
   fine:(mode&1)?muted:new Sheet(),glass:mode>=2?muted:new Sheet(),
   lining:mode===1?muted:null,hands:[],vents:[]}
}
function part(s,sheet,ink,shadow,label){
 const geo=sheet.geometry(!shadow,s)
 if(!geo)return null
 if(s.reloadOnRestore)fixedChannels(geo,'normal','color','uv')
 const mesh=new T.Mesh(geo,ink)
 if(!shadow)mesh.scale.setScalar(1/512)
 mesh.name=s.b.id+' '+label;mesh.castShadow=shadow;mesh.receiveShadow=shadow
 if(!ink.transparent)sections(mesh,shadow)
 s.root.add(mesh)
 return mesh
}
function detail(s,row,art){
 row.trim=part(s,s.fine,art.mat,false,'trim')
 row.trim.receiveShadow=true
 row.lining=part(s,s.lining,art.mat,false,'joinery')
 row.lining.receiveShadow=true
}
function assemble(s,art){
 const {b,root,hands,vents}=s
 const main=part(s,s.core,art.mat,true,'shell')
 const row={b,root,hands,main,trim:null,pane:null,lining:null,vents,spin:null,last:0,pending:null}
 detail(s,row,art)
 row.pane=part(s,s.glass,art.glass,false,'glass')
 row.spin=s.lightY?beacon(s,art):null
 return row
}
const poses={mugs:'sip',union:'talk',prints:'read',bell:'think',archives:'read',eden:'phone',gannet:'carry',tuck:'fish',aquatic:'think',ferry:'photo',covert:'sip',summit:'photo',dive:'talk',gallery:'think',bush:'carry',cottage1:'garden',cottage3:'wave',cottage10:'garden',apples:'sip',spoon:'sip',market:'carry',astro:'think',stage:'cheer'}
function onStep(g,s){
 const {b}=s,pose=poses[b.id]
 if(!pose||!g.world.lifeSlots)return
 const [x,z]=offset(b,b.w*.335*(b.id==='mugs'?1:s.sign),b.d*.5+1.858)
 if(g.world.clear(x,z,.39)){
  const yaw=PI-b.rot+s.sign*.59
  g.world.lifeSlots.push({x,z,y:g.world.height(x,z),yaw,home:b.id,pose})
 }
}
// Survey walls, glazing, door clearances and skylines island-wide before
// starting. Joinery and small reliefs can be rebuilt from the same seeded
// drawing when a district comes near. The second pass is purely visual.
const visual={world:{box(){},disc(){}}}
function* carve(g,s,art){
 const b=s.b
 s.core.institutional=s.ribbon&&!s.lumber&&b.kind!=='dorm'
 if(b.id==='bell')cutTower(s)
 yield* walls(g,s)
 roof(s)
 quad(g,s)
 yield
 if(s.harbour)slip(s)
 if(s.trade&&!s.ribbon){street(s);cornerShops(s)}
 if(b.id==='bell')jubilee(s,art)
 history(s)
 yield
 seasons(s)
 yield
 faculty(s)
 welcome(s)
 frontage(s)
 skyline(s)
 music(s);scholars(s);astronomy(s,art.trail)
 majors(s);lunch(s);headland(s);arbours(s);sweets(s);boxoffice(s)
 if(b.id==='bell')gallery(s)
 livery(s)
}
function range(b,eye){
 const x=eye.x-b.x,z=eye.z-b.z,y=max(0,eye.y-b.y-b.ceiling-b.levels*3.5)
 return max(0,Math.sqrt(x*x+z*z+y*y)-max(b.w,b.d)*.5)
}
function threshold(q){return q===2?135:q===1?108:85}
function anchor(b){return b.id==='bell'||b.kind==='lighthouse'}
export function college(g){
 const art=atelier(g),all=[]
 let missing=0
 // Survey, shell and trim share one seeded drawing. Rooms, bridges and
 // resident routes are physical from the first tick. Only GPU work can wait.
 function* detailPlan(row,complete){
   const s=drawing({...row.b},row.main?2:complete?0:1,g.reloadOnRestore)
   yield* carve(visual,s,art)
   yield
   let main,pane,trim,lining
   if(!row.main){
     main=part(s,s.core,art.mat,true,'shell')
     pane=part(s,s.glass,art.glass,false,'glass')
     if(complete)yield
   }
   if(complete){
     trim=part(s,s.fine,art.mat,false,'trim')
     yield
     lining=part(s,s.lining,art.mat,false,'joinery')
     trim.receiveShadow=lining.receiveShadow=true
     trim.visible=lining.visible=false
   }
   // Commit in one piece. A partially assembled building never reaches
   // a shadow pass, reflection, or the glider's contact survey.
   if(main){
     row.main=main;row.root.add(main);missing--
     if(pane){row.pane=pane;row.root.add(pane)}
   }
   if(trim){
     row.trim=trim;row.lining=lining;row.root.add(trim,lining)
   }
 }
 function finish(row,until=Infinity,complete=true){
   while(complete?!row.trim:!row.main){
     const plan=row.pending??=detailPlan(row,complete)
     while(!plan.next().done){
       if(until!==Infinity&&performance.now()>=until)return
     }
     row.pending=null
     if(until!==Infinity&&performance.now()>=until)return
   }
 }
 const mapRoof=roofline(g.world,finish),stream=!!g.player&&g.camera?.isPerspectiveCamera
 for(const b of g.world.buildings){
   const measured=stream&&all.length>0&&!anchor(b)&&b.id!=='archives'&&survey[b.id]
   const s=drawing(b,measured?3:0,g.reloadOnRestore)
   let record
   if(measured){
     missing++;reserve(g,s)
     record={b,root:s.root,hands:[],main:null,trim:null,pane:null,lining:null,vents:measured.slice(1),spin:null,last:0,pending:null}
     mapRoof(s,record)
     b.apexY=b.y+measured[0]
   }else{
     const plan=carve(g,s,art)
     while(!plan.next().done){}
     record=assemble(s,art)
     mapRoof(s,record)
   }
  record.extent=new T.Sphere(new T.Vector3(b.x,(b.y+b.apexY)*.5,b.z),
   .5*hypot(b.w,b.d,b.apexY-b.y)+5.5)
  g.scene.add(s.root);all.push(record)
  onStep(g,s)
 }
 const woodSmoke=draught(g,all),bell=swing(g,art),ring=listen(g,art),strike=signal(g,art)
 const zoom=new T.Frustum(),projection=new T.Matrix4()
 const returnTo=g.profile?.position,lastEye=new T.Vector3(),heading=new T.Quaternion()
 let frame=0,warming=null,full=false,remote=false,arrival=null
 // The cyanotype hung outside Star Club belongs to the current
 // notebook. Recapture just that elevation on a new drawing.
 const printShop=all.find(row=>row.b.id==='astro')
 let exhibit=null
 function forget(obj){
   mapRoof.evict(obj.b)
   for(const k of ['trim','lining']){
     const old=obj[k]
     obj.root.remove(old);old.geometry.dispose()
     obj[k]=null
   }
 }
 function changePrint(){
   const ink=g.north?.ink
   if(!printShop||exhibit===(ink?.latest??null))return
   exhibit=ink?.latest??null
   art.trail=exhibit?ink.sample?.():null
   if(warming===printShop)warming=null
   printShop.pending=null
   if(printShop.trim)forget(printShop)
 }
 function update(dt=0,camera=g.camera){
  frame++
  changePrint()
  const eye=camera?.position||g.player
  const dark=1-(g.light??1),hour=g.hour||0
  art.darkSky.value=dark
  art.windTime.value=g.time||0
  woodSmoke?.()
  bell();ring();strike(camera)
  const quality=g.quality??1,scale=1/max(1,min(g.magnification||1,3.34))
  const limit=threshold(quality),keep=limit+87
  const inspect=stream&&camera?.isPerspectiveCamera,optical=scale<.99&&inspect
  const opening=frame===1&&!!(g.fly&&g.menu&&inspect)
  if(inspect)zoom.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  // Give the camera room to drift before its first change of heading.
  if(opening)for(const plane of zoom.planes)plane.constant+=1.5
  let sun=null
  if(missing&&inspect&&g.sun?.castShadow&&g.sun.shadow?.getFrustum){
    g.sun.target.updateMatrixWorld()
    g.sun.updateMatrixWorld()
    g.sun.shadow.updateMatrices(g.sun)
    sun=g.sun.shadow.getFrustum()
  }
  // A saved room or a distant jetty can be half an island from the title.
  // Share the existing work budget only while the camera drifts gently.
  const settled=returnTo&&inspect&&g.menu&&g.fly&&!g.transition&&frame>3&&
   lastEye.distanceToSquared(eye)<.0484&&abs(heading.dot(camera.quaternion))>.99996
  if(returnTo&&inspect){lastEye.copy(eye);heading.copy(camera.quaternion)}
  if(warming&&remote&&!settled){warming.pending=null;warming=null}
  if(warming){
    const budget=g.menu?1.7:quality===0?.83:1.06
    finish(warming,performance.now()+budget,full)
    warming.last=frame
    if(!warming.pending)warming=null
  }
  let next=null,nearest=Infinity,complete=false,home=false
  if(settled){
    const {x,z}=returnTo
    if(!arrival||arrival.x!==x||arrival.z!==z){
     const close=all.map(obj=>{
       const b=obj.b,d=hypot(x-b.x,z-b.z)-max(b.w,b.d)*.5
       return {obj,d}
     }).filter(p=>p.d<44).sort((a,b)=>a.d-b.d)
     arrival={x,z,rooms:close.slice(0,4)}
    }
    for(const {obj,d} of arrival.rooms){
      obj.last=frame
      if(!next&&!obj.trim){next=obj;nearest=9+max(0,d)*1.75;complete=true;home=true}
    }
  }
  const near=limit+(g.fly||optical?33:min(44,max(19,2.61*(g.player?.speed||0))))
  for(const obj of all){
   const {b,root,hands}=obj
   const x=eye.x-b.x,z=eye.z-b.z
   const r=range(b,eye),d=r*scale
   const hero=anchor(b)
   if(obj.trim){
    if(r<keep||d<keep&&(!optical||zoom.intersectsSphere(obj.extent)))obj.last=frame
    else if(stream&&!hero&&frame-obj.last>164){
     forget(obj)
    }
   }
   root.visible=r<(hero?810:quality===2?710:quality===1?560:370)
   if(!root.visible)continue
   if(!obj.trim){
     const seen=!inspect||zoom.intersectsSphere(obj.extent)
     const required=(d<limit||opening&&d<limit+2)&&(seen||r<23)
     if(required||!obj.main&&(seen||r<43||r<117&&sun?.intersectsSphere(obj.extent)))finish(obj,Infinity,required)
     // In the player's neighbourhood, finish the ring behind the camera
     // before a turn. Then prepare the next blocks and the distant skyline.
     const need=d<near&&(!optical||seen||r<limit+4)
     if(!obj.trim&&(!obj.main||need)&&d<nearest){
       next=obj;nearest=d;complete=need;home=false
     }
   }
   if(!obj.main)continue
   const {main,pane}=obj
   const tolerance=quality===2?.000573:quality===1?.000894:.001305
   drawTo(main,min(.34,d*tolerance))
   if(obj.trim){
    obj.trim.visible=d<limit
    if(obj.trim.visible)drawTo(obj.trim,d*tolerance*1.32)
    obj.lining.visible=r<(quality===2?44:quality===1?31:18)
   }
   if(pane)pane.visible=r*scale<(quality===2?177:112)
   main.castShadow=r<117
   if(obj.spin)obj.spin(g,x,z,dark)
   for(const [h,m] of hands){
    h.rotation.z=-hour*PI/6
    m.rotation.z=-hour*PI*2
   }
  }
  if(!warming){warming=next;full=complete;remote=home}
 }
 // At launch, furnish the first shot directly. Sky and UI may already use
 // the live camera, so the surveyor works from an independent copy.
 if(g.fly&&g.menu&&stream){
   const camera=g.camera.clone()
   titleFlight({camera,time:g.time||0})
   update(0,camera)
 }else update(0)
 releaseBench()
 return {update,all,art}
}
