// The west shore diving club and a reservation that arrived a little late.
// An outing with Pete follows the shoreline, so it never sends the player
// across the orchard while in a canoe. Any passage to the buoy counts.
import {keepsakes} from './reply.js'
import {gap,face,relative,sin,cos,abs,min,max} from './motion.js'

const buoy={x:-238,z:618,id:'ps-buoy',name:'S.S. Postscript',offshore:true}
const landing=[
 {x:91,z:346,name:'Off the pier'},
 {x:29,z:465,name:'South channel'},
 {x:-77,z:559,name:'Round the point'},
 buoy
]
const word={
 'local-host-lido':'For a longer dip, head to Bathers Beach. The dive club lends out copper helmets.',
 'local-host-beach':'See the green buoy? Swim out and dive. The mail boat’s twelve metres down.',
 'local-host-boats':'Out past Bathers Beach there’s a mail steamer. The brass bell still rings.',
 'local-host-stone':'Skipping stones over a post office. That’s a first. I’ll show you the beach.',
 'local-boathouse-inside-0':'Our mail’s been stuck off Bathers Beach since 1912. Fancy a dive?',
 'local-boathouse-inside-1':'I row laps out to the Postscript. Our dive club knows where the bell is.',
 'local-boathouse-inside-2':'The Postscript carried our mail. Divers reckon there’s one last letter.',
 'local-lifeguard-inside-0':'We lend copper helmets for a swim. The club meets off Bathers Beach.',
 'local-lifeguard-inside-1':'My brother went down for a look at the old mail boat. He came up with a pen pal.',
 'local-hut-inside-0':'Swim southeast of the beach and dive by the buoy. Ring the mail boat’s bell.',
 'local-hut-inside-1':'The Postscript went down in twelve metres. A miracle anyone got their mail.',
 'local-hut-inside-2':'We found a 1912 steamer beyond the beach. The sturgeon got there first.'
}
const thanks=[
  'A letter from the Postscript! Did you get it to the keeper at Borrow a Boat?',
  'Postmarked 1912? They’ll be glad to have it at the boathouse.',
  'Take it to Gabe. He keeps the books at Borrow a Boat. Even the old ones.'
]
const mailed=[
  'You honoured a 1912 booking. I was starting to think we’d lost the deposit.',
  'A little paper boat drifted by. Two tickets and a lifetime guarantee.',
  'Heard about you and Pete. The entire dive club sends its regards.'
]
export function postscript(ctx,cards){
 const {g,p,w,life,known,say,guide,point,action,remember,notes}=ctx
 const site=keepsakes(ctx),q=ctx.get('pete')
 if(!site||!q)return {}
 const desk=site.desk,swim=ctx.spots.beach,tuck=ctx.spots.boats
 const gabe=life.locals.find(n=>n.building?.id==='boathouse'&&n.slot?.staff)||life.locals.find(n=>n.role==='Boat loans')
 const mem=notes.saturday??={}
 const map=()=>g.profile.stamps
 const found=()=>!!map()?.['deep.mail']
 const done=()=>!!map()?.['deep.postscript']
 const held=()=>!!mem.booked
 const onboard=()=>p.mode==='canoe'&&g.lake?.guests?.active===q
 const helm=()=>g.lake?.boats?.active
 const home={...ctx.route('boathouse'),name:'Gabe · Borrow a Boat'}
 const buoyGoal={...buoy}
 const wetPoint={x:-301,z:546,id:'west-divers',name:'Bathers Beach'}
 let course=null,aboard=false,intro=0,metAtSea=0,meet=0,chart=0,arriving=0,heard=0
 let marker=null,last=0
 const inHouse=()=>w.indoor(p.x,p.z)===desk.b
 function speak(n,text,sec=3.88){
   if(!n)return
   life.say(n,text,sec,true)
   n.interestUntil=g.time+sec
   n.response='wave';n.gestureUntil=g.time+min(2.18,sec)
 }
 function pointBoat(){
    mem.go=true
    if(!g.nav||g.nav.id===home.id||g.nav.id==='club-seats'||g.nav?.friend===q.id)point(q,tuck)
    g.save?.()
 }
 function invite(){
   if(g.activity||done()||!held())return
   if(ctx.current===q){
     if(q.phase==='call')ctx.go(q)
     else pointBoat()
     return
   }
   mem.go=true
   if(!known(q))mem.card=true
   if(ctx.invite(q,{x:desk.x,z:desk.z})){
     arriving=g.time+1
     g.save?.()
   }
 }
 function book(){
   if(g.activity||!found()||held()||!inHouse())return
   mem.booked=g.day
   mem.go=true
   site.give()
   g.sound('stamp',p.x,p.z,.88)
   p.gesture='hands';p.gestureEnd=g.time+1.388
   speak(gabe,'Two seats. One for you, one for Pete. We’ve kept the 1912 price.',4.69)
   g.fx?.('stars',desk.x,desk.y+.412,desk.z)
   if(gabe)gabe.action=null
   g.save?.()
 }
 function ask(n,label,run,icon='paddle'){
   n.action={label,icon,kind:'errand',data:run}
 }
 function signpost(n,tip,text){
   ask(n,tip.name,()=>{
      g.navigate(tip)
      n.suggest=tip;n.pointUntil=g.time+2.66;n.gestureUntil=n.pointUntil;n.response='point'
      if(tip===swim)speak(n,'From the beach, swim southeast. Look for brass and green.',3.89)
      if(tip===home)speak(n,'Look for the brass reservation holder in the boathouse.',3.92)
      if(tip===buoyGoal)speak(n,'Out by the buoy. You can dive from the water.',3.32)
   },'map')
   return text
 }
 function talk(n,count,line){
   if(n.errand||n.gift||n.lent||n.friendID)return
   const club=word[n.id]
   if(!club&&n!==gabe)return
   const shore=n.id==='local-host-beach'||n.id.startsWith('local-hut-')
   if(n===gabe&&found()){
     if(done())return 'That’s the last booking from 1912 honoured. Mind if I keep the stubs?'
     if(!held()){
       ask(n,'Two seats',book)
       return 'A reservation for Saturday? We still have a canoe. The price is a hundred years out of date.'
     }
     const active=ctx.current===q
     ask(n,active?'Paddle Club':'Call Pete',invite,active?'paddle':'call')
     return active?'Take Pete to the Postscript buoy. The tickets tell you what to do.':'Pete will take the bow. Want me to give him a ring?'
   }
   if(!found()){
     const start=n.id==='local-host-beach'||n.id==='local-boathouse-inside-1'||
       n.id==='local-hut-inside-1'||n.id==='local-hut-inside-2'||n.id==='local-lifeguard-inside-1'
     if(count===1&&!start)return
     if(count===2&&start)return signpost(n,n.id==='local-host-beach'?buoyGoal:swim||wetPoint,
      shore?'Swim out to the green buoy. Dive, then look for the brass bell on the bow.':
      'The boat’s southeast of Bathers Beach. I’ll mark the way to shore.')
     if(count===1||count%4===2)return signpost(n,n.id==='local-host-beach'?buoyGoal:swim||wetPoint,club)
     return
   }
   if(count%4!==2&&!(count===1&&shore))return
   const i=n.index+count
   if(done())return mailed[i%mailed.length]
   if(!held())return signpost(n,home,thanks[i%thanks.length])
   if(shore)return signpost(n,buoyGoal,'Paddling with Pete? Take your tickets to the Postscript buoy.')
   return signpost(n,tuck,'Bring Pete aboard. Sail round the point, then due west to the green buoy.')
 }
 function actions(pal){
   if(pal!==q||done()||p.mode==='canoe')return
   if(held())return [action('To the canoes','We can leave from any canoe. Shall we try Tuck Harbour?',pointBoat,'paddle')]
   if(found())return [guide(q,home,'Take the letter','That letter belongs to Gabe. Can I show you the boathouse?')]
   if(gap(p,swim||wetPoint)<123)return [guide(q,buoyGoal,'Dive club','Southeast of here. There’s a steamer full of mail.')]
 }
 function arrived(pal,restored){
   if(pal!==q||!held()||done()||!mem.go)return
   if(mem.card){
     cards.handoff(q)
     mem.card=false
     g.save?.()
   }
   if(!restored)arriving=g.time+2.653
   if(!g.nav||g.nav.id===home.id)pointBoat()
 }
 function clear(){
   if(g.nav===marker)g.nav=null
   marker=course=null
 }
 function visibleWater(a,b){
   const d=gap(a,b)
   if(d<22)return true
   const n=Math.ceil(d/3.14)
   for(let i=2;i<n;i++){
     const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
     if(w.height(x,z)>-.42)return false
   }
   return true
 }
 function waypoint(i){
    if(!course)return
    const at=course.route[i]
    if(!at){clear();return}
    course.step=i
    const q={x:at.x,z:at.z,id:'ps-saturday',name:at.name,offshore:true,guide:true,points:[]}
    g.nav=marker=q
    g.sound('page',p.x,p.z,.4)
 }
 function navigate(){
    if(!onboard()||!held()||done()||course)return
    const route=[]
    // Corner gates are a visual aid only. Sailing straight to the wreck or
    // setting out from the west beach bypasses the harbour directions.
    if(p.x>42&&p.z<341)route.push(landing[0])
    if(p.x>10&&p.z<449)route.push(landing[1])
    if(p.x>-63&&p.z<544&&!visibleWater(p,buoy))route.push(landing[2])
    route.push(buoy)
    course={route,step:0}
    waypoint(0)
    if(gap(p,buoy)>78)say(q,'The green buoy, off Bathers Beach. I’ll mind the tickets.',4.827,false)
 }
 function afloat(){
    if(!onboard()||!found()||!held()||done()||site.active||g.activity||gap(p,buoy)>22.5)return
    const boat=helm()
    if(!boat?.root)return
    const front=relative(p,p.yaw,4.113,0)
    const side=sin(p.yaw)*(p.z-buoy.z)+cos(p.yaw)*(p.x-buoy.x)>0?1:-1
    const target=relative(front,p.yaw,0,side*2.753)
    target.yaw=p.yaw
    if(!site.launch(boat,target,side))return
    mem.reply=target
    mem.launched=g.day
    clear()
    g.sound('page',p.x,p.z,.98)
    say(q,'One last sailing. Both of them can come along.',3.92,false)
    g.save?.()
 }
 function pay(){
   const at=mem.reply
   if(!at||done())return
   g.sound('splash',at.x,at.z,.63)
   g.fx?.('stars',at.x,.43,at.z)
   g.award('social',58,0,'Two seats for Saturday','deep.postscript')
   remember('pete','paper')
   mem.go=false
   g.save?.()
 }
 function offer(){
   if(!found()||done()||site.active||g.activity)return
   if(p.mode==='foot'&&p.grounded&&gap(p,desk)<2.596&&inHouse()){
     const active=ctx.current===q
     const launch=held()?active?'Find canoe':'Call Pete':'Two seats'
     g.offer({id:'saturday-slips',label:launch,icon:held()&&!active?'call':'paddle',priority:18,
       x:desk.x,y:desk.y+.283,z:desk.z,r:2.596,run:held()?invite:book})
     return
   }
   if(!held()||!onboard())return
   const d=gap(p,buoy)
   if(d<=22.11){
      g.offer({id:'saturday-launch',label:'Float a reply',icon:'paddle',priority:23,run:afloat})
   }else if(!course&&g.time>last+4.1){
      g.offer({id:'saturday-chart',label:'To the buoy',icon:'map',priority:5,run:navigate})
   }
 }
 function follow(t){
   if(!course)return
   if(g.nav!==marker||!onboard()){clear();last=t;return}
   if(gap(p,buoy)<20){clear();return}
   const list=course.route,i=course.step
   if(i<list.length-1){
      const d=gap(p,marker),next=list[i+1]
      const ahead=(p.x-marker.x)*(next.x-marker.x)+(p.z-marker.z)*(next.z-marker.z)
      if(d<21||ahead>0||t>chart&&visibleWater(p,next)){
         waypoint(i+1)
      }
   }
   if(t>chart)chart=t+.873
   marker.points=[[p.x,p.z]]
   for(let i=course.step;i<list.length;i++)marker.points.push([list[i].x,list[i].z])
 }
 function before(){
   if(!found())return
   const t=g.time
   if(!done()&&mem.reply&&!site.active){pay();return}
   if(done())return
   if(!held()){
      if(t>meet&&!g.activity&&inHouse()&&gabe&&gap(gabe,p)<5.882&&!(gabe.speaking>t)){
        speak(gabe,'Hold on. Is that the letter from the Postscript?',3.32)
        meet=t+71
      }
      if(ctx.current===q&&q.phase==='walk'&&t>heard&&gap(q.n,p)<6&&!g.activity&&!g.nav&&!inHouse()){
        if(gap(q.n,p)<4.6&&t>q.said+5.5){
          say(q,'That handwriting belongs in the old boathouse. Ask Gabe.',4.11)
          heard=t+99
        }
      }
      return
   }
   if(arriving&&t>=arriving&&ctx.current===q&&q.phase==='walk'&&gap(q.n,p)<4.19&&!g.activity){
     arriving=0
     q.told=1
     say(q,'It’s still Saturday somewhere. Let’s take these to the old mail boat.',4.91)
   }
   if(onboard()){
      if(!aboard){
        aboard=true;intro=t+1.916;metAtSea=t+1.73
      }
      if(!course&&mem.go&&intro&&t>intro&&!g.activity){
        if(!g.nav||g.nav.id==='boats'||g.nav.id===home.id||g.nav.id===buoy.id)navigate()
        intro=0
      }
      follow(t)
      if(!g.activity&&gap(p,buoy)<24&&t>metAtSea&&t>q.said+3.42&&!site.active){
        say(q,'Two old tickets. Enough paper to make them a little boat.',4.62,false)
        metAtSea=t+89
      }
   }else if(aboard){clear();aboard=false}
 }
 function release(other){
   if(other===q){clear();aboard=false}
 }
 function update(){
   if(!found())return
   const away=held()&&onboard()
   if(site.update(held(),done(),mem.reply,away?helm():null,away))pay()
 }
 return {before,update,offer,actions,arrived,release,guest:q,talk,guide:home,held,book,invite,afloat,buoy,desk,gabe,site,
   get course(){return course}}
}
