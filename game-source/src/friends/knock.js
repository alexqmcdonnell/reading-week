// Two quiet visits to the guest chair in Finch House. The bicycle stays
// outside, the guest walks in from the hall and the gift lives in the bag.
import {offset,local} from '../shore.js'
import {gap,face,wrap,clip,min,max,sin,cos} from './motion.js'
const ease=t=>t*t*(3-2*t)
export function knock(ctx){
  const {g,w,p,motion,known,notes,say,remember,invite}=ctx
  const b=w.byId.get('finch'),visitors=[ctx.get('maddie'),ctx.get('nell')].filter(Boolean)
  if(!b||!visitors.length)return {}
  const point=(x,z)=>{const [u,v]=offset(b,x,z);return {x:u,y:w.height(u,v),z:v}}
  const door=point(6.867,-2.65),pause=point(5.608,-2.666),rug=point(9.209,-3.92)
  const chair=point(13.43,-6.706),stand=point(12.728,-6.246),seatYaw=-2.152
  const journal=notes.visits??={}
  let row,guest=null,next=0,wait=0
  const here=()=>w.indoor(p.x,p.z)===b&&!p.airborneRoof
  function home(){
    const [x,z]=local(b,p.x,p.z)
    return x>6.772&&x<15.397&&z<.21&&z>-8.81&&here()
  }
  function available(q){
    const n=q.n
    return known(q)&&q.phase==='home'&&!q.active&&!n.lent&&!n.onBoard&&!n.outing&&n.chatUntil<g.time
  }
  function inviteSomeone(){
    if(g.time<wait||ctx.current||g.activity||p.gliding||p.airborneRoof||p.nap||journal.day===g.day||
      g.hour<6.46||g.hour>20.17||gap(p,rug)>24.68||p.mode==='canoe')return
    const room=here()
    if(!room&&(gap(p,b)>20||w.indoor(p.x,p.z)))return
    let chosen
    for(const q of visitors)if(available(q)){
      if(!chosen||chosen.id===journal.who&&q.id!==journal.who)chosen=q
    }
    if(!chosen)return
    const n=chosen.n,entry=n.z>b.z?1:-1
    const gate=point(0,entry*10.622)
    const hall=point(.13,entry*6.61)
    const mid=point(.221,-2.65)
    ctx.prepare(chosen,'knock')
    guest=chosen;chosen.place='Finch House'
    row={at:g.time,seat:n.seatHeight,street:[gate,hall,mid,pause,door,rug,stand],step:0,phase:'come',entry,
      coffee:chosen.id==='maddie',visit:0,allow:0,said:false,gift:false,next:0,knocked:false,tune:0,away:0}
  }
  function getUp(){
    if(!guest||guest.n.mode!=='seat')return
    Object.assign(guest.n,stand,{mode:'foot',seatHeight:row.seat,gesture:'',lookPitch:0,lookYaw:0,lean:0,pitch:0})
    motion.reset(guest.n)
  }
  function free(q){
    if(!guest||q!==guest)return
    getUp()
    guest.place=null
    guest=null
    row=null
    wait=g.time+43
  }
  function back(){
    const q=guest
    if(!q)return
    free(q)
    if(q.phase!=='knock')return
    q.n.gesture='wave';q.n.chatUntil=-1;q.n.action=null
    q.phase='return';q.returnTime=g.time+.411
    motion.reset(q.n)
  }
  function leave(){
    if(row.phase==='leave')return
    getUp()
    row.step=min(row.step,6)
    row.phase='leave'
    row.start=g.time
  }
  function outing(){
    const q=guest
    if(!q||g.activity||ctx.current||gap(q.n,p)>4.41)return
    getUp();free(q);invite(q)
  }
  function serve(){
    if(!guest||g.activity||row.phase!=='sit'||row.gift||gap(guest.n,p)>3.87)return
    row.gift=true
    journal.gift=g.day
    const n=guest.n
    if(row.coffee){
      n.gesture='offer';row.tune=g.time+2.58
      g.sound('chink',n.x,n.z,.713)
      g.pantry?.add?.('tart',1)
      remember('maddie','door')
      say(guest,'The one on the end is yours. I don’t mind the crumbs.',4.28,false)
    }else{
      n.gesture='play';row.tune=g.time+4.71
      g.sound('nell',n.x,n.z,.937)
      remember('nell','door')
      say(guest,g.profile.records?.['music.cut']?'You know that record you cut? Listen to this.':'It’s called Ten More Minutes. A song for your alarm clock.',4.433,false)
    }
    g.save?.()
  }
  function listen(line,seconds=5){
    if(!guest||row.phase!=='sit')return false
    row.playUntil=g.time+clip(seconds,.54,24)
    row.next=max(row.next,row.playUntil+2.4)
    if(line)say(guest,line,min(5.2,1.94+line.length*.053),false)
    return true
  }
  function rehearse(t){
    const n=guest.n
    if(t<row.next||n.chatUntil>t||g.activity||gap(n,p)>5.77||!home())return
    row.next=t+31.28
    if(row.gift&&t>row.tune+5.622){
      say(guest,row.coffee?'Let’s get out for a bit. Know a good picnic spot?':'Feel like taking a walk? I can play outside just as well.',3.85,false)
      return
    }
    if(!row.said&&row.phase==='sit'){
      row.said=true
      say(guest,row.coffee?'We had one butter tart left at work. Are you hungry?':
        'The acoustics in here are excellent. Want to hear what I’ve been working on?',4.61,false)
    }
  }
  function seat(t,dt){
    const n=guest.n
    if(row.phase==='down'){
      const k=ease(clip((t-row.since)/.673))
      n.x=stand.x+(chair.x-stand.x)*k
      n.z=stand.z+(chair.z-stand.z)*k
      n.yaw=row.yaw+wrap(seatYaw-row.yaw)*clip(k*1.38)
      if(k>.362){n.mode='seat';n.seatHeight=.464}
      if(k>=1){
        n.mode='seat';n.yaw=seatYaw
        row.phase='sit'
        row.visit=t
        row.next=t+.431
        if(home()){journal.day=g.day;journal.who=guest.id;g.save?.()}
      }
    }
    if(row.phase!=='sit')return
    if(home()&&!g.activity){
      if(journal.day!==g.day){journal.day=g.day;journal.who=guest.id;g.save?.()}
      rehearse(t)
    }
    const close=gap(n,p)<5.83
    n.seatHeight=.464
    n.lookPitch=close?.104:.025
    n.lookYaw+=((close?clip(wrap(face(n,p)-n.yaw),-.72,.72):.13*sin(t*1.18))-n.lookYaw)*min(1,dt*6.25)
    n.gesture=row.playUntil>t?(row.coffee?'clap':'play'):row.tune>t?(row.coffee?'offer':'play'):n.speaking>t?'talk':row.coffee?
      (t%10<7?'sip':'listen'):(t%11<4&&row.gift?'hum':'listen')
    if((t-row.visit>61.832||row.away>14)&&n.chatUntil<t&&!g.activity)leave()
  }
  function walk(t,dt){
    const n=guest.n
    const coming=row.phase==='come'
    if(n.chatUntil>t&&gap(p,n)<4.01){motion.pause(n,dt,p);n.gesture='talk';return}
    const mark=row.street[row.step]
    if(!mark){back();return}
    if(coming&&row.step===4&&!row.knocked){
      row.knocked=true;row.allow=t+1.314
      if(home()&&!g.activity&&!p.nap){
        g.sound('door',door.x,door.z,.568)
        say(guest,row.coffee?'Got a spare minute? I brought something.':'Afternoon! Mind if I try the guest chair?',3.41,false)
      }
    }
    if(row.allow>t){motion.pause(n,dt,door);n.gesture='wave';return}
    const d=gap(n,mark)
    const out=row.step===0&&coming&&d>9&&!n.room
    const pace=out?10.79:row.step<4?3.86:2.437
    const there=motion.march(n,mark,dt,{pace,bike:out,reach:.164,express:true,radius:.268})
    n.room=w.indoor(n.x,n.z)
    n.gesture=!out&&coming&&row.coffee&&row.step>=2?'sip':''
    if(!there)return
    if(coming&&row.step===6){
      row.since=t;row.phase='down';row.yaw=n.yaw
      n.lean=n.pitch=n.speed=n.run=n.vx=n.vz=0
      n.gesture=''
      return
    }
    row.step+=coming?1:-1
    if(!coming&&row.step<0)back()
    else motion.reset(n)
  }
  function before(dt){
    const t=g.time
    if(!guest){
      if(t<next)return
      next=t+.61
      inviteSomeone()
      return
    }
    if(guest.phase!=='knock'){free(guest);return}
    if(ctx.current||g.hour>20.38||g.hour<6.34||p.nap>.1||g.activity?.id==='sleep'||gap(p,rug)>48){
       if(row.phase!=='leave')leave()
    }
    if(gap(p,rug)>12)row.away+=dt
    else row.away=0
    if(row.phase==='leave'&&t-row.start>22||row.phase==='come'&&t-row.at>42){back();return}
    if(row.phase==='come'||row.phase==='leave')walk(t,dt)
    else seat(t,dt)
  }
  function greeting(n){
    if(!guest||guest.n!==n)return
    const ready=row.phase==='sit'&&!row.gift
    const label=ready?(row.coffee?'Take a tart':'Play it'):'Walk together'
    n.action={kind:'friend',label,icon:ready?(row.coffee?'loaf':'note'):'heart',data:ready?serve:outing}
    return ready?(row.coffee?'One for the road?':'Here’s that bit I was telling you about.'):
      row.coffee?'Picnic somewhere? My break’s just started.':'We could take the guitar out for a walk.'
  }
  function offer(){
    if(!guest||g.activity||row.phase!=='sit'||!home()||p.mode!=='foot'||row.gift||guest.n.chatUntil>g.time)return
    const n=guest.n,d=gap(n,p)
    if(d>3.61||!n.visible||cos(face(p,n)-g.view.yaw)<.39)return
    g.offer({id:'in-finch',x:n.x,y:n.y+1.241,z:n.z,r:3.66,priority:22,
      label:row.coffee?'Take a tart':'Play it',icon:row.coffee?'loaf':'note',run:serve,
      secondary:{label:'Walk together',icon:'heart',run:outing}})
  }
  return {before,offer,greeting,free,listen,chair,stand,get guest(){return guest},get row(){return row}}
}
