// A little pickup play makes the use of each field visible from the path.
// The pair on each nearby pitch borrows the same equipment and people as
// the actual match. Repeated visits catch them in different phases of play.
import {speech} from './earshot.js'
import {register,sideline} from './teammates.js'
import {pickup} from './pickup.js'
import {flagClub} from './receivers.js'
import {ball,runner,smooth,clamp,blend,toward,gap,advance} from './fields.js'
const {sin,cos,abs,min,max,hypot,PI,floor}=Math
const clubs={
 football:flagClub,
 hoops:{seeds:[19,27],names:['Amélie','North'],point:[0,6],r:.119,play:shootaround,
   talk:[['Cross over if I crowd you.','Show the ball. I’ll jump early.'],
         ['Two bonus points from a gold spot.','Pull it back for one off the glass.']]},
 tennis:{seeds:[31,8],names:['Farah','Gill'],point:[0,0],r:.073,play:rally,
   talk:[['Ring your bell. I’ll send one over.','A lob buys you time to get back to the middle.'],
         ['You take the water side. I get the sunset.','Make them run the width of the court.']]},
 soccer:{seeds:[25,16],names:['Luc','Ro'],point:[0,44],r:.112,play:penalties,
   talk:[['I’m covering two posts and a bell.','I always flinch in the run-up.'],
         ['Jump to chip over the geese.','Bend the shot after you kick. Take the long way round.']]},
 baseball:{seeds:[35,42],names:['Erin','Jay'],point:[1,12],r:.074,play:catchBall,
   talk:[['Take a swing at the gold. The wind will do the rest.','If you see an opening, turn a single into a double.'],
         ['Ring for a catch. Bring your mitt.','A homer counts as four bases. We did the math.']]},
 hockey:{seeds:[14,29],names:['Devin','Hugo'],point:[0,0],r:.111,play:pass,
   talk:[['Reach for it when my stick’s close.','Pull back to play it off the boards.'],
         ['I wear the pads in class, too.','Give it some angle. Catch the goalie leaning.']]}
}
function mixBall(b,p,q,t,lift=0){
 b.u=blend(p.u,q.u,t);b.v=blend(p.v,q.v,t)
 b.h=blend(p.h||b.r,q.h||b.r,t)+4*t*(1-t)*lift
}
function player(p,u,v,angle,h=0){
 p.u=u;p.v=v;p.angle=angle;p.h=h;p.duck=0
 p.pose='';p.left=p.right=null
}
const hoop={u:0,h:3.05,v:12.425}
function shootaround(s,t){
 const {a,c,b,call}=s
 const k=floor(t/5.881),v=t-k*5.881
 const end=sin(k*2.337+.665),before=sin((k-1)*2.337+.665)
 const lateral=4.12*blend(before,end,smooth(v/1.347))
 const rise=clamp((v-1.372)/.651)
 player(a,lateral,4.942+abs(lateral)*.483,0,.314*sin(PI*rise))
 a.angle=toward(a,hoop)
 player(c,1.262,11.687,0)
 c.angle=toward(c,a)
 const arm=sin(PI*clamp((v-1.382)/.633))
 const hand=.775+.233*abs(sin(7.133*v))+.929*arm
 a.right=[.341-.193*arm,hand,-.338,1.459]
 if(arm>.1)a.left=[-.067,hand,-.386,1.483]
 c.pose=v>3.633?'hands':''
 const start=advance(a,.34-.198*arm,.326);start.h=a.h+hand
 const catchPoint=advance(c,.094,.433);catchPoint.h=1.374
 const finish=advance(a,.339,.332);finish.h=.896
 if(v<1.664){
   b.u=start.u;b.v=start.v;b.h=.126+.806*abs(sin(7.133*v))+arm*.921
   if(v>=1.406)b.h=blend(b.h,start.h,smooth((v-1.406)/.246))
   for(const x of [.44,.881,1.321])call(v,x,'dribble')
 }else if(v<2.958){
   const from=advance(a,.154,.363);from.h=2.108
   mixBall(b,from,hoop,(v-1.664)/1.294,2.278)
   call(v,1.664,'toss')
 }else if(v<3.392){
   mixBall(b,hoop,{u:.14,h:b.r,v:12.199},(v-2.958)/.434,.204)
   if(call(v,2.958,'swish'))s.park.hit(s.f,0,2.78,hoop.v)
 }else if(v<4.027){
   const from={u:.14,h:b.r,v:12.199}
   mixBall(b,from,catchPoint,(v-3.392)/.635,.676)
   call(v,3.392,'bounce')
 }else if(v<4.651){
   mixBall(b,catchPoint,catchPoint,0)
   call(v,4.027,'catch')
 }else{
   mixBall(b,catchPoint,finish,(v-4.651)/1.23,1.39)
   call(v,4.651,'toss')
 }
}
function rally(s,time){
 const {a,c,b,call,kit}=s
 const t=time/1.812,k=floor(t),u=t-k
 const x=j=>sin(1.849*j)*2.87
 const x0=x(k),x1=x(k+1),d=k%2?-1:1
 const first=d===1?a:c,second=d===1?c:a
 player(first,x0-.672*d,-d*10.419,d===1?0:PI)
 player(second,blend(x(k-1),x1,smooth(u*1.124))+.672*d,d*10.419,d===1?PI:0)
 const from={u:x0,h:1.124,v:-9.914*d}
 const bounce={u:blend(x0,x1,.759),h:b.r,v:6.93*d}
 const end={u:x1,h:1.124,v:9.914*d}
 if(u<.759)mixBall(b,from,bounce,u/.759,2.147)
 else mixBall(b,bounce,end,(u-.759)/.241,.448)
 call(u,.759,'bounce',1.812);call(u,.005,'racket',1.812)
 for(const actor of [first,second]){
   const x=actor===first?1-smooth(u/.21):-smooth((u-.88)/.12)
   actor.angle+=x*.381
   actor.right=[.434,1.068+.09*x,-.319-.112*x,1.497]
   kit.gear(actor,'racket',actor===a?'away':'home',actor.right,[-.42+.487*x,-.378,-1.226+.548*x])
 }
}
function penalties(s,t){
 const {a,c,b,call}=s
 const period=5.43,k=floor(t/period),u=t-period*k
 const dir=k%2?-1:1
 const kick=smooth(u/.729)
 const dive=clamp((u-1.016)/.653)
 const lean=sin(PI*dive)
 const shift=1.681*dir*smooth((u-.746)/.614)*(1-smooth((u-2.611)/2.276))
 player(a,shift,51.492,PI,.221*lean)
 a.dive=-.553*dir*lean
 a.left=[-.428,1.153+.109*lean,-.271,1.37]
 a.right=[.427,1.153+.114*lean,-.278,1.37]
 const back=smooth((u-1.626)/2.876)
 player(c,-1.937+1.722*kick*(1-back),37.671+3.351*kick*(1-back),.438)
 const start={u:0,h:b.r,v:41.411}
 const stop={u:dir*1.716,h:1.259,v:51.06}
 if(u<.733)mixBall(b,start,start,0)
 else if(u<1.46){
   mixBall(b,start,stop,(u-.733)/.727,.637)
   call(u,.733,'kick')
 }else if(u<2.24){
   mixBall(b,stop,stop,0)
   call(u,1.46,'trap')
 }else{
   const q=clamp((u-2.24)/2.495),p=1-(1-q)**1.842
   const place={u:dir*.867,h:b.r,v:48.743}
   if(q<.261)mixBall(b,stop,place,q/.261,.465)
   else{
     mixBall(b,place,start,(p-(1-.739**1.842))/.739**1.842)
     b.h+=abs(sin((q-.261)*13.12))*.497*(1-q)**2
   }
   call(u,2.894,'bounce')
 }
}
function catchBall(s,t){
 const {a,c,b,call}=s
 const q=t/2.731,k=floor(q),u=q-k
 const d=k%2?-1:1
 const first=d===1?a:c,second=d===1?c:a
 player(a,-4.882,6.824+1.672*sin(t*.576),0)
 player(c,10.632+2.114*sin(t*.563),18.679,PI)
 a.angle=toward(a,c);c.angle=toward(c,a)
 const pitch=smooth(u*3.973)
 first.right=[.233,1.476+.291*sin(PI*pitch),.247-.685*pitch,1.457]
 second.pose='hands'
 const start=advance(first,.241,-.214+.674*pitch)
 start.h=first.right[1]
 const end=advance(second,0,.424);end.h=1.427
 mixBall(b,start,end,clamp((u-.252)/.665),2.497)
 call(u,.251,'toss',2.731);call(u,.92,'catch',2.731)
}
function pass(s,t){
 const {a,c,b,kit,call}=s
 const q=t/1.457,k=floor(q),u=q-k
 player(a,-1.381+sin(t*1.123)*2.319,-4.643,0)
 player(c,1.614+cos(t*1.204)*1.881,4.886,PI)
 a.angle=toward(a,c);c.angle=toward(c,a)
 const first=k%2?c:a,second=k%2?a:c
 const start=advance(first,.166,1.112),end=advance(second,.156,1.118)
 mixBall(b,start,end,clamp((u-.2)/.58))
 b.h=.059
 call(u,.221,'puck',1.457);call(u,.781,'trap',1.457)
 for(const actor of [first,second]){
   actor.left=[-.159,1.152,-.264,1.36]
   actor.right=[.117,.784,-.468,1.36]
   const tilt=actor===first?.249*sin(PI*clamp((u-.206)/.25)):0
   kit.gear(actor,'stick',actor===a?'away':'home',[0,0,0],[tilt,-tilt,.039])
 }
}
const entries=Object.keys(clubs)
export function practice(g,fields,pool,kit,park){
 const list=entries.map(id=>{
   const club=clubs[id],f=fields[id]
   const center=f.xyz(club.point[0],0,club.point[1])
   register(g,f,club,center)
   const a=runner(),c=runner(),b=ball(0,0,0,club.r)
   a.seed=club.seeds[0];c.seed=club.seeds[1]
   const scene={id,f,center,club,a,c,b,call,kit,park}
   return scene
 })
 const courts=Object.fromEntries(list.map(q=>[q.id,q]))
 const p=g.player,exchange=pickup(g),chatter=sideline(g)
 let active=null,close=1e5,clock=0,delta=0,nextSound=0
 let listening=null,until=0,chat=0
 function call(u,at,name,seconds=1){
   if(active&&u>=at&&u-delta/seconds<at){
    if(close<27&&g.time>nextSound){
     const {f,b}=active
     const loc=f.xyz(b.u,b.h,b.v)
     g.sound(name,loc.x,loc.z,.44)
     nextSound=g.time+.13
    }
    return true
   }
 }
 function stop(){
   if(active){kit.begin(null);pool.hide()}
   active=null;listening=null;exchange.stop();chatter.quiet()
 }
 function extras(court,dt){
   if(!court.pair)return
   for(const q of court.pair){
      pool.show(q.seed,q,court.f,dt)
      kit.body(q)
   }
 }
 // These courts share the same ridge. From the tennis baseline you
 // can see straight through to the basketball end. The neighbours keep
 // playing when you start a match and when you cross between them.
 function nextCourt(f,dt){
   const other=f.id==='tennis'?courts.hoops:f.id==='hoops'?courts.tennis:
      f.id==='football'?courts.soccer:f.id==='soccer'?courts.football:null
   if(!other||g.hour<6.5||g.hour>21.8)return
   const eye=g.camera.position
   const radius=g.quality===0?48:66
   if((other.center.x-eye.x)**2+(other.center.z-eye.z)**2>radius*radius)return
   const {club,a,c,b}=other
   const au=a.u,av=a.v,cu=c.u,cv=c.v
   kit.area(other.f)
   const saved=delta
   delta=0
   other.dt=dt
   club.play(other,23.1+g.time)
   delta=saved
   a.look=c.look=0
   b.angle+=dt*8
   kit.ball(b,other.id,true);kit.body(a);kit.body(c)
   a.run=min(6,hypot(au-a.u,av-a.v)/max(dt,.005))
   c.run=min(6,hypot(cu-c.u,cv-c.v)/max(dt,.005))
   pool.show(club.seeds[0],a,other.f,dt)
   pool.show(club.seeds[1],c,other.f,dt)
   extras(other,dt)
   kit.area(f);kit.finish()
 }
 function update(dt){
   if(g.activity||g.menu||p.x> -133){stop();return}
   const indoor=g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z)
   let nearest=null,best=g.quality===0?47:62
   for(const entry of list){
      if(entry.id==='hockey'?indoor?.id!=='arena':indoor||g.hour<6.5||g.hour>21.8)continue
      if(entry.id==='football'&&p.x>=-274&&fields.soccer.inside(p.x,p.z))continue
      if(entry.id==='soccer'&&fields.football.inside(p.x,p.z))continue
      const d=hypot(entry.center.x-p.x,entry.center.z-p.z)
      if(d+(entry===active?-4:0)<best){
        nearest=entry;best=d+(entry===active?-4:0)
        close=d
      }
   }
   if(!nearest){stop();return}
   const changed=active!==nearest
   if(changed){
     stop();active=nearest;clock=23.1+g.time
   }
   const {a,c,f,b,club}=active
   const au=a.u,av=a.v,cu=c.u,cv=c.v
   delta=exchange.active?0:dt
   clock+=dt
   if(g.time>until)listening=null
   pool.hide();kit.begin(f)
   a.look=c.look=0
   active.dt=dt
   club.play(active,clock)
   exchange.update(active,dt)
   b.angle+=dt*8
   kit.ball(b);kit.body(a);kit.body(c)
   extras(active,dt)
   kit.finish()
   a.run=changed?0:min(6,hypot(au-a.u,av-a.v)/max(dt,.005))
   c.run=changed?0:min(6,hypot(cu-c.u,cv-c.v)/max(dt,.005))
   if(listening)listening.look=clamp(Math.sin(toward(listening,f.local(p.x,p.z))-listening.angle),-.82,.82)
   pool.show(club.seeds[0],a,f,dt)
   pool.show(club.seeds[1],c,f,dt)
   nextCourt(f,dt)
   if(listening||exchange.active)chatter.quiet()
   else chatter.listen(active,close,dt)
 }
 function talk(id){
   if(!active||active.id!==id||close>19.7)return
   const {club,a,c,f}=active
   const at=f.local(p.x,p.z),d0=gap(at,a),d1=gap(at,c)
   let i=d0<d1?0:1,who=i===1?c:a,nearest=min(d0,d1)
   if(active.pair)for(let j=0;j<active.pair.length;j++){
      const q=active.pair[j],d=gap(at,q)
      if(d<nearest){nearest=d;who=q;i=2+j}
   }
   if(nearest>3.191)return
   return {label:club.names[i],icon:'talk',run(){
      const line=club.talk[i]
      const done=g.profile.stamps?.['sport.won.'+id]
      const clubTip=g.player.badges?.includes('sport')&&chat%3===0
      const words=clubTip?(g.profile.stamps?.['sport.gordie']?
       'Gordie got a varsity letter. Ate the envelope.':
       'West Field, south bleachers. Ask for Gordie. He’ll fetch.'):
       done&&chat%3===2?'The champ’s back! Make it two?':line[chat%line.length]
      speech(g,f,who,words,2.76,true)
      listening=who;until=g.time+2.681
      p.gesture='wave';p.gestureEnd=g.time+1.111
      chat++
   }}
 }
 return {update,stop,talk,rally:exchange,nextCourt,get active(){return active}}
}
