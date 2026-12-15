// Student Union lending desk, second-hand clothes and the bike co-op.
// At the co-op your pin is always good, and the tools are for everyone.
import * as T from './vendor/three.module.js'
import {outfits,cast} from './actors/outfits.js'
import {faculty} from './actors/spirit.js'
import {keepsakes,keepsakeNote} from './actors/colours.js'
import {uncover} from './worklight.js'
import {together} from './food/tablemates.js'
import {turntable,spin,tools,aisle} from './workbench/grip.js'
import {bench} from './workbench/basket.js'
import {cases,sampler,crease} from './workbench/lettercase.js'
import {school,legacy} from './college/arms.js'
import {cycle} from './cycles.js'
import {clamp,smooth,mix} from './shore.js'
import {resetMotion} from './motion.js'
import {follow} from './pursuit.js'
import {subjects} from './journal.js'
import {cart} from './food/cart.js'
import {workbench} from './workbench/stand.js'
import {highStreet} from './workbench/highstreet.js'
import {job,colours as paint,badges} from './workbench/repairs.js'
const {sin,cos,PI,hypot,abs,min,max,floor,round}=Math
// Coats are loaned or mended. Department crests come with the first pin.
// The three institutions without pins keep their own visitors' books.
export function patches(pr){
 const seen=new Set(Object.keys(pr.discovered||{}).filter(k=>pr.discovered[k]).map(school))
 return Object.keys(legacy).filter(k=>k==='bell'||pr.xp?.[k]>=50||(['houses','trade','archives'].includes(k)&&seen.has(k)))
}
export const thresholds=[0,1,3,6,9,12]
export const wearable=(pr,i)=>i===0||!!pr.gear['coat'+i]||Object.values(pr.xp).filter(x=>x>=50).length>=thresholds[i]
export const workshop=[
 ['treads','Trail tyres','wild','Stronger corner grip','bike'],
 ['hub','Touring hub','pedal','Higher top speed','bike'],
 ['spring','Sprung saddle','jump','A little more air','jump'],
 ['bell','The Big Ding','music','A bright two-note bell','bell']
]
const requests=[
 'My field notes fly out on the descents. Could use a bit more tread.',
 'A longer trip round the lake tomorrow. Could you set both gears?',
 'The left side keeps sagging. Just me or the saddle?',
 'Half a bell is still a bell. Both notes would be lovely though.'
]
const outfitMood=[
 'First one’s on the house. Very scholarly.',
 'You look like you know which end of the canoe goes first.',
 'I could lose you in the pines.',
 'This one comes with its own weather system.',
 'Oh, that one comes with a stage name.',
 'I give it till November before those sleeves go grey.'
]
const bend=(g,s,candidates)=>{
 const w=g.world
 let best=null,rank=-1
 for(const [yaw,x,y,z,t] of candidates){
   const h=hypot(x-s.x,y-s.y,z-s.z)
   const l=w.boom(s.x,s.y,s.z,x,y,z,.081)
   const merit=min(l/h,1)+t*.15
   if(merit>rank){
     const k=clamp((l-.14)/h,.29,1)
     best={x:mix(s.x,x,k),y:mix(s.y,y,k),z:mix(s.z,z,k),d:k*h}
     rank=merit
   }
 }
 return best
}
export function kit(g){
 const {player:p,camera:c,view:v,profile:pr}=g
 let open=null,prev=null,temporary=null,held=-1
 function reserve(i){if(Number.isInteger(i)&&outfits[i])held=i}
 const stock=new Map(),line=highStreet(g),books=cases(g)
 function showBike(q){
  if(temporary)temporary.root.visible=false
  const id=q.paint?q.index:pr.gear.style??g.loan?.seed??0
  if(!stock.has(id)){
    const b=cycle(id)
    stock.set(id,b);g.scene.add(b.root)
  }
  temporary=stock.get(id)
  return temporary
 }
 function restore(){
  const q=open
  q.table?.stop()
  open=null
  c.clearViewOffset?.()
  g.lockCamera=false;g.noPosition=false
  if(temporary){temporary.root.visible=false;temporary=null}
  p.outfit=pr.outfit||0
  Object.assign(p,{yaw:prev.yaw,goalYaw:prev.yaw,gesture:'',gestureEnd:0})
  Object.assign(v,{yaw:prev.cam,pitch:prev.pitch,close:false})
  g.wardrobe()
  follow(g,0,true)
  if(q.done){
    if(q.line)g.bark(q.line,q.source.x,p.y+2.24,q.source.z,3.2)
    if(q.result)g.notice(q.result,3.1)
    g.fx('stars',p.x,p.y+(q.bike?.73:1.18),p.z)
  }
 }
 function fit(q){
   p.outfit=q.index
   p.mended=!!pr.gear['coat'+q.index]
 }
 function next(index){
   const q=open
   if(!q||q.task)return
   q.index=index??(q.index+1)%(q.bike?q.paint?paint.length:workshop.length:outfits.length)
   g.sound('page')
   if(q.bike)showBike(q)
   else fit(q)
   q.at=g.time
 }
 const lacquer=i=>i===0||pr.gear['lacquer'+i]||pr.xp.art>=50
 function complete(q){
   if(open!==q||q.done)return
   q.done=true
   const i=q.index
   if(q.task?.type==='crest'){
     const key=q.task.keys[q.task.index]
     pr.gear.crest=key
     q.task.company?.record('seam','Stitched on the '+(key==='bell'?'Bellwether':legacy[key][0])+' crest.')
     q.task.company?.react('grin')
     g.wardrobe();g.save()
     q.brief=null
     q.exit=1.41
     return
   }
   if(!q.bike){
     if(q.task){pr.gear['coat'+i]=true;pr.records['co-op.lastCoat']=i}
     pr.outfit=i
     q.line=q.task?'A twin for the clothesline on High Street.':outfitMood[i]
     q.result=null
   }else if(q.paint){
     pr.gear.style=i;pr.gear['lacquer'+i]=true
     g.bikes.style(i)
     q.result=paint[i]+' · co-op bicycles'
   }else{
     const [id,name,skill,effect]=workshop[i]
     q.result=pr.gear[id]?null:name+' · '+effect
     pr.gear[id]=true
     if(q.task)q.line='A bell for the clothesline. Give it a ring out on High Street.'
     if(id==='bell')g.sound('bell')
     else g.sound('chink')
   }
   g.wardrobe()
   if(!q.task){g.sound(q.bike?'borrow':'stamp');g.finish();return}
   q.task.company?.record('seam',q.bike?'Worked a shift in the co-op.':'Mended the '+outfits[i].name+' jacket together.')
   q.task.company?.react('grin')
   const data=pr.records,log=q.log,stamp=log+'.first'
   data[log]=q.round+1
   data[log+'.day']=g.day
   delete data[log+'.draft']
   const first=!pr.stamps[stamp],now=floor(g.hour+24*g.day)
   const title=q.task.name
   const skill=q.task.type==='bell'?'music':q.bike&&!q.paint?'pedal':'art'
   if(first||now>data[log+'.hour']){
     data[log+'.hour']=now
     g.award(skill,first?20:6,0,title,first?stamp:undefined)
   }else g.save()
   q.exit=1.5
   q.brief={title,stat:'✓',sub:q.paint?'Paint mixed':q.bike?'Ready for the road':'Good as new'}
 }
 function make(q,type){
   const log=q.log='co-op.'+type+(['mend','paint'].includes(type)?'.'+q.index:'')
   const count=pr.records[log]
   q.round=Number.isSafeInteger(count)&&count>0?count:0
   q.task=job(type,q.round,q.index,pr.records[log+'.draft'])
   workshopVisit(q,workbench)
 }
 function workshopVisit(q,draw){
   if(temporary)temporary.root.visible=false
   const task=q.task
   const company=together(g,q.source,task.type,q.round)
   if(company.mate.id)task.company=company
   task.workshop=bench
   task.render=draw
   q.job=tools(g,q,(n,turn)=>use(q,n,turn))
   q.brief=q.task.prompt().brief
   const s=aisle(g,q.source)
   p.yaw=Math.atan2(s.target.x-p.x,p.z-s.target.z)
   const line=!q.paint&&q.bike&&pr.gear[task.type]?requests[q.index]:task.guest
   if(!company.join(line))g.bark?.(line,s.x,p.y+1.78,s.z,2.84)
   q.table=cart(g,s,task,draw)
   g.sound('page')
 }
 function use(q,side,turn){
   if(!q.task||q.done||q!==open)return
   let e=q.task.act(side)
   if(!e)return
   if(turn&&q.task.type==='mend'){
     for(let i=1;i<turn.turns&&!e.done;i++)e=q.task.act(side)
     e.snap=turn.snap
   }
   if(e.bad){q.hint=e.say;q.until=g.time+1.854}
   else q.hint=''
   g.sound(e.sound||(e.bad?'rustle':'peg'))
   q.table?.change(e)
   const t=q.task
   t.focusX=t.type==='mend'?-.329+(t.index%2-.5)*.549:t.type==='crest'?t.positions[t.index].x:side?.46:-.46
   t.company?.react(e.bad?'think':e.done?'grin':'nod')
   if(e.done)complete(q)
   else if(!e.bad&&q.log)pr.records[q.log+'.draft']=q.task.strokes
 }
 function confirm(){
   const q=open
   if(!q||q.task)return
   const i=q.index
   if(!q.bike){
     if(q.basket||!wearable(pr,i))return make(q,'mend')
   }else if(q.paint){
     if(!lacquer(i)||pr.gear.style===i)return make(q,'paint')
   }else{
     const [id,name,skill]=workshop[i]
     if(pr.gear[id]||pr.xp[skill]<50)return make(q,id)
   }
   complete(q)
 }
 function start(s,bike=false,respray=false,basket=false){
  if(g.activity||p.mode!=='foot'||!p.grounded||g.noPosition||open)return
  const firstPatch=outfits.findIndex((out,i)=>i>0&&!pr.gear['coat'+i])
  const sel=basket?max(0,firstPatch):bike?respray?pr.gear.style||0:Math.max(0,workshop.findIndex(a=>!pr.gear[a[0]])):({union:0,sleeves:1,rec:2,wool:3}[s.building]??pr.outfit)
  const q={id:'wardrobe',source:s,at:g.time,bike,basket,paint:respray,index:sel,brief:{},exclusive:true,tabletop:true,freeze:true,noJump:true,noMove:true,noLook:true,stop:restore}
  if(!g.begin(q))return
  // When the paper map brought you here to repair a particular jacket,
  // it's already on the first hanger. You can still pick any other one.
  if(!bike&&s.building==='sleeves'&&s.kind==='outfit'&&held>=0){
    q.index=held
    held=-1
  }
  prev={yaw:p.yaw,cam:v.yaw,pitch:v.pitch,from:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov}
  open=q
  g.lockCamera=true;g.noPosition=true;v.close=bike
  const way=s.yaw+PI
  const mid=new T.Vector3(p.x,p.y+(bike?.53:.97),p.z)
  const d=bike?3.18:3.33
  const options=[0,-.65,.65,-1.37,1.37,PI]
  const cam=bend(g,mid,options.map((a,i)=>[a,p.x+d*sin(way+a),mid.y+(bike?.39:.21),p.z-d*cos(way+a),1-i*.15]))
  q.cam=cam;q.mid=mid;q.yaw=Math.atan2(cam.x-p.x,p.z-cam.z)
  Object.assign(p,{yaw:q.yaw,goalYaw:q.yaw,speed:0,turn:0,vx:0,vy:0,vz:0})
  resetMotion(g)
  if(bike)showBike(q)
  else if(s.kind==='crest'){
    q.index=pr.outfit||0
    q.task=sampler(patches(pr),pr.gear.crest||'bell')
    workshopVisit(q,crease)
  }else{
    fit(q)
    q.job=turntable(g,q,books.find(k=>k.building===s.building),next)
  }
 }
 // At the end of a repair, pull in on that very sleeve. Keep the
 // same player transforming in the room, with no second inventory model.
 function showWork(q){
   q.table?.stop();q.table=null
   q.showcase=q.task.type==='crest'?'pack':'sleeve'
   q.task=null;q.brief=null;q.exit=0
   q.applause=g.time
   q.job={mouse:true,touch(x,y,phase){if(phase==='start'&&g.activity===q)g.finish()}}
   q.from=c.position.clone();q.rot=c.quaternion.clone();q.startFov=c.fov
   v.close=false
   g.wardrobe()
 }
 function admire(q){
   const at=g.time-q.applause,u=smooth(0,.422,at)
   if(at>1.674||g.input?.action||g.input?.second){g.finish();return}
   const pack=q.showcase==='pack'
   const d=min(q.cam.d,1.6),dy=pack?1.157:1.278
   p.yaw=q.yaw+(pack?PI-.069:.469*PI)+.255*(at-.73)
   const lens=c.aspect<=1?.859:.409
   c.position.set(p.x+d*sin(q.yaw),p.y+dy+.176,p.z-d*cos(q.yaw))
   c.lookAt(p.x,p.y+dy,p.z)
   c.position.lerp(q.from,1-u)
   c.quaternion.slerp(q.rot,1-u)
   const fov=360*Math.atan(lens/d)/PI
   c.fov=mix(q.startFov,min(94,fov),u)
   c.setViewOffset(c.aspect,1,0,c.aspect<=1?.135*u:0,c.aspect,1)
   c.updateProjectionMatrix();c.updateMatrixWorld()
   uncover(g,g.hero?.root,max(.12,d-.65),u)
 }
 function before(dt){
   const q=open
   if(!q)return
   if(q.showcase){admire(q);return}
   if(q.task){
     if(q.exit){
       q.exit=max(0,q.exit-dt)
       if(q.exit<.414)q.table?.leave()
       if(q.exit===0){
         if(q.bike)g.finish()
         else showWork(q)
         return
       }
     }else q.task.advance?.(dt,id=>g.sound(id))
     q.table?.before(dt)
     return
   }
   const u=smooth(0,.31,g.time-q.since)
   const w=sin((g.time-q.at)*1.57)
   if(!q.bike)spin(q,g.input,dt)
   q.angle=q.spin??(q.bike?.38:.68)*w-.15
   const ang=q.yaw+q.angle
   if(q.bike){
    temporary.root.visible=true
    temporary.update({upgrades:pr.gear,preview:q.paint?null:workshop[q.index]?.[0],x:p.x,y:p.y+.046,z:p.z,yaw:ang+PI/2,lean:-.054,steer:.1,speed:0,wheel:0,pedal:.84,distance:1},dt,g.time)
   }else p.yaw=ang
   c.position.copy(q.cam);c.lookAt(q.mid)
   if(u<1){c.position.lerp(prev.from,1-u);c.quaternion.slerp(prev.rot,1-u)}
   const tall=c.aspect<=1
   const half=q.bike?max(tall?1.494:1,1.372/c.aspect):max(tall?2.166:1.34,.68/c.aspect)
   const fov=clamp(360*Math.atan(half/max(.55,q.cam.d))/PI,29,106)
   c.fov=mix(prev.fov,fov,u)
   c.setViewOffset?.(c.aspect,1,0,tall?.138*u:0,c.aspect,1)
   c.updateProjectionMatrix();c.updateMatrixWorld()
   uncover(g,q.bike?temporary?.root:g.hero?.root,max(.12,q.cam.d-(q.bike?1.17:.633)),u)
 }
 function offer(){
   if(open){
    const q=open,i=q.index
    if(q.showcase)return
    if(q.task){
      if(q.done)return
      const prompt=q.task.prompt()
      q.brief=prompt.brief
      if(q.hint&&g.time<q.until)q.brief.sub=q.hint
      const action=n=>({label:prompt.labels[n],icon:prompt.icons[n],run:()=>use(q,n)})
      g.offer({id:'co-op-'+q.task.type,priority:99,...action(0),secondary:q.task.keys?.length===1?null:action(1)})
      return
    }
    let label='Wear',icon='pack',alt='Next'
    if(q.bike){
     if(q.paint){
       const reuse=lacquer(i)&&pr.gear.style!==i
       label=reuse?'Paint':'Mix paint';icon='art';alt='Colour'
       const sub=pr.gear.style===i?'On your co-op bikes':reuse?'Ready in the tin':'Mix it or bring an Art pin'
       q.brief={title:paint[i],stat:(i+1)+' / '+paint.length,sub}
     }else{
       const [id,name,skill,desc,glyph]=workshop[i]
       const fitted=!!pr.gear[id],pinned=pr.xp[skill]>=50
       icon=glyph;label=fitted?'Help Mel':pinned?'Fit with pin':'Build'
       q.brief={title:name,stat:fitted?'✓':(i+1)+' / 4',sub:fitted?'Fitted · '+desc:desc+' · '+subjects[skill][0]+' pin or tools'}
     }
    }else{
     const ok=wearable(pr,i),n=thresholds[i]
     const sub=q.basket?badges[i]+' · patch work':ok?'On your rack':'Mend or bring '+n+' '+(n===1?'pin':'pins')
     if(!ok||q.basket){label='Mend';icon='art'}
     q.brief={title:outfits[i].name,stat:(i+1)+' / 6',sub}
    }
    g.offer({id:'wardrobe-next',priority:97,icon,label,run:confirm,secondary:{label:alt,icon:'arrow',run:next}})
    return
   }
   if(g.activity||p.mode!=='foot'||!p.grounded)return
   const inside=g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z)
   if(!inside)return
   for(const s of books){
     if(s.building!==inside.id||abs(s.y-p.y)>1.24)continue
     g.offer({id:s.id,x:s.x,y:s.y+1,z:s.z,r:1.139,priority:20,mark:s.target,
       label:'Crests',icon:'art',run:()=>start(s),
       secondary:s.rack?{label:'Try on',icon:'pack',run:()=>start(s.rack)}:null})
   }
   for(const s of inside.stations||[]){
    if(!['outfit','bike'].includes(s.kind))continue
    const d=hypot(p.x-s.x,p.z-s.z)
    if(d>2.61||abs(s.y-p.y)>1.82)continue
    const b=s.kind==='bike'
    g.offer({id:s.id,x:s.x,y:s.y+1,z:s.z,r:2.62,priority:16,mark:s.target,icon:b?'bike':'pack',label:b?'Workshop':'Try on',run:()=>start(s,b),
    secondary:b?{label:'Paint',icon:'art',run:()=>start(s,true,true)}:{label:'Mend',icon:'art',run:()=>start(s,false,false,true)}})
   }
 }
 // Recognition belongs to the conversation itself. No passive scans,
 // no one to seek out by name and no new menu or currency to maintain.
 function recognise(n){
   const key=p.crest||'bell',stamp='colours.'+key
   if(!n||!n.id||pr.stamps[stamp]||!Object.hasOwn(keepsakes,key)||!patches(pr).includes(key))return
   const home=faculty(n,n.actor?.appearance??(n.seed===undefined?null:cast(Math.abs(n.seed|0)%48,false)))
   if(home!==key)return
   const name=keepsakes[key]
   g.life.remember?.(n,'colours',keepsakeNote(key))
   pr.notes[stamp]=String(n.id)
   if(g.award('social',12,0,name,stamp)){
     g.wardrobe()
     g.fx('ring',p.x-.096,p.y+1.135,p.z)
     g.sound('chink',p.x,p.z,.681)
   }
 }
 return {offer,before,recognise,reserve,update:line?.update,cases:books,get active(){return open}}
}
