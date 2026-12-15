import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix,rng} from '../shore.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
const {sin,cos,abs,min,max,PI,round,hypot,atan}=Math
const palettes=[
 ['#ff5263','#ffd753','#ecffee','#67f3ff','#ff8adb','#9dd852'],
 ['#b0313b','#f1941d','#049082','#202f58','#eee9cb','#72325e'],
 ['#ffb855','#cf5457','#7ad5c4','#f5efcf','#426381','#cb719b'],
 ['#014641','#546468','#7c1820','#d1601e','#6373b1','#e69b12']
]
const names=['Big Chalk','Open Air Studio','Wind & Wool','Stag House']
const motifs=['Chalk a maple leaf','Paint the lake trout','Make a scarf pattern','Trace a paper plane']
const points=[
 [[0,210],[-27,136],[-156,141],[-106,81],[-229,2],[-165,-8],[-172,-93],[-76,-46],[-88,-153],[-46,-122],[0,-206],[46,-122],[88,-153],[76,-46],[172,-93],[165,-8],[229,2],[106,81],[156,141],[27,136]],
 [[-265,-8],[-171,-66],[-96,-97],[-71,-161],[-13,-109],[107,-72],[186,-14],[257,-106],[250,11],[257,111],[184,51],[66,89],[12,92],[-41,153],[-47,90],[-152,67],[-207,44]],
 [[-234,-156],[-134,-61],[-43,-179],[47,-61],[141,-156],[234,-61],[141,61],[47,179],[-43,61],[-134,179],[-234,61],[-127,-61],[-43,61],[47,-61],[141,61]],
 [[-275,-40],[268,-157],[-47,60],[-113,187],[-91,14],[268,-157],[105,152],[-47,60]]
]
const colorNames=['Carmine','Marigold','Spruce','Harbour','Ivory','Wine']
export function picked(c,obj){
 const ray=new T.Raycaster()
 const uv=new T.Vector2()
 return (x,y)=>{
   uv.set(x*2-1,1-y*2)
   ray.setFromCamera(uv,c);obj.updateWorldMatrix(true,false)
   const q=ray.intersectObject(obj,false)[0]?.uv
   if(!q)return null
   return {x:q.x,y:1-q.y}
 }
}
function setup(g,index,s){
 const outside=index===0
 const palette=palettes[index]
 const chalk=outside
 const {world:w}=g
 const x=outside?s.x:s.target.x,z=outside?s.z:s.target.z
 const k=sceneKit(g,s,{x,y:outside?s.y+.06:s.y+1.638,z})
 // s.target is about 5 cm forward of the paint on the easel.
 const width=outside?3.04:2.184,height=outside?2.34:1.681
 const w2=width/2,h2=height/2
 const sheet=k.face(0,0,outside?0:.049,width,height,768,592,outside,true)
 let boundary=0,writing=false
 if(outside){
   // Faint chalk follows the slope where the downhill run begins.
   const plane=k.keep(new T.PlaneGeometry(width,height,10,10))
   const v=plane.attributes.position
   for(let j=0;j<v.count;j++){
    const f=k.spot(v.getX(j),0,-v.getY(j)),h=w.height(f.x,f.z)-k.group.position.y
    v.setZ(j,h+.043)
   }
   sheet.obj.geometry=plane
 }
 function draw(lines){
   sheet.draw(c=>{
    c.clearRect(0,0,768,592)
    if(!outside){
     c.fillStyle=ink;c.fillRect(0,0,768,592)
     c.fillStyle=oat;c.fillRect(12,12,744,568)
     c.fillStyle='#74b4a6';c.fillRect(31,33,706,525)
     c.fillStyle='#438b8b'
     for(let j=0;j<17;j++)c.fillRect(31,296+j*16,706,14-j*.74)
     disc(c,513,157,82,'#ffdf96')
     c.fillStyle=ink;c.font='28px Yellowtail';c.fillText('H. Grey & guest',526,539)
    }
    strokes(c,lines,palette,index)
   })
 }
 function fresh(){
   const artwork=g.profile.notes['art-'+index]
   if(artwork?.length)draw(artwork)
 }
 fresh()
 function update(){
  k.group.visible=!writing&&!!g.profile.notes['art-'+index]&&abs(x-g.camera.position.x)+abs(z-g.camera.position.z)<48
 }
 return {k,draw,update,start(){writing=true},end(){writing=false},sheet}
}
function strokes(ctx,lines,palette,index){
 const pencil=index===3,knit=index===2
 const rand=rng(531)
 ctx.lineCap='round';ctx.lineJoin='round'
 for(let i=0;i<lines.length;i++){
   const [u,v,col,jump]=lines[i],was=lines[i-1]||lines[i]
   const x=jump?u:was[0],y=jump?v:was[1],paint=palette[col]
   if(knit){
     const px=round(u/17)*17,py=round(v/17)*17
     for(const h of [px,768-px]){
       wire(ctx,h-7,py-7,h,py+6,9,paint);wire(ctx,h,py+6,h+7,py-7,8,paint)
     }
   }else{
     wire(ctx,x,y,u,v,index===1?28:index===0?16:7,paint)
     ctx.globalAlpha=.5
     for(let j=0;j<4;j++){
       const a=(rand()-.5)*(pencil?8:24),b=(rand()-.5)*(pencil?8:24)
       wire(ctx,x+a,y+b,u+a,v+b,pencil?1:3,paint)
     }
     ctx.globalAlpha=1
   }
 }
}
function easel(ctx){
 const {g,c,a,camera,s,finish,reward}=ctx
 const index=s.kind==='chalk'?0:s.kind==='paint'?1:s.building==='retreat'?2:3
 const outside=index===0,wall=index===1,all=points[index].map(([x,y])=>({x:x+384,y:y+287,hit:false}))
 const palette=palettes[index]
 const base=g.clubs.art.boards[index]
 base?.start()
 const k=sceneKit(g,s,outside?{x:s.x,z:s.z,y:s.y+.25}:wall?s.target:{x:s.target.x,y:s.y+.986,z:s.target.z})
 let size=outside?3.04:wall?2.184:.872
 const h=size*592/768
 const canvas=k.face(0,wall?.094:0,wall?.057:outside?0:.392,size,h,768,592,!wall)
 if(outside)k.box(0,-.041,0,size+.12,.058,h+.12,ink)
 if(!wall&&!outside)k.box(0,-.022,.39,size+.13,.04,h+.077,wood)
 const pick=picked(c,canvas.obj)
 const lines=[]
 const tip={x:all[0].x,y:all[0].y}
 let col=0,drag=false,stopped=0,beep=0,score=0,starred=false,dirty=true,wait=0,ignore=0
 a.noMove=false
 const keyName='art-'+index
 function colour(){col=(col+1)%palette.length;g.sound('chink');dirty=true}
 function move(x,y,skip=false){
  const u=tip.x=clamp(round(x),34,734),v=tip.y=clamp(round(y),32,520)
  const last=lines.at(-1)
  if(!skip&&last&&hypot(u-last[0],v-last[1])<2)return
  if(lines.length>1200){
   for(let j=lines.length-2;j>0;j-=2)if(!lines[j][3]&&!lines[j+1]?.[3])lines.splice(j,1)
   if(lines.length>1200)lines.splice(0,303)
  }
  lines.push([u,v,col,skip||!last?1:0])
  if(g.time-beep>.261){beep=g.time;g.sound('sketch')}
  for(const q of all)if(!q.hit&&hypot(q.x-u,q.y-v)<35){
    score++;q.hit=true
    if(score===all.length)g.sound('ring')
  }
  dirty=true
 }
 function keep(){
   if(lines.length<6){g.notice(g.touch?'Draw on the page':'Move to draw');return}
   g.profile.notes[keyName]=lines;base?.draw(lines)
   if(score===all.length){
     reward('art',54,5,['Chalk of the town','A lake trout in oils','Scarf club','Paper pilot'][index])
     starred=true
   }else g.notice('Kept your drawing')
   g.save();finish(.42)
 }
 function touch(x,y,phase){
   if(phase==='end'){drag=false;return}
   const q=pick(x,y)
   if(!q){drag=false;return}
   if(phase==='start'&&q.y>.878){
    col=clamp(round((q.x*768-234)/60),0,5);dirty=true;g.sound('chink')
    drag=false;return
   }
   move(q.x*768,q.y*592,!drag);drag=true
 }
 function key(k){
  if(k==='KeyZ'){
   const u=lines.splice(max(0,lines.length-13),13)
   if(lines.length){const [x,y]=lines.at(-1);Object.assign(tip,{x,y})}
   for(const q of all)q.hit=lines.some(([x,y])=>hypot(q.x-x,q.y-y)<35)
   score=all.filter(q=>q.hit).length;dirty=true
   return true
  }
 }
 function draw(){
   canvas.draw(ctx=>{
    ctx.fillStyle=[ink,'#82bda3','#543247',oat][index];ctx.fillRect(0,0,768,592)
    if(wall){disc(ctx,526,142,83,'#ffdd86');ctx.fillStyle='#448d8a';ctx.fillRect(0,274,768,318)}
    if(index===2){
     for(let y=14;y<588;y+=16)wire(ctx,0,y,768,y,4,'#693e53')
    }
    ctx.save();ctx.strokeStyle=index===3?'#7f644e':'#ffefd9';ctx.globalAlpha=.476
    ctx.lineWidth=3;ctx.setLineDash([9,12]);ctx.beginPath()
    for(let j=0;j<all.length;j++)ctx[j?'lineTo':'moveTo'](all[j].x,all[j].y)
    ctx.stroke();ctx.restore()
    strokes(ctx,lines,palette,index)
    for(const q of all)if(!q.hit){
      disc(ctx,q.x,q.y,13,ink);disc(ctx,q.x,q.y,9,oat);disc(ctx,q.x,q.y,5,gold)
    }
    if(!starred){
      disc(ctx,tip.x,tip.y,17,oat);disc(ctx,tip.x,tip.y,13,ink);disc(ctx,tip.x,tip.y,10,palette[col])
      for(let j=0;j<6;j++){
       const x=234+60*j
       disc(ctx,x,552,j===col?28:22,ink);disc(ctx,x,552,j===col?24:18,palette[j])
       if(j===col)disc(ctx,x,552,6,oat)
      }
    }
   })
 }
 function update(dt){
    const {x=0,z=0,lookX=0,lookY=0}=g.input
    wait-=dt
    const dx=dt*x*370+lookX*348,dy=-dt*z*370-lookY*348
    if(!drag&&(abs(dx)+abs(dy)>.063)){
      const n=clamp(Math.ceil(hypot(dx,dy)/18),1,22)
      for(let j=0;j<n;j++)move(tip.x+dx/n,tip.y+dy/n)
    }
    if(dirty&&wait<=0){draw();dirty=false;wait=.033}
    a.brief={title:names[index],sub:score===all.length?'Sign your work':motifs[index],stat:score+' / '+all.length}
 }
 function angle(){
   a.work=k.group
   const v=max(h/(c.aspect<=1?.47:.76),size/(c.aspect*(c.aspect<=1?.869:.485)))
   const d=wall?2.607:outside?3.839:1.296
   const target=wall?k.spot(0,.094,.05):k.spot(0,0,outside?0:.392)
   const f=clamp(2*atan(v/(d*2))*180/PI,15,131)
   camera(wall?k.spot(0,.113,d):k.spot(0,d,outside?.348:.595),target,f)
 }
 draw()
 return {angle,key,all,tip,update,camera:angle,touch,controls:()=>[choice('Colour','drop',colour),choice('Sign','accept',keep)],
 dispose(){k.dispose();base?.end()}}
}
export function paint(ctx){return easel(ctx)}
function scarf(g){
 const s=g.world.stations.find(v=>v.id==='dean')
 if(!s)return null
 const k=sceneKit(g,s),wrap=new T.Group()
 k.group.add(wrap)
 const palate=[[brick,oat],[ink,gold],['#172657','#f78d24'],['#b38fc9',oat],['#279d8f','#f98569']]
 let selected=g.profile.notes.dean??-1
 const pieces=[]
 for(let n=0;n<5;n++)pieces.push(k.coin(0,2.422+n*.057,-.491,.246+.023*cos(n*1.02),.068,brick,wrap))
 for(let i=0;i<13;i++){
   const x=.239+.03*sin(i*.5)
   const q=k.box(x,2.454-i*.061,-.709-i*.014,.199,.074,.066,brick,wrap)
   q.rotation.z=.125*cos(i*.59)
   pieces.push(q)
 }
 const ends=[]
 for(let n=0;n<6;n++)ends.push(k.box(.125+n*.032,1.612,-.866,.016,.184,.017,brick,wrap))
 function change(n){
   selected=n
   if(n<0){wrap.visible=false;return}
   wrap.visible=true
   pieces.forEach((o,i)=>o.material=k.paint(palate[n][+(i%6===1||i%6===2)]))
   ends.forEach(e=>e.material=k.paint(palate[n][1]))
 }
 change(selected)
 function activity({a,c,camera,reward,finish}){
   const prior=selected
   let ok=false
   const swap=()=>{change((selected+1)%palate.length);g.sound('rustle')}
   if(selected<0)swap()
   function wear(){
     g.profile.notes.dean=selected;ok=true
     reward('social',29,0,'The Dean is a little warmer')
     g.sound('honk',s.x,s.z)
     g.bark('HONK.',s.x,s.y+3.33,s.z,1.41)
     g.save();finish(1.36)
   }
   return {update(){a.brief={title:'Dress the Dean',sub:['Hockey','Class of ’02','Loon Lake','Lavender','Visitors'][selected]}},
    controls:()=>[choice('Tie it on','accept',wear),choice('Next scarf','arrow',swap)],
    camera(){
     camera(k.spot(.816,2.608,-4.583),k.spot(0,2.126,-.1),atan(max(1.74,1.85/c.aspect)/4.55)*360/PI)
    },dispose(){if(!ok)change(prior)}
   }
 }
 function update(){
   k.group.visible=hypot(g.camera.position.x-s.x,g.camera.position.z-s.z)<69
   ends.forEach((e,i)=>e.rotation.x=-.129+.15*sin(g.time*3.59+i*.55))
 }
 return {activity,update,s}
}
export function artists(g){
 const boards=[]
 boards.push(setup(g,0,g.world.stations.find(s=>s.kind==='chalk')))
 boards.push(setup(g,1,g.world.byId.get('gallery').stations.find(s=>s.kind==='paint')))
 const dean=scarf(g)
 return {boards,dean,update(){for(const b of boards)b.update();dean?.update()}}
}
export function art(ctx){
 if(ctx.s.id==='dean')return ctx.g.clubs.art.dean.activity(ctx)
 return easel(ctx)
}
