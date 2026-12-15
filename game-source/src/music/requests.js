// Listener postcards. A caller asks for a mood and sends a detail that
// changes the on-air sign-off. Their next conversation remembers it too.
const letters=[
 ['clover','Nell','Soft, please. My guitar’s asleep.',0,
  'Tuck it in','Turn it up','Guitar’s down for the night. You saved my fingertips.'],
 ['boats','Hadley','Fast one! Crew’s on the dock.',1,
  'Paddles up','Pencils up','Everyone found the beat. Even the kid facing backwards.'],
 ['garden','Oli','Quiet. My last bee is dozing.',0,
  'Sweet pollen','Sweet poutine','The bee slept right through your show. Highest praise.'],
 ['gig','Amir','Bouncy! I broke my tambourine.',1,
  'Clap along','Shhh, library','Fourteen people clapped. One guy slapped a trout. Cheers.'],
 ['chalk','Alex','Quick! The mural’s drying.',1,
  'Raise a brush','Raise a glass','My paintbrushes are still dancing. Look at those stripes!'],
 ['lido','Jo','Slow. Last swimmer’s floating.',0,
  'Drift easy','Pedal hard','I heard my song on the lifeguard’s little red radio. Magic.'],
 ['keeper','The keeper','Gentle. Watching for the aurora.',0,
  'Northern lights','City lights','A green ribbon ran clear across the sky on the last chord.'],
 ['high','The dean','Upbeat! One more hill to climb.',1,
  'To the top','Down the hatch','The whole class made the summit. I was a respectable last.'],
 ['garden','Oli','Brisk for the squash harvest!',1,
  'Go gourds','Go goalies','This squash weighs as much as a first-year tuba. Thanks!'],
 ['gig','Amir','Mellow. Neighbours need a nap.',0,
  'Sleep tight','Sing louder','They’re smiling at me again. Never lent me a kettle before.'],
 ['boats','Hadley','Slow dance for my canoe and the moon.',0,
  'Moonlit waltz','Sunrise sprint','The moon had a lovely time. The canoe wants a second date.'],
 ['clover','Nell','Pick it up. It’s open mic night!',1,
  'One more song','Last orders','Even the groundskeeper got up to sing. You did that, bud.'],
 ['high','The dean','Slow. I need to catch my breath.',0,
  'Rest your legs','Hit the ice','You bought me just enough time to look dignified again.'],
 ['keeper','The keeper','Fast for a lighthouse stair race!',1,
  'Mind the steps','Mind the ducks','Did the stairs in one song. Used to take me an album!'],
 ['chalk','Alex','Soft, for a goose portrait.',0,
  'Hold still','Wheels up','He sat for three whole seconds. My finest work.'],
 ['lido','Jo','Speedy for the swim relay!',1,
  'Make a splash','Take a nap','The anchor got a new personal best. Pretty good for October.']
]
export function postcard(index){
 const raw=letters[index%letters.length]
 const [id,name,prompt,song,right,wrong,answer]=raw
 const side=(index*43+Math.floor(index/letters.length)+Math.floor(index/3))%2
 return {id,name,prompt,song,right,side,answer,signoff:side?[wrong,right]:[right,wrong]}
}
export const records=[
 {id:'sunset',title:'Autumn Sunset',mood:'Mellow'},
 {id:'travel',title:'Travel Light',mood:'Upbeat'}
]
