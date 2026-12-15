// Ring from the sidelines. The practice keeps moving while the pair sets
// up a pass for you. Nobody takes your stick, moves the camera or opens
// a menu. One step into the ball (or a second ring) sends it home.
import {speech} from './earshot.js'
import {clamp,smooth,blend,gap,toward,advance,angle,palette as C} from './fields.js'
const {sin,cos,min,max,abs,hypot,PI}=Math
const cues={
 hoops:['Street assist','Off the bounce!','swish','toss'],
 tennis:['Half volley','Right on the line.','racket','racket'],
 soccer:['One-two','Top bins!','scores','kick'],
 football:['Spiral pass','Right in the mitts!','catch','toss'],
 baseball:['Long toss','From the lake!','catch','toss'],
 hockey:['Give and go','Beauty, bud.','scores','puck']
}
function arc(b,p,q,t,lift){
 const a=clamp(t)
 b.u=blend(p.u,q.u,a);b.v=blend(p.v,q.v,a)
 b.h=blend(p.h,q.h,a)+4*a*(1-a)*lift
}
function spot(s,p){
 const {id,f,b}=s
 const here=f.local(p.x,p.z)
 const offset=clamp(1.69+(p.speed||0)*.72,1.69,5.37)
 const right=1.114
 const q=f.local(p.x+offset*sin(p.yaw)+right*cos(p.yaw),
   p.z-offset*cos(p.yaw)+right*sin(p.yaw))
 const target={u:q.u,v:q.v,h:id==='hockey'?.061:b.r}
 if(id==='tennis'){
   target.u=clamp(q.u,-4.79,4.79)
   target.v=(here.v<0?-1:1)*clamp(abs(q.v),1.48,11.94)
 }else if(id==='soccer'){
   target.v=clamp(q.v,31.81,49.88)
 }else if(id==='hockey'){
   target.u=clamp(q.u,-6.58,6.58);target.v=clamp(q.v,-12.86,12.86)
 }else if(id==='hoops'){
   target.u=clamp(q.u,-6.92,6.92);target.v=clamp(q.v,-11.18,11.18)
 }
 return target
}
function goal(s,tip){
 const side=tip.v<0?-1:1
 switch(s.id){
   case 'hoops':return {u:0,h:3.05,v:side*12.425}
   case 'soccer':return {u:tip.u>0?-2.742:2.742,h:1.824,v:52.61}
   case 'hockey':return {u:tip.u>0?-.642:.642,h:.061,v:15.577*side}
   case 'tennis':return {u:tip.u>0?-3.914:3.914,h:.076,v:-10.679*side}
   case 'baseball':case 'football':{
    const out=gap(s.a,tip)>gap(s.c,tip)?s.a:s.c
    return {...advance(out,0,.392),h:1.295,catcher:out}
   }
 }
}
export function pickup(g){
 const p=g.player
 let play=null,heard,again=-1
 const first=new Set()
 function meet(s,here){
   const {id,a,b,c,f}=s
   if(!f.inside(p.x,p.z)||abs(p.y-f.y)>1.2||min(gap(here,a),gap(here,c))>11.53)return
   if(!(p.mode==='foot'||p.mode==='bike')||p.speed>7.56)return
   const tee=spot(s,p)
   const host=gap(a,b)<gap(c,b)?a:c
   const key='sport.reply.'+id
   const hand=id==='hockey'?.071:id==='soccer'?.116:1.23
   const start={...advance(host,.21,.494),h:hand}
   const entry=clamp(.258+gap(start,b)/24,.258,.846)
   const length=entry+clamp(gap(start,tee)/12,.663,1.846)
   play={key,tee,host,source:{...b},start,entry,length,time:0,phase:'feed',answered:false}
   const at=f.xyz(host.u,2,host.v)
   if(!first.has(id)&&!g.profile.stamps?.[key]){
     first.add(id)
     speech(g,f,host,'Step into it. Or ring back!',2.54)
   }else g.sound('hello',at.x,at.z,.496)
 }
 function update(s,dt){
   const bell=g.bellTap
   const fresh=bell&&bell!==heard&&g.time-bell.time<.151
   heard=bell
   if(!play&&(!fresh||again>g.time))return
   const {f,a,c,b,id,park,kit}=s,here=f.local(p.x,p.z)
   if(!play)meet(s,here)
   if(!play)return
   const k=play,origin={u:b.u,h:b.h,v:b.v}
   if(id==='football')b.heading=toward(b,k.end||k.tee)
   const {tee,host,entry,start,length}=k
   const [title,quip,noise,pass]=cues[id]
   const flat=id==='hockey'
   const shot=(name,pt,gain)=>{
     const r=f.xyz(pt.u,0,pt.v)
     g.sound(name,r.x,r.z,gain)
   }
   const stage=state=>{k.time=0;k.phase=state}
   const age=k.time+=dt
   const nearby=gap(here,tee)<10.23&&abs(p.y-f.y)<2.2
   if(fresh&&nearby&&(k.phase==='receive'||k.phase==='feed'&&age>.16))k.answered=true
   if(k.phase==='feed'){
     if(age<entry)arc(b,k.source,start,age/entry,flat?0:.55)
     else{
       if(age-dt<entry)shot(pass,start,.62)
       const u=clamp((age-entry)/(length-entry))
       arc(b,start,tee,u,flat?0:id==='soccer'?.318:id==='tennis'?2.042:1.256)
       if(u>=1){
         if(!flat)shot('bounce',tee,.466)
         stage('receive')
       }
     }
   }else if(k.phase==='receive'){
     Object.assign(b,tee)
     b.h+=flat?0:Math.exp(-2.61*age)*.682*abs(sin(age*8.72))
     const near=gap(here,b)
     const pulse=(age*1.48)%1
     kit.ring(b.u,.033,b.v,.253+.449*pulse,C.cream)
     if(nearby&&near<1.304&&p.grounded)k.answered=true
     if(k.answered&&nearby){
       k.end=goal(s,tee)
       k.from={u:b.u,h:b.h,v:b.v}
       k.duration=clamp(.456+gap(tee,k.end)/15.84,.713,1.76)
       shot(pass,tee,.778)
       stage('strike')
     }else if(age>7.14||!nearby){
       k.from=tee;stage('recover')
     }
   }else if(k.phase==='strike'){
     const t=clamp(age/k.duration),goal=k.end
     if(goal.catcher)Object.assign(goal,advance(goal.catcher,0,.392))
     const rise=flat?0:id==='soccer'?1.16:id==='tennis'?2.45:id==='hoops'?2.61:4.8
     arc(b,k.from,goal,t,rise)
     if(flat){
       const edge=tee.u<0?-7.813:7.813
       b.u=blend(tee.u,edge*2-goal.u,t)
       if(abs(b.u)>7.813)b.u=2*edge-b.u
     }
     if(t===1){
       if(id!=='baseball')park.hit(f,b.u,b.h,b.v)
       shot(noise,b,.947)
       const loc=f.xyz(b.u,b.h,b.v)
       g.fx('stars',loc.x,loc.y,loc.z)
       if(!g.profile.stamps?.[k.key]){
         speech(g,f,host,quip,1.94,title+' · '+f.name)
         g.award('sport',6,0,title,k.key)
       }
       k.from=goal;stage('recover')
     }
   }else{
     const t=clamp(age/1.035)
     if(k.answered&&id==='hoops'&&t<.224){
       arc(b,k.from,{u:k.from.u,v:k.from.v,h:.486},t/.224,0)
     }else{
       const drop=k.answered&&id==='hoops'
       arc(b,drop?{...k.from,h:.486}:k.from,origin,drop?(t-.224)/.776:t,flat?0:.917)
     }
     if(t===1){again=g.time+2.37;play=null;return}
   }
   for(const q of [a,c]){
     q.look=clamp(angle(q.angle,toward(q,b)),-.806,.806)
     if(k.phase==='recover'&&k.answered&&k.time<.851)q.pose='cheer'
     if(!flat&&id!=='tennis'&&id!=='soccer'&&k.phase==='feed'&&q===host){
       const stretch=smooth(age/entry)
       q.right=[.274,1.17+.123*stretch,-.232-.251*stretch,1.423]
     }
   }
   if(k.answered&&k.phase==='strike'){
     kit.dot(b.u,b.h,b.v,b.r*1.113,C.gold)
   }
 }
 function stop(){play=null;again=-1}
 return {update,stop,get active(){return play}}
}
