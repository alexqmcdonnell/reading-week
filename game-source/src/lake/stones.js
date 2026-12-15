// The flat-stone club. A short sidearm swing, a little backspin and a
// generous stretch of water. Try to clear three floats in three throws.
import * as T from '../vendor/three.module.js'
import {Yard,colours as C,coords,PI,TAU,sin,cos,max,hypot,round,distance,clamp,aim,blend,mix,smooth,V,plain} from './kit.js'
import {resetMotion} from '../motion.js'
const slate=[
 {name:'Blue slate',tone:0x647da7,bounce:.543,drag:.843,spin:.62,curve:0},
 {name:'Red granite',tone:0xc45433,bounce:.484,drag:.816,spin:.57,curve:2.02},
 {name:'Lake agate',tone:0xef9e2f,bounce:.59,drag:.81,spin:.48,curve:-1.53}
]
const gravity=9.81
function roundel(a,i,x=0,y=0,z=0){
 const c=slate[i].tone
 a.oval(x,y,z,.126,.046,.103,c,10,6)
 a.at(x,y,z,[.17,.3,.04],()=>{
   a.oval(0,.008,0,.128,.009,.104,C.ivory,9,4)
   a.oval(.014,.042,0,.057,.007,.041,C.ivory,8,3)
 })
}
function stones(){
 const a=new Yard()
 // A balancing act in three local minerals.
 a.oval(0,-.04,0,.437,.151,.348,C.coal,10,5)
 for(let i=0;i<5;i++){
   const f=2.12-.24*i
   a.oval(-.083+.073*cos(i*2),.156+.122*i,0,.155*f,.076,.132*f,slate[i%3].tone,10,6)
 }
 for(let i=0;i<3;i++)roundel(a,i,.263+.046*sin(i*1.67),.082+i*.074,.125)
 a.post(-.065,.678,0,.016,.696,C.pine,7)
 a.stud(-.065,1.392,0,.043,C.honey)
 a.box(.094,1.165,0,.329,.296,.019,C.red)
 for(let k=-1;k<=1;k++)a.oval(.09+.086*k,1.11+.03*k*k,-.011,.035,.013,.018,C.ivory,7,4)
 return a.mesh('Three skips • Bellwether')
}
function tools(g){
 const root=new T.Group()
 const pieces=slate.map((m,i)=>{
   const a=new Yard()
   roundel(a,i)
   return a.mesh(m.name)
 })
 const hoops=[[-1.69,8.51,1.27],[3.21,19,1.62],[-3.31,28,1.93]].map(([u,v,r],i)=>{
   const a=new Yard()
   a.collar(0,.083,0,r,.107,C.honey,36)
   a.collar(0,.077,0,r+.135,.029,C.ivory,36)
   for(let k=0;k<8;k++){
     const t=TAU*k/8
     a.oval(sin(t)*r,.103,cos(t)*r,.137,.122,.136,k%2?C.rust:C.ivory,8,5)
   }
   const ring=a.mesh('Skimmer buoy '+(i+1),plain(),false)
   return {ring,u,v,r}
 })
 const hint=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),
   new T.MeshBasicMaterial({color:0xfff5ce,transparent:true,opacity:.87,depthWrite:false}),36)
 hint.frustumCulled=false
 hint.name='Flight dots'
 root.add(...pieces,...hoops.map(h=>h.ring),hint);root.visible=false
 g.scene.add(root)
 return {root,pieces,hoops,hint}
}
function aimBall(q,b){
 const a=slate[q.throws]
 const launch=13.7+10*q.power
 b.u=.33;b.v=.506;b.y=q.y+1.04
 b.du=sin(q.yaw)*launch;b.dv=cos(q.yaw)*launch
 b.dy=-1.31;b.curl=a.curve;b.skips=0;b.t=0
 return b
}
function flight(b,t,out){
 out.u=b.u+t*(b.du+.5*b.curl*t)
 out.v=b.v+b.dv*t
 out.y=b.y+t*(b.dy-.5*gravity*t)
 return out
}
const impact=b=>(b.dy+Math.sqrt(b.dy*b.dy+2*gravity*max(0,b.y)))/gravity
function skip(m,b,t){
 flight(b,t,b)
 b.y=0
 b.du=(b.du+b.curl*t)*m.drag
 b.dv*=m.drag
 b.dy=(gravity*t-b.dy)*m.bounce+m.spin*hypot(b.du,b.dv)/18
 b.curl*=.71
 b.skips++
 return hypot(b.du,b.dv)>5.5&&b.dy>.38
}
function mark(q,u,v,y,out){
 return out.set(q.x+u*q.c+v*q.s,y,q.z+u*q.s-v*q.c)
}
export function skipping(g,effects){
 const {player:p,world:w,camera:cam,profile:pr}=g
 const sites=w.spots.filter(a=>a.kind==='skip')
 const marker=stones()
 for(const a of sites){
   const spot=coords(a,-1.26,0,.86)
   const post=marker.clone()
   post.position.set(spot.x,w.height(spot.x,spot.z),spot.z)
   post.rotation.y=-a.yaw
   g.scene.add(post)
 }
 const pose=new T.Object3D(),eye=new T.PerspectiveCamera()
 const home=V(),aimAt=V(),pos=V(),scratch={},previewBall={}
 let active=null,back=null,gear=null
 function reset(q){
   if(active!==q)return
   active=null
   p.holdRight=p.holdLeft=null
   p.gesture='';p.lean=p.pitch=p.turn=p.speed=0
   gear.root.visible=false
   g.noPosition=q.oldSave;g.lockCamera=q.oldLock
   g.view.yaw=q.heading;g.view.pitch=-.196
   resetMotion(g)
   back={x:p.x,z:p.z,t:g.time,eye:cam.position.clone(),look:cam.quaternion.clone(),fov:cam.fov}
 }
 function begin(a){
   if(g.activity||distance(a,p)>4.6||!['foot','bike'].includes(p.mode))return
   if(p.mode==='bike')g.dismount()
   const q={id:'skips',title:'Skipping club',brief:{title:'Skipping club',stat:'Take aim'},
      x:a.x,y:w.height(a.x,a.z),z:a.z,site:a,heading:a.yaw,s:sin(a.yaw),c:cos(a.yaw),
      freeze:true,exclusive:true,yaw:0,power:.46,age:0,throws:0,skips:0,hits:0,longest:0,
      oldLock:g.lockCamera,oldSave:g.noPosition,oldEye:cam.position.clone(),look:cam.quaternion.clone(),
      from:{x:p.x,y:p.y,z:p.z,heading:p.yaw,fov:cam.fov},ball:{},phase:'aim',chase:0,lateral:0,
      r:[.41,1,-.21,1.34,-.26,.32],l:[-.34,.93,-.16,1.24],stop(){reset(q)}}
   if(!g.begin(q))return
   active=q;back=null
   gear??=tools(g)
   gear.root.visible=true
   for(const h of gear.hoops){h.hit=false;h.ring.visible=true}
   g.noPosition=g.lockCamera=true
   p.speed=p.vx=p.vz=p.vy=p.roll=p.lean=p.steer=p.pitch=p.run=p.turn=0
   p.gesture='';p.gestureEnd=0
   g.notice('Hit the rings · Aim sideways, push for distance',3.7)
   g.sound('catch',p.x,p.z,.69)
 }
 function pack(q){
   if(!q.skips){g.finish();return}
   const key='tuck:skip:'+q.site.id,records=pr.records
   const best=records[key]??={score:0,skips:0,longest:0,hoops:0,rounds:0}
   const score=q.skips+q.hits*12+(q.hits===3?15:0)
   best.score=max(score,best.score);best.skips=max(q.skips,best.skips)
   best.hoops=max(q.hits,best.hoops);best.longest=max(q.longest,best.longest);best.rounds++
   g.award('sport',round(score*.91),0,q.skips+' skips · '+q.hits+'/3 rings',q.hits===3&&!pr.stamps[key]?key:undefined)
   if(q.hits===3)g.life?.sayAt('host-'+q.site.id,'All three! So much for my record.')
   else g.notice('Longest throw · '+q.longest.toFixed(1)+' m')
   g.finish()
 }
 function air(q,dt){
   const b=q.ball
   // Solve each water crossing analytically, including the last few
   // centimetres of flight when two skips can fall inside one frame.
   b.t+=dt
   if(q.sink){
     q.sink=false
     const at=flight(b,b.t,scratch)
     mark(q,at.u,at.v,0,pos)
     effects.pop(pos.x,pos.z,.39)
     g.sound('splash',pos.x,pos.z,.65)
     q.phase='settle';q.start=q.age
     return
   }
   while(b.t>=impact(b)){
     const t=impact(b)
     b.t-=t
     const alive=skip(slate[q.throws],b,t)
     mark(q,b.u,b.v,0,pos)
     q.skips++
     for(const h of gear.hoops){
       if(h.hit||hypot(h.x-b.u,h.v-b.v)>h.r+.067)continue
       h.hit=q.age;q.hits++
       g.sound('buoy',pos.x,pos.z,.97)
       effects.ring(pos.x,pos.z,2.28,0,TAU,.93,.79,.182)
       effects.pop(pos.x,pos.z,1.03)
       g.fx?.('stars',pos.x,.36,pos.z)
     }
     effects.pop(pos.x,pos.z,.57-.032*b.skips)
     g.sound('splash',pos.x,pos.z,max(.24,.7-.03*b.skips))
     q.brief.stat=b.skips+' skips · '+q.hits+'/3 rings'
     if(!alive){
       q.phase='settle';q.start=q.age;b.t=0
       q.longest=max(q.longest,round(hypot(b.u,b.v)*10)*.1)
       return
     }
   }
 }
 function hands(q){
   const drive=q.phase==='swing'?q.age-q.start:q.phase==='aim'?0:1
   const coil=sin(PI*clamp(drive/.26))
   const release=q.phase==='aim'?0:smooth(.20,.4,drive)*(1-smooth(.52,.87,q.age-q.start))
   const follow=q.phase==='air'?smooth(0,.31,q.age-q.start)*(1-smooth(.35,.72,q.age-q.start)):0
   const r=p.holdRight=q.r,l=p.holdLeft=q.l
   r[0]=.337+.19*coil-.31*follow
   r[1]=1.04+.092*coil+.27*follow
   r[2]=-.25+.43*coil-.26*release
   l[2]=-.19-.23*coil+.25*release
   p.lean=.19*coil-.24*release
 }
 function before(dt){
   const q=active
   if(!q)return
   q.age+=dt
   const t=smooth(0,.48,q.age)
   p.x=mix(q.from.x,q.x,t);p.y=mix(q.from.y,q.y,t);p.z=mix(q.from.z,q.z,t)
   if(q.phase==='aim'){
     const u=g.input
     q.yaw=clamp(q.yaw+(u.x||0)*dt*.498+(u.lookX||0)*.51,-.37,.37)
     q.power=clamp(q.power+(u.z||0)*dt*.714)
     q.brief.title=slate[q.throws].name+'  '+(q.throws+1)+'/3'
     q.brief.stat=q.skips+' skips · '+q.hits+'/3 rings'
   }
   const flight=q.phase==='air'
   if(q.phase==='swing'&&q.age-q.start>.4){
     q.phase='air';q.start=q.age
     aimBall(q,q.ball)
     g.sound('toss',p.x,p.z,.88)
   }else if(flight)air(q,dt)
   else if(q.phase==='settle'&&q.age-q.start>.73){
     if(++q.throws===slate.length){pack(q);return}
     q.phase='aim';q.yaw=0
     g.sound('chink',p.x,p.z,.59)
   }
   hands(q)
   p.yaw=aim(p.yaw,q.heading+q.yaw-.061,11,dt)
   p.speed=(1-t)*3
   p.stride+=p.speed*dt*TAU*.41
   const fired=q.phase==='air'||q.phase==='settle'
   const chase=fired&&!(q.phase==='settle'&&q.age-q.start>.32&&q.throws<2)
   const b=flightOrHand(q)
   const k=chase?4.67:7.1
   q.chase=blend(q.chase,chase?b.v:0,k,dt)
   q.lateral=blend(q.lateral,chase?b.u:0,k,dt)
   const far=smooth(0,12,q.chase),phone=cam.aspect<.72
   const gaze=clamp(q.yaw*(phone?2.75:9),-2.11,2.11)*(1-far)
   mark(q,(1-far)*(phone?.09:1.47)+q.lateral,q.chase-(phone?6.43:3.91),q.y+4.33-far*1.33,home)
   mark(q,gaze+q.lateral,q.chase+mix(9,4.02,far),.024,aimAt)
   eye.position.copy(home);eye.lookAt(aimAt)
   const f=smooth(0,.77,q.age)
   cam.position.lerpVectors(q.oldEye,home,f)
   cam.quaternion.slerpQuaternions(q.look,eye.quaternion,f)
   cam.fov=mix(q.from.fov,phone?64.7:53.37,f)
   cam.updateProjectionMatrix()
 }
 function flightOrHand(q){
   if(q.phase==='air'||q.phase==='settle')return flight(q.ball,q.ball.t,scratch)
   scratch.u=scratch.v=scratch.y=0;return scratch
 }
 function preview(q){
   const {hint}=gear
   hint.visible=q.phase==='aim'
   if(!hint.visible)return
   // The first few splashes are forecast with the same equations as
   // the real stone. The last part of the curve is yours to discover.
   const b=aimBall(q,previewBall)
   let count=0
   for(let j=0;j<4;j++){
     const t=impact(b),n=9-j
     for(let i=1;i<=n;i++){
       const h=flight(b,t*i/n,scratch)
       mark(q,h.u,h.v,max(.083,h.y),pose.position)
       const r=i===n?.203+.034*cos(q.age*7):.057+.016*j
       pose.scale.set(r,i===n?.046:r,r)
       pose.updateMatrix();hint.setMatrixAt(count++,pose.matrix)
     }
     if(!skip(slate[q.throws],b,t))break
   }
   hint.count=count;hint.instanceMatrix.needsUpdate=true
 }
 function update(){
   if(back){
     const f=smooth(0,.77,g.time-back.t)
     if(f>=1||distance(back,p)>5||g.lockCamera){back=null;return}
     cam.position.lerpVectors(back.eye,cam.position,f)
     cam.quaternion.slerpQuaternions(back.look,cam.quaternion,f)
     cam.updateMatrixWorld()
   }
   const q=active
   if(!q)return
   preview(q)
   const flying=q.phase==='air'
   gear.pieces.forEach((piece,i)=>{
     piece.visible=i===q.throws&&q.phase!=='settle'
     if(!piece.visible)return
     if(flying){
       const b=flightOrHand(q)
       mark(q,b.u,b.v,b.y+.043,piece.position)
       piece.rotation.set(.06*cos(q.age*61),q.age*17,.12*sin(q.age*22))
       piece.scale.setScalar(1.52)
     }else{
       const hand=coords(p,q.r[0],q.r[1],q.r[2])
       piece.position.copy(hand);piece.rotation.set(.07,q.age,.15)
       piece.scale.setScalar(.78)
     }
   })
   for(const h of gear.hoops){
     const t=h.hit?clamp((q.age-h.hit)/.65):0
     const r=h.ring
     r.visible=t<1
     if(!r.visible)continue
     h.x=h.u+.21*sin(q.age*.64+h.v)
     mark(q,h.x,h.v,.029*sin(q.age*2.04+h.v)+.71*sin(PI*t),r.position)
     r.scale.setScalar(1-smooth(.35,1,t));r.rotation.y=q.age*.24
   }
 }
 function offer(){
   const q=active
   if(q&&g.activity===q){
     const label=q.phase==='swing'?'Hold':q.phase==='air'?'Sink':q.phase==='settle'?'Next':'Throw'
     g.offer({id:'skimmer',label,icon:'disc',priority:99,
       run(){
         if(active!==q)return
         if(q.phase==='air')q.sink=true
         else if(q.phase==='settle')q.start-=.75
         else if(q.phase==='swing')q.phase='aim'
         else if(q.age>.41){q.phase='swing';q.start=q.age}
       },
       secondary:{label:'Pack up',icon:'stop',run:g.cancel}})
     return
   }
   if(g.activity||!p.grounded||!['foot','bike'].includes(p.mode))return
   for(const a of sites)if(distance(a,p)<4.1)g.offer({id:'skip:'+a.id,label:'Skip',icon:'disc',priority:23,
     x:a.x,y:a.y+1.1,z:a.z,r:4.02,run:()=>begin(a)})
 }
 return {before,update,offer,get active(){return active}}
}
