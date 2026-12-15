// Fly fishing. Move the painted fly in the water until a fish follows.
// Lead it gently back over the mesh and send it home.
import * as T from '../vendor/three.module.js'
import {Yard,colours as C,PI,TAU,sin,cos,atan2,abs,max,hypot,round,floor,distance,clamp,aim,blend,mix,smooth,rng,yawDelta,V} from './kit.js'
import {lures} from './clubhouse.js'
import {resetMotion} from '../motion.js'

const fishBook=[
 ['Yellow perch',0x66722d,0xffbf39,0xe87826,24,39],
 ['Brook trout',0x2f5f51,0x9fa966,0xf88649,32,49],
 ['Lake whitefish',0x41666d,0xb4c7c1,0x819796,31,52],
 ['Lake trout',0x324438,0x87917d,0xd0d8b5,44,63],
 ['Coaster brook trout',0x1c6351,0xf98436,0xd8321f,58,76]
]
const models=[]
export function trout(index){
 if(models[index])return models[index].clone()
 const [,back,flank,fin]=fishBook[index],a=new Yard()
 a.oval(0,0,-.028,.099,.111,.319,flank,14,9)
 a.oval(0,.058,-.028,.079,.071,.301,back,12,8)
 a.oval(0,-.055,-.063,.081,.063,.246,C.ivory,10,7)
 a.oval(0,.012,-.271,.076,.067,.113,back,9,6)
 a.oval(0,.006,.23,.062,.071,.111,flank,9,5)
 for(const s of [-1,1]){
   a.stud(s*.054,.055,-.29,.021,C.honey,8)
   a.stud(s*.056,.071,-.29,.013,C.coal,7)
   a.at(s*.087,-.011,-.107,[.17,s*.63,.127],()=>a.oval(0,0,.052,.031,.011,.089,fin,8))
   a.rail([s*.017,.026,.26],[s*.061,.057,.471],.041,fin,8,.013,true)
   if(index===0)for(let j=0;j<5;j++){
     const z=-.139+j*.071
     a.rail([s*.023,.126,z],[s*.093,.048,z+.026],.015,back,5,.002)
   }
   else if(index===4){
     // The lake-run brook trout has white fin edges, vermiculations
     // along its back and bright blue haloes around the red spots.
     a.rail([s*.11,-.015,-.105],[s*.161,-.028,-.011],.009,C.milk,6,.005,true)
     for(let j=0;j<7;j++){
       const z=-.18+.055*j
       const u=cos(j*2.84)
       const x=.095-.45*z*z,y=.034+.018*u
       a.stud(s*x,y,z,.014,0x2a70ac,6)
       a.stud(s*(x+.009),y+.003,z,.009,0xe63924,5)
       a.rail([s*.059,.109-.64*z*z,z-.024],[s*.024,.129-.64*z*z,z+.008],.007,C.rope,5)
     }
   }else for(let k=0;k<2;k++)for(let j=0;j<7;j++){
     const z=-.187+.052*j+.031*k
     a.stud(s*(.042+.027*k),.115-.027*k-z*z*.661,z,index===1?.011:.008,j%2?C.rope:fin,5)
   }
 }
 a.rail([0,.108,-.07],[0,.171,.021],.034,back,7,.01)
 models[index]=a.mesh(fishBook[index][0])
 return models[index].clone()
}
function gear(g){
 const kit=new T.Group()
 kit.name='Ticket for a trout'
 const raw=lures.map(({ink})=>{
   const a=new Yard()
   a.post(0,-.028,0,.054,.262,C.ivory,9,.036)
   a.oval(0,.063,0,.103,.107,.104,ink,11)
   a.collar(0,.043,0,.091,.018,C.honey,12)
   a.post(0,.189,0,.046,.068,C.red)
   const cork=a.mesh('Painted cork')
   cork.scale.setScalar(1.25)
   return cork
 })
 function tied(style){
   const {body=C.red,head=C.honey,tail=C.foam}=style
   const index=lures.length
   const key=[body,head,tail].join(',')
   if(raw[index]?.userData.pattern===key)return index
   if(raw[index]){
     kit.remove(raw[index])
     raw[index].geometry.dispose()
   }
   const a=new Yard()
   a.oval(0,.049,.023,.104,.092,.171,body,14,8)
   a.oval(0,.066,-.125,.084,.081,.09,head,13,7)
   for(const s of [-1,1]){
     a.stud(.068*s,.089,-.147,.025,C.milk)
     a.stud(.082*s,.103,-.15,.014,C.coal)
     a.at(.055*s,.117,.018,[-.256,s*.586,0],()=>a.oval(0,.021,.068,.058,.021,.116,tail,10))
     a.rail([0,.079,.089],[.102*s,.117,.259],.037,tail,7,.005)
   }
   for(let k=0;k<3;k++)a.at(0,.049,k*.041-.009,[PI*.5,0,0],()=>a.collar(0,0,0,.102-k*.004,.009,C.gold,12))
   const custom=a.mesh('Hand-tied fly')
   custom.userData.pattern=key;custom.scale.setScalar(1.26)
   kit.add(custom)
   raw[index]=custom
   return index
 }
 const n=new Yard()
 n.collar(0,.066,0,.828,.052,C.honey,36)
 n.collar(0,.069,0,.772,.022,C.ivory,36)
 for(let i=-5;i<=5;i++){
   const x=i*.131,z=Math.sqrt(.602-x*x)
   n.rail([x,.039,z],[x,.039,-z],.005,C.rope,4)
   n.rail([z,.042,x],[-z,.042,x],.005,C.rope,4)
 }
 const net=n.mesh('Landing net')
 const shoal=fishBook.map((_,i)=>({id:i,root:trout(i)}))
 const positions=new T.BufferAttribute(new Float32Array(19*3),3)
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',positions)
 const line=new T.Line(geom,new T.LineBasicMaterial({color:C.ivory,transparent:true,opacity:.87,depthWrite:false}))
 line.frustumCulled=false
 const base=V()
 function cord(end){
   if(g.hero?.prop?.visible)g.hero.prop.localToWorld(base.set(.29,.511,-1.55))
   else base.set(g.player.x,g.player.y+1.41,g.player.z)
   const arc=.39+.037*base.distanceTo(end)
   for(let i=0;i<19;i++){
     const t=i/18
     positions.setXYZ(i,mix(base.x,end.x,t),max(.043,mix(base.y,end.y,t)+.24*t-arc*sin(PI*t)),mix(base.z,end.z,t))
   }
   positions.needsUpdate=true
 }
 kit.add(...raw,net,...shoal.map(f=>f.root),line)
 kit.visible=false
 g.scene.add(kit)
 return {kit,raw,shoal,cord,net,line,tied}
}

export function angling(g,effects,boats){
 const {player:p,world:w,camera:cam,profile:pr}=g
 const points=[{x:45,z:348.01,yaw:PI,name:'Horseshoe Pier'},{x:247,z:455.48,yaw:3.36,name:'Skipper School'}]
 let active=null,tackle=null,back=null,last=null,cached
 const tmp=V(),aimAt=V(),home=V()
 const eye=new T.PerspectiveCamera(53,1,.066,1500)
 function point(q,u,v,y,pos){
   return pos.set(q.x+q.c*u+q.s*v,y,q.z+q.s*u-q.c*v)
 }
 // Open casts work from either club pier, an unoccupied strand of
 // shoreline or the middle of the lake in any borrowed canoe.
 function water(x,z,yaw){
   const c=cos(yaw),s=sin(yaw)
   for(const v of [2.55,5.5,8.2,11.7]){
     for(const u of [0,-4.21,4.21]){
       if(w.height(x+c*u+s*v,z+s*u-c*v)>-.085)return false
     }
   }
   return true
 }
 function bank(){
   if(last&&last.mode===p.mode&&distance(p,last)<.47&&abs(yawDelta(last.yaw-p.yaw))<.31)return cached
   last={x:p.x,z:p.z,yaw:p.yaw,mode:p.mode}
   cached=null
   const canoe=p.mode==='canoe'
   if(!canoe&&(!p.grounded||p.y>1.46||p.y<-.44||w.shore(p.x,p.z)>6))return
   for(let k=0;k<=12;k++){
     const yaw=p.yaw+(k%2?1:-1)*Math.ceil(k/2)*PI/6
     if(water(p.x,p.z,yaw)){
       cached={x:p.x,z:p.z,yaw,name:canoe?'Canoe fishing':'Shore fishing'}
       return cached
     }
   }
 }
 function release(q){
   if(active!==q)return
   active=null
   g.lockCamera=q.oldLock;g.noPosition=q.oldSave
   p.angling=false;p.gesture='';p.turn=p.pitch=p.lean=0
   resetMotion(g)
   tackle.kit.visible=false
   back={t:g.time,pos:cam.position.clone(),rot:cam.quaternion.clone(),x:p.x,z:p.z}
 }
 function begin(a){
   if(g.activity||distance(a,p)>6.1||!['bike','foot','canoe'].includes(p.mode))return
   if(p.mode==='bike')g.dismount()
   const q={id:'fish',title:a.name,freeze:true,exclusive:true,brief:{title:a.name,stat:'Cast'},
     x:a.x,z:a.z,s:sin(a.yaw),c:cos(a.yaw),yaw:a.yaw,y:p.mode==='canoe'?0:w.height(a.x,a.z),age:0,
     oldLock:g.lockCamera,oldSave:g.noPosition,oldEye:cam.position.clone(),look:cam.quaternion.clone(),
     start:{x:p.x,z:p.z,y:p.y,fov:cam.fov},lift:0,reel:0,
     fly:(pr.gear.fly|0)%3||0,boat:p.mode==='canoe',beat:0,
     u:0,v:6.9,du:0,dv:0,last:0,pete:!!g.friends?.is?.('pete'),moved:false,
     seed:rng(g.day*1731+round(g.time)),stop(){release(q)}}
   if(!g.begin(q))return
   active=q;back=null
   g.lockCamera=g.noPosition=true
   p.vx=p.vz=p.vy=p.speed=p.run=p.turn=p.lean=p.pitch=p.paddle=0
   p.angling=true;p.gesture='fish';p.gestureEnd=0
   tackle??=gear(g)
   const pattern=g.friends?.fly?.()
   q.lure=lures[q.fly]||lures[0]
   if(pattern){
     q.lure={...q.lure,...pattern}
     q.fly=tackle.tied(pattern)
   }
   tackle.kit.visible=true;tackle.line.visible=true
   tackle.raw.forEach((c,i)=>c.visible=i===q.fly)
   for(const f of tackle.shoal){
     f.root.visible=f.id!==4||q.pete
     if(!f.root.visible)continue
     f.phase=q.seed()*TAU;f.speed=.531+.218*q.seed();f.jump=-1
     f.u=(f.id%2?1:-1)*(1+q.seed());f.v=5.82+(f.id<2?0:2.4)
     if(f.id===4){f.u=0;f.v=10.28}
     f.yaw=q.seed()*TAU
     f.model=.89+q.seed()*.26
   }
   g.view.yaw=a.yaw;g.view.pitch=-.247
   g.notice('Move the fly near a fish',2.4)
   if(q.pete)g.friends?.say?.('pete','That flash of orange in the deep end? A coaster.')
   g.sound('cast',a.x,a.z,.91)
 }
 function guide(q,dt){
   const rod=q.lure,inpt=g.input,binding=!!q.follow
   const x=clamp(inpt.x||0,-1,1),z=clamp(inpt.z||0,-1,1)
   const energy=1/max(1,hypot(x,z))
   if(abs(x)+abs(z)>.13||q.reeling)q.moved=true
   const wiggle=q.age*(1.95+(q.follow?.id||0)*.164)
   const drag=binding?(1-rod.drag):1
   const surge=binding?.93+.41*sin(wiggle*.775):0
   const river=binding?1.46*sin(wiggle)*q.width*.25+.38*cos(.684*wiggle):0
   const draw=q.reeling?2.69:0
   q.du=blend(q.du,river+x*energy*4.76*drag,8.3,dt)
   q.dv=blend(q.dv,surge+z*energy*4.76*drag-draw,8.3,dt)
   q.u=clamp(q.u+q.du*dt,-q.width,q.width)
   q.v=clamp(q.v+q.dv*dt,q.boat?2.89:2.32,11.37)
   if(binding&&q.dv<-.23){
     if(q.reel<q.age){
       q.reel=q.age+.53
       g.sound('reel',p.x,p.z,.77)
     }
   }
   const d=hypot(q.u,q.v-q.net)
   if(binding&&d<.72){
     q.show=.001
     q.reeling=false
     const f=q.follow
     const [name,,,,lo,hi]=fishBook[f.id]
     q.length=lo+floor(clamp((f.model-.89)/.26)*(hi+1-lo))
     q.brief.title=name;q.brief.stat=q.length+' cm'
     tackle.line.visible=tackle.raw[q.fly].visible=false
     effects.pop(q.x+q.s*q.net,q.z-q.c*q.net,.94)
     g.sound('fish',p.x,p.z,.87)
   }
 }
 function fish(q,dt){
   const u=q.u,v=q.v,age=q.age
   const shoal=tackle.shoal
   for(const f of shoal){
     if(!f.root.visible)continue
     const phase=f.phase+age*f.speed,side=(f.id%2?1:-1)
     let x=side*(q.pete?.771+.187*cos(phase):.53+.4*cos(phase))*q.width
     let y=.018,z=(f.id>=2?9.43:5.31)+1.35*sin(phase)
     if(f.id===4){x=.211*q.width*sin(phase);z=10.16+.68*cos(phase)}
     // Pete's coaster swims down a colder central channel. Give the
     // player a fair chance at that fish even on a narrow screen.
     const gap=hypot(u-f.u,v-f.v)
     const channel=!q.pete||f.id===4||side*u>.37*q.width
     const interest=!q.follow&&gap<q.lure.range&&q.moved&&channel
     if(interest){
       x=u;z=v
       if(gap<.526){
         q.follow=f
         q.brief.stat='Lead it to the net'
         effects.pop(q.x+q.c*u+q.s*v,q.z+q.s*u-q.c*v,.49)
         g.sound('splash',p.x,p.z,.55)
       }
     }
     const hooked=f===q.follow
     if(hooked){
       x=q.show?0:u;z=q.show?q.net:v+.077
       y=.056+.036*cos(q.age*16)
     }
     const scale=f.model*(hooked?1.37:1.13)*(f.id===4?1.31:1)
     const from=f.root.position
     const k=hooked?13:interest?4.1:.92
     const heading=atan2(x-f.u,z-f.v)
     if(hypot(x-f.u,z-f.v)>.014)f.yaw=aim(f.yaw,heading,k*2,dt)
     f.u=blend(f.u,x,k,dt);f.v=blend(f.v,z,k,dt)
     let leap=0
     if(hooked&&q.show){
       const t=clamp(q.show/1.31)
       leap=sin(t*PI)
       y+=1.41*leap
       f.v+=.27*leap*dt
     }
     f.root.scale.setScalar(scale*(1+.25*leap))
     point(q,f.u,f.v,y,from)
     const showYaw=f.yaw+yawDelta(PI/2-f.yaw)*smooth(.08,.75,leap)
     f.root.rotation.set(.047*cos(phase*6)-.21*leap,-q.yaw-showYaw+.147*sin(phase*(hooked?16:9)),.14*sin(phase*3)+.54*leap,'YXZ')
     if(f.jump<age&&!q.show){
       f.jump=age+(hooked?.32:.86)
       effects.ring(from.x,from.z,hooked?.773:.519,0,TAU,.426,.9,.05)
     }
   }
 }
 function complete(q){
   const records=pr.records,key='tuck:fish',f=q.follow
   const book=records[key]??={count:0,best:{}}
   const [name]=fishBook[f.id]
   const previous=book.best[name]||0
   book.count++
   book.best[name]=max(q.length,previous)
   pr.bag.fishToken=(pr.bag.fishToken||0)+1
   if(f.id===4){
     g.friends?.remember?.('pete','coaster')
     g.friends?.say?.('pete','Back she goes. That fish has a better commute than I do.')
   }
   const discovery='tuck:fish:'+f.id
   const title=name+' · '+q.length+' cm'
   g.award('wild',previous?19:42,0,title,pr.stamps[discovery]?undefined:discovery)
   g.notice('Released · free lunch at Off The Hook',3.5)
   effects.pop(q.x+q.s*q.net,q.z-q.c*q.net,.72)
   g.finish()
 }
 function before(dt){
   const q=active
   if(!q)return
   const t=q.age+=dt
   const a=smooth(0,.61,t),f=smooth(0,.86,t)
   p.x=mix(q.start.x,q.x,a);p.y=mix(q.start.y,q.y,a);p.z=mix(q.start.z,q.z,a)
   if(!q.boat){
     p.speed=(1-a)*3
     p.stride+=p.speed*dt*TAU*.41
   }
   p.yaw=aim(p.yaw,q.yaw,11,dt)
   p.gesture='fish';p.angling=true
   q.width=clamp(4.011*cam.aspect,1.48,4.33)
   q.net=q.boat?3.3:2.64
   if(t>1.02&&!q.show)guide(q,dt)
   if(q.show){
     q.show+=dt
     if(q.show>1.38){complete(q);return}
   }else if(t>1.02&&!q.follow){
     q.brief.stat='Move the fly'
     q.brief.title=q.lure.name
   }
   // Give the player a view of the coloured fly, the shoal and their
   // landing net at once. The fish comes close only for the release.
   const watch=q.show?smooth(.01,.76,q.show):0
   const near=q.boat?4.18:3.67
   point(q,.35, -near+2.25*watch,q.y+6.93-4.12*watch,home)
   point(q,0,5.31-2.54*watch,.05+watch*.61,aimAt)
   eye.position.copy(home);eye.lookAt(aimAt)
   cam.position.lerpVectors(q.oldEye,home,f)
   cam.quaternion.slerpQuaternions(q.look,eye.quaternion,f)
   cam.fov=mix(q.start.fov,55.1+3.61*(cam.aspect<.8),f)
   cam.updateProjectionMatrix()
 }
 function update(dt){
   if(back){
     const f=smooth(0,.58,g.time-back.t)
     if(f>=1||g.lockCamera||distance(back,p)>6){back=null;return}
     cam.position.lerpVectors(back.pos,cam.position,f)
     cam.quaternion.slerpQuaternions(back.rot,cam.quaternion,f)
     cam.updateMatrixWorld()
   }
   const q=active
   if(!q)return
   const cork=tackle.raw[q.fly]
   const t=smooth(.18,1.02,q.age)
   const y=.074+.043*sin(q.age*7.9)+.024*sin(q.age*14.93)
   point(q,q.u,mix(.54,q.v,t),mix(p.y+1.21,y,t)+2.044*sin(PI*t),cork.position)
   cork.rotation.z=.13*sin(q.age*7.1)+q.du*.078
   point(q,0,q.net,0,tackle.net.position)
   if(t===1&&!q.landed){
     q.landed=true
     g.sound('splash',p.x,p.z,.4)
     effects.pop(cork.position.x,cork.position.z,.38)
   }
   if(q.beat<q.age&&!q.show&&t===1){
     effects.ring(cork.position.x,cork.position.z,.421,0,TAU,.65,.77,.052)
     q.beat=q.age+.39
   }
   tackle.cord(cork.position)
   fish(q,dt)
 }
 function offer(){
   const q=active
   if(q&&g.activity===q){
     if(q.show)return
     g.offer({id:'fly:reel',label:q.reeling?'Give slack':'Reel in',icon:'fish',priority:99,
       run(){if(active===q){q.reeling=!q.reeling;g.sound('reel',p.x,p.z,.79)}},
       secondary:{label:'Pack up',icon:'stop',run:g.cancel}})
     return
   }
   if(g.activity||p.speed>11||p.mode==='seat'||p.mode==='swim')return
   if(p.mode!=='canoe')for(const a of points){
     if(distance(a,p)>5.56)continue
     // At Skipper School the canoe can float within a few steps of
     // the fishing spot. Keep both choices even while wading.
     const loaner=boats.nearby?.()||g.lake?.sails?.access?.()
     const cast={id:'club:'+a.name,x:a.x,z:a.z,y:w.height(a.x,a.z)+1.25,r:5.5,
       label:'Fly fishing',icon:'fish',priority:26,run:()=>begin(a)}
     const ready=loaner?.icon==='sail'&&p.x<44.135
     if(loaner&&(ready||distance(loaner,p)+.18<distance(a,p)))g.offer({...loaner,r:7.45,priority:26,secondary:cast})
     else g.offer({...cast,secondary:loaner})
     return
   }
   // The posted club stations count even on a run along the pier. Away
   // from one, wait for the angler to slow and choose a spot by the bank.
   if(p.mode==='bike'||p.speed>3.81)return
   const a=bank()
   if(!a)return
   const canoe=p.mode==='canoe'
   g.offer({id:'fly:cast',label:'Fly fishing',icon:'fish',priority:canoe?14:6,run:()=>begin(a),
     secondary:canoe?{label:'Hop out',icon:'wave',run:boats.leave}:null})
 }
 return {before,update,offer,get active(){return active}}
}
