import {keepsakeNote} from '../actors/colours.js'

// The other person's half of a memory. A reply is reconstructed from
// the original ink, never today's weather, clothes or whereabouts.
const field=[
 [/Mika/,'map','I drew that hill from memory. It got taller.'],
 [/^Ace! at /,'disc','I keep telling people I was there for the ace.'],
 [/^(Eagle|Birdie|Par|Bogey|In the basket) at /,'disc','That final clink. Best sound in the orchard.'],
 [/^We printed /,'bloom','I’ve still got blue on my thumbs.'],
 [/monarch|milkweed/,'monarch','I still look up when I pass our patch.'],
 [/\bice\b|figure by heart/,'stars','I can still skate your line with my eyes shut.'],
 [/beeswax/,'stars','My coat still smells like a candle.'],
 [/pumpkin/,'leaves','I’ve got squash in every pocket.'],
 [/bees /,'bloom','I pressed one for you. Mind the pollen.'],
 [/latte|coffee caper/,'mug','Nobody touch that coffee. It’s in pictures.'],
 [/horn|tallest fish|one that got away/,'fish','I measured it again. It’s grown.'],
 [/Lost Mitten/,'wool','Any sign of the other mitten?'],
 [/Lake Monster/,'waves','My mum swears she saw it too.'],
 [/north|sideways navigation/,'map','I’ve started holding my map sideways.'],
 [/rally|Game, set/,'ball','Still finding tennis balls in the cedars.'],
 [/goals|geese/,'ball','They asked for a rematch. Loudly.'],
 [/fifteen|game together/,'ball','I can still hear that backboard.'],
 [/West Field|board together/,'ball','We look very fast in my drawing.'],
 [/island team|runs home/,'ball','Drew the whole diamond on my palm.'],
 [/Barn /,'ball','Listen. That rink’s still echoing.'],
 [/flower|petal|garden|seed|plant|pollen/,'bloom','I kept one in my field book.'],
 [/rock|fossil|quartz|stone|crystal/,'stars','I never walk past a good rock any more.']
]
const kitchen=[
 [/latte/,'mug','I still look for your drawing in my coffee.'],
 [/icing/,'tart','We opened an exhibition. Then we ate it.'],
 [/pie/,'tart','The last piece was exactly your size.'],
 [/breakfast/,'mug','I saved you the good half. Both halves.'],
 [/February/,'leaves','My copy of the recipe’s still sticky.'],
 [/windfalls/,'leaves','A whole orchard in a cup, eh?'],
 [/lunch crowd/,'mug','A lad came back for thirds. Thirds!'],
 [/stands/,'tart','I can tie that knot with my eyes shut now.'],
 [/crokinole/,'ball','My good finger’s ready for a rematch.'],
 [/hens/,'egg','All the girls send their regards.'],
 [/raisin/,'tart','They’re still arguing about raisins.'],
 [/bees/,'bloom','A little something from the bees.'],
 [/s’mores|fire/,'stars','My scarf still smells like woodsmoke.']
]
// Read the token we actually gave out, even when the student has
// changed their colours since or no longer wears a pin.
const tokens=[
 ['bell','bell','I rang it with a grain of rice.'],
 ['archives','map','I found room for a second island in the fold.'],
 ['houses','key','That key’s just right for a dollhouse.'],
 ['trade','beads','I counted all the beads. Twice.'],
 ['pedal','bell','I’ve got a tiny bell to go with those wheels.'],
 ['paddle','waves','We carved a canoe to fit. It’s in the sink.'],
 ['jump','cog','That’s the spare. For a much smaller clock.'],
 ['wild','leaves','Did you try rubbing the sprig? Smells right.'],
 ['social','plane','I tested the plane. Almost cleared my desk.'],
 ['hike','map','I checked. North still works.'],
 ['sky','stars','Possibly the littlest Dipper.'],
 ['music','song','I gave those two notes a chorus.'],
 ['art','bloom','That little brush did this entire flower.'],
 ['sport','ball','I taught my thumbs to play catch.'],
 ['kitchen','egg','I found a pan that size. It’s a button.'],
 ['photo','camera','Hold still. Tiny group picture.']
]
const pins=new Map(tokens.map(t=>[keepsakeNote(t[0]),t]))
const friends={nell:'song',amir:'song',pete:'fish',maddie:'tart',aicha:'bell',ezra:'camera'}
const picture={sky:'stars',cap:'bell',honey:'bloom',orchard:'leaves',trio:'camera',tuesday:'wool',round:'map',paper:'waves'}

// A place on the sideline, and the student's answer on a later visit.
// These are invitations taken up, never claims of completing the event.
const turns={
  song:['Put in a song request with me.','song','I still hum the tune you picked.'],
  chalk:['Passed me the chalk.','leaves','There’s still a bit of chalk in my cuff.'],
  hoops:['Invited me to shoot hoops.','ball','That backboard has a good memory.'],
  tennis:['Invited me to the court.','ball','Our spare ball’s up in the cedar.'],
  soccer:['Saved me a shot on goal.','ball','Still room for you on our side.'],
  baseball:['Gave me a turn at bat.','ball','I saved you a spot in the batting order.'],
  'sport:hockey':['Found me a stick.','ball','I put your name on the good stick.'],
  kite:['Lent me some string.','plane','I still have the oddest knot in my line.'],
  skips:['Shared a flat stone.','waves','I’ve been saving the flat ones for you.'],
  windfall:['Passed me a basket.','leaves','Saved you the apple with the funny nose.'],
  'pollinate-bee':['Showed me the pumpkin patch.','bloom','I named a pumpkin after you.'],
  'pollinate-garden':['Showed me the bee garden.','bloom','The bees put in a good word for you.'],
  beeswax:['Lit the first wick.','stars','There’s still a dot of wax on my sleeve.'],
  fish:['Saved me a place on the dock.','fish','I can tell it’s you by the way the dock creaks.'],
  'big-knots':['Sent me up into the cedars.','leaves','It’s a small campus from up in those trees.'],
  'north-owlWatch':['Taught me the owl call.','stars','Two hoots for hello. Three for you.'],
  'lost-loons':['Made room for one more swimmer.','waves','I’ve almost got the feeling back in my toes.']
}
export const invitation=detail=>typeof detail==='string'&&Object.hasOwn(turns,detail)?turns[detail]:null

// The yearbook flags completed conversations, never a checklist of
// possible ones. Only these small keys, never a generated line, are saved.
export function inscription(id,e,key,detail='',q){
 const choose=(art,...lines)=>({art,line:lines[(e.seed>>>0)%lines.length]})
 const seen=patterns=>patterns.find(([rule])=>rule.test(detail))
 const memory=t=>t&&choose(t[1],t[2])
 if(key[0]==='@'){
   const event=key.slice(1),line=q?.info.memories[event]?.[1]
   if(line)return choose(picture[event]||friends[q.id]||'plane',line)
   return
 }
 if(key==='first'){
   if(id==='local-co-op-73')return choose('bell','That’s a ’73 bell. Hand drawn. Still works.')
   if(id==='local-first-week')return choose('map','You’re the first name on my map.')
   const tint=(e.paper|0)-1
   if(tint>=0){
     if(tint&128)return choose('aurora','I kept a strip of that green sky.')
     if(tint&16)return (tint&3)===1?
       choose('snow','I drew a flake from the day we met.'):
       choose('rain','I tried to draw the rain. Ran out of ink.')
     if((tint&12)===12)return choose('stars','A little bit of that night sky.','I doodled us a little sky.')
     if((tint&96)===64)return choose('waves','I can hear the water when I turn this page.')
     if((tint&12)===4)return choose('sun','A little bit of that morning for you.')
     if((tint&12)===8)return choose('sun','We got the good light, you and I.')
     if((tint&96)!==0&&(tint&3)===0)return choose('leaves','A bit of that autumn for you.')
     if((tint&96)!==0&&(tint&3)===2)return choose('bloom','I drew you a little spring.')
   }
   return choose('plane','Oh, good. You saved me a bit of margin.','I drew on your page. Hope that’s all right.')
 }
 switch(key){
   case 'portrait':return detail==='together'?
      choose('camera','My mum wants a copy of the two of us.','Two heads. Four ears. That’s a first.','Got a frame for us at the campus sale.') :
      choose('camera','Even my mum likes that one.','You caught me between blinks. Rare.','Can I use that one for my bus pass?', 'It’s on the fridge back home.','Kept a copy between the pages of my stats book.')
   case 'returned':return choose('leaves','Two leaves came back in the basket. Kept both.')
   case 'bike':return choose('bell','I drew you the bell. Fits on a much smaller bike.','That bell suits you. I did a little sketch.')
   case 'rhythm':return id==='local-co-op-73'&&/Slide|bell anywhere/.test(e.quote)?
       choose('bell','That first ding on the Slide? I hoped you’d answer.'):
       choose('bell','Ding ding. I’d know you anywhere.','Two dings. Our whole conversation.')
   case 'song':return choose('song','I still play your request at sound check.','You got that tune stuck in my head again.')
   case 'welcome':return memory(invitation(detail))
   case 'foxtrot':return choose('song','I still save you the other headphone.')
   case 'petal':return choose('bloom','Four oh three. I don’t need a watch for that.')
   case 'map':return choose('map','I drew my shortcut in the margin.','How’d my directions hold up in the wind?')
   case 'maps':return choose('map','I folded your island small enough for my wallet.')
   case 'supper':return memory(seen(kitchen))||choose('mug','They saved us two seats.','We make quite a team, eh?')
   case 'field':return memory(seen(field))||choose('plane','I saved you a place on my team.','My favourite part was having company.')
   case 'colours':return memory(pins.get(detail))||choose('wool','You can spot our colours from the ferry.')
   case 'seam':
     if(/^We traded /.test(detail))return choose('tart','Let’s keep that exchange rate.')
     if(/^Sent /.test(detail))return choose('plane','I’d put you in charge of the post.')
     if(/co-op|bike/i.test(detail))return choose('bell','We left the co-op in good shape.')
     return choose('wool','I saved a bit of the yarn.','That stitch is part of my repertoire now.')
   case 'gift':return choose(/Crust|Bagel/i.test(detail)?'tart':'mug',
       'You had them save me one. I’ll remember that.','Someone had put my name on it. Made my day.')
   case 'snack':return choose(/Crust|Bagel/i.test(detail)?'tart':'mug',
       'I still catch myself ordering for two.','Half for you, half for me. Good arithmetic.')
   case 'pass':{
     const name=String(detail).split(' ')[0]
     return choose('mug',name&&name.length<21?'I got to put '+name+'’s name on one too.':'I got to put a name on one too.')
   }
 }
}
