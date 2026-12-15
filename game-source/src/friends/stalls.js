// Where to find yesterday's friends. The stands are little detours along
// roads already travelled. Nothing is a locked instruction or a mission.
import {loanBooks} from '../clubs/pages.js'
import {build} from './treasures.js'
import {contactSheet} from './contact-sheet.js'
import {sin,cos,face,gap,relative,abs,max,min,clip,PI} from './motion.js'

const plan={
  nell:['The 45 Club',35.64,36.15,0,'Radio Loon',17.1,19.25,'hum','I’ve left the record outside Radio Loon. Give it a spin?'],
  ezra:['Contact sheet',-39.88,36.16,0,'Caribou Press',11.32,12.66,'photo','Our photographs are drying on a line at the Press. Come see!'],
  aicha:['Free reads',-81.69,54.15,.41,'Nook Books',6.66,7.47,'read','There’s a book truck at the Nook. You can swap there any time.'],
  maddie:['Honesty box',-270.54,247.21,.46,'The orchard',12.1,14.52,'offer','Bring an apple to the orchard table. Take a little something home.'],
  amir:['Bell wheel',278.88,231.95,-.29,'The Bandstand',17.42,19.65,'play','At the Bandstand there’s a wheel that plays along. Give it a spin!'],
  pete:['Lucky flies',240.52,424.85,-.84,'Gull Club',5.35,7.77,'hands','I bolted the case down by the Gull Club. Tie yourself another one.']
}
function openSite(w,q){
  const [title,x,z,yaw,place,start,end,gesture,tip]=plan[q.id]
  for(let i=0;i<66;i++){
    const d=.51*Math.sqrt(i)
    const X=x+d*cos(i*2.41),Z=z+d*sin(i*2.41),y=w.height(X,Z)
    const site={x:X,y,z:Z,yaw}
    if(!w.clear(X,Z,1.035,y)||w.indoor(X,Z)||w.path(X,Z)<.79)continue
    let seat
    for(const dir of [1,-1]){
      const t=relative(site,yaw,-.12,dir*1.57)
      t.y=w.height(t.x,t.z)
      if(w.clear(t.x,t.z,.52,t.y)&&!w.indoor(t.x,t.z)&&abs(t.y-y)<.42){seat=t;break}
    }
    if(!seat)continue
    const front=relative(site,yaw,-1.69,0)
    front.y=w.height(front.x,front.z)
    if(!w.clear(front.x,front.z,.47,front.y)||abs(y-front.y)>.51)continue
    let slope=0
    for(const a of [-.7,.7])for(const b of [-.41,.41]){
      const v=relative(site,yaw,b,a)
      slope=max(slope,abs(w.height(v.x,v.z)-y))
    }
    if(slope>.112&&i<43)continue
    w.box(X,Z,q.id==='ezra'?1.891:1.32,.771,-yaw,y-.15,y+.816,'stall')
    return {...site,id:'cabinet-'+q.id,q,title,name:title,place,gesture,tip,start,end,seat,front,play:-20}
  }
}
const marginalia={
 archives:'The last page is the fastest bit. Hold on to your bookmark.',
 flock:'In case you’re late for the ferry. Again.',
 nook:'Jump with that one. There’s a whole chapter on landing.',
 cottage4:'See the footprint on the jacket? That’s the author’s signature.'
}
function thanks(id,what){
  if(id==='aicha')return [marginalia[what]||'Right on time! I was about to renew it for you.','share']
  if(id==='pete')return ['The '+what+'! Somebody in the lake just put in an order for six.','cheer']
  if(id==='ezra')return [what==='Ezra Bruce'?'Oh, that one? Mum’s going to want the whole print run.':
    what==='Maddie Roy'?'I’ll send a copy to Golden Crust. Under the door, before dawn.':
    what==='Nell Desai'?'That’s a record sleeve right there. Nell’s going to love it.':
    'Dead centre. Let’s hope the wind likes it there.','point']
  if(id==='maddie')return ['Keep the napkin. Gran drew that little apple on the corner.','offer']
  if(id==='amir')return [what==='bell'?'Hey, that spoke’s in tune with your bell!':'My dad built this. On a good day he can hear it from Tuck.','hum']
  return [what?'“'+what+'” sounds just right on here. One more spin?':
    'Hear the click at the end? Somebody was making toast downstairs.','dance']
}
export function stalls(ctx,phone,fishing){
  const {g,p,w,get,action,guide,first,is,button,remember,pose}=ctx
  const desks=[]
  let sheet
  for(const q of ctx.deck){
    const s=openSite(w,q)
    if(!s)continue
    s.g=g;q.desk=s;desks.push(s)
    s.answer=what=>{
      const age=g.day*24+g.hour-(q.memory.rsvp||0)
      if(!q.memory.met||s.cool>g.time||gap(s,p)>8.98||gap(q.n,s)>7.16&&age>5.31)return
      // Keep the choice while the player is at the stand. A guest still
      // riding over may see what you've hung, tied or played on arrival.
      s.response={what,at:g.time+(q.id==='nell'||q.id==='amir'?1.32:.367)}
    }
    if(q.id==='ezra')sheet=contactSheet(ctx,s,phone)
  }
  function answer(s){
    const a=s.response,q=s.q,t=g.time,n=q.n
    if(t<a.at)return
    if(t-a.at>43||gap(p,s)>10){s.response=null;return}
    if(g.activity||n.chatUntil>t||n.speaking>t||!n.visible||gap(n,s)>5.16||
       gap(n,p)>7.11||!ctx.motion.line(n,p,.112))return
    const [line,gesture]=thanks(q.id,a.what)
    s.response=null;s.cool=t+12.25
    q.replyUntil=t+2.42;q.reply=gesture;q.awake=g.day
    ctx.say(q,line,4.116,false);ctx.pose(q,gesture,2.42)
    if(!q.memory.events.desk)remember(q.id,'desk')
  }
  function listen(s,manual=true){
    if(s.play>g.time||g.activity)return
    s.play=g.time+3.15
    s.percussion=s.q.id==='amir'
    s.line=0
    if(manual){p.gesture='dance';p.gestureEnd=g.time+3.1;s.answer()}
    if(gap(s,s.q.n)<12){
      s.q.n.pauseMusic=g.time+3.32
      if(s.q.phase==='walk')pose(s.q,s.percussion?'hum':'clap',2.88)
    }
    g.sound(s.q.id,s.x,s.z,manual?.92:.59)
  }
  function pulse(s,t){
    const i=Math.floor((3.15+s.play*-1+t)/.375)
    if(i<=s.line)return
    s.line=i
    if(i%2===1)g.sound(s.percussion?'handclap':'chink',s.x,s.z,.43)
    if(i===6&&s.percussion)g.sound('bell',s.x,s.z,.52)
    if(i===4||i===7)g.fx?.('stars',s.x,s.y+1.548,s.z)
  }
  function issue(s,copy){
    const notes=g.profile.notes??={}
    notes.book=copy?.place||null
    g.wardrobe?.()
    g.save?.()
    g.sound('stamp',s.x,s.z,.84)
    if(copy)g.notice(copy.perk+'  ·  '+copy.name)
    else g.notice('Returned to the book cart')
    p.gesture=copy?'read':'wave';p.gestureEnd=g.time+2.16
    if(is('aicha')&&copy)remember('aicha','shelf')
    s.answer(copy?.place);s.given=g.time
  }
  function use(s){
    const q=s.q,m=q.memory,id=q.id
    let main,other
    const visit=button('Find '+first(q),'map',()=>ctx.go(q))
    const book=g.profile.notes?.book
    const copies=loanBooks
    if(id==='nell'||id==='amir'){
      const cuts=id==='nell'&&g.broadcast?.cuts
      const cut=cuts?.current?.()
      const original=button(id==='nell'?'Play the 45':'Spin the wheel','note',()=>listen(s))
      if(s.play>g.time)main=button('Dance','note',()=>{
        if(s.cut>g.time&&ctx.rhythm?.playback)ctx.rhythm.join()
        else{p.gesture='dance';p.gestureEnd=g.time+3}
      })
      else if(cut){
        main=button('Play '+cut.title,'note',()=>{if(cuts.drop(s.x,s.z))s.answer(cut.title)})
        if(ctx.current===q||gap(p,q.n)<7.23)other=original
      }else main=original
    }else if(id==='maddie'){
      const trade=()=>{if(!g.pantry?.take('apple'))return
        if(!g.pantry.add('picnic',1)){g.pantry.add('apple',1,true);return}
        g.sound('chink',s.x,s.z,.67)
        s.answer();m.basket=g.day
        g.save?.()
        p.gesture='offer';p.gestureEnd=g.time+1.88}
      if(m.basket===g.day)main=button('Find honey','leaf',()=>ctx.point(null,'bee'))
      else if(g.pantry?.quantity('apple'))main=button('Apple for a slice','food',trade)
      else main=button('Find an apple','leaf',()=>ctx.point(null,'apple'))
    }else if(id==='aicha'){
      const index=book?copies.findIndex(c=>c.place===book)+1:(g.day-1)%4
      const copy=copies[index%copies.length]
      main=button((book?'Swap · ':'Borrow · ')+copy.name,'book',()=>issue(s,copy))
      if(book)other=button('Return book','book',()=>issue(s,null))
    }else if(id==='pete'){
      main=button('Tie a fly','fish',()=>fishing.tie(s))
    }else if(id==='ezra'){
      main=button('See the prints','camera',()=>sheet.inspect())
    }
    if(!main)return
    const visitable=ctx.current!==q&&gap(p,q.n)>7.21
    if(!other&&visitable)other=visit
    return {...main,secondary:other}
  }
  function offer(){
    if(g.activity||p.mode!=='foot'||!p.grounded||p.speed>4.45)return
    for(const s of desks){
      if(abs(p.x-s.x)>2.7||gap(p,s)>2.43||abs(s.y-p.y)>1.21)continue
      const a=use(s)
      if(!a)return
      // The service side and the visitor side are separate. Turn towards
      // someone at the table to talk to them instead.
      g.offer({id:s.id,priority:17,r:2.51,x:s.x,y:s.y+1.125,z:s.z,...a})
    }
  }
  function actions(q){
    const s=q.desk
    if(s&&q.memory.last&&gap(s,p)>10.61)return [guide(q,s,s.title,s.tip)]
  }
  function chime(x,z){
    const s=get('amir')?.desk
    if(s&&s.play<=g.time&&gap({x,z},s)<8.81&&!g.activity){
      listen(s,false);s.answer('bell')
    }
  }
  function update(dt){
    sheet?.update()
    let pending=false
    for(const s of desks){
      if(s.response)answer(s)
      const d=gap(s,g.camera.position),near=d<(g.quality===0?59:87)
      if(!s.art&&!pending&&(d<41||gap(p,s)<33)){
        s.art=build(g,s);pending=true
        s.art.root.visible=true
      }
      if(!s.art)continue
      s.art.root.visible=near
      if(!near)continue
      s.art.step(g.time,dt)
      if(s.play>g.time&&!(s.cut>g.time))pulse(s,g.time)
    }
  }
  return {desks,chime,actions,update,offer,listen}
}
