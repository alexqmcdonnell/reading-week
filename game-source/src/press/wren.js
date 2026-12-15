import * as T from '../vendor/three.module.js'
import {survey} from '../paper.js'
import {edition,inkLines,impressions,track,sealName,seal,films,sizes} from './blocks.js'
import {stationary,proof,stock} from './atelier.js'
import {bench} from './bench.js'

const {abs,hypot,min,max,PI}=Math
const icon={mugs:'cup',stars:'stars',leaves:'leaf',moose:'leaf',start:'pin',loon:'wave',bell:'bell',camp:'hike',pines:'leaf',bicycle:'bike',air:'plane'}
const skill={mugs:'kitchen',stars:'sky',moose:'wild',leaves:'wild',bell:'social',bicycle:'pedal',air:'jump'}
export function wren(g){
 const {profile:pr,player:p,world:w}=g,book=pr.notes
 const room=w.byId?.get('archives')
 const s=room?.stations?.find(a=>a.kind==='draught')
 const traces=book.tracings=edition({lines:book.tracings}).lines.filter(s=>s[0]===-1).slice(-5)
 const chase=track(g,traces)
 let current=edition(book.wren),active,desk,canvas,printed=-1,editionNo=0,release=0
 let student=null,lastSeen=-8,near=false
 const chart=()=>g.surveySheet??=survey(w,g.touch?1408:1856,g.grove)
 const api={s,chart,before,offer,update,print,under,spots,get current(){return current},get work(){return active?.a}}
 function person(){
   return student??=g.life?.locals.find(n=>n.name==='Félix Noël')
 }
 function print(c){
   if(!current.n)return false
   proof(c,g,current,chart())
   return true
 }
 function under(c,k){
   if(!current.n)return
   inkLines(c,current,k,.79)
 }
 function spots(c,k,points){
   if(!current.n||k>6)return
   for(const [i,[key,x,z,rank]] of current.stamps.entries()){
     const a=points(x,z),size=min(k*sizes[rank],k>1.5?39:26)
     const id='wren-'+i
     if(!a||!a.available(id,size))continue
     seal(c,g,key,a.u,a.v,size,films[current.film])
     a.add({id,x,z,glyph:icon[key]||'art',skill:skill[key]||'art',type:'print',stamp:'wren.first',
             area:'Wren Press № '+current.n,name:sealName(key),info:'My map',dest:{x,z}})
   }
 }
 function inRoom(){
   return s&&p.mode==='foot'&&p.grounded&&abs(p.y-s.y)<.96&&hypot(p.x-s.x,p.z-s.z)<2.457
 }
 function issue(result){
   const first=!current.n
   const distinct=JSON.stringify([current.stamps,current.lines,current.mark,current.film])!==JSON.stringify([result.stamps,result.lines,result.mark,result.film])
   current=book.wren=edition(result)
   pr.preferences.newsprint=false;pr.preferences.wing='press'
   const artist=person()
   if(artist){
     g.life.signed(artist,'We printed your map on both sides. In case you get lost twice.')
     g.life.remember(artist,'maps','Our island, set in type.')
   }
   const fresh=pr.records.lastIssue!==g.day
   if(first||distinct&&fresh){
      pr.records.lastIssue=g.day
      g.award('art',first?36:9,0,'Wren Press',first?'wren.first':undefined)
   }
   if(!pr.stamps['wren.hike']&&current.lines.some(q=>q[0]===-1&&q.length>60)){
     g.award('hike',19,0,'Field notes','wren.hike')
   }
   if(current.stamps.length>=3&&!pr.stamps['wren.detail'])g.award('art',14,0,'Illustrator','wren.detail')
   g.save()
   release=g.time+2.065;editionNo=current.n
 }
 function enter(){
   if(g.activity||!inRoom()||g.lockCamera)return
   const clock=bench(g,s,chart(),current,traces,issue)
   if(clock.begin())active=clock
 }
 function before(dt){
   chase()
   if(active&&active.a===g.activity)active.before(dt)
   else if(active)active=null
 }
 function offer(){
   if(g.activity){if(active?.a===g.activity)active.offer();return}
   if(!inRoom()||p.speed>5)return
   g.offer({id:s.id,label:current.n?'Revise map':'Draw a map',icon:'map',priority:25,
      x:s.x,y:s.y+1.16,z:s.z,through:true,r:2.48,run:enter})
 }
 function drawing(){
   if(!desk){
     canvas=stock(1024,528)
     const ink=new T.CanvasTexture(canvas.canvas)
     ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=4
     const mat=new T.MeshBasicMaterial({map:ink})
     desk=new T.Mesh(new T.PlaneGeometry(s.paper.width,s.paper.depth),mat)
     desk.position.copy(s.target);desk.position.y+=.009
     desk.rotation.set(s.paper.pitch,s.paper.yaw,0,'YXZ')
     desk.name='Wren • the latest printing';g.scene.add(desk)
   }
   if(printed!==current.n){
     stationary(canvas,g,current,chart())
     desk.material.map.needsUpdate=true;printed=current.n
   }
 }
 function update(){
   if(!s)return
   const d=hypot(p.x-s.x,p.z-s.z)
   const here=d<39&&abs(p.y-s.y)<12
   if(here&&!g.menu&&g.scene&&!g.fly&&typeof document!=='undefined'&&!desk)drawing()
   if(desk){
     desk.visible=here&&!g.menu&&(!active||active.a!==g.activity)
     if(desk.visible&&printed!==current.n)drawing()
   }
   if(!inRoom()){near=false;return}
   if(!g.activity&&release&&g.time>release){
     release=0
     const lines=['One for your wings. One in your album.','One copy for every first-year.','We ran out of ink. Blamed the squid.']
     if(person())g.life.say(student,lines[(editionNo-1)%lines.length],2.8,true)
   }else if(!g.activity&&!near&&g.time-lastSeen>33){
     lastSeen=g.time;near=true
     if(person())g.life.say(student,current.n?'Another edition?':'Your own map? The inks are out.',2.8,false)
   }
 }
 return api
}
