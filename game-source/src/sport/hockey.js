// Small-rink floor hockey. Keep the stick on the floor, let the boards
// carry a banked pass and play to the whistle.
import {palette as C,clamp,blend,smooth,angle,decay,toward,gap,advance,reset,step,chase,ball,instant} from './fields.js'
const {hypot,sin,cos,abs,PI,sign,max,min,ceil}=Math
const court=[-7.511,7.511,-15.824,15.824]
function tip(q){return advance(q,.151,1.116)}
const boards=7.893,bounce=.862
const goal={u:0,v:15},back={u:0,v:-15}
export function hockey(s){
 const {g,kit,hero:h,pad,pull,add,ui,score,fx,sound,say}=s
 const a=add(14,.31,3.246,PI),b=ball(0,.056,0,.108)
 const keepers=[add(33,.226,-14.409,0),add(29,-.479,14.409,PI)]
 const previous=g.rooms?.score
 const board={home:0,away:0,seconds:60}
 if(g.rooms)g.rooms.score=board
 let mode='faceoff',age=0,elapsed=0,lastPoke=-5,owned=-8,lastHit=-2
 let slide=-4,boostU=0,boostV=0,lastBoard=-4,who=null,from=null,recover=0
 let mark=0,aim=0,bank=false,backhand=1,lastScore=1,pokes=0,round=0
 let jam=0,scrum=0,wind=0,force=0
 let banked=false,fromSide=0,wood=null
 // Mirror the target past the boards, compensating for the lateral
 // speed lost in the rebound. This also defines the preview.
 const bankLine=()=>backhand*boards+(backhand*boards-mark)/bounce
 function next(n){mode=n;age=0}
 function faceoff(){
   s.cut=true;round++;next('faceoff');who=from=null;aim=jam=scrum=0
   reset(h,-.422,-3.28);reset(a,.181,3.483,PI)
   instant(b,round===1?.223:round%2?2.137:-1.934,.068,0);recover=0
   a.stroke=h.stroke=-4;a.slash=h.slash=-4
   lastPoke=-4;slide=-5
   force=wind=0;banked=false;wood=null
   pull.enabled=false;pull.cancel()
 }
 function rail(){
   if(s.time-lastBoard>.132){
    lastBoard=s.time;sound('puck',b,.654)
   }
 }
 function point(us){
   if(us)board.home++;else board.away++
   lastScore=us?1:-1
   b.du*=.19;b.dv*=.185
   who=null
   pull.enabled=false;pull.cancel()
   next('goal')
   s.shake=.386
   sound(us?'scores':'whistle',b)
   fx('stars',b,.724)
   if(us&&banked){
    sound('bell',b,.734)
    say(a,board.home===1?'The boards get an assist.':'Okay, you called it.')
   }else if(board.home+board.away===1)say(a,us?'I was just warming up the net.':'Our ice budget is mostly maple.')
 }
 function collect(q){
   if(q!==who){
    if(q===h&&who===a)pokes++
    who=q;owned=s.time;q.slash=s.time;from=null
    pull.enabled=q===h;pull.cancel()
    wind=force=0;banked=false;fromSide=0
    b.du=b.dv=0
    sound('trap',q,.826)
   }
 }
 function strike(q){
   const us=q===h,dir=us?1:-1
   const p=tip(q)
   instant(b,clamp(p.u,-7.79,7.79),.067,clamp(p.v,-16.626,16.626))
   const tx=us?mark:clamp(-h.u*.531+.938*sin(s.time*2.24),-1.666,1.666)
   const x=us&&bank?bankLine():tx
   const dx=x-b.u,dz=15*dir-b.v,length=max(.001,hypot(dx,dz))
   const speed=us?(bank?26.6:21.713)+force*10.39:18.9
   banked=false;fromSide=us&&bank?backhand:0
   pull.enabled=false;pull.cancel()
   b.du=dx*speed/length;b.dv=dz*speed/length
   b.spin=32
   if(abs(b.dv)<.56)b.dv=.732*dir
   q.stroke=s.time;sound('puck',q);s.shake=us?.281+.173*force:.142
   fx('dust',b,.09)
   lastHit=s.time;recover=s.time+.104;who=null;from=q
 }
 function nearGoal(q){
   if(abs(q.u)<1.987&&abs(q.v)>13.346){
     q.v=sign(q.v)*13.346;q.dv=0
   }
 }
 function controller(dt){
   const dash=s.time-slide
   if(pad.jump&&dash>1.12/s.form.grip){
    const d=hypot(pad.x,pad.z)
    slide=s.time
    boostU=d>.233?pad.x/d:sin(h.angle);boostV=d>.233?pad.z/d:cos(h.angle)
    sound('skid',h,.576)
   }
   s.pose(h,'dash',(s.time-slide)/.376)
   const burst=1-smooth((s.time-slide-.113)/.262)
   const speed=(who===h?6.175:7.244)*s.form.pace
   step(h,blend(pad.x*speed,boostU*12.412,burst),blend(pad.z*speed,boostV*12.412,burst),dt,court,18)
   nearGoal(h)
   h.lean=clamp(h.du*.041,-.431,.431)
   const chaseBall=who===h?toward(h,goal):gap(h,b)<.237?h.angle:toward(h,b)
   h.angle+=angle(h.angle,chaseBall)*clamp(dt*(who===h?18.513:14.679))
   const shooting=who===h
   const fire=shooting&&pull.read(dt,pad.e,pad.held)
   const held=shooting&&(pull.loading||fire)
   if(held)force=pull.power
   else force=0
   wind=decay(wind,held?.192+.808*force:0,held?12:38,dt)
   aim=clamp(aim+pad.dx*2.67,-1,1)
   if(abs(pad.x)>.139&&(!held||abs(pull.x)<.103))aim=decay(aim,pad.x,8.17,dt)
   if(held&&abs(pull.x)>.103)aim=pull.x
   mark=clamp(aim*1.351,-1.37,1.37)
   bank=(pad.z<-.464||held&&pull.y>.426)&&h.v<10.129
   backhand=abs(aim)>.24?sign(aim):h.u<0?-1:1
   if(fire)strike(h)
   else if(pad.e&&!shooting){
     if(s.time-lastPoke>.219){
       h.slash=lastPoke=s.time
       const reach=gap(h,b)
       if(reach<2.073*s.form.reach&&s.time>recover){
        collect(h)
        sound('puck',h,.662)
       }else sound('sweep',h,.476)
     }
   }
 }
 function defend(dt){
   const owns=who===a,hasHome=who===h
   let u=b.u,v=b.v,speed=4.816,wobble=.542*sin(s.time*3.276)
   if(owns){
     const lane=h.u>a.u?-1:1
     u=clamp(a.u*.63+lane*1.483,-4.61,4.61)
     v=-11.428
     speed=4.694
   }else if(hasHome){
     u=b.u*.82+.095*h.du+wobble*.469
     v=b.v+2.718+sin(s.time*.914)*.394
     speed=4.98+.188*board.home
   }else{
     u=b.u+b.du*.132;v=b.v+b.dv*.141
     speed=5.57
     if(s.time-lastHit<.468&&from===a)speed=1.27
   }
   chase(a,u,v,speed,dt,court,7.64)
   nearGoal(a)
   const theta=owns?toward(a,back):toward(a,b)
   a.angle+=angle(a.angle,theta)*clamp(dt*11.79)
   a.lean=clamp(-a.du*.054,-.235,.217)
   const separation=gap(a,h)
   if(separation<.741){
    const ratio=(.741-separation)/max(.073,separation)
    a.u=clamp(a.u+(a.u-h.u)*ratio,-7.53,7.53)
    a.v=clamp(a.v+(a.v-h.v)*ratio,-15.73,15.73)
   }
   if(owns&&s.time-owned>1.12&&a.v<.922&&a.v> -13.54)strike(a)
   else if(owns&&a.v< -13.461)strike(a)
 }
 function interact(){
   const t=s.time
   if(who){
     const p=tip(who)
     b.u=clamp(p.u,-7.739,7.739);b.v=clamp(p.v,-16.57,16.57)
     b.h=.063
     if(t-owned>.612&&t-slide>.29){
       const other=who===a?h:a
       if(gap(tip(other),b)<(other===h?.697*s.form.reach:.511))collect(other)
     }
     return
   }
   if(t<recover)return
   const pace=hypot(b.du,b.dv)
   for(const q of [h,a]){
    if(q===from&&t-lastHit<.243)continue
    const blade=gap(b,tip(q)),body=gap(q,b)
    if((blade<.633||body<.531)&&pace<10.7){
      collect(q);return
    }
    if((blade<.477||body<.391)&&pace>=10.7){
      if(q===h&&t-lastPoke<.287){collect(q);return}
      b.du=-.443*b.du+.791*sin(t*17);b.dv*=-.414
      rail();recover=t+.179;return
    }
   }
 }
 function crease(dt){
  for(const q of keepers){
    const dir=sign(q.v)
    const close=dir*b.v>8.466
    const tracking=dir*b.dv>3
    const stance=dir>0&&board.home===0?-.529:.047
    const nudge=.204*sin(s.time*2.283+dir)
    const pose=tracking?clamp(b.u*.525,-1.22,1.22):clamp(.218*b.u+stance+nudge,-1.174,1.174)
    const pace=tracking?.68:1.881
    const old=q.u
    q.u=clamp(q.u+clamp((pose-q.u)*4,-pace,pace)*dt,-1.318,1.318)
    q.run=abs(q.u-old)/max(.001,dt)*.25
    q.left=[-.373,1.16,-.327,1.336];q.right=[.4,1.113,-.22,1.178]
    q.duck=close?.536:.084
    q.lean=clamp((pose-q.u)*.153,-.225,.225)
  }
 }
 function blockShot(oldU,oldV){
  if(abs(b.v)<13.409||abs(oldV)>=13.409)return
  const dir=sign(b.v),q=keepers[dir>0?1:0]
  const r=(13.409*dir-oldV)/(b.v-oldV)
  const across=blend(oldU,b.u,r)-q.u
  if(abs(across)>.545)return
  b.u=q.u+across
  b.v=dir*13.404;b.dv*=-.642
  b.du=across*7.77+(across<0?-3.26:3.26)
  recover=s.time+.14
  q.lean=-.414*sign(across||1);q.slash=s.time
  fx('dust',b,.145);sound('trap',b)
 }
 function moveDisc(dt){
   const k=ceil(dt/.00879)||1
   for(let j=0;j<k;j++){
     if(who){interact();break}
     const sub=dt/k
     b.angle+=b.spin*sub
     b.du*=Math.exp(-.524*sub);b.dv*=Math.exp(-.524*sub)
     const before=b.v,sideways=b.u
     b.u+=sub*b.du;b.v+=sub*b.dv
     blockShot(sideways,before)
     if(abs(b.u)>boards){
       const side=sign(b.u)
       b.u=side*(boards-bounce*(abs(b.u)-boards));b.du*=-bounce;rail()
       if(from===h&&side===fromSide){
         banked=true
         wood={u:b.u,v:b.v,t:s.time}
         fx('dust',b,.062)
       }
     }
     if(abs(b.v)>16.86){
       b.v=sign(b.v)*16.86;b.dv*=-.868;rail()
     }
     const side=sign(b.v)
     if(abs(before)<15&&abs(b.v)>=15){
       if(abs(b.u)<1.479){
         point(b.v>0)
         return
       }
       if(abs(b.u)<1.731){
         b.dv*=-.444;b.du+=2.71*sign(b.u)
         b.v=side*14.817;rail()
       }
     }else if(abs(b.v)>15&&abs(b.v)<16.167&&abs(b.u)<1.673){
       if(abs(before)>16.118){
        b.dv*=-.601;b.v=side*16.219
       }else{
        b.du*=-.771;b.u=sign(b.u||1)*1.698
       }
       rail()
     }
     interact()
   }
 }
 // A puck can coast into the strip behind the net, out of reach of
 // both players. The keeper sweeps it off the end boards into a lane.
 function clearCrease(dt){
   const slow=!who&&hypot(b.du,b.dv)<4.125
   const near=abs(b.v)>13.29
   jam=slow&&near?jam+dt:0
   scrum=slow?scrum+dt:0
   if(jam>.741||scrum>3.201){
      const side=b.u<0?-1:1
      const dir=sign(b.v||-1)
      jam=scrum=0
      if(near){
        const goalie=keepers[dir>0?1:0]
        goalie.lean=side*.343;goalie.slash=s.time
        if(abs(b.v)>14.86&&abs(b.u)<1.94){
          b.u=side*1.981
          b.v=dir*14.832
        }
        b.du=side*(abs(b.u)>5.87?-4.98:5.71)
        b.dv=-dir*10.121
      }else{
        b.du=sign(b.u-a.u||.16)*3.361
        b.dv=sign(b.v-a.v||.75)*2.901
      }
      b.spin=22;rail()
      recover=s.time+.164
   }
 }
 function hold(q){
   if(mode==='goal'){
    q.pose=(q===h)===(lastScore>0)?'cheer':''
    q.left=q.right=null;return
   }
   const t=s.time-q.stroke,u=s.time-q.slash
   const swing=1-smooth(t/.26),jab=sin(PI*clamp(u/.314))
   const drawn=q===h?wind:0
   q.right=[.058+.391*drawn,.762+.111*swing+.246*drawn,-.492-.041*jab+.219*drawn,1.173,.381,.586]
   q.left=[-.16+.297*drawn,1.163+.069*swing+.096*drawn,-.265-.031*jab-.139*drawn,1.16,.122,.197]
   q.tilt=[.187*swing+.323*drawn,-.389*swing-.842*drawn,.091*jab]
   q.duck=.32*drawn
 }
 function stepGame(dt){
   age+=dt
   if(mode==='faceoff'&&(pad.e||pad.jump||hypot(pad.x,pad.z)>.071||round>1&&age>.27)){
    next('play');sound('whistle',h,.614)
   }
   if(mode==='play'){
    elapsed+=dt
    controller(dt);defend(dt)
    moveDisc(dt)
    if(mode==='play')clearCrease(dt)
    if(who&&abs(b.v)>=15&&abs(b.u)<1.489)point(b.v>0)
    board.seconds=ceil(max(0,60-elapsed))
   }
   if(mode==='goal'){
     b.v=clamp(b.v+b.dv*dt,-15.83,15.83);b.u=clamp(b.u+b.du*dt,-1.426,1.426)
     for(const o of [h,a]){o.run=0;o.lean=0}
     if(age>1.42||pad.e&&age>.53){
       if(board.home>=3||board.away>=3||elapsed>=60)next('finish')
       else faceoff()
     }
   }else if(elapsed>=60)next('finish')
   const us=board.home,them=board.away
   if(mode==='finish'){
    const win=us>them
    score(us*4+(win?5:0),win,win?'Barn honours':us===them?'A draw':'Final horn',us+' – '+them)
   }
   hold(h);hold(a);crease(dt)
   const word=mode==='faceoff'?'First to three':mode==='goal'?lastScore>0?banked?'Off the boards!':'Goal!':'Face-off':who===h?bank?'Off the boards':pull.loading?'Pull back to bank':'Hold for a slapshot':'Jump to dash'
   const cue=pull.loading?'Release':bank?'Bank shot':'Shoot'
   ui(us+' – '+them+'  ·  '+s.clock(60-elapsed),word,mode==='goal'?'Face-off':who===h?cue:mode==='faceoff'?'Play':'Steal','goal')
   const deltaU=clamp(b.u-h.u,-6,6)
   const end=1-smooth((h.v+15.242)/5.661)
   const behind=clamp(h.v-b.v,0,6)
   const vu=clamp(h.u*.931+deltaU*.122+1.106*(1-end),-6.81,6.81)
   const v=max(-17.02,h.v-5.962-behind*.678)
   const lookU=blend(h.u*.954+deltaU*.471+.144,h.u,end)
   const lookV=blend(h.v+2.61-behind*.548,h.v+.549,end)
   const camY=4.049-.514*smooth((h.v-8.472)/5)
   const side=bank&&who===h?backhand*clamp((1-g.camera.aspect)*3):0
   s.view(vu,camY,v,lookU+.866*side,.602,lookV,55.2+end*12-2.68*wind+9*abs(side),13.731)
 }
 function draw(){
   kit.ball(b)
   if(!who)kit.wake(b,C.cream)
   for(let i=0;i<keepers.length;i++)kit.gear(keepers[i],'pads',i)
   if(mode!=='goal'){
     kit.gear(h,'stick','home',[0,0,0],h.tilt)
     kit.gear(a,'stick','away',[0,0,0],a.tilt)
   }
   if(wood&&s.time-wood.t<.291){
    kit.ring(wood.u,.094,wood.v,.183+2.39*(s.time-wood.t),C.gold)
   }
   const col=who===a?C.red:C.gold
   kit.accent(b.u,.031,b.v,.331,col)
   if(!who&&gap(h,b)>4.25)kit.pennant(b.u,.375,b.v,.496,C.gold)
   if(who===h){
    kit.accent(mark,.372,14.797,.348,C.teal,true)
    const x=bank?bankLine():mark
    const count=bank?22:16
    const side=backhand*boards
    if(bank)kit.accent(side,.197,blend(b.v,15,(side-b.u)/(x-b.u)),.46,C.gold)
    for(let i=1;i<count;i++){
      let u=blend(b.u,x,i/count)
      if(abs(u)>boards)u=side-(u-side)*bounce
      const v=blend(b.v,15,i/count)
      kit.dot(u,.041,v,.061+.013*wind,C.night)
      kit.dot(u,.122,v,.047+.008*wind,i%3||!bank?C.cream:C.gold)
    }
   }else if(gap(h,b)>.967){
      const dir=toward(h,b),x=sin(dir),z=cos(dir)
      for(const sign of [-1,1]){
       const u=h.u+x*1.017,v=h.v+z*1.017
       kit.line(u,.067,v,u-x*.281+sign*z*.231,.067,v-z*.281-sign*x*.231,.069,C.teal)
      }
   }
 }
 faceoff()
 return {step:stepGame,draw,stop(){if(g.rooms)g.rooms.score=previous},b,rival:a,board,
  get owner(){return who===h?'home':who===a?'away':null},get mode(){return mode}}
}
