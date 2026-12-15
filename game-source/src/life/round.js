// Coffee on the board. Save the name, not an anonymous counter. If a
// draft picks somebody up between visits the same cup is still waiting.
import {gap} from '../friends/motion.js'
import {ledger} from './receipt.js'
export const placeName=(b,mark='.')=>/[.!?]$/.test(b.name)?b.name:b.name+mark
const stock={
  mugs:['coffee','coffee'],market:['coffee','coffee'],owl:['birch','birch latte'],
  butter:['tart','butter tart'],bagel:['bagel','bagel']
}
const thanks=[
  'You left me a §. It turned a rotten morning right around.',
  'Was that § from you? I got it just before class. Thank you!',
  'Thanks for the §! I’ve a good mind to do that for somebody else.',
  'That § had my name on it. Spelled it right and everything. Cheers!'
]
const name=id=>typeof id==='string'?id:id?.id
const customer=n=>n.name.split(' ')[0]
export function nextRound(ctx,counters,start,plan,seen){
  const {g,p,w,life,notes,motion}=ctx
  const tickets=notes.tab.orders??={}
  const desks=new Map(counters.filter(s=>stock[s.b.id]).map(s=>[s.b.id,s]))
  const queue=new Map()
  const family=id=>life.locals.find(n=>n.id===id)
  const book=ledger(g,desks,tickets,family,stock)
  function eligible(n){
    return n.edge&&!n.outing&&!n.room&&!n.onBoard&&!n.lent&&n.mode==='foot'&&n.usualPath!=='libraryWalk'&&
      !seen.has(n)&&!n.gift&&!(n.chatUntil>g.time||n.speaking>g.time)
  }
  function choose(shop,apart){
    let nearest=Infinity,person
    for(const n of life.locals){
      if(!eligible(n)||n===apart)continue
      const d=gap(n,shop.point)
      if(d>nearest||d<1.8)continue
      const score=d+(n.id===notes.tab.last?10:0)+(d<8&&motion.line(n,shop.point,.274)?0:5)
      if(score<nearest){person=n;nearest=score}
    }
    return person
  }
  function canLeave(id,key){
    id=name(id)
    const shop=desks.get(id),row=tickets[id]
    return !!shop&&stock[id][0]===key&&(!row||row.filled&&row.day!==g.day&&(!row.forward||row.forward.claimed))
  }
  function payLine(id,key){
    id=name(id)
    if(!canLeave(id,key))return ''
    const n=choose(desks.get(id))
    if(!n)return ''
    queue.set(id,n)
    return customer(n)+'’s on the way. Shall we put a '+stock[id][1]+' aside?'
  }
  function payAhead(id,key){
    id=name(id)
    if(!canLeave(id,key))return ''
    const shop=desks.get(id)
    const queued=queue.get(id)
    const n=queued&&!queued.gift?queued:choose(shop)
    if(!n)return ''
    const old=tickets[id]?.forward||tickets[id]
    if(old?.filled&&!old.thanked){
      const recipient=family(old.buyer)
      if(recipient?.gift===old)recipient.gift=null
    }
    const ticket=tickets[id]={id,key,buyer:n.id,day:g.day,filled:false}
    n.gift=ticket
    shop.cool=g.time+1.41
    queue.delete(id)
    return 'One '+stock[id][1]+' on the board for '+n.name+'.'
  }
  function collect(a){
    const {gift,n,site}=a
    if(!gift||gift.filled)return
    gift.filled=g.day
    if(n.visible&&gap(n,p)<7.73&&!g.activity){
      const donor=gift.from&&family(gift.from)
      life.say(n,donor?customer(donor)+' saved me one? I’m setting yours aside.':'For me? Oh, this is lovely. Thank you!',3.72,true)
      n.gesture='wave'
    }
    if(gap(n,p)<11.54)g.fx?.('stars',n.x,n.y+1.44,n.z)
    if(gift.from&&gap(n,p)<13)g.sound('stamp',n.x,n.z,.75)
    if(!gift.from&&!g.profile.stamps['round.'+gift.id])g.award('social',22,0,'On the board · '+site.b.name,'round.'+gift.id)
    else g.save?.()
  }
  function reply(n,count,line){
    const row=n.gift
    if(!row||!stock[row.id])return line
    if(!row.filled)return 'I hear there’s a '+stock[row.id][1]+' with my name on it.'
    const food=stock[row.id][1]
    const personal=row.from?(row.claimed?'You got my note! Cheers for starting that.':'I put a '+food+' aside for you at '+placeName(desks.get(row.id).b)) :
      thanks[(row.day+n.index)%thanks.length].replace('§',food)
    if(!row.from)life.remember?.(n,'gift',desks.get(row.id).b.name)
    row.thanked=true
    n.gift=null
    n.action=null
    if(!row.from&&!row.forward&&tickets[row.id]===row){
      n.action={label:'Pass it on',icon:'wave',kind:'errand',data:()=>{
        if(row.forward||tickets[row.id]!==row)return
        const shop=desks.get(row.id),friend=choose(shop,n)
        if(!friend)return
        const child=row.forward={id:row.id,key:row.key,from:n.id,buyer:friend.id,day:g.day,filled:false}
        friend.gift=child
        life.remember?.(n,'pass',friend.name)
        shop.cool=g.time+.59
        life.say(n,'I’ll save one for '+customer(friend)+'. Meet us at '+placeName(shop.b,'!'),4.35,true)
        g.save?.()
      }}
    }else if(row.from&&!row.claimed){
      const b=desks.get(row.id).b
      n.action={label:b.name,icon:'map',kind:'lead',data:{id:b.id,name:b.name,x:b.x,z:b.z}}
    }
    g.save?.()
    return personal
  }
  for(const first of Object.values(tickets)){
    const row=first.forward||first
    if(row.thanked||!stock[row.id])continue
    const n=family(row.buyer)
    if(n)n.gift=row
    else if(!row.filled){
      // A changed path can retire a walker in a later build. Leave the
      // gift intact and put the next local's name on the receipt.
      const shop=desks.get(row.id),next=shop&&choose(shop)
      if(next){row.buyer=next.id;next.gift=row}
    }
  }
  let next=0
  function before(t){
    if(t<next)return
    next=t+.893
    for(const [id,shop] of desks){
      const row=tickets[id]?.forward||tickets[id]
      if(!row||row.filled||shop.job||shop.cool>t)continue
      const n=family(row.buyer)
      if(!n||!n.edge||n.mode!=='foot'||n.outing||n.onBoard||n.chatUntil>t||n.lent||seen.has(n))continue
      const a=start(shop,n)
      if(!a)continue
      a.gift=row
      return
    }
  }
  return {canLeave,payLine,payAhead,before,collect,reply,book}
}
