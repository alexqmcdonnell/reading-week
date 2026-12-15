// Under the eaves of the 1936 Huntsman. A first look at the student
// flipbook from the east cloister, and a real turn of the handle.
import {Vector3} from '../vendor/three.module.js'
import {base} from '../life/people.js'
import {cabinet} from './crank.js'
import {contact} from './contact.js'
import {lessons} from '../playbook/lessons.js'
import {drawing} from './rotoscope.js'
const {PI,abs,sin,cos,atan2,max,min,hypot,exp,tan,floor}=Math
const who='local-huntsman-ink'
const list=['feet','bike','bell','roof','rope','air','slide','whip','ladder'].filter(k=>k in lessons)
const span=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const chance=['I like the bit where you miss the geese.','That’s you! Every spoke, by hand.','I knew I’d need a wider page.']
const chat=['I draw. You pedal. Try a big jump.','You’re in the next issue if you get both wheels up.','We tried filming geese. They wanted billing.']
export function pictures(g,pencil){
 const p=g.player,w=g.world,v=g.view,c=g.camera
 const spot={x:33.51,z:4.44,y:w.height(33.51,4.44)}
 const record=contact(g)
 const slot={x:33.58,y:spot.y,z:3.03,yaw:-2.01,pose:'read',role:'Animator'}
 const n=base(g,'huntsman-ink','foot')
 Object.assign(n,slot,{slot,name:'Fran Wong',homeYaw:slot.yaw,pose:'read',gesture:'read',
   seed:7,intro:'You do the jumping. I do the drawing.'})
 g.life.locals.push(n)
 w.disc(spot.x,spot.z,.553,spot.y-.16,spot.y+2.38,'soft')
 const centre=new Vector3(spot.x-.452,spot.y+1.47,spot.z)
 let machine,view,watch,after=-1,turn=0,rate=.28,tick=0,lap=0,ting=-1,lastVoice=-30,next=-1
 let finger=null
 const box=new Vector3()
 let permitted=false,current='bike',strip=[]
 function draw(ctx,t,W,H){
   if(record.clip)drawing(ctx,t,W,H,record.clip)
   else pencil(ctx,'bell',t,W,H)
 }
 function show(ctx,key,t,W,H){
   if(key==='best')draw(ctx,t,W,H);else pencil(ctx,key,t,W,H)
 }
 function begin(){
    if(g.activity||g.lockCamera||p.mode!=='foot'||!p.grounded||span(p,spot)>4)return
    const act={id:'loose-leaf',exclusive:true,freeze:true,noLook:true,noMove:true,noJump:true,stop,
      job:{mouse:true,touch},
      page:j=>change(j>0?1:-1)}
    if(!g.begin(act))return
    view={pos:c.position.clone(),q:c.quaternion.clone(),close:v.close,fov:c.fov,near:c.near,yaw:v.yaw,pitch:v.pitch}
    g.lockCamera=true;v.close=true
    p.vx=p.vz=p.speed=0
    p.gesture='hands';p.gestureEnd=g.time+2
    watch=act;finger=null
    rate=.32;lap=0
    strip=record.clip?['best',...list]:list
    turn=0;current=strip[0];next=g.time+.33
    g.sound('page')
    const ink=g.profile.notes
    if(!ink.looseLeaf){
      ink.looseLeaf=1
      g.life.signed(n,'We turned the handle at the Huntsman.')
      g.life.remember(n,'field','A pocket flipbook under the marquee.')
    }
    g.life.bubbles.splice(0,g.life.bubbles.length)
    focus()
 }
 function stop(){
    if(!view)return
    c.position.copy(view.pos);c.quaternion.copy(view.q);c.fov=view.fov;c.near=view.near
    c.updateProjectionMatrix();c.updateMatrixWorld()
    v.yaw=view.yaw;v.pitch=view.pitch;v.close=view.close
    g.lockCamera=false
    if(p.gesture==='hands'){p.gesture='';p.gestureEnd=0}
    watch=view=finger=null
    if(lap>1.51&&!g.profile.stamps['loose-leaf']){
       g.life.say(n,record.clip?'Your film’s in your album.':'Paper copy’s in your field notes.',2.99)
       g.award('art',11,0,'Flip side','loose-leaf')
    }
    if(current==='best'&&lap>.8&&record.clip&&record.clip.d>=(g.profile.notes.sprocket||0)){
      const d=record.clip.d
      if(d>g.profile.notes.sprocket||!g.profile.notes.sprocket){
        if(!g.life.bubbles.length)g.life.say(n,'I tucked a print in your album.',3.28)
        g.profile.notes.sprocket=d
        g.life.remember(n,'field','Drew all '+(d/10).toFixed(1)+' m of your jump.')
        n.interestUntil=g.time+2.5;n.response='clap';n.gestureUntil=g.time+2.46
      }
    }
    lap=0;after=g.time+6.2;g.sound('cloth')
 }
 function change(amount=1){
    if(!watch||g.time<next)return
    next=g.time+.18
    current=strip[(strip.indexOf(current)+amount+strip.length)%strip.length]
    turn=0;rate=.325
    g.sound('page')
 }
 // Hold the picture to inspect a single drawing. Thumb it both ways like
 // the real book. If you can see the tiny crank, you can turn that too.
 function touch(x,y,phase){
   if(!watch||!machine)return
   if(phase==='cancel'){finger=null;return}
   const U=2*x-1,V=2*y-1
   box.set(spot.x-.66,spot.y+.568,spot.z).project(c)
   const dx=c.aspect*(U-box.x),dy=V+box.y
   const theta=atan2(dy,dx)
   if(phase==='start'){
      const radius=.45/((spot.x-.66-c.position.x)*tan(c.fov*PI/360))
      const crank=hypot(dx,dy)<radius&&box.y> -1.13
      finger={crank,angle:theta,x,from:turn,start:g.time,spun:0}
      rate=0
      return
   }
   if(!finger)return
   const from=turn
   if(finger.crank){
     const d=theta-finger.angle
     if(hypot(dx,dy)>.012)turn+=atan2(sin(d),cos(d))/(4*PI)
     finger.angle=theta
   }else turn=finger.from+(x-finger.x)*max(1.34,c.aspect*.91)
   const travel=abs(turn-from)
   finger.spun+=travel
   lap+=travel
   if(travel>.002&&tick<g.time){
     tick=g.time+.087
     g.sound('shift',undefined,undefined,.47)
   }
   if(phase==='end'){
      if(!finger.crank&&finger.spun<.034&&g.time-finger.start<.52)change(x>.32?1:-1)
      finger=null
   }
 }
 function talk(student,count,line){
   if(student.id!==who||watch)return line
   student.action={kind:'errand',label:'Loose Leaf',icon:'book',data:begin}
   if(record.clip&&record.clip.d>0){
     if(!g.profile.notes.sprocket)return chance[(count-1)%chance.length]
     if(g.profile.notes.sprocket<record.clip.d)return 'Hold on. We need another sheet!'
     if(count%2===0)return 'We had to sharpen the pencil twice.'
   }
   return record.clip?chance[count%chance.length]:chat[(count-1)%chat.length]
 }
 function offer(){
    if(watch){
      g.offer({id:'turn-card',priority:91,label:'Next',icon:'book',run:change})
      return
    }
    if(g.activity||g.cinema||p.mode!=='foot'||!p.grounded||!permitted||p.speed>5||p.x>spot.x+.11||span(p,spot)>2.87)return
    g.offer({id:'loose-leaf',label:'Loose Leaf',icon:'book',priority:p.z<slot.z+.51?1:17,r:2.61,
      x:spot.x-.58,y:spot.y+1.19,z:spot.z,through:true,run:begin})
 }
 function focus(){
   // Bring even the top and bottom edges below the hardware bars on a
   // wide phone, and show the whole row of brass pins on a narrow one.
   const wide=c.aspect>1.5,tall=c.aspect<.69
   const h=max(1.151,1.615/max(.16,c.aspect),wide&&g.touch?1.59:1.28)
   c.fov=51
   c.position.copy(centre);c.position.x-=h/(2*tan(PI*c.fov/360))
   c.near=max(view.near,centre.x-c.position.x-.47)
   c.position.y-=tall?.133:wide&&g.touch?.091:.031
   c.quaternion.setFromAxisAngle(yAxis,-PI/2)
   c.updateProjectionMatrix();c.updateMatrixWorld()
   v.close=true
 }
 const yAxis=new Vector3(0,1,0)
 function before(dt){
   if(!watch)return
   focus()
   if(finger)return
   const input=g.input,a=input.x||input.z
   const wanting=abs(a)>.053?a*.953:input.actionHeld&&g.time>next+.38?.769:.313
   rate+=(wanting-rate)*(1-exp(-8.86*dt))
   lap+=dt*abs(rate)
   // A faint real ratchet. Slow down through zero and the page keeps
   // falling out of the tooth that held it on its way back.
   if(g.time>tick&&abs(rate)>.06){
     tick=g.time+max(.12,.064/abs(rate))
     g.sound('shift',undefined,undefined,.18+.21*abs(rate))
   }
 }
 function update(dt){
   record.update()
   const dx=c.position.x-spot.x,dz=c.position.z-spot.z
   const d=dx*dx+dz*dz
   permitted=!g.menu&&d<19*19&&abs(p.y-spot.y)<1.08
   if(d>51*51){if(machine)machine.root.visible=false;return}
   machine??=cabinet(g,spot,show)
   if(!watch){
     if(g.bellTap?.time>ting&&g.time-g.bellTap.time<.148&&span(p,spot)<12.25&&permitted&&!g.activity&&!g.cinema){
        ting=g.bellTap.time
        if(g.time>after){
          current=record.clip?'best':p.mode==='bike'?'bell':'feet';turn=0
          g.sound('ring',spot.x,spot.z,.53)
          if(n.speaking<g.time&&n.chatUntil<g.time)n.saluteAt=g.time
        }
        after=g.time+5.06
     }
     rate+=(.28-rate)*(1-exp(-4.1*dt))
     if(g.time>after){
        const roll=floor(g.time/7.13)
        current=record.clip&&roll%2===0?'best':list[roll%list.length]
     }
   }
   turn+=dt*rate
   if(!watch&&d>(g.quality===0?18:25)**2&&machine.root.visible)return
   if(!watch){
     const close=permitted&&span(p,n)<6
     const proud=record.clip&&current==='best'&&g.time>lastVoice+87
     if(proud&&close&&p.speed<2.41&&p.x<33.4&&sin(v.yaw)>.6&&!g.activity&&!g.cinema&&!g.life.bubbles.length&&n.chatUntil<g.time){
       if(g.life.say(n,g.profile.notes.sprocket?'Look, they kept the cut!':'Hey! That’s your jump!',2.7)){
         n.response='point';n.gestureUntil=g.time+1.79;lastVoice=g.time
       }
     }
   }
   machine.update(current,turn,!!watch)
 }
 return {get clip(){return record.clip},get key(){return current},draw,update,offer,before,talk,n,spot}
}

