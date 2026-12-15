import {palette as C,clamp,blend,smooth,decay,reset,ball,launch,flight,instant} from './fields.js'
const {sin,cos,PI,hypot,min,max,sqrt,abs,sign}=Math
const line=52.5,spot=35.3,wall=43.296,gravity=10.63
const marks=[[-2.711,1.543],[2.536,.784],[-2.321,.536],[2.824,1.826],[-1.977,1.832]]
const plywood=[[],[0],[-.491,.489],[.262,1.127],[-1.141,-.259,.66]]
export function soccer(s){
 const {hero:h,pad,pull,kit,add,say,ui,sound,score,ripple,fx}=s
 const keeper=add(25,0,51.668,PI),b=ball(0,.112,spot,.112)
 const sequence=[]
 let index=0,points=0,goals=0,age=0,mode='aim',status='',wind=0
 let aim=-1.331,height=1.133,target=marks[0],chip=false,length=.818,spin=false
 let setX=.4,read=0,rest=0,called=false,diveTime=.42,dive=0,shotAt=0,hit=-1,bell=false,scored=false
 let power=0,cocked=false,loft=false,pressX=0,lean=0,frozenRead=0
 const setMode=name=>{mode=name;age=0}
 function ready(){
   reset(h,-1.04,spot-2.285,.472)
   reset(keeper,.043,51.71,PI)
   keeper.dive=0
   instant(b,0,.112,spot);b.spin=0
   aim=index===0?-1.314:0;height=1.136;length=.818;spin=false
   target=marks[index];hit=-1;bell=scored=chip=false;called=false
   setMode('aim')
   pressX=power=lean=0;cocked=loft=false
   pull.enabled=true
 }
 ready()
 function preview(fwd){
   const t=(fwd-spot)/(line-spot)
   return {u:aim*t,h:.112+(height-.112)*t+.5*gravity*length*length*t*(1-t)}
 }
 function windUp(loft){
   chip=loft
   power=pull.power
   length=chip?(1.26+.116*power)*s.form.lift:(.818-.244*power)/s.form.pace
 }
 function sees(){
   return clamp((aim-keeper.u)*.599+.32*sin(index*.932+age*1.864),-1.49,1.49)
 }
 function strike(){
   pull.enabled=false;pull.cancel()
   setX=keeper.u
   // The keeper chooses a side at the start of the run-up. A change
   // of angle, or enough spin, can take the ball back across goal.
   read=cocked?frozenRead:sees()
   diveTime=max(length*.39,.326+.097*power)
   sound('step',h,.7);setMode('run')
   // The first step runs through a held windup. On release only
   // the plant and the foot swing remain.
   age=lean*.253
 }
 function kick(){
   const p=preview(line)
   launch(b,p.u,p.h,line,length,gravity)
   b.spin=24+power*11;wind=0;s.shake=.31+.181*power
   sound('kick',b);fx('dust',b,.023)
   setMode('air')
 }
 function finish(text,win=false){
   status=text;scored=win;sequence[index]=win?bell?3:1:0
   setMode('react')
   if(win){
    goals++;points+=bell?3:1
    sound('scores');fx('stars',b,.156)
    if(bell){
      sound('bell',b,.906)
      s.shake=.366
      if(sequence.filter(q=>q===3).length===3)say(keeper,'Three bells. Am I late for class?')
    }
   }else if(text==='Off the woodwork'){
    sound('rim',b,.83);s.shake=.24
   }
 }
 function guard(dt){
   if(mode==='aim'){
     const m=cocked?.486*frozenRead:.446*sin(s.time*1.274)
     keeper.u=decay(keeper.u,m+clamp(aim*.211,-.48,.48),3.52,dt)
     keeper.dive=cocked?-.171*frozenRead:0
     keeper.left=[-.552,1.118,-.159,1.304]
     keeper.right=[.562,1.117,-.177,1.304];keeper.duck=.545
   }else if(mode==='air'){
     const a=smooth((age-diveTime)*2.494)
     keeper.duck=1-a
     keeper.dive=-clamp(read,-1,1)*a*.733
     keeper.u=setX+read*a*.51
     keeper.h=a*.289
     keeper.left=[-.455,1.16+.25*a,-.173,1.454]
     keeper.right=[.456,1.173+.272*a,-.16,1.456]
   }else if(mode==='react'){
    keeper.duck=0;keeper.h=decay(keeper.h,0,4.48,dt)
    keeper.dive=decay(keeper.dive,0,4.46,dt)
    keeper.left=keeper.right=null
    keeper.pose=status==='Saved'?'cheer':''
   }
 }
 function collide(oldV,dt){
   if(oldV<wall&&b.v>=wall){
     const at=b.u-b.du*(b.v-wall)/b.dv
     const high=b.h-b.dh*(b.v-wall)/b.dv
     const i=plywood[index].findIndex(x=>abs(x-at)<.436&&high<1.958)
     if(i!==-1){
       hit=i;b.dv*=-.286;b.dh=1.33;b.du+=1.68
       b.v=wall-.163;finish('Goose save');sound('honk',b);return
     }
   }
   if(oldV<keeper.v&&b.v>=keeper.v){
     const t=(b.v-keeper.v)/b.dv
     const u=b.u-b.du*t,y=b.h-b.dh*t
     const offset=u-keeper.u+sin(keeper.dive)*min(.972,y)
     if(abs(offset)<.414&&y<keeper.h+1.817||abs(offset)<.891&&y>.85&&y<1.831){
       b.du*=-.432;b.dv*=-.256;b.dh=.779
       b.v=keeper.v-.113
       finish('Saved');sound('catch',keeper)
       return
     }
   }
   if(oldV<line&&b.v>=line){
    const t=(b.v-line)/b.dv
    const u=b.u-b.du*t,y=b.h-b.dh*t
    const nearPost=abs(abs(u)-3.661)<.151&&y<2.583
    const bar=abs(y-2.44)<.138&&abs(u)<3.78
    if(nearPost||bar){
      b.v=line-.074;b.dv*=-.43;b.du*=-.48;b.dh*=-.45
      finish('Off the woodwork');return
    }
    if(abs(u)<3.66&&y<2.44&&y>-.06){
      bell=hypot(u-target[0],y-target[1])<.541*s.form.grip
      ripple(u,y,line+1)
      finish(bell?'Bell ringer  +3':'Goal  +1',true)
    }else finish(y>2.428?'Over the bar':'Wide')
   }
 }
 function next(){
  if(++index>=marks.length){
    index=marks.length-1
    score(points,points>=7,points>=7?'Post honours':goals+' / 5 goals',points+' pts')
  }else{s.cut=age<.96;ready()}
 }
 function play(dt){
  age+=dt
  if(mode==='aim'||mode==='run'){
    const ready=mode==='aim'
    const kickOff=ready&&pull.read(dt,pad.e,pad.held)
    const drag=ready?(pull.x-pressX)*3.71:0
    pressX=ready?pull.x:0
    const scale=ready?1:.586
    aim=clamp(aim+drag+pad.dx*4.11+pad.x*dt*5.612*scale,-3.96,3.96)
    height=clamp(height+pad.dy*3.03+pad.z*dt*2.547*scale,.107,2.736)
    if(mode==='aim'){
      const drawing=pull.loading||kickOff
      if(!drawing)cocked=loft=false
      if(!cocked&&drawing&&pull.held>.229){
       cocked=true;frozenRead=sees()
       sound('step',h,.492)
      }
      if(pad.jump&&pull.loading)loft=!loft
      windUp(pad.jump&&!pull.loading||drawing&&(loft||pull.y<-.28))
      lean=decay(lean,drawing?1:0,10.47,dt)
      const t=smooth(lean*.253/.486)
      h.angle=blend(.446+.026*aim,.203,lean)
      h.pose=''
      h.u=blend(-1.04,-.273,t)
      h.v=blend(spot-2.285,spot-.374,t)
      h.duck=.421*lean;h.lean=-.166*lean
      h.right=lean>.019?[.271,.981,.254*lean,.807]:null
      h.left=lean>.019?[-.377,1.303,-.428*lean,1.319]:null
      if(age>1.141&&!called&&index===0){
        called=true;say(keeper,'Seven points. Three if you ring the bell!')
      }
      if(kickOff||pad.jump&&!pull.loading)strike()
    }else{
      if(pad.e&&!chip){chip=true;length=1.26*s.form.lift;diveTime=.391*length}
      h.duck=0;h.right=h.left=null
      const t=smooth(age/.486)
      h.angle=.42*(1-t)+aim*.025*t
      const c=cos(h.angle),u=sin(h.angle)
      h.u=blend(-1.04,-c*.138-u*.417,t)
      h.v=blend(spot-2.285,spot+u*.138-c*.417,t)
      h.run=4.47;h.lean=-.304*t
      if(age>=.494){h.stride=2.54;kick()}
    }
  }else if(mode==='air'){
    const delta=clamp(pad.x+pad.dx*22,-1,1)
    if(pad.e&&!spin&&abs(delta)>.111){
      spin=true;sound('sweep',b,.463)
      b.du+=delta*1.673
    }
    wind=decay(wind,delta,8.923,dt)
    b.du+=wind*dt*(chip?3.96:7.88)
    b.dh+=clamp(pad.z*.77+pad.dy*12,-1,1)*dt*2.636
    const v=b.v
    flight(b,dt,gravity)
    if(b.h<b.r&&b.dh<0){b.h=b.r;b.dh*=-.41;sound('bounce',b,.53)}
    collide(v,dt)
    h.run=decay(h.run,0,6.27,dt)
    h.v+=h.run*dt*.47;h.lean=decay(h.lean,0,5.61,dt)
    h.right=[.382,.924,-.15,.68]
    h.left=[-.529,1.109,-.174,1.218]
  }else{
   flight(b,dt,gravity)
   if(scored&&b.v>53.531){b.v=53.53;b.dv*=-.097;b.du*=.19;b.dh*=.17}
   if(b.h<b.r){b.h=b.r;b.dh=abs(b.dh)*.426;b.dv*=.682;b.du*=.836}
   h.run=0;h.lean=0;h.right=h.left=null;h.pose=scored?'cheer':''
   if(age>1.313||pad.e&&age>.251)next()
  }
  if(mode==='run')s.pose(h,'strike',.5+(age-.494)/.742)
  if(mode==='air')s.pose(h,'strike',.5+age/.742)
  guard(dt)
  const ready=mode==='aim'
  const hint=pull.loading?chip?'Chip over the wall':'Jump to chip':index===0?'Hold · aim · release':'Bell · +3'
  ui(points+' / 7  ·  '+(index+1)+'/5',mode==='react'?status:mode==='air'?'Bend it':ready?hint:'',
    mode==='react'?'Next kick':mode==='air'?'Curl':mode==='run'?'Chip':pull.loading?'Release':'Kick')
  const follow=['air','react'].includes(mode)?clamp((b.v-spot)*.851,0,14.861)*(mode==='react'?1-smooth((age-.453)/.744):1):0
  const ch=mode==='air'&&chip?.516:0
  // Ease across the striker's right shoulder. Keep both the toe and
  // ball in silhouette as the foot swings, then follow toward goal.
  const kickView=ready?.49*lean:mode==='run'?smooth(age/.402):mode==='air'?1-smooth(age/.542):0
  const over=.361+kickView*1.692
  const close=ready?lean:kickView
  const narrow=clamp((1-s.g.camera.aspect)*3)
  const zoom=smooth(follow/14.861)
  const rise=4*zoom*(1-zoom)
  s.view(over*(1-.221*narrow)+zoom*.664*b.u+.647*rise,2.357+ch+.316*kickView-.687*zoom+1.261*rise,
    spot-7.277+1.703*narrow+.572*close+follow,.116*aim+zoom*.521*b.u,
    .864+ch*.8+follow*.034,spot+6.317+follow*.757-1.23*narrow,46.1-3.9*close,9.2+4*zoom)
 }
 function draw(){
  kit.ball(b)
  if(mode==='air'||mode==='react')kit.wake(b,C.cream)
  for(let k=0;k<plywood[index].length;k++){
    const u=plywood[index][k]
    const obj=kit.piece('gander',String(k))
    s.f.xyz(u,0,wall,obj.position)
    obj.rotation.set(k===hit?smooth(age*2.37)*-1.216:0,-s.f.yaw,.054*sin(s.time*3.286+k*6))
  }
  const [x,y]=target
  const kick=bell?Math.exp(-2.81*age)*sin(18.1*age):0
  const tilt=.044*sin(s.time*2.514)+1.21*kick
  const u=x+.319*sin(tilt),v=line-.017+.543*kick,h=y+.307*(1-cos(tilt))
  const chime=kit.piece('chime')
  s.f.xyz(u,h,v,chime.position)
  chime.scale.setScalar(1.207)
  chime.rotation.set(-.521*kick,-s.f.yaw,tilt,'YXZ')
  kit.line(x,2.454,line,u-.373*sin(tilt),h+.372*cos(tilt),v,.051,C.night)
  if(bell&&age<.59){
    const t=age/.59
    kit.ring(u,h,v,.343+.723*t,C.gold,true)
    if(t>.13)kit.ring(u,h,v,.19+.692*t,C.white,true)
  }
  if(mode==='aim'||mode==='run'){
    kit.accent(aim,height,line-.391,.243,C.white,true)
    kit.dot(aim,height,line-.421,.058,C.white)
    for(let i=1;i<13;i++){
      const v=spot+(line-spot)*i/13,t=preview(v)
      kit.dot(t.u,t.h,v,.034+(i%3===1?.021:0),i%3===1?C.gold:C.cream)
    }
  }
 }
 return {step:play,draw,b,keeper,sequence,get mode(){return mode},get aim(){return [aim,height]},get target(){return target},get points(){return points}}
}
