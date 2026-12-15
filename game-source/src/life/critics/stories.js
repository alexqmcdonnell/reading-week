// Each pair has a small disagreement. Walking past is fine. Their answer
// depends on what was actually left here, and on what you said last time.
const {max,min,hypot}=Math
function pencil(points){
 const lengths=[0,0,0,0,0,0]
 let left=768,right=0,top=592,foot=0,distance=0,x=0,y=0,strokes=0
 for(const [u,v,col,jump] of points){
   if(jump)strokes++
   const d=jump?2:hypot(u-x,v-y)
   left=min(left,u);right=max(right,u);top=min(top,v);foot=max(foot,v)
   lengths[col]+=d;distance+=d
   x=u;y=v
 }
 return {w:right-left,h:foot-top,strokes,distance,rich:lengths.filter(d=>d>distance*.025).length,
  colour:lengths.indexOf(max(...lengths))}
}
function traced(points,peaks){
 // React to a traced outline only if all the distinctive points survived
 // the edit. Neither the club reward nor an older drawing is evidence.
 return peaks.every(([x,y])=>points.some(([u,v])=>(u-x)**2+(v-y)**2<39*39))
}
function theory(notes){
 const {w,h,strokes,distance,rich,colour}=pencil(notes)
 if(w+h<192)return 'We need a smaller art gallery.'
 if(w>h*2.6)return 'I think it’s rush hour at the docks.'
 if(h>w*2.4)return 'The bell tower’s had a growth spurt.'
 if(traced(notes,[[384,497],[155,289],[296,134],[384,81],[472,134],[613,289]]))return 'That maple’s applying for tenure.'
 if(rich>=4)return 'Every faculty got a vote.'
 if(distance>5600)return 'We’re going to need more chalk.'
 if(strokes>10)return 'Bird tracks. Very advanced bird.'
 if(strokes<=1)return 'Somebody’s got a VERY steady hand.'
 return ['The maples are unionizing.','Follow the butter tart crumbs.','Snow day. I’m calling it.',
         'The lake’s applying to be a cloud.','A flamingo on exchange.','Spring. Or a very big pickle.'][colour]||'We’re all out of chalk.'
}
const twoSugars=[
 ['Is that a seal in my coffee?','Lake Superior’s a bit chilly.'],
 ['Think it likes honey?','I’m not poking a bear.'],
 ['Are those… rabbit ears?','Shh. This one hears everything.'],
 ['One owl in a latte.','Bet it ordered decaf.'],
 ['Those two holding paws?','Keeps them from drifting apart.'],
 ['That cat looks familiar.','Sits next to me in stats.'],
 ['Think it can swim?','Moose? Sure. Mousse? Maybe.'],
 ['What’s with the night shift?','Two owls. One all-nighter.'],
 ['Who put a bird in there?','A little one told me.']
]
const detours={
 mugs:['Is that a coffee stain?','No, it’s a café.'],
 stars:['A shortcut through the stars?','How high can you jump?'],
 moose:['You think that moose is to scale?','I hope not.'],
 leaves:['Did a leaf land on our map?','I tried shaking it.'],
 start:['That pin looks familiar.','That’s where we got lost.'],
 loon:['Do we turn at the loon?','What if it dives?'],
 bell:['Can we follow that bell?','We could try listening.'],
 camp:['Did you remember the tent?','There’s one right on the map.'],
 pines:['Which tree do we turn at?','The green one.'],
 bicycle:['Is that the bike route?','No, it’s where I left my bike.'],
 air:['Is the plane part of the map?','The map IS the plane.']
}
function tour(d){
 const stamp=d.stamps.at(-1)?.[0]
 if(stamp&&detours[stamp])return detours[stamp]
 if(d.lines.some(line=>line[0]===-1))return ['Are these somebody’s footsteps?','They sure take the long way.']
 if(d.lines.length)return ['Did you draw that line?','I thought you did.']
 return ['We’ve been heading south for hours.','We’re still in the library.']
}
function fish(points){
 const {w,h,colour,rich,strokes}=pencil(points)
 if(w+h<211)return ['Can you see it?','It’s a very big lake.']
 if(h>w*1.6)return ['Is that the deep end?','That’s ALL deep end.']
 if(traced(points,[[119,279],[313,126],[641,181],[634,398],[343,440]]))return ['First trout at Bellwether?','It came with a whole school.']
 if(rich>3)return ['Look at those colours!','Must be a rainbow trout.']
 if(strokes>9)return ['Count the brush strokes.','Hang on. One got away.']
 if(colour===4)return ['Is that a whitecap?','Or a little whitefish.']
 return ['How big do you reckon?','Depends who’s telling it.']
}

export const scripts={
 chalk:{
   names:[['Nora Pike',38],['Seb Leduc',21]],role:'Sidewalk Salon',
   question:'The film club wants it! Title?',
   choices:['Lost Mitten','Lake Monster'],
   reply:['Found it. On the ground.','Sightings confirmed. Right here.'],
   memory:['Named a chalk drawing “Lost Mitten”.','Named a chalk drawing “Lake Monster”.'],
   bell:'Oh! It’s a sound piece.',
   start:a=>['What do you think it means?',theory(a)],
   return:[['How long’s the exhibition?','Depends on the forecast.'],
     ['What do you think it means?','I’m waiting for the geese to weigh in.'],
     ['Admissions by donation?','One stick of chalk. Any colour.']],
   after:[['Think the other mitten’s nearby?','Check the lost and found.'],
          ['See that ripple?','It moved. I swear.']],
   chats:[['I’m the curator. Very short commute.','The artist! We saved you a spot.'],
          ['I’m in charge of keeping footprints off.','My first exhibition without a roof.']]
 },
 paint:{
   names:[['Zinnia Fox',24],['Cal Desjardins',18]],role:'Fisheries',
   question:'Settle a bet. How big was the catch?',
   choices:['This big','Bigger!'],
   reply:['A respectable supper.','Better borrow a second canoe.'],
   memory:['Measured the one that got away.','Told the tallest fish story.'],
   bell:'Dinner bell. The trout know.',
   start:fish,
   return:[['We could hang it at the dock.','And let the fish see us coming?'],
     ['That light on the water…','Right about suppertime.'],
     ['Made me miss home, this one.','We’ll take the long way back.']],
   after:[['Think it’d fit in the pan?','If we leave off the tail.'],
          ['How big was it, again?','A canoe and a half.']],
   chats:[['I’m counting ripples for credit.','I know that brushwork!'],
          ['I owe Zin a fish dinner.','It gets bigger every time we tell it.']]
 },
 steam:{
   names:[['Dora Kwok',9],['Lou Saini',34]],role:'Pocket Cinema',
   question:'Our film at the Huntsman. What genre?',
   choices:['A romance','A heist'],
   reply:['Two Sugars! Save me a seat.','The Great Bean Robbery!'],
   memory:['Cast a latte in a love story.','Planned a tiny coffee caper.'],
   bell:'That’s our opening theme!',
   start:a=>twoSugars[a.id],
   return:[['What’s our budget?','Two cookies. Split three ways.'],
     ['Who does the stunts?','The biscotti. Nice clean dive.'],
     ['Think we need a bigger screen?','We could try a soup bowl.']],
   after:[['Do they get together?','At the very last sip.'],
          ['And the getaway driver?','A goose. On a bicycle.']],
   chats:[['The camera loves a good foam.','The director’s back!'],
          ['I did the sound. Slurp.','Guess who made the credits?']]
 },
 wren:{
   names:[['Bea North',12],['Étienne Cheung',3]],role:'Almost Orienteers',
   question:'You made this! Which way’s up?',
   choices:['Flip it','Sideways'],
   reply:['Oh. There’s the library.','Now we’re on the east coast.'],
   memory:['Found north in the library.','Invented sideways navigation.'],
   bell:'There! North by ding.',
   start:tour,
   return:[['Is the lake always on the left?','If we keep going round.'],
     ['If I fold it like this…','There goes half the island.'],
     ['Have we passed that tree twice?','Different tree. Same squirrel.']],
   after:[['We found north.','Now where’s the door?'],
          ['Any luck reading it?','I’ve got a crick in my neck.']],
   chats:[['I was named for this job.','Got a route for the long way home?'],
          ['We take turns getting lost.','Nope. Still in the library.']]
 }
}

export function exchange(g,q){
 const {script,work,record,key}=q
 const {answer,seen}=record
 if(record.sound===2)return {
   chalk:['Who did the bell in that film?','The artist. Method ringing.'],
   steam:['Are we keeping the sound crew?','You mean the one with the bell?'],
   paint:['I missed the bell.','We’ll have to see it again.'],
   wren:['How did they find their way home?','Three rings. Just like here.']
 }[key]
 if(!seen)return script.start(work)
 if(answer&&(seen===1||seen%4===1))return script.after[answer-1]
 if(seen%3===1){
   if(key==='chalk'&&g.weather?.rain>.22)return ['Any thoughts on preservation?','I brought an umbrella.']
   if(key==='steam'&&g.season?.winter>.64)return ['Think it’s warm in there?','Room for one more?']
   if(key==='paint'&&g.season?.winter>.64)return ['What’s missing?','Half a metre of ice.']
   if(key==='wren'&&work.n>1)return ['Still got the first edition?','Framed it. I was there.']
 }
 return script.return[(seen-1)%script.return.length]
}
