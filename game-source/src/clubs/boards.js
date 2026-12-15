import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix,rng} from '../shore.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
import {picked} from './chalk.js'
import {loon} from '../insignia.js'
import {relief} from './pages.js'
const {min,max,abs,atan,atan2,sin,cos,exp,PI,floor,round,hypot,sign}=Math
const weave=['#e5ba56','#6ac4b7','#cf5346','#545284','#6daacc','#dc8761']
export const shuffle=(q,rand)=>{
 for(let i=q.length-1;i>0;i--){const j=floor(rand()*(i+1));[q[j],q[i]]=[q[i],q[j]]}
 return q
}
export function mat(ctx,width=1,depth=1,tone=ink,res=744,h=0,z=0){
 const {s,g,c,a,camera}=ctx
 const k=sceneKit(g,s),{box,face}=k
 a.work=k.group
 const sheet=face(0,h,z,width,depth,res,round(res*depth/width),true)
 const table=box(0,h-.021,z,width+.068,.04,depth+.068,wood)
 const binding=box(0,h-.006,z,width+.029,.008,depth+.029,gold)
 const pick=picked(c,sheet.obj)
 function shade(){
   const d=ctx.s.kind==='game'?1.114:max(width,depth)*1.576
   const v=max(depth/(c.aspect<=1?.455:.74),width/(c.aspect*(c.aspect<=1?.858:.515)))
   const f=clamp(atan(v/(d*2))*360/PI,14,119)
   camera(k.spot(0,h+d*.971,z+d*.239),k.spot(0,h,z),f)
 }
 function touch(x,y,phase){
   if(phase!=='start')return
   const pt=pick(x,y)
   if(pt)a.job?.point?.(pt.x,pt.y)
 }
 function felt(){
   sheet.draw((c,w,h)=>{
     c.fillStyle=tone;c.fillRect(0,0,w,h)
     const random=rng('binding')
     for(let j=0;j<3064;j++){
      c.fillStyle=random()<.5?'#dec07b12':'#2d341f15'
      c.fillRect(random()*w,random()*h,random()*12,2)
     }
     c.setLineDash([7,7]);c.strokeStyle='#f9ebbeaa';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24);c.setLineDash([])
   })
 }
 felt()
 a.noMove=false
 return {k,sheet,felt,camera:shade,touch,pick,dispose:k.dispose}
}
export function compass(g,w=3,d=3){
 let dir=0,t=0,delay=.28
 return function read(dt,n){
   const {x,z}=g.input
   t-=dt
   const key=abs(x)>.37||abs(z)>.37?abs(x)>abs(z)?sign(x):-sign(z)*w:0
   if(!key||key!==dir)t=0
   dir=key
   if(key&&t<=0){
     t=delay
     return (n+w*d+key)%(w*d)
   }
   return n
 }
}
const socks=[0,1,2,3,4,5]
function knit(c,n){
  const a=weave[n]
  c.fillStyle=a;c.fillRect(0,0,160,189)
  c.save();c.translate(78,86);c.rotate(.41)
  c.beginPath()
  c.moveTo(-23,-64);c.lineTo(29,-64);c.lineTo(29,49)
  c.quadraticCurveTo(29,68,11,68);c.lineTo(-59,68)
  c.bezierCurveTo(-84,68,-86,29,-60,26)
  c.lineTo(-23,17);c.closePath();c.fillStyle=oat;c.fill();c.clip()
  c.fillStyle=ink;c.fillRect(-23,-62,52,9)
  for(let i=0;i<=n;i++)c.fillRect(-25,-46+i*10,60,5)
  disc(c,26,58,24,ink);disc(c,-74,41,24,ink)
  c.restore()
}
export function laundry(ctx){
 const {a,g,s,finish,reward}=ctx
 const board=mat(ctx,1.14,1.012,'#a43740',712,.448,.583)
 const {k}=board
 const rngs=rng(s.id+':'+g.day+':'+(g.profile.records.sockPlay||0))
 const slide=compass(g,4,3)
 const stack=shuffle(socks.concat(socks),rngs)
 const entries=stack.map((v,i)=>{
   const x=(i%4-1.5)*.272,z=(floor(i/4)-1)*.324+.583
   const h=.481
   const pad=k.box(x,h,z,.242,.032,.286,oat)
   const top=k.face(x,h+.019,z,.229,.27,160,189,true)
   top.draw(c=>knit(c,v))
   const back=k.face(x,h+.022,z,.229,.27,124,151,true)
   back.draw(c=>{
     c.fillStyle=ink;c.fillRect(0,0,124,151);c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(6,7,112,138)
     c.fillStyle='#418779';c.fillRect(16,17,92,117)
     loon(c,62,69,1.195);labels(c,'B U',62,113,'23px Graduate',oat)
   })
   return {v,i,pad,back,top,won:false,lift:0}
 })
 let t=0,score=0,selected=0,first=-1,second=-1,wait=0,tries=0,done=false
 function choose(i=selected){
  if(done||second!==-1||first===i||entries[i].won)return
  g.sound('page');selected=i
  if(first===-1){first=i}
  else {second=i;wait=.802;tries++}
 }
 function next(){
   for(let j=0;j<12;j++){
    selected=(selected+1)%12
    if(!entries[selected].won)break
   }
   g.sound('focus')
 }
 function update(dt){
   t+=dt
   selected=slide(dt,selected)
   if(second>=0){
     wait-=dt
     if(wait<=0){
       if(entries[first].v===entries[second].v){
         entries[first].won=true;entries[second].won=true
         score++;g.sound('ivory'+(1+(score+1)%4))
         if(score===6){
           done=true
           const best=g.profile.records.socks||100000
           g.profile.records.socks=min(best,tries)
           g.profile.records.sockPlay=(g.profile.records.sockPlay||0)+1
           reward('social',52,5,'A full load · '+tries+' turns',null,tries<best?24:4)
           finish(1.25)
         }else next()
       }else g.sound('rustle')
       first=second=-1
     }
   }
   for(const entry of entries){
     const {i,won,pad,top,back}=entry
     const up=i===first||i===second||won
     const focus=i===selected
     const flat=up?1:0
     entry.lift+=clamp(flat-entry.lift,-dt*4.5,dt*5.5)
     const h=.486+(focus?.022:0)+.058*sin(PI*entry.lift)
     const w=abs(cos(PI*entry.lift))*(won?.82:1)
     pad.material=k.paint(focus?gold:won?sky:oat,true)
     pad.position.y=h;pad.scale.x=.248*w
     for(const obj of [top.obj,back.obj]){
       obj.position.y=h+.018;obj.scale.x=.216*w
     }
     top.obj.visible=entry.lift>.5;back.obj.visible=!top.obj.visible
   }
   a.brief={title:'Sock Exchange',stat:score+' / 6',sub:tries?tries+' turns':'Find all the pairs'}
 }
 return {...board,stack,update,point(x,y){choose(clamp(floor(x*4),0,3)+clamp(floor(y*3),0,2)*4)},controls:()=>[choice('Turn over','pick',()=>choose()),choice('Next','arrow',next)]}
}

const faces=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
const suit=i=>floor(i/13),rank=i=>i%13
const strength=i=>rank(i)===0?11:min(rank(i)+1,10)
export function total(hand){
 const counts=[0,0,0,0]
 for(const i of hand)counts[suit(i)]+=strength(i)
 const same=hand.every(i=>rank(i)===rank(hand[0]))
 return same?30.5:max(...counts)
}
function decal(c,which,x,y,r){
 const q=suit(which),red=q===0||q===2
 c.save();c.translate(x,y);c.scale(r/50,r/50)
 c.fillStyle=red?brick:ink
 if(q===2){
   c.beginPath();c.moveTo(0,-54);c.lineTo(39,0);c.lineTo(0,54);c.lineTo(-39,0);c.closePath();c.fill()
 }else if(q===1){
   for(const [u,v] of [[-22,13],[22,13],[0,-22]])disc(c,u,v,24,ink)
   c.fillRect(-7,14,14,32);c.fillRect(-19,41,38,6)
 }else {
  if(q===3){c.fillRect(-7,0,14,50);c.fillRect(-16,44,32,6);c.rotate(PI)}
  c.beginPath();c.moveTo(0,48);c.bezierCurveTo(-103,-28,-13,-63,0,-29);c.bezierCurveTo(16,-63,104,-27,0,48);c.fill()
 }
 c.restore()
}
export function card(c,i){
 c.fillStyle=oat;c.fillRect(0,0,200,290)
 c.strokeStyle='#daba79';c.lineWidth=4;c.strokeRect(8,8,184,274)
 if(i<0){
  c.fillStyle=brick;c.fillRect(13,13,174,264)
  for(let j=-3;j<7;j++)wire(c,12,110+j*27,188,182+j*27,2,'#eca052')
  disc(c,100,144,67,oat);loon(c,101,146,1.44);return
 }
 for(const side of [1,-1]){
   c.save()
   if(side<0){c.translate(200,290);c.rotate(PI)}
   labels(c,faces[rank(i)],38,47,'58px Graduate',suit(i)%2?ink:brick,48)
   decal(c,i,38,96,19)
   c.restore()
 }
 decal(c,i,100,145,51)
}
// A 31 variant passed around in Swift House. One open card a turn,
// 5 deals each. Your best suit counts, so watch what your neighbour takes.
export function game(ctx){
 const {a,g,s,finish,reward}=ctx
 const board=mat(ctx,1.35,1.23,'#105149',785,.078,-.138),{k,sheet}=board
 const pr=g.profile
 const deck=shuffle(Array.from({length:52},(_,i)=>i),rng('sue'+(pr.records.games||0)+'D'+g.day))
 const me=deck.splice(0,3),them=deck.splice(0,3)
 let top=deck.pop(),who=0,step=1,chosen=0,t=0,wait=0,done=false,drew=true,changed=true,played=0,first=false
 const nav=compass(g,4,1)
 const props=[]
 function drawSpot(x,z,w,id,ally){
   const f=k.face(x,.111,z,w,w*1.45,200,290,true)
   const pad=k.box(x,.099,z,w+.021,.017,w*1.45+.024,oat)
   props.push({f,pad,id,ally,x,z})
 }
 for(let j=0;j<3;j++)drawSpot((j-1)*.277,.247,.202,j,true)
 for(let j=0;j<3;j++)drawSpot((j-1)*.235,-.524,.179,j,false)
 drawSpot(.023,-.122,.212,3,true)
 function refresh(){
   board.felt()
   sheet.draw((c,w,h)=>{
     const score=total(me),a=total(them)
     const crop=done?'FINAL HAND':who?'SUE':'YOU'
     labels(c,crop,185,h*.46,'43px Graduate',oat,216)
     labels(c,step+' / 5',185,h*.55,'37px Barlow',gold)
     labels(c,score+'',w-76,h*.815,'41px Graduate',gold,91)
     labels(c,done?a+'':'?',w-76,h*.169,'41px Graduate',oat,93)
     labels(c,'PASS',w-157,h*.512,'43px Graduate',chosen===3?gold:oat,142)
     labels(c,'SUE',84,h*.163,'29px Graduate',oat)
     labels(c,'YOU',84,h*.83,'29px Graduate',oat)
   })
   for(const p of props){
     const n=p.id===3?top:p.ally?me[p.id]:done?them[p.id]:-1
     p.f.draw(c=>card(c,n))
   }
 }
 function swap(i,player){
  if(i===3)return
  const source=player?me:them
  const was=source[i];source[i]=top;top=was
  played+=player?1:0
 }
 function next(){
   if(!who&&!done){chosen=(chosen+1)%4;g.sound('focus');refresh()}
 }
 function act(){
    if(who||done)return
    swap(chosen,true);if(chosen===3)top=deck.pop()
    who=1;wait=.922;drew=false;g.sound('page');refresh()
 }
 function opponent(){
   let best=total(them),n=3
   for(let j=0;j<3;j++){
     const hand=[...them];hand[j]=top
     const value=total(hand)
     if(value>best){best=value;n=j}
   }
   swap(n,false);if(n===3)top=deck.pop()
   g.sound('page');who=0;chosen=0
   if(step===5||total(me)===31||total(them)===31){
     done=true
     const win=total(me)>total(them),title=win?'You win':total(me)<total(them)?'Sue wins':'A tie'
     const score=total(me)
     pr.records.games=(pr.records.games||0)+1
     pr.records.high31=max(score,pr.records.high31||0)
     if(!played)g.notice('All passes · Sue deals again')
     else if(win)reward('social',57,7,'Swift House · '+score,null,13)
     else g.award('social',6,0,'Card club')
     a.brief={title,stat:score+' – '+total(them),sub:'Best suit counts'}
     g.save();finish(3.4)
   }else step++
   refresh()
 }
 function update(dt){
   t+=dt
   if(!done){
    if(who){
     wait-=dt
     if(wait<=0)opponent()
    }else{
     const v=nav(dt,chosen)
     if(v!==chosen){chosen=v;g.sound('focus');refresh()}
    }
    if(!done)a.brief={title:'Thirty-one',stat:total(me)+' pts',sub:who?'Sue’s turn':'Build one suit · Ace = 11'}
   }
   for(const o of props){
     const selected=o.ally&&o.id===chosen&&!done&&!who
     const dy=(selected?.042:0)+(o.id===3&&who?.033*sin(wait*PI):0)
     o.f.obj.position.y=.110+dy;o.pad.position.y=.097+dy
     o.pad.material=k.paint(selected?gold:ink,true)
   }
 }
 refresh()
 function point(x,y){
   if(y>.589){chosen=clamp(round((x-.5)*1.35/.277+1),0,2);refresh()}
   else if(x>.67&&y>.29){chosen=3;refresh()}
 }
 return {...board,me,them,point,update,state:()=>({top,step,chosen,done,who}),controls:()=>who?[]:[
   choice(chosen===3?'Pass':'Swap','disc',act),choice('Next card','arrow',next)
 ]}
}
