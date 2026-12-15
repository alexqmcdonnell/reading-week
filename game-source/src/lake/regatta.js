import * as T from '../vendor/three.module.js'
import {Yard,PI,TAU,cos,sin,atan2,hypot,abs,min,max,round,mix,clamp,distance,smooth,blend,aim,plain,colours as C} from './kit.js'
import {resetMotion} from '../motion.js'
import {record,personalBest} from './replay.js'

// Both club outings start on the water itself. All marks are still here
// on a quiet day, including the three wooden loons that got left out.
function regattaMark(col){
 const a=new Yard()
 a.section(0,0,0,col,[[-.18,.114],[-.045,.246],[.082,.247],[.26,.198],[.39,.088],[.41,.082],[.41,0]],14)
 a.post(0,.101,0,.248,.086,C.ivory,14,.23)
 a.collar(0,.041,0,.239,.024,C.coal)
 a.post(0,.38,0,.037,.532,C.pine,8,.029)
 a.stud(0,.919,0,.066,col)
 a.collar(0,.33,0,.117,.013,C.gold)
 return a.mesh('Clinker • channel mark',plain(),false)
}
function clubFlag(){
 const a=new Yard()
 a.post(0,0,0,.024,1.31,C.light,7)
 a.stud(0,1.342,0,.061,C.honey)
 a.box(.322,.921,0,.657,.69,.029,C.honey,.015,12)
 a.box(.319,1.212,0,.634,.035,.034,C.red)
 for(const s of [-1,1]){
   a.rail([.337+s*.218,.997,.014],[.337,.789,.014],.046,C.red)
   a.rail([.337+s*.218,.997,-.014],[.337,.789,-.014],.046,C.red)
 }
 return a.mesh('Flying the club swallowtail',plain(),false)
}
function woodenLoon(i){
 const a=new Yard(),lead=[C.red,C.honey,C.blue][i]
 a.oval(0,.076,0,.184,.147,.34,C.coal,13,7)
 a.oval(0,.027,-.061,.181,.109,.319,C.ivory,13,7)
 a.oval(0,.211,-.213,.119,.139,.133,C.coal,10)
 a.oval(0,.363,-.232,.129,.141,.141,0x0a3739,12)
 a.rail([0,.35,-.326],[0,.329,-.548],.053,C.gold,8,.002,true)
 a.collar(0,.261,-.212,.113,.018,C.ivory)
 a.collar(0,.219,-.212,.124,.033,lead)
 a.rail([.093,.236,-.161],[.137,.215,.018],.042,lead,7,.027,true)
 for(const s of [-1,1]){
   a.stud(s*.096,.372,-.326,.023,0xc94c31)
   a.oval(s*.127,.131,.021,.061,.103,.248,C.night,9)
   for(let k=0;k<4;k++)for(let j=0;j<2;j++){
     const z=-.065+k*.061
     a.stud(s*(.184-.011*j),.137+.038*j,z,.013,C.ivory)
   }
 }
 a.post(0,.44,-.226,.132,.055,lead,13,.126)
 a.oval(0,.491,-.227,.121,.083,.11,lead,11)
 a.stud(0,.573,-.227,.052,C.ivory)
 return a.mesh('Cedar decoy • '+['Pearl','Gord','Baby Jean'][i])
}
function currentTarget(g,q,pt){
 const old=q.target
 q.target=pt
 if(g.nav&&g.nav.id!==q.id)return
 if(old&&old===pt)return
 if(!pt){if(g.nav?.id===q.id)g.navigate(null);return}
 const marker={x:pt.x,z:pt.z,id:q.id,name:pt.name||q.title,racing:true}
 if(!old)g.navigate(marker)
 else g.nav=marker
 if(g.nav?.id===q.id)g.nav.racing=true
}
function stamp(g,q,key,tally){
 const stats=g.profile.records,keyName='tuck:'+key,prev=stats[keyName]
 const t=round((g.time-q.since)*10)/10
 const next=stats[keyName]={best:min(t,prev?.best??Infinity),finishes:1+(prev?.finishes||0)}
 if(q.pace&&t<=next.best)next.pace=q.pace
 else if(prev?.pace)next.pace=prev.pace
 const label=prev&&t<prev.best?'Personal best':q.title
 g.award('paddle',tally,0,label+' · '+t.toFixed(1)+' s',g.profile.stamps[keyName]?undefined:keyName)
 g.finish()
}
function regatta(g,boats,effects){
 const p=g.player,marks=new T.Group()
 const shadow=personalBest(g,boats)
 marks.name='Shore bird slalom'
 const pole=[regattaMark(C.red),regattaMark(C.green)],flag=clubFlag()
 const path=[[87.9,327],[98,346],[107,367],[98,386],[80,390],[69.5,375],[78,357],[75.8,337],[78,322]]
 const channels=pole.map(m=>{
   const posts=new T.InstancedMesh(m.geometry,m.material,path.length)
   posts.instanceMatrix.setUsage(T.DynamicDrawUsage)
   posts.name='Channel markers'
   posts.boundingSphere=new T.Sphere(new T.Vector3(88,.37,356),49)
   posts.receiveShadow=true
   marks.add(posts)
   return posts
 })
 const start=boats.boats[0].home
 const gates=path.map(([x,z],i)=>{
   const [a,b]=path[i-1]||[start.x,start.z],[u,v]=path[i+1]||[76,307]
   const heading=atan2(u-a,b-v),right=cos(heading),down=sin(heading),span=i===0||i===path.length-1?3.52:3.03
   const sides=pole.map((template,k)=>{
     const s=k?1:-1,f=flag.clone(),post=new T.Object3D()
     const X=x+s*span*right,Z=z+s*span*down
     f.position.set(X,.682,Z)
     post.position.set(X,0,Z)
     f.visible=false
     marks.add(f)
     return {post,f,s,channel:channels[k]}
   })
   return {x,z,heading,right,down,span,sides,name:i===path.length-1?'Last buoys':'Gate '+(i+1)}
 })
 g.scene.add(marks)
 let active=null
 function run(){
   if(g.activity||p.mode!=='canoe'||distance(p,gates[0])>25)return
   const q={id:'paddle-gates',title:'Shore bird slalom',brief:{},index:0,wakes:0,x:p.x,z:p.z,
     stop(){
       if(active!==q)return
       if(g.nav?.id===q.id)g.navigate(null)
       active=null
     }}
   if(!g.begin(q))return
   active=q
   shadow.start(q)
   currentTarget(g,q,gates[0])
   g.sound('whistle',p.x,p.z,.77)
   g.notice('Pass between the gold flags')
 }
 function check(q){
   if(p.mode!=='canoe'){g.cancel();return}
   if(q.running)record(g,q)
   if(q.splitUntil<g.time)q.brief.sub=''
   const m=gates[q.index]
   const dx=p.x-q.x,dz=p.z-q.z,x=m.x-q.x,z=m.z-q.z
   // Swept gate crossing. A missed pair is valid coming back through
   // from the other side. Recovery never requires a restart.
   const a=x*m.down-z*m.right,b=dx*m.down-dz*m.right
   const f=abs(b)>.000001?clamp(a/b):0
   const across=abs((x-dx*f)*m.right+(z-dz*f)*m.down)
   q.x=p.x;q.z=p.z
   if(abs(a-f*b)<.48&&across<m.span-.057){
     const rubbed=across>m.span-.66
     g.sound('buoy',m.x,m.z,rubbed?.48:.92)
     if(!rubbed)q.wakes++
     m.pop=1
     effects.pop(p.x,p.z,.62)
     q.index++
     if(q.index===1){
       // The first gate is a flying start. Borrowing a canoe at another
       // landing never changes the length of the timed course.
       q.since=g.time;q.running=true
       record(g,q)
     }
     shadow.split(q)
     if(q.index===gates.length){
       stamp(g,q,'slalom',53+q.wakes*4)
       return
     }
     currentTarget(g,q,gates[q.index])
   }
   q.brief.title=q.title
   q.brief.stat=q.running?(q.index+1)+' / '+gates.length+'  ·  '+(g.time-q.since).toFixed(1)+' s':'Flying start'
 }
 function update(dt){
   if(active)check(active)
   shadow.update(active,dt)
   const eye=g.camera.position
   marks.visible=distance(eye,gates[3])<(g.quality?238:166)
   if(!marks.visible)return
   for(let i=0;i<gates.length;i++){
     const m=gates[i],next=i===active?.index,ready=!g.activity&&i===0
     const lift=m.lift=blend(m.lift||0,next||ready?1:0,9,dt)
     m.pop=max(0,(m.pop||0)-dt*2.25)
     const age=g.time*2.43+i*1.69,B=sin(m.pop*PI)
     const face=atan2(eye.x-m.x,eye.z-m.z)
     for(const {post,f,s,channel} of m.sides){
       const t=age+s*1.28
       const y=post.position.y=.028*cos(t)+.24*B
       post.rotation.set(.038*sin(t),0,.067*cos(t*.49)+.11*B*s)
       post.updateMatrix()
       channel.setMatrixAt(i,post.matrix)
       f.visible=lift>.026
       if(!f.visible)continue
       f.scale.set(1+.07*sin(age+s),lift,1)
       f.position.y=.65+y
       f.rotation.set(.071*cos(t),face+.247*sin(age*1.8),-.073*cos(t))
     }
   }
   for(const channel of channels)channel.instanceMatrix.needsUpdate=true
 }
 function offer(){
   if(g.activity||p.mode!=='canoe'||distance(p,gates[0])>22.5)return
   g.offer({id:'slalom',label:'Buoy slalom',priority:26,icon:'flag',run,
     secondary:{label:'Hop out',icon:'wave',run:boats.leave}})
 }
 return {update,offer,gates}
}

function lostLoons(g,effects){
 const p=g.player,w=g.world,at={x:64,z:340.1,y:2.19}
 const loons=[[62.68,348.52],[68.75,356.09],[55.65,355.42]].map(([x,z],i)=>{
   const root=woodenLoon(i),pose={x,z}
   root.scale.setScalar(1.29)
   root.position.set(x,0,z);g.scene.add(root)
   return {root,x,z,pose,i,name:['Pearl','Gord','Baby Jean'][i],yaw:i*1.78}
 })
 const ladder={x:66.84,z:342,name:'Plunge ladder'}
 let active=null
 function settle(){
   const h=w.height(p.x,p.z)
   p.grounded=h>-.96;p.y=p.grounded?h:-1.15
   p.mode=p.grounded?'foot':'swim'
   p.vy=p.air=p.pitch=p.turn=0
   p.gesture=''
   resetMotion(g)
 }
 function begin(dive){
   if(g.activity||p.mode==='canoe'||p.mode==='seat')return
   if(dive&&distance(p,at)>6.31)return
   if(p.mode==='bike')g.dismount()
   const saved=g.noPosition
   const q={id:'lost-loons',title:'Loon patrol',brief:{},exclusive:true,freeze:dive,saved,tail:[],age:0,from:{x:p.x,z:p.z,y:p.y},
     stop(){
       if(active!==q)return
       if(q.freeze){settle();g.noPosition=saved}
       if(g.nav?.id===q.id)g.navigate(null)
       active=null
     }}
   if(!g.begin(q))return
   active=q
   if(dive){
     g.noPosition=true
     p.vx=p.vz=p.speed=p.lean=p.steer=0
     p.grounded=true;p.mode='foot';p.gesture=''
     q.run=max(0,340.18-p.z)/6.83
   }
   g.notice('Bring the three wooden loons to the ladder',3.35)
 }
 function before(dt){
   const q=active
   if(!q?.freeze)return
   q.age+=dt
   if(q.age<q.run){
     const u=q.age/q.run
     p.x=mix(q.from.x,64,u);p.z=mix(q.from.z,340.18,u)
     p.y=w.height(p.x,p.z)
     p.speed=6.83;p.run=1;p.stride=(p.stride+dt*13.27)%TAU
     p.yaw=aim(p.yaw,PI,9,dt)
     if(!q.foot||q.foot<q.age){q.foot=q.age+.245;g.sound('pier',p.x,p.z,.55)}
     return
   }
   if(!q.jumped){
     q.jumped=true
     p.grounded=false;p.gesture='cheer'
     p.run=p.speed=0
     g.sound('jump',at.x,at.z,.92)
   }
   const f=clamp((q.age-q.run)/.87),u=smooth(0,1,f)
   p.dive=f
   p.air=q.age-q.run
   p.x=q.run?64:mix(q.from.x,64,u);p.z=mix(max(q.from.z,340.18),345,f)
   p.y=mix(q.from.y,-1.15,u)+1.55*sin(PI*f)
   p.vy=(1.55*PI*cos(PI*f)+6*f*(1-f)*(-1.15-q.from.y))/.87
   p.yaw=aim(p.yaw,PI,11,dt)
   if(abs(g.input.lookX||0)+abs(g.input.lookY||0)<.001&&!q.lookup){
     g.view.yaw=aim(g.view.yaw,PI,4.6,dt)
     g.view.pitch=blend(g.view.pitch,-.265,4.7,dt)
   }else q.lookup=true
   if(f>=1){
     settle();p.vz=2.56;p.speed=2.56
     q.freeze=false
     g.noPosition=q.saved
     g.sound('splash',p.x,p.z,.94)
     effects.pop(p.x,p.z,1.14)
   }
 }
 function check(q){
   let closest,near=Infinity
   for(const b of loons){
     if(q.tail.includes(b))continue
     const gap=distance(p,b)
     if(gap<1.87&&p.mode==='swim'){
       q.tail.push(b)
       g.sound('duck',b.x,b.z,.8);effects.pop(b.x,b.z,.34)
       if(q.tail.length===3)g.life?.sayAt('host-lido','All three! Back to the ladder.')
     }else if(gap<near){closest=b;near=gap}
   }
   if(q.tail.length===3){
     if(distance(p,ladder)<3.78){
       g.life?.sayAt('host-lido','Good work. They’re terrible at roll call.')
       stamp(g,q,'loons',74)
       return
     }
     closest=ladder
   }
   if(closest)currentTarget(g,q,closest)
   q.brief.title=closest===ladder?'Back to the ladder':q.title
   q.brief.stat=q.tail.length+' / 3'
 }
 function update(dt){
   if(active&&!active.freeze)check(active)
   const t=g.time,live=active?.tail
   const near=distance(g.camera.position,ladder)<92
   for(const b of loons){
     const pos=live?.indexOf(b)??-1
     b.root.visible=near||pos>=0
     if(!b.root.visible)continue
     const k=t*.48+b.i*TAU/3
     let x=b.pose.x+.651*sin(k),z=b.pose.z+.488*cos(.87*k)
     if(pos>=0){
       const lead=pos===0?(p.mode==='swim'?p:ladder):live[pos-1]
       const d=distance(b,lead)
       const u=clamp(1-1.14/max(.001,d))
       x=b.x+(lead.x-b.x)*u;z=b.z+(lead.z-b.z)*u
     }
     const n=pos>=0?7.2:1.05
     if(hypot(x-b.x,z-b.z)>.024)b.yaw=aim(b.yaw,atan2(x-b.x,b.z-z),pos>=0?7:2,dt)
     const lastX=b.x,lastZ=b.z
     b.x=blend(b.x,x,n,dt);b.z=blend(b.z,z,n,dt)
     if(w.height(b.x,b.z)>-.05){b.x=lastX;b.z=lastZ}
     b.root.position.set(b.x,.02*cos(4*k),b.z)
     b.root.rotation.set(.04*sin(k*4),-b.yaw,.07*cos(k*5))
     if((b.next||0)<t){
       effects.ring(b.x,b.z,pos>=0?.58:.43,0,TAU,.34,.83,.041)
       b.next=t+(pos>=0?.29:1.2)
     }
   }
 }
 function offer(){
   if(g.activity)return
   if((p.mode==='foot'||p.mode==='bike')&&p.grounded&&abs(p.x-at.x)<3.01&&distance(p,at)<6.08)
     g.offer({...at,id:'plunge',label:'Cold plunge',r:5.94,icon:'wave',priority:23,run:()=>begin(true)})
   else if(p.mode==='swim'&&loons.some(b=>distance(b,p)<3.7))
     g.offer({id:'rescue',label:'Fetch',icon:'wave',priority:22,run:()=>begin(false)})
 }
 return {before,update,offer,loons}
}
export function waterClubs(g,boats,effects){
 const course=regatta(g,boats,effects),plunge=lostLoons(g,effects)
 return {course,plunge,before:plunge.before,update(dt){course.update(dt);plunge.update(dt)},offer(){course.offer();plunge.offer()}}
}
