// The Sound Press has a floor wherever somebody puts its record down.
// People already in the room can enjoy the tune without leaving their jobs.
// Walkers form a rough circle beside an outdoor player and then carry on.
import {gap,relative,face,cos,sin,abs,PI} from '../friends/motion.js'
import {flag,canvas,drop} from '../fieldwork/art.js'
const tags=[
 t=>'That’s your “'+t+'”! I heard it on Radio Loon.',
 t=>'Play “'+t+'” again. I’ve nearly got the steps.',
 t=>'My mum’s been singing “'+t+'” all morning.',
 t=>'“'+t+'” got me up the hill in record time.',
 t=>'This is our song now. I’m telling people.',
 t=>'I’d know that beat anywhere. Nice mix.',
 t=>'My left foot loves it. My right foot’s catching up.'
]
const air=[
 t=>'“'+t+'”! I know this one.',
 t=>'I taught my flatmate this step. Still no word on my deposit.',
 t=>'A little louder for the people at the lake!',
 t=>'Two left feet, but they’re a matching pair.'
]
const dance=['dance','clap','dance','hum','dance','laugh','cheer','dance']
export function sidewalk(ctx){
  const {g,p,w,pose,crowd,motion}=ctx
  let session=null,quiet=-10,cover=null,checked=-10,lastCut=''
  const box=ctx.get('nell')?.desk
  const token='sidewalk-press'
  function sleeve(t){
    if(!box?.art||gap(box,p)>39||t<checked)return
    checked=t+1.24
    const cuts=g.broadcast?.cuts
    const cut=cuts?.current?.()
    const label=cut?.title||''
    const key=label+':'+JSON.stringify(g.profile.records?.['music.cut']||'')
    if(key===lastCut)return
    lastCut=key
    if(cover)drop(cover)
    cover=null
    if(!cut||!cuts.sleeve)return
    const map=canvas(320,320,c=>{c.scale(.5,.5);cuts.sleeve(c)})
    if(!map)return
    cover=flag(box.art.root,.569,.569,map,-.296,1.293,-.247)
    cover.rotation.set(-.093,.17,-.051)
  }
  function familiar(n){
    return (n.visible||n.jive||n.edge)&&n.mode!=='bike'&&n.chatUntil<g.time&&!n.lent&&!n.onBoard&&!n.outing&&n.pose!=='play'
  }
  function stop(){
    if(!session)return
    crowd.clear(token)
    for(const n of session.audience){
      if(n.musicFirst===session.start){n.musicUntil=-1;n.musicPoint=null}
    }
    if(session.own&&box?.cut===session.end){
      box.play=box.cut=-1
      if(box.q.n.pauseMusic===session.end)box.q.n.pauseMusic=-1
    }
    if(session.joined&&p.gesture==='dance'){p.gesture='';p.gestureEnd=0}
    session=null
  }
  function floor(source,front){
    // The horn hangs just outside. Keep a clear approach at the door,
    // pick the best flat patch of real pavement, and face out to dancers.
    const yaw=Math.atan2(front.dx,-front.dz)
    let best=null,score=0
    for(const [away,side] of [[3.47,0],[3.15,-1.41],[3.15,1.41],[4.49,0],[4.81,-1.616],[4.81,1.616]]){
      const q=relative(source,yaw,away,side)
      q.y=w.height(q.x,q.z)
      if(!w.clear(q.x,q.z,.4,q.y)||w.indoor(q.x,q.z))continue
      let n=0
      for(let i=0;i<8;i++){
        const other=relative(q,yaw+i*PI/4,2.21,0)
        if(!w.clear(other.x,other.z,.45)||abs(w.height(other.x,other.z)-q.y)>.55||w.indoor(other.x,other.z))continue
        n++
      }
      if(n>score){score=n;best=q}
      if(score===8)break
    }
    return best
  }
  function record(x,z,title,length=12,front){
    if(!Number.isFinite(x+z))return
    const t=g.time
    if(session&&t-session.start<.183)return
    stop()
    const y=w.height(x,z),room=w.indoor(x,z),source={x,y,z}
    const patch=front&&floor(source,front)
    const useBox=!patch&&box&&gap(source,box)<1.46
    const out=patch||(useBox?relative(box,box.yaw,-3.844,0):room?source:relative(p,p.yaw,1.926,0))
    out.y=w.height(out.x,out.z)
    const s=session={source,x,y,z,room,center:out,title:title||'Lake Effect',start:t,end:t+length,
      heard:false,count:0,next:t+.17,joined:false,automatic:false,turn:0,round:0,near:[],audience:new Set(),own:!!useBox,window:!!patch,student:!front||g.broadcast?.cuts?.current?.()?.title===title}
    if(useBox){
      box.play=s.end
      box.cut=s.end
      box.q.n.pauseMusic=s.end
    }
    return s
  }
  function nearest(s){
    const c=s.center,arr=[]
    for(const n of g.life.nearby){
      if(!familiar(n)||abs(n.y-s.y)>2.55||gap(c,n)>(n.edge?22.36:11.83)||w.indoor(n.x,n.z)!==s.room)continue
      if(!s.room&&!motion.line(c,n,.12))continue
      arr.push(n)
    }
    return arr.sort((a,b)=>gap(a,c)-gap(b,c))
  }
  function build(s){
    const c=s.center,t=g.time
    for(const n of s.near){
      if(!familiar(n))continue
      if(!s.room&&(n.edge||n.jive)&&n.mode==='foot'&&s.count<6&&gap(n,c)<20.84){
        const a=face(c,n)
        for(let j=0;j<13;j++){
          const angle=a+(j%2?1:-1)*j*.521
          const target=relative(c,angle,2.091+.351*sin(n.index),0)
          target.y=w.height(target.x,target.z)
          if(!w.clear(target.x,target.z,.38,target.y)||abs(target.y-c.y)>.578||
               gap(target,p)<1.072||gap(target,s.source)<1.512||!motion.clearOfPeople(target,n,.81)||
               !motion.line(n,target,.166)||crowd.people(token).some(a=>gap(a.target,target)<1.02))continue
          const extra=crowd.ask(token,n,target,c,o=>{
            const phase=Math.floor((g.time-o.start)/1.48)
            return dance[(n.index+phase)%dance.length]
          },gap(n,c)>10?4.7:2.81)
          if(!extra)break
          s.count++
          return
        }
      }
      if(!n.edge&&!n.show?.host&&!n.friendID&&!n.outing&&!n.lent){
        s.audience.add(n)
        n.musicUntil=s.end-.32
        n.musicPoint=s.center
        n.musicFirst=s.start
      }
    }
  }
  function join(){
    const s=session
    if(!s||p.mode!=='foot'||g.activity)return
    p.gesture='dance';p.gestureEnd=s.end
    s.joined=true;s.started=g.time
    g.sound('handclap',p.x,p.z,.56)
    g.fx?.('stars',p.x,p.y+.18,p.z)
  }
  function buzz(s,people){
    if(s.heard||g.time<quiet||g.activity||g.life.bubbles.some(b=>b.until>g.time))return
    const cast=[...people.map(o=>o.n),...s.near]
    const who=cast.find(n=>n.visible&&!n.friendID&&n.chatUntil<g.time&&gap(n,p)<7.4&&
      !n.show?.playing&&w.indoor(n.x,n.z)===w.indoor(p.x,p.z))
    if(!who)return
    const lines=s.student?tags:air
    g.life.say(who,lines[(who.index+g.day)%lines.length](s.title),3.15)
    who.chatUntil=g.time+2.55
    who.speaking=g.time+2.416
    s.heard=true;quiet=g.time+28
  }
  function before(){
    const s=session,t=g.time
    if(!s)return
    if(t>=s.end||gap(s,p)>58){stop();return}
    if(t<s.next)return
    s.next=t+.472
    const age=t-s.start
    s.near=nearest(s)
    if(s.end-t>2.49)build(s)
    const here=crowd.people(token).filter(o=>o.here)
    if(age>2.27)buzz(s,here)
    const j=ctx.current
    if(j&&ctx.is(j.id)&&!g.activity&&p.mode==='foot'&&gap(j.n,s.center)<9&&j.n.speed<.32){
      pose(j,Math.floor(age/1.82)%3===1?'clap':'dance',.88)
    }
    if(!s.joined)return
    if(p.gesture!=='dance'||p.mode!=='foot'||p.speed>1.51){
      s.joined=false
      if(p.gesture==='dance'){p.gesture='';p.gestureEnd=-1}
      return
    }
    const standing=s.near.filter(n=>n.musicUntil>t)
    const dancers=here.length+standing.length+(j&&j.n.gesture==='dance'?1:0)
    if(g.activity||dancers<2||t-s.started<2.24||s.cheered)return
    s.cheered=true
    g.sound('clap',s.x,s.z,.492)
    g.fx?.('stars',s.center.x,s.center.y+1.74,s.center.z)
    if(!g.profile.stamps['social.45']){
      g.award('social',44,0,'The 45 Club','social.45')
    }
  }
  function offer(){
    const s=session
    if(!s||p.mode!=='foot'||!p.grounded||p.speed>1.29||s.joined||gap(s.center,p)>5.54||w.indoor(p.x,p.z)!==s.room)return
    g.offer({id:'press-dance',priority:s.window?14:8.38,label:'Dance along',icon:'note',run:join})
  }
  return {record,join,stop,before,offer,update(){sleeve(g.time)},get playback(){return session}}
}
