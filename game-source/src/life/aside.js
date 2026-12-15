// Two people already in one another's company. Catch just enough of
// their conversation to imagine the rest. The player is never addressed.
const ordinary=[
 ['You doing any reading this week?','That sign counts.'],
 ['Did you bring a pencil?','Most of one.'],
 ['How’s your thesis?','Lovely weather we’re having.'],
 ['I saved you a butter tart.','You’re my emergency contact now.'],
 ['The map says five minutes.','That’s downhill time.'],
 ['Pencil Hill again?','I left my bag at the top.'],
 ['Can I tell you something?','I’m all ears.'],
 ['Mum sent a care package.','Did she remember me?'],
 ['My name’s in the paper!','They found your lunch bag?'],
 ['I’m staying here over the break.','Good. You can water my fern.'],
 ['What’s your phone on?','One per cent and a prayer.'],
 ['Did they say bring a dish?','Last year I brought the dish. Empty.'],
 ['They put my painting up!','I know. I go past it on purpose.']
]
const timeOfDay={
 dawn:[
  ['How late did you stay up?','It’s still yesterday for me.'],
  ['Did I miss breakfast?','You’re in time for second breakfast.'],
  ['Morning, stranger.','Give me half a coffee.']
 ],
 noon:[
  ['Lunch on the steps?','I brought enough for the two of us.'],
  ['Scrabble tonight?','Does “toque” count this time?'],
  ['We’ve got an hour.','That’s a whole island at your pace.']
 ],
 dusk:[
  ['Scrabble tonight?','Does “toque” count this time?'],
  ['Want to walk home together?','Only if we take the long way.'],
  ['Supper at mine?','I’ll bring my good fork.']
 ],
 night:[
  ['What time is it?','Don’t look. You’ll spoil it.'],
  ['Are we the last ones up?','Has anyone checked Wren?'],
  ['Tea before bed?','I’ve still got your mug from last time.']
 ]
}
const halls={
 bell:['Does anyone ever wind it?','My gran says she did. Once.'],
 archives:['What’s your book about?','Shh. I’ll lend you it.'],
 butter:['Raisins?','Only if you warn me first.'],
 fm:['Can my mum hear us?','Can she get Radio Loon?'],
 discs:['A side or B side?','The one with the gulls.'],
 prints:['Did you wash your hands?','I’m trying. It’s permanent.'],
 stage:['Have you seen my costume?','I thought you were wearing it.'],
 lighthouse:['What’s it like up there?','You can see the weather coming.'],
 laundry:['You’re missing a sock.','It’s on exchange.'],
 glass:['You gave the fern a name?','You gave it a birthday.'],
 till:['Do those numbers look right?','Turn the notebook round.'],
 union:['Anybody claim the canoe?','Somebody left a paddle.'],
 gallery:['How long did that one take?','All term and half a sandwich.']
}
const rooms={
 cafe:['You want the last bite?','I was hoping you’d ask.'],
 bakery:['Can I have a corner?','It’s a tart, bud. Round.'],
 sports:['Same teams next time?','You’re always on my team.'],
 science:['You writing this down?','I’m drawing us in lab coats.'],
 dorm:['Is that my sweater?','It was on my side of the chair.'],
 greenhouse:['Another cutting?','I’ve got room on the windowsill.'],
 arts:['Did you hear the rehearsal?','All four times.'],
 library:['Can I borrow a pencil?','Keep it. I borrowed it too.'],
 boathouse:['Bow or stern?','Which end gets to sing?']
}
const rain=[
 ['Puddle jumping?','I brought my good socks.'],
 ['Feel that?','Right down the back of my neck.'],
 ['You said a chance of showers.','I stand by that. Wetly.']
]
const seasons={
 autumn:[
   ['There’s a leaf in your hair.','It’s my good one.'],
   ['Apple picking?','You had me at apple.']
 ],
 winter:[
   ['Did you bring the good mitts?','One of them.'],
   ['How cold are your toes?','I’ll ask when I feel them.']
 ],
 spring:[
   ['I saw the first crocus.','Where? Show me.'],
   ['Want a sap run?','Long as we can walk.']
 ],
 summer:[
   ['Want to go for a dip?','Race you there.'],
   ['Meet under the maple?','Save me some shade.']
 ]
}
const along=[
 ['Which one’s your bike?','Whichever one gets me home.'],
 ['I like that bell.','Two dings mean hello.']
]
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const pick=(list,id)=>list[id%list.length]
const script=n=>Array.isArray(n.slot?.banter)&&n.slot.banter.length===2&&n.slot.banter.every(v=>typeof v==='string'&&v)

// A local exchange wins over the generic bank. Rotate the pair on later
// visits so someone who waits nearby hears another piece of their day.
export function linesFor(g,a,b,period,round){
  const i=(a.index+b.index*11+Math.floor(g.day||1)+round*5)>>>0
  const room=a.room||g.world.indoor(a.x,a.z)
  if(script(a)&&round%3===0)return a.slot.banter
  if(round%3===1)return pick(timeOfDay[period],i)
  if(round%3===2)return pick(ordinary,i)
  if(room){
    if(halls[room.id]||rooms[room.kind])return halls[room.id]||rooms[room.kind]
  }else{
    const season=g.season?.key||'autumn'
    if(g.weather?.rain>.22)return season==='winter'?pick(seasons.winter,i):pick(rain,i)
    if(g.weather?.rainbow>.49&&g.light>.5)return ['Look, a rainbow.','That’s going on the cover.']
    if(g.life?.dogs?.some(n=>n.visible&&gap(a,n)<6))return ['Who’s a good dog?','Tuesday. Every day of the week.']
    if(g.life?.geese?.some(n=>n.visible&&gap(a,n)<8))return ['Is that a study group?','Goose committee. Full attendance.']
    if(a.show?.playing&&a.show===b.show&&a.show.host.gesture==='play')return ['Know this one?','Give me the first line.']
    if(g.loan&&!g.loan.hidden&&gap(g.loan,a)<5)return pick(along,i)
    if(g.world.shore?.(a.x,a.z)<16)return season==='winter'?['Water looks cold.','Ask my toes.']:['Want to go for a dip?','I just got warm.']
    if(seasons[season]&&i%3!==1)return pick(seasons[season],i)
    if(Math.abs(a.x)<25&&Math.abs(a.z)<20)return ['Where should we meet?','Same as always. Under the clock.']
  }
  return i%3?pick(timeOfDay[period],i):pick(ordinary,i)
}

export function sideTalk(g,close,bubbles,say,open){
  let next=5.2,reply=null
  // Neighbouring tables can have the same prompt. Don't let the next
  // group repeat the very exchange you just walked away from.
  const heard=[]
  const eligible=(n,p,t)=>!n.outing&&!n.onBoard&&n.mode!=='bike'&&n.mode!=='canoe'&&
    n.pose!=='play'&&n.pose!=='fish'&&n.pose!=='garden'&&n.musicUntil<t&&
    n.chatUntil<t&&n.speaking<t&&n.nextLine<t&&n.engageUntil<t&&n.jumpAside<t&&
    n.pealUntil<t&&n.gestureUntil<t&&n.speed<2&&Math.abs(n.y-p.y)<1.58&&
    gap(n,p)<(n.visible?7.15:3.5)
  function pair(t,p){
    let best=Infinity,two
    const available=close.filter(n=>eligible(n,p,t)&&open(p,n))
    for(let i=0;i<available.length;i++){
      const a=available[i]
      for(let j=i+1;j<available.length;j++){
        const b=available[j],d=gap(a,b)
        if(d<.67||d>2.86||a.room!==b.room||Math.abs(a.y-b.y)>1.03||!open(a,b))continue
        const mutual=(a.show&&a.show===b.show)||(a.building&&a.building===b.building)
        const score=gap(a,p)+gap(b,p)+d*1.3-(mutual?2:0)-(script(a)||script(b)?1.4:0)+(a.visible||b.visible?0:3)
        if(score<best){
          best=score
          two=script(b)&&!script(a)?[b,a]:[a,b]
        }
      }
    }
    return two
  }
  return function hear(t,p,band,quiet){
    const moving=(p.speed||0)>2.91||p.gliding||p.airborneRoof||g.activity||g.menu
    if(reply){
      const {a,b,at,line}=reply
      if(moving||!quiet||a.jumpAside>t||b.jumpAside>t||a.chatUntil>t||b.chatUntil>t||
        a.outing||b.outing||b.speaking>t||gap(p,b)>8||gap(a,b)>3.15){
        a.engageUntil=b.engageUntil=-1
        reply=null
      }else if(t>=at){
        if(open(p,b)&&open(a,b))say(b,line,2.62)
        reply=null
      }
    }
    if(t<next||moving||!quiet||bubbles.length)return
    next=t+1.81
    const two=pair(t,p)
    if(!two)return
    const [a,b]=two,round=a.asides||0
    let [l,r]=linesFor(g,a,b,band,round)
    for(let i=1;i<=6&&heard.includes(l);i++)[l,r]=linesFor(g,a,b,band,round+i)
    if(heard.includes(l))return
    const pause=Math.min(2.82,1.54+l.length*.023)
    if(say(a,l,pause+.2)===false)return
    heard.push(l)
    if(heard.length>7)heard.shift()
    a.asides=round+1;b.asides=(b.asides||0)+1
    a.nextLine=b.nextLine=t+56
    a.friend=b;b.friend=a
    a.engageUntil=b.engageUntil=t+pause+2.45
    if(a.edge)a.stopFor=pause+2.24
    if(b.edge)b.stopFor=pause+2.51
    reply={a,b,line:r,at:t+pause}
    next=t+16+(a.index%7)
  }
}
