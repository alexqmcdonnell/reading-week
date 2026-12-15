import {trained} from './honours.js'
import {icon} from './food/icons.js'
import {inventory,foods} from './food/ingredients.js'
import {hands} from './food/hands.js'
import {counter} from './food/recipes.js'
import {honours} from './food/batch.js'
import {steamShop} from './food/steam.js'
import {together} from './food/tablemates.js'
import {cart,preview,setup} from './food/cart.js'
import {prize} from './food/prize.js'
const {min,max,abs,sin,cos,floor,hypot}=Math
const kinds=new Set(['crokinole','coffee','barista','tart','bagel','cider','soup','syrup','fish','honey','food','pie','egg','tea'])
const recipes={
 cookie:{needs:['honey','egg'],heat:'cook',line:'The secret ingredient is clover. Don’t tell the bees.'},
 mapleCoffee:{needs:['sap'],heat:'brew',line:'One part Canadian. One part very awake.'},
 honeyTea:{needs:['honey'],heat:'pour',line:'From the lowest meadow to the very top.'},
 sandwich:{needs:['egg'],heat:'cook',line:'Sesame, an egg and my good cheddar. Off you go.'},
 pie:{needs:['apple'],heat:'cook',line:'Five kinds of apple in there. You brought the sixth.'},
 cider:{needs:['apple'],heat:'pour',line:'Cloudy with a chance of seconds.'},
 taffy:{needs:['sap'],heat:'cook',line:'I saved some snow in the freezer. Give that a twirl.'},
 picnic:{needs:['apple','honey'],heat:'chink',line:'A little honey goes a long way. Especially uphill.'},
 toast:{needs:['egg','taffy'],heat:'cook',line:'Nothing like breakfast at any hour.'},
 fish:{needs:['fishToken'],heat:'chink',line:'The fish you released sends its regards. Lunch is on us.'}
}
const extraHelpings={
  cookie:'Nobody’s ever made just one cookie.',
  mapleCoffee:'Decaf in the other hand. Probably.',
  honeyTea:'One now. One for the ferry.',
  sandwich:'Break an egg, make two sandwiches.',
  pie:'Two slices is still a slice. In radians.',
  cider:'Seconds won’t cost you an apple.',
  taffy:'Keep these apart or you’ll have one again.',
  picnic:'A basket each this time.',
  toast:'Breakfast and second breakfast.',
  fish:'A pair of thank-yous from the lake.'
}
const trips={
 egg:['coops','A fresh egg from the Hen House makes a proper breakfast.'],
 taffy:['maple','Bring a maple roll. I’ll melt it on the hot griddle.'],
 apple:['apple','Try the windfalls at Pommes Point. Just past the mill.'],
 honey:['apiary','I like the clover honey from Pollinator House.'],
 sap:['bush','Bring a pail of maple sap. They still tap over by the Sugar Shack.'],
 fishToken:['catch','Catch and release at the pier and I’ll pack you a lunch.']
}
const invites={
 mugs:'You paint in milk. I’ll do the eyes.',
 bagel:'See if I can catch one right out of the oven.',
 butter:'Can I borrow your steady hand? We need a design for this week’s shortbread.',
 pub:'Three shots a side. Take blue and I’ll take red.',
 dive:'Fancy some crokinole? House rule is three shots apiece.',
 spoon:'Help me set the soup in motion?',
 maple:'I saved some snow. Taffy run?',
 market:'Have a go behind the counter. The morning crew’s all out dancing.',
 chippy:'Catch and release at the pier? That little ticket is a whole lunch.',
 apiary:'Help a bee find her way between clovers? We’ll save you a jar.',
 owl:'Your foam, my cocoa?',
 cottage6:'Bring an egg. Honey for a cookie, maple taffy for French toast.',
 dugout:'Toss one my way before the next face-off?',
 mill:'Think you can steer an apple?',
 apples:'Ever try sharing a pie fairly? Those berry pickers are very particular.',
 coops:'Breakfast? The hens are up.',
 bush:'Give the sugar bush a tilt?',
 summit:'Try it with clover honey. The pollinator club sends the best stuff.'
}
const tags={clover:'Clover trail',shortbread:'Pipe icing',coffee:'Latte art',bagel:'Bagel toss',tart:'Toss tarts',cider:'Apple run',syrup:'Taffy roll',
 soup:'Dumpling run',apple:'Pie social',pretzel:'Pretzel pitch',egg:'Catch eggs',crokinole:'Crokinole'}
const symbols={clover:'leaf',shortbread:'art',coffee:'cup',bagel:'bagel',tart:'food',cider:'cup',syrup:'leaf',soup:'cup',apple:'food',egg:'food',crokinole:'disc'}
const command=(label,icon,run)=>({label,icon,run})
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
function venue(g,s){
 // Each market stall has its own keeper. Approach the nearest standing
 // speaker on this side of the shop, wherever the table was turned.
 let nearest=null,d=Infinity
 for(const q of g.world.lifeSlots||[]){
  if(q.home!==s.building||q.seat)continue
  const dist=gap(s.target,q)+(q.staff?0:.751)
  if(dist<d){nearest=q;d=dist}
 }
 return nearest
}
export function pantry(g){
 const hand=hands(g),stock=inventory(g,hand)
 const data=g.profile.records,p=g.player
 const shelves=new Map(),greeting=new Map(),boards=[]
 const gallery=steamShop(g),plates=honours(g)
 const pastryCase=prize(g,g.world.buildings.find(b=>b.id==='butter'),setup)
 for(const b of g.world.buildings){
   const stops=b.stations?.filter(s=>kinds.has(s.kind))
   if(stops?.length){
     shelves.set(b.id,stops)
     const s=stops.find(x=>x.kind==='crokinole')
     if(s){
       const show=preview(g,s)
       if(show)boards.push(show)
     }
   }
 }
 let working=null,lastTalk=-60,here=null,nearTime=0,parcel=null
 const hour=()=>floor(g.day*24+g.hour)
 const count=k=>Number.isSafeInteger(data[k])?max(0,data[k]):0
 const sound=(id,s,n=1)=>g.sound(id,s.target.x,s.target.z,n)
 function talk(s,line,t=3.85){
   if(!line)return
   const person=s.outside?null:venue(g,s)
   const place=person||s.target
   if(s.outside||!g.life?.sayAt?.(person?.id||s.building,line,t))g.bark?.(line,place.x,place.y+(person?1.79:.71),place.z,t)
   lastTalk=g.time
   greeting.set(s.building,hour())
 }
 function route(s,required){
   const [id,hint]=trips[required]
   const spot=g.world.spots.find(p=>p.id===id)||g.world.buildings.find(b=>b.id===id)
   if(spot)g.navigate?.({id:spot.id,name:spot.name,x:spot.x,z:spot.z})
   talk(s,hint,4.37)
 }
 function cook(s,k){
   const dish=foods[k],r=recipes[k]
   if(g.activity||!r)return false
   const missing=r.needs.find(item=>!stock.quantity(item))
   if(missing){route(s,missing);return false}
   const double=trained(g,'kitchen')
   if(!stock.grant(k,double?2:1))return false
   for(const item of r.needs)stock.take(item)
   const stamp='pantry.cook.'+k,last=stamp+'.hour'
   sound(r.heat,s);hand.show(k,s.target)
   talk(s,double?extraHelpings[k]||r.line:r.line)
   if(!g.profile.stamps[stamp]){
      data[last]=hour()
      g.award('kitchen',24,0,dish.name,stamp)
   }else if(data[last]<hour()||data[last]==null){
      data[last]=hour()
      g.award('kitchen',9,0,dish.name)
   }else{
      g.save()
      g.notice(dish.name+(double?' × 2':'')+' · in your bag')
   }
   return true
 }
 function egg(s){
   const t='pantry.lastNest'
   if(data[t]>=hour()){
     talk(s,'The girls are on break. Try again on the hour.');return
   }
   if(!stock.grant('egg'))return
   data[t]=hour()
   g.save()
   hand.show('egg',s.target)
   talk(s,'Take this to Was It Bagels? They’ll make you a breakfast sandwich.')
 }
 // Daily club lunches are thank-yous for learning the trade. A shift
 // always earns a portion too, even if the player already ate here.
 function onMenu(s,key,club){
   const xp=g.profile.xp
   const date='pantry.lunch.'+s.id
   const served=()=>data[date]===g.day
   const eligible=()=>club==='hike'&&s.building==='summit'||xp.kitchen>=50||xp[club]>=50||
    s.outside&&data['pantry.gardener']===g.day
   if(served()||!eligible())return
   const item=foods[key]
   const offer=()=>{
     if(g.activity||served()||!eligible()||gap(s,p)>2.75)return
     const when=data[date]
     data[date]=g.day
     if(!stock.parcel(key,s.target)){
       if(when===undefined)delete data[date]
       else data[date]=when
       return
     }
     invite(s,key)
   }
   return {...command(item.short,item.icon,offer),item:key}
 }
 // One extra for an incoming friend on the first shift of the day.
 // At pickup the student can keep it, or leave a real portion behind.
 function invite(s,key){
   if(s.outside||!stock.quantity(key)||!g.friends?.canLeave?.(s.building,key))return
   const line=g.friends?.payLine?.(s.building,key)
   if(!line)return
   parcel={s,key,until:g.time+11}
   talk(s,line,4.18)
 }
 function share(s){
   const offer=parcel
   if(!offer||offer.s!==s)return
   const id=s.building,key=offer.key
   const valid=()=>parcel===offer&&!g.activity&&g.time<offer.until&&gap(p,s)<=2.1&&
    stock.quantity(key)>0&&g.friends?.canLeave?.(id,key)
   if(!valid()){parcel=null;return}
   return command('Gift '+foods[key].short.toLowerCase(),'heart',()=>{
     if(!valid())return
     const line=g.friends.payAhead?.(id,key)
     if(!line)return
     stock.take(key)
     parcel=null
     g.save()
     hand.give?.(key,s.target)
     talk(s,line,4.22)
     sound('chink',s,.76)
   })
 }
 function make(s,key){
   const f=foods[key],missing=recipes[key].needs.find(n=>!stock.quantity(n))
   const demand={egg:'Find eggs',apple:'Find apples',honey:'Find honey',sap:'Find sap',fishToken:'Fish for lunch',taffy:'Find taffy'}
   return {...command(missing?demand[missing]:key==='fish'?'Redeem lunch':f.short,missing?'map':f.icon,()=>cook(s,key)),item:missing?'':key}
 }
 function game(s,key){
   return {...command(tags[key],symbols[key]||'food',()=>start(s,key)),shift:true}
 }
 function choices(s){
   const k=s.kind,id=s.building
   const rules=(line)=>command('How to help','talk',()=>talk(s,line,5.3))
   const combo=(key,club,task,other)=>{
     const shift=game(s,task)
     const daily=onMenu(s,key,club)
     if(daily)return [daily,shift]
     return [shift,other]
   }
   switch(k){
    case 'barista':return [game(s,'coffee'),make(s,'mapleCoffee')]
    case 'coffee':return combo(id==='owl'?'birch':'coffee','social','coffee',make(s,'mapleCoffee'))
    case 'tart':return combo('tart','art',id==='butter'?'shortbread':'tart',
     rules(id==='butter'?'Pipe along the design or draw your own. I’ll pack you a butter tart too.':'Send one my way. Keep one for yourself.'))
    case 'bagel':{
     if(id==='dugout')return combo('pretzel','sport','pretzel',rules('Pull back and let one fly. I’ll catch.'))
     const sandwich=make(s,'sandwich')
     if(stock.quantity('egg'))return [game(s,'bagel'),sandwich]
     return combo('bagel','pedal','bagel',sandwich)
    }
    case 'soup':return combo('soup','social','soup',rules('Tilt our tray. Roll through three bells, then into the pot.'))
    case 'syrup':return [stock.quantity('sap')?make(s,'taffy'):onMenu(s,'taffy','wild')||make(s,'taffy'),game(s,'syrup')]
    case 'crokinole':return [game(s,'crokinole'),command('House rules','book',()=>talk(s,'Blue shoots first. Sink the centre for 20. If red’s on the board you have to hit it.',5.26))]
    case 'cider':{
     if(id==='pub'||id==='dive')return combo(id==='pub'?'fizz':'cider','sport','crokinole',rules('Three blue discs. Beat me and I’ll pack you a drink.'))
     return [stock.quantity('apple')?make(s,'cider'):onMenu(s,'cider','wild')||make(s,'cider'),game(s,'cider')]
    }
    case 'fish':return [onMenu(s,'fish','paddle')||rules('Catch and release down at the pier. Your catch voucher is good for a smoked trout.'),make(s,'fish')]
    case 'honey':return [game(s,'clover'),make(s,'picnic')]
    case 'pie':return [stock.quantity('apple')?make(s,'pie'):onMenu(s,'pie','wild')||make(s,'pie'),game(s,'apple')]
    case 'egg':return [{...command(data['pantry.lastNest']>=hour()?'Check nest':'Take an egg','pick',()=>egg(s)),item:'egg'},game(s,'egg')]
    case 'tea':return [onMenu(s,'tea','hike')||rules('A hot cup for every climber each day. Bring clover honey for our special steep.'),make(s,'honeyTea')]
    case 'food':return [onMenu(s,'cookie','social')||make(s,'cookie'),make(s,'toast')]
   }
 }
 function sidewalk(stop,nearest){
   const {item}=stop
   const s={...stop,id:'sidewalk.'+stop.id,target:{...stop,y:stop.y+1.12},outside:true}
   const task=game(s,item)
   const daily=onMenu(s,item,'social')
   if(daily)return [daily,task]
   const flower=nearest&&data['pantry.gardener']!==g.day&&data['pantry.lunch.'+s.id]!==g.day
   const other=flower?command('Garden club','leaf',()=>{
      g.navigate?.({id:nearest.id,x:nearest.x,z:nearest.z,name:nearest.name})
      talk(s,'Water a flower bed and the sidewalk cafés will pack a snack for you today.')
   }):command('How to help','talk',()=>talk(s,'Pitch in for a shift and we’ll pack something for the road.'))
   return stop.kind==='cafe'?[task]:[task,other]
 }
 function start(s,k){
   if(working||g.activity||g.lockCamera||p.mode!=='foot'||!p.grounded)return
   const mark='pantry.'+k,round=count(mark+'.played')
   const sport=k==='crokinole',icing=k==='shortbread'
   if(sport)s=shelves.get(s.building).find(st=>st.kind==='crokinole')||s
   const emit=(id,v)=>sound(id,s,v)
   const company=together(g,s,k,round)
   const context={g,s,k,round,emit,mate:company.mate,react:company.react}
   const game=counter(context)
   game.company=company
   const a={k,id:sport?'crokinole':'kitchen',title:game.name,game,s,drawShot:game.drawShot,mark,round,sport,icing,tabletop:true,noMove:!game.update,noLook:true,freeze:true,noJump:true,exclusive:true,
    errors:0,brief:game.prompt().brief,exit:0,delay:0,after:'',stop(){
     if(working!==a)return
     a.cart?.stop()
     game.stop?.()
     working=null
     if(a.portion){
       hand.show(a.portion,s.target)
       cueInvite(a)
     }
     if(a.after){
       if(a.icing&&game.friend&&g.friends?.say)g.friends.say('maddie',a.after)
       else talk(s,a.after)
     }
   }}
   if(game.touch){
     let down=false,x=0,z=0
     a.job={mouse:true,touch(u,v,phase){
       if(a.exit||working!==a)return
       if(phase==='start'||phase==='move'){
         const q=a.cart?.project(u,v,game.surface??.08)
         if(!q)return
         x=q.x;z=q.z
         if(phase==='start')down=true
       }
       if(!down)return
       if(phase==='end'||phase==='cancel')down=false
       process(a,game.touch(x,z,phase))
     }}
   }
   if(!g.begin(a))return
   working=a
   greeting.set(s.building,hour())
   p.vx=p.vz=p.speed=0
   p.gesture='hands';p.gestureEnd=g.time+.87
   if(!company.join(game.guest))talk(s,game.guest,2.09)
   sound('chink',s,.79)
   a.cart=cart(g,s,game)
 }
 function cueInvite(a){
    // Let the baker finish speaking before asking who should get the extra.
    if(!a.extra)return
    parcel={s:a.s,key:a.extra,ask:g.time+2.18,until:g.time+13}
 }
 function reward(a,won,best,after){
   if(working!==a||a.exit)return
   const {mark,game,s,sport}=a
   a.won=won
   game.company.record()
   data[mark+'.played']=a.round+1
   if(sport)a.after=won?'Beauty. I’m taking the blue discs next time.':
    game.scores[0]===game.scores[1]?'Dead even. Call it a Canadian standoff.':'Red takes it. Same table, any time.'
   else a.after=best?'Shortest route! That’s how we beat the rush.':a.k==='coffee'?'The whole back row can smell that from here.':'We make a good team.'
   if(game.type==='divide')a.after='Look at that. Not a single appeal to the dean.'
   if(a.icing){
     data['pantry.display']=game.drawing
     data['pantry.neatest']=max(count('pantry.neatest'),game.fit)
     if(game.friend)g.friends?.remember?.('maddie','baking')
   }
   if(won){
     const first=!g.profile.stamps[mark],hourly=data[mark+'.last']
     const due=hourly==null||hourly<hour()
     const item=({coffee:s.building==='owl'?'birch':'coffee',shortbread:'tart',apple:'pie',syrup:'taffy',
       crokinole:s.building==='pub'?'fizz':'cider',clover:'honey'})[a.k]||a.k
     const extra='pantry.extra.'+s.building
     const give=!s.outside&&data[extra]!==g.day&&g.friends?.canLeave?.(s.building,item)
     if(stock.grant(item,give?2:1)){
       a.portion=item
       if(give){a.extra=item;data[extra]=g.day}
       if(!sport)a.after=({clover:'A whole jar for you. Look in at Summit for a proper honey steep.',
         syrup:'There’s a maple roll in your bag. That snow came all the way from February.',
         egg:'I tucked one in your bag. Easy on the jumps, bud.',
         apple:'A slice for you. The dean can ask for a recount.'})[a.k]||
         (best?'Record time! ':'')+foods[item].name+' in your bag. Save room for seconds.'
     }
     if(a.icing&&stock.boxBiscuit(game.drawing)){
       a.portion='shortbread'
       a.after=game.friend?'That’s fridge door material! Check the icing in your bag.':
         'I packed yours. Take a look at our window display!'
     }
     if(a.k==='coffee'&&best&&stock.grant('flatWhite')){
       a.portion='flatWhite'
       a.after='I snuck in a flat white, too.'
     }
     if(first||due){
       data[mark+'.last']=hour()
       g.award(sport?'sport':a.k==='clover'?'wild':'kitchen',first?50:12,0,game.name,first?mark:undefined)
     }else g.save()
     if(sport)g.life?.react?.('win',s.x,s.z)
     else sound('handclap',s,.71)
   }else g.save()
   a.after=after||game.after||a.after
   a.exit=sport?2.18:a.icing?2.12:game.exitTime||1.38
 }
 function attempt(a,side){
   if(working!==a||a.exit)return
   const b=a.game
   if(a.sport){
     if(b.phase==='aim')b.act(side,!!g.input.actionHeld)
     else if(side===1)g.cancel()
     else sound('clap',a.s,.69)
     return
   }
   process(a,b.act(side),side)
 }
 function process(a,result,side){
   if(!result||working!==a||a.exit)return
   a.cart?.change(result,side)
   if(result.bad){
     a.errors++
     sound('chink',a.s,.69)
     a.feedback=result.say;a.delay=1.62
   }else{
     a.delay=0
     if(result.sound)sound(result.sound,a.s,.92)
     if(result.done)reward(a,result.won!==false,result.best,result.after)
   }
 }
 function offerActive(a){
   const b=a.game
   if(a.exit){
     const title=a.sport?b.last:a.icing?b.title:a.portion?foods[a.portion].name:'Order up!'
     a.brief={title,sub:a.sport?'Blue · Red':a.portion?'In your bag':b.name,stat:a.sport?b.scores[0]+' / '+b.scores[1]:'✓'}
     return
   }
   const state=b.prompt()
   a.brief=state.brief
   if(a.delay>0)a.brief={...a.brief,title:a.feedback,sub:''}
   if(!state.labels?.[0])return
   const btn=i=>command(state.labels[i],state.icons[i],()=>attempt(a,i))
   g.offer({id:'pantry-'+b.type,priority:99,...btn(0),secondary:state.labels[1]?btn(1):null})
 }
 function inRange(s){
   const t=s.target,stand=gap(p,s)
   if(stand>1.82||abs(s.y-p.y)>1.75)return false
   // Respect each face of a double-sided counter. An offset in the
   // furniture is not a second door into the kitchen.
   if((p.x-t.x)*sin(s.yaw)-(p.z-t.z)*cos(s.yaw)>.092)return false
   return stand<.92||g.world.boom(p.x,p.y+1.21,p.z,s.x,s.y+1.21,s.z,.052)>=stand-.12
 }
 function playerRoom(){
   if(p.airborneRoof||p.gliding||p.loonRide)return null
   return g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z)
 }
 function offer(){
   if(working){offerActive(working);return}
   if(g.activity||p.mode!=='foot'||!p.grounded)return
   const b=playerRoom(),spots=shelves.get(b?.id)
   if(!spots)return
   if(b.id==='butter')pastryCase?.offer(start)
   for(const s of spots)if(inRange(s)){
     let [primary,secondary]=choices(s)
     const t=s.target,gift=share(s)
     if(gift){
       // Keep the shift in reach while someone is waiting.
       if(!primary.shift)primary=secondary
       secondary=gift
     }
     g.offer({id:s.id,x:t.x,y:t.y,z:t.z,r:2.69,through:true,priority:16+max(0,2-gap(p,s))*1.237,...primary,secondary})
   }
 }
 function before(dt){
   const a=working
   if(!a)return
   if(a.delay>0)a.delay-=dt
   if(a.exit){
     a.exit=max(0,a.exit-dt)
     if(a.exit<.424)a.cart?.leave()
     if(a.exit===0){g.finish();return}
   }else if(a.game.update){
     const reply=a.game.update(dt,g.input)
     process(a,reply)
   }
   a.cart?.before(dt)
 }
 function update(dt){
   stock.update(dt)
   if(parcel){
     if(g.activity||g.time>parcel.until||gap(parcel.s,p)>2.1||!stock.quantity(parcel.key))parcel=null
     else if(g.time>=parcel.ask){
       const a=parcel;parcel=null
       invite(a.s,a.key)
     }
   }
   pastryCase?.update(working?.s)
   gallery?.update?.(dt,working?.s)
   plates?.update?.(dt,working?.s)
   for(const show of boards)show(working?.s)
   if(g.activity||g.menu||p.mode!=='foot'||p.speed>4.7)return
   const b=playerRoom(),shelvesHere=shelves.get(b?.id)
   if(!shelvesHere||!invites[b.id]){here=null;return}
   if(here!==b){here=b;nearTime=0}
   nearTime+=dt
   if(nearTime<.819||g.time-lastTalk<5.81||greeting.get(b.id)>=hour())return
   const s=shelvesHere.find(s=>gap(s,p)<2.91&&inRange(s))
   if(!s)return
   talk(s,invites[b.id]);sound('hello',s,.52)
 }
 return {...stock,gallery,sidewalk,icon:key=>icon(key,data['pantry.drawing']),offer,before,update}
}
