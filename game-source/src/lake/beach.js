// Indian summer reading. The last parasols are still out on both
// beaches. Current loans and the campus paper travel down to shore.
import * as T from '../vendor/three.module.js'
import {Yard,Boards,painted,colours as C,coords,PI,TAU,sin,cos,abs,min,max,round,floor,distance,hypot,clamp,aim,blend,mix,smooth,V,rng,plain} from './kit.js'
import {loanBooks,body,relief,bindings} from '../clubs/pages.js'
import {resetMotion} from '../motion.js'
const dispatches=[
 ['SEASON EXTENDED','If you can see the beach, it’s beach weather. Lifeguards have been asked to clarify whether this includes snow.'],
 ['BREAKING','Campus ferry passes water test. A second, longer test is scheduled to leave from Pier 1 shortly.'],
 ['LOST & FOUND','Missing since August. One canoe, green, last seen returning itself to the Field Station. No questions asked.'],
 ['WEATHER','A 60% chance of an excellent reading week. The remaining 40% went for a swim before class.'],
 ['EDITORIAL','Lake studies should count for credit. Signed, the six of us who live at Horseshoe Pier.'],
 ['CLASSIFIEDS','For sale. One dry towel. Never used, except once. Ask for Gord at the Cold Plunge Club.'],
 ['RETRACTION','Yesterday we said every gull on the island was named Keith. The one at the ferry terminal is called Louise.']
]
function setup(g,a,i){
 const sign=i?1:-1,n=coords(a,sign*6.32,0,3.85)
 n.y=g.world.height(n.x,n.z);n.yaw=a.yaw-sign*.188
 return {...n,a,sign}
}
function decorate(g,n,i){
 const {sign,a}=n,h=(x,z)=>g.world.height(x,z)
 const red=i?C.sea:C.rust,pop=i?C.blue:C.red
 const frame=new Yard(),cloth=new Boards()
 const at=(x,z)=>{
   const b=coords(n,x,0,z)
   return h(b.x,b.z)-n.y
 }
 for(const s of [-1,1]){
   frame.rail([s*.279,-.09,.214],[s*.279,.452,-.329],.025,C.pine)
   frame.rail([s*.279,-.071,-.316],[s*.279,.411,.224],.025,C.light)
   frame.rail([s*.279,.316,.079],[s*.279,.979,.412],.029,C.pine)
   frame.stud(s*.302,.226,-.062,.024,C.gold)
   frame.stud(s*.302,.401,.116,.023,C.gold)
 }
 frame.rail([-.317,.421,-.31],[.317,.421,-.31],.029,C.light)
 frame.rail([-.317,.944,.396],[.317,.944,.396],.029,C.pine)
 for(let j=0;j<9;j++){
   const x=-.25+j*.0556,X=x+.0556
   const tint=j%2?C.ivory:pop
   cloth.quad([x,.424,-.321],[x,.357,.137],[X,.357,.137],[X,.424,-.321],tint)
   cloth.quad([x,.357,.137],[x,.943,.393],[X,.943,.393],[X,.357,.137],tint)
 }
 // The spokes carry stitched alternating canvas panels. A low point
 // between every pair of ribs makes each panel visibly scalloped.
 const shadeX=.92*sign,shadeZ=.492,m=10
 frame.post(shadeX,-.1,shadeZ,.037,2.88,C.pine,9)
 frame.stud(shadeX,2.81,shadeZ,.092,C.honey)
 frame.post(shadeX,1.42,shadeZ,.046,.167,C.silver,8)
 const point=(s,r,y)=>[shadeX+sin(s)*1.71*r,y+.132*cos(s)*r,shadeZ+cos(s)*1.71*r]
 for(let k=0;k<m;k++){
   const u=TAU*k/m
   frame.rail([shadeX,2.562,shadeZ],point(u,1,2.147),.013,C.rope)
   frame.rail([shadeX,1.911,shadeZ],point(u,.5,2.378),.015,C.pine,6)
   frame.stud(...point(u,1,2.147),.036,C.ivory)
   for(let j=0;j<5;j++){
     const s=u+TAU*j/50,t=u+TAU*(j+1)/50
     const colour=k%2?red:C.ivory,shade=k%2?pop:C.rope
     const r=2.2-.053*sin(PI*j/5),R=2.2-.053*sin(PI*(j+1)/5)
     cloth.quad(point(s,0,2.744),point(t,0,2.744),point(t,.56,2.535),point(s,.56,2.535),colour)
     cloth.quad(point(s,.56,2.535),point(t,.56,2.535),point(t,1,R),point(s,1,r),colour)
     cloth.quad(point(s,1,r),point(t,1,R),point(t,1,R-.118),point(s,1,r-.118),shade)
     cloth.quad(point(s,1,r-.118),point(t,1,R-.118),point(t,1,R-.146),point(s,1,r-.146),C.ivory)
   }
 }
 // Rolled woollen towel, canvas bag, offset sandals, thermos, sunhat.
 frame.at(shadeX,at(shadeX,shadeZ),shadeZ,[0,0,0],()=>{
   frame.oval(.205,.191,.016,.215,.185,.126,C.spruce,11)
   frame.oval(.206,.329,.014,.171,.046,.087,C.coal,10)
   frame.rail([.35,.111,-.049],[.081,.431,-.036],.093,C.ivory,10,.074,true)
   frame.rail([.294,.212,-.046],[.203,.294,-.04],.091,pop,10,.09,true)
   frame.pipe([[.094,.314,.084],[.124,.486,.123],[.247,.493,.118],[.293,.325,.08]],.014,C.rope)
 })
 for(let j=0;j<2;j++){
   const x=-.46-.131*j,z=-.344+.133*j
   frame.at(x,at(x,z)+.018,z,[0,.606-.45*j,0],()=>{
     frame.oval(0,0,0,.061,.019,.137,pop,9)
     frame.pipe([[-.051,.016,.014],[0,.058,-.031],[.053,.012,.034]],.011,C.ivory,5)
     frame.rail([0,.048,-.031],[0,.014,-.098],.009,C.ivory,5)
   })
 }
 const cx=sign*-1.389
 const mat=(x,z)=>[cx+x,at(cx+x,z)+.027,z]
 for(let j=0;j<12;j++)for(let k=0;k<4;k++){
   const x=-.474+.237*k,X=x+.237,z=-1.49+j*.145,Z=z+.145
   cloth.quad(mat(x,z),mat(x,Z),mat(X,Z),mat(X,z),[C.ivory,C.honey,C.honey,C.ivory,pop,red][j%6])
 }
 frame.at(cx,at(cx,-.026)+.024,-.026,[0,.443,0],()=>{
   frame.oval(0,.026,0,.263,.021,.247,C.rope,17)
   frame.oval(0,.069,0,.142,.097,.138,C.honey,14)
   frame.collar(0,.079,0,.142,.012,C.red)
   frame.post(.221,.021,-.312,.051,.239,C.blue,10)
   frame.post(.221,.239,-.312,.05,.056,C.silver)
 })
 const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const shelter=new T.Group()
 shelter.name='Last day of summer'
 shelter.add(frame.mesh('Ash sling chair',plain()),cloth.mesh('Canvas parasol',mt,true))
 shelter.position.set(n.x,n.y,n.z);shelter.rotation.y=-n.yaw
 g.scene.add(shelter)
 // Drift line on the far side of the volley area.
 const trunk=new Yard(),local=coords(a,-sign*8.1,0,1.39)
 const rand=rng('drift'+i)
 for(let j=0;j<6;j++){
   const x=rand()*3-1.5,z=rand()*.76
   const p=coords(a,x,0,z),y=h(local.x+p.x-a.x,local.z+p.z-a.z)
   trunk.rail([x,y+.05,z],[x+.79+.81*rand(),y+.09,z+.51*rand()],.053+rand()*.068,j%3?0x97806d:0xbf9b77,7,.044,true)
   trunk.rail([x+.21,y+.081,z],[x+.481,y+.26,z-.37*rand()],.044,C.oak,6,.032,true)
 }
 for(let j=0;j<19;j++){
   const x=rand()*5-2,z=rand()*1.45-.71,p=coords(a,x,0,z)
   const y=h(local.x+p.x-a.x,local.z+p.z-a.z)
   trunk.oval(x,y+.012,z,.033+rand()*.167,.036*rand()+.035,.038+rand()*.104,j%3?C.silver:C.night,7,4)
 }
 const drift=trunk.mesh('Storm gifts',plain(),false)
 drift.position.set(local.x,0,local.z);drift.rotation.y=-a.yaw
 g.scene.add(drift)
 n.shelter=shelter;n.drift=drift
}
function edition(g){
 const p=g.profile
 const book=loanBooks.find(b=>b.place===p.notes.book)
 const id=(g.day+4)%dispatches.length
 const [heading,copy]=dispatches[id]
 return book?{title:book.name,author:book.by,text:book.line,mark:'BELLWETHER LIBRARY',n:loanBooks.indexOf(book)}:
 {title:'The Daily Loon',author:heading,text:copy,mark:'CAMPUS EDITION   /   DAY '+g.day,n:id}
}
function page(d){
 const map=painted(680,896,(c,w,h)=>{
   c.fillStyle='#ffefc8';c.fillRect(0,0,w,h)
   const colour=bindings[d.n%bindings.length],ink='#113c3b'
   const rand=rng(d.mark)
   for(let j=0;j<1650;j++){
     c.fillStyle=j%3?'rgba(142,65,31,.097)':'rgba(244,180,127,.22)'
     c.fillRect(rand()*w,rand()*h,.4+rand()*7,rand()*2+1)
   }
   c.fillStyle=colour;c.fillRect(27,27,w-54,52)
   c.fillStyle='#fff0df';c.font='bold 26px Graduate, Georgia';c.textAlign='center'
   c.fillText(d.mark,w/2,62,w-79)
   c.fillStyle=ink;c.font='74px Yellowtail, Georgia'
   c.fillText(d.title,w/2,162,w-106)
   c.fillStyle=colour;c.font='bold 31px Barlow, sans-serif'
   c.fillText(d.author,w/2,213,w-88)
   relief(c,54,248,572,211,d.n)
   c.textAlign='left'
   body(c,d.text,54,533,573,49,'38px Barlow, sans-serif',ink)
   c.strokeStyle=colour;c.lineWidth=4;c.beginPath();c.moveTo(54,831);c.lineTo(626,831);c.stroke()
   c.fillStyle=colour;c.font='22px Graduate, Georgia';c.textAlign='center'
   c.fillText('BELLWETHER  •  ONTARIO',342,865)
 })
 const p=new T.Mesh(new T.PlaneGeometry(.68,.896),new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}))
 p.name=d.title
 p.visible=false
 return p
}
function ballModel(){
 const R=.281,c=new Yard()
 const bands=[C.rust,C.ivory,C.honey,C.ivory,C.blue,C.ivory,C.sea,C.ivory]
 for(let j=0;j<8;j++)for(let k=0;k<4;k++)for(let i=0;i<=13;i++){
   const theta=PI*i/13,base=c.v.length/3
   for(let s=0;s<2;s++){
     const phi=(j+(k+s)/4)*PI/4
     const x=sin(theta)*sin(phi),z=sin(theta)*cos(phi),y=-cos(theta)
     c.pt(x*R,y*R,z*R,x,y,z,bands[j])
   }
   if(i)c.index.push(base-2,base-1,base,base-1,base+1,base)
 }
 c.post(0,.273,0,.067,.018,C.red,10)
 c.post(0,-.285,0,.057,.017,C.blue,10)
 return c.mesh('Beach ball')
}
function volleyball(g,s,effects,model){
 const w=g.world,p=g.player
 const spot=coords(s.a,-4.87*s.sign,0,3.45)
 const b={...spot,vx:0,vz:0,vy:0,air:false,volley:0,next:0,contact:0,returning:0,waiting:false}
 b.y=w.height(b.x,b.z)+.281
 const cast='host-'+s.a.id
 let friend
 const tmp=V(),axis=V()
 const shadow=new T.Mesh(new T.CircleGeometry(.261,13),new T.MeshBasicMaterial({color:0x1b2936,transparent:true,opacity:.24,depthWrite:false}))
 shadow.rotation.x=-PI/2
 g.scene.add(model,shadow)
 function pass(a){
   const d=distance(b,a)
   const flight=clamp(d*.093+.51,.64,1.72)
   b.vx=(a.x-b.x)/flight;b.vz=(a.z-b.z)/flight
   b.vy=(a.y+.87-b.y+5.4*flight*flight)/flight
   b.air=true
   b.next=g.time+flight
 }
 function volley(npc=false){
   if(g.activity||distance(b,p)>3.17||b.returning>0)return
   const t=g.time
   b.contact=t+.24
   p.gesture='hands';p.gestureEnd=t+.43
   if(npc&&friend&&distance(b,friend)<15.8){
     pass(friend);b.waiting=true
   }else{
     const yaw=g.view.yaw
     b.vx=sin(yaw)*7.28;b.vz=-cos(yaw)*7.28
     b.vy=6.4+4.6*clamp(g.view.pitch,-.55,.75)
     b.air=true;b.waiting=false
   }
   g.sound('bounce',b.x,b.z,.87)
 }
 function update(dt,near){
   const t=g.time
   model.visible=shadow.visible=near
   if(!near)return
   friend??=g.life?.locals?.find(n=>n.id==='local-'+cast)
   if(b.returning>0&&t>b.returning){
     b.returning=0
     if(friend){
       pass(distance(b,p)<18?p:spot);b.waiting=false
       g.sound('bounce',b.x,b.z,.76)
       friend.response='wave';friend.gestureUntil=t+.74
     }
   }
   const d=distance(p,b)
   if(t>b.contact&&!b.waiting&&d<.73&&b.y>p.y-.21&&b.y<p.y+1.74&&!g.activity&&p.speed>.35){
     b.vx=(b.x-p.x)*2.64+p.vx*.72;b.vz=(b.z-p.z)*2.64+p.vz*.72
     b.vy=min(5.17,p.speed*.58+1.6)
     b.air=true;b.contact=t+.38
     g.sound('bounce',b.x,b.z,.47)
   }
   if(b.air&&!b.returning){
     const radius=distance(spot,b)
     if(!b.waiting&&radius>10.6){
       const pull=min(8,(radius-10.6)*1.27)
       b.vx+=(spot.x-b.x)*pull*dt/radius;b.vz+=(spot.z-b.z)*pull*dt/radius
     }
     b.x+=b.vx*dt;b.z+=b.vz*dt
     b.y+=dt*(b.vy-5.4*dt);b.vy-=10.8*dt
     if(b.waiting&&t>=b.next&&friend){
       b.returning=t+.43;b.vx=b.vz=b.vy=0
       b.x=friend.x+.32*sin(friend.yaw);b.z=friend.z-.32*cos(friend.yaw);b.y=friend.y+.966
       b.volley++;friend.response='hands';friend.gestureUntil=b.returning
       if(b.volley===1)g.life?.sayAt?.(cast,'Heads up!')
       g.sound('catch',b.x,b.z,.66)
     }
     const h=w.height(b.x,b.z),land=max(h,0)+.281
     if(!b.waiting&&b.y<land){
       b.y=land
       const wet=h<0,speed=-b.vy
       b.vy=speed*(wet?.347:.589)
       if(speed>1.74){
         if(wet)effects.pop(b.x,b.z,.303)
         g.sound(wet?'splash':'bounce',b.x,b.z,clamp(speed*.08,.1,.66))
       }
       b.vx*=.83;b.vz*=.83
       if(wet||radius>10){
         const drift=wet?2.31:1.19
         b.vx=(spot.x-b.x)*drift/max(.1,radius);b.vz=(spot.z-b.z)*drift/max(.1,radius)
       }else if(b.vy<.31&&hypot(b.vx,b.vz)<.36){b.air=false;b.vx=b.vz=b.vy=0}
     }
   }
   const speed=hypot(b.vx,b.vz)
   if(speed>.01){
     axis.set(b.vz,0,-b.vx).normalize()
     model.rotateOnWorldAxis(axis,dt*speed*1.49)
   }
   const h=max(w.height(b.x,b.z),0)
   model.position.copy(tmp.set(b.x,b.y,b.z))
   shadow.position.set(b.x,h+.023,b.z)
   shadow.material.opacity=.31/(1+max(0,b.y-h))
 }
 function offer(){
   if(g.activity||p.mode==='seat'||b.returning>0||distance(p,b)>2.52||b.y-p.y>2.36)return
   const second=friend&&distance(b,friend)<15.8?{label:'Pass to '+friend.name.split(' ')[0],icon:'ball',run:()=>volley(true)}:null
   g.offer({id:'volley:'+s.a.id,x:b.x,y:b.y,z:b.z,r:2.48,priority:19,label:'Volley',icon:'ball',run:()=>volley(false),secondary:second})
 }
 return {update,offer,b}
}

export function beaches(g,effects){
 const {world:w,player:p,camera:cam,profile:pr}=g
 const sites=w.spots.filter(a=>a.kind==='skip').map((a,i)=>setup(g,a,i))
 const model=ballModel()
 const games=sites.map(s=>volleyball(g,s,effects,model.clone()))
 let active=null,leaf=null,jacket=''
 const view=V()
 function stand(q){
   if(active!==q)return
   g.noPosition=q.previous
   p.mode='foot';p.pitch=p.lean=p.run=p.turn=p.speed=p.vx=p.vy=p.vz=0
   p.grounded=true
   p.seatHeight=undefined;p.gesture=''
   Object.assign(p,coords(q.site,0,0,-.801))
   p.y=w.height(p.x,p.z)
   resetMotion(g)
   if(leaf)leaf.visible=false
   active=null
 }
 function read(q){
   const d=edition(g)
   if(jacket!==d.title+d.mark){
     if(leaf){
       g.scene.remove(leaf)
       leaf.geometry.dispose();leaf.material.map?.dispose();leaf.material.dispose()
     }
     jacket=d.title+d.mark;leaf=page(d)
     g.scene.add(leaf)
   }
   q.read=!q.read
   p.gesture=q.read?'read':''
   g.sound(q.read?'page':'book',p.x,p.z,.63)
   if(q.read){
     const k='tuck:reading:'+q.site.a.id
     pr.records[k]=d.title
     if(!pr.stamps[k])g.award('art',16,0,'Lake reader',k)
   }
 }
 function sit(s){
   if(active||g.activity||distance(s,p)>3.65)return
   if(p.mode==='bike')g.dismount()
   const q={id:'last-summer',title:'One more chapter',previous:g.noPosition,freeze:true,exclusive:true,
     site:s,age:0,read:false,lift:0,from:{x:p.x,y:p.y,z:p.z},stop(){stand(q)}}
   if(!g.begin(q))return
   g.noPosition=true;active=q
   p.vx=p.vy=p.vz=p.run=p.lean=p.pitch=0
   p.gesture='';p.gestureEnd=0
   g.sound('rustle',p.x,p.z,.73)
 }
 function before(dt){
   const q=active
   if(!q)return
   const s=q.site,t=smooth(0,.5,q.age+=dt),u=g.input
   p.x=mix(q.from.x,s.x,t);p.y=mix(q.from.y,s.y,t);p.z=mix(q.from.z,s.z,t)
   p.yaw=aim(p.yaw,s.yaw,13,dt);p.speed=3*(1-t)
   if(q.age>.14){p.mode='seat';p.seatHeight=.396+.32*(1-smooth(0,.44,q.age-.14))}
   if(abs(u.lookX||0)+abs(u.lookY||0)>.004)q.look=true
   if(!q.look){g.view.yaw=aim(g.view.yaw,s.yaw,7,dt);g.view.pitch=blend(g.view.pitch,-.121,6,dt)}
   if(q.age>.69&&(u.jump||hypot(u.x||0,u.z||0)>.47))g.cancel()
 }
 function update(dt){
   const q=active
   sites.forEach((s,i)=>{
     const d=distance(cam.position,s)
     if(!s.shelter&&d<172)decorate(g,s,i)
     if(s.shelter){s.shelter.visible=d<147;s.drift.visible=d<74}
     games[i].update(dt,d<89)
   })
   if(!q||!leaf)return
   const t=q.lift=blend(q.lift,q.read?1:0,10.4,dt)
   leaf.visible=t>.013
   if(!leaf.visible)return
   const size=Math.tan(cam.fov*PI/360)*1.93*min(1.2,cam.aspect*1.42)
   leaf.position.copy(cam.position).add(view.set(0,-.79*(1-t),-1.291).applyQuaternion(cam.quaternion))
   leaf.quaternion.copy(cam.quaternion)
   leaf.rotateX(.99*(1-t));leaf.rotateZ(.024*sin(q.age*.63)-.16*(1-t))
   leaf.scale.setScalar(t*size)
 }
 function offer(){
   const q=active
   if(q){
     const label=q.read?'Close':'Read'
     return g.offer({id:'day:chair',label,icon:'book',priority:99,run:()=>read(q),
       secondary:{label:'Stand',icon:'foot',run:g.cancel}})
   }
   if(g.activity)return
   for(const game of games)game.offer()
   if(!p.grounded||!['foot','bike'].includes(p.mode))return
   for(const s of sites)if(distance(s,p)<3.39)g.offer({id:'chair:'+s.a.id,label:'By the lake',icon:'seat',priority:17,
     x:s.x,y:s.y+1,z:s.z,r:3.23,run:()=>sit(s)})
 }
 return {before,update,offer,sites,games,get active(){return active}}
}
