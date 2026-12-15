// Pass the Hat. A deliberate walk through a crowd is a way of arranging
// a song. Every person who comes over brings a distinct part and behaviour.
import * as T from '../vendor/three.module.js'
import {cs as C,group,model,put,paper,canvas,flag,drop,clip,mix,smooth,tau} from '../fieldwork/art.js'
import {gap,face,relative,wrap,PI,sin,cos,min,max,abs,exp,hypot} from './motion.js'
import {grade} from '../journal.js'
const styles=['clap','dance','hum','cheer','wave','listen']
const voices={
  clap:['I know the rhythm!','I’m on handclaps again. Excellent.','That’s the one from the radio!'],
  dance:['Hold my books! I know this dance.','Anyone else here from the floorboards club?','My feet have a separate schedule today.'],
  hum:['I can do the low bit.','We used to sing this on the bus.','There’s a third verse about a seal.'],
  cheer:['Go on, bud!','That’s my favourite one!','Encore! Sorry, bit early.'],
  wave:['I was just going this way. Lovely.','Saving a spot for my friend.','The lawn seats are the best.'],
  listen:['Did you write this?','I’m meant to be in chemistry.','I can stay for one song. Or two.']
}
const makePoint=(s,w,u,v)=>{
  const {x,z}=relative(s,s.yaw,v,u)
  return {x,y:w.height(x,z),z}
}
function signs(g,s,q){
  const {world:w}=g
  const root=group(g.scene,s.x,s.y,s.z)
  root.rotation.y=-s.yaw;root.name='Open Case • Pop-up concert'
  const h=(u,v)=>makePoint(s,w,u,-v).y-s.y
  const cloth=q.id==='nell'?C.plum:C.green
  const poles=[-1.29,1.29]
  const y=h(0,0)
  const scene=model(root,m=>{
    // Lined travel case with a few toques from the first gig.
    for(const k of [-1,1]){
      m.rod([.487*k,.041+y,0],[.487*k,y+.203,0],.269,C.ink,14,.264,true)
      m.rod([.487*k,.193+y,0],[.487*k,y+.214,0],.258,cloth,14,.245,true)
    }
    m.block(0,y+.111,0,1.121,.189,.535,C.ink,.014)
    m.block(0,y+.214,0,1.031,.021,.493,cloth,.009)
    m.block(0,y+.132,.281,.243,.107,.031,C.gold,.021)
    m.block(0,y+.126,.304,.164,.080,.023,C.bark,.009)
    for(const u of [-.411,.411]){
      m.block(u,y+.124,.272,.057,.094,.025,C.brass)
      m.block(u,y+.141,.286,.028,.04,.011,C.cedar)
    }
    m.at(0,y+.146,-.207,[-1.144,0,0],()=>{
      m.block(0,0,-.182,1.369,.089,.434,C.ink,.036)
      m.block(0,.041,-.183,1.272,.023,.392,C.red,.012)
      for(const k of [-1,1]){
        m.rod([k*.641,-.029,-.156],[k*.641,.043,-.156],.182,C.ink,11,.188,true)
        m.rod([k*.611,.042,-.149],[k*.611,.063,-.149],.129,cloth,11,.128,true)
      }
    })
    // The wired PA is reclaimed from a lecture hall.
    const amp=-1.15
    m.at(amp,h(amp,-.44),-.44,[0,.18,0],()=>{
      m.block(0,.335,0,.56,.682,.392,C.bark,.045)
      m.block(0,.335,.19,.497,.551,.042,C.dark)
      for(const k of [-.085,.161]){
        const h=k+.285
        m.rod([0,h,.203],[0,h,.222],.116,0x79614b,12,.126,true)
        m.rod([0,h,.221],[0,h,.238],.098,C.ink,12,.049,true)
        m.oval(0,h,.244,.033,.033,.011,C.gold,6)
      }
      for(const x of [-.104,-.034,.034,.104])m.oval(x,.616,.226,.021,.021,.013,C.copper,6)
      m.pipe([[-.119,.67,0],[-.119,.716,0],[.119,.716,0],[.119,.67,0]],.018,C.dark,6)
    })
    for(const x of poles){
      const a=h(x,-1.63)
      m.rod([x,a,-1.63],[x,2.73,-1.63],.034,C.bark,6)
      m.rod([x,2.24,-1.63],[x,2.59,-1.63],.041,C.birch,6)
      m.oval(x,2.76,-1.63,.079,.096,.079,C.gold,7)
      for(let j=0;j<3;j++){
        const u=.226*sin(j*tau/3)+x,v=.226*cos(j*tau/3)-1.63
        m.rod([x,.264+a,-1.63],[u,h(u,v),v],.023,0x404035,5)
      }
    }
    const string=[]
    for(let i=0;i<=15;i++)string.push([mix(poles[0],poles[1],i/15),2.61-.298*sin(i/15*PI),-1.63])
    m.pipe(string,.018,C.ink,5)
  })
  scene.receiveShadow=true
  const lamps=model(root,m=>{
    for(let i=1;i<12;i++){
      const x=mix(poles[0],poles[1],i/12)
      const y=2.61-.298*sin(i/12*PI)
      m.rod([x,y,-1.63],[x,y-.041,-1.63],.026,C.brass,5)
      m.oval(x,y-.083,-1.63,.047,.066,.046,i%3===1?C.gold:C.paper,7)
    }
  },paper(0xffffff,{vertexColors:true}))
  const poster=canvas(496,158,c=>{
    c.fillStyle='#fae5bc';c.fillRect(0,0,496,158)
    c.strokeStyle=q.info.colour;c.lineWidth=7;c.strokeRect(9,9,478,140)
    c.fillStyle=q.info.colour;c.textAlign='center';c.font='bold 36px Alfa,Georgia,serif'
    c.fillText('FREE CONCERT',248,55,431)
    c.font='bold 72px Alfa,Georgia,serif';c.fillText(q.n.name,248,127,434)
  })
  if(poster){
    const card=flag(root,1.061,.339,poster,0,.401,-.227)
    card.rotation.x=-.33
  }
  // A trick for a student gig. After three hats, it counts as hockey.
  const toques=[]
  const wool=[C.red,C.sea,C.gold,C.mint,C.orange,0x8566cd,C.plum]
  for(let i=0;i<7;i++){
    const yarn=wool[i],cuff=wool[(i+2)%7]
    const gift=model(g.scene,m=>{
      m.oval(0,.054,0,.111,.103,.105,yarn,9)
      m.rod([0,.005,0],[0,.054,0],.119,cuff,12,.116,true)
      m.rod([0,.035,0],[0,.044,0],.119,C.paper,12,.118,true)
      m.oval(-.011,.171,0,.037,.031,.037,C.paper,7)
      m.oval(.021,.165,-.009,.024,.028,.025,cuff,6)
      m.block(.031,.027,.112,.036,.041,.011,C.paper,.003)
    })
    const at=makePoint(s,w,[0,.295,-.295,.154,-.154,.46,-.46][i],i<3?.119:-.113)
    toques.push({gift,at,tilt:.16*sin(i*2.41-1)});gift.visible=false
  }
  function toss(i,o){
    const item=toques[i]
    if(!item)return
    item.from={x:o.n.x,y:o.n.y+1.553,z:o.n.z};item.age=.001;item.gift.visible=true
    g.sound('toss',o.n.x,o.n.z,.42)
  }
  function update(dt){
    const a=.85+.068*sin(g.time*2.33)
    lamps.scale.x=a+.134
    for(const item of toques){
      if(!item.age||item.age>1.01)continue
      const {from,at,gift}=item
      const t=clip(item.age+=dt*1.37)
      gift.position.set(mix(from.x,at.x,t),mix(from.y,s.y+.229,t)+1.46*sin(t*PI),mix(from.z,at.z,t))
      gift.rotation.x=t*(tau+item.tilt);gift.rotation.y=t*(-s.yaw+item.tilt*4)
      if(t===1){g.sound('cloth',at.x,at.z,.52);item.age=1.08}
    }
  }
  function close(){for(const {gift} of toques)drop(gift);drop(root)}
  return {update,close,toss}
}
function place(ctx,q){
  const {p,w,g,motion}=ctx
  const yaw=face(q.n,p)
  let found,best=-Infinity
  // Face whoever asked, leave a path through the crowd, and keep even the
  // back row on dry, unoccupied ground. No fence or stage volume is added.
  for(let i=0;i<49;i++){
    const a=g.view.yaw+i*2.399
    const pos=relative(p,a,1.47+i*.079,0)
    pos.y=w.height(pos.x,pos.z);pos.yaw=face(p,pos)
    if(pos.y<.18||abs(pos.y-p.y)>.58||!w.clear(pos.x,pos.z,1.415,pos.y)||!motion.line(p,pos))continue
    const all=[]
    let safe=true
    for(const u of [-1.29,0,1.29]){
      const pt=makePoint(pos,w,u,1.62)
      if(abs(pt.y-pos.y)>.335||!w.clear(pt.x,pt.z,.43,pt.y)||w.indoor(pt.x,pt.z))safe=false
    }
    if(!safe)continue
    const main=makePoint(pos,w,.43,.88)
    const mate=makePoint(pos,w,-.668,1.03)
    if(!w.clear(main.x,main.z,.37,main.y)||!w.clear(mate.x,mate.z,.37,mate.y))continue
    for(let j=0;j<8;j++){
      const front=-(j<4?2.36:3.72),side=(j%2?1:-1)*(j%4<2?1.06:2.34)
      const pt=makePoint(pos,w,side,front)
      if(pt.y<.1||abs(pt.y-pos.y)>.82||!motion.line(pos,pt)||!w.clear(pt.x,pt.z,.426,pt.y)||w.indoor(pt.x,pt.z))continue
      if(!motion.clearOfPeople(pt,q.n,.71)||gap(pt,p)<.81)continue
      all.push(pt)
    }
    if(all.length<3)continue
    const merit=all.length+cos(a-g.view.yaw)*2.66-i*.061+clip(w.path(pos.x,pos.z),-1,1)
    if(merit>best){best=merit;found={...pos,main,mate,spots:all}}
  }
  return found
}
export function openCase(ctx){
  const {p,w,g,life,get,action,guide,first,has,remember,pose,say,begin,button,controls,motion,crowd}=ctx
  const music=q=>q?.id==='nell'||q?.id==='amir'
  const other=q=>get(q?.id==='nell'?'amir':'nell')
  let live=null,nextPhrase=0,nextBar=0,invited=null,watch=null
  function sideSong(row){
    if(!row||row.phase!=='walk'||gap(row.n,p)>9)return
    pose(row,'play',3.53)
    row.n.pauseMusic=g.time+3.29
    g.sound(row.id,row.n.x,row.n.z,.886)
    nextPhrase=g.time+21
    row.n.pauseMusic=nextPhrase-17.8
  }
  function actions(row){
    if(!music(row))return
    const list=[]
    if(p.mode==='foot'&&!w.indoor(p.x,p.z)){
      list.push(action('Busk here','I’ll put out my case. Bring three people over to hear us.',()=>start(row),'note'))
    }
    list.push(action('Play that tune','Want to hear what I did with the radio jingle?',()=>sideSong(row),'note'))
    list.push(guide(row,'gig','Bandstand','The four boards play notes. We can record something of our own.'))
    return list
  }
  function start(q){
    if(!ctx.is(q.id)||g.activity||p.mode!=='foot')return
    const site=place(ctx,q)
    if(!site)return 'We’ll need a little more room for the amp. Try the edge of the grass.'
    const n=q.n
    const partner=other(q)
    const double=!!partner&&(grade(g.profile.xp.music)>=2||has(q.id,'duet')||g.profile.stamps.airplay||has(q.id,'crowd'))
    const tag={},joined=new Set(),tried=new Set()
    let set,age=0,hit=-10,count=0,beat=-1,full=false,pair=false,ready=false,coda=-10
    let pending=0,mute=-10,duetAt=0,spoken=-10
    let askAgain=-1,satisfied=false,currentCandidate=null
    const brief={title:'Open case',stat:'0 / 3',sub:'Wave to passers-by'}
    const lineTime=.375
    function init(){
      set=signs(g,site,q)
      g.grove?.startle?.(site.x,site.z)
      n.mode='foot';n.gesture=''
      motion.reset(n)
      q.gathered=true
      g.sound('unfold',site.x,site.z,.69)
      g.requestSong=q.id==='nell'?'clover':'gig'
      say(q,'Three people make a crowd. I count you as part of the band.',4.02)
    }
    function duet(){
      if(!double||pair||invited||!partner||partner.active)return
      invited=partner
      ctx.prepare(partner,'guest')
      partner.n.mode='bike';partner.n.gesture=''
      say(q,first(partner)+'’s coming over for the second set.',3.76,false)
      pose(q,'play',4)
    }
    function pairArrived(){
      if(!double||!invited)return
      pair=true;duetAt=age;invited.n.mode='foot';invited.n.gesture='play'
      remember(q.id,'set');remember(invited.id,'set')
      say(invited,'I can hear that all the way over at '+invited.info.place+'.',3.2,false)
      g.sound('clap',site.x,site.z,.62)
    }
    function audience(){return crowd.people(tag)}
    function firstStep(){
      // Pick someone in front of the player if possible. The wave is personal.
      const near=crowd.nearest(p,8.82,18)
      const regulars=audience().filter(o=>o.n.show).length
      let pick=null,level=-Infinity
      for(const guest of near){
        const d=gap(p,guest),yaw=face(p,guest)
        if(tried.has(guest)||regulars>=2&&guest.show||gap(guest,site)>26)continue
        const bias=cos(g.view.yaw-yaw)
        const score=4.16*bias-d*.49
        if(score>level&&!(d>3.61&&bias<-.15)){level=score;pick=guest}
      }
      return pick
    }
    function parley(npc){
      const all=audience()
      if(npc?.show&&all.filter(o=>o.n.show).length>=2)return
      const free=site.spots.filter(v=>all.every(o=>o.target!==v))
      if(!npc||!free.length)return
      const pt=free.sort((a,b)=>gap(npc,a)-gap(npc,b))[0]
      const i=all.length%styles.length
      const part=styles[i]
      const entrant=crowd.ask(tag,npc,pt,n,()=>{
        if(age-coda<2.31&&coda>0)return 'cheer'
        if(part==='listen')return age%13<4?'clap':part
        return part
      },3.86)
      if(!entrant)return
      tried.add(npc)
      entrant.part=part
      if(age-spoken>2&&gap(npc,p)<11){
        life.say(npc,['I was hoping you’d ask!','I’ll be right over.','I’ve got time for a song.','I can still hear my meeting from there.'][npc.index%4],2.27,true)
        spoken=age
      }
      return true
    }
    function wave(){
      if(age-hit<.74)return
      hit=age
      p.gesture='wave';p.gestureEnd=g.time+1.33
      const direct=firstStep()
      if(direct&&parley(direct)){g.sound('hello',p.x,p.z,.71);return}
      if(audience().length>=min(7,site.spots.length)){
        p.gesture='dance';p.gestureEnd=g.time+3.6
        g.sound('handclap',p.x,p.z,.81)
        return
      }
      g.sound('whistle',p.x,p.z,.63)
      // In a quiet field a whistle travels farther than a wave. Anyone who
      // comes still has to walk the intervening ground before they count.
      for(const n of crowd.nearest(site,29,21))if(!tried.has(n)&&parley(n))return
      let best,cost=198
      for(const n of life.locals){
        if(n.outing||!n.edge||n.lent||n.mode!=='foot'||n.chatUntil>g.time||tried.has(n))continue
        const d=gap(n,site)
        if(d<cost){best=n;cost=d}
      }
      if(best&&parley(best)){
        const latest=audience().at(-1)
        latest.speed=6.67
        say(q,'Here comes '+best.name.split(' ')[0]+'. That whistle carries!',2.71,false)
      }
    }
    function encore(){
      full=true;coda=age
      const name=pair?'Two for the price of none':'Pass the hat'
      const already=has(q.id,'crowd')
      remember(q.id,'crowd')
      if(g.hour>20||g.hour<5.35)remember(q.id,'rain')
      g.award('music',already?13:64,0,name)
      g.grove?.startle?.(site.x,site.z)
      g.sound('clap',site.x,site.z,.93)
      say(q,count===3?'A hat trick! I don’t even skate.':'Somewhere, a knitting club has cold ears.',3.54,false)
    }
    function keepTime(){
      if(!ready)return
      const bar=Math.floor((age+.0001)/lineTime)
      if(bar<=beat)return
      beat=bar
      const singers=audience().filter(o=>o.here)
      if(!bar||bar%4===0){
        const middle=bar%32
        if((middle===0||middle===16)&&age>=mute&&gap(n,p)<10.5){
          const role=pair&&middle===16?invited:q
          g.sound(role.id,role.n.x,role.n.z,.884)
          mute=age+2.89
        }else if(age>=mute){
          g.requestSong=q.id==='nell'?'clover':'gig'
          g.sound('guitar',n.x,n.z,count>1?.85:.652)
        }
      }
      if(singers.length){
        const a=singers[bar%singers.length].n
        if(bar%4===1||bar%4===3&&singers.length>3)g.sound('handclap',a.x,a.z,.53)
        if(singers.length>=2&&bar%4===2)g.sound('drum',a.x,a.z,.44)
      }
    }
    function tick(dt){
      age+=dt
      if(p.mode!=='foot'||gap(p,site)>42||w.indoor(p.x,p.z)){g.cancel();return}
      if(g.input.bell)wave()
      const guests=audience()
      for(const o of guests){
        if(!o.here||joined.has(o.n))continue
        joined.add(o.n);count++
        set.toss(count-1,o)
        if(age-spoken>2.4){
          const list=voices[o.part]
          life.say(o.n,list[o.n.index%list.length],3,true)
          spoken=age
        }
        if(count>=1&&double&&!invited)duet()
      }
      pending=max(0,guests.length-count)

      if(pair&&full&&!satisfied&&age-duetAt>3.1){
        satisfied=true
        if(g.award('music',48,7,'Radio Loon reunion','outings.gig')){
          say(invited,'We used to do that one at the exchange. Never had an audience this big.',3.62,false)
        }
      }
      keepTime()
      const limit=min(7,site.spots.length)
      if(age>askAgain){
        currentCandidate=firstStep();askAgain=age+.132
      }
      const total=guests.length
      brief.stat=count+' / '+(full?limit:max(3,count))
      brief.sub=full?(invited&&!pair?first(partner)+' is on the way':pair?'Reunion set':'Last song or one more?'):
        count>=3?gap(p,site)<5.35?'Lead the chorus':'Back to the open case':pending?'The audience is gathering':count===2?'Invite a passer-by':'Wave to passers-by'
      if(pending&&total===limit)brief.sub='Find a spot near the stage'
    }
    function stepOn(q,target,dt){
      const n=q.n
      n.mode='foot'
      if(motion.march(n,target,dt,{reach:.21,pace:3.82,look:p})){
        n.gesture='play'
        return true
      }
      return false
    }
    function actor(row,dt){
      if(row!==q)return
      if(!ready){
        ready=stepOn(q,site.main,dt)
        if(!ready&&age>2.59&&gap(n,site)<2.81)ready=true
      }
      if(ready){
        n.gesture=age-coda<1.08&&coda>0?'cheer':'play'
        const spectator=relative(site,site.yaw,-3,0)
        motion.pause(n,dt,spectator)
      }
      if(invited){
        const m=invited.n
        if(pair){
          m.gesture='play'
          motion.pause(m,dt,relative(site,site.yaw,-3,0))
        }else{
          const bike=gap(m,site)>7
          const reach=motion.march(m,site.mate,dt,{reach:.24,pace:bike?10.86:4.25,bike,express:true,look:p})
          if(reach)pairArrived()
        }
      }
      return true
    }
    function chorus(){
      if(full||count<3||gap(p,site)>=5.35)return
      p.gesture='dance';p.gestureEnd=g.time+5.24
      p.yaw=p.goalYaw=face(p,n)
      g.sound('handclap',p.x,p.z,.85)
      encore()
    }
    function keys(){
      if(!full&&count>=3&&gap(p,site)<5.35){
        controls(button('Lead chorus','note',chorus),button('Pack up','stop',()=>g.finish()))
        return
      }
      const fullSet=audience().length>=min(7,site.spots.length)
      const n=currentCandidate
      controls(button(fullSet?'Dance':n?'Invite '+n.name.split(' ')[0]:'Whistle',fullSet?'note':'wave',wave),
        button('Pack up','stop',()=>g.finish()))
    }
    function stop(){
      set.close();crowd.clear(tag)
      g.requestSong=null;q.gathered=false
      q.n.pauseMusic=g.time+2.94;q.n.gesture=''
      if(invited){
        invited.n.gesture='wave';invited.phase='return'
        invited.returnTime=g.time+1.07;pose(invited,'wave')
        invited=null
      }
      if(full){
        pose(q,'clap')
        q.memory.biggest=max(q.memory.biggest||0,count)
      }
      live=null
    }
    live=begin({id:'open-case',title:'Pass the Hat',brief,tick,actor,init,stop,controls:keys,
      post:dt=>set.update(dt),site,wave,get guests(){return audience()},get pair(){return pair},
      get listeners(){return count},get paid(){return full}})
  }
  function before(){
    const row=ctx.current
    if(!music(row)||row.phase!=='walk'||g.activity||!ctx.is(row.id))return
    if(!watch||watch!==row){watch=row;nextPhrase=g.time+14}
    if(g.time>nextPhrase&&p.mode==='foot'&&p.speed<.22&&row.n.speed<.29&&!w.indoor(p.x,p.z)){
      sideSong(row)
      nextPhrase=g.time+41
    }
  }
  function ring(q){
    if(!music(q))return
    if(live){live.wave();return true}
    if(p.mode==='foot'&&!g.activity&&q.n.mode==='foot'&&q.n.speed<.62){
      sideSong(q);return true
    }
  }
  return {actions,before,ring,start,get active(){return live}}
}
