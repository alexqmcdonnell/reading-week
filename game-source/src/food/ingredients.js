// Those little blue tins in the backpack are local pantry stock.
// One snack and one drink can travel together. Everything decays on
// simulation time only, so the island picnic survives a browser reload.
const {min,max,round,ceil}=Math
const descriptions={speed:'pace',sprint:'sprint',grip:'grip',jump:'jump'}
function item(name,icon,type,seconds,effect,amount,short,bonus=null){
 const drink=type==='drink'
 const pct=round(100*amount)
 const desc='+'+pct+'% '+descriptions[effect]+(bonus?' and '+descriptions[bonus]:'')+' · '+seconds+'s'
 return {name,icon,drink,short:short||name,desc,effect,seconds,amount,bonus}
}
const cup=(name,duration,effect,n,short,bonus)=>item(name,'cup','drink',duration,effect,n,short,bonus)
const plate=(name,duration,effect,n,short,icon='food',bonus)=>item(name,icon,'plate',duration,effect,n,short,bonus)
function ingredient(name,icon,desc,where){
 return {name,icon,desc,where,raw:true}
}
export const foods={
 coffee:cup('House coffee',85,'sprint',.14,'Coffee'),
 birch:cup('Birch latte',94,'jump',.13,'Latte'),
 tea:cup('Summit tea',95,'grip',.18,'Tea'),
 cider:cup('Apple cider',90,'speed',.09,'Cider'),
 fizz:cup('Orchard fizz',70,'jump',.14,'Fizz'),
 flatWhite:cup('Flat white',120,'sprint',.16,'Flat white'),
 mapleCoffee:cup('Maple latte',120,'speed',.11,'Maple latte','sprint'),
 honeyTea:cup('Honey steep',120,'grip',.17,'Honey tea','jump'),
 tart:plate('Butter tart',85,'jump',.16,'Tart'),
 bagel:plate('Sesame bagel',105,'sprint',.12,'Bagel','bagel'),
 pretzel:plate('Dugout pretzel',90,'grip',.17,'Pretzel','bagel'),
 pie:plate('Apple pie',105,'speed',.08,'Pie'),
 soup:plate('Soup of the day',125,'speed',.09,'Soup','cup'),
 fish:plate('Smoked trout',125,'sprint',.16,'Trout','fish'),
 honey:plate('Clover honey',58,'jump',.14,'Honey','leaf'),
 taffy:plate('Maple taffy',75,'sprint',.18,'Taffy','leaf'),
 shortbread:plate('Your iced shortbread',110,'jump',.13,'Shortbread','art','speed'),
 cookie:plate('Pine House cookie',78,'grip',.17,'Cookie','disc'),
 apple:plate('Orchard apple',55,'grip',.12,'Apple','leaf'),
 sandwich:plate('Egg bagel',130,'speed',.11,'Egg bagel','bagel','jump'),
 toast:plate('Maple French toast',145,'jump',.18,'French toast','food','grip'),
 picnic:plate('Honey apple slice',115,'sprint',.15,'Apple slice','food','grip'),
 sap:ingredient('Maple sap','leaf','Boil at Sugar Shack or Maple Shed.','bush'),
 egg:ingredient('Fresh egg','food','Cook at Pine House or Was It Bagels?','cottage6'),
 fishToken:ingredient('Catch voucher','fish','Collect lunch at Off The Hook.','chippy')
}
// The café chalkboard, backpack and picnic all read the same menu.
// Match two fresh portions in either order. Each one has to be there
// for the toast, so topping up a flask cannot refresh a forgotten meal.
export const pairings=[
 ['bagel','coffee','Eight o’clock lecture'],
 ['tart','birch','The raisin debate'],
 ['cookie','tea','Office hours'],
 ['pie','cider','Orchard double'],
 ['pretzel','fizz','Seventh inning'],
 ['shortbread','flatWhite','Study break'],
 ['toast','mapleCoffee','Sugarbush Sunday'],
 ['picnic','honeyTea','Meadow picnic'],
 ['fish','tea','Dockside lunch'],
 ['sandwich','coffee','Late for lab'],
 ['soup','cider','Chilly noon'],
 ['apple','fizz','Pommes Point'],
 ['taffy','birch','Two trees'],
 ['honey','flatWhite','Bee’s knees']
]
const match=(a,b)=>pairings.find(([x,y])=>a===x&&b===y||a===y&&b===x)
export function inventory(g,hands){
 const pr=g.profile,p=g.player,bag=pr.bag??={},data=pr.records??={}
 const slot='pantry.picnic'
 const state=data[slot]&&typeof data[slot]==='object'&&!Array.isArray(data[slot])?data[slot]:{}
 data[slot]=state
 const active=g.flavour={speed:1,sprint:1,jump:1,grip:1,name:'',icon:'',left:0}
 const valid=k=>typeof k==='string'&&Object.hasOwn(foods,k)
 const quantity=k=>valid(k)&&Number.isSafeInteger(bag[k])?max(0,bag[k]):0
 const canEat=k=>quantity(k)>0&&!foods[k].raw
 function quick(){
  if(!canEat(pr.quick))pr.quick=Object.keys(bag).reverse().find(canEat)||''
 }
 function rebuild(){
  active.speed=active.sprint=active.jump=active.grip=1
  active.name='';active.icon='';active.left=0
  const meals=[]
  for(const type of ['snack','drink']){
    const q=state[type]
    if(!q)continue
    if(!valid(q.key)||foods[q.key].raw||foods[q.key].drink!==(type==='drink')||!Number.isFinite(q.left)||q.left<=0){
     delete state[type];continue
    }
    const food=foods[q.key]
    q.left=min(q.left,food.seconds*2)
    active[food.effect]+=food.amount
    if(food.bonus)active[food.bonus]+=food.amount
    meals.push(food.short)
    if(!active.left||q.left<active.left){active.left=ceil(q.left);active.icon=food.icon}
  }
  active.name=match(state.snack?.key,state.drink?.key)?.[2]||meals.join(' + ')
 }
 function describe(key){
   const food=valid(key)&&foods[key]
   if(!food||food.raw)return food?.desc||''
   const other=state[food.drink?'snack':'drink']
   const available=pairings.filter(([a,b])=>key===a||key===b)
   const companion=pair=>pair[0]===key?pair[1]:pair[0]
   const pair=(!other?.shared&&match(key,other?.key))||available.find(row=>quantity(companion(row)))||available[0]
   if(!pair)return food.desc
   const partner=companion(pair)
   return food.desc+' · +45s with '+foods[partner].short
 }
 function pairMeal(){
   const {snack,drink}=state
   if(!snack||!drink||snack.shared||drink.shared)return
   const pair=match(snack.key,drink.key)
   if(!pair)return
   for(const part of [snack,drink]){
     part.left=min(foods[part.key].seconds*2,part.left+45)
     part.shared=true
   }
   return pair
 }
 function cue(item,where){
   if(item.raw)g.sound('stamp',where?.x,where?.z,.73)
   else if(item.drink)g.sound(item===foods.coffee||item===foods.birch?'brew':'pour',where?.x,where?.z,.86)
   else g.sound('chink',where?.x,where?.z,.76)
 }
 function grant(key,count=1){
   if(!valid(key)||!Number.isSafeInteger(count)||count<1||quantity(key)>Number.MAX_SAFE_INTEGER-count)return false
   bag[key]=quantity(key)+count
   if(!foods[key].raw)pr.quick=key
   return true
 }
 function add(key,count=1,quiet=false){
   if(!grant(key,count))return false
   g.save?.()
   if(!quiet){
     const item=foods[key]
     cue(item)
     g.notice(item.name+(count===1?'':' × '+count)+' · in your bag')
   }
   return true
 }
 function parcel(key,where){
   const item=valid(key)&&foods[key]
   if(!grant(key))return false
   g.save?.()
   cue(item,where);g.notice(item.name+' · in your bag')
   hands?.show(key,where)
   return true
 }
 function recipe(key){
   if(!valid(key)||!foods[key].raw)return false
   const item=foods[key]
   const room=g.world.buildings.find(b=>b.id===item.where)
   if(room)g.navigate?.({id:room.id,name:room.name,x:room.x,z:room.z})
   g.notice(item.desc)
   return true
 }
 function take(key,n=1){
   if(!Number.isInteger(n)||n<1||quantity(key)<n)return false
   const left=quantity(key)-n
   if(key==='shortbread'){
    // New biscuits sit on top of the tin. Lifting one out reveals the
    // previous design. Bound the sketch history separately from stock.
    const history=data['pantry.tin']
    if(Array.isArray(history)&&history.length){
     const previous=history[history.length-n]
     history.length=max(0,history.length-n)
     if(left>0&&previous)data['pantry.drawing']=previous
    }
    if(!left)delete data['pantry.tin']
   }
   if(left>0)bag[key]=left
   else delete bag[key]
   quick()
   return true
 }
 function boxBiscuit(motif){
   if(!Array.isArray(motif)||motif.length>144||quantity('shortbread')>=Number.MAX_SAFE_INTEGER)return false
   const older=data['pantry.drawing']
   if(quantity('shortbread')>0&&Array.isArray(older)){
    const history=data['pantry.tin']
    data['pantry.tin']=[...(Array.isArray(history)?history.slice(-6):[]),older]
   }
   data['pantry.drawing']=motif
   return grant('shortbread')
 }
 function use(key=pr.quick){
   if(!quantity(key)){quick();return false}
   const item=foods[key]
   if(item.raw){recipe(key);return false}
   const k=item.drink?'drink':'snack',other=state[k]
   const old=key===other?.key?other.left:0
   if(old>item.seconds*1.9){
    g.notice(item.short+' · still going strong')
    return false
   }
   const motif=data['pantry.drawing']
   if(!take(key))return false
   state[k]={key,left:min(item.seconds*2,item.seconds+old)}
   const pair=pairMeal()
   rebuild()
   if(pair){
     const stamp='pantry.pair.'+pair[0]
     if(!pr.stamps?.[stamp]&&g.award)g.award('kitchen',8,0,pair[2],stamp)
     else g.save?.()
     g.fx?.('stars',p.x,p.y+1.23,p.z)
   }else g.save?.()
   const animate=(p.mode==='foot'||p.mode==='seat')&&p.gesture!=='carry'
   if(animate){
    p.gesture=item.drink?'sip':'eat'
    p.gestureEnd=g.time+(item.drink?2.3:1.7)
    hands?.taste(key,motif)
   }
   if(!animate||!hands)g.sound(item.drink?'drink':'eat')
   g.notice(pair?pair[2]+' · +45s':item.short+' · '+item.desc)
   return true
 }
 function update(dt){
   if(active.left>0&&Number.isFinite(dt)&&dt>0){
     let due=Infinity,expired=false
     for(const meal of [state.drink,state.snack]){
       if(!meal)continue
       meal.left-=dt
       if(meal.left<=0)expired=true
       due=min(due,meal.left)
     }
     if(expired)rebuild()
     else active.left=ceil(due)
   }
   hands?.update(dt)
 }
 rebuild();quick()
 return {foods,quantity,grant,take,add,parcel,use,recipe,update,boxBiscuit,describe}
}
