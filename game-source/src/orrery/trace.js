import * as T from '../vendor/three.module.js'
import {fit} from './table.js'
import {skyMatrix} from '../north/catalog.js'
import {axes,rollFor,maxStars,centred} from './figures.js'
import {distance,confine,snap,stroke,usable} from './pencil.js'
import {letters,centres,typePoint,positions,spools,radius} from './engrave.js'
const {max,min,hypot,atan,atan2,PI,abs,sign,round,floor}=Math
export const lensRadius=1.273
const residue=(i,n)=>(i+n)%n
function suggest(id,ink){
 const [n,h]=ink.reduce(([n,h],[x,y],i)=>[n+x,h+abs(y*(1+i))],[id*137,id*61])
 return [abs(round(n/137))%spools[0].length,round(h/103)%spools[1].length]
}
function title(q){return q.custom.trim()||spools[0][q.word[0]]+' '+spools[1][q.word[1]]}
function orient(v,m){return v.clone().applyMatrix3(m)}
export function trace(g,sky,album,projector,room,activity){
 const c=g.camera,v=g.view,{site,b}=room
 const initial=album.drafts.findIndex(Boolean)
 const slot=initial>=0?initial:album.plates.findIndex(x=>!x)
 const q={mode:'album',slot:slot<0?album.latest:slot,album,ink:[],custom:'',tip:[0,0],word:[0,0],column:0,
     row:0,keycap:0,erase:false,full:false,dirty:true,touch:g.touch}
 const frame={x:.5,y:.5,w:1,h:1}
 let x=0,y=0,oldX=0,oldY=0,last=0,driftX=0,driftY=0,start=0,receipt=null,exposed=false
 let drag=null,held=false,paused=false,played=0
 const line=new T.Matrix4(),view=new T.Quaternion(),pos=new T.Vector3()
 const {target:t}=site
 activity.noMove=activity.noLook=activity.tabletop=true
 // A locked desktop mouse can draw one continuous stroke. The controller
 // uses the same pressure flag. On glass the pencil sits under the finger.
 activity.drawShot={
   get enabled(){return q.mode==='draw'&&!g.touch},
   grab(){},move(){},release(){},
   cancel(){endLine();held=false}
 }
 function shift(mode){
   if(q.mode==='watch'){projector.show(-1);g.magnification=1}
   q.mode=mode;q.dirty=true;drag=null;held=false;oldX=oldY=driftX=driftY=0
   start=g.time;activity.brief=null
   if(mode==='watch'){
     q.opening=0
     q.reflection=centred(album.plates[q.slot].ink)
   }
 }
 function cursor(X,Y){
   const next=confine(X,Y)
   // Keep sub-pixel mouse and stick movement, especially for closed
   // loops. Only the pencil mark itself is quantized.
   const push=min(1,1000/(hypot(X,Y)||1))
   x=X*push;y=Y*push
   const r=g.touch?96:77
   const nearest=snap(next,drag?drag.base:q.ink,r)
   q.tip=nearest||drag&&distance(next,drag.points[0])<r&&drag.points[0]||next
   q.erase=!drag&&!!nearest&&distance(nearest,q.ink.at(-1))<1
   q.full=q.ink.length>=maxStars;q.dirty=true
 }
 function leave(){
   if(!q.ink.length){album.drafts[q.slot]=null;return}
   const d={ink:q.ink}
   if(q.custom)d.custom=q.custom
   if(q.named)d.word=q.word
   album.drafts[q.slot]=d
 }
 function write(ink,tone=true){
   const prior=q.ink
   q.ink=ink
   if(!q.named)q.word=suggest(q.slot,ink)
   cursor(x,y)
   leave()
   if(tone&&ink.length>prior.length&&g.time-played>.086){
      const pitch=2-floor(ink.at(-1)[1]/500)
      g.sound('ivory'+max(1,min(4,pitch)))
      played=g.time
   }
 }
 function resume(){
   shift('draw')
   const d=album.drafts[q.slot]
   q.named=Array.isArray(d?.word)&&d.word.length===2&&d.word.every((a,i)=>Number.isInteger(a)&&spools[i][a])
   q.custom=typeof d?.custom==='string'?d.custom.slice(0,17):''
   if(q.named)q.word=d.word.slice()
   write(d?.ink?.slice()||[],false)
   cursor(...(q.ink.at(-1)||[0,0]))
 }
 function list(){
   shift('album')
   const k=album.plates.findIndex((p,i)=>!p&&!album.drafts[i])
   if(k>=0)q.slot=k
 }
 function pick(){
   if(album.plates[q.slot]&&!album.drafts[q.slot])shift('watch')
   else resume()
   g.sound('page')
 }
 function edit(){
   const p=album.plates[q.slot]
   if(!p||album.drafts[q.slot])return
   album.drafts[q.slot]={ink:p.ink.slice(),word:p.word,custom:p.custom}
   resume();g.sound('page')
 }
 function undo(){
   if(!q.ink.length){list();return}
   write(q.ink.slice(0,-1),false)
   g.sound('page')
 }
 function label(){
   if(!usable(q.ink)){undo();return}
   shift('name');q.column=0;g.sound('studio')
 }
 function publish(){
   if(!usable(q.ink))return
   const j=q.slot
   skyMatrix(g,sky.matrix)
   album.plates[j]={ink:q.ink.slice(),title:title(q),word:q.word.slice(),custom:q.custom,roll:rollFor(j,sky.matrix),day:g.day||1,home:b.id}
   album.latest=j;album.drafts[j]=null
   exposed=true;projector.stitch();room.changed()
   // Stamp the same snapshot that preserves the new figure. Let the
   // projection finish the flourish before presenting the result.
   const first=album.plates.filter(Boolean).length===1
   if(g.award('sky',first?57:29,0,album.plates[j].title,'asterism-'+j)){
     receipt=g.receipt;g.receipt=null
   }else{g.save();g.sound('stamp')}
   shift('watch')
 }
 function type(){
   q.row=q.keycap=0;shift('type');g.sound('page')
 }
 function proof(){
   q.column=0;shift('name');g.sound('page')
 }
 function change(i,d){
   q.column=i;q.custom='';q.named=true
   q.word[i]=residue(q.word[i]+d,spools[i].length)
   leave();q.dirty=true;g.sound('select')
 }
 function push(letter){
   if(letter==='DEL')q.custom=q.custom.slice(0,-1)
   else if(q.custom.length<17)q.custom+=letter
   leave();q.dirty=true;g.sound('studio')
 }
 function typekey(){
   const j=q.row,k=q.keycap
   if(j===4&&k===2){proof();return}
   push(j===4?(k===1?' ':'DEL'):letters[j][k])
 }
 function operate(dx,dy){
   if(q.mode==='album'){
     if(abs(dx)>abs(dy))q.slot^=1
     else q.slot^=2
   }else if(q.mode==='name'){
     if(abs(dx)>abs(dy))q.column=residue(q.column+dx,3)
     else if(q.column<2){change(q.column,dy);return}
     else q.column=0
   }else if(q.mode==='type'){
     const n=centres[q.row][1]
     if(abs(dx)>abs(dy))q.keycap=residue(q.keycap+dx,n)
     else {
       q.row=residue(q.row+dy,centres.length)
       q.keycap=round((q.keycap/(n-1))*(centres[q.row][1]-1))
     }
   }else return
   q.dirty=true;g.sound('select')
 }
 function key(code){
   if(q.mode==='draw'&&(code==='Backspace'||code==='Delete')){
     held=false;drag=null;undo();return true
   }
   if(q.mode!=='type')return false
   if(/^Key[A-Z]$/.test(code)){push(code[3]);return true}
   if(code==='Minus')push('-')
   else if(code==='Space')push(' ')
   else if(code==='Quote')push('’')
   else if(code==='Backspace'||code==='Delete')push('DEL')
   else if(code==='Enter'||code==='Escape')proof()
   else if(code==='ArrowUp'||code==='ArrowDown')operate(0,code==='ArrowUp'?-1:1)
   else if(code==='ArrowLeft'||code==='ArrowRight')operate(code==='ArrowLeft'?-1:1,0)
   else return false
   return true
 }
 function tableTouch(u,v){
   if(q.mode==='album'){
     const j=+(u>0)+2*(v>0)
     if(distance(positions[j],[u,v])<=324){q.slot=j;pick()}
   }else if(q.mode==='name'){
     if(v>539&&abs(u)<338)type()
     else if(v>-185&&v<575&&abs(u)<790)change(+(u>0),v<254?-1:1)
   }else if(q.mode==='type'){
     let nearest=null,dist=173
     for(let j=0;j<centres.length;j++)for(let i=0;i<centres[j][1];i++){
       const [x,y]=typePoint(j,i),score=hypot((u-x)*(j===4?.5:1),v-y)
       if(score<dist){dist=score;nearest={j,i}}
     }
     if(nearest&&dist<108){
       q.row=nearest.j;q.keycap=nearest.i
       typekey()
     }
   }
 }
 function startLine(){
   const p=q.tip
   drag={points:[p],base:q.ink,erase:q.erase}
   if(!q.erase){
     if(q.full){label();return}
     write(stroke(drag.base,drag.points))
   }
 }
 function moveLine(){
   if(!drag)return
   const a=drag.points
   if(distance(a.at(-1),q.tip)<26)return
   if(a.length>292)drag.points=a.filter((_,i)=>!(i%2))
   drag.points.push(q.tip)
   write(stroke(drag.base,drag.points))
 }
 function endLine(){
   if(!drag)return
   const erase=drag.erase&&drag.points.length===1
   drag=null
   if(erase)undo()
   else cursor(x,y)
 }
 function touch(u,V,state){
   if(state==='end'){endLine();return}
   const h=(u-frame.x)*2000/frame.w,k=(V-frame.y)*2000/frame.h
   if(q.mode!=='draw'){
     if(state==='start')tableTouch(h,k)
     return
   }
   if(state==='move'&&!drag||state==='start'&&hypot(h,k)>1023)return
   cursor(h*1000/radius,k*1000/radius)
   if(state==='start')startLine()
   else moveLine()
 }
 function mark(){
   if(q.full&&!q.erase){label();return}
   startLine();held=true
 }
 function control(dt){
   const i=g.input
   if(q.mode==='watch'||!dt)return
   if(q.touch!==g.touch){q.touch=g.touch;q.dirty=true}
   if(q.mode==='draw'){
     if(held&&!i.actionHeld){held=false;endLine()}
     const dx=dt*(i.x||0)*1571+(i.lookX||0)*1241,dz=-dt*(i.z||0)*1571-(i.lookY||0)*1241
     if((!drag||held)&&hypot(dx,dz)>.01){
       cursor(x+dx,y+dz)
       if(held)moveLine()
     }
     return
   }
   if(q.mode==='type'&&!g.pad)return
   const d=g.time
   driftX+=i.lookX||0;driftY-=i.lookY||0
   let X=abs(i.x)>.51?sign(i.x):0,Y=abs(i.z)>.51?-sign(i.z):0
   if(abs(driftX)>.158||abs(driftY)>.158){
     if(!X&&!Y)operate(abs(driftX)>abs(driftY)?sign(driftX):0,sign(driftY))
     driftX=driftY=0
   }else if((X||Y)&&(X!==oldX||Y!==oldY||d>=last)){
     operate(X,Y);last=d+(X===oldX&&Y===oldY?.183:.407)
   }
   oldX=X;oldY=Y
 }
 function board(zoom=0){fit(c,v,t,frame,2*lensRadius,2.356,zoom)}
 function award(){
   if(!receipt)return
   receipt.until+=g.time-receipt.start
   receipt.start=g.time
   g.receipt=receipt;receipt=null
 }
 function viewPlate(){
   const age=g.time-start-.418
   if(age<0){
     q.opening=.5-.5*Math.cos(PI*(1+age/.418))
     q.dirty=true
     board(q.opening**1.7)
     return
   }
   if(q.opening<1){
     q.opening=1;projector.show(q.slot)
     activity.brief={title:album.plates[q.slot].title}
   }
   skyMatrix(g,sky.matrix)
   const {f,right,up}=axes(q.slot,album.plates[q.slot].roll)
   const u=orient(f,sky.matrix)
   line.makeBasis(orient(right,sky.matrix),orient(up,sky.matrix),pos.copy(u).negate())
   view.setFromRotationMatrix(line)
   c.quaternion.copy(view)
   c.position.set(b.x,b.y+22,b.z)
   v.pitch=atan2(u.y,hypot(u.x,u.z));v.yaw=atan2(u.x,-u.z)
   const field=.293-min(.127,.113*Math.exp(-age*3.463))
   c.fov=atan(field/min(1,c.aspect))*360/PI
   g.magnification=max(1,.547/field)
   if(age>3.255)award()
   if(age>3.15)activity.brief=null
 }
 function before(dt){
   v.close=true
   if(!paused)control(dt)
   paused=false
   if(q.mode==='watch')viewPlate()
   else board()
   c.updateProjectionMatrix()
 }
 function offer(){
   const send=(label,icon,run,second,symbol,other)=>g.offer({
    id:'star-plate',priority:99,label,icon,run,returnKey:q.mode==='type',
    secondary:other?{label:second,icon:symbol,run:other}:null})
   if(q.mode==='draw'){
      const can=usable(q.ink),last=q.full&&!q.erase,album=!can&&(!q.ink.length||q.erase||last)
      send(q.erase||last&&!can?'Undo':last?'Name it':'Set star',q.erase?'book':last?'art':'stars',mark,
           can&&!last?'Name it':album?'Plates':'Undo',can&&!last?'art':'book',album?list:last?undo:label)
   }else if(q.mode==='name'){
     const changing=!!album.plates[q.slot]
     send(q.column===2?'Letters':changing?'Replace':'Send up',q.column===2?'art':'arrow',q.column===2?type:publish,
       'Redraw','art',()=>{shift('draw');g.sound('page')})
   }else if(q.mode==='type'){
     const encode=g.pad||g.touch
     send(encode?'Press':'OK',encode?'art':'accept',encode?typekey:proof,'Set name','accept',encode?proof:null)
   }else if(q.mode==='album'){
     const saved=album.plates[q.slot],draft=album.drafts[q.slot],seen=saved&&!draft
     send(seen?'Look up':draft?'Continue':'Draw stars',seen?'stars':'art',pick,
       seen?'Retouch':saved?'Look up':'Step back',seen?'art':saved?'stars':'foot',seen?edit:saved?()=>shift('watch'):g.finish)
   }else send('Step back','foot',g.finish,'Plates','book',()=>{award();list();g.sound('page')})
 }
 function stop(){
   award()
   if(q.mode==='watch'){projector.show(-1);g.magnification=1}
   room.finished(exposed)
 }
 if(!album.plates.some(Boolean))resume()
 room.started(q)
 before(0);paused=true
 return {before,offer,stop,touch,key,state:q,frame}
}
