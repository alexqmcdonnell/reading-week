import {Sculpt,PI,sin,cos,min,max,abs,smooth,mix,clamp,angle,wrap,gap,
 group,earth,gilt,glow,ochre,mould,motion,wake,gratitude} from './foundry.js'
import {performer,understudy} from './artist.js'
import {footlights} from './footlights.js'

const changes={
 autumn:[0,1,2,4,5,6,7],winter:[0,2,3,4,5,6,7],
 spring:[0,1,2,3,4,5,7],summer:[0,1,2,4,5,4,7]
}
const houseTime=[244,307,412,264,296,462]
function valid(song){
 return Array.isArray(song)&&song.length===7&&song.every(n=>Number.isInteger(n)&&n>=0&&n<=7)
}
function keyAt(p,home,rotation,last){
 if(abs(home.y-p.y)>.62||!p.grounded||p.gliding||p.mode!=='foot'&&p.mode!=='bike')return -1
 const r=gap(p,home)
 if(r<1.227||r>4.512)return -1
 const raw=wrap(angle(home,p)-rotation)/.292+3
 if(last!==-1&&abs(last-raw)<.589)return last
 const n=Math.round(raw)
 return n<0||n>6?-1:n
}
function potato(shop,stage){
 const a=new Sculpt()
 // A single stolen chip. A gull with seven encores gets a speaking role.
 a.block(0,0,0,.067,.297,.067,gilt,.021,8,5)
 a.block(.016,-.036,.028,.019,.182,.025,glow,.008,8)
 a.block(0,-.143,0,.057,.021,.053,ochre,.009,8)
 const chip=shop.mesh(stage,a)
 return chip
}
export function encore(g){
 const p=g.player,pr=g.profile,w=g.world
 const yaw=PI*.5-.076
 const home=earth(w,61.086,-13.692)
 const shop=mould(g,'Seven Encores')
 const stage=group(shop.root,home.x,home.y,home.z,yaw)
 const house=footlights(shop,stage)
 const star=performer(shop,stage),gull=understudy(shop,stage)
 star.root.position.y=.659
 w.box(home.x,home.z,2.954,1.807,yaw,home.y-.167,home.y+.736,'foundry')
 w.disc(home.x,home.z,.393,home.y+.6,home.y+2.56,'foundry')
 const chip=potato(shop,stage)
 const q={...home,id:'encore',phase:'still',ready:false,root:shop.root,stage,at:house.at,steps:[],update}
 const sound=wake(g,q,home,1.34,6.461)
 const last=Array(7).fill(-9)
 let since=-19,played=-19,finished=-9,heard=-90,held=-1,note=0
 let hand=1,bow=0,smile=0,kick=0,lift=0,hope=0,face=0
 let cadence=[]
 let memory=null,repeat=-1,next=0,letter=-1,paid=false,cried=false,applause=false
 const at=house.at(3),sfx=(what,level=1,where=at)=>g.sound(what,where.x,where.z,level)
 const shine=(k,key,strength=1)=>{
   note=k
   last[k]=played=g.time
   sfx('key'+key,.76*strength,house.at(k))
 }
 function hush(){
   q.phase='still';q.steps=[];note=0
   letter=-1
   memory=null
 }
 function enter(){
   q.phase='ready';since=g.time;hope=0;letter=-1;cadence=[]
   sfx('gear',.58)
 }
 function play(k){
   const key=changes[g.season.key]?.[k]??k
   if(q.phase==='still'||q.phase==='replay')enter()
   if(q.steps.length)cadence.push(Math.round(clamp(g.time-played,.097,1.418)*1000))
   shine(k,key)
   q.steps.push(key)
   if(q.steps.length>=7){
     q.phase='finale';finished=g.time;paid=cried=applause=false
     // On the first pass write immediately. Even dashing past the
     // seventh key leaves something real in the paper theatre.
     pr.notes.encore=q.steps.slice(0,7)
     pr.notes.encoreTiming=cadence.slice(0,6)
     const fresh=!pr.stamps['casting.encore']
     gratitude(g,home,'encore','music','Seven encores','That’s his chip.','Still in the union.')
     if(!fresh)g.save()
   }
 }
 function replay(){
   const tape=pr.notes.encore
   memory=valid(tape)?tape:[0,2,4,2,5,4,7]
   // Run the same syncopations back, including a hesitation on the
   // landing. Only very long pauses (going for lunch) are cut short.
   const beat=pr.notes.encoreTiming
   cadence=valid(tape)&&Array.isArray(beat)&&beat.length===6&&
     beat.every(n=>Number.isInteger(n)&&n>=97&&n<=1418)?beat:houseTime
   q.phase='replay';heard=since=g.time;letter=0;next=since+.244
   sfx('gear',.54)
 }
 // The hat comes off. The gull steals the chip on the way by and
 // settles back on the pipe, just in time to look uninvolved.
 function flight(t,end){
   const bird=gull.root
   const old=!!pr.stamps['casting.encore']
   const u=end<0?0:smooth(.113,1.16,end)
   const v=end<0?0:smooth(1.17,2.91,end)
   const active=end>=0
   const perch={x:-.925,y:2.727,z:-.532}
   const pivot=PI*.508
   let x=perch.x,y=perch.y,z=perch.z,a=pivot
   let spread=.014
   if(active){
     const arc=sin(PI*(u+v)*.5)
     x=mix(mix(perch.x,-.36,u),perch.x,v)+1.54*sin(PI*v)
     y=mix(perch.y,3.161,u-v)+.862*sin(PI*u)+.768*sin(PI*v)
     z=mix(perch.z,.039,u-v)+.882*sin(PI*v)
     a=pivot+2*PI*smooth(0,.995,v)
     spread=smooth(.11,.37,end)*smooth(2.85,2.39,end)
     bird.rotation.z=.121*arc+.19*sin(PI*v*2)
   }else bird.rotation.z=.074*smile
   bird.position.set(x,y,z)
   bird.rotation.x=active?.131*sin(PI*u*2)-.196*sin(v*PI):.086*smile
   bird.rotation.y=a+(!active?.202*smile*sin(t*2.16):0)
   gull.flap(t,spread)
   if(active&&end<1.149){
     const rise=clamp((end-.344)/.805)
     chip.visible=rise>.02
     chip.position.set(0,2.389+.881*rise*(2-rise),.034)
     chip.rotation.z=-.073+rise*PI*2
   }else{
     chip.visible=active||old
     chip.position.set(x+sin(bird.rotation.y)*.374,y+.091,z+cos(bird.rotation.y)*.374)
     chip.rotation.z=-.301+.13*sin(t*9.56)*spread
   }
 }
 function update(dt,d,open,tap){
   const t=g.time
   const hidden=d>96&&gap(home,g.camera.position)>93
   const still=q.phase==='still'
   const call=sound.listen(d,open,tap,still)
   shop.root.visible=!hidden
   if(hidden||d>29&&gap(home,g.camera.position)>29){
     held=-1
     if(!still)hush()
     return
   }
   const eligible=open&&!g.activity&&d<7.04&&!w.indoor(p.x,p.z)&&!p.airborneRoof&&p.speed<13
   const key=eligible?keyAt(p,home,yaw,held):-1
   const step=key>=0&&(held!==key||!!tap)
   held=key
   if(eligible&&q.phase!=='finale'){
     if(step)play(key)
     else if(call||tap&&q.phase==='ready'&&q.steps.length===0){
       if(valid(pr.notes.encore))replay()
       else enter()
     }
   }
   if(q.phase==='still'&&open&&d<12.6&&t-heard>68){
     // The house runs its own matinée. A little earlier in winter.
     const curtain=g.season.key==='winter'?16.25:g.season.key==='summer'?20.25:18.25
     if(g.hour>=curtain&&g.hour<curtain+.31&&repeat!==g.day){
       replay();repeat=g.day
     }
   }
   if(q.phase==='replay'){
     if(letter<7&&t>=next){
       const pitch=memory[letter]
       let idx=(changes[g.season.key]||changes.autumn).indexOf(pitch)
       if(idx<0)idx=min(pitch,6)
       shine(idx,pitch,.792)
       letter++;next+=(cadence[letter-1]??530)*.001
     }else if(letter>=7&&t>next+.627)hush()
   }
   const age=t-since,after=t-played
   const end=q.phase==='finale'?t-finished:-1
   if(end>0){
     if(!cried&&end>.317){sfx('wings',.686);cried=true}
     if(!paid&&end>1.171){
       paid=true;sfx('gull',.75)
       g.fx?.('stars',home.x,home.y+3.17,home.z)
     }
     if(!applause&&end>2.123){sfx('clap',.635);applause=true}
     if(end>3.384)hush()
   }
   if(q.phase==='ready'&&(max(since,played)<t-17||d>15||!open))hush()
   const active=q.phase!=='still'
   const count=q.phase==='replay'?letter:q.steps.length
   const beat=sin(PI*clamp(after/.427))
   const opening=active&&age<.882?sin(PI*smooth(.019,.881,age)):0
   const inAir=min(1,max(0,p.y-home.y-.047))*(active&&d<6?1:0)
   const flourish=end<0?0:sin(PI*smooth(.601,1.821,end))
   const thanks=end<0?0:sin(PI*smooth(1.491,3.147,end))
   const blink=motion(.358,sound.since)
   const dt10=clamp(dt*10)
   face=mix(face,active?clamp(wrap(angle(home,p)-yaw),-1.26,1.26):blink,dt10)
   smile=mix(smile,active?1:0,dt10)
   const side=active?(note===3?(count%2?.73:-.73):(note-3)/3):1
   hand=mix(hand,side,dt10)
   kick=mix(kick,active?beat:0,clamp(dt*17))
   bow=mix(bow,max(opening*.66,thanks),dt10)
   lift=mix(lift,max(flourish,.541*inAir),clamp(dt*14))
   hope=mix(hope,max(beat*.21,inAir),dt10)
   house.bell.rotation.x=blink
   star.pose(t,hand,face,kick,bow,lift,hope,smile)
   flight(t,end)
   const light=smooth(.49,-.01,after)*.55+.25*abs(blink)
   const glow=end<0?0:smooth(0,.253,end)*smooth(3.332,2.421,end)
   house.glowAt(t,d,active,count,active&&after<.514?note:-1,light,last,glow)
   shop.sheen(smile*.531+light*.54)
 }
 flight(0,-1)
 shop.root.visible=false
 return q
}
