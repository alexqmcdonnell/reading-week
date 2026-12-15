// Lunch on the Rocks. The last thing on the turntable goes home with
// the person who passed the other two. The neighbours have opinions.
import * as T from '../vendor/three.module.js'
import {Yard,Boards,colours as C,coords,PI,TAU,sin,cos,abs,min,max,round,distance,clamp,aim,blend,mix,smooth,V} from './kit.js'
import {resetMotion} from '../motion.js'
const recipes=[
 {key:'tart',name:'Butter tart',verb:'Pass tart',tone:C.blue,want:'Butter tart, please. With or without the raisins.'},
 {key:'cider',name:'Apple cider',verb:'Pass cider',tone:C.rust,want:'Apple cider, please. My hands are frozen.'},
 {key:'picnic',name:'Honey slice',verb:'Pass slice',tone:C.spruce,want:'I’ll have that apple slice with the honey.'}
]
const guests=[
 {id:'potluck-left',name:'Maëlle Fortin',role:'School of Applied Brunch',dialogue:'Go on, sit with us. You’re in charge of the turntable.'},
 {id:'potluck-right',name:'Tim Guo',role:'Outdoor kitchen',dialogue:'We staked out the best table. It’s been ours since April.'}
]
const STEP=TAU/3,Y=.813
function bench(a){
 for(const s of [-1,1]){
   a.box(s*.207,.157,0,.077,.57,.29,C.green)
   a.box(s*.208,.362,0,.118,.109,.31,C.light)
 }
 for(const s of [-1,1])a.box(0,.434,.088*s,.789,.068,.164,C.pine,.024)
 a.box(0,.267,0,.483,.123,.053,C.green)
 for(const s of [-1,1])a.stud(s*.216,.467,.098,.013,C.gold)
}
function table(g,o){
 const a=new Yard()
 // Gingham on spruce. Attach the cloth in the wind with a few old
 // tent toggles and tuck a spare mug under the thermos handle.
 a.post(0,-.48,0,.178,.922,C.spruce,12,.253)
 a.post(0,.4,0,.224,.237,C.green,12,.619)
 a.post(0,.628,0,.915,.112,C.pine,40)
 a.collar(0,.698,0,.899,.032,C.oak,42)
 a.post(0,.742,0,.887,.009,C.light,40)
 const cloth=new Boards(),n=18,r=.814,step=r*2/n
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const x=i*step-r,z=j*step-r,X=x+step,Z=z+step
   if((x+.5*step)**2+(z+.5*step)**2>.825**2)continue
   const h=.753
   const col=[0xffefda,0xe59c89,0xb33c37][(i&1)+(j&1)]
   cloth.quad([x,h,z],[x,h,Z],[X,h,Z],[X,h,z],col)
 }
 for(let i=0;i<3;i++){
   const angle=i*STEP
   a.at(sin(angle)*1.112,0,cos(angle)*1.112,[0,angle,0],()=>bench(a))
   a.stud(sin(angle)*.813,.761,cos(angle)*.813,.022,C.honey)
   for(const side of [-1,1]){
     const t=angle+side*.122
     a.rail([sin(t)*.88,.714,cos(t)*.88],[sin(t)*1.176,.321,cos(t)*1.176],.034,C.gold)
   }
 }
 a.post(0,.754,0,.316,.042,C.coal)
 a.at(.11,.753,-.742,[0,-.27,0],()=>{
   a.post(0,0,0,.069,.297,C.red,12)
   a.post(0,.259,0,.072,.077,C.ivory,12,.051)
   a.post(0,.331,0,.054,.047,C.coal,10)
   a.collar(0,.041,0,.067,.009,C.gold)
   a.at(0,.187,0,[0,PI/2,0],()=>a.ring(0,0,.064,.064,.014,C.red,12,5))
 })
 a.post(-.118,.76,-.715,.065,.082,C.ivory,11)
 a.post(-.118,.842,-.715,.059,.004,C.oak)
 a.collar(-.118,.841,-.715,.061,.007,C.red)
 for(const m of [a.mesh('Lunch on the Rocks'),cloth.mesh('Gingham')]){
   m.position.set(o.x,o.y,o.z);m.rotation.y=-o.yaw
   g.scene.add(m)
 }
}
function lazySusan(){
 const a=new Yard()
 a.post(0,Y-.026,0,.656,.036,C.oak,38)
 a.post(0,Y+.008,0,.611,.006,C.light,36)
 a.collar(0,Y-.002,0,.644,.017,C.gold,36)
 a.collar(0,Y+.014,0,.269,.008,C.pine,24)
 a.collar(0,Y+.011,0,.162,.011,C.ivory,18)
 for(let i=0;i<3;i++){
   a.at(0,Y+.002,0,[0,i*STEP,0],()=>{
     a.box(0,.009,.224,.029,.007,.144,C.gold)
     a.stud(0,.031,.214,.023,C.ivory)
     a.rail([0,.008,.597],[0,.061,.687],.019,C.spruce)
     a.stud(0,.048,.687,.037,C.spruce)
   })
 }
 return a.mesh('Pass the butter tarts')
}
function serving(i){
 const a=new Yard(),dish=recipes[i]
 a.post(0,.012,0,.132,.034,dish.tone,18,.174)
 a.post(0,.046,0,.163,.013,C.ivory,18)
 a.collar(0,.051,0,.172,.019,dish.tone,18)
 if(i===0){
   for(let j=0;j<3;j++){
     a.at(.077*sin(j*STEP),.054,.077*cos(j*STEP),[0,j*.54,0],()=>{
       a.post(0,0,0,.059,.053,0xe1a04a,11,.079)
       for(let k=0;k<11;k++)a.stud(sin(k*TAU/11)*.066,.051,cos(k*TAU/11)*.066,.015,0xfcc37a,6)
       a.post(0,.052,0,.061,.013,0xa45023,12)
       for(let k=0;k<4;k++)a.oval(-.031+k*.023,.067,.016*cos(k*2),.013,.005,.009,C.tar,6,3)
     })
   }
 }else if(i===1){
   a.post(0,.052,0,.092,.173,dish.tone,14,.112)
   a.post(0,.222,0,.102,.005,0x8c4119,14)
   a.collar(0,.227,0,.109,.01,C.ivory)
   a.collar(0,.111,0,.103,.022,C.red)
   a.rail([0,.192,.042],[.053,.349,.034],.014,C.oak,7,.016,true)
   a.at(.104,.147,0,[0,PI/2,0],()=>a.ring(0,0,0,.064,.014,dish.tone,12,6))
   a.oval(-.049,.235,-.043,.043,.012,.042,0xffb438,9)
 }else{
   for(let k=-1;k<=1;k++){
     a.oval(k*.081,.104-.015*k,0,.052,.061,.129,C.red,10)
     a.oval(k*.081,.119-.015*k,-.003,.051,.064,.121,C.ivory,10)
     a.rail([k*.081-.02,.151-.015*k,-.09],[k*.081+.018,.174-.015*k,.064],.019,0xe69517,7,.011)
     a.stud(k*.081,.182-.015*k,.033,.023,C.honey)
   }
   a.at(.043,.147,.079,[0,-.514,.69],()=>a.oval(0,.037,0,.023,.07,.016,0x508246,7))
 }
 return a.mesh(dish.name)
}
export function picnic(g){
 const {world:w,profile:pr,player:p,camera:cam}=g
 const spot=w.spots.find(s=>s.id==='supper')
 const o=coords(spot,0,0,-1.857)
 o.y=w.height(o.x,o.z)+.118;o.yaw=spot.yaw
 const seats=[0,-STEP,STEP].map(t=>({...coords(o,sin(t)*1.112,0,cos(t)*1.112),yaw:o.yaw-t}))
 const home=seats[0],key='tuck:potluck',records=pr.records
 const root=new T.Group()
 let tableReady=false,tray,plates=[]
 w.disc(o.x,o.z,.849,o.y-.59,o.y+.78,'picnic')
 for(let i=0;i<2;i++){
   const seat=seats[i+1]
   w.lifeSlots.push({...guests[i],...seat,seat:true,pose:'talk'})
 }
 root.position.set(o.x,o.y,o.z);root.rotation.y=-o.yaw
 root.name='Lazy Susan'
 g.scene.add(root)
 let active=null,angle=0,back=null
 const eye=new T.PerspectiveCamera(),aimAt=V()
 function cue(i,text,pose='wave',duration=3.64){
   const id=guests[i].id,n=g.life?.locals?.find(n=>n.id==='local-'+id)
   if(n){
     g.life.sayAt(id,text)
     n.response=pose;n.gestureUntil=g.time+duration
   }else{
     const s=seats[i+1]
     g.bark?.(text,s.x,s.y+1.43,s.z)
   }
 }
 function stand(q){
   if(active!==q)return
   active=null
   p.mode='foot';p.gesture='';p.seatHeight=undefined
   p.holdRight=p.holdLeft=null
   p.grounded=true;p.speed=p.pitch=p.turn=p.lean=p.vx=p.vy=p.vz=0
   Object.assign(p,coords(o,0,0,1.986));p.y=w.height(p.x,p.z)
   p.yaw=g.view.yaw=o.yaw;g.view.pitch=-.218
   g.noPosition=q.oldSave;g.lockCamera=q.oldLock
   resetMotion(g)
   g.sound('rustle',p.x,p.z,.47)
   back={x:p.x,z:p.z,t:g.time,eye:cam.position.clone(),look:cam.quaternion.clone()}
 }
 function begin(){
   if(g.activity||distance(p,o)>4.2||!['foot','bike'].includes(p.mode))return
   if(p.mode==='bike')g.dismount()
   const seed=(g.day+1)%3
   const q={id:'potluck',title:spot.name,exclusive:true,freeze:true,age:0,spin:0,guest:0,pass:null,
     eat:records[key]?.day===g.day,
     asks:[(seed+1)%3,seed,(seed+2)%3],given:[0,0,0],
     oldLock:g.lockCamera,oldSave:g.noPosition,oldEye:cam.position.clone(),look:cam.quaternion.clone(),
     from:{x:p.x,y:p.y,z:p.z,fov:cam.fov},hand:[.29,.887,-.421,1.07,.23,.171],stop(){stand(q)}}
   if(!g.begin(q))return
   active=q;back=null
   p.pitch=p.turn=p.lean=p.vx=p.vy=p.vz=p.run=p.speed=0
   p.gesture='';p.gestureEnd=0
   g.lockCamera=g.noPosition=true
   g.sound('rustle',p.x,p.z,.69)
   if(!q.eat)g.notice('Turn the tray left or right · Pass the dish',3.5)
 }
 function request(q){
   const i=q.guest
   if(i>=2)return
   const d=recipes[q.asks[i]]
   q.brief={title:guests[i].name.split(' ')[0],stat:d.name}
   cue(i,d.want)
 }
 function present(q){
   if(active!==q||q.pass||q.age<.44||q.guest>=2)return
   const j=q.chosen
   if(q.given[j])return
   q.pass={t:0,index:j,correct:j===q.asks[q.guest],start:angle+STEP*j}
   g.sound('chink',p.x,p.z,.64)
 }
 function wrap(q){
   // Award only once each island day. You can always sit and chat,
   // or eat any unwrapped item from your own pack, on the same day.
   const meal=recipes[q.asks[2]],old=records[key]
   if(old?.day!==g.day){
     records[key]={day:g.day,count:(old?.count||0)+1,dish:meal.key}
     g.pantry?.grant?.(meal.key,1)
     g.award('social',34,0,'Lunch on the Rocks',pr.stamps[key]?undefined:key)
     g.notice(meal.name+' · packed for the trail',3.25)
   }
   cue(1,'Take the last one. We’re all thinking it.','cheer',1.32)
   q.eat=true;q.brief=null;q.packed=q.age
   p.holdRight=null;p.gesture='wave';p.gestureEnd=g.time+1.24
   g.sound('rustle',p.x,p.z,.85)
 }
 function challenge(q,dt){
   if(q.age-dt<.78&&q.age>=.78)request(q)
   if(q.guest>=2){
     if(q.age>q.closed+1.07)wrap(q)
     return
   }
   const u=g.input,force=abs(u.x||0)>.16?u.x:u.z||0
   if(!q.pass){
     if(abs(force)<.17)q.press=0
     else if(!q.press||q.press<q.age){
       q.spin+=Math.sign(force);q.press=q.age+.69
       g.sound('chink',p.x,p.z,.33)
     }
     q.swipe=(q.swipe||0)+(u.lookX||0)
     if(abs(q.swipe)>.36){q.spin+=Math.sign(q.swipe);q.swipe=0}
   }
   // Select the plate nearest you. A moving hand always turns the
   // wooden platter itself, including its marquetry and handles.
   const at=round(q.spin)
   q.chosen=(((-at)%3)+3)%3
   angle=blend(angle,at*STEP,10.2,dt)
   p.holdRight=q.hand
   q.hand[0]=.192+.118*sin(angle*2)
   q.hand[1]=.88
   q.hand[2]=-.412+.042*cos(angle*3)
   const pass=q.pass
   if(!pass)return
   const t=pass.t+=dt
   const slide=sin(PI*clamp(t/.73))
   q.hand[1]+=.087*slide;q.hand[2]-=.084*slide
   if(t>.49&&!pass.answered){
     pass.answered=true
     if(pass.correct){
       cue(q.guest,q.guest?'Now that’s a lunch.':'Right on. Thank you!',pass.index===1?'sip':'eat',1.8)
       g.sound(pass.index===1?'drink':'eat',p.x,p.z,.81)
     }else{
       cue(q.guest,'Oh, that one’s yours, bud.','point',1.04)
       g.sound('chink',p.x,p.z,.56)
     }
   }
   if(t>1.13){
     if(pass.correct){
       q.given[pass.index]=q.guest+1
       q.guest++
       q.closed=q.age
     }
     q.pass=null;request(q)
   }
 }
 function before(dt){
   const q=active
   if(!q)return
   q.age+=dt
   const t=smooth(0,.55,q.age)
   p.x=mix(q.from.x,home.x,t);p.y=mix(q.from.y,home.y,t);p.z=mix(q.from.z,home.z,t)
   p.yaw=aim(p.yaw,home.yaw,11,dt)
   if(q.age>.28){
     p.mode='seat';p.seatHeight=.47+.3*(1-smooth(.28,.59,q.age))
   }
   if(!q.eat)challenge(q,dt)
   const phone=cam.aspect<.79
   const sit=q.eat?smooth(0,1.2,q.age-(q.packed??0)):0
   const a=coords(o,mix(.02,.984,sit),mix(2.73,1.71,sit),mix(phone?4.41:2.04,phone?5.58:3.244,sit))
   const b=coords(o,0,mix(.92,1.09,sit),-.204)
   eye.position.copy(a);eye.lookAt(aimAt.copy(b))
   const f=smooth(0,.79,q.age)
   cam.position.lerpVectors(q.oldEye,eye.position,f)
   cam.quaternion.slerpQuaternions(q.look,eye.quaternion,f)
   cam.fov=mix(q.from.fov,phone?55:52,f);cam.updateProjectionMatrix()
 }
 function update(){
   if(back){
     const f=smooth(0,.51,g.time-back.t)
     if(f>=1||distance(back,p)>4||g.lockCamera)back=null
     else{
       cam.position.lerpVectors(back.eye,cam.position,f)
       cam.quaternion.slerpQuaternions(back.look,cam.quaternion,f)
       cam.updateMatrixWorld()
     }
   }
   const q=active
   const d=distance(cam.position,o)
   if(!tableReady&&d<175){table(g,o);tableReady=true}
   if(!tray&&d<107){tray=lazySusan();root.add(tray)}
   while(d<91&&plates.length<recipes.length){
     const plate=serving(plates.length)
     plates.push(plate);root.add(plate)
     if(d>=61)break
   }
   root.visible=d<61
   if(!root.visible)return
   if(!q)angle=.067*sin(g.time*.36)
   tray.rotation.y=angle
   for(let i=0;i<3;i++){
     const plate=plates[i],given=q?.given[i]||0,t=angle+STEP*i
     const flying=q?.pass?.index===i?q.pass:null
     const recipient=given||(flying?q.guest+1:0)
     const path=recipient===1?-STEP:STEP
     const u=flying?flying.correct?smooth(0,.55,flying.t):sin(PI*clamp(flying.t/1.08)):given?1:0
     const a=flying?flying.start:t
     const x=mix(.393*sin(a),.785*sin(path),u)
     const z=mix(.393*cos(a),.727*cos(path),u)
     const y=Y+.011-.066*u+.237*sin(PI*u)
     plate.position.set(x,y,z);plate.rotation.y=t
     const picked=q&&!q.eat&&!q.pass&&q.chosen===i
     const pack=q?.packed&&!given?smooth(0,.78,q.age-q.packed):0
     if(picked)plate.position.y+=.067+.018*cos(q.age*6)
     if(pack){
       plate.position.z=mix(z,1.043,pack)
       plate.position.x=mix(x,-.065,pack)
       plate.position.y+=.35*sin(pack*PI)
     }
     plate.visible=pack<1
     plate.scale.setScalar((picked?1.151:1)*(1-pack))
   }
 }
 function offer(){
   const q=active
   if(q&&g.activity===q){
     const stop={label:'Stand',icon:'foot',run:g.cancel}
     if(q.eat){
       const k=pr.quick,item=g.pantry?.foods?.[k]
       const pack=item&&!item.raw&&g.pantry.quantity(k)>0
       const eat=pack?{label:(item.drink?'Drink ':'Eat ')+item.short,icon:item.icon,run:()=>g.pantry.use(k)}:null
       g.offer({id:'potluck:eat',priority:99,...(eat||stop),secondary:eat?stop:null})
       return
     }
     if(q.pass||q.guest>=2){
       g.offer({id:'potluck:wave',priority:99,label:'Cheers',icon:'wave',run(){
         p.gesture='wave';p.gestureEnd=g.time+.97;g.sound('laugh',p.x,p.z,.49)
       },secondary:stop})
       return
     }
     const d=recipes[q.chosen]
     if(!d||q.given[q.chosen])g.offer({id:'potluck:turn',label:'Turn',icon:'disc',run:()=>{q.spin++},priority:99,secondary:stop})
     else g.offer({id:'potluck:pass',label:d.verb,icon:d.key==='cider'?'cup':'food',run:()=>present(q),priority:99,secondary:stop})
     return
   }
   if(g.activity||distance(o,p)>4.2||!p.grounded||!['foot','bike'].includes(p.mode))return
   g.offer({id:'potluck',label:records[key]?.day===g.day?'Sit for lunch':'Share lunch',priority:22,icon:'food',
     x:o.x,z:o.z,y:o.y+1.07,r:3.34,run:begin})
 }
 return {before,update,offer,get active(){return active}}
}
