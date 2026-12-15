// A note from somebody you actually met, delivered the following day.
// One stamp per outing day. Open it when you like and follow the folded
// letter as a guide, just like a paper from an Outings box.
import {inkLetter,envelope} from './first-class.js'
import {gap,face,clip,wrap,min,max,cos,sin,abs,PI} from './motion.js'

const notes={
  nell:[
    'Got room for another record?','Try the turntable by Radio Loon.',
    {set:'Our two guitars sound lovely.',duet:'Your chorus is everywhere.',rain:'The strings have dried out.',door:'My landlady loves that tune.',trio:'I’ve got an album cover!'}
  ],
  ezra:[
    'The pictures are dry.','Come pick a print for the Press.',
    {cap:'I’ve framed your degree.',dean:'The goose wants royalties.',byline:'We sold every copy!',sky:'I saved the northern lights.',trio:'That’s a good one of us.'}
  ],
  aicha:[
    'The cart’s full.','Come swap a book outside the Nook.',
    {captain:'I’ve named a route after you.',parcel:'Your reader wrote back.',round:'You’ve earned a quiet read.',pace:'I’m practising those turns.',trio:'Your photo’s in the stacks.'}
  ],
  pete:[
    'I put out the tackle box.','Come tie a lucky fly at the club.',
    {paper:'It’s still Saturday somewhere.',coaster:'I saw that trout again.',trio:'I made a copy for the fish.'}
  ],
  maddie:[
    'I baked too much.','Bring an apple. Trade it for a slice.',
    {plaid:'I finally shook out the rug.',door:'Any crumbs left in Finch?',baking:'I kept your icing colours.',trio:'The photo’s on the till.'}
  ],
  amir:[
    'Listen to that spoke.','Come play the wheel at the Bandstand.',
    {set:'Let’s give Nell a surprise.',duet:'I’ve got your harmony.',trio:'We look like a band.'}
  ]
}
function summary(q,day,reprint=false){
  const m=q.memory
  if(!m.met||m.met>=day||!q.desk||!notes[q.id])return
  const [hello,request,letters]=notes[q.id]
  let at=m.met,opening=hello,weight=0
  for(const [key,stamp] of Object.entries(m.events)){
    if(key==='desk'||stamp>=day||stamp<at)continue
    const special=letters[key]
    if(stamp>at){opening=hello;weight=0}
    at=stamp
    if(!special)continue
    const v=key==='trio'?1:key==='door'?2:3
    if(v>weight){opening=special;weight=v}
  }
  if(!reprint&&m.mailSeen>=at)return
  return {q,station:q.desk,day:at+1,opening,request}
}
export function letters(ctx,phone){
  const {g,p,w,deck,begin,button,controls,first}=ctx
  const posts=(w.stations||[]).filter(s=>s.kind==='phone'||s.kind==='post').map(s=>({s}))
  let day=-1,unread=[],fallback=null,mailArt=null,burst=null,stamp=0,cue=0
  function collect(){
    if(day===g.day)return
    day=g.day
    unread=[]
    for(const q of deck){
      const note=summary(q,day)
      q.mail=!!note
      if(note)unread.push(note)
    }
    unread.sort((a,b)=>b.day-a.day)
  }
  function ready(id){
    collect()
    return unread.some(note=>!id||note.q.id===id)&&!g.activity&&!g.menu&&!g.cinema&&!g.lockCamera&&
      !p.gliding&&!p.airborneRoof&&!p.nap&&!g.glider?.flying&&!g.loonlight?.riding&&p.grounded&&
      (p.mode==='foot'||p.mode==='bike')
  }
  function closest(id){
     if(!ready(id))return false
     let box,d=Infinity
     for(const {s} of posts){
       const u=gap(s,p)
       if(u<d){box=s;d=u}
     }
     if(!box)return false
     g.navigate({id:box.id,x:box.x,z:box.z,name:'College post'})
     return true
  }
  const address=s=>({id:s.id,name:s.title,x:s.front.x,z:s.front.z})
  function accept(note){
    const {q,station}=note,m=q.memory
    m.mailSeen=note.day-1
    // A direct invitation takes priority over the usual stall hours.
    // Save the meeting time in campus hours, including a change of day.
    m.rsvp=g.day*24+g.hour
    m.mailVisit=0
    q.mail=false
    day=-1;collect()
    return address(station)
  }
  // A letter can become the guide again after browsing another card.
  // Capture the stamp, portrait and page number, never the old route.
  function lettering(note,index,total){
    const portrait=phone.photo(note.q.n.seed)
    return page=>inkLetter(page.sheet.material.map,note,portrait,index,total)
  }
  // An interrupted invitation is the very same letter. Reprint the
  // meeting that was accepted, without extending the sender's hours.
  function reprint(id){
    const q=deck.find(q=>q.desk?.id===id)
    const m=q?.memory,age=g.day*24+g.hour-m?.rsvp
    if(!m?.mailSeen||!Number.isFinite(age)||age<0||age>=5.31||m.mailVisit)return
    const note=summary(q,m.mailSeen+1,true)
    if(note)return {goal:address(q.desk),print:lettering(note,0,1)}
  }
  function open(id){
    if(!ready(id))return false
    const pile=unread.slice()
    let index=id?pile.findIndex(note=>note.q.id===id):0
    if(index<0)return false
    let art,paper,imprint
    const brief={}
    let started=-1,age=0,slide=0,next=0,waiting=true,committed=false,pan=null
    function print(){
      const note=pile[index]
      if(!paper){
        brief.title=first(note.q)+' · '+note.station.title
        brief.sub=note.opening+' '+note.request
      }else{
        imprint=lettering(note,index,pile.length)
        imprint(paper)
      }
      g.sound('page')
    }
    function init(){
      art=typeof document!=='undefined'&&g.outings?.stationery?.()
      paper=art?.paper
      p.vx=p.vz=p.speed=p.lean=0
      if(p.mode==='foot'){p.gesture='hands';p.gestureEnd=0}
      print()
    }
    function fold(){
      if(started>=0)return
      started=age
      slide=0
      const dest=pile[index].station.front
      let target=dest
      const route=g.signs?.routes?.().run(p,dest)
      if(route)for(const [x,z] of route){
        if(gap({x,z},p)>3.53){target={x,z};break}
      }
      if(gap(p,target)>.94)pan={start:g.view.yaw,pitch:g.view.pitch,arc:wrap(face(p,target)-g.view.yaw)}
      if(p.mode==='foot')p.gesture='throw'
      g.sound('page')
    }
    function turnPage(dir){
      if(pile.length<2||started>=0)return
      slide=dir
      index=(index+slide+pile.length)%pile.length
      next=age+.524
      print()
    }
    function tick(dt){
      age+=dt
      const io=g.input
      if(started>=0){
        if(abs(io.lookX)+abs(io.lookY)>.002)pan=null
        if(pan){
           const k=clip((age-started)/.707),d=k*k*(3-2*k)
           g.view.yaw=pan.start+pan.arc*d
           g.view.pitch=pan.pitch+(-.142-pan.pitch)*d
        }
        return
      }
      const axis=abs(io.x)>abs(io.z)?io.x:-io.z
      if(abs(axis)<.253){waiting=false;next=age}
      else if(abs(axis)>.55&&pile.length>1&&!waiting&&age>=next){
        turnPage(axis>0?1:-1)
      }
      slide*=Math.exp(-dt*11.83)
    }
    function post(){
      const k=started<0?0:clip((age-started)/.743)
      const u=clip(age/.345)
      paper?.display(age,k*k*(3-2*k),u*u*(3-2*u),slide)
      if(k<1||committed)return
      committed=true
      const goal=accept(pile[index])
      g.finish()
      if(art)art.send(goal,imprint)
      else g.navigate(goal)
      g.save?.()
      g.sound('stamp')
      g.sound('page')
    }
    function stop(){
      if(!committed){
        if(art?.restore)art.restore()
        else paper?.hide()
      }
      if(p.gesture==='hands'||p.gesture==='throw'){p.gesture='';p.gestureEnd=0}
      cue=g.time+.675
    }
    function keys(){
      const other=pile.length>1?button('Next letter','letter',()=>turnPage(1)):button('Later','stop',()=>g.cancel())
      controls(button('Fold & fly','plane',fold),other)
    }
    return !!begin({id:'college-post',noLook:true,noMove:true,page:turnPage,title:'College post',brief,exclusive:true,noJump:true,freeze:true,
      init,tick,post,controls:keys,stop,get sender(){return pile[index].q.id}})
  }
  function before(){
    collect()
    if(!unread.length)return
    if(fallback&&fallback.q.mail)return
    fallback=unread[0]
  }
  function update(){
    const t=g.time
    if(!unread.length&&!mailArt)return
    for(const row of posts){
      const {s}=row
      if(!unread.length||gap(g.camera.position,s)>51||g.activity?.id==='college-post'){
        if(row.model)row.model.visible=false
        continue
      }
      mailArt??=envelope()
      const sign=row.model??=mailArt.at(g,s)
      sign.visible=true
      const k=gap(s,p)
      if(k<5.62&&t>stamp&&!g.activity&&!g.menu&&!p.gliding){
        stamp=t+31
        burst={row,t}
        g.sound('page',s.x,s.z,.52)
      }
      const lift=burst?.row===row?sin(PI*clip((t-burst.t)/.968)):0
      sign.position.y=s.y+1.071+.127*lift
      sign.rotation.x=-.738+.059*sin(t*2.18+s.x)+lift*.51
      sign.rotation.z=.09-.149*lift
    }
  }
  function offer(){
    if(!unread.length||g.activity||p.mode!=='foot'||!p.grounded||p.gliding||p.airborneRoof||g.time<cue)return
    for(const {s} of posts){
      if(s.kind!=='post'||gap(s,p)>2.754||abs(p.y-s.y)>1.121)continue
      g.offer({id:'college-'+s.id,x:s.x,y:s.y+1.272,z:s.z,r:2.65,through:true,priority:18,icon:'letter',
        label:unread.length>1?'Read letters':first(unread[0].q)+'’s letter',run:()=>open(),
        secondary:g.photos?.mail?button('Mail photo','camera',()=>g.photos.mail(s)):null})
    }
  }
  return {before,update,offer,collect,ready,open,closest,reprint,get unread(){collect();return unread}}
}
