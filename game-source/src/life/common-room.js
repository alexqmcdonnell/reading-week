import {atHome} from './at-home.js'
import {voice,leadFor} from './voices.js'
// An independent opening for each person on a path. A few memorable
// opinions are better directions than a section number on a map.
const lines=s=>s.trim().split('\n')
const subjects={
'Fine arts':lines(`
That blue out by the beach took me half a tube to get right.|beach
I keep two sketchbooks. The one for class is still quite clean.
Turn the rustiest leaf over. There’s a whole other painting on the back.
I’d paint the town red but the maples beat me to it.
Nell lets me sketch her if I put the kettle on.|clover
I paint tree shadows. They take off if you leave for lunch.
I save the chalk ends after it rains. Lovely soft lines.|chalk
The kettle at the summit would sit for a portrait. I’ve asked.|high
I’m trying to draw the whole flock without lifting my pencil.
Copper roofs and a blue lake. We got a decent palette this term.
My grandparents get all my best prints at Christmas.
Those whitecaps could use a little yellow.
`),
Philosophy:lines(`
Does a borrowed bike know when it’s due back?
I’m auditing the lake today. Lots of material.|breakwater
If I read a poem out loud to a goose, does it count as a seminar?
It can’t be a shortcut if everybody knows it.
I went up to Dean’s List for the view. Didn’t think much while I was there.|high
An empty lecture hall has a very persuasive argument for a nap.
I’m writing a paper on waiting. The ferry’s helping.|liner
Everything you need to know is on the bulletin board. One sheet at a time.|bellboard
I’d like to think today’s weather is a choice.
A club without meetings. Interested?
The island gets smaller every time I learn another name.
There’s a very particular silence right after a bell.
I didn’t steal anybody’s seat. I’m keeping it warm.|quadSeat
The apple doesn’t fall far. Unless it lands on the path.|apple
What do you call reading week after you’ve finished your book?
Does the view include the person looking?
If a bell rings during a nap, whose fault is it?
`),
'Life sciences':lines(`
I’m studying the effect of cinnamon buns on attendance.
The trees send their lunch down into the roots for winter.
I came to count the geese. They keep counting me.
We had an entire lab on the contents of one teaspoon of lake.|catch
I’ve got a flower pressed in my student handbook. Page nine.
If you hear a honk behind you, try answering it.
I need someone who can draw a convincing mushroom.
Look at the veins in that leaf. A tiny road map.
I taught a plant my name. Still waiting on a reply.|garden
Here’s a new one. Even the gulls line up at the chip window.
The biggest pumpkin has its own lab partner.|bee
I’ve got room for one more fern if I put my books on the floor.
Tuesday’s a duck toller. Looks like a hot cross bun with feet.|tuesday-window
A classmate grew beans in our old hockey gloves.
A feather makes a brilliant bookmark. Wash it first.
We use the lake as a mirror for the sky. Saves glass.
I’ve already handed in my leaf collection. Autumn keeps giving it back.
`),
Music:lines(`
Bicycle bells are almost in tune with the tower.
I used to hum walking home. Now there’s a bass line from the ferry.|liner
Ask Nell for a song. Have Amir play it back to you across the island.|clover
Our drummer hit a pothole. Best fill of the set.
The old telephone exchange used to connect calls. Now it plays records.
Wren’s a nice room for a trio if you play very, very softly.
The guitar on the Big Lawn knows Nell’s tune too.|gig
The ferry crew sings in parts. Everyone has a favourite verse.
I lost a pick in the laundry. Now the dryer’s in my band.
You can hear two gulls arguing in that new Radio Loon single.
My last composition had a rest long enough for a cup of tea.
`),
Physics:lines(`
You can blame gravity for Pencil Hill. I do most mornings.|sprint
Try throwing a stone almost level with the water.|stone
Last lab we measured the speed of a very determined loaf of bread.
Tuck your elbows in. Our wind tunnel was the path to class.
You get lower on the way down. On paper, that’s progress.
The lake is my favourite way to see a standing wave.
There’s a rumour the hill club has found a way to bottle momentum.|timer
Push a swing at the right moment and suddenly it’s your whole afternoon.
I make a little wish whenever a spoke goes past the valve.
I came to study light. We got an entire week of it.
I like the long way to the top and the short way back.|drop
We weighed the biggest pumpkin twice. Nearly lost a calculator.|bee
I’ve got a magnet in my bag. It’s found everybody’s keys but mine.
I tell my parents I do fieldwork. Mostly it’s skipping stones.|stone
If you’re still airborne, you haven’t missed the turn yet.
A kettle takes longer to boil if your lecture starts in two minutes.
Ball bearings make decent foot percussion in a glass jar.
The bottom step on the pier is always a little damp.|catch
There’s a whole rainbow on the lake in late afternoon.|sunset
My scarf is a pretty good indicator of wind speed.
`),
'Marine engineering':lines(`
A canoe tells you exactly how much luggage you brought.|boats
We designed a ferry that ran on tea. We kept stopping for biscuits.
Take a look at the old rub rails next time you’re at Tuck.|liner
I can’t see a loaf of bread without wondering about its buoyancy.
The best window on the island is at the front of a boat.|boats
If my model floats twice, I get to name it after my mum.
The ferry has a deck for every one of my terrible ideas.
I keep a length of rope in my coat. The coat’s on loan too.
I’ve got a sailing dinghy made of forty-three stirring sticks.
Every wooden dock sounds different once the lake comes up.
`),
Film:lines(`
The sun gets top billing in everything I shoot here.|sunset
I’m making a documentary about a bench. Very still camera.|quadSeat
The credits took all morning. Half the crew goes by Alex.
A ten-minute tracking shot of the bicycle parade. No dialogue.
On my slate I wrote “lake, take four.” Still laughing at that.
We once used a canoe as a camera dolly.|boats
I’m shooting the sequel before I forget how the first one went.
My star’s still by the bakery. Goes by Tuesday. Works for pats.|tuesday-window
The ferry’s a brilliant opening shot on an overcast day.|liner
`),
Geography:lines(`
You can tell where the shade will be by looking at the roofs.
I draw islands on envelopes and wait for the mail to come back.
Everybody’s map starts at a different front door.
The little path to the overlook bends around the oldest trees.|high
I never learned north. I learned bakery, ferry and library.
When Superior looks like the ocean I miss the prairies a bit.
I’m updating the map of places where I’ve left a scarf.
You can measure this place in minutes, pedals or slices of pie.
I found a spot where the path looks like a question mark.
North Light makes a pretty good compass if you can see it.|keeper
Two shorelines in the same sketchbook. A good day.
`),
Botany:lines(`
I love a maple that turns one branch at a time.
Half the apples look a little sunburned on one side.|apple
We alphabetized the herb garden. The mint’s taken over M to P.|garden
I watered the wrong fern for a whole term. It did very well.
Try a walk down by the Glasshouse when it’s cold out.|gardenRack
I spend a lot of time explaining the difference between red and scarlet.
The best place for homework has an apple tree for a ceiling.|appleSeat
My lab partner brought a pumpkin in a wheelbarrow.|bee
The gnarled old branches make the best winter silhouettes.
The college colour’s claret. Somebody told the trees.
The gardener knows exactly which flowers the bees prefer.|garden
I still owe the greenhouse a watering can.
I know what a seedling costs. Mostly patience.
`),
'Applied maths':lines(`
You can fit four students on that bench. Five if someone’s late.
I got the area of the island wrong. Forgot the little bit over there.|islet
I’m making a graph of how fast our coffee goes cold.
The odds of a goose at graduation? Very good.
I’ve spent two terms solving a problem that a dog solved with its nose.
If I pedal twice as hard, can I have twice as much lunch?
My error bars are wider than the ferry.|liner
Try counting the skips on a flat stone. I keep getting fractions.|stone
The number of good windows at the library is always one short.
I’m modelling the line at Mugs. Need another sample.
The chalk people have borrowed all our blue.|chalk
If I can get to the pier in ten minutes, I’ll have nine to spare.|catch
Somebody drew a very accurate pumpkin on my graph paper.|bee
When my adviser says round up, I think of the geese.
`),
'Library science':lines(`
That line of bikes by Wren at four? Even the books get an outing.|wren-departure
We’ve got a whole section of books with the corners turned down.
If it’s a good book, I’ll walk it all the way to the lake.|breakwater
My gran remembers the first Wednesday bike loan. Nobody brought it back.
I once found a ferry ticket from 1964 in the atlas.
The best recommendation system is a friend with a big bag.
My favourite shelf’s the one nobody can agree how to label.
I collect the bookmarks that go through the returns slot.
`),
'Field biology':lines(`
I can pick out the Dean by the little black cap. Go say hi.
There’s an owl-watching post that gets very good stars as well.|owlWatch
The Dean likes the last word. Try three bells.
I’m learning gull calls. The people upstairs are learning them too.
We count the fish from a boat. The net is purely ceremonial.|boats
I haven’t found a new species yet but I’ve had a decent walk.
I’m very good at identifying the underside of wet rocks.|stone
Nobody’s told the bees it’s reading week.
There’s a little dog with a red mitten by Golden Crust. Loves a toss.|tuesday-window
Best way to hear an owl is to stop talking. I’m working on it.|owlWatch
I wrote my notes in pencil. The rain took it as a challenge.
I’ve seen a lot of feathers this week. Very few attached to anyone.
The geese at the quad like to vote in formation.|clover
I name my sample jars. It’s easier to ask someone for Keith.
If it’s wearing a hat it might be on the faculty.
We’ve been taking pictures of the same leaf for a month.
`),
'Creative writing':lines(`
I put the lighthouse in chapter one. Now it keeps showing up.|keeper
The best line I’ve written all week was on a postcard.
I’m working on a very short story about a very long pier.|catch
I got an extension on a poem about deadlines.
Everyone here has a good ferry story. Some are even true.|liner
A draft under the door is still a draft.
Page three was in the wind last time I saw it.|bowl
I overheard a love poem disguised as a grocery list.
Every time the bell rings I start a paragraph.
`),
Architecture:lines(`
Look for the lighter stones on Jubilee. Those are repairs.
The old clock’s a minute older every time I look up.
I collect façades. On paper. They don’t fit in residence.
The radio station was a phone exchange in ’58. Nice reuse.
Take a good look at the Huntsman roofline. Best hat on campus.
I’m measuring doorways with my shoulders.
Some of those Cedar Lane houses took a vote against straight lines.
The Glasshouse is younger than my raincoat.|gardenRack
The shingles on North Light go silver in the afternoon.|keeper
Ferry terminal windows make excellent drafting tables.
`),
Kinesiology:lines(`
I swear the big hill gets steeper after lunch.|timer
The north court has its own ideas about a straight serve.|serve
Try taking the long stairs two at a time.|alumni
I coach our competitive sauntering team. Very low turnover.
Next practice I’m bringing a spare bike for my spare legs.
My best lap happened on the way to breakfast.
The last stretch on Pencil Hill goes by in a hurry.|sprint
Every time I jump somebody tries to mark the landing.
You get a lovely breeze running to Centre Field.|home
A good walk does more for my grades than a third cup of coffee.
I signed up for a triathlon. I’ve mastered the change of socks.
`),
Chemistry:lines(`
All that green on the copper happened one rainy afternoon at a time.
The oldest kettle at the summit could use a bit of vinegar.|high
Somebody’s doing beautiful work in caramelization on Pencil Hill.|sprint
I measured a perfect litre of coffee and then I drank the evidence.
I know a really good way to turn sugar into a queue.
We lost the good beaker. Found it with a geranium in it.
We tried making ink with berries. Every report smells like jam.
Lake water makes nice crystals if you give it till January.
The old press leaves a smell on your hands that lasts through dinner.
My favourite experiment involves apples and time.|apple
`),
'Structural engineering':lines(`
I counted the bolts on the old pier. Took me until supper.|catch
You can see how the clock bears its weight if you get close.
The strongest joint I’ve tested so far is my roommate’s bookshelf.
I built a scale model of my desk. It collapsed too.
The arches at Wren do a lot of work in a small space.
Somebody in my lab keeps designing bridges for chipmunks.
If it creaks and it’s wood, I want to know how old it is.
`),
'Art history':lines(`
The lettering above Off The Hook was there before the chip shop.|chippy
Our oldest campus portrait has been looking right past us for years.
Look for the loon on the banners. Always headed somewhere.
I’m cataloguing hand-painted signs. About halfway down the hill.|sprint
The Varsity colours look better on weathered cloth.
That line of houses could be a woodcut if you squint.
The chalk mural gets a new curator every time it rains.|chalk
First the students bought a clock, then we put it in every painting.
Every sunset on the lake has been painted at least twice.|sunset
I dated a postcard by the length of the shadows once.
`),
Economics:lines(`
Tuition’s up but the lake is still free.|beach
One hour of my time is worth about six butter tarts.
This bike co-op runs entirely on good intentions and spare tubes.|first
A friend offered me a share in a canoe. The damp end.|boats
I’m measuring the price of a seat in the sun. Goes up in October.
A good apple can get you just about anywhere at lunch.|apple
There’s always a run on mittens before the first frost.
I’m lobbying for a three-day weekend every day.
The ferry is my entire commuting budget.|liner
Turns out the best investment was a second pair of socks.
`),
'Freshwater ecology':lines(`
A tiny bit of lake goes a very long way in a microscope.
Superior stays cold right through summer. The ankles know.|lido
I’ve been following a single patch of reeds since September.
My old lab report is at the bottom of Horseshoe Pier.|catch
The green along the shore’s a different world if you kneel down.
Turn a stone over and the first thing you find is a bubble.|stone
Sometimes we take the long way around in a borrowed canoe.|boats
Our sampling bottles make good wind chimes in a pinch.
There’s far more lake below you than you’d think.
`),
Drama:lines(`
It’s a one-act play. The weather’s got a big part.
The Huntsman had its first opening night in 1936. I’m still nervous.
We borrowed a curtain from residence. It came with rings of applause.
Somebody cast a goose in the spring show. Great projection.
I learned all the cues for the other part.
Every staircase in Jubilee is an excellent place for an entrance.
We’re sharing a dressing room with the string section again.
I’m understudying the sound of rain on the lake.
`),
Anthropology:lines(`
I’m taking notes on what people mean by “just up the road.”
Our main campus ritual is lending each other things.
Do you put your milk in first? Can I write that down?
We’ve documented nineteen ways to say you’re running late.
Everyone has a theory about the mitten at the Sock Exchange.
I’m only here to hear what happens next.
`),
History:lines(`
The college charter’s from 1891. There were people here long before it.
The lamp up north has kept watch since 1878.|keeper
Some students bought a minute of the clock in 1902. Nice legacy.
Look for the storm line from 1913 next time you’re down at Tuck.|liner
The Steam Plant once ran on coal. Now it runs on deadlines.
Radio Loon went on air in ’76. My aunt says they owe her a record.
My history of the bicycle co-op is overdue too.|first
I’ve been listening to old lectures on tape. I was late for one.
Campus went car-free as an experiment in ’96. Still awaiting results.
The old boarding houses started renting out shop fronts. Here we are.|sprint
I can date a class photo by the length of the shorts.
`),
'Sports medicine':lines(`
The cold plunge club’s idea of warming up is getting out.|lido
We’ve got a special stretch for people who spend all day in canoes.|boats
It’s a good day for a long, unhurried ride.
I keep spare laces in both pockets. Different colours.
See that three-post game? Great for quick feet.|net
My knees would like more chairs on this campus.|quadSeat
`),
'Cycling club':lines(`
You can take my bike. I wanted to see how the other half walks.
Mind the bell. It thinks it’s in a marching band.
It’s a loaner. Give me a head start if we’re racing.|sprint
The saddle’s warm. I’ve done three laps.
Borrow away. The hill’s yours now.|slope
The basket fits two pies or a very small canoe.
I’ve promised this bike a good long ride. Want to help?
You can have the next shift. I’m off for a dip.|lido
That wheel’s seen the whole island. Ask it for directions.
Sure. I’ll just jog after my dignity.
A different rider would do these pedals good.
I took this out to buy a pencil. Four laps ago.
Take her down to the harbour. She likes the view.|liner
This bell sounds exactly like the one on my first bike.
Need a lift? You’ll have to do the lifting.
The trip from here to the lighthouse is a good one.|keeper
You’re welcome to the bike. I’m trying to put some miles on these shoes.
Remember to ring when you pass somebody. Even the birds appreciate it.
These tires are still a bit green from the Big Lawn.|bowl
She’s got two gears. “Ready” and “Oh dear.”
You taking over? I’ve got a tart with my name on it.
The handlebar tape was my scarf last year.
The committee says all bike bells must be played in harmony.
I rode all the way from residence without spilling my tea.
This bike has never been on a ferry. One day.|liner
If we see each other again, I’d love it back for a spin.
I know a way to skip the last corner on Pencil Hill.|sprint
It’s yours till Wednesday. We never say which.
I just put a bit of air in the front tire. Feels like a new bike.
My gran rode a bike just like this to her first class.
You can take it. I get another turn tomorrow.
Don’t mind if I walk from here. It’s a good day for leaves.
I’ve had a bit of a tailwind all day. Let’s see if it rubs off.
This bell’s had a whole conversation with a goose.
Have you tried the climb up to Dean’s List yet?|high
Hit the bell by the book parade. They’ll take you along.
One lap through the orchard and you’ll be hooked.|apple
Some of us meet at Wren at four. Look for the library flags.|wren-departure
I keep seeing that same yellow leaf out of the corner of my eye.
There’s a trick to riding on a full stomach. I’ll find it someday.
You know all the nice long corners yet? Go have a look.
She’s got a bit of a rattle. Makes me sound faster.
Want a turn? I’m heading for a late lunch anyway.
You can take a bike right off the co-op by the quad.|first
I wore my good shoes in case someone borrowed my ride.
The sound these tires make on dry leaves is half the reason I ride.
I’d lend you my helmet too. I don’t think you’d like my hair.
Bikes are a great excuse to visit two bakeries in one day.
If you’re first down the hill, save me a seat by the water.|supper
This one always wants to turn towards the stage.
You’ll feel twenty feet tall going over that last rise.|drop
I find a new route to class every day. Class has started without me.
I’m working on my bell solo. Needs a few more notes.
On a still day you can hear a bicycle coming all along the shore.
Give the basket a shake if you find a receipt in there.
I chose this one for the paint job. It’s grown on me.
`),
'Bike courier':lines(`
Just dropped off the last order. Need the bike?
I take hot coffee uphill and good news down.
Don’t lean into the first turn quite as far with soup in the basket.
There’s an empty basket here if you’d like to borrow the rest of it.
You can have this one. I’ll wait for the next ferry.|liner
I took a shortcut once and met a very good dog.
Pies travel flat. I had to learn that on the job.
I can carry two takeaway coffees with one hand. The other one steers.
Fastest way to the Glasshouse? I’m working on that.|gardenRack
The customer’s always right. Occasionally they’re on the left.
We deliver all the way to the kettle on the hill.|high
I know the front doors better than I know my classmates.
You can tell a lot about a person by their regular order.
I’ll let you do the pedalling for a change.
I promised somebody their mail before supper. It was me.
There’s a place in the basket for an emergency bagel.
Want to borrow this? I’ve got some stairs to climb.|alumni
I took my share in apples. Didn’t have to carry them home.|apple
The last delivery I made was a single stamp.
Every café on campus knows me by the sound of my brakes.
If you get a job at Mugs, remember where the ferry terminal is.|liner
Somebody ordered coffee for an entire film crew.
A dozen eggs and half a mile of cobbles. All twelve made it.
If the rain holds off, I might do an extra lap.
The last five minutes to the observatory are the slowest.
I always take the long way back from the gardens.|garden
I traded a wheel of cheese for this wheel last week.
This bike’s library card is in better shape than mine.
Bicycle courier of the week. My whole family voted.
You’re on. I’m off. Excellent arrangement.
There’s always time to let a goose cross.
Keep it as long as you like. The bakery’s within walking distance.
`)}
const history={
  bell:'In 1902 students bought the clock minute by minute. Which one’s yours?',
  archives:'Library bikes leave here at eight, noon, four and eight. Ring along.',
  stage:'The Huntsman opened in 1936. The good seats haven’t moved.',
  prints:'The old Steam Plant runs presses these days. Pretty good neighbours.',
  fm:'Before Radio Loon this was the telephone exchange. Same wires, more tunes.',
  glass:'When the Glasshouse opened in 2004 someone brought a beach towel.',
  works:'The Steam Plant went up in ’24. See where the coal came in?',
  bike:'The co-op’s oldest loan’s due back Wednesday. 1973 was a busy year.',
  butter:'Tuesday sleeps by the window. Toss that red mitten and watch those ears.',
  laundry:'We’ve got the left mitten. Last I heard, Tuesday had the right one.',
  ferry:'When the storm came through in 1913, water came right up the harbour.',
  chippy:'Can you still see the wholesaler’s lettering above the sign?',
  lighthouse:'North Light’s watched Superior since 1878.',
  lightkeeper:'They lit the North Head lamp for the first time in 1878.',
  gannet:'The cottages down Cedar Lane never quite lined up. Best keep it that way.',
  union:'When we tried going car-free in ’96, nobody wanted the experiment to end.'
}
export function introductions(locals){
  const used=new Set(),names=new Set()
  for(const n of locals){
    if(!names.has(n.name))names.add(n.name)
    else if(!n.slot?.name){
      const [given,family]=n.name.split(' ')
      n.name=given+' '+String.fromCharCode(65+n.index%26)+'. '+family
      names.add(n.name)
    }
    const pool=n.edge&&subjects[n.role]
    if(!pool)continue
    let i=n.index%pool.length
    for(let j=0;j<pool.length&&used.has(pool[i]);j++)i=(i+1)%pool.length
    used.add(pool[i])
    const [line,id]=pool[i].split('|')
    n.intro=line;n.hint=id
  }
}
// Good news travels. Keep the first hello personal and let just one
// regular in each building pass the news on a later visit.
const news={
  laundry:['mitten',1,'That dog tracked a mitten clear across the island. Quite the nose!'],
  butter:['mitten',2,'Both mittens back in one piece. Tuesday’s favourite was the right.'],
  archives:['quiet',4,'A cardholder on two wheels! How was the ride?']
}
export function story(n,count,profile){
  const id=n.building?.id
  if(id==='butter'&&profile?.stamps?.fetch&&!profile.stamps.mitten)return 'The Sock Exchange has a mitten to match Tuesday’s. Want to walk there?'
  const bit=news[id]
  if(count>1&&bit&&profile?.stamps?.[bit[0]]&&!(profile.life?.headlines&bit[1]))return bit[2]
  if(count===2)return history[id]
}
export function reported(n,line,profile){
  const bit=news[n.building?.id]
  if(!bit||!profile?.life||bit[2]!==line||profile.life.headlines&bit[1])return false
  profile.life.headlines|=bit[1]
  return true
}

const rooms={
  bell:[
    'That clock rang me out of my last exam in 1986.',
    'A friend of mine hid his graduation cap up here. Still looking.',
    'Here’s my uncle in the class photo. Same ears as me.',
    'I met my favourite person on these steps. We still share a kettle.',
    'I’d hate to dust the top of that clock.',
    'The old gears tell you as much about the school as the charter.',
    'I once made it all the way up to the bell in a wool suit.'
  ],
  archives:[
    'Keep your bag by your feet. Some of the aisles are narrow.',
    'If anyone asks, I’m on page ninety. I’ve been on it all week.',
    'My favourite thing here is the smell when it rains on the roof.',
    'I know which corner has the last light. I plan to be there.',
    'There’s a faint ring of tea on every chapter heading.'
  ],
  stage:['Our lead’s on the ferry. Once it docks we’ll be ready.'],
  mugs:[
    'I’m only here for the foam.',
    'Our book club picks a new genre as soon as the pot’s empty.',
    'I asked for my usual today. First time they knew what I meant.',
    'I’m trying to get the film society to screen something under four hours.',
    'We can borrow a projector if somebody remembers the extension cord.'
  ],
  union:[
    'The coat drive got so many left mittens we asked the Sock Exchange.',
    'I’m on hold with the colour copier.',
    'That jacket at the back is the same shade as the oldest banner.',
    'I’m arguing both sides of the reading week debate. Lots of prep.',
    'Got a message from the book club. They read the wrong book.'
  ],
  prints:['You can tell a good press run by the sound of the last page.'],
  spoon:['There’s a handwritten soup recipe taped inside my lunchbox.'],
  eden:['Quiet hours start when the kettle boils on the top floor.'],
  astro:['I once saw a meteor right out the window during a lecture on clouds.'],
  tuck:['Somebody drew a map of Tuck House on the back of a chip wrapper.'],
  market:['I came in for one thing. I’ve had to borrow a bag.'],
  ferry:['I time my errands for a little sit-down on the way home.'],
  dive:['Last week’s pub quiz ran out of pens. I drew my answers in salt.'],
  aquatic:['Look at how still a fish can be while it’s swimming.'],
  gallery:['The last painting I liked had a tiny dog hidden in the grass.'],
  gannet:['Our porch chess set uses an acorn for the missing knight.'],
  covert:['Our annual championship’s usually decided by a lucky bounce.'],
  apples:['The pie committee’s having a heated discussion about lattice crust.'],
  bush:['First batch of syrup always goes to the person who split the firewood.'],
  summit:['We brought our own mugs the first time. The cupboard was full.'],
  cottage0:['I’m making an album of every view from this window.'],
  cottage1:['A song played in this room gets an echo from the teapot.'],
  cottage2:['I give away a cutting from that fern every September.'],
  cottage3:['I can study in here all day. Except on the sunny days.'],
  cottage4:['Take the book with the red spine. The ending’s worth it.'],
  cottage5:['We call this room the studio when there’s paint on the table.'],
  cottage6:['A spare rope makes a good puzzle on a wet day.'],
  cottage7:['I’ve made a whole windowsill of stones from up the hill.'],
  cottage8:['There’s a polite knock at dawn. A bird with office hours.'],
  cottage9:['I’m on my third notebook since the leaves turned.'],
  cottage10:['Our house rules have a second page, just in case.'],
  cottage11:['Every October I forget this place gets afternoon sunlight.']
}
for(const [id,rows] of Object.entries(atHome))rooms[id]=[...(rooms[id]||[]),...rows]
const naturalists=lines(`
This tree was in the first photograph I took on the island.
Have you ever seen a leaf get caught on its way down?
A whole little weather system under these branches.
I’m checking how far the roots reach. So far, across the whole page.
You can hear the lake through a cedar even when it’s perfectly still.
Try looking up through the last few leaves.
We keep a fall colour chart in the greenhouse.
I’m counting the days that tree stays red.
The tallest branches turn gold first.
`)
const listeners=lines(`
I’m learning the words, in case the singer needs a break.
We met at the first show in September. Same spot every time.
That last bit was new. Did you catch it?
I made a little recording for somebody who couldn’t be here.
Nell and Amir know each other’s tunes. Pass one on.
There’s always room at the back if you want to hear a song.
Our whole floor whistles this on the way to class.
Somebody brought a harmonica once. It went better than you’d think.
The bass player today is a very distant boat.
I thought this was a rehearsal. I’ve been here half an hour.
We clapped so long the ferry rang back.
The chorus belongs to everyone.
`)
const bookworms=lines(`
I promised myself a stop at the next chapter. There are no chapters.
This mystery’s set on a boat. I keep glancing up at the lake.
Somebody’s underlined the good bits in green.
That library stamp’s older than my parents.
I’m making a list of all the recipes in this novel.
It’s a story about a family that lives in a lighthouse.
I always read the acknowledgements first. Might be someone I know.
This book’s on loan to three people if you count my housemates.
My tea’s got cold again. That’s a good sign.
I was right about the butler. There wasn’t one.
I hadn’t realized poetry could be this funny.
I found an old ferry timetable inside the front cover.
The author grew up on the shore. She got the wind exactly right.
The last borrower left a note. “Skip the introduction.”
There’s an excellent drawing of a duck in the margin.
I’m saving the last page until my friend gets here.
That’s my second copy. The lake still has the first.
A letter fell out when I opened this. Addressed to “Next Reader.”
This one makes a good pillow on long ferry rides.
I can tell by the binding how many times it’s been borrowed.
I always bring something to read in case somebody asks what I’m reading.
The page numbers go backwards. I think that’s deliberate.
This book has the best map I’ve ever seen.
It’s the first volume of eight. There goes my October.
I like a short story on a windy day.
It takes two hands to read in this breeze.
The last few pages are sealed with a bit of jam.
There’s no better seat in the whole book.
I found a pressed violet between two pages about rain.
The print gets much smaller after supper.
`)
const bakers=lines(`
Those loaves have been up since before sunrise.
The butter tarts in the back row have slightly more filling.
We made an extra batch in case the cycling club turns up.
Try the one with the crooked edge. That’s a baker’s piece.
I keep a tin for the crumbs. They go on tomorrow’s pudding.
`)
const miscellany=lines(`
A red mitten, a very good dog, a warm place by the bakery. Ideal.
I learned this path by following the smell of coffee.
My housemate leaves messages for me on Radio Loon.
My calendar has a whole week of blank squares. Beautiful.
I used to know where every staircase on campus went.
I’m keeping an eye out for the first snow. No luck yet.
I’ve got two thermoses and one lid. An ongoing mystery.
You should see this place right after the leaves fall.
I can hear my department arguing from here.
The book club moved again. Follow the folded chairs.
This is where I come to feel almost like a local.
Somebody owes me a small favour and a very large scarf.
Did you hear the news? The Dean can fly.
I’ve got a family arriving on the next boat. Not mine. Long story.
I lent out my only umbrella on a sunny day.
There’s a postcard of this spot on our fridge back home.
Here for the week? Leave a little room in the schedule.
Take the long way to the lighthouse at least once.
The water looked like a sheet of tin this morning.
I’m collecting stories for the next issue of The Daily Loon.
`)
export function greetings(locals,world){
  const seen=new Set()
  for(const n of locals){
    if(n.edge||n.club)continue
    const b=n.building?.id
    const value=n.slot?.dialogue||voice(n,1,'noon',false,leadFor(n,world.spots,1))
    const duplicate=seen.has(value)
    let list=n.show&&n.show.host!==n?listeners:
      n.role==='Naturalist'?naturalists:b&&n.room?rooms[b]:null
    if(duplicate&&!list)list=n.role==='Reader'?bookworms:n.role==='Baker'?bakers:miscellany
    if(list&&(!n.slot?.dialogue||duplicate)){
      const index=Number(n.id.split('-inside-')[1]??-1)
      const row=list[index]&&!seen.has(list[index])?list[index]:list.find(row=>!seen.has(row))
      n.intro=row||(duplicate?miscellany.find(row=>!seen.has(row)):null)
    }
    seen.add(n.intro||value)
  }
}
