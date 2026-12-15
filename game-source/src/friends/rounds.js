// Each islander keeps an appointment on the day after an outing. They
// leave from wherever they really are. A phone call takes precedence.
import {sin,cos,relative,face,gap,wrap,max,min,abs,exp} from './motion.js'
const welcome={
  pete:'Hey! I’m testing short flies for a long weekend.',
  aicha:'No fines. Even for the person who borrowed the cart.',
  ezra:'There you are! And there you are again, see?',
  maddie:'An apple pays for a slice. The crust is on me.',
  nell:'I sent our record to the radio. Dropped it off on the way here.',
  amir:'Did you bring a bike? Ring its bell near the wheel!'
}
const motions={
  pete:['hands','think','phone','hands','photo'],
  aicha:['read','carry','read','share','read'],
  ezra:['photo','listen','think','photo','phone'],
  maddie:['offer','carry','sip','offer','laugh'],
  nell:['hum','listen','play','dance','hum'],
  amir:['play','hum','play','stretch','dance']
}
export function rounds(ctx,stalls,night){
 const {g,p,w,deck,crowd,motion,say,prepare}=ctx
 const working=new Set()
 const token=s=>s.id+'-visitor'
 let buzz=0
 function shift(q,job){
   prepare(q,'visit')
   q.place=job.place
   q.visiting=job
   q.ready=false
   q.work=0
   q.breakAt=0
   working.add(q)
 }
 function done(q){
   const s=q.visiting
   if(!s)return
   if(s.id)crowd.clear(token(s))
   working.delete(q)
   q.n.lookPitch=0;q.n.lanternLight=false
   q.place=q.visiting=q.gathering=q.awake=null
   q.ready=false
   if(q.phase!=='visit')return
   q.n.gesture='wave'
   q.phase='return'
   q.returnTime=g.time+.3
   motion.reset(q.n)
 }
 function expected(q){
   const since=q.memory.rsvp
   if(!since)return false
   const age=g.day*24+g.hour-since
   if(age<0||age>=5.31)return false
   if(!q.memory.mailVisit)return true
   // A friend stays to see your choice, even if you take your time
   // developing a photo or comparing colours on the board.
   if(q.desk&&gap(p,q.desk)<5.26&&(g.activity||q.desk.response))return true
   return age<q.memory.mailVisit+1.252
 }
 function select(q){
   if(!q.memory.met||q.active)return
   if(expected(q))return q.desk
   if(night?.due(q))return q.lawn
   const s=q.desk
   if(!s||!q.memory.last||g.hour<s.start||g.hour>=s.end)return
   // Qualify on any earlier shared memory, even after a new one today.
   if(Object.values(q.memory.events).some(day=>day<g.day))return s
 }
 function encounter(q,s,dt){
   const n=q.n
   const t=g.time
   const local=q.work+=dt
   const d=gap(p,n),close=d<4.97&&n.visible&&motion.line(n,p,.161)
   if(d<6.5&&q.memory.rsvp&&!q.memory.mailVisit&&expected(q)){
       q.memory.mailVisit=max(.01,g.day*24+g.hour-q.memory.rsvp)
       q.awake=0
       g.save?.()
   }
   const tag=token(s)
   const people=crowd.people(tag)
   let buyer=people[0]
   if(!buyer&&!g.activity&&d<19.2&&d>3.17&&local>2.4&&t>q.breakAt){
      q.breakAt=t+9.11
      for(const other of crowd.nearest(s,11.23,8)){
        if(!other.edge||gap(p,other)<1.55)continue
        const here=motion.space(s,other,s.yaw,[[-1.36,0],[-1.56,-.32],[-1.82,.46]],.33,null)
        if(!here)continue
        buyer=crowd.ask(tag,other,here,n,'listen',2.39)
        if(buyer)break
      }
   }
   const chatting=buyer?.here
   if(chatting){
      if(!buyer.sale)buyer.sale=t
      buyer.gesture=t-buyer.sale>2.640?'wave':'talk'
      if(t-buyer.sale>3.366)crowd.send(buyer)
   }
   const still=local+n.phase
   const turn=close||q.n.chatUntil>t?p:chatting?buyer.n:still%9<5?s.front:s
   motion.pause(n,dt,turn)
   const pose=motions[q.id]
   n.gesture=q.replyUntil>t?q.reply:n.speaking>t?'talk':chatting?(q.id==='maddie'?'offer':q.id==='aicha'?'share':'point'):pose[Math.floor(still/4)%pose.length]
   if(close&&q.awake!==g.day&&!s.response&&n.chatUntil<t&&!g.activity&&t>buzz){
      say(q,welcome[q.id],3.52,false)
      q.awake=g.day;buzz=t+6.25
   }
   if((q.id==='nell'||q.id==='amir')&&n.gesture==='play'&&d<14&&s.play<t&&t>q.song&&!g.activity){
      q.song=t+12.56
      stalls.listen(s,false)
   }
 }
 function travel(q,dt){
   const n=q.n,s=q.visiting
   if(!s||q.phase!=='visit'){done(q);return}
   if(q.active)return
   if(!q.ready){
      const coming=gap(n,s.seat)
      const bike=coming>9.6&&!n.lent
      const pause=n.chatUntil>g.time&&gap(n,p)<4.1
      if(pause){
         motion.pause(n,dt,p);n.gesture='talk'
         return
      }
      n.gesture=''
      n.room=w.indoor(n.x,n.z)
      q.ready=motion.march(n,s.seat,dt,{pace:bike?9.46:3.682,reach:.236,bike,look:s.front,express:true})
      if(!q.ready)return
      n.mode='foot';n.ring=0;n.room=null
   }
   if(s.lawn)night.watch(q,dt)
   else encounter(q,s,dt)
 }
 let next=-1,hour=-1
 function before(dt){
   if(g.time>next||abs(g.hour-hour)>.14){
     next=g.time+.38;hour=g.hour
     for(const q of deck){
       const job=select(q)
       if(q.visiting&&(q.phase!=='visit'||q.visiting!==job))done(q)
       if(!job||q.visiting||q.active||q.n.lent&&!expected(q)||q.n.chatUntil>g.time||q.n.onBoard)continue
       if(q.phase!=='home'&&q.phase!=='return')continue
       if(q.phase==='home'&&q.n.club&&q.n.limit-q.n.s>.9&&!expected(q))continue
       if(q.phase==='return'&&q.returnTime>g.time)continue
       shift(q,job)
     }
   }
   for(const q of working)travel(q,dt)
 }
 return {working,before}
}
