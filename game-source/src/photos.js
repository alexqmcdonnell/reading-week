import {mailer,flightPrint} from './press/airpost.js'
import {portraits} from './life/viewfinder.js'
import {takehome} from './press/takehome.js'
import {proof,develop,enlarge} from './darkroom.js'
import {trained} from './honours.js'
import {animalNames,animalStories} from './fauna/field.js'
import * as T from './vendor/three.module.js'
import {clamp,mix,smooth} from './shore.js'
import {resetMotion} from './motion.js'
import {follow} from './pursuit.js'
import {loon} from './insignia.js'
import {icon} from './glyph.js'
import {distance,clocks,escape} from './guide.js'
const {min,max,cos,sin,abs,hypot,atan2,round,PI}=Math
const printColour='#fff3d7',spruce='#103b39',red='#9b3230'
const views=['','peace','wave','cheer','think','read']
const stories={
 sunset:['The Long Goodbye','Nobody goes home on the first goodbye.'],
 keeper:['Fog Signal','They lit this point with a kerosene lamp in 1878.'],
 islet:['Halfway Home','The ferry seems slower when you miss somebody.'],
 high:['Dean’s List','They’ve put a couple of chairs on top of the world.'],
 appleSeat:['Under the Apples','A pie cooled on that sill for almost a minute.'],
 eastSeat:['First Light','The morning gets here first.'],
 breakwater:['Small Hours','A ferry horn makes a fine alarm clock. Once.'],
 quadSeat:['Class Dismissed','The clocks were paid for one minute at a time.']
}
const wildlife={...animalNames,beaver:'North American beaver',jay:'Blue jay',chickadee:'Black-capped chickadee',mourning:'Mourning cloak',chipmunk:'Eastern chipmunk',blackbird:'Red-winged blackbird'}
const pressLines={...animalStories,
 castVote:'MOTION CARRIED. BY GOOSE.',castEncore:'SEVEN ENCORES. ONE CHIP.',
 castClass:'NIGHT SCHOOL TAKES A FIELD TRIP',
 sosFlight:'LUNCH IS UP IN THE AIR',sosClub:'A VERY LONG LUNCH',
 flight:'LOCAL BIRD OVER THE MOON',lantern:'LANTERN SOCIETY READY FOR TAKEOFF',
 rainbow:'PHYSICS DEPT. RECOMMENDS LOOKING UP',
 lights:'NORTHERN LIGHTS VISIT NIGHT CLASS',
 beaver:'ENGINEERING DEPT. HEADS TO THE LAKE',jay:'LOCAL JAY DECLARES MAJOR',chickadee:'SMALL BIRD. BIG NEWS.',
 blackbird:'FREE CONCERT IN THE FENS',mourning:'LAST FLIGHT OF THE TERM',
 chipmunk:'STUDENT PLANS AHEAD FOR WINTER',
 dog:'LOST MITTEN FOUND. AGAIN.',goose:'DEAN REFUSES TO RESIGN',bike:'LIBRARY LOOSE ON THE HILL',
 bell:'STILL ON CAMPUS TIME',union:'NEW FACES AT THE UNION',stars:'LOCAL SKY GETS BIGGER',
 boat:'PADDLES BACK IN STOCK',sunset:'ISLAND PERFECTS THE LONG GOODBYE'
}
const tidbits=[
 ['Minutes for sale','That clock cost a minute each. We’re still paying it off.'],
 ['Letters to the editor','Please turn the lake down a touch. I have an exam.'],
 ['A brief experiment','This campus went car free in 1996. Results pending.'],
 ['Notice to students','Reading week extended by popular imagination.'],
 ['Found in the stacks','One mitten. Still attached to a large friendly dog.']
]
function newCanvas(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
function cover(c,img,x,y,w,h){
 const scale=max(w/img.width,h/img.height)
 const a=w/scale,b=h/scale
 c.drawImage(img,(img.width-a)/2,(img.height-b)/2,a,b,x,y,w,h)
}
// Trace actual light directions. A student has to frame clear sky to
// photograph the arc. Facing east from inside Wren doesn't count.
function skySubject(g,c,q){
 const bow=g.sky?.U?.rwBow?.value>.27
 const lights=g.north?.sky?.aurora&&g.player.z<-115
 if(!bow&&!lights)return
 const look=c.getWorldDirection(q),eye=c.position
 if(bow){
   const sun=g.sunDir
   const t=look.dot(sun)
   if(t>-.31||t<-.989)return
   // Closest angle on a circle of 42 degrees opposite the sun.
   look.addScaledVector(sun,-t).normalize().multiplyScalar(.669131).addScaledVector(sun,-.743145)
   if(look.y<.096)return
 }else if(look.y<.09||look.z>-.68)return
 const {world:w}=g
 for(let d=2;d<145;d+=d<22?2:3.4){
   const x=eye.x+d*look.x,y=eye.y+d*look.y,z=eye.z+d*look.z
   if(w.height(x,z)>y||g.glider?.roofAt(x,z)>y)return
 }
 look.multiplyScalar(172).add(eye).project(c)
 if(look.z>1||look.z<0||Math.max(Math.abs(look.x),Math.abs(look.y))>.764)return
 return bow?{id:'rainbow',name:'Liquid Sunshine',pts:57}:{id:'lights',name:'Night Class',pts:57}
}
function exposure(g,pose,station){
 const blank={id:'',name:g.world.district(g.player.x,g.player.z),pts:0}
 const q=new T.Vector3(),c=g.camera,p=g.player,eye=c.position
 const w=g.world,b=p.airborneRoof?null:w.indoor(p.x,p.z)
 if(pose==='booth')return {id:'union',name:'Union Photo Booth',pts:50}
 if(station?.red)return {id:station.id,name:station.name,pts:27}
 let result=blank,score=0
 function consider(x,y,z,id,name,maxRange,pts,weight=1,special=false){
   if(abs(eye.x-x)>maxRange||abs(eye.z-z)>maxRange)return
   q.set(x,y,z)
   const d=eye.distanceTo(q)
   if(d<(special&&maxRange===7.5?.56:1)||d>maxRange)return
   q.project(c)
   const r=hypot(q.x,q.y)
   if(q.z>1||q.z<0||r>.58)return
   const merit=(1-(d/maxRange)*.63)*(1-r*1.28)*weight
   if(merit>score){
     if(!special&&w.boom(eye.x,eye.y,eye.z,x,y,z,.025)<d-(maxRange>30?1.26:.49))return
     score=merit;result={id,name,pts,x,y,z}
   }
 }
 if(!b){
  const sky=g.loonlight?.photo?.(q,eye)||g.orbit?.photo?.(q,eye)||skySubject(g,c,q)
  if(sky)return sky
  g.casting?.photo(consider)
  g.jubilee?.parade?.photo(consider)
  for(const a of g.grove?.wildlife?.visible||[]){
    const name=wildlife[a.kind]
    if(name)consider(a.x,a.y,a.z,a.kind,a.photoName||name,(g.profile.gear.lens?(trained(g,'photo')?26:17):8.5)*(a.reach||1),41,3.44)
  }
  const dean=g.clubs?.art?.dean?.s
  if(dean&&g.profile.notes.dean!=null)consider(dean.x,dean.y+2.65,dean.z,'warm','A Well-Dressed Dean',14,44,2.17,true)
  for(const v of w.buildings){
    const d=v.portals?.[0]||v
    const y=v.y+(v.id==='bell'?22.64:v.id==='lighthouse'?13.2:v.id==='stars'?9:2.7)
    consider(d.x,y,d.z,v.id,v.name,v.id==='bell'?154:68,22)
  }
  for(const s of w.seats||[])if(s.red)consider(s.x,s.y+.65,s.z,s.id,s.name,18,27,2)
 }
 for(const group of [g.life.geese,g.life.dogs,g.life.ride.riders])for(const n of group){
   if(!n.visible||n.y==null)continue
   if(n.nest){
     const f=n.flock
     const caption=f.angry?'The Honour Guard':f.salute>0?'A formal apology':'The Nest Committee'
     consider(n.x,n.y+.52+n.lift,n.z,'sentry',caption,16,43,2.71)
     if(!n.index&&f.followers)for(const chick of f.followers){
       if(chick.away)consider(chick.x,chick.y+.22,chick.z,'gosling','The Junior Senate',9,49,3.61)
     }
     continue
   }
   const k=n.mode==='goose'?'goose':n.mode==='dog'?'dog':n.club?'bike':''
   if(!k)continue
   consider(n.x,n.y+(k==='bike'?1.42:.52),n.z,k,k==='bike'?'The Quiet Ride':k==='goose'?'The Dean’s Office':'Tuesday',k==='bike'?21:14,32,2)
 }
 if(b)for(const s of b.stations||[]){
  const a=s.target
  if(!a||s.kind==='seat')continue
  if(s.kind==='cat'){if(s.visible)consider(a.x,a.y,a.z,s.id,s.name,7.5,48,2.4,true);continue}
  consider(a.x,a.y,a.z,b.id,b.name,11,15,1.03,true)
 }
 if(!result.id&&pose==='self')return {id:'self',name:'Hello from '+blank.name,pts:15}
 return result
}
// A page on the physical quad kiosk. A winning exposure is visible
// to somebody walking past even before they know about the paper.
function frontPage(g){
 const s=g.world.stations?.find(x=>x.kind==='notice')
 if(!s)return null
 const sheet=newCanvas(512,640),c=sheet.getContext('2d')
 const tex=new T.CanvasTexture(sheet)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mat=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.89})
 const m=new T.Mesh(new T.PlaneGeometry(.824,1.025),mat)
 m.rotation.y=PI-s.yaw
 m.position.set(s.x+.147*sin(s.yaw),s.y+1.165,s.z-.147*cos(s.yaw))
 g.scene.add(m)
 function refresh(img){
  const story=g.profile.photos.front
  const title=pressLines[story?.id]||story?.title?.toUpperCase()||'YOUR PHOTO HERE'
  c.fillStyle=printColour;c.fillRect(0,0,512,640)
  c.textBaseline='alphabetic';c.textAlign='center'
  c.fillStyle=spruce;c.font='62px Yellowtail';c.fillText('The Daily Loon',256,65)
  c.fillRect(22,78,468,5);c.fillRect(22,88,468,2)
  c.fillStyle=red;c.font='31px Alfa';c.fillText(title,256,137,467)
  if(img)cover(c,img,27,157,458,307)
  else {
    c.fillStyle='#dbbd87';c.fillRect(27,157,458,307)
    loon(c,259,315,4.23)
  }
  c.fillStyle=spruce;c.font='24px Graduate';c.fillText(story?.title||'SEND US A POSTCARD',256,496,455)
  c.fillRect(26,514,457,1)
  for(let i=0;i<10;i++)for(let j=0;j<3;j++)c.fillRect(27+j*156,528+i*9,143-(i*13+j*11)%23,3)
  tex.needsUpdate=true
 }
 refresh(null)
 return {mesh:m,refresh}
}
function postcard(frame,item){
 const rim=32,w=frame.width+rim*2,h=frame.height+rim*4
 const out=newCanvas(w,h),c=out.getContext('2d')
 c.fillStyle=printColour;c.fillRect(0,0,w,h)
 c.drawImage(frame,32,32)
 c.fillStyle=spruce
 c.font='47px Yellowtail';c.fillText(item.title,33,h-39,w-178)
 c.font='15px Graduate';c.fillStyle=red;c.fillText('BELLWETHER U.    •    '+item.when,34,h-15,w-178)
 loon(c,w-85,h-44,1.29)
 return out
}
export function photos(g,book){
 const {player:p,camera:c,world:w,profile:pr,view:v}=g
 const lens=portraits(g)
 const memory=pr.photos
 const frames=memory.roll??=[]
 const subjects=memory.byline??={}
 const sent=memory.post??={}
 const board=frontPage(g)
 const box=w.stations?.find(x=>x.kind==='post')
 let moving=null,seat=null,photo=null,shot=null,need=false,still=null,fade=null,nearby=0,holdoff=0
 const store=key=>book.option('film'+key)
 function unpack(s,done){
  if(!s?.startsWith('data:image/jpeg'))return
  const i=new Image()
  i.onload=()=>done(i);i.src=s
 }
 if(memory.front)unpack(store('Front'),i=>board?.refresh(i))
 const panels=typeof document!=='undefined'&&document.getElementById?.('hud')
 if(panels){
   fade=document.createElement('div')
   fade.id='negative';fade.hidden=true
   panels.insertBefore(fade,panels.firstChild)
   still=document.createElement('div');still.id='print';still.hidden=true;panels.appendChild(still)
 }
 function look(h){
  c.fov=h;c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 function restore(state){
  g.lockCamera=false
  v.yaw=state.yaw;v.pitch=state.pitch;v.close=false
  p.gesture='';p.gestureEnd=0
  follow(g,0,true)
  if(fade)fade.hidden=true
 }
 function sit(s,booth=false){
   if(g.activity||p.mode!=='foot'||!p.grounded||g.noPosition)return
   const q=s.seat||s,serial=q.id?.replace('-partner','')
   const red=!!stories[serial]
   const old={x:p.x,y:p.y,z:p.z,yaw:p.yaw,cam:v.yaw,pitch:v.pitch}
   const act={id:booth?'booth':'bench',exclusive:true,noJump:true,freeze:true,stop(){
     if(photo)off()
     g.noPosition=false
     Object.assign(p,{mode:'foot',x:old.x,y:old.y,z:old.z,yaw:old.yaw,goalYaw:old.yaw,gesture:'',gestureEnd:0,seatHeight:undefined})
     resetMotion(g)
     restore({yaw:old.cam,pitch:old.pitch})
     seat=null;holdoff=g.time+.08
   }}
   if(!g.begin(act))return
   g.noPosition=true
   seat={...s,id:serial||s.id,red,was:old,booth,act,at:g.time,auto:true}
   Object.assign(p,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,goalYaw:q.yaw,mode:'seat',seatHeight:q.height??(red?.433:.454),speed:0,turn:0,lean:0,vx:0,vz:0,vy:0,grounded:true})
   resetMotion(g)
   v.yaw=p.yaw;v.pitch=s.viewPitch??-.086
   if(booth){aim('booth',s);return}
   if(red){
    const n=Object.keys(pr.seated).length
    if(!pr.seated[serial]){
     pr.seated[serial]=g.day
     g.award('hike',n===7?85:24,0,stories[serial][0]+' · '+(n+1)+' / 8','red.'+serial)
    }
    g.notice(stories[serial][1],4)
   }
   g.sound('page')
   follow(g,0,true)
 }
 function off(){
  if(!photo)return
  lens.leave(photo);lens.clear();restore(photo.was);photo=null;need=false
 }
 function aim(mode='hand',booth=null){
   if(g.lockCamera||photo||(g.activity&&!seat)||((p.airborneRoof||g.glider?.flying)&&!p.grounded))return false
   if(!seat&&!g.begin({id:'photos',exclusive:true,freeze:true,noJump:true,stop:off}))return false
   const state={yaw:v.yaw,pitch:v.pitch}
   g.lockCamera=true
   photo={mode,booth,was:state,zoom:0,magnify:1,pose:0,mark:null,at:g.time,next:0}
   if(mode==='self'){v.yaw=p.yaw+PI;p.gesture='peace';p.gestureEnd=g.time+9}
   if(fade){fade.hidden=false;fade.className=mode}
   g.sound('page')
   return true
 }
 function close(){
   if(seat&&!seat.booth){off();seat.act.brief=null}
   else g.finish()
 }
 // Use a finger and thumb on the barrel, or the wheel. The big
 // detents are still reachable with one finger or the controller.
 function zooms(){return pr.gear.lens?(trained(g,'photo')?[1,2,4,6]:[1,2,4]):[1,2]}
 function adjust(ratio){
    if(!photo||photo.mode!=='hand'||!Number.isFinite(ratio)||ratio<=0)return false
    const a=zooms()
    photo.magnify=clamp(photo.magnify*ratio,1,a.at(-1))
    photo.zoom=a.length-1
    while(photo.zoom>0&&a[photo.zoom]>photo.magnify+.021)photo.zoom--
    return true
 }
 function flip(){
  if(!photo)return
  if(photo.booth){
    photo.pose=(photo.pose+1)%views.length
    p.gesture=views[photo.pose];p.gestureEnd=g.time+1000
  }else{
    const a=zooms()
    photo.zoom=photo.mode==='self'?0:photo.zoom+1
    photo.magnify=a[photo.zoom]||1
    if(photo.zoom===a.length){
     photo.mode='self';v.yaw=p.yaw+PI;v.pitch=-.12
     lens.join(photo)
     p.gesture='peace';p.gestureEnd=g.time+50
    }else if(photo.zoom===0){
     lens.leave(photo)
     photo.mode='hand';v.yaw=photo.was.yaw;v.pitch=photo.was.pitch
     p.gesture='';p.gestureEnd=0
    }
  }
  g.sound('select')
 }
 function shutter(){
  if(!photo||photo.next>g.time)return
  need=true;photo.next=g.time+.6
 }
 function focus(dt){
   const o=photo
   if(!o)return
   const age=g.time-o.at,booth=o.booth
   if(booth){
     c.position.copy(booth.camera)
     c.lookAt(p.x,p.y+1.182,p.z)
     v.close=false
     look(c.aspect<1?62:51)
   }else{
     if(o.reverse)lens.reframe(o)
     v.yaw+=g.input.x*dt*.92/photo.magnify
     v.pitch=clamp(v.pitch+g.input.z*dt*.65/photo.magnify,-1.39,1.39)
     const self=o.mode==='self'
     v.close=!self
     // In swimming mode the actor origin is a metre below lake level.
     // Hold the lens just clear of the water throughout the stroke.
     const height=p.mode==='seat'?1.21:p.mode==='swim'?1.46:p.mode==='canoe'?1.04:p.mode==='bike'?1.78:1.614
     const pitch=self?clamp(v.pitch,-.51,.28):v.pitch
     const sx=p.x,sy=p.y+height,sz=p.z
     if(self){
      const u=sin(v.yaw)*cos(pitch),b=sin(pitch),z=-cos(v.yaw)*cos(pitch)
      const d=c.aspect>1?1.53:1.9
      const gap=w.boom(sx,sy,sz,sx-u*d,sy-b*d,sz-z*d,.055)
      const k=clamp(gap-.12,.52,d)
      c.position.set(sx-u*k,sy-b*k,sz-z*k)
      c.rotation.set(pitch,-v.yaw,0,'YXZ')
       if(o.reverse?.pan)c.rotateY(o.reverse.pan)
     }else{
       c.position.set(sx,sy+.008*sin(3*g.time),sz)
       c.rotation.set(pitch,-v.yaw,0,'YXZ')
     }
     look(self?52:2*Math.atan(Math.tan(53*PI/360)/o.magnify)*180/PI)
   }
   o.mark=lens.recognize(o,exposure(g,o.mode,seat))
   const label=o.mark.name,pts=o.mark.pts
   g.activity.brief={title:label,stat:pts&&!pr.stamps['photo.'+o.mark.id]?'+'+pts+' XP':''}
   if(fade)fade.classList.toggle('lock',!!o.mark.id)
 }
 let pending=null
 function capture(subject){
   if(!subject?.id||!subject.name)return false
   pending=subject;return true
 }
 function afterPaint(){
  if(!pending&&(!need||!photo))return
  need=false
  if(photo?.booth&&photo.pose<3){
    photo.pose++
    p.gesture=views[photo.pose];p.gestureEnd=g.time+50
  }
  const subject=pending||photo?.mark||{name:'Bellwether'}
  pending=null
  // Two spare negatives keep the current album and the previous
  // journal copy readable until the new print has actually saved.
  let slot=((memory.slot||0)+1)%14
  while(frames.some(f=>f.slot===slot)&&frames.length<14)slot=(slot+1)%14
  let preserved=true
  const item={id:subject.id,title:subject.name,slot,when:'DAY '+g.day+'  '+clocks(g.hour),day:g.day,x:round(p.x),z:round(p.z)}
  const source=g.renderer.domElement
  if(source?.width&&source?.height&&source?.getContext){
   try{
    const ratio=min(1,1650/max(source.width,source.height))
    const copy=newCanvas(round(source.width*ratio),round(source.height*ratio))
    const cc=copy.getContext('2d')
    cc.drawImage(source,0,0,copy.width,copy.height)
    const mounted=postcard(copy,item)
    const data=proof(mounted)
    preserved=book.option('film'+slot,data)!==false
    if(preserved)develop(book,item,mounted)
    shot={item,mounted,data,at:g.time}
    if(still){still.style.backgroundImage='url('+data+')';still.hidden=false}
   }catch(e){
    if(typeof window!=='undefined'&&window.HTMLBodyElement)preserved=false
   }
  }
  if(preserved){
    lens.develop(subject,item)
    memory.slot=slot
    frames.unshift(item)
    if(frames.length>12)frames.length=12
  }else{
    subject.onFull?.()
    g.notice('No space for this print · Album unchanged')
  }
  g.sound('photo')
  if(subject.id&&!pr.stamps['photo.'+subject.id])g.award('photo',subject.pts||15,0,subject.name,'photo.'+subject.id)
  else g.save()
  if(fade){
   fade.classList.remove('flash');void fade.offsetWidth;fade.classList.add('flash')
  }
 }
 function issue(){
  if(!frames.length){aim();return}
  const news=frames.find(item=>item.id&&!subjects[item.id])
  if(!news){
    const [a,b]=tidbits[(g.day+round(g.hour))%tidbits.length]
    g.bark(a+' · '+b,board.mesh.position.x,board.mesh.position.y+1.33,board.mesh.position.z,5)
    return
  }
  subjects[news.id]=g.day
  memory.front=news
  const preview=store(news.slot)
  if(preview?.startsWith('data:image/jpeg')){
   const ok=book.option('filmFront',preview)
   if(ok===false)memory.front=null
   unpack(preview,im=>board?.refresh(im))
  }else board?.refresh(null)
  g.award('photo',25,0,'Front page · '+news.title,'print.'+news.id)
  g.life?.react('score',p.x,p.z)
 }
 function mail(s){
  const item=frames.find(o=>o.id&&!sent[o.id])
  if(!item){aim();return}
  sent[item.id]=g.day
  pr.notes.mail={title:item.title,when:g.day*24+g.hour+.4,count:Object.keys(sent).length}
  p.gesture='carry';p.gestureEnd=g.time+.7
  g.sound('stamp');g.notice('On its way to the alumni office')
  g.award('social',15,0,'Postmarked · '+item.title,'mail.'+item.id)
 }
 function offer(){
  if(photo){
    const self=photo.mode==='self',next=zooms()[photo.zoom+1]
    const alt=photo.booth?'New pose':self?'Wide':next?next+'×':'Selfie'
    g.offer({id:'shutter',priority:99,label:'Take photo',icon:'camera',run:shutter,secondary:{label:alt,icon:alt==='Selfie'?'talk':'pick',run:flip}})
    return
  }
  if(seat){
   g.offer({id:'up',priority:99,label:'Stand up',icon:'foot',run:()=>g.finish(),secondary:{label:'Photo',icon:'camera',run:()=>aim('self')}})
   return
  }
  if(g.activity||p.mode!=='foot'||!p.grounded||p.speed>6||holdoff>g.time)return
  const b=w.indoor(p.x,p.z)
  const nearby=b?b.stations||[]:w.seats||[]
  for(const q of nearby){
    if(abs(q.x-p.x)>2.54||abs(q.z-p.z)>2.54)continue
    const d=distance(p,q)
    if(d>2.53)continue
    const props={id:'frame-'+q.id,x:q.x,y:q.y+1.08,z:q.z,mark:q.target,priority:8,r:2.24,through:!!b}
    if(q.kind==='portrait'){
      g.offer({...props,priority:20,label:'Photo booth',icon:'camera',run:()=>sit(q,true)})
    }else if(q.kind==='photo'||q.kind==='camera'){
      g.offer({...props,priority:16,label:'Field camera',icon:'camera',run:()=>aim(),
       secondary:!pr.gear.lens?{label:'Long lens',icon:'camera',run:()=>{
         const n=Object.keys(pr.stamps).filter(k=>k.startsWith('photo.')).length
         if(n<2&&!p.badges?.includes('photo')){
           g.notice(n?'One more subject for a long lens':'Photograph two different subjects for a long lens')
           return
         }
         pr.gear.lens=1;g.wardrobe();g.save();g.sound('reward');g.fx('stars',p.x,p.y+1.2,p.z)
         g.notice(trained(g,'photo')?'Field lens · 6×':'Long lens · 4×')
       }}:null})
    }else if(q.kind==='seat'||!b&&q.name){
      g.offer({...props,priority:q.red||q.id.endsWith('-partner')?15:d<.53?14:8,label:q.red||q.id.endsWith('-partner')?'Take in the view':'Sit',icon:'seat',run:()=>sit(q)})
    }
  }
  if(b)return
  for(const s of w.stations||[]){
    if(!['post','notice'].includes(s.kind)||distance(s,p)>2.72)continue
    const post=s.kind==='post'
    const useful=frames.some(item=>item.id&&!(post?sent:subjects)[item.id])
    const a=post?'Mail photo':'Publish photo'
    const b=post?'Make postcard':frames.length?'Read Loon':'Shoot for Loon'
    g.offer({id:s.id,x:s.x,z:s.z,y:s.y+1.31,priority:13,r:2.64,label:useful?a:b,icon:post?'letter':'book',
      run:()=>post?mail(s):issue(),secondary:!post&&frames.length?{label:'Camera',icon:'camera',run:()=>aim()}:null})
  }
 }
 function before(dt){
   if(g.input.camera){
    if(photo)close()
    else if(seat||!g.activity&&(!g.noPosition&&(p.grounded||p.mode==='canoe'||p.mode==='swim')))aim()
   }
   if(photo){focus(dt);return}
   if(seat){
    if(g.time>seat.at+.42&&(hypot(g.input.x,g.input.z)>.15||g.input.jump))g.finish()
    else{
     if(abs(g.input.lookX)+abs(g.input.lookY)>.002)seat.auto=false
     if(seat.auto&&seat.red){
      v.yaw=p.yaw+.27*sin((g.time-seat.at)*.185)
      v.pitch=-.09+.018*sin(g.time*.35)
     }
    }
   }
 }
 function update(){
   if(still&&!still.hidden&&g.time-shot.at>2.25)still.hidden=true
   if(board)board.mesh.visible=distance(board.mesh.position,c.position)<54
   const note=pr.notes.mail
   if(note&&note.when<=g.day*24+g.hour&&!g.activity){
    const answers=['Gran put “%” beside the good plates.','The class of ’87 wants another copy of “%”.','“%” is on the fridge. The magnets are holding.','A nice shot of %. Have you eaten?']
    const line=answers[(note.count-1)%answers.length].replace('%',note.title)
    g.notice('Reply · '+line,4.1)
    g.sound('page');delete pr.notes.mail;g.save()
   }
 }
 function album(root){
  root.replaceChildren()
  takehome(root,g,mailer,flightPrint)
  const info=document.createElement('p');info.className='subtle'
  info.textContent=frames.length?'The last 12 prints stay in your album. Select a print to save it.':'Open the camera. Frame a landmark or a local, then send your best work to the Daily Loon in the quad.'
  root.append(info)
  if(!frames.length)return
  const area=document.createElement('div');area.className='prints'
  root.append(area)
  for(const f of frames){
    const recent=shot?.item===f,preview=recent?shot.data:store(f.slot)
    const available=preview?.startsWith('data:image/jpeg')
    if(!available&&!f.negative)continue
    const a=document.createElement('a')
    a.download='Bellwether-'+f.title.replace(/[^a-z0-9]+/ig,'-')+'.jpg'
    const img=new Image()
    img.alt=f.title
    // Hold the place in album order while looking for a surviving
    // negative. Decode a large original only for a lost or broken print.
    const recover=uri=>{
      a.hidden=false
      img.onerror=()=>{a.hidden=true}
      img.loading='lazy';img.decoding='async';img.src=uri
    }
    if(available){
      a.href=recent?shot.mounted.toDataURL('image/jpeg',.94):preview
      img.onerror=()=>{
        const full=a.getAttribute('href')
        if(full&&full!==preview)recover(full)
        else a.hidden=true
      }
      img.src=preview
    }else a.hidden=true
    a.appendChild(img)
    area.appendChild(a)
    if(!recent)enlarge(book,f,a,recover)
  }
 }
 g.afterPaint=afterPaint
 return {offer,before,update,album,mail,aim,adjust,close,shutter,capture,printURL:store,afterPaint,get seat(){return seat},get camera(){return photo}}
}
