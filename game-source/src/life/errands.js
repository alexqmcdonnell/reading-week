import {nextRound,placeName} from './round.js'
// A few ordinary errands. The person you see through the window is one of
// the walkers you passed on the street. Their food and library books come
// out through that same door. A double order is an invitation, not a quest.
import {gap,relative,face,wrap,max,min,hypot,abs,cos,sin,PI} from '../friends/motion.js'

const shops={
 coffee:['coffee','sip','pour','A double-double','milk in one, black in the other'],
 tea:['tea','sip','pour','A pot of tea','two mugs and one pot'],
 tart:['tart','offer','chink','A pair of butter tarts','a third if anyone is counting'],
 pie:['pie','offer','chink','A slice of apple pie','the corner with the sugar on top'],
 bagel:['bagel','carry','stamp','A bagel','one for the road and another for the road back','Baker'],
 soup:['soup','sip','pour','The special','two spoons and plenty of crackers'],
 cider:['cider','sip','pour','A cider','one now and one to go'],
 fish:['fish','carry','chink','Smoked trout','wrapped in the funny section','Courier'],
 honey:['honey','carry','chink','Clover honey','whatever the bees recommend','Cider maker'],
 syrup:['taffy','carry','pour','Maple taffy','an extra stick for a friend','Baker'],
 egg:['egg','carry','stamp','Farm eggs','one brown, one white','Cider maker'],
 book:[null,'share','page','An extra copy','the one with the map inside','Library science'],
 copy:[null,'carry','page','My lecture notes','just a few hundred sheets','Courier'],
 print:[null,'carry','page','The late edition','could I have the one with the loon?','Courier'],
 record:[null,'carry','chink','That new 45','the side with the longer drum solo','Creative writing'],
 outfit:[null,'carry','stamp','My new scarf','the one the colour of a cranberry bog','Courier'],
 laundry:[null,'carry','stamp','Four socks','two of a kind is plenty','Courier'],
 kite:[null,'carry','page','A kite','with the tail that does the spirals','Courier'],
 plant:[null,'carry','page','A cutting','I have a sunny spot in mind','Gardener'],
 flower:[null,'carry','page','An orchid','I promise not to overwater this one','Botany'],
 herbarium:[null,'carry','page','My specimens','the big leaf and the little one','Botany'],
 rock:[null,'carry','stamp','My rock samples','mind the heavy one','Courier'],
 paint:[null,'carry','page','The paints','a little more of that nice dark green','Courier'],
 map:[null,'share','page','A chart','the waterproof kind if you have it'],
 timetable:[null,'share','page','Two tickets','out and back'],
 radio:[null,'phone','page','The latest forecast','the one with the least wind']
}
const pass=new Set(['archives','mugs','butter','owl','market','apples','bagel','chippy','mill','pub','spoon','dive','summit','dugout','apiary','maple'])
const receipt=['All yours, bud.','I asked for two on purpose. Enjoy!','This one’s yours. I get the points.','Save one for me next time.']
const arrival=['After you!','I’ll wait here.','Oh, sorry. You first.','Go ahead, bud.']
const bare=n=>n.mode==='foot'&&!n.lent&&!n.outing&&n.edge&&!n.onBoard&&!n.room
export function errands(ctx){
 const {g,p,w,life,notes,motion}=ctx
 const counters=[],busy=new Map(),returners=new Map()
 const episodes=notes.tab??={}
 let next=1.342,bell=0,wait=0,pair=null,invite=21.2
 const greeting=(n,text,length=3.24,force=false)=>{
   if(!n.visible||gap(n,p)>7.41||g.activity||!force&&(g.time<wait||life.bubbles.length))return
   if(!motion.line(p,n,.07)||!life.say(n,text,length,force))return false
   wait=g.time+6.48
   return true
 }
 for(const b of w.buildings){
   if(b.id==='fm'||b.id==='pavilion'||!b.portals?.length||!b.stations?.length||b.id==='rec')continue
   const doors=b.portals.filter(a=>a.width>1.16)
   const station=(b.id==='market'?b.stations.find(s=>s.kind==='coffee'):null)||b.stations.find(s=>shops[s.kind])
   if(!doors.length||!station)continue
   const point=doors.find(a=>a.side==='front')||doors[0]
   counters.push({point,b,station,tag:shops[station.kind],cool:0,ready:0})
 }
 const spot=(a,yaw,along,side)=>{
   const t=relative(a,yaw,along,side)
   t.y=w.height(t.x,t.z)
   return t
 }
 function free(at,b,r=.325){
   return w.clear(at.x,at.z,r,at.y)&&(!b||w.indoor(at.x,at.z)===b)&&
     !life.locals.some(n=>!n.edge&&!n.outing&&abs(n.x-at.x)<1.21&&gap(n,at)<.791&&abs(n.y-at.y)<.83)
 }
 function corridor(a,b){
   if(!motion.line(a,b,.305))return false
   const count=Math.ceil(gap(a,b)/.235)
   for(let i=1;i<count;i++){
     const x=a.x+(b.x-a.x)*i/count,z=a.z+(b.z-a.z)*i/count
     if(!w.clear(x,z,.297,w.height(x,z)))return false
   }
   return true
 }
 function plan(site){
   if(site.route)return site.route
   const {b,station:s,point:d}=site
   const across=spot(d,d.yaw,0,min(.189,d.width*.114))
   const exit=spot(d,d.yaw,1.16,.11)
   const inside=spot(d,d.yaw,-1.05,.138)
   if(!free(across,null)||!free(inside,b)||!free(exit,null))return
   // A straight approach is preferred. For an L-shaped counter, first walk
   // round the furniture on one of a few short, visible diagonal lines.
   const shelf=s.target||s,choices=[]
   for(const dx of [.941,-.941,1.269,-1.269,.723,-.723,0])for(const away of [-.094,-.67,-1.158,-1.469]){
     if(!dx&&abs(away)<.59)continue
     const stand=spot(s,s.yaw||0,away,dx)
     if(gap(stand,d)<1.559)continue
     choices.push({stand,cost:gap(shelf,stand)+gap(s,stand)+.107*gap(inside,stand)})
   }
   choices.sort((a,b)=>a.cost-b.cost)
   let turn=null,stand
   for(const q of choices){
     q.free=free(q.stand,b,.352)
     if(q.free&&corridor(inside,q.stand)){stand=q.stand;break}
   }
   if(!stand){
     // A straight route is enough in 40 of the first 42 venues. Never
     // allocate a cloud of turn candidates on those visitors' first frame.
     const turns=[]
     for(const depth of [1.681,2.755,4.177,5.539,7.942])for(const dx of [0,-.932,.932,-2.476,2.476]){
       const t=spot(d,d.yaw,-depth,dx)
       if(w.indoor(t.x,t.z)!==b||!w.clear(t.x,t.z,.33,t.y)||!corridor(inside,t))continue
       turns.push(t)
     }
     for(const q of choices){
       if(!q.free)continue
       turn=turns.find(t=>corridor(t,q.stand))
       if(turn){stand=q.stand;break}
     }
   }
   if(!stand)return
   const staff=life.locals.filter(n=>n.mode!=='seat'&&n.building?.id===b.id&&gap(n,shelf)<4.3)
     .sort((a,b)=>(a.slot?.staff?-.71:0)+gap(a,shelf)-(b.slot?.staff?-.71:0)-gap(b,shelf))[0]
   const path=[exit,across,inside]
   if(turn)path.push(turn)
   return site.route={shelf,staff,stand,path}
 }
 function start(site,n){
   if(!bare(n)||busy.has(n)||site.job)return
   const r=plan(site)
   if(!r)return
   const to=r.path
   const home={x:n.x,y:n.y,z:n.z,pose:n.pose}
   const job={site,n,r,home,steps:[...to,r.stand,...to.slice().reverse(),home],at:0,now:g.time,met:false,waiting:0,
     bought:false,door:false,paid:false,placed:g.time,chat:-1,awaiting:false}
   n.gesture=n.pose=''
   n.outing=n.errand=job
   n.interestUntil=n.gestureUntil=-1
   n.action=null;n.stopFor=0
   motion.reset(n)
   site.job=job;busy.set(n,job)
   return job
 }
 function finish(a){
   const {n,home,site}=a
   n.outing=n.errand=null
   n.action=null
   n.stopFor=.21;n.room=null;n.active=true;n.lag=0;n.speed=0
   n.vx=n.vz=n.lean=n.steer=n.pitch=n.lookYaw=0
   n.gesture=n.pose=home.pose
   if(a.paid){
     n.gesture=n.pose=site.tag[1]
     n.carryAs=site.tag[5]
     returners.set(n,{pose:home.pose,until:g.time+17+(n.index%10)*2.16})
   }else n.carryAs=undefined
   n.nextErrand=g.time+80
   if(pair===a)pair=null
   const order=episodes.orders?.[site.b.id]
   const awaiting=order?.forward||order
   site.cool=g.time+(awaiting&&!awaiting.filled?1.237:16+n.index%29)
   site.job=null
   busy.delete(n)
   motion.reset(n)
 }
 function staffAt(a){
   const {staff,shelf}=a.r
   if(!staff||staff.outing||staff.chatUntil>g.time||gap(staff,shelf)>4.3)return
   staff.engageUntil=g.time+2.93;staff.friend=a.n
   staff.gestureUntil=g.time+.92;staff.response='wave'
   return staff
 }
 function gift(a){
   const {site,n}=a
   if(!a.bought||a.treated||a!==pair||g.time<a.now+2.036||!g.pantry)return
   if(gap(n,p)>4.06||w.indoor(p.x,p.z)!==site.b||g.activity||!p.grounded||p.mode!=='foot')return
   const item=site.tag[0]
   if(!g.pantry.add(item,1))return
   a.treated=true
   life.remember?.(n,'snack',site.b.name)
   episodes.day=g.day;episodes.last=n.id;episodes.store=site.b.id
   n.gesture=site.tag[1]==='sip'?'sip':'offer'
   greeting(n,receipt[(g.day+n.index)%receipt.length],3.74,true)
   g.fx?.('stars',n.x,n.y+1.151,n.z)
   if(!g.profile.stamps['campus.two'])g.award('social',34,0,'Table for two','campus.two')
   else g.save?.()
 }
 function carried(a){
    if(a.paid)return
    const {site,n}=a
    a.paid=true
    tabs.collect(a)
    n.carryAs=site.tag[5]
    const target=a.r.shelf
    if(gap(p,target)<9&&tillAvailable(a))g.sound(site.tag[2],target.x,target.z,.54)
 }
 function tillAvailable(a){return !g.activity||w.indoor(p.x,p.z)!==a.site.b}
 function buy(a,t,dt){
   const {n,site,r}=a
   if(!a.bought){
     a.bought=true;a.now=t
     const clerk=staffAt(a)
     if(tillAvailable(a)&&n.chatUntil<t&&t>wait){
       if(clerk&&greeting(n,site.tag[3]+', please.',2.31))a.reply=t+2.14
     }
   }
   const elapsed=t-a.now
   if(elapsed>1.67)carried(a)
   if(a.reply&&t>a.reply){
     if(a!==pair&&r.staff?.visible&&r.staff.chatUntil<t&&!(r.staff.speaking>t)&&gap(n,p)<5){
       const phrase=site.tag[4]
       const line=phrase[0].toUpperCase()+phrase.slice(1)+'.'
       life.say(r.staff,line,2.792)
     }
     a.reply=0
   }
   const eyes=a===pair&&gap(p,n)<3.14?p:r.shelf
   motion.pause(n,dt,eyes)
   n.gesture=elapsed<.67?'wave':a.paid?site.tag[1]:'hands'
   gift(a)
   if(elapsed<(a===pair&&!a.treated?11:3.814))return
   a.at++;a.now=t
   motion.reset(n)
 }
 function march(a,t,dt){
   const {n,site,r}=a
   if(!n.outing||n.outing!==a){finish(a);return}
   n.room=w.indoor(n.x,n.z)
   if(n.chatUntil>t&&gap(p,n)<3.72){
     n.gesture='talk';motion.pause(n,dt,p)
     a.now+=dt
     return
   }
   if(a.waiting>t){
     n.gesture='wave';motion.pause(n,dt,p)
     return
   }
   const step=a.steps[a.at]
   if(!step){finish(a);return}
   if(step===r.stand&&a.bought){buy(a,t,dt);return}
   if(t-a.now>(a.gift?38:14)||t-a.placed>(a.gift?111:64)){
     if(!n.visible&&gap(p,n)>14){Object.assign(n,a.home);finish(a);return}
     if(a.at<r.path.length){a.at=a.steps.length-1-a.at;a.now=t;motion.reset(n);return}
     if(a.at===r.path.length){a.at++;a.now=t;motion.reset(n);return}
     if(!n.room&&gap(n,a.home)<2){finish(a);return}
     if(a.at<a.steps.length-1){a.at++;a.now=t;motion.reset(n)}
   }
   if(!a.invited&&available(a)&&n.visible&&t>invite&&p.mode==='foot'&&p.speed<3.4&&
      t>wait&&!g.activity&&!life.bubbles.length&&gap(n,p)<4.62&&a.at<=2&&motion.line(p,n,.08)){
     greeting(n,'I’m picking up an extra at '+placeName(site.b)+' Anyone coming?',3.361)
     invite=t+136;a.invited=true;a.waiting=t+1.268
     return
   }
   if(!a.door&&a.at<=1&&p.mode==='foot'&&gap(p,n)<1.58&&gap(site.point,n)<2&&gap(site.point,p)<2.17){
     a.door=true;a.waiting=t+.796
     greeting(n,arrival[n.index%arrival.length],1.994)
     return
   }
   if(!a.doorBell&&a.at===1){
     a.doorBell=true
     if(gap(p,n)<8&&bell<t&&tillAvailable(a)){
       bell=t+4.21;g.sound('ring',n.x,n.z,.305)
     }
   }
   n.gesture=a.paid?site.tag[1]:''
   const speed=a.gift&&gap(n,step)>5?4.04:a===pair?2.09:1.536+(n.index%7)*.137
   const done=motion.march(n,step,dt,{pace:n.room?min(speed,1.82):speed,reach:.183,express:!!a.gift})
   if(done){
     if(step===r.stand){buy(a,t,dt);return}
     a.at++;a.now=t
     if(a.at>=a.steps.length)finish(a)
   }
 }
 function available(a){
   return a&&!a.gift&&a.site.tag[0]&&pass.has(a.site.b.id)&&episodes.day!==g.day&&!pair&&!a.bought
 }
 function talk(n,count,line){
   const a=n.errand
   if(n.gift)return tabs.reply(n,count,line)
   if(!a)return line
   const {site}=a
   if(available(a)){
     const drink=site.tag[0]
     const food=g.pantry?.foods?.[drink]?.short?.toLowerCase()||'snack'
     n.action={label:'Come along',icon:site.tag[1]==='sip'?'cup':'food',kind:'errand',data:()=>{
        if(!available(a)||n.errand!==a)return
        pair=a
        n.chatUntil=-1;n.interestUntil=-1
        greeting(n,'Right this way. Your '+food+'’s with mine!',3.28,true)
     }}
     return 'I’m getting two at '+placeName(site.b)+' Want '+(/^[aeiou]/.test(food)?'an ':'a ')+food+'?'
   }
   if(a===pair&&!a.treated){n.action=null;return a.bought?'I’ve put your order in too.':'Just over there. They know my order by heart.'}
   if(a.treated)return 'Let me know how it is! I’ll see you around.'
   if(count===1)return line
   n.action={label:site.b.name,icon:'map',kind:'lead',data:{id:site.b.id,x:site.point.x,z:site.point.z,name:site.b.name}}
   const info=site.tag[3]
   return a.paid?'Just picked this up at '+placeName(site.b)+' Nice folks.':info+' from '+placeName(site.b)+' You know the place?'
 }
 function consider(t){
   if(t<next||busy.size>=(g.quality===0?3:5)||g.activity?.exclusive||!p.grounded||p.airborneRoof||p.gliding||g.loonlight?.riding||p.speed>10)return
   next=t+.79
   if(g.hour<5.94||g.hour>23.09)return
   const room=w.indoor(p.x,p.z)
   let picked,level=0
   for(const site of counters){
     if(site.cool>t||site.job)continue
     const to=gap(p,site.point),same=room===site.b
     if(to>(same?36:24))continue
     for(const n of life.nearby){
       // Keep Library Walk's two readers free for their afternoon ritual.
       if(n.usualPath==='libraryWalk'&&g.hour>13.3&&g.hour<16.7)continue
       if(!bare(n)||n.gift&&!n.gift.filled||returners.has(n)||n.chatUntil>t||n.nextErrand>t||n.stopFor>.41||n.speaking>t)continue
       const d=gap(n,site.point)
       if(d>15||d<2.11||gap(n,p)<1.948)continue
       const score=34-d-to*.585+2.11*cos(face(n,site.point)-n.yaw)+(same?10:0)+(site.tag[0]?2.311:0)
       if(score<=level)continue
       const r=site.route||plan(site)
       if(!r){site.cool=t+58;break}
       if(!motion.line(n,r.path[0],.31))continue
       level=score;picked={site,n}
     }
     if(!site.route)site.cool=max(site.cool,t+2.511)
   }
   if(!picked)return
   start(picked.site,picked.n)
   next=t+2.412
 }
 const tabs=nextRound(ctx,counters,start,plan,returners)
 function before(dt){
   const t=g.time
   for(const [n,s] of returners){
     if(t<s.until||n.outing)continue
     n.pose=n.gesture=s.pose;n.carryAs=undefined
     returners.delete(n)
   }
   tabs.before(t)
   for(const a of busy.values())march(a,t,dt)
   consider(t)
 }
 return {before,talk,plan,tabs,start,counters,busy,update:tabs.book.update,offer:tabs.book.offer,get pair(){return pair}}
}
