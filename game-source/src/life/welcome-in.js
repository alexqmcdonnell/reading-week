import {invitation} from './inscriptions.js'

// Invitations belong to what the speaker is doing here. The person at
// the back of the crowd is often the easiest one to ask for a turn.
const {abs,hypot,cos,sin}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const matches={
  chalk:['chalk','Draw in chalk','drop'],
  foul:['hoops','Shoot around','ball'],
  serve:['tennis','Play tennis','ball'],
  net:['soccer','Free kicks','ball'],
  home:['baseball','Play ball','ball']
}
const friends={
  clover:[
    'Nell takes requests. I do a very good third verse.',
    'I met Nell right here in September. Room for one more.',
    'Catch that new bit? Ask Nell to play it again.'
  ],
  gig:[
    'Amir’s taking requests. I’m taking tambourine lessons.',
    'We’ve got room. Just mind the guitar case.',
    'Need a hand getting a request in? I can whistle.',
    'You pick the next one. I keep asking for the same song.'
  ],
  chalk:['I’ve got blue on both knees. Want the yellow?'],
  foul:['Your shot. I’ll get it if it goes in the bushes.'],
  net:['We’ve got a goalie. All we need is a foot.'],
  apple:['I’m on basket duty. Want to give a branch a shake?']
}
const bench={
  clover:['I’m keeping Nell’s spot warm. Very slowly.','Nell’s gone for a walk. Want this bit of shade?','I get here early. Front row, excellent grass.'],
  gig:['Amir’s taken the show on the road.','The birds have the stage for now.','I came early. Best bench on the island.','I can hear the lake between sets.']
}
const breaks=[
  'Just us and the stars now.',
  'I’m saving this spot for tomorrow.',
  'We gave the neighbours a break.',
  'Last one out turns off the moon.'
]
const chorus=[
  'You pick. I’ll clap in roughly the right places.',
  'First time I heard this I missed two classes.',
  'I’ll sing the high bit. You can have the rest.',
  'Humming counts too, eh?'
]
const side={
  chalk:['Have a go. We left you a patch.','The goose footprints were a late addition.'],
  foul:['Use the square on the backboard.','I’ve got next. Unless you want one more.'],
  net:['Try the far corner. Don’t look at it.','A goose saved one yesterday. On purpose.'],
  apple:['Try the low branches first.','My job’s to test them. Very thoroughly.']
}
const counters={
  'local-stage-inside-6':'Got two hands? Our cast just doubled.',
  'local-arena-inside-7':'Grab a stick. We’ll decide who’s home by the jerseys.',
  'local-market-inside-0':'I pressed this morning’s cider. Your turn?',
  'local-market-inside-2':'We’re running out of fish. The gulls got here early.',
  'local-market-inside-3':'The first pot got us through a whole lecture. Just.',
  'local-union-inside-2':'Have you signed the guest book? I used both pages.'
}
// When someone sticks around, give them a bit of local knowledge.
const regulars={
  chalk:'There’s always room for one more colour.',
  foul:'I bank the first one. Settles the nerves.',
  serve:'Aim at the open corner. Then pretend you meant to.',
  net:'Keep an eye on the goalie’s feet.',
  home:'The trick is letting a few go by.',
  eastern:'Up at the fork, pick the way that scares you a tiny bit.',
  apple:'Mind the slope. Half my lunch rolled down it.',
  garden:'The mint’s moved since yesterday.',
  bee:'The pumpkins have their own postal code now.',
  lido:'Best bit’s when you can feel your toes again.',
  stone:'This one’s so flat I could mail it.',
  boats:'First trip? Paddle out a little and look back at the town.',
  liner:'You can try the wheel. The dock stays put. Usually.',
  eastFloat:'Leave the fly on the water. Give them a good look.',
  bowl:'You can feel a good gust through the string.',
  sprint:'Count the turns you can leave out.',
  timer:'The long bend’s faster than you’d think.',
  owlWatch:'Give it a moment. They like the last word.'
}
// Keep the authority for a station with the station. For example a
// beekeeper offers a lantern when it’s too cold to follow a bee.
const doors={
  apple:['field-apple'],bee:['field-bee'],garden:['field-garden'],
  boats:['canoe:boats','canoe:return:boats'],lido:['plunge'],liner:['tour:board','tour:line'],
  stone:['skip:stone'],beach:['skip:beach','volley:beach'],
  catch:['fly:cast'],eastFloat:['fly:cast'],bowl:['field-bowl'],
  eastern:['field-eastern'],timer:['timer'],sprint:['sprint'],owlWatch:['owlWatch']
}
function live(g,show,person){
  const h=show?.host
  return !!(h&&show.playing&&!h.outing&&!person.outing&&!(h.pauseMusic>g.time)&&
    (show.request>g.time||g.hour>=5.25&&g.hour<=23.4)&&
    (h===person||gap(h,person)<4.56)&&!g.activity)
}
function stageLine(g,n,count){
  const show=n.show,name=show.host.name.split(' ')[0]
  const lines=bench[show.id],i=show.people.indexOf(n)
  if(g.hour<5.25||g.hour>23.4)return breaks[(i+count-1)%4]
  if(!show.host.outing)return count%2?'A wee break between sets.':'Give ’em a minute to tune up.'
  return lines?.[(i+count-1)%lines.length]||name+' stepped out. I’m minding the place.'
}

export function welcomeIn(g,book,open,answered){
  const w=g.world,p=g.player
  const sites=new WeakMap()
  // Life is created before the studios and pitches are equipped.
  function nearby(n){
    if(sites.has(n))return sites.get(n)
    const venue=n.slot?.landmark||n.show?.host?.slot?.landmark
    const id=venue?.id
    let point=venue,test
    if(id){
      const ids=doors[id]
      if(ids)test=o=>ids.includes(o.id)||
        (id==='catch'||id==='eastFloat')&&o.id?.startsWith?.('club:')||
        id==='apple'&&o.label==='Pick apples'||
        (id==='bee'||id==='garden')&&(o.label==='Light lanterns'||o.label==='Follow bees')
    }else if(n.slot?.staff&&n.building){
      // Use the workstation on this floor. Never reach through the
      // ceiling to a different department, or turn a chat into a seat.
      let best=n.y>n.building.y+2?9.65:5.3
      for(const s of n.building.stations||[]){
        if(!s.id||s.kind==='seat'||s.kind==='cat'||s.kind==='lostCat'||abs(s.y-n.y)>1.65)continue
        const d=gap(n,s)
        if(d<best){best=d;point=s}
      }
      if(point)test=o=>o.id===point.id||o.id==='field-'+point.id||o.id==='lake:'+point.id||
        point.kind==='hockey'&&o.id==='west-hockey'||point.kind==='stitch'&&o.id==='tailor-scarf'
    }
    const desk=point?{id,point,test}:null
    sites.set(n,desk)
    return desk
  }
  function point(n,spot){
    if(!spot||n.edge||n.outing||n.slot?.seat||n.holdLeft||n.holdRight)return
    // Meet the player's eyes before looking over to the empty spot.
    n.suggest=spot;n.pointUntil=g.time+2.08
    n.response='point';n.responseAt=g.time+.63;n.gestureUntil=g.time+1.96
  }
  function canPlay(n,desk){
    const id=desk.id
    if(g.activity||g.lockPlayer||g.lockCamera||n.outing||!p.grounded||p.mode!=='foot'||
       p.gliding||p.airborneRoof||w.indoor(p.x,p.z)||gap(p,n)>4.05||!open(p,n))return false
    if(id==='chalk'){
      desk.board??=w.stations?.find(s=>s.kind==='chalk')
      return !!g.clubs?.launch&&!!desk.board&&gap(p,desk.point)<6.32
    }
    return !!g.sport?.start&&gap(p,desk.point)<10.84
  }
  function play(n,desk){
    if(!canPlay(n,desk))return
    const id=desk.id,[sport]=matches[id]
    answered(n)
    if(id==='chalk')g.clubs.launch(desk.board)
    else g.sport.start(sport)
    if(g.activity){
      n.saluteAt=g.time
      book.note(n,'welcome',sport)
    }
  }
  function before(n,line,count,returning){
    if(n.outing||n.onBoard||n.edge||n.friendID)return line
    if(count===1&&counters[n.id])line=counters[n.id]
    const show=n.show
    const place=show?.id
    if(show&&show.host!==n&&friends[place]){
      if(show.playing&&!live(g,show,n))return returning?line:stageLine(g,n,count)
      const i=show.people.indexOf(n),words=friends[place][i]
      if(words&&count===1)line=words
      else if(!returning&&show.playing)line=show.request>g.time&&count%2===0?
        'Listen. Here comes my bit.':chorus[(i+count)%4]
      else if(!returning&&side[place])line=side[place][count%2]
    }
    if(show?.playing){
      point(n,show.host)
      n.action=tune(n)
      return line
    }
    const desk=nearby(n)
    if(!desk)return line
    if(count>2&&!returning&&n.slot?.landmark&&regulars[desk.id]&&count%3===0)line=regulars[desk.id]
    if(count===1&&g.season?.winter>.48){
      if(desk.id==='bee')line='We saved up the beeswax all summer. Got a light?'
      if(desk.id==='garden')line='Help me light the path? The bees are sleeping in.'
    }
    const start=matches[desk.id]
    if(start){
      point(n,desk.point)
      n.action={kind:'errand',label:start[1],icon:start[2],local:desk,data:()=>play(n,desk)}
    }else if(desk.test){
      point(n,desk.point)
      n.inviting=desk
    }
    return line
  }
  function tune(n){
    const show=n.show
    if(!live(g,show,n))return null
    const song=show.id==='clover'?'gig':'clover'
    const label=g.profile?.life?.['heard-'+song]?(song==='gig'?'Play Amir’s song':'Play Nell’s song'):'Ask for a tune'
    return {kind:'internal',label,icon:'note',data:'tune'}
  }
  function where(site){
    if(site?.id==='chippy')return 'Look for the old lettering above Off The Hook.'
    if(g.hour>=5.25&&g.hour<=23.4)return
    if(site?.id==='clover')return 'Nell plays in the quad. Come by in daylight.'
    if(site?.id==='gig')return 'Amir plays on the Big Lawn. Try again in the morning.'
  }
  // At the third chord the musician mentions the other end of the
  // island. Ask the same person for the way while the words are there.
  function bridge(n){
    if(g.nav||g.activity||n.action||n.outing||!n.visible||gap(p,n)>3.25||!open(p,n))return
    const id=n.show.id==='clover'?'gig':'clover'
    const spot=w.spots.find(s=>s.id===id)
    if(!spot||g.life.locals.some(a=>a.show?.id===id&&a.show.host===a&&a.outing))return
    n.chatUntil=g.time+3.5
    n.action={kind:'lead',label:'Show me',data:spot,fromSong:true}
  }
  // On a crowded court or at a counter a station usually has priority.
  // A deliberate face-to-face hello should still be possible there.
  function asking(n){
    if(g.activity||p.mode!=='foot'||!p.grounded||p.speed>1.24||
       !(n.show||n.slot?.landmark||n.slot?.staff))return false
    const dx=n.x-p.x,dz=n.z-p.z,d=hypot(dx,dz)
    if(d>=1.64||dx*sin(g.view.yaw)-dz*cos(g.view.yaw)<=.9*d)return false
    const point=nearby(n)?.point
    return !point||gap(p,point)>.32
  }
  function choice(n){
    const a=n.action
    if(a?.data==='tune')return live(g,n.show,n)?a:null
    if(a?.local&&!canPlay(n,a.local))return null
    return a
  }
  // A real on-site offer can lose to the sustained conversation prompt.
  // Share that very action in the free second position while it's legal.
  function seat(n,card,end){
    const q=n.inviting
    if(!q||card.secondary||!q.test||n.chatUntil<=g.time||g.activity)return
    let rank=-Infinity
    return function share(o,score){
      if(score<=rank||!q.test(o))return
      rank=score
      card.secondary={label:o.label,icon:o.icon,run(){
        if(g.activity||n.inviting!==q||n.chatUntil<=g.time||gap(n,p)>4.05||!open(p,n))return
        n.inviting=null;end()
        answered(n)
        o.run()
        const job=g.activity?.id
        if(job&&invitation(job)){
          n.saluteAt=g.time
          book.note(n,'welcome',o.label==='Light lanterns'?'beeswax':job)
          g.save?.()
        }
      }}
    }
  }
  return {before,tune,asking,choice,seat,where,bridge}
}
