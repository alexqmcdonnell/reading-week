// Campus voices travel with their speaker. All hints point to landmarks
// in the live plan. The letter after a voice is the spot they recommend.
const tips={
 eastern:['The log swings back. Hop when you’re ready.','ropeWay','Reach for the flags on the high wire. We count all three.'],
 clover:['The geese do backing vocals. Nobody asked them to.','gig','If they clap twice, I owe Radio Loon a loonie.'],
 bellboard:['The Dean won re-election. Twelve votes and a footprint.','clover','Next issue goes to print when the rain stops.'],
 chalk:['I’m chalking a map of all the puddles. Bit of a race.','artists','An umbrella’s a mobile studio if you hold it right.'],
 sprint:['Count the shop doors on the hill. Lose count? That’s a good run.','slope','Try another line down. Gravity’s here all term.'],
 drop:['Last one to the harbour gets first dibs on the dock.','boats','A long way round can still be a shortcut.'],
 catch:['A lake this big, I can wait. I brought two sandwiches.','eastFloat','Saw one the length of a paddle. Small paddle.'],
 boats:['Once you’re afloat this island has a whole other front door.','islet','Wind picks a favourite. Usually the other boat.'],
 liner:['On a clear day I can see Wednesday’s ferry.','keeper','We’re sailing on Superior time. It’s a little elastic.'],
 lido:['Cold Plunge Club. One dip and your essay seems quite inviting.','supper','Still feel your ankles? Excellent.'],
 gardenRack:['These plants are on loan from last year’s class.','garden','I give the rosemary the news while I water it.'],
 bee:['I’m judging pumpkins. They seem to be taking it well.','appleSeat','We’ve got a new personal best for orange.'],
 garden:['Two dozen carrots went out on loan. We’ve had one back.','bee','My gloves are sprouting again.'],
 stone:['Flat stone. Low release. Keep your mittens dry.','beach','The lake keeps score in little circles.'],
 foul:['Backboard’s your lab partner. Use it.','serve','Every rebound’s a second opinion.'],
 serve:['The wind gets half a point if the ball changes courts.','foul','One more set? I’ve got a very patient kettle.'],
 net:['We’ve got three posts and six opinions about the rules.','home','Wet shoes make for a very lively match.'],
 home:['Scouts from as far away as the chip stand. No pressure.','net','We lost a ball in May. Came back as a snowman.'],
 apple:['A good apple sounds like a boot on fresh snow.','bee','My family’s cider recipe is mostly arguing.'],
 beach:['It’s warm out in the lake. Relative to the lake in March.','lido','I’ve got the optional second towel.'],
 timer:['You get faster when you stop looking at the clock.','high','The fastest route yesterday was through the leaves.'],
 ropeWay:['Wind goes quiet just below the lip. That’s my favourite bit.','high','The view up here makes the long way worth it.'],
 owlWatch:['I’m recording owls. So far, twelve toques, two snores.','keeper','The best time to look up is after everyone goes in.'],
 gig:['It’s a bandstand. Legally speaking you’re in the band now.','clover','You’re on handclaps. The lake’s on reverb.'],
 bowl:['I sewed this kite from the least dry part of my raincoat.','eastSeat','You can tell the wind by the chair backs.'],
 eastFloat:['You can hear the fish over here. They’re discussing supper.','catch','They always bite when I’m fiddling with my tea.'],
 keeper:['I used to light the lamp. Now I come up to watch it.','breakwater','This mug’s made the climb more times than most students.'],
 sunset:['There’s a minute when the whole lake turns to copper.','eastSeat','I save my cleanest brush for the last light.'],
 islet:['I write a line for every boat. Today’s poem is mostly lake.','keeper','Would you read my draft? Ah. It’s gone overboard.'],
 high:['I was dean for twelve years. The goose has better hours.','clover','I kept the mug. He kept the title.'],
 appleSeat:['They planted these for shade. The pie was a surprise.','apple','I’m on leaf duty. So far I’m losing.'],
 breakwater:['All the old class photos were taken with the lake behind us.','sunset','Sit here long enough and your ears finish ringing.']
}
const voices={
  bell:'Even the bell has office hours. Not many.',
  archives:'If a book squeaks, put it back. There’s a duck in there.',
  stage:'We’ve got a cast of twelve and a rain machine that won’t stop.',
  mugs:'Cup sleeves are free. Advice costs a splash of cream.',
  union:'Someone put a whole canoe in lost and found. Again.',
  prints:'Hold the fresh copies by the corners until the ink dries.',
  fm:'The weather forecast today is brought to you by looking up.',
  bike:'I can tell a campus bike by the tiny bit of tart in the basket.',
  sleeves:'The varsity jacket already has three degrees.',
  discs:'Side A is on holiday. Welcome to Side B.',
  bagel:'You’ll smell that batch all the way down Pencil Hill.',
  fix:'We print in every colour except ‘my thesis is due’.',
  butter:'Raisins or no raisins? Careful. The kitchen can hear you.',
  kite:'My first kite ended up on the mainland.',
  pub:'Last call is whenever we find the librarian.',
  flock:'He’s a very good dean. Keeps meetings short.',
  spoon:'Soup of the day started as stew. Busy morning.',
  finch:'We decided the best place for a bookshelf was over our heads.',
  eden:'Our floor won the quiet prize. We were all at the beach.',
  harvey:'Someone left a casserole on every landing.',
  lark:'This window gets the very first sliver of morning sun.',
  till:'Our test tubes make excellent emergency vases.',
  works:'You should hear the radiators when the frost sets in.',
  glass:'The tropical room is how we get through February.',
  botany:'Twelve new leaves on the fern this week. All accounted for.',
  geology:'The puns in here are all several billion years old.',
  astro:'On clear nights we put the kettle outside.',
  rescue:'I spend a surprising amount of time retrieving hats.',
  tuck:'Every room has a lake view if you lean just right.',
  maple:'A maple sugar leaf dissolves beautifully in coffee.',
  market:'Saturday’s a state of mind around here.',
  ferry:'Nobody beats the ferry to breakfast. It sleeps right there.',
  boathouse:'Pick a paddle that feels good. The lake’s bigger than it looks.',
  chippy:'The gulls are in the queue too. They’ve promised to behave.',
  dive:'That loon you hear is a very committed first-year.',
  lifeguard:'Count the towels going in. Count the towels coming out.',
  orchid:'We’ve named the newest orchid after the caretaker.',
  aquatic:'My subjects are very good at the wet portion of the exam.',
  pond:'You can see tomorrow’s frost forming on the reeds.',
  apiary:'They get an A in group work every year.',
  gallery:'For the last show, we hung the sky low enough to touch.',
  chapel:'Three minutes in here changes the sound of the whole island.',
  rope:'The secret to a good knot is being able to undo it.',
  field:'I came for the birds. Stayed for the quiet.',
  laundry:'I’ve had a mitten here since April looking for its pair.',
  common:'Nobody beats the seniors at cards. We’ve tried.',
  gannet:'The porch is an excellent place to get nothing done.',
  nook:'Every postcard in the window’s from a former reader.',
  wool:'We knit the good socks. They go well with bad weather.',
  covert:'People have been meeting up here since before the path.',
  owl:'We’re on our last jar of last year’s jam.',
  arena:'We used to store hay in here. The name stuck.',
  rec:'I’ve got a drawer full of left gloves.',
  dugout:'We judge the crowd by the number of chip forks.',
  press:'Everyone thinks the best seat’s up here. They’re right.',
  mill:'The press is older than the rest of the building.',
  apples:'Fresh windfalls on the west side today.',
  coops:'The chickens get up before the ferry. So do I.',
  bush:'That sweet smell lingers all summer.',
  reef:'We left the light on for the late swim club.',
  hut:'The lake has never once accepted a sick note.',
  corral:'All the chair arms on this side of the island came from here.',
  stars:'Even our smallest scope can make the moon look close.',
  summit:'The kettle whistles in a different key right up here.',
  ranger:'I can identify a tree by the state it leaves my boots in.',
  climber:'I carry a spare pair of laces for the trail down.',
  granite:'The crack in the rock makes a wind instrument.',
  lighthouse:'First light, last light. There’s quite a difference.',
  lightkeeper:'One clear night we counted seven passing freighters.',
  shelter:'An owl’s been watching the watchers.',
  runes:'We skipped thirteen on the old sign. The cabin felt left out.',
  ropes:'Two people here once built a bridge out of desk legs.',
  pavilion:'The boards hum when a band plays in tune.',
  retreat:'This jumper was knitted entirely during lectures.',
  pier:'If a gull brings you a receipt, check the total.'
}
const replies={
  play:['That first song was written on a napkin. It was a duet.','I’m still tuning up. It’s only been an hour.'],
  carry:['If anyone asks, these are all library books.','There are some very excitable muffins in here.'],
  garden:['Two good frosts and this turns into a skating rink.','We’re borrowing the garden from next year’s class.'],
  photo:['I’m doing a series on the backs of geese.','October gives you about four hours of golden hour.'],
  fish:['My line’s out. So’s the jury.','I’ve got a bite. Wait. Another leaf.'],
  sip:['This one’s half maple, half a decision I’ll make later.','I’ve got a very promising swirl going.'],
  phone:['The group chat wants to know where the group is.','My screen time is mostly weather.'],
  read:['I promised myself a whole chapter before supper.','A maple leaf makes a pretty decent bookmark.']
}
const cyclist=[
 'Sure, take it! Mind the bell. It’s in a band.',
 'Want these wheels? I’ve done my laps.',
 'Go on, I’ll walk. The basket fits two pies.',
 'You can take my bike. I owe my knees a favour.',
 'It’s yours for a bit. Watch for small professors.',
 'Want to swap? My legs have put in a transfer.',
 'Yes, the bell works. Try it three times near the geese.',
 'Take it for a spin. That hill is all yours.'
]
const landmarks={
  'wren-departure':'Look for those gold flags on Library Walk.',
  'sock-help':'Head across the quad and west to the Sock Exchange. Keep her close!',
  'tuesday-window':'Look for the bakery window on Pencil Hill. Say hi to Tuesday for me.',
  alumni:'There’s a staircase just off the main path.',
  liner:'The ferry terminal’s down by Tuck Harbour.',
  first:'Your co-op’s just south of Jubilee Hall.',
  bellboard:'The Daily Loon posts the news in the quad.',
  gardenRack:'The cycle share at the Glasshouse is a good meeting spot.',
  supper:'You’ll find a seat down at the rocks.',
  keeper:'There’s a chair up by North Light with a view to the very end.',
  appleSeat:'Someone put a chair under the apple trees. Absolute genius.',
  breakwater:'You can walk past the end of the busy bit of the docks.',
  high:'My favourite lookout is called Dean’s List. I finally made it.',
  beach:'The quiet beach down by the orchard is worth the ride.',
  eastSeat:'If you’re up early, First Light is the spot.',
  sunset:'Follow the lake to The Long Goodbye. Take the slow way back.',
  islet:'There’s a little perch out on Halfway Home. Find it by the water.',
  quadSeat:'There’s one empty seat in the quad. I’m saving it for you.',
  clover:'Hear that guitar? Follow it across the quad.',
  stone:'Seen East Beach yet? Best stones on the island.',
  timer:'When I’m late, I take the hill from Loose Leaf Descent.',
  slope:'The Swoop does a great job of separating you from your hat.',
  boats:'You can borrow a canoe down at Tuck Harbour.',
  catch:'My uncle swears something huge lives under Horseshoe Pier.',
  sprint:'I told the cycling club my time. They’re still laughing.',
  drop:'There’s a race by the glasshouse. Gravity does the hard part.',
  chalk:'Pop by the Big Chalk. Try to beat the weather.',
  lido:'Our plunge club accepts anyone with a pulse and a spare towel.',
  gig:'There’s music by the Big Lawn. Follow your ears.',
  bee:'They’ve got a pumpkin the size of a photocopier.',
  garden:'The field gardens smell like soup when the wind’s right.',
  owlWatch:'There’s always someone watching the sky up on North Head.',
  home:'Centre Field is almost as big as my student loan.',
  net:'There’s a crowd at the pitch. They’re very forgiving.',
  serve:'Meet me at North Court? I’ll bring the terrible advice.',
  foul:'You can hear the backboard before you see it.',
  apple:'The orchard path is an absolute carpet of leaves.',
  bowl:'Look for the kites above the Big Lawn.'
}
const interests={
  'Freshwater ecology':'catch',Architecture:'keeper','Creative writing':'islet','Field biology':'garden',
  Philosophy:'sunset','Fine arts':'chalk',Music:'gig',Physics:'drop','Life sciences':'bee',
  'Marine engineering':'boats','Sports medicine':'lido',History:'breakwater','Library science':'quadSeat',
  Film:'eastSeat',Geography:'high',Botany:'appleSeat','Applied maths':'slope',Kinesiology:'sprint',
  Economics:'apple','Art history':'clover','Structural engineering':'timer',Mechanic:'slope',
  Naturalist:'owlWatch',Photographer:'sunset',Baker:'apple',Guitarist:'gig',Coach:'serve',
  'Cycling club':'sprint','Bike courier':'high'
}
const calendar={
  dawn:['I came out to see the sunrise. My coffee came out to see me.','You’re up early. Or I’m up very, very late.','First boat of the day always looks a bit surprised.'],
  noon:['Hey, want to borrow my lunch break?','They’ve got fresh bread on the hill.','A reading week is a whole week, apparently.'],
  dusk:['The bell tower keeps its sunshine longer than the rest of us.','You should see the harbour lights come on.','I leave the long way home for this time of day.'],
  night:['All the lights are on in the library. Very suspicious.','If you hear singing, that’s the late ferry crew.','There’s always room at the observatory after dark.']
}
const idList=Object.keys(landmarks)
export function tip(n){
  return tips[n.slot?.landmark?.id]
}
export function leadFor(n,spots,number){
  const hint=tip(n)
  const key=hint?.[1]||n.hint||interests[n.role]||idList[n.index%idList.length]
  const route=spots.find(s=>s.id===key)
  if(number<=2&&route)return route
  return spots.find(s=>s.id===idList[(n.index+number*7)%idList.length])||route
}
export function voice(n,number,period,borrowed,lead,gossip){
  const opener=tip(n)
  const moment=calendar[period]
  if(n.intro&&number===1&&!borrowed&&!gossip)return n.intro
  if(n.canBorrow)return cyclist[(n.index+number-1)%cyclist.length]
  if(borrowed)return ['How’s my bell holding up?','Told you it’d suit you!','That bike and I have been up every hill here.'][number%3]
  if(number===1&&gossip)return gossip
  if(number===1&&opener)return opener[0]
  if(number===2&&opener)return opener[2]
  if(opener&&number>2&&number%3===1)return opener[2]
  if(number===2&&n.edge&&!n.hint&&lead&&landmarks[lead.id])return landmarks[lead.id]
  if(number===1&&n.building&&voices[n.building.id])return voices[n.building.id]
  const talk=replies[n.gesture]||replies[n.pose]
  if(talk&&number===1)return talk[n.index%talk.length]
  if(number%3===2||number===1&&n.index%4===1)return moment[(n.index+number)%moment.length]
  if(lead&&landmarks[lead.id])return landmarks[lead.id]
  return 'Go on, take the long way. It’s reading week.'
}
export function tipLine(spot){return landmarks[spot?.id]||spot?.name}
// A scooch is a visible step, the rush of air is a moving bicycle,
// and a compliment on the bell only follows a bell.
export function apology(n,{bike,speed,distance,moved,known,wet,ring,day,season}){
  if(!bike||distance>3.15||speed<3.85)return ''
  if(n.mode==='bike')return speed>8.6?'Good line, bud!':'You go first!'
  if(!moved)return ''
  const pick=list=>list[(n.index+(day||0))%list.length]
  if(ring)return pick(['Thanks for the bell!','Heard you, bud!'])
  if(wet&&speed>6){
    if(season==='winter')return 'Careful in the cold!'
    return pick([!season||season==='autumn'?'Mind the wet leaves!':'Whoa, wet wheels!','Easy in the rain!'])
  }
  if(speed>=8.4)return pick(['There goes my hair.','You’re flying, bud!','Full send, eh?','Save some speed for me!'])
  if(known)return pick(['Oh, it’s you!','Leave a little room, eh?','Race you there. Kidding.'])
  return pick(['Just gonna scooch by you.','Sorry! No, you go.','Easy there, eh?','Just a little sidestep.'])
}
export function banter(n,period){
  return calendar[period][n.index%3]
}
