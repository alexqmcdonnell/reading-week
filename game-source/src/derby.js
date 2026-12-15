// Loose Leaf Cycling Club. A little local knowledge, a few talented students,
// no prescribed line. The fastest route usually begins with a detour.
import * as T from './vendor/three.module.js'
import {clamp,smooth,mix} from './shore.js'
import {actor} from './actors.js'
import {cycle} from './cycles.js'
import {resetMotion} from './motion.js'
import {follow} from './pursuit.js'
import {loanSign} from './loansign.js'
import {startingLine,angle,approach} from './runup.js'
import {races,prepare,project,ribbon,meetings} from './derby/course.js'
import {carbon,school} from './derby/lesson.js'
import {placard} from './derby/marks.js'
import {finish} from './derby/finish.js'
import {raceTheme} from './derby/theme.js'
export {races}
import {clubFlag} from './commons/flag.js'
const {PI,sin,cos,atan2,max,min,hypot,abs,floor,round}=Math
const red=0xad2d31,honey=0xffbf29,cream=0xfff0ce,spruce=0x104845
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const wrap=t=>atan2(sin(t),cos(t))
const v=(x,y,z)=>new T.Vector3(x,y,z)
// Centre of the bike, swept between ticks. Both directions work so the
// cut through the market and the downhill trail are equally legitimate.
export function crossing(a,b,gate,width=5.392){
 const u=sin(gate.yaw),v=cos(gate.yaw)
 const f=(a.x-gate.x)*u-(a.z-gate.z)*v
 const h=(b.x-gate.x)*u-(b.z-gate.z)*v
 if(f===h||f*h>0||f===0)return null
 const t=f/(f-h)
 const x=mix(a.x,b.x,t)-gate.x,z=mix(a.z,b.z,t)-gate.z
 return abs(x*v+z*u)<=width?t:null
}
function art(g,starts,tracks){
 let banner
 const w=g.world,blocks=[],colors=[],obj=new T.Object3D()
 const make=(point,width,h,d,color,yaw=0)=>{
   obj.position.copy(point);obj.scale.set(width,h,d);obj.rotation.set(0,-yaw,0);obj.updateMatrix()
   blocks.push(obj.matrix.clone());colors.push(new T.Color(color))
 }
 const planks=new T.MeshStandardMaterial({roughness:.86})
 const metal=new T.BoxGeometry()
 function build(entry,finish){
   const gate=new T.Group(),origin=finish?entry.finish:entry.start
   const a=origin.yaw,f=sin(a),b=cos(a),h=w.height(origin.x,origin.z)
   gate.position.set(origin.x,h,origin.z);gate.rotation.y=-a;gate.name=entry.name+(finish?' • crest':' • tape')
   g.scene.add(gate)
   const panel=finish?(banner??=placard()).clone():placard(entry,tracks[tracks.indexOf(entry)+1],g)
   gate.add(panel)
   if(finish){
     const wood=new T.MeshStandardMaterial({color:spruce})
     const cap=new T.MeshStandardMaterial({color:honey})
     for(const s of [-1,1]){
       const post=new T.Mesh(metal,wood)
       post.scale.set(.095,6.94,.095);post.position.set(s*5.43,2.335,0)
       const tip=new T.Mesh(metal,cap)
       tip.scale.set(.22,.34,.22);tip.position.set(s*5.43,5.95,0)
       gate.add(post,tip)
     }
     panel.position.y=4.91
     gate.visible=false
     // Wrap a thin finish tape to the actual incline.
     const geo=new T.BufferGeometry()
     const pos=[],tint=[]
     for(let i=-12;i<12;i++){
       for(let j=0;j<3;j++){
         const color=new T.Color((i+j)%2?cream:spruce)
         for(const [u,vv] of [[0,0],[0,1],[1,0],[1,1],[1,0],[0,1]]){
           const x=(i+u)*.445,z=(j+vv-1.5)*.445
           const y=w.height(origin.x+b*x-f*z,origin.z+f*x+b*z)
           pos.push(x,y-h+.039,z);tint.push(color.r,color.g,color.b)
         }
       }
     }
     geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
     gate.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-3})))
   }else{
     gate.post=()=>panel.post(g.profile)
     gate.post()
     const width=entry.station==='sprint'?3.37:2.28
     const seg=(u,z,height,wid,color,y,d=.09)=>{
       const x=origin.x+b*u-f*z,t=origin.z+f*u+b*z
       make(v(x,w.height(x,t)+y,t),wid,height,d,color,a)
     }
     for(const s of [-1,1]){
      seg(s*width,0,s>0?3.6:2.4,.081,spruce,s>0?1.54:1.12)
      seg(s*width,0,.15,.16,honey,s>0?3.35:2.32,.16)
      for(let k=0;k<4;k++)seg(s*width,0,.15,.096,k%2?honey:cream,.32+k*.15,.096)
      for(let n=0;n<6;n++)seg(s*(width-.39),-n*.67,.042,.17,n%2?red:cream,.03,.57)
     }
     panel.position.set(width,2.385+w.height(origin.x+width*b,origin.z+width*f)-h,0)
     for(let j=0;j<3;j++)for(let k=-7;k<=6;k++){
       const q=width/7
       seg((k+.5)*q,(j-1)*q,.041,q+.01,(k+j)%2?cream:spruce,.037,q+.01)
     }
     clubFlag(g,gate,entry,width,seg)
   }
   return gate
 }
 for(const a of starts)a.sign=build(a,false)
 // Reclaimed timber covers the crest of the earthen lip.
 const slope=w.spots.find(x=>x.kind==='ramp')
 const a=angle,f=sin(a),b=cos(a)
 const here=(u,z,v0=0)=>{
   const x=slope.x+b*u+f*z,t=slope.z+f*u-b*z
   return v(x,w.height(x,t)+.038+v0,t)
 }
 for(let n=0;n<18;n++){
   const z=-5.4+n*.288
   for(let j=-4;j<4;j++){
    const side=(j+.5)*.355
    const color=j===-4||j===3?n%3?honey:spruce:n%10===Math.floor(2.5-abs(j+.5))?cream:n%2?0xc08752:0xa66d3e
    const left=here(side-.175,z),right=here(side+.175,z)
    make(here(side,z),.36,.072,.292,color,a)
    obj.rotateX(atan2(here(side,z+.144).y-here(side,z-.144).y,.288))
    obj.rotateZ(atan2(right.y-left.y,.355))
    obj.updateMatrix();blocks[blocks.length-1]=obj.matrix.clone()
   }
 }
 for(const s of [-1,1]){
  make(here(s*1.86,-1,.97),.06,2.14,.06,spruce)
  for(let j=0;j<4;j++)make(here(s*(1.92+.1*j),-1,1.7),.105,.62-.13*j,.024,honey,a)
 }
 // A pair of birch stakes every five metres makes distance visible from the lip.
 function swoopPaint(u,t,dx,dz,color,a0){
    make(here(u,t,.022),dx,.018,dz,color,a+a0)
    const q=a0
    obj.rotateX(atan2(here(u+sin(q)*.51,t+cos(q)*.51).y-here(u-sin(q)*.51,t-cos(q)*.51).y,1.02))
    obj.rotateZ(atan2(here(u+cos(q)*.51,t-sin(q)*.51).y-here(u-cos(q)*.51,t+sin(q)*.51).y,1.02))
    obj.updateMatrix();blocks[blocks.length-1]=obj.matrix.clone()
 }
 for(let j=0;j<9;j++)swoopPaint((j-4)*.274,-17,.253,.27,j%2?spruce:cream,0)
 for(const side of [-1,1]){
   for(let j=1;j<=4;j++){
     const u=side*(2.14+.36*j)
     make(here(u,5*j,.24),.082,.612,.082,cream,a)
     make(here(u,5*j,.483),.087,.183,.087,j%2?honey:red,a)
     make(here(u,5*j,.67),.242,.22,.068,spruce,a)
     for(let n=0;n<j;n++)make(here(u+(n-(j-1)*.5)*.054,5*j-.037,.67),.027,.117,.019,cream,a)
   }
 }
 const all=new T.InstancedMesh(metal,planks,blocks.length)
 all.name='Loose Leaf Cycling Club • launch ramps'
 blocks.forEach((m,i)=>{all.setMatrixAt(i,m);all.setColorAt(i,colors[i])})
 g.scene.add(all)
 return {finish:entry=>build(entry,true),slope}
}
function crew(g){
 const seeds=[23,17,38],colours=[4,1,5],candidates=[],bikes=[]
 const {world:w,scene}=g
 function select(route){
  // If the rider borrowed a team colour, lend its owner the spare blue frame.
  const player=abs(g.loan?.seed|0)%8
  hide()
  for(let i=0;i<seeds.length;i++){
    const n=candidates[i]??={}
    const seed=seeds[i]
    if(!n.model){
      n.model=actor(seed)
      scene.add(n.model.root)
      n.state={mode:'bike',mount:1,grounded:true,lean:0,pedal:0,wheel:0,speed:0,yaw:route.start.yaw}
    }
    const colour=colours[i]===player?3:colours[i]
    if(!bikes[colour]){bikes[colour]=cycle(colour);scene.add(bikes[colour].root)}
    n.bike=bikes[colour]
    n.model.root.visible=n.bike.root.visible=true
    n.side=[-1.05,-.33,1.02][i];n.delay=[0,.19,.11][i]
    const rematch=!!g.profile.stamps['run.'+route.id+'.gold']
    // A classmate on the return visit takes the line you discovered.
    const trace=i===2?school(g.profile,route,w):null
    n.course=trace||(rematch&&i===2&&route.cut&&g.profile.stamps['run.'+route.id+'.cut']?route.cut:route)
    const mixup=n.course===route?1:.42+.58*n.course.len/route.len
    n.rate=route.rate*(rematch?1.077:1.016)*[1,.914,.814][i]*mixup
    // Bound the student's pace by their ability and the time studied.
    if(trace)n.rate=min(route.rate*1.114,trace.len/(trace.seconds+1.14),route.rate*1.014*mixup)
    n.position=[5.4,3.48,2.67][i];n.done=0;n.drift=0
    n.chimed=-9;n.reply=0;n.passing=0;n.shift=0;n.trick=false
    const state=n.state
    state.yaw=route.start.yaw;state.lean=0;state.speed=0
    state.ring=state.rivalry=state.lookYaw=0
    state.manual=state.whip=state.salute=state.clearance=state.air=0;state.grounded=true
  }
 }
 function ride(q,dt){
  const {go,clock}=q
  for(let i=0;i<candidates.length;i++){
   const n=candidates[i],s=n.state,a=n.course
   n.drift=mix(n.drift,n.passing>clock?n.shift:0,min(dt*2.59,1))
   const l=(n.course===q.route?n.side:a.learnt?n.side*(1-.88*smooth(3,14,n.position)):.08)+n.drift
   const peek=a.at(n.position+max(3,s.speed*.63)),now=a.at(n.position)
   const curve=clamp(abs(wrap(peek.yaw-now.yaw))*.57,0,.66)
   const pace=(1-curve)*n.rate*(1+.023*sin(clock*1.61+i*3.76))
   const desired=go&&clock>n.delay?n.done?max(0,3.2-(clock-n.done)*1.6):pace:0
   s.speed+=clamp(desired-s.speed,-8.45*dt,(i===0?7.7:6.6)*dt)
   n.position+=s.speed*dt
   if(n.position>=a.len&&!n.done)n.done=clock+dt-(n.position-a.len)/max(.001,s.speed)
   const pos=a.at(n.position,l)
   if(!w.clear(pos.x,pos.z,.29,w.height(pos.x,pos.z)+(pos.air||0)))Object.assign(pos,a.at(n.position))
   const look=a.at(n.position+1.6,l)
   const y=w.height(pos.x,pos.z)+(pos.air||0),aim=gap(pos,look)<.0001?pos.yaw:atan2(look.x-pos.x,pos.z-look.z)
   const turn=wrap(aim-s.yaw)
   const h=clamp(turn*7,-2.5,2.5)
   s.x=pos.x;s.z=pos.z;s.y=y
   s.yaw+=h*dt
   s.lean=mix(s.lean,clamp(h*.14,-.32,.32),min(1,7*dt))
   s.steer=.49*turn
   s.pitch=atan2(w.height(look.x,look.z)-y,1.6)
   if(a.learnt){
     const goal=smooth(2.1,7.92,n.position)*smooth(4.42,.4,n.done?clock-n.done:0)
     s.clearance=pos.air
     s.grounded=pos.air<.044
     s.air=s.grounded?0:s.air+dt
     s.pitch=mix(s.pitch,pos.pitch,max(.89*goal,smooth(0,.21,pos.air)))
     s.manual=pos.manual*goal;s.whip=pos.whip*goal;s.salute=pos.salute*goal
     if((s.salute>.37||s.manual>.5||abs(s.whip)>.5)&&!n.trick){n.trick=true;n.reply=clock}
   }
   s.wheel+=dt*s.speed/.345;s.pedal+=dt*s.speed*.74
   // Follow the passing rider over the near shoulder, easing the gaze
   // back to the road as either cyclist draws clear.
   const p=g.player,dx=p.x-s.x,dz=p.z-s.z
   const side=clamp((dx*cos(s.yaw)+dz*sin(s.yaw))*3,-1,1)
   // Pass on the bell. A classmate on your line eases across, answers
   // once you're alongside, and warns on their own way back through.
   const forward=dx*sin(s.yaw)-dz*cos(s.yaw),width=dx*cos(s.yaw)+dz*sin(s.yaw)
   const together=go&&!n.done&&p.mode==='bike'&&p.speed>4&&abs(p.y-y)<1.43&&
      cos(s.yaw-p.yaw)>.76&&abs(width)<1.35
   s.ring=max(0,s.ring-dt*2.9)
   if(together&&forward>1.96&&forward<5.86&&s.speed>p.speed+1.35&&clock-n.chimed>8.37){
     n.reply=clock
   }
   if(together&&g.input.bell&&forward<.4&&forward>-8.36&&n.passing<=clock){
     n.shift=width>0?-.711:.711
     n.passing=clock+1.94
     if(clock-(q.answer??-5)>.96){n.reply=clock+.298;q.answer=clock}
   }
   if(n.reply&&n.reply<=clock){
     n.chimed=clock;n.reply=0;s.ring=1
     g.sound('bell',s.x,s.z,.57)
   }
   const glance=go&&p.mode==='bike'&&p.speed>1.2?smooth(2.75,1.42,hypot(dx,p.y-y,dz)):0
   const attention=min(1,(glance?13:6.8)*dt)
   s.rivalry=mix(s.rivalry,abs(side)*glance,attention)
   s.lookYaw=mix(s.lookYaw,side*.94*glance,attention)
   if(s.rivalry<.002)s.rivalry=s.lookYaw=0
   s.distance=gap(s,g.camera.position)
   n.bike.root.visible=n.model.root.visible=s.distance<145
   if(n.model.root.visible){n.bike.update(s,dt,g.time);n.model.update(s,dt,g.time)}
  }
 }
 function hide(){for(const n of candidates)n.bike.root.visible=n.model.root.visible=false}
 return {candidates,select,ride,hide}
}
export function derby(g){
 const {world:w,player:p,camera:c,profile:pr}=g
 const tracks=races(w),starts=tracks.filter((_,i)=>i%2===0)
 for(const a of tracks)prepare(a,w)
 const locations=starts.map((a,i)=>{
   const alt=tracks[2*i+1]
   return {id:a.station,name:meetings[a.station],kind:'race',glyph:'flag',skill:'pedal',
     ...a.start,y:w.height(a.start.x,a.start.z),info:a.to+' / '+alt.to,
     keywords:['race cycling bicycle bike loose leaf',a.name,alt.name,a.to,alt.to].join(' ')}
 })
 const apparatus=art(g,starts,tracks),students=crew(g)
 const grid=startingLine(g),board=loanSign(g,approach,angle)
 const theme=raceTheme(g)
 let active=null,after=0,prior=null,cooldown=null,reveal=0,ready=0
 let photo=null,theatre
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 function speedOfTime(wall){
   if(!photo)return 1
   const elapsed=photo.elapsed+=wall
   if(g.activity||g.cinema||p.mode!=='bike'||gap(p,photo.origin)>46||elapsed>2.38){
     photo=null
     return 1
   }
   const bell=smooth(0,.126,elapsed)*(1-smooth(1.18,2.071,elapsed))
   return 1-bell*(still?.387:.834)
 }
 function plan(here){
   if(!active)return null
   const a=active.route
   // Take the wheel marks for a hunch. Once the rider actually rings
   // that bell, the map learns the rest of this line for the race.
   if(active.ringer){
     const detour=ribbon(a.cut,here,12)
     if(detour)return detour
   }
   return ribbon(a,here)
 }
 const routeAt=a=>tracks[tracks.indexOf(a)+(pr.preferences['route.'+a.station]===1?1:0)]
 function launch(route){
   if(g.activity||g.noPosition||!p.grounded||!['foot','bike'].includes(p.mode))return
   if(p.mode==='foot'&&!g.bikes.borrowAt(route.start))return
   const target=route.finish,a=route.start
   // Reaching this very meeting is the end of its invitation. A race
   // on the way to a different appointment is just a diversion.
   const lead=g.nav
   const prev=lead&&!lead.racing&&lead.id!==route.station&&lead.id!=='race.'+route.id&&
     !(lead.id==='point'&&gap(lead,a)<3.25)?lead:null
   const q={id:'derby',exclusive:true,freeze:true,route,go:false,noMove:true,clock:0,brief:{},since:g.time,
     last:null,steps:0,rank:4,distance:0,stop(why){
       g.lockCamera=false;g.noPosition=false
       if(why==='cancel'){
        theatre.hide();students.hide()
       }
       if(active===q)active=null
       q.returnTo?.(why==='cancel')
       g.view.close=false;g.fly=false
       if(why==='cancel')follow(g,0,true)
     }}
   if(!g.begin(q))return
   active=q;photo=null;g.noPosition=true
   theme.prime()
   if(prior){theatre.hide();prior=null;reveal=0;cooldown=null}
   route.gate??=apparatus.finish(route)
   theatre??=finish(g)
   theatre.show(route)
   students.select(route)
   Object.assign(p,{x:a.x,z:a.z,y:w.height(a.x,a.z),mode:'bike',yaw:a.yaw,goalYaw:a.yaw,pitch:0,grounded:true,air:0,
    vx:0,vy:0,vz:0,speed:0,steer:0,lean:0,turn:0,roll:0,gesture:'',mount:1})
   resetMotion(g)
   g.view.yaw=p.yaw;g.view.pitch=-.087;g.view.close=false;follow(g,0,true)
   q.endCam={pos:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov}
   q.sight=vista(route)
   const pb=pr.records['run.'+route.id]
   q.brief={title:route.to,stat:pb?'PB · '+pb.toFixed(2)+' s':round(gap(a,target))+' m'}
   q.last={x:p.x,z:p.z}
   g.lockCamera=true;g.fly=true
   g.navigate({id:'race.'+route.id,name:route.to,x:target.x,z:target.z})
   if(g.nav){
     g.nav.racing=true
     q.returnTo=g.signs.journey.divert(g.nav,prev)
   }
   g.sound('ring')
 }
 // Come in on a face of the banner, never edge-on. Probe both sides,
 // preferring the one toward the start unless a roof or tree hides it.
 function vista(route){
  const a=route.finish,b=route.start,height=w.height(a.x,a.z)
  const d=gap(a,b),dx=(b.x-a.x)/d,dz=(b.z-a.z)/d
  const back=dz*cos(a.yaw)-dx*sin(a.yaw)>0?0:PI
  const reach=clamp(15.52/c.aspect,19.25,40)
  let best=-Infinity,eye
  for(const turn of [0,PI])for(const lift of [0,5.4,11])for(const scan of [.11,-.21,.42,-.48,.719,-.74]){
   const heading=a.yaw+back+turn+scan
   const x=a.x-reach*sin(heading),z=a.z+reach*cos(heading)
   const y=height+9.45+lift
   if(w.height(x,z)>y-.31)continue
   let score=-.06*lift-abs(scan)*1.628-(turn?.94:0)
   for(const [u,h,weight] of [[0,4,5],[0,1,2],[-4,3,1],[4,3,1],[0,11,1]]){
    const tx=a.x+u*cos(a.yaw),tz=a.z+u*sin(a.yaw),ty=height+h
    const dist=hypot(x-tx,z-tz,y-ty)
    if(w.boom(tx,ty,tz,x,y,z,.17)<dist-.35)score-=weight
   }
   if(score>best){best=score;eye=v(x,y,z)}
   if(score>-.195)return eye
  }
  return eye||v(a.x-dx*25,height+18,a.z-dz*25)
 }
 function fly(q,phase){
  const a=q.route.finish,b=q.route.start
  const elev=w.height(a.x,a.z)
  const d=gap(a,b)
  const u=smooth(.115,.94,phase)
  const pos=q.endCam.pos
  const mid=q.sight.clone().lerp(pos,u)
  const t=sin(u*PI)
  mid.y+=t*min(78,35+d*.087)
  const s=1-smooth(0,.075,u),m=smooth(.845,.997,u)
  mid.y=max(mid.y,mix(w.height(mid.x,mid.z)+45,mid.y,max(s,m)))
  c.position.copy(mid)
  c.lookAt(a.x,elev+mix(6.88,1.25,smooth(0,.24,u)),a.z)
  c.quaternion.slerp(q.endCam.rot,smooth(.48,1,u))
  c.fov=mix(51,q.endCam.fov,u)+t*11
  c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 function results(q){
  const d=q.route
  const place=students.candidates.filter(n=>n.done>0&&n.done<=q.clock).length+1
  const score=round(q.clock*100)/100
  const id='run.'+d.id
  const was=pr.records[id]
  const best=(!was||score<was)
  const gold=place===1
  const initial=!was,firstWin=gold&&!pr.stamps[id+'.gold']
  if(best)pr.records[id]=score
  if(best||(!pr.notes?.linesClub?.[d.id]&&gold))q.lesson?.sign(pr,w,p)
  if(gold)pr.stamps[id+'.gold']=1
  if(best||firstWin)starts.find(s=>s.station===d.station).sign.post()
  const cut=q.ringer&&!pr.stamps[id+'.cut']
  if(cut)pr.stamps[id+'.cut']=1
  const xp=initial?gold?80:56:firstWin?55:best?26:gold?16:9

  const time=score.toFixed(2)+' s'
  const label=(gold?'1st':place===2?'2nd':place===3?'3rd':'4th')+' · '+time
  g.life?.react('score',p.x,p.z);g.sound('clap')
  photo={elapsed:0,origin:{x:p.x,z:p.z},place,score,record:best&&!initial,
    split:was!=null?score-was:null,name:d.name,cut:!!q.ringer,still}
  g.award('pedal',xp+(cut?14:0),0,label+(best&&!initial?' · Record':''))
  photo.receipt=g.receipt
  if(g.receipt&&!g.receipt.up)g.receipt.until=g.time
  theatre.crossed(p,true,still)
  prior=d;cooldown=q;reveal=g.time+5.6;after=g.time+.2
  g.finish()
 }
 function start(q){
   q.freeze=q.noMove=false;g.lockCamera=false;g.fly=false
   Object.assign(g.view,{yaw:q.route.start.yaw,pitch:-.087})
   q.go=true;q.clock=0;q.lesson=carbon(q.route);g.sound('bell')
   if(g.input.z>.68&&q.pedal>.12){
     const kick=smooth(.12,.78,q.pedal)
     const speed=kick*2.87
     p.vx=speed*sin(p.yaw);p.vz=-speed*cos(p.yaw);p.speed=speed
     p.carry=kick*.671
   }
   follow(g,0,true)
 }
 function before(dt){
  grid.before()
  theme.update()
  // Ring your bell on a start line to set off.
  if(!active&&g.input.bell)ringStart()
  if(!active)return
  const q=active
  if(q.go){
    if(g.input.bell){
      g.bikes.ring()
      if(!q.ringer&&q.route.chime&&gap(p,q.route.chime)<21){
        const b=q.route.chime
        q.listening=true;q.call=q.clock
        g.fx?.('ring',b.x,b.y+2.58,b.z)
      }
    }
  }else{
    const t=g.time-q.since
    if(t<2.18){
      fly(q,t/2.15)
      if(t>.34&&(g.input.action||g.input.jump))q.since=g.time-2.18
    }else{
      // Let a thumb take up the pedals before the bell, while the
      // bicycle itself stays behind the tape through the countdown.
      q.noMove=false
      q.pedal=g.input.z>.68?(q.pedal||0)+dt:0
      p.pump=.56*smooth(0,.64,q.pedal)
      const count=2-floor((t-2.18)/.67)
      if(count<=0){start(q);return}
      if(count!==q.steps){
       q.steps=count;g.sound('bell',p.x,p.z,.44)
       q.brief={title:q.route.to,stat:String(count)}
      }
      fly(q,1)
    }
  }
 }
 function tricks(){
  if(g.activity||p.mode!=='bike'){ready=0;return}
  // One physical crossing. The press, the starting board and the rider
  // must see the same measurement even if the key is down to hop again.
  if(p.landedAt===g.time&&p.jumpSeconds>.211){
    const span=p.reach
    const crest=hypot(p.jumpFromX-apparatus.slope.x,p.jumpFromZ-apparatus.slope.z)<10&&span>2.85
    if(span>2.85&&span<=80&&p.jumpSeconds<5.2){
      const pb=pr.records.air||0
      const first=crest&&!pr.stamps.swoop
      const bestHere=crest&&span>(pr.records.swoop||0)+.051
      if(bestHere){
        pr.records.swoop=round(span*10)/10
        g.life?.react('score',p.x,p.z)
        g.fx('stars',p.x,p.y+1.2,p.z)
      }
      const record=round(span*10)>round(pb*10)
      const tile='hop.'+floor(p.x/30)+','+floor(p.z/30)
      if(record)pr.records.air=round(span*10)/10
      if(first)pr.stamps.swoop=1
      if(first||bestHere||g.time>ready&&(record&&span>pb+.18||!pr.stamps[tile]&&span>5.65)){
       pr.stamps[tile]=1;ready=g.time+1.63
       g.award('jump',first?63:record?17:6,0,(first?'The Swoop':bestHere?'Swoop record':record?'Longest jump':'Clean landing')+' · '+(round(10*span)/10).toFixed(1)+' m')
      }else if(record)g.save?.()
    }
  }
 }
 function update(dt){
   tricks();board.update(dt)
   if(!active){
     if(cooldown){
       cooldown.clock+=dt
       students.ride(cooldown,dt)
       theatre.tick(cooldown,photo)
     }
     if(reveal>0&&g.time>reveal){theatre.hide();students.hide();reveal=0;prior=null;cooldown=null}
     return
   }
   const q=active,a=q.route,end=a.finish
   students.ride(q,dt)
   theatre.tick(q)
   if(!q.go)return
   if(p.mode!=='bike'){g.notice('Next ride’s on us.');g.cancel();return}
   q.clock+=dt
   q.lesson?.observe(p,q.clock)
   const d=gap(p,end),s=gap(p,q.last)
   q.distance+=s
   const stamp=crossing(q.last,p,end)
   if(!q.ringer&&a.chime&&crossing(q.last,p,a.chime,1.829)!==null&&p.speed>3.6){
     q.ringer=q.clock;q.wind=q.listening&&q.clock-q.call<2.18?2.19:1.47
     g.sound('bell',p.x,p.z,.91)
     g.fx?.('ring',p.x,p.y+.67,p.z)
     if(g.nav?.racing)g.signs?.plan()
   }
   if(q.wind>0){
     q.wind-=dt
     if(p.speed>4&&p.speed<20.5&&g.input.z>.28&&!g.input.brake){
       const gain=1+min(20.5-p.speed,dt*6.43*smooth(0,.817,q.wind))/p.speed
       p.vx*=gain;p.vz*=gain;p.speed*=gain
       p.carry=max(p.carry||0,smooth(0,1.06,q.wind))
     }
   }
   q.last.x=p.x;q.last.z=p.z
   if(stamp!==null&&q.distance>gap(a.start,end)*.86&&q.clock>5.6){
     q.clock-=dt*(1-stamp)
     results(q);return
   }
   if(!q.broken){
     for(const n of students.candidates)if(n.done){
       theatre.crossed(n.state,false)
       q.broken=true;break
     }
   }
   const road=project(a,p),lane=project(a.cut,p)
   const side=lane.d+1<road.d&&lane.d<9
   const scale=side?lane.s/a.cut.len:road.s/a.len
   const onLine=min(road.d,lane.d)<8
   let place=1
   for(const n of students.candidates){
     if(n.done||((onLine&&d>20)?n.position/n.course.len>scale:gap(n.state,end)<d))place++
   }
   q.rank=place;q.left=d
   q.brief.title=a.to
   q.brief.stat=['','1st','2nd','3rd','4th'][place]+' · '+Math.ceil(d)+' m'
 }
 function ringStart(){
  if(g.activity||g.time<after||!['foot','bike'].includes(p.mode)||!p.grounded||g.menu)return
  let best=null,bd=6
  for(const station of starts){const d=gap(p,station.start);if(d<bd){bd=d;best=station}}
  if(best)launch(routeAt(best))
 }
 function offer(){
  if(active||g.activity||g.time<after||!['foot','bike'].includes(p.mode)||!p.grounded)return
  grid.offer()
  for(const station of starts){
   const s=station.start
   if(gap(p,s)>6)continue
   const a=routeAt(station)
   const other=tracks[tracks.indexOf(station)+(station===a?1:0)]
   function pick(r){
     pr.preferences['route.'+a.station]=r===station?0:1
     launch(r)
   }
   g.offer({id:a.station,label:'Ring to race to '+a.to,icon:'bell',bellKey:true,priority:22,x:s.x,z:s.z,r:6,run:()=>pick(a),
     secondary:{label:other.to,icon:'flag',run:()=>pick(other)}})
  }
 }
 return {tracks,offer,before,update,launch,students,starts:locations,plan,speedOfTime,
   get active(){return active},get photo(){return photo}}
}
