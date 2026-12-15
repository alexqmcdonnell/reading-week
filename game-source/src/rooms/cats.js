// Custard's circuit follows heaters and shafts of sunlight. Once a picture
// reaches Pine House it stays on Audrey's wall, even after the film rolls over.
import * as T from '../vendor/three.module.js'
import {E,N,W} from './objects.js'
import {oak,ash,ink,walnut,port,spruce,sea,honey,cream,brass,navy,clay,LINEN,WOOD} from './studio.js'
import {legs} from './home.js'
import {tabby} from './tabby.js'
import {clamp,mix} from '../actors/sculpt.js'
const {cos,sin,hypot,atan2,abs,min,max,floor,PI,exp}=Math
const cast={
 custard:{name:'Custard',shy:.41,quote:'Mrrrp?',pad:sea},
 duff:{name:'Footnote',shy:.88,quote:'Shh.',pad:port},
 carbon:{name:'Side C',shy:.22,quote:'Mew, mew. One, two.',pad:clay,swat:true},
 mitten:{name:'Left Mitten',shy:.06,quote:'Brrrp!',pad:spruce,swat:true},
 seven:{name:'Seven',shy:.63,quote:'Prrr…',pad:navy}
}
const hearths=['lighthouse','maple','mugs','union']
const sites={
 lighthouse:['custard',-3.195,3.848,N],
 maple:['custard',1.62,-2.417,0],
 mugs:['custard',2.024,-1.235,0],
 union:['custard',7.415,-.048,W],
 cottage6:['custard',-2.831,3.786,E],
 archives:['duff',3.481,-8.647,0],
 discs:['carbon',2.188,3.833,W],
 finch:['mitten',3.652,-1.628,0],
 cottage0:['seven',3.296,3.691,W]
}
function catBed(s,o){
 s.spot(0,.017,.783,.609,.621)
 legs(s,0,.037,0,1.317,.558,.741,.082,walnut)
 s.box(0,.531,0,1.284,.127,.663,walnut,WOOD)
 s.box(0,.573,0,1.377,.117,.782,ash,WOOD)
 s.cushion(0,.666,.002,1.12,.133,.661,o.pad,LINEN,.081)
 for(let j=-3;j<=3;j++)s.box(.131*j,.684,.324,.041,.081,.027,cream)
 // A paw burned into each perch is the clue to the next warm spot.
 s.round(0,.513,.401,.031,0,walnut,9)
 for(let j=0;j<3;j++)s.round((j-1)*.034,.546+.017*(j%2),.402,.014,0,walnut,6)
}
function missing(s,o){
 s.box(0,1.654,0,2.684,1.836,.109,walnut,WOOD)
 s.box(0,1.654,.047,2.536,1.718,.093,oak,WOOD)
 s.box(0,1.644,.11,2.312,1.49,.041,cream)
 s.picture(0,1.659,.157,2.124,1.261,'custard',null,.274)
 for(const k of [-1,1])for(const u of [-1,1])s.round(k*1.174,1.653+u*.793,.144,.036,0,brass,9)
 for(const k of [-1,1])s.pole([k*.871,2.513,.046],[k*.871,s.b.ceiling,.034],.014,ink)
}
export const felineArt={catBed,missing}
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const delta=(a,b)=>atan2(sin(b-a),cos(b-a))
export function cats(g,group){
 const slots=[],bodies=new Map(),p=g.player
 const padHeight=.733
 const sight=new T.Vector3(),centre=new T.Vector3(),point=new T.Vector3()
 let notice,portrait,wall,baker,lastImage='',mounted='',frameMaterial
 let current=null,go=null,announce=0,announced=false
 function plan(l){
   const spec=sites[l.b.id]
   if(!spec)return
   const [id,x,z,r]=spec,c=cast[id],b=l.b
   l.put('catBed',x,z,r,c);l.block(x,z,1.323,.677,r,.684)
   const standing=l.at(x+.189*cos(r)+.784*sin(r),z-.189*sin(r)+.784*cos(r),r)
   const slot=l.mark('cat',x,z,r,.784,padHeight+.333,{...standing,
     name:c.name,label:c.swat?'High five':'Slow blink',skill:'social',icon:'heart',visible:false})
   const state={id,c,b,slot,swat:c.swat,phase:slots.length*.816,awake:0,fear:0,retreat:0,pet:0,delay:0}
   slots.push(state)
   if(b.id==='cottage6'){
     baker=l.slots.find(s=>s.name==='Audrey')
     wall=l.at(-5.994,1.713,E,1.659)
     l.put('missing',-5.994,1.713,E);l.block(-5.994,1.713,2.618,.137,E,2.529)
     notice=l.mark('lostCat',-5.922,1.713,E,1.348,1.661,{name:'Custard',label:'Seen this cat?',skill:'photo',icon:'camera'})
     l.glow(-4.93,1.716,2.337,3.23,1.083)
   }
 }
 function indoors(){
   const w=g.world
   return w.insidePlayer?w.insidePlayer(p):p.gliding||p.airborneRoof?null:w.indoor(p.x,p.z)
 }
 function warm(){
   const place=g.profile?.stamps?.['cat.home']?'cottage6':hearths[floor((((g.hour??15)+2)%24)/6)]
   return slots.find(q=>q.id==='custard'&&q.b.id===place)
 }
 function clearLine(a){
   const dx=a.x-p.x,dz=a.z-p.z
   for(let i=1;i<=10;i++){
     if(!g.world.clear(p.x+dx*(i*.1),p.z+dz*(i*.1),.324,p.y))return false
   }
   return true
 }
 function stop(){
   if(!go)return
   if(go.q)go.q.pet=0
   p.gesture='';p.pet=0;p.gestureEnd=0
   p.speed=0;p.vx=0;p.vz=0;p.turn=0
   go=null
 }
 function say(q,line,t=2.3){
   const a=q.slot.target
   g.bark?.(line,a.x,a.y+.44,a.z,t)
 }
 function makeFriend(q){
   const s=q.slot
   if(!g.begin?.({id:'slow-blink',title:q.c.name,freeze:true,exclusive:true,noJump:true,stop}))return
   const near=clearLine(s),seconds=near?min(.723,hypot(s.x-p.x,s.z-p.z)/3.422):0
   go={q,x:p.x,z:p.z,yaw:p.yaw,near,at:g.time,seconds,feedback:false,pan:null,weight:1}
   p.speed=0;p.vx=0;p.vz=0;p.turn=0;p.vy=0;p.run=0
   q.fear=0;q.retreat=0
 }
 // On the close greeting, swing around the same shoulder as the pat.
 // Follow supplies the unmodified view each frame. A look input releases it.
 function twoShot(dt,s,t){
   const c=g.camera
   if(!go.near||!c?.isPerspectiveCamera||g.view?.close||g.lockCamera)return
   if(abs(g.input?.lookX||0)+abs(g.input?.lookY||0)>.021)go.manual=true
   if(go.manual)go.weight*=exp(-dt*12)
   const u=go.weight*ease((t+.133)/.693)*ease((1.693-t)/.449)
   if(u<.001)return
   const a=s.target,eye=c.position
   centre.set((p.x+a.x)*.5,p.y+1.173,(p.z+a.z)*.5)
   const dx=eye.x-centre.x,dz=eye.z-centre.z
   const angle=atan2(-dx,dz),radius=hypot(dx,dz)
   const length=c.aspect<.85?2.382:1.788
   if(go.pan==null){
     let score=-Infinity
     go.pan=angle
     for(const theta of [1.231,-1.297,.93,-.961]){
       const yaw=s.yaw+theta
       const endX=centre.x-length*sin(yaw),endZ=centre.z+length*cos(yaw)
       const reach=g.world.boom(centre.x,centre.y,centre.z,endX,p.y+1.614,endZ,.137)
       const merit=min(reach,length)-.37*abs(delta(angle,yaw))+.159*(theta>0)+.284*(abs(theta)>1)
       if(merit>score){score=merit;go.pan=yaw}
     }
   }
   const theta=angle+delta(angle,go.pan)*u,d=mix(radius,length,u)
   c.getWorldDirection(sight)
   sight.multiplyScalar(eye.distanceTo(centre)).add(eye).lerp(centre,u)
   point.set(centre.x-d*sin(theta),mix(eye.y,p.y+1.614,u),centre.z+d*cos(theta))
   const reach=g.world.boom(centre.x,centre.y,centre.z,point.x,point.y,point.z,.137)
   const wanted=point.distanceTo(centre)
   if(reach<1.08||wanted<1.08)return
   if(reach<wanted)point.lerp(centre,1-(reach-.053)/wanted)
   c.position.copy(point);c.lookAt(sight);c.updateMatrixWorld()
 }
 function greeting(dt){
   const {q,near,seconds}=go,s=q.slot
   const age=g.time-go.at,t=age-seconds
   if(g.activity?.id!=='slow-blink'){stop();return}
   const angle=near?s.yaw:atan2(s.target.x-p.x,p.z-s.target.z)
   p.yaw=p.goalYaw=go.yaw+delta(go.yaw,angle)*ease(age/.246)
   if(near){
     const k=ease(age/max(.013,seconds))
     const x=mix(go.x,s.x,k),z=mix(go.z,s.z,k)
     const dx=x-p.x,dz=z-p.z,l=hypot(dx,dz)
     p.x=x;p.z=z;p.speed=min(3.6,l/max(.001,dt));p.stride=(p.stride||0)+l*4.111
   }
   twoShot(dt,s,t)
   if(t<0)return
   p.gesture=near?(q.swat?'paw':'pet'):'blink'
   p.gestureEnd=g.time+.4
   p.pet=clamp(t/1.677)
   q.pet=ease((t-.164)/.336)*ease((1.624-t)/.409)
   if(t>=.501&&!go.feedback){
     go.feedback=true
     say(q,q.c.quote)
     const a=s.target
     g.sound?.(q.swat?'meow':'purr',a.x,a.z,.84)
   }
   if(t<1.71)return
   const id='cat.'+q.id,newFriend=!g.profile.stamps[id]
   const name=q.c.name+(q.swat?' · high five':' · slow blink')
   g.finish()
   if(newFriend){
     const friends=Object.keys(cast).filter(k=>g.profile.stamps['cat.'+k]).length+1
     g.award?.('social',friends===5?81:23,0,name,id)
     if(friends===5)g.notice('All five campus cats know your face.',3.3)
     else if(q.id==='custard'&&!g.profile.stamps['cat.home'])g.notice('Custard’s tag reads “Pine House”. Take a photo for Audrey.',4.3)
   }
 }
 function photograph(q){
   if(!g.photos?.aim())return
   const a=q.slot.target,d=hypot(a.x-p.x,a.z-p.z)
   g.view.yaw=atan2(a.x-p.x,p.z-a.z)
   g.view.pitch=atan2(a.y-p.y-1.614,d)
   if(g.photos.camera&&d>1.271)g.photos.camera.zoom=1
 }
 function catPhoto(){
   return slots.some(q=>q.id==='custard'&&g.profile.stamps['photo.'+q.slot.id])
 }
 function keepShot(){
   if(!g.rooms?.album?.option||!g.profile?.photos)return
   const latest=g.profile.photos.roll?.find(v=>slots.some(q=>q.id==='custard'&&v.id===q.slot.id))
   if(!latest||lastImage===latest)return
   const data=g.rooms.album.option('film'+latest.slot)
   if(data?.startsWith('data:image/jpeg;base64,')){
     g.rooms.album.option('custardPortrait',data)
     lastImage=latest
   }
 }
 function showPicture(){
   if(!wall||portrait||mounted||!g.rooms?.album?.option||typeof Image==='undefined')return
   const url=g.rooms.album.option('custardPortrait')
   if(!url?.startsWith('data:image/jpeg;base64,')){mounted='missing';return}
   mounted=url
   const image=new Image()
   image.onload=()=>{
     if(mounted!==url)return
     const canvas=document.createElement('canvas')
     canvas.width=768;canvas.height=456
     const ctx=canvas.getContext('2d')
     ctx.fillStyle='#f6ead2'
     ctx.fillRect(0,0,768,456)
     const scale=min(754/image.width,444/image.height)
     const w=image.width*scale,h=image.height*scale
     ctx.drawImage(image,(768-w)/2,(456-h)/2,w,h)
     ctx.lineWidth=1.9
     ctx.strokeStyle='#944638'
     ctx.strokeRect(8,8,752,440)
     if(w<544){
       ctx.textAlign='center';ctx.fillStyle='#153c32'
       ctx.font='42px Yellowtail';ctx.fillText('Thank',192-w/4,214,355-w/2)
       ctx.fillText('you!',192-w/4,258,355-w/2)
       ctx.fillText('Audrey',576+w/4,214,355-w/2)
       ctx.fillText('+ C.',576+w/4,258,355-w/2)
     }
     const tex=new T.CanvasTexture(canvas)
     tex.colorSpace=T.SRGBColorSpace
     frameMaterial=new T.MeshBasicMaterial({map:tex})
     portrait=new T.Mesh(new T.PlaneGeometry(2.191,1.301),frameMaterial)
     portrait.name='Custard · Home'
     portrait.rotation.y=-wall.yaw
     portrait.position.set(wall.x-.182*sin(wall.yaw),wall.y,wall.z+.182*cos(wall.yaw))
     group.add(portrait)
   }
   image.src=url
 }
 function pin(){
   if(!notice||!current)return
   const {stamps}=g.profile
   if(stamps['cat.home']){
     g.notice('Audrey kept your print. Custard kept the chair.',3.65)
     return
   }
   if(catPhoto()){
     const byBaker=baker&&hypot(baker.x-p.x,baker.z-p.z)<2.89
     if(indoors()?.id!=='cottage6'||!byBaker&&hypot(notice.x-p.x,notice.z-p.z)>2.68){
       g.navigate?.({...notice,name:'Audrey · Pine House'})
       g.notice('Audrey is at Pine House. She’d love a print.',3.4)
       return
     }
     keepShot()
     g.award('social',67,12,'The cat came back','cat.home')
     if(byBaker)g.bark?.('That’s my boy! I’m framing this one.',baker.x,baker.y+1.85,baker.z,4)
     g.notice('Your print is up at Pine House. So is Custard.',3.94)
     g.sound?.('stamp')
     current=warm()
     return
   }
   const s=current.slot
   g.navigate?.({id:'find-custard',name:'Custard · '+current.b.name,x:s.x,z:s.z})
   g.notice('Audrey wants a photo. Last seen warming up at '+current.b.name+'.',4)
   g.sound?.('page')
 }
 function offer(){
   if(g.menu||g.activity||!g.profile?.stamps||p.mode!=='foot'||!p.grounded||p.speed>4.8)return
   const room=indoors()
   if(!room)return
   if(room.id==='cottage6'&&notice){
     const done=g.profile.stamps['cat.home'],found=catPhoto()
     g.offer({...notice,y:notice.y+1.1,mark:notice.target,label:done?'Audrey’s print':found?'Hang portrait':'Find Custard',priority:found&&!done?22:14,run:pin})
     if(baker&&found&&!done){
       const a={x:baker.x,y:baker.y+1.689,z:baker.z}
       g.offer({...a,id:'audrey-print',priority:24,icon:'camera',label:'Show Audrey',run:pin,mark:a})
     }
   }
   for(const q of slots){
     if(room!==q.b)continue
     const {target:a}=q.slot
     const d=hypot(p.x-a.x,p.z-a.z)
     if(d>2.68)continue
     if(q.id==='custard'&&q!==current){
       if(current&&!g.profile.stamps['cat.home']&&d<1.531)g.offer({id:q.slot.id+'-print',x:a.x,y:a.y,z:a.z,label:'Paw prints',priority:4,mark:a,icon:'leaf',run:pin})
       continue
     }
     const picture=q.id==='custard'&&!catPhoto()
     const cam={label:'Photograph '+q.c.name,icon:'camera',run:()=>photograph(q)}
     const hello={label:q.retreat>0?'Slow blink':q.swat?'High five':q.awake<.62?'Slow blink':'Pet '+q.c.name,icon:'heart',run:()=>makeFriend(q)}
     const cameraFirst=picture&&q.retreat<=0&&d>.87
     g.offer({id:q.slot.id,x:a.x,y:a.y,z:a.z,r:2.68,priority:picture?17:14,mark:a,...(cameraFirst?cam:hello),secondary:cameraFirst?hello:cam})
   }
 }
 function update(dt,eye){
   if(!p||!slots.length)return
   const profile=g.profile
   const next=warm()
   if(next!==current&&(!current||current.b!==indoors()||go==null&&hypot(p.x-current.slot.x,p.z-current.slot.z)>7))current=next
   if(go)greeting(dt)
   if(current&&g.nav?.id==='find-custard')Object.assign(g.nav,{x:current.slot.x,z:current.slot.z,name:'Custard · '+current.b.name})
   if(notice&&profile?.stamps){
     if(profile.stamps['cat.home']){
       if(baker)baker.dialogue='Custard still owes me a butter tart. I’ve just about given up on the fork.'
       if(wall&&hypot(eye.x-wall.x,eye.z-wall.z)<44)showPicture()
     }
     else if(catPhoto()){
       keepShot()
       if(!announced){
         if(!announce)announce=g.time+.783
         if(g.time>announce&&!g.menu){
           if(!g.nav||g.nav.id==='find-custard')g.navigate?.({...notice,name:'Audrey · Pine House'})
           g.notice?.('A photo for Audrey at Pine House.',3.61)
           announced=true
         }
       }
     }
   }
   if(portrait)portrait.visible=!!profile?.stamps?.['cat.home']&&hypot(eye.x-wall.x,eye.z-wall.z)<45
   for(const m of bodies.values())m.root.visible=false
   for(const q of slots){
     const {slot:s,id,c}=q,a=s.target
     s.visible=id!=='custard'||q===current
     if(!s.visible||hypot(eye.x-a.x,eye.z-a.z)>29||abs(eye.y-a.y)>11)continue
     let target=bodies.get(id)
     if(!target){
       target=tabby(id);bodies.set(id,target);group.add(target.root)
     }
     const d=abs(p.y-a.y)>2.65?99:hypot(a.x-p.x,a.z-p.z)
     const rush=(p.speed||0)>3.79-c.shy&&d<2.174
     if(!go&&rush&&q.delay<g.time){
       q.retreat=g.time+1.137+c.shy*2.1;q.delay=g.time+6.7
       g.sound?.('rustle',a.x,a.z,.52)
     }
     if(g.time>q.retreat)q.retreat=0
     const active=q.retreat>0||go?.q===q||d<3.496
     if(q.awake<.069&&active&&g.time-q.delay>7&&!g.menu){
       q.delay=g.time+3.524;g.sound?.('meow',a.x,a.z,.64)
     }
     q.awake+=(Number(active)-q.awake)*(1-exp(-dt*(active?6.22:.907)))
     q.fear+=(Number(q.retreat>0)-q.fear)*(1-exp(-dt*4.818))
     target.root.visible=true
     target.pose(q,p,g.time,d,q.pet,1-q.awake,q.fear)
   }
 }
 function dispose(){
   mounted=''
   if(portrait){
     portrait.geometry.dispose()
     frameMaterial.map.dispose()
     frameMaterial.dispose()
   }
   for(const m of bodies.values()){
     m.mesh.geometry.dispose()
     m.dispose()
   }
   bodies.clear()
 }
 return {plan,offer,update,dispose,slots,get custard(){return current?.slot}}
}
