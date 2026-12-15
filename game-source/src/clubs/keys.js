import {clamp,smooth,mix,rng} from '../shore.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
import {relief} from './pages.js'
import {picked} from './chalk.js'
import {loon} from '../insignia.js'
const {sin,cos,abs,min,max,PI,round,hypot,atan,floor,sign}=Math
const names='CDEFGABC'
const score=[0,2,4,7,6,4,5,3,2,1,0,4]
const tints=['#ffb85c','#da534e','#b6636f','#73999c','#378391','#155974','#725489','#8f3953']
// Write something at home. The borrowed single is pressed that afternoon
// for Side B, where you can mix it with either piece in the shop window.
export function music(ctx){
 const {g,c,a,s,camera,finish,reward}=ctx
 const k=sceneKit(g,s),{box,paint}=k
 a.work=k.group
 const song=s.kind==='organ'
 a.noMove=g.touch
 const tiles=[]
 // Flip the music rack down over a few of the keys.
 const keys=k.face(0,.206,.329,1.97,.438,1000,248,true)
 const hit=picked(c,keys.obj)
 keys.draw(ctx=>{ctx.fillStyle=ink;ctx.fillRect(0,0,1000,248)})
 box(0,.183,.328,2.009,.038,.473,wood)
 const faces=[],staves=k.face(0,.529,.118,1.931,.511,1000,272)
 box(0,.551,.084,2.015,.623,.044,wood)
 for(let i=0;i<8;i++){
   const x=(i-3.5)*.243
   const key=box(x,.232,.328,.231,.043,.406,paint(oat,true))
   const bar=box(x,.266,.202,.209,.028,.099,paint(tints[i],true))
   const label=k.face(x,.265,.388,.199,.202,104,104,true)
   label.draw(c=>{c.fillStyle=oat;c.fillRect(0,0,104,104);labels(c,String(1+i),52,36,'52px Graduate',ink);labels(c,names[i],52,84,'28px Barlow',wood)})
   faces.push({key,bar,label})
 }
 let current=0,note=0,hold=0,playing=-1,repeat=.2,t=0,fade=0,dirty=true,done=false,drag=-1,bounces=0
 const melody=[],active=new Array(8).fill(0)
 function draw(){
   staves.draw(ctx=>{
    ctx.fillStyle='#ffefcb';ctx.fillRect(0,0,1000,272)
    labels(ctx,song?'The West Window':'Side B   •   Press a single',500,37,'55px Yellowtail',ink)
    for(let j=0;j<5;j++)wire(ctx,29,119+j*24,972,119+j*24,2,'#cfad81')
    for(let j=0;j<12;j++){
      const x=66+79*j
      const v=song?score[j]:melody[j]
      const y=v==null?158:220-v*17
      const sounded=j<note
      if(j===(playing<0?note:playing-1))disc(ctx,x,y,36,gold)
      const color=v==null?'#9d795c':tints[v]
      disc(ctx,x,y,v==null?8:28,color)
      if(v!=null){
       wire(ctx,x+22,y,x+22,y-39,6,color)
       labels(ctx,String(v+1),x,y+1,'34px Graduate',oat)
       if(sounded&&song)disc(ctx,x,y+38,6,ink)
      }
    }
   })
   dirty=false
 }
 function strike(n,autoplay=false){
   g.sound('key'+n);active[n]=.156;current=n
   if(autoplay||done)return
   dirty=true
   if(song){
    if(n!==score[note]){bounces++;fade=.64;return}
    note++
    if(note===score.length){
     done=true
     reward('music',60,6,'The West Window · coda',null,10)
     finish(1.89)
    }
   }else{
    if(note===12){melody.length=0;note=0}
    note=melody.push(n)
   }
 }
 function save(){
   if(new Set(melody).size<3){
    g.notice('Try three different keys');return
   }
   g.profile.notes.single=melody.slice()
   reward('music',53,4,'Your single · in the rack at Side B')
   g.save()
   done=true;playing=0;repeat=.22
   finish(.72+.281*note)
 }
 function other(){
   if(song){
    if(playing===-1){playing=0;repeat=.042}
    else playing=-1
   }else if(note<5){note=melody.length=0;g.sound('page');dirty=true}
   else save()
 }
 function play(n){
   if(done)return
   playing=-1;strike(n)
 }
 function key(k){
   const m=/^(Digit|Numpad)([1-8])$/.exec(k)
   if(!m)return false
   play(+m[2]-1);return true
 }
 function touch(x,y,phase){
   if(phase==='end'){drag=-1;return}
   const q=hit(x,y)
   if(!q)return
   const i=clamp(floor(8*q.x),0,7)
   if(i!==drag){drag=i;play(i)}
 }
 function update(dt){
   t+=dt;hold-=dt;fade-=dt
   const select=g.input.x
   const ready=abs(select)>.35
   if(!ready)hold=-.01
   if(ready&&hold<=0){
    hold=.21;current=(current+8+sign(select))%8
   }
   if(playing>=0){
      const out=song?score:melody
      repeat-=dt
      if(repeat<=0){
       if(playing===out.length)playing=-1
       else {strike(out[playing++],true);repeat+=song?.445:.281}
       dirty=true
      }
   }
   for(let i=0;i<8;i++){
     const {key,bar,label}=faces[i]
     active[i]=max(0,active[i]-dt)
     const dy=.023*min(active[i]*13,1)
     key.position.y=.232-dy;bar.position.y=.266-dy
     label.obj.position.y=.265-dy
     key.material=paint(active[i]?tints[i]:current===i?gold:oat,true)
   }
   if(dirty)draw()
   const input=g.touch?'Tap a key':g.pad?'Stick + A to play':'Play · 1 to 8'
   const lead=fade>0?'Try '+(score[note]+1):playing>-1?'Listen':song?input:note>=5?'Cut it to vinyl':input
   a.brief={title:song?'The Hush':'Stone House',sub:lead,stat:note+' / 12'}
 }
 draw()
 function angle(){
   const h=max(1.883,2.305/(c.aspect*(c.aspect<=1?.94:.563))),d=2.102
   const eye=k.spot(0,1.51,2.049)
   camera(eye,k.spot(0,.367,.33),2*atan(h/(d*2))*180/PI)
 }
 return {update,touch,key,melody,camera:angle,controls:()=>[
    choice('Play '+(current+1),'note',()=>play(current)),
    choice(song?playing===-1?'Listen':'Stop':note>=5?'Cut vinyl':'Clear',song?'sound':note>=5?'disc':'stop',other)],
    dispose:k.dispose}
}
export function record({g,s,c,a,camera,finish,reward}){
 const k=sceneKit(g,s)
 a.work=k.group
 const cover=k.face(0,.32,-.24,.642,.642,640,640)
 // A squared-up record sleeve propped against the two near-field speakers.
 const choices=['Autumn Sunset','Travel Light']
 const single=g.profile.notes.single
 const homegrown=single?.length>=5
 if(homegrown)choices.push('Borrowed Time')
 const booth=g.broadcast?.cuts,student=booth?.current?.()
 const released=student?choices.push(student.title)-1:-1
 let q=student?released:homegrown?2:g.radio?.station?.()?.id==='travel'?1:0,playing=-1,t=0,wait=0
 let n=0,drop=0
 const ring=k.coin(-.089,-.008,-.106,.119,.014,'#ecc15c')
 const coverKey=k.box(-.089,.001,-.106,.088,.005,.021,ink)
 const spot=k.face(-.089,.006,-.106,.228,.228,192,192,true,true)
 spot.draw(c=>{disc(c,96,96,91,gold);loon(c,96,96,1.57)})
 function refresh(){
  const b=[brick,ink,'#3a476e'][q]
  cover.draw(c=>{
    if(q===released){booth.sleeve(c);return}
    c.fillStyle=b;c.fillRect(0,0,640,640)
    labels(c,choices[q],320,113,'114px Yellowtail',oat,563)
    relief(c,29,211,582,267,[0,3,5][q])
    labels(c,q===2?'A SINGLE BY YOU':'JASON SHAW',320,532,'44px Graduate',oat,520)
    labels(c,'S I D E    B      /      B E L L W E T H E R',320,592,'20px Barlow',gold)
  })
 }
 function lift(){
   if(playing===-2)booth?.stop()
   playing=-1
 }
 function next(){
   lift()
   q=(q+1)%choices.length;drop=.346;g.sound('page');refresh()
 }
 function play(){
   if(q===released){if(booth.drop(s.x,s.z))playing=-2;return}
   if(q<2){g.sound(q?'travel':'sunset',s.x,s.z);playing=q;return}
   playing=2;n=0;wait=.13;g.sound('focus')
 }
 refresh()
 function update(dt){
   t+=dt;drop=max(0,drop-dt)
   if(playing===2){
    wait-=dt
    if(wait<0){
      if(n===single.length){playing=-1;reward('music',23,3,'On the B-side',s.id+single.join('')+'-cut')}
      else {g.sound('key'+single[n++]);wait=.293}
    }
   }
   const h=g.radio?.station?.()
   spot.obj.rotation.z=t*3.47
   cover.obj.position.y=.419-sin(drop*PI/.346)*.08
   cover.obj.rotation.z=.009+sin(drop*PI/.346)*.237
   if(playing===-2&&!booth.playing)playing=-1
   const label=q===released?playing===-2?'On air · Radio Loon':'Your Radio Loon pressing':playing===2?n+' / '+single.length:q>1?'Your own pressing':h?.playing?'On air · '+h.title:'Jason Shaw'
   a.brief={title:'Side B',stat:choices[q],sub:label}
 }
 return {update,camera(){
    const h=max(1.972,2.468/(c.aspect*(c.aspect>1?.606:.884)))
    camera(k.spot(0,1.318,1.972),k.spot(0,.16,-.089),atan(h/4.65)*360/PI)
   },state:()=>({q,playing,n}),controls:()=>[choice('Drop needle','disc',play),choice('Browse','arrow',next)],dispose(){lift();k.dispose()}}
}
