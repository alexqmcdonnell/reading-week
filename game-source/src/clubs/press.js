import {clamp,smooth,mix,rng} from '../shore.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
import {loon} from '../insignia.js'
import {body,relief,folio} from './pages.js'
const {sin,cos,abs,min,max,PI,round,hypot,atan}=Math
const tones=[['#ffc241','#cf4633','#143b42'],['#8bdace','#316ea3','#242648'],['#f3af6c','#db456a','#572146'],['#c5c46c','#288878','#203933']]
// Three spot inks. Each separation is a hand-drawn cut of the same poster.
// Before an impression, two registration marks must coincide on the press.
function mark(c,color){
 c.lineWidth=3.4;c.strokeStyle=color;c.beginPath()
 for(const [u,v] of [[118,131],[551,757]]){
  c.moveTo(u-26,v);c.lineTo(u+26,v);c.moveTo(u,v-26);c.lineTo(u,v+26)
  c.moveTo(u+17,v);c.arc(u,v,17,0,PI*2)
 }
 c.stroke()
}
export function poster(c,n,color,k,offsetX=0,offsetY=0,guide=true){
 const [h,a,b]=tones[color%4],rand=rng('oct-'+n)
 c.save()
 c.translate(offsetX,offsetY)
 if(guide)mark(c,[h,a,b][k])
 if(k===0){
   c.fillStyle=h;c.fillRect(56,207,568,520)
   labels(c,'O N T A R I O',343,814,'27px Graduate',h,492)
   for(let j=0;j<7;j++){
     c.fillStyle=oat;c.fillRect(120+j*67,270+j*15,77,8)
   }
   if(n===0){
     disc(c,442,365,112,oat)
     labels(c,'Bellwether',336,149,'150px Yellowtail',h,576)
   }else{
     disc(c,202,397,132,oat)
     labels(c,'LOON',336,141,'134px Alfa',h,553)
   }
 }
 if(k===1){
   c.beginPath();c.moveTo(56,638)
   for(let i=56;i<=624;i+=4)c.lineTo(i,508+47*sin(i*.015+n*2)+14*cos(i*.044)+27*sin(i*.0061)-rand()*11)
   c.lineTo(624,638);c.closePath();c.fillStyle=a;c.fill()
   if(!n){
    // North Light, before the fog.
    c.beginPath();c.moveTo(421,311);c.lineTo(480,311);c.lineTo(522,611);c.lineTo(380,611);c.closePath();c.fill()
    wire(c,402,459,491,459,35,oat);wire(c,399,492,494,492,11,oat)
   }else{
     for(let j=0;j<7;j++){const y=391+j*16;wire(c,89,y,312,y,5,oat)}
     for(let j=0;j<4;j++){
      const x=253+j*56,y=292-29*sin(j*4)
      wire(c,x,y,x+17,y+9,6,a);wire(c,x+17,y+9,x+42,y-9,6,a)
     }
     c.fillStyle=a;c.fillRect(393,82,161,82)
   }
   labels(c,!n?'ISLAND ON SUPERIOR':'Live from the island',338,763,'46px Graduate',a,547)
 }
 if(k===2){
   c.fillStyle=b
   c.fillRect(56,603,568,124)
   if(!n){
    c.fillRect(392,333,118,19);c.fillRect(407,277,86,58)
    c.beginPath();c.moveTo(386,286);c.lineTo(449,240);c.lineTo(513,286);c.closePath();c.fill()
    c.fillRect(438,380,24,40)
    c.fillStyle=h;c.fillRect(424,294,52,34)
    labels(c,'Bellwether',342,139,'150px Yellowtail',b,576)
   }else{
    labels(c,'LOON',343,131,'134px Alfa',b,553)
    labels(c,'FM',477,122,'53px Graduate',oat)
    loon(c,351,509,5.06,b)
   }
   for(let j=0;j<52;j++){
     const x=71+rand()*527,y=614-rand()*18
     const l=(n?abs(x-340)*.53:max(0,385-x)*.447)*rand()+18
     c.fillStyle=b;c.beginPath();c.moveTo(x-12,y);c.lineTo(x,y-l);c.lineTo(x+13,y);c.closePath();c.fill()
   }
   for(let j=0;j<58;j++){
     c.fillStyle=j%3?oat:h;c.fillRect(80+rand()*445,626+rand()*90,13+rand()*48,2+rand()*4)
   }
   for(let j=0;j<2500;j++){
     c.fillStyle='rgba(255,241,210,.26)';c.fillRect(57+rand()*561,209+rand()*511,rand()*2.9,rand()*5)
   }
   labels(c,!n?'O N T A R I O':'1 9 7 6',340,810,'29px Graduate',b)
   labels(c,!n?'THE CARIBOU PRESS':'STEAM PLANT     •    EDITIONS',331,862,'24px Barlow',b)
 }
 c.restore()
}
function handle(g,onX,onY,dt){
 const input=g.input
 const u=input.x||0,v=-input.z||0
 return [clamp(onX+(u*191*dt+(input.lookX||0)*167),-119,119),clamp(onY+v*191*dt-(input.lookY||0)*167,-119,119)]
}
export function print(ctx){
 const {g,c,a,s,finish,reward,camera}=ctx
 const k=sceneKit(g,s)
 a.work=k.group
 const frame=k.face(0,.232,.628,.631,.83,680,896)
 k.box(0,.232,.59,.74,.958,.053,ink)
 for(const side of [-1,1]){
  k.box(side*.35,.232,.625,.047,.907,.063,wood)
  k.box(0,.232+side*.454,.62,.68,.047,.073,wood)
 }
 const bar=k.box(0,.679,.664,.682,.042,.045,'#b77e42')
 const spool=k.coin(0,.673,.69,.031,.743,ink)
 spool.rotation.z=PI/2
 const home=s.building==='works'?1:0,tone=home+2*(g.profile.notes[s.id]?.version||0)
 let color=tone%4,phase=0,x=76,y=-78,t=0,pulling=0,done=false,wait=0,time=0
 a.noMove=false
 function draw(){
   frame.draw(ctx=>{
    ctx.fillStyle=oat;ctx.fillRect(0,0,680,896)
    mark(ctx,ink)
    for(let n=0;n<phase;n++)poster(ctx,home,color,n,0,0,false)
    if(phase<3){
      const ready=hypot(x,y)<21
      ctx.globalAlpha=ready?1:.84
      poster(ctx,home,color,phase,ready?0:x,ready?0:y)
      ctx.globalAlpha=1
      mark(ctx,ready?'#138367':ink)
      if(!ready){ctx.save();ctx.translate(x,y);mark(ctx,brick);ctx.restore()}
    }
   })
 }
 draw()
 function press(){
  if(done||pulling)return
  if(hypot(x,y)>21){
    g.sound('chain');g.notice('Match the two corner marks',1.38)
    return
  }
  x=y=0;pulling=.74;g.sound('gear')
  draw()
 }
 function mixInk(){
  if(pulling||done)return
  color=(color+1)%4
  draw();g.sound('page')
 }
 function update(dt){
   t+=dt;wait-=dt
   if(!pulling&&!done){
     const [u,v]=handle(g,x,y,dt)
     const delta=hypot(u,v)
     if(!done&&(u!==x||v!==y)){
       if(delta<21&&hypot(x,y)>=21)g.sound('chink')
       x=u;y=v
       if(wait<=0){wait=1/30;draw()}
     }
     a.brief={title:'Letterpress',stat:phase+1+' / 3',sub:delta<21?'In register':g.touch?'Slide plate with stick':'Move plate · WASD'}
   }
   if(!pulling)return
   pulling=max(0,pulling-dt)
   const u=sin(pulling/.74*PI)
   bar.position.y=.679-u*.823;spool.position.y=bar.position.y-.046
   if(!pulling){
    phase++
    if(phase===3){
      done=true
      g.profile.notes[s.id]={version:1-(g.profile.notes[s.id]?.version||0),color,home}
      g.clubs.refresh()
      reward('art',56,8,home?'A poster for Radio Loon':'North Light · first edition',null,10)
      g.save();a.brief={title:'Printed by you',sub:home?'On show at Radio Loon':'On show at the Union'}
      finish(2.11)
    }else if(phase===1){x=-100;y=39}
    else{x=-32;y=-96}
    draw()
   }
 }
 function angle(){
   const h=max(c.aspect<=1?1.962:1.232,.91/(c.aspect*(c.aspect>1?.53:.88)))
   camera(k.spot(0,.383,1.916),k.spot(0,.232,.618),2*atan(h/2.6)*180/PI)
 }
 return {update,camera:angle,controls:()=>[choice('Print','art',press),choice('Ink','drop',mixInk)],dispose:k.dispose,
  state:()=>({x,y,phase,color,pulling})}
}

const lines=[
 ['Student borrows a canoe.', 'The Dean cancels fall.', 'Someone rings at 4:03.', 'Tuesday catches a bus.', 'Dad arrives by gull.'],
 ['It starts to snow.', 'The boat gets a degree.', 'The gull demands a tip.', 'A butter tart goes missing.', 'A cat calls the paper.'],
 ['“Made it, bud.”','They agree to share.', 'The lake votes no.', 'There is no bus.', '“Sorry about the canoe.”']
]
function comic(c,choices,focus){
 c.fillStyle=oat;c.fillRect(0,0,680,896)
 labels(c,'Late Slip',216,72,'98px Yellowtail',ink,374)
 labels(c,'COPY THAT',530,67,'27px Graduate',brick)
 labels(c,'No. '+(1+choices[0]+choices[1]*5+choices[2]*25),533,96,'27px Barlow',ink)
 for(let j=0;j<3;j++){
  const y=147+j*242,t=choices[j],h=j===focus
  c.fillStyle=h?gold:ink;c.fillRect(42,y-8,596,220)
  relief(c,51,y,578,146,(j+t*3)%7)
  c.fillStyle=h?brick:ink;c.fillRect(51,y+143,578,60)
  labels(c,lines[j][t],346,y+170,'36px Barlow',oat,547)
 }
}
export function copy(ctx){
 const {g,a,s,reward,finish}=ctx
 const f=folio(ctx,'Late Slip',ink),pr=g.profile
 const q=[0,1,2],changed=[false,false,false]
 let page=0
 const refresh=()=>{
   f.draw(c=>comic(c,q,page))
   a.brief={title:'The three-panel zine',stat:min(page+1,3)+' / 3',sub:'Build a story'}
 }
 refresh()
 function next(){
   g.sound('page')
   q[page]=(q[page]+1)%5;changed[page]=true;refresh()
 }
 function set(){
   if(page>=3)return
   g.sound('stamp');page++;refresh()
   if(page===3){
     pr.notes[s.id]={q}
     g.clubs.refresh()
     if(changed.some(Boolean))reward('art',40,4,'Published at the copy shop')
     g.notice('Hot off the press · Copy That')
     g.save();finish(1.45)
   }
 }
 return {...f,state:()=>({q,page}),controls:()=>[choice('Swap panel','book',next),choice(page<2?'Set':'Publish','accept',set)]}
}
// Prints stay up after reload. They face out over the pavement and can be
// inspected, even after the shop dogs and the printers have gone home.
export function prints(g){
 const {world:w,player:p,profile:pr}=g
 const wall=[]
 for(const [home,id,u] of [['union','prints-print',-3.88],['fm','works-print',4.188],['fix','fix-copy',-3.66]]){
   const b=w.byId.get(home)
   const t=b.rot,v=b.d*.5+.674
   const s={id:'edition-'+id,kind:'edition',x:b.x+cos(t)*u+sin(t)*v,y:b.y+1.67,z:b.z-sin(t)*u+cos(t)*v,yaw:-t}
   const k=sceneKit(g,s)
   const wood=0x693d23
   k.box(0,0,-.096,1.054,1.37,.147,wood)
   k.box(0,0,-.021,1.018,1.324,.021,gold)
   for(const x of [-.406,.406])k.box(x,-.905,-.126,.064,1.632,.072,wood)
   // An empty wall has no edition to print. Keep the full-size
   // press sheet for the player's actual work, including a restored save.
   let image
   const sign=home==='fix'
   const q={k,s,id}
   function refresh(){
     const data=pr.notes[id]
     k.group.visible=!!data
     q.shown=!!data
     if(!data)return
     image??=k.face(0,0,0,.965,1.272,680,896)
     image.draw(c=>{
       c.fillStyle=oat;c.fillRect(0,0,680,896)
       if(sign)comic(c,data.q,-1)
       else for(let j=0;j<3;j++)poster(c,data.home,data.color,j,0,0,false)
     })
   }
   q.read=({camera,c,finish})=>({
     controls:()=>[choice('Step back','foot',()=>finish(.2))],
     camera(){camera(k.spot(0,0,1.81),k.spot(0,0,0),atan(max(1.712,1.221/c.aspect)/3.62)*360/PI)}
   })
   q.refresh=refresh;refresh();wall.push(q)
 }
 function before(){
   for(const {k,s,shown} of wall){
    k.group.visible=shown&&hypot(g.camera.position.x-s.x,g.camera.position.z-s.z)<70
   }
 }
 function refresh(){for(const q of wall)q.refresh()}
 function offer(launch){
   for(const {s,read,shown} of wall)if(shown&&hypot(p.x-s.x,p.z-s.z)<3.01){
    g.offer({...s,label:'Your first edition',priority:15,r:3.15,icon:'art',run:()=>launch(g,s,read)})
   }
 }
 return {refresh,before,offer,wall}
}
