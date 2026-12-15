import * as T from '../../vendor/three.module.js'
import {group,canvas,model,put} from '../../fieldwork/art.js'
import {offset} from '../../shore.js'
import {artwork,frame,medal} from './filmstock.js'
const {sin,cos,hypot,PI,abs,floor}=Math
const gold=0xf5b84e,brass=0xba6f39,ink=0x1d2233,red=0x95243c,silk=0xfff3c8
const destination='pocket-premiere'

// The real velvet tabs already open and close on a 25-second cam. Thread
// one film behind them without owning that cam, or any of the stage cues.
function projector(root){
 const head=group(root,0,3.338,5.334)
 model(head,m=>{
   const post=(x,y,z,u,v,w,r,col)=>m.rod([x,y,z],[u,v,w],r,col,10,r,true)
   for(const i of [-1,1]){
     post(.22*i,.2,.241,.22*i,1.757,.241,.028,ink)
     post(.215*i,.03,-.21,.22*i,.82,.241,.022,brass)
     m.block(.216*i,0,.05,.044,.323,.566,red,.013)
     for(let j=-2;j<=3;j++)m.block(.241*i,.016,.103*j,.015,.217,.017,ink,.004,5)
   }
   m.block(0,0,.08,.405,.399,.754,ink,.037)
   for(const y of [-.174,.164])m.block(0,y,.074,.49,.043,.801,gold,.006)
   post(0,0,-.241,0,0,-.52,.133,ink)
   post(0,0,-.518,0,0,-.59,.172,brass)
   post(0,0,-.573,0,0,-.607,.145,silk)
   post(-.16,.416,-.294,.17,.416,-.294,.07,ink)
   post(-.16,.416,.461,.17,.416,.461,.07,ink)
 })
 const front=put(head,new T.CircleGeometry(.129,18),new T.MeshBasicMaterial({color:0xffecb6}),0,0,-.613)
 front.rotation.y=PI
 const spools=[]
 for(const z of [-.294,.461]){
   const m=model(head,f=>{
     f.rod([-.094,0,0],[.094,0,0],.318,ink,24,.318,true)
     for(const side of [-1,1]){
       f.rod([side*.093,0,0],[side*.112,0,0],.332,gold,24,.332,true)
       for(let k=0;k<6;k++){
         const d=k*PI/3,y=.199*cos(d),u=.199*sin(d)
         f.rod([side*.112,y,u],[side*.124,y,u],.084,ink,9,.084,true)
       }
     }
     f.rod([-.137,0,0],[.137,0,0],.062,red,12,.062,true)
   })
   m.position.set(0,.416,z);spools.push(m)
 }
 // Dust in the cone. Only an outline against the rafters, so the silver
 // screen and the faces of students seated below stay readable.
 const v=[0,.02,-.603,-4.47,-3.128,-12.152,4.47,-3.128,-12.152,4.47,-.12,-12.152,-4.47,-.12,-12.152]
 const shape=new T.BufferGeometry()
 shape.setIndex([0,1,2,0,2,3,0,3,4,0,4,1])
 shape.setAttribute('position',new T.Float32BufferAttribute(v,3))
 shape.setAttribute('color',new T.Float32BufferAttribute([1,1,.74,.053,.059,.11,.058,.058,.1,.094,.076,.11,.091,.081,.1],3))
 const lamp=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.17,depthWrite:false,
   blending:T.AdditiveBlending,side:T.DoubleSide})
 const beam=put(head,shape,lamp)
 return {head,beam,turn(t,active){
   front.visible=beam.visible=active
   if(active){
     lamp.opacity=.104+.008*sin(2*PI*t)+.006*sin(t*31)
     for(const roll of spools)roll.rotation.x=-t*3.52
   }
 }}
}
function poster(c,reel){
 const {width:w,height:h}=c.canvas
 c.fillStyle='#f4cf83';c.fillRect(0,0,w,h)
 c.fillStyle='#801e2c';c.fillRect(6,6,w-12,h-12)
 c.fillStyle='#172636';c.fillRect(13,13,w-26,h-26)
 c.textAlign='center'
 c.font='30px Graduate,serif';c.fillStyle='#fff3c1';c.fillText('N I G H T L Y',w/2,52,w*.83)
 const view=document.createElement('canvas')
 view.width=800;view.height=272
 frame(view.getContext('2d'),reel,10.758)
 c.drawImage(view,66,0,668,272,20,72,w-40,160)
 if(reel.credit)medal(c,331,201,87)
 c.fillStyle='#f9d271';c.font='47px Alfa,serif'
 c.fillText(reel.title,w/2,288,w-44)
 c.fillStyle='#f9e2aa';c.font='italic 30px serif'
 c.fillText('Ring for a matinée',w/2,345,w-36)
}
function kit(g,b){
 const root=group(g.scene,b.x,b.y,b.z)
 root.rotation.y=b.rot
 root.name='The Huntsman • Pocket Cinema'
 const lens=projector(root)
 const width=g.touch?784:1000,h=Math.round(width*.34)
 const sheet=canvas(width,h,()=>{})
 sheet.generateMipmaps=false;sheet.minFilter=T.LinearFilter;sheet.anisotropy=1
 const screen=put(root,new T.PlaneGeometry(9.493,3.222),new T.MeshBasicMaterial({map:sheet}),
     0,1.676,-6.909)
 const proof=canvas(408,384,()=>{})
 const desk=group(root,12.682,1.274,6.518)
 model(desk,m=>{
   m.block(0,.512,0,1.097,1.01,.068,red,.014)
   m.block(0,.531,-.038,.977,.917,.015,brass,.015)
   for(const i of [-1,1]){
     m.block(i*.449,.026,0,.172,.054,.387,ink,.015)
     m.block(i*.449,.047,0,.127,.037,.292,brass,.012)
     m.oval(.502*i,.968,0,.072,.072,.072,gold,9)
   }
   m.rod([-.697,0,.183],[-.697,.041,.183],.152,ink,19,.152,true)
   m.rod([-.697,.043,.183],[-.697,.069,.183],.127,brass,17,.131,true)
   m.oval(-.697,.071,.183,.113,.104,.113,gold,12)
   m.rod([-.697,.13,.183],[-.697,.207,.183],.025,ink,7,.023,true)
   m.oval(-.697,.207,.183,.046,.021,.046,gold,8)
 })
 const mat=new T.MeshBasicMaterial({map:proof})
 for(const facing of [-1,1]){
   const sign=put(desk,new T.PlaneGeometry(1.041,.939),mat,0,.527,.049*facing)
   if(facing===-1)sign.rotation.y=PI
 }
 return {root,lens,screen,sheet,proof}
}

export function screenings(g,pairs){
 const b=g.world.byId?.get('stage')
 if(!b)return null
 const p=g.player
 const [x,z]=offset(b,0,1.86)
 const [lx,lz]=offset(b,11.985,6.701)
 const [sx,sz]=offset(b,0,-6.909)
 const hall={id:destination,name:'The Huntsman',x,y:b.y,z}
 const head=new T.Vector3()
 let invited=false,cueAfter=-1
 let house,reel,film,latest,frameAt=-1,trial=-80,inviteUntil=-1,since=-1,ring=-1,hop=-1,
     heard=-100,jumped=-100,last=-1,round=-1,comment=-100,visited=false,entry=null
 function invite(n){
   if(g.activity||g.menu||!n)return
   n.action={kind:'lead',data:hall,label:'See film'}
   const show=g.life.talk(n,1)
   if(show?.kind!=='lead')return
   inviteUntil=g.time+382;entry=null;invited=true
   g.navigate(show.data)
   g.signs?.guide.receive?.(g.nav,n)
   g.save?.()
 }
 function seating(){
   return abs(p.y-b.y)<1.39&&g.world.indoor(p.x,p.z)?.id===b.id
 }
 function ringForFilm(){
   if(g.activity||!seating())return
   g.bikes.ring()
 }
 function offer(){
   if(house?.root.visible&&p.grounded&&p.mode==='foot'&&!g.activity&&seating()){
     g.offer({id:'little-bell',label:house.screen.visible?'Ring':'Matinée',icon:'bell',
       x:lx,y:b.y+1.44,z:lz,r:1.87,priority:9,run:ringForFilm})
   }
 }
 function admits(){
   for(const q of pairs)if(q.work)return true
   return !!g.profile.photos?.front||!!g.profile.photos?.roll?.length
 }
 function overprint(){
   poster(house.proof.image.getContext('2d'),reel)
   house.proof.needsUpdate=true
   reel.photoInPoster=reel.pic
 }
 function show(){
   const photo=g.profile.photos?.roll?.[0]||g.profile.photos?.front
   if(house&&latest===photo&&reel.season===(g.season?.key||'autumn')&&pairs.every((q,i)=>film[i*2]===q.work&&film[2*i+1]===q.record?.answer)){
     if(reel.pic!==reel.photoInPoster&&!reel.cup&&!reel.chalk)overprint()
     return
   }
   house??=kit(g,b)
   film=pairs.flatMap(q=>[q.work,q.record?.answer])
   latest=photo
   reel=artwork(g,pairs)
   reel.credit=!!g.profile.stamps['pocket-foley']
   overprint();frameAt=-1
 }
 const notes=[[4.28,'swish',.45],[6.48,'rack',.65],[9.45,'page',.81],[15.34,'honk',.51],
   [19.42,'page',.65],[21.84,'clap',.61],[22.016,'clap',.54],[22.198,'clap',.48]]
 function matinee(t){
   // A regular in the stalls knows the bell trick. Wait until they're in
   // view, out of conversation and near enough to be heard in a whisper.
   if(invited||g.activity||p.mode!=='foot'||p.speed>2.84||t<cueAfter||g.life.bubbles.length||g.speech.length)return
   cueAfter=t+.61
   for(const n of g.life.nearby){
     if(n.mode!=='seat'||!n.visible||n.building?.id!==b.id||n.chatUntil>t||n.speaking>t||n.engageUntil>t||hypot(n.x-p.x,n.z-p.z)>7.64)continue
     const v=head.set(n.x,n.y+1.85,n.z).project(g.camera)
     if(abs(v.x)>.81||abs(v.y)>.73||abs(v.z)>1)continue
     invited=g.life.say(n,'Psst. Ring for a matinée.',2.75)
     break
   }
 }
 function endCredits(){
   const pr=g.profile
   let changed=false
   for(const q of pairs){
     if(!q.work||!q.record.answer||q.record.sound)continue
     q.record.sound=2
     const notes=pr.notes.critics??={}
     notes[q.key]=q.record
     q.available=g.time+1.56
     changed=true
   }
   if(!pr.stamps['pocket-foley']){
     g.award('art',18,0,'On the soundtrack','pocket-foley')
     reel.credit=true
     medal(house.proof.image.getContext('2d'),331,201,87)
     house.proof.needsUpdate=true
   }else if(changed)g.save()
 }
 function applause(t){
   // Let the film society carry the applause around the room. A beam
   // from the stage would put every handclap in the same stereo channel.
   const seats=g.life.nearby.filter(n=>n.visible&&n.mode==='seat'&&n.building?.id===b.id&&n.chatUntil<t)
   seats.sort((a,h)=>hypot(p.x-a.x,p.z-a.z)-hypot(p.x-h.x,p.z-h.z))
   for(const n of seats){
     if(n.pose==='talk'&&n.gestureUntil<t&&n.speaking<t){
       n.response='clap';n.gestureUntil=t+1.38+.18*sin(n.index)
     }
   }
   const n=seats[0]
   if(!n||t-comment<64||g.activity&&!g.photos.seat||g.life.bubbles?.length||g.speech.length)return
   const line=t-heard<24?'That bell! Was that you?':t-jumped<25?'How’d you do that?':
     reel.heist?'I knew it was the goose.':reel.romance?'Oh, those two!':reel.pic?'Hey, that’s your photo!':
     reel.chart?'I know that map!':reel.cup?'I ordered that one!':'I know that drawing!'
   if(g.life.say(n,line,2.51))comment=t
 }
 function update(dt){
   const t=g.time,near=hypot(p.x-b.x,p.z-b.z)
   if(g.menu||near>23||!admits()){
     if(house)house.root.visible=false
     since=-1;last=-1;return
   }
   show()
   house.root.visible=true
   const inside=seating(),active=inside&&!g.cinema&&(!g.activity||!!g.photos.seat)
   const tap=g.bellTap?.time
   const cycle=floor(t/25),phase=t-25*cycle
   if(round!==cycle){round=cycle;last=-1;hop=-3;visited=false}
   const interacting=g.rooms.show.open!=null||g.activity?.id==='club-stage-theatre'||g.activity?.worklight||g.cinema
   if(active&&!interacting&&g.time<=inviteUntil&&!entry){
     entry=t;trial=t+55
   }
   if(active&&!interacting&&tap>ring&&t-tap<.152){
     ring=t;invited=true
     if(t-heard>.57){
       heard=t;hop=phase
       trial=t+54
       g.sound('honk',sx,sz,.53)
     }
   }
   const sunset=18.37+1.75*(g.season?.summer||0)-1.7*(g.season?.winter||0)
   const light=!interacting&&(t<trial||g.hour>=sunset||g.hour<5.72)
   house.lens.turn(t,light)
   const screen=house.screen
   screen.visible=light
   if(!light){
     if(active&&!interacting)matinee(t)
     since=-1;last=-1;return
   }
   const watch=active&&((sx-p.x)*sin(g.view.yaw)-(sz-p.z)*cos(g.view.yaw))>.54*hypot(sx-p.x,sz-p.z)
   if(watch&&!p.grounded&&p.vy>2.49&&p.air<.149&&t-jumped>.62){
     jumped=t;hop=phase
   }
   if(frameAt!==floor(t*12)){
     frameAt=floor(t*12)
     frame(house.sheet.image.getContext('2d'),reel,phase,hop)
     house.sheet.needsUpdate=true
   }
   if(watch){
     if(since<0)since=t
     if(last>=0&&t-since>.24){
       for(const [at,id,strength] of notes)if(last<at&&phase>=at){
         const a=id==='clap'&&g.life.nearby.find(n=>n.mode==='seat'&&n.building?.id===b.id&&(n.z>b.z)===(at>22))
         g.sound(id,a?.x??sx,a?.z??sz,strength)
       }
       if(phase>=22.21&&!visited&&t-since>5.3){
         visited=true
         applause(t)
         if(t-heard<28)endCredits()
       }
     }
     last=phase
   }else {last=-1;since=-1}
 }
 return {update,offer,invite,hall,get house(){return house},get title(){return reel?.title}}
}
