// Anya's workbench. Mend one of seven campus swatches, or over-stitch
// anything. Patterns are permanent once completed. The last scarf you wear
// also goes in the High Street window, facing both the customer and the road.
import {uncover} from '../worklight.js'
import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix} from '../shore.js'
import {follow} from '../pursuit.js'
import {Sculpt} from '../actors/sculpt.js'
import {signature} from '../actors/embroidery.js'
import {plinth,studio} from './atelier.js'
import {sampler} from './needlework.js'
import {card,gallery,pageWidth,pageHeight,fabric} from './sampler.js'
import {pattern,samples,mending,bobbinX} from './samples.js'
import {move} from './fixtures.js'
import {putOn} from './swatches.js'
const {PI,sin,cos,abs,hypot,min,max,floor,atan,round}=Math
const colours=['Unpick','Vanilla','Honey','Cranberry','Spruce','Blue jay','Saskatoon']
const names=['Second Hand','Mugs','Wren Library','Glasshouse','North Light','Pond','Huntsman']
function portrait(w,h,W,H){
 const a=document.createElement('canvas')
 a.width=w;a.height=h
 const ctx=a.getContext('2d')
 const tex=new T.CanvasTexture(a)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=2
 const mat=new T.MeshBasicMaterial({map:tex})
 const mesh=new T.Mesh(new T.PlaneGeometry(W,H),mat)
 return {ctx,mesh,tex,dispose(){mesh.geometry.dispose();mat.dispose();tex.dispose()}}
}
function stylus(){
 const a=new Sculpt()
 const warm=0xffcb65,silver=0xfff0d0
 a.rod([0,0,0],[.138,.097,-.125],.0003,silver,7,.005)
 a.rod([.131,.092,-.119],[.151,.108,-.139],.006,warm,8)
 a.oval(.151,.108,-.139,.007,.007,.007,warm,8)
 a.pipe([[.143,.104,-.128],[.157,.114,-.121],[.176,.096,-.116],[.191,.061,-.107],[.214,.039,-.137],[.241,.026,-.167]],.002,0xeda636,5)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.306,metalness:.159,emissive:0x4a2c12})
 const mesh=new T.Mesh(a.finish(),mat)
 mesh.visible=false
 return mesh
}
function paints(g,stand,plan,desk){
 // The smallest preset does not need a 3.3 MB upload per crossed stitch.
 const w=g.quality===0?446:pageWidth,h=g.quality===0?540:pageHeight
 const board=portrait(w,h,sampler.w,sampler.h)
 board.ctx.scale(w/pageWidth,h/pageHeight)
 const base=fabric(w,h)
 board.mesh.rotation.x=-PI/2
 board.mesh.name='Second Hand • embroidery hoop'
 const needle=stylus()
 desk.add(board.mesh,needle)
 const art=portrait(512,512,.509,.548)
 const back=art.mesh.clone()
 for(const side of [-1,1]){
   const pos=plan.at(...move(plinth.x,plinth.z,plinth.angle,.307,.186*side),plinth.angle,1.398)
   const m=side===1?art.mesh:back
   m.name='Second Hand • last commission'
   m.position.set(pos.x,pos.y,pos.z)
   m.rotation.y=-pos.yaw+(side<0?PI:0)
   stand.add(m)
 }
 function redraw(q,active){
   card(board.ctx,q,g,active,base)
   board.tex.needsUpdate=true
 }
 function swatch(word){
   gallery(art.ctx,word)
   art.tex.needsUpdate=true
 }
 function dispose(){
   needle.geometry.dispose();needle.material.dispose()
   board.dispose();art.dispose()
 }
 return {needle,redraw,swatch,dispose}
}
function sampleFor(word){
 return samples.findIndex(m=>m.word===word)
}
function current(g){
 const word=signature(g.profile?.notes?.stitch)
 if(word)return {sample:sampleFor(word),paint:2,cells:word.split('').map(Number),x:3,y:3}
 const q={}
 pattern(q,0,!!g.profile?.stamps?.[samples[0].stamp])
 return q
}
const ray=new T.Vector3()
const A=new T.Vector3(),B=new T.Vector3(),centre=new T.Vector3()
function gaps(q){
 const m=samples[q.sample]
 if(!m)return -1
 let missing=0
 for(let j=0;j<49;j++)missing+=+m.word[j]!==q.cells[j]?1:0
 return missing
}
export function tailoring(g,parent,entry){
 const {plan,b}=entry
 const table=plan.at(...move(studio.x,studio.z,studio.r,sampler.x,sampler.z),studio.r,sampler.y)
 const marker=b.stations.find(s=>s.kind==='stitch')
 const group=new T.Group(),desk=new T.Group()
 group.name='Second Hand • work on show'
 group.add(desk);parent.add(group)
 desk.position.set(table.x,table.y,table.z);desk.rotation.y=-table.yaw
 const {player:p,camera:c,view:v}=g
 let q=null,print=null,catalogue=null,swatch=null
 let spin=0,lastTap=-1
 const api={drive:0,group,offer,update,start,dispose,get active(){return q}}
 function near(){
   if(!p||p.mode!=='foot'||!p.grounded||p.airborneRoof||p.gliding)return false
   return hypot(p.x-marker.x,p.z-marker.z)<2.186&&abs(p.y-b.y)<.339
 }
 function open(i){return !i||!!g.profile.discovered[samples[i].place]}
 function completed(i){return !!g.profile.stamps[samples[i].stamp]}
 function choose(i){
   if(!open(i)){
     const target=g.world.buildings.find(b=>b.id===samples[i].place)
     const door=target?.portals?.[0]
     if(target&&door){
       g.navigate({...door,name:target.name,id:target.id})
       q.note='Marked on map';q.until=g.time+1.38
     }
     return
   }
   remember()
   pattern(q,i,completed(i));q.dirty=true;q.done=gaps(q)===0
   q.note='';q.until=0
   g.sound('page')
 }
 function restore(){
   if(!q)return
   const old=q.from
   p.stitch=signature(g.profile.notes.stitch)
   p.goalYaw=old.yaw;p.yaw=old.yaw
   g.lockCamera=false;g.noPosition=false
   Object.assign(v,{yaw:old.cam,pitch:old.pitch,close:false})
   c.fov=old.fov;c.updateProjectionMatrix()
   q=null;catalogue=null
   if(print)print.needle.visible=false
   g.wardrobe()
   follow(g,0,true)
 }
 function done(){
   if(!q||g.time-q.since<.154)return
   const text=q.cells.join('')
   const item=samples[sampleFor(text)]
   const stitch=signature(text)
   const first=!!(item&&!g.profile.stamps[item.stamp]&&g.profile.discovered[item.place])
   putOn(g.profile,stitch,g.day,first)
   if(first)g.award('art',19,0,item.name,item.stamp)
   else if(!item&&stitch&&q.cells.filter(Boolean).length>=6&&!g.profile.stamps['local-scarf']){
     g.award('art',8,0,'One of a kind','local-scarf')
   }else g.sound(stitch?'stamp':'page')
   g.finish()
   const staff=plan.slots.find(n=>n.staff)
   const line=stitch?first?'I’ll hang that one in the window. You keep the pattern.':'That one’s going in the window.':'A fresh start, eh?'
   if(staff&&g.bark)g.bark(line,staff.x,staff.y+1.95,staff.z,2.837)
 }
 function remember(){
   q.history.push({cells:q.cells.slice(),paint:q.paint,sample:q.sample,x:q.x,y:q.y})
   if(q.history.length>72)q.history.shift()
 }
 function unpick(){
   const h=q.history.pop()
   if(!h)return
   Object.assign(q,h,{dirty:true,done:false,drag:-1,note:'',until:0})
   q.done=gaps(q)===0;g.sound('page')
 }
 function blank(){
   remember()
   q.sample=-1;q.done=false;q.cells.fill(0)
   q.x=q.y=3;q.paint=q.paint||3;q.dirty=true;q.note='';q.until=0
   g.sound('page')
 }
 function paint(i){
   q.paint=i;q.dirty=true;q.note=colours[i];q.until=g.time+1.22
   g.sound('select')
 }
 function stitch(x,y,value){
   if(!q||x<0||x>6||y<0||y>6)return
   const i=7*y+x
   if(q.cells[i]===value)return
   q.cells[i]=value
   q.dirty=true;q.tack=g.time
   spin=Math.min(2.82,spin+.881)
   const was=q.done
   q.done=gaps(q)===0
   if(q.done&&!was){
     spin=2.866
     g.sound('success')
   }else if(g.time-lastTap>.077){
     lastTap=g.time
     g.sound(value?'cloth':'page',table.x,table.z,.54)
   }
 }
 function moveThread(x,y){
   const d=max(abs(q.x-x),abs(q.y-y))
   if(d<1)return
   const a=q.x,b=q.y
   q.x=x;q.y=y;q.dirty=true
   if(q.drag<0||y<0||y>6||b<0||b>6)return
   for(let j=1;j<=d;j++)stitch(round(mix(a,x,j/d)),round(mix(b,y,j/d)),q.drag)
 }
 function click(){
   if(!q||g.time-q.since<.156)return
   q.drag=-1
   const {x,y}=q
   if(y===-1){choose(x);return}
   if(y===7){
     if(x===-1)unpick()
     else if(x===7)blank()
     else paint(x)
     return
   }
   remember()
   const i=7*y+x
   const fix=+(samples[q.sample]?.word[i]||0)
   q.drag=q.cells[i]===q.paint?0:q.paint
   if(!q.cells[i]&&fix===q.paint)q.drag=fix
   stitch(x,y,q.drag)
 }
 function motion(dx,dy){
   const y=clamp(q.y+dy,-1,7)
   const x=y===7?clamp(q.x+dx,-1,7):clamp(q.x+dx,0,6)
   moveThread(x,y)
 }
 function key(k){
   if(!q)return false
   if(/^Digit[0-6]$/.test(k)){paint(Number(k.at(-1)));return true}
   if(k==='KeyZ'){unpick();return true}
   return false
 }
 function touch(x,y,phase){
   if(!q)return
   if(phase==='end'||phase==='cancel'){q.drag=-1;q.touch=false;return}
   if(g.time-q.since<.172||phase!=='start'&&!q.touch)return
   ray.set(x*2-1,1-y*2,.19).unproject(c).sub(c.position)
   if(ray.y>=-.00001)return
   ray.multiplyScalar((table.y-c.position.y)/ray.y).add(c.position)
   desk.worldToLocal(ray)
   const u=(ray.x/sampler.w+.5)*pageWidth,w=(ray.z/sampler.h+.5)*pageHeight
   if(u<27||u>799||w<24||w>973)return
   const row=clamp(floor((w-150)/100),-1,7)
   const col=row===7?clamp(round((u-bobbinX(0))/82),-1,7):clamp(floor((u-63)/100),0,6)
   if(phase==='start'){
     q.touch=true;q.drag=-1
     moveThread(col,row)
     click()
   }else if(q.drag>=0&&row>=0&&row<=6)moveThread(col,row)
 }
 function start(){
   if(q||g.activity||!near()||g.noPosition)return false
   const state={id:'stitch',...current(g),history:[],drive:0,drag:-1,tack:-1,dirty:true,note:'',until:0,
     station:marker,exclusive:true,freeze:true,tabletop:true,noMove:true,noJump:true,noLook:true,
     from:{cam:v.yaw,pitch:v.pitch,yaw:p.yaw,fov:c.fov,eye:c.position.clone(),rot:c.quaternion.clone()},
     brief:{title:'Second Hand'},job:{key,touch,mouse:true},stop:restore}
   if(!g.begin(state))return false
   q=state;q.done=gaps(q)===0
   g.lockCamera=true;g.noPosition=true;v.close=true
   p.yaw=p.goalYaw=table.yaw;p.speed=p.vx=p.vz=p.turn=0
   return true
 }
 function offer(){
   if(!q){
     if(g.activity||!near())return
     g.offer({id:'tailor-scarf',label:'Embroider',icon:'art',x:marker.x,y:marker.y+1.011,z:marker.z,r:2.19,priority:19,mark:marker.target,run:start})
     return
   }
   const {x,y,paint}=q,template=y<0,dye=y===7
   const m=template?samples[x]:mending(q)&&samples[q.sample],off=template&&!open(x)
   const tool=dye&&(x===-1?'Undo':x===7?'New swatch':'')
   const name=tool|| (off?names[x]:template?m.name:dye?colours[x]:q.until>g.time?q.note:
     q.done?m.name:m&&!completed(q.sample)?'Mend the gaps':'Your design')
   const stroke=tool?(x===-1?'Undo':'Clear'):template?off?'Mark':'Pattern':dye?'Thread':q.cells[y*7+x]===paint||!paint?'Unpick':'Stitch'
   const missing=gaps(q)
   const sub=tool?x===7?'Start from scratch':q.history.length?'Last change':'No changes':
     template?off?q.until>g.time?q.note:'Step inside to unlock':'Start this pattern':
     dye?'Choose thread':q.done?'Ready to wear':g.pad?'Move · Hold to sew':g.touch?'Drag to stitch':'Drag or hold E to sew'
   const stat=off||tool?'':template?completed(x)?'✓':'19 XP':m&&!completed(q.sample)?q.done?'19 XP':missing+' left':''
   q.brief={title:name,sub,stat}
   g.offer({id:'workroom-stitch',label:stroke,icon:off?'map':'art',priority:102,run:click,
      secondary:{label:q.cells.some(Boolean)?'Wear':'Remove',icon:'pack',run:done}})
 }
 function frame(dt){
   const input=g.input||{}
   if(!q.touch&&!input.actionHeld)q.drag=-1
   const x=input.x||0,y=-(input.z||0),d=max(abs(x),abs(y))
   if(d<.381)q.repeat=0
   else if(g.time-q.since>.202){
     const dx=abs(x)>abs(y)?Math.sign(x):0,dy=dx?0:Math.sign(y)
     const dir=dx+dy*2
     if(!q.repeat||q.dir!==dir||g.time>=q.repeat){
       motion(dx,dy)
       q.repeat=g.time+(q.dir===dir&&q.repeat?.118:.283);q.dir=dir
     }
   }
   const t=smooth(0,.29,g.time-q.since)
   const vertical=c.aspect<=1
   const cover=vertical?max(sampler.h/.498,sampler.w/(.914*c.aspect)):max(sampler.h/.872,sampler.w/(.501*c.aspect))
   const offset=cover*(vertical?.137:-.003)
   uncover(g,desk,1.08,t)
   centre.copy(desk.position)
   A.set(centre.x,centre.y+1.226,centre.z+offset)
   c.position.copy(A)
   c.rotation.set(-PI/2,0,0,'YXZ')
   if(t<1){
     c.position.lerp(q.from.eye,1-t)
     c.quaternion.slerp(q.from.rot,1-t)
   }
   c.fov=mix(q.from.fov,360/PI*atan(cover/2.452),t)
   c.updateProjectionMatrix();c.updateMatrixWorld()
   if(!print)return
   const mesh=print.needle
   mesh.visible=q.y>=0&&q.y<7
   const age=clamp((g.time-q.tack)/.21)
   const u=(113+100*q.x)/pageWidth-.5,w=(200+100*q.y)/pageHeight-.5
   B.set(u*sampler.w+.013,.034-.032*sin(age*PI)+.004*sin(g.time*4.616),w*sampler.h+.009)
   if(mesh.visible)mesh.position.lerp(B,t<.81?1:1-Math.exp(-dt*27))
   mesh.rotation.y=q.x<5?.01:-1.521
   if(q.dirty){print.redraw(q,true);q.dirty=false}
 }
 function update(model,dt){
   if(spin>0){
     const t=min(spin,dt*6.049)
     api.drive+=t*6.282
     spin-=t
   }
   const eye=g.camera?.position
   const close=model&&eye&&hypot(eye.x-b.x,eye.z-b.z)<24
   group.visible=!!(close||q)
   if(!group.visible)return
   if(!print&&typeof document!=='undefined'){
     print=paints(g,group,plan,desk)
   }
   if(q)frame(dt)
   else if(print){
     const text=signature(g.profile?.notes?.stitch)||samples[0].word
     if(catalogue!==text){
       catalogue=text;print.redraw(current(g),false)
     }
     if(swatch!==text){
       swatch=text;print.swatch(text)
     }
   }
 }
 function dispose(){
   print?.dispose();group.removeFromParent()
 }
 return api
}
