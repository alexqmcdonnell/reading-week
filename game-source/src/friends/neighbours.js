// A campus can be large and still feel small. Take any of the six
// regulars to see another one. They have fifteen little things in
// common. Their stories work whichever way round the visit happens.
import {gap,abs} from './motion.js'
import {together} from './group-photo.js'
const friends=[
 ['nell','ezra','Sleeve notes','play','photo',
   'Ezra! Could I be on my own album cover this time?',
   'You held the guitar. Tuesday ate my lens cap. The dog earned it.',
   'Nell! Still using the record sleeve with Tuesday on it?',
   'Only because the dog moves twice as many copies.',
   'We should take this one to Radio Loon.'],
 ['nell','aicha','The quiet side','hum','share',
   'Aïcha, I opened that book and a song fell out.',
   'Sheet music. The bookmarks are on indefinite loan.',
   'Nell! Have you rehearsed being quiet for the ride?',
   'Four bars of silence. Then the bells come in.',
   'The ride starts at Wren. Bring a bell.'],
 ['nell','maddie','A side of shortbread','play','offer',
   'Maddie, there’s icing on my record again.',
   'The bakery’s first single. Best played at room temperature.',
   'Did you see my new biscuit in the record shop window?',
   'It’s my favourite sleeve. How long till someone eats it?',
   'Pipe a design at Golden Crust. Take it to the studio.'],
 ['nell','pete','Second bass','play','laugh',
   'Pete, is that a bass line or a fishing line?',
   'Depends what I catch. You know any scales?',
   'Nell, I swear the trout only bite during your songs.',
   'Lovely. An audience that appreciates scales.',
   'Our next performance is at Horseshoe Pier.'],
 ['nell','amir','Both sides','play','play',
   'Amir! You left your last chord in my guitar case.',
   'Bring it to the Bandstand. I’ve got room for one more.',
   'Nell, did you get the little tune I sent up from the harbour?',
   'I’ve heard people on the quad whistling your B-side.',
   'Let’s get both guitars in the same case one night.'],
 ['ezra','aicha','A late edition','photo','share',
   'Aïcha. I think this is the book you lent my granddad.',
   'Your granddad folded a corner. I’ve been waiting to speak to him.',
   'Ezra! The library’s still waiting for your picture of the Quiet Ride.',
   'I’m getting there. You lot pedal at the speed of news.',
   'Save a copy for the library.'],
 ['ezra','maddie','The usual suspect','cheese','offer',
   'Maddie, who took the tart off your cooling rack?',
   'You can put the camera away. That’s icing on my nose.',
   'Ezra, have you seen my other red mitten?',
   'Ask Tuesday. I’ve got the dog on film.',
   'Slip the dog into the next one.'],
 ['ezra','pete','From a good angle','photo','cheese',
   'Pete, this fish gets bigger every time you order a print.',
   'The lens adds ten pounds. Best lens on campus.',
   'Ezra, do your cameras work underwater?',
   'For a sturgeon? I’d go right down with it.',
   'The dive club’s at Bathers Beach.'],
 ['ezra','amir','Sound check','cheese','play',
   'Amir, could you play the quiet bit again?',
   'You’re trying to record my good side with a camera.',
   'I hear every photo Ezra takes goes straight to the paper.',
   'Only the good ones. This one might be front page.',
   'Try the board by Jubilee Hall.'],
 ['aicha','maddie','Crumbs in the stacks','share','offer',
   'Maddie, you can’t keep using recipes for bookmarks.',
   'Why not? You got through a whole soup by chapter six.',
   'Aïcha, how many times can I renew a cookbook?',
   'Keep sending me the results and we’ll never speak of it again.',
   'We could use a cookbook at the orchard box.'],
 ['aicha','pete','Tales of the lake','read','think',
   'Pete, your fishing diary’s in the wrong section again.',
   'Fiction, eh? Come to the pier. I’ll show you the fish.',
   'Could the library use a few of my flies?',
   'No live bait in the reading room. We’ve been over this.',
   'Pete made a whole set out of old bookmarks.'],
 ['aicha','amir','Books and bells','share','hum',
   'Amir, you’ve got all our missing bike bells!',
   'I can explain. Have you heard the wheel at the Bandstand?',
   'Aïcha, can you spare a bell for my orchestra?',
   'Ask the next librarian you see. The one with the bicycle.',
   'You can play the wheel outside the Bandstand.'],
 ['maddie','pete','Pie at sunrise','offer','sip',
   'Pete, you took a whole pie fishing?',
   'One piece for the first catch. One for every near miss.',
   'Maddie! Still doing breakfast before sunrise?',
   'For you? I’ll set two places on the pier.',
   'Two rods and a packed lunch. Perfect morning.'],
 ['maddie','amir','Tea and a tune','offer','play',
   'Amir. Did you rhyme butter tart with work of art?',
   'One fiddle, one freshly baked masterpiece.',
   'You know what your bakery’s missing, Maddie?',
   'A quieter musician? You’re welcome to come by and try.',
   'This would make a nice cover for a record.'],
 ['pete','amir','The lake band','cheer','play',
   'Amir, the lake sent your chorus back.',
   'I love a good echo. Saves me singing it twice.',
   'Pete, I hear you’ve got a tiny stage that floats.',
   'I’ve got a canoe. There’s room for one more.',
   'One of us has to paddle.']
]
const pair=(a,b)=>[a,b].sort().join('.')
export function neighbours(ctx){
 const {g,p,w,motion,action,say,pose,notes}=ctx
 const album=notes.trios??={}
 const dialogue=new Map(friends.map(v=>[pair(v[0],v[1]),v]))
 let pending=null,photo=null,wait=0
 const current=(a,b)=>a&&b&&a!==b&&ctx.current===a&&a.phase==='walk'&&b.phase==='home'&&
   !a.n.onBoard&&!b.n.outing&&!b.n.lent&&!b.n.onBoard&&b.n.speed<1.38&&
   (!b.n.club||b.n.s>b.n.limit-.39)&&!p.airborneRoof&&!p.gliding&&
   p.mode==='foot'&&p.grounded&&a.n.mode==='foot'&&gap(a.n,p)<5.62&&
   gap(a.n,b.n)<6.64&&abs(b.n.y-p.y)<.71&&abs(a.n.y-p.y)<.92
 function opportunity(host){
   const pal=ctx.current
   if(g.time<wait||g.activity||!current(pal,host)||g.time-pal.arrived<1.54||g.lockCamera||p.speed>2.92)return
   if(host.n.chatUntil>g.time+7.5||pal.n.chatUntil>g.time&&pal.n.speaking>g.time)return
   const key=pair(host.id,pal.id),set=dialogue.get(key)
   if(!set||album[key]?.last===g.day)return
   if(!motion.line(pal.n,host.n,.132))return
   const a=host.id===set[0]
   const card={key,host,pal,title:set[2],guest:a?set[4]:set[3],lead:a?set[3]:set[4],
      response:a?set[6]:set[8],finish:set[9],first:g.time,spoken:false}
   pending=card;wait=g.time+8
   pose(pal,'listen',2.24)
   pal.look=host.n;pal.lookUntil=g.time+4.23
   return action('Group photo',a?set[5]:set[7],()=>join(card),'camera')
 }
 function join(card){
   const {host,pal}=card
   if(!current(pal,host)||g.activity||g.lockCamera)return
   pending=null
   const active=together(ctx,card,shot,()=>{photo=null})
   if(!active){
     say(pal,'A step or two back? I can’t get everyone in.',3.52)
     wait=0
     return
   }
   photo=active
 }
 function shot(card){
   const {key,host,pal,title}=card
   const same=pal.n.stitch&&pal.n.stitch===host.n.stitch&&g.profile.notes?.stitch===pal.n.stitch
   const label=same?'Cut from the same cloth':title
   const day=g.day,prior=album[key]?.last
   function onFull(){
      // They still met, but another sitting today should be possible.
      if(album[key]?.last===day)album[key].last=prior
   }
   if(g.photos?.capture({id:'trio-'+key,name:label,pts:same?53:36,party:[host.n.id,pal.n.id],onFull})===false)return false
   const page=album[key]??={first:g.day}
   page.last=g.day;page.same=!!same
   const trio=pal.memory.with??={}
   trio[host.id]=g.day
   const other=host.memory.with??={}
   other[pal.id]=g.day
   if(!pal.memory.events.trio)ctx.remember(pal.id,'trio')
   if(same&&!g.profile.stamps['social.colours'])notes.matching=true
   g.save?.()
   return true
 }
 function before(){
   if(notes.matching&&!g.activity&&!g.profile.stamps['social.colours']&&(!g.receipt||g.time>g.receipt.until)){
     notes.matching=false
     g.award('social',49,0,'Cut from the same cloth','social.colours')
   }
   if(!pending)return
   const {host,pal,first}=pending,t=g.time-first
   if(g.activity||t>5.1||!current(pal,host)||host.n.action?.label!=='Group photo'){
      pending=null;return
   }
   if(t>1.637&&!pending.spoken){
     say(pal,pending.response,3.478,false)
     pose(pal,'laugh',1.71)
     pending.spoken=true
   }
 }
 return {before,opportunity,dialogue,album,get photo(){return photo}}
}
