// The little collection carried between the co-op, the dorms and the library.
import * as T from '../vendor/three.module.js'
import {clamp,smooth,mix,rng} from '../shore.js'
import {sceneKit,choice,labels,disc,wire,ink,gold,brick,sky,oat,wood} from './set.js'
import {loon} from '../insignia.js'
const {min,max,atan,abs,PI,sin,cos,hypot,round,sqrt}=Math
export const bindings=[brick,ink,'#203560','#b24828','#746136','#7d3743','#285755']
export const loanBooks=[
 {name:'Downhill Both Ways',by:'Estelle Laurent',skill:'speed',place:'archives',perk:'Ride 6% faster',line:'Rule one of cycling on a hill. Never lend your bike to someone with a downhill class.'},
 {name:'The Long Way Home',by:'Taylor Ritchie',skill:'sprint',place:'flock',perk:'Run 12% faster',line:'I took an hour off my best time to the ferry and spent all of it sitting by the water.'},
 {name:'Briefly a Bird',by:'Minh Ho',skill:'jump',place:'nook',perk:'Jump 10% higher',line:'It’s the oldest trick in the book. Miss the ground. A good pair of socks helps.'},
 {name:'In Praise of Mud',by:'Avery Okafor',skill:'grip',place:'cottage4',perk:'18% more grip',line:'Every clean pair of shoes is a Sunday afternoon badly wasted. Love, Gran.'}
]
export const minutes=[
 ['bell',1902,'Just a minute','We paid for the clock a minute at a time. I bought 4:03. That was when she’d be coming out of Wren.','Check the red chairs on the quad.',-23.1,6.1,'I married her in May.'],
 ['archives',1913,'High water','For three days the waves carried the pier across the harbour, board by yellow board.','Out by the chairs at Small Hours.',10,363,'We built it back a foot higher.'],
 ['union',1973,'Loan no. 001','Red bike. Bent bell. Stout basket. Due back Wednesday. I didn’t say which Wednesday.','Try the cycle share by the Glasshouse.',-7,-117,'Still a little air in the tyres.'],
 ['harvey',1936,'House lights','On opening night a gull came in through the roof. We took the hint and wrote the bird a part.','Check the path behind the Huntsman.',66,-4,'Seven encores. One missing chip.'],
 ['gannet',1976,'Our first air','Broadcast from a telephone exchange on a borrowed desk. I asked the whole island out to dance.','On the path to the Bandstand.',283,230,'One person came. All it took.'],
 ['cottage11',1996,'Field test','They made the island car-free for one month. Today we held the vote to extend the trial.','Under the apples. Near a red chair.',-245,201,'All in favour. One goose abstained.'],
 ['runes',1878,'First light','We lit the lamp on North Head in a cloud of flies. No ships for six days. Very popular with the moths.','The foot of North Light.',41,-518,'On day seven, the mail came.']
]
export function body(c,str,x,y,width,height=51,font='41px Barlow',color=ink){
 c.font=font
 const words=str.split(' ')
 let row=''
 for(const w of words){
   const trial=row?row+' '+w:w
   if(c.measureText(trial).width>width&&row){
     labels(c,row,x,y,font,color,width,'left');row=w;y+=height
   }else row=trial
 }
 if(row)labels(c,row,x,y,font,color,width,'left')
 return y+height
}
export function edges(c,n,mark,head,color){
 c.fillStyle='#ffefc8';c.fillRect(0,0,680,896)
 const rand=rng('proof-'+n)
 for(let j=0;j<3300;j++){
  c.fillStyle=j%3?'rgba(134,71,28,.086)':'rgba(245,181,127,.22)'
  c.fillRect(rand()*680,rand()*896,.4+rand()*5,rand()*2.1)
 }
 const grad=c.createLinearGradient(0,0,114,0)
 grad.addColorStop(0,'#94633877');grad.addColorStop(.32,'#edc79e58');grad.addColorStop(1,'#ffe7bd00')
 c.fillStyle=grad;c.fillRect(0,0,126,896)
 c.fillStyle=color;c.fillRect(46,40,588,67)
 labels(c,mark,340,74,'32px Graduate',oat,543)
 labels(c,head,343,164,'69px Yellowtail',color,559)
}
export function relief(c,x,y,w,h,n=0){
 // Linocut campus scenes printed with three inks, landscape and shoreline.
 c.save();c.translate(x,y);c.scale(w/572,h/211)
 const color=bindings[n%bindings.length]
 const rand=rng('linocut'+n)
 const dark=ink
 const skycolors=['#ef9450','#80c5b8','#f7c641','#edaa5a','#91bcc2','#dba489','#6ca9a8']
 c.fillStyle=skycolors[n%7];c.fillRect(0,0,572,211)
 const sun=184+181*sin(n*23)
 disc(c,sun,84,56,oat)
 for(let i=0;i<18;i++){
  const a=rand()*572,b=rand()*82
  c.fillStyle='#fff2ce83';c.fillRect(a,b,min(572-a,rand()*60),2+rand()*4)
 }
 for(let j=0;j<3;j++){
   c.fillStyle=[color,'#2c625a',dark][j]
   c.beginPath();c.moveTo(0,181)
   for(let i=0;i<=572;i+=4){
      const t=i*.017
      c.lineTo(i,101+j*31+9*sin(2*t+n)+15*cos(t*1.08+j)+3*rand()-13*abs(sin(t+n)))
   }
   c.lineTo(572,181);c.closePath();c.fill()
 }
 for(let i=0;i<55;i++){
  const x=13+rand()*547,y=181-rand()*31,h=15+rand()*min(119,abs(x-280)*.51)
  c.beginPath();c.moveTo(x,y-h);c.lineTo(x+11,y);c.lineTo(x-12,y);c.closePath()
  c.fillStyle=dark;c.fill()
 }
 c.fillStyle='#4f9289';c.fillRect(0,181,572,30)
 for(let j=0;j<18;j++)wire(c,25+j*28,183+6*(j%5),49+j*28,183+6*(j%5),2,oat)
 if(n===6||n===0||n===3){
   const x=n===0?392:218,h=n===3?99:123
   c.fillStyle=oat;c.fillRect(x,167-h,n===0?46:31,h)
   c.fillStyle=color;c.fillRect(x+17,167-h,14,h)
   c.fillStyle=dark;c.fillRect(x-6,149-h,48,25)
   c.beginPath();c.moveTo(x-6,149-h);c.lineTo(x+17,126-h);c.lineTo(x+43,149-h);c.fill()
   c.fillStyle=gold;c.fillRect(x+6,153-h,21,15)
   if(n===0){disc(c,x+23,198-h,15,ink);disc(c,x+23,198-h,11,oat);wire(c,x+23,198-h,x+23,190-h,3,ink)}
 }else loon(c,292,170,1.42,ink)
 c.restore()
}
export function folio(ctx,name,accent){
 const {g,c,s,camera}=ctx
 const k=sceneKit(g,s,{x:s.x,y:s.y+1.46,z:s.z})
 k.group.position.x+=sin(s.yaw)*.37;k.group.position.z-=cos(s.yaw)*.37
 const cover=k.box(-.006,.004,-.026,.562,.746,.033,accent)
 k.box(-.276,0,.002,.034,.748,.087,accent)
 k.box(.008,0,0,.514,.702,.049,'#dbcba8')
 const f=k.face(.008,.001,.026,.518,.703,680,896)
 const string=k.box(.154,-.357,.008,.031,.071,.006,brick)
 string.rotation.z=.104
 let turned=-100
 function draw(fn){
   f.draw(fn)
   turned=g.time
 }
 function view(){
   const angle=.254,offset=.977
   const h=max(c.aspect<=1?1.31:.984,.655/(c.aspect*(c.aspect>1?.548:.958)))
   const v=smooth(0,.32,g.time-turned)
   k.group.rotation.order='YXZ';k.group.rotation.x=-angle
   k.group.rotation.z=-.008+.081*(1-v)+.004*sin(g.time*2.1)
   const p=k.spot(0,.002,0)
   camera(k.spot(0,offset*sin(angle),offset*cos(angle)),p,atan(h/(2*offset))*360/PI,c.aspect<=1?.111:.014)
 }
 ctx.a.work=k.group
 k.group.name=name
 return {draw,camera:view,dispose:k.dispose,k}
}
export function book(ctx){
 const {g,s,a,finish}=ctx
 const {profile:pr}=g
 const held=pr.notes.book
 let n=loanBooks.findIndex(v=>v.place===s.building)
 if(n<0)n=0
 const item=loanBooks[n]
 const fol=folio(ctx,item.name,bindings[(n+1)%7])
 let inside=false,took=false
 function draw(){
   fol.draw(c=>{
     const color=bindings[(n+1)%7],loaned=pr.notes.book===item.place
     edges(c,n,'WREN   •   LENDING LIBRARY',item.name,color)
     relief(c,50,222,580,207,n+2)
     labels(c,item.by,340,474,'39px Graduate',color,566)
     if(inside)body(c,item.line,72,551,540,52,'39px Barlow',ink)
     else {
      labels(c,item.perk,340,610,'55px Alfa',ink,528)
      labels(c,'while this is in your pack',340,677,'37px Barlow',ink)
     }
     c.save();c.translate(340,809);c.rotate(-.063)
     c.strokeStyle=brick;c.lineWidth=6;c.strokeRect(-227,-41,454,82)
     labels(c,loaned?'ON LOAN':took?'RETURNED':'AVAILABLE',0,0,'41px Graduate',brick,413)
     c.restore()
   })
 }
 draw()
 const run=()=>{
   const have=pr.notes.book===item.place
   pr.notes.book=have?null:item.place;took=true
   g.wardrobe();g.save();g.sound('stamp')
   g.notice(have?'Thanks, bud.':item.perk+' · in your pack')
   draw();finish(1.05)
 }
 function flip(){inside=!inside;g.sound('page');draw()}
 return {...fol,controls(){return [
   choice(held===item.place?'Return':held?'Swap':'Borrow','book',run),
   choice(inside?'Cover':'Read','arrow',flip)]}}
}
export function journal(ctx){
 const {g,s,finish}=ctx
 const n=minutes.findIndex(v=>v[0]===s.building)
 const [id,year,headline,words,clue,x,z,note]=minutes[n]
 const fol=folio(ctx,headline,bindings[n%7])
 const found=g.profile.stamps['minute.'+id]
 let back=false
 function draw(){
   fol.draw(c=>{
    edges(c,n,'BELLWETHER     •     '+year,headline,bindings[n%7])
    relief(c,54,215,572,191,n)
    if(!back){
      const y=body(c,words,65,473,551,48,'40px Barlow')
      wire(c,64,max(717,y),615,max(717,y),3,'#c1884a')
      body(c,found?note:clue,68,max(752,y+32),546,51,'42px Yellowtail',brick)
    }else{
      body(c,'Jubilee was paid for in minutes. Seven alumni left their own on little clocks around the island.',66,476,553,51)
      const count=minutes.filter(v=>g.profile.stamps['minute.'+v[0]]).length
      for(let j=0;j<7;j++)disc(c,112+j*76,786,22,g.profile.stamps['minute.'+minutes[j][0]]?brick:'#d4bda0')
      labels(c,count+'   /   7   MINUTES FOUND',339,851,'25px Graduate',ink)
    }
   })
 }
 draw();g.profile.notes['minutes.'+id]=true
 function follow(){
   const m=g.clubs.marks[n]
   if(!found){g.navigate(m);g.notice(clue,4)}
   else g.sound('page')
   finish(.36)
 }
 return {...fol,controls(){return [
   choice(found?'Close':'Find the clock',found?'book':'map',follow),
   choice(back?'Story':'Overleaf','arrow',()=>{back=!back;draw();g.sound('page')})
 ]}}
}

// A real clock face set into a cedar post, each minute farther afield.
// A letter points to it, but nothing prevents finding all of them by chance.
export function lostMinutes(g){
 const w=g.world,{stamps}=g.profile,p=g.player
 const marks=minutes.map(([id,year,headline,words,clue,u,v,note],n)=>{
   let x=u,z=v,low=Infinity
   for(let i=0;i<128;i++){
     const r=sqrt(i)*.59,a=2.39996*i
     const X=u+sin(a)*r,Z=v+cos(a)*r
     if(w.indoor(X,Z)||w.height(X,Z)<.42||!w.clear(X,Z,1.09))continue
     // Red chairs were paired for their views. Preserve both the
     // sightline beyond each partner and the camera behind the seat.
     if(w.seats?.some(s=>{
       const dx=X-s.x,dz=Z-s.z,d=dx*dx+dz*dz
       if(d>121)return false
       if(d<10.89)return true
       const along=dx*sin(s.yaw)-dz*cos(s.yaw)
       const side=abs(dx*cos(s.yaw)+dz*sin(s.yaw))
       return along>0?side<.93+along*.74:along>-5.9&&side<1.85
     }))continue
     if(g.bikes?.racks?.some(r=>hypot(X-r.state.x,Z-r.state.z)<1.87))continue
     const over=max(0,1.12-w.path(X,Z))
     const cost=r+over*7
     if(cost<low){x=X;z=Z;low=cost}
   }
   const y=w.height(x,z),key='minute.'+id
   const st={x,y,z,yaw:0,id:key,name:headline,icon:'clock'}
   const k=sceneKit(g,st)
   k.group.name='Minute · '+year
   const {box,coin,round,paint}=k
   const face=coin(0,1.12,0,.345,.166,wood)
   face.rotation.x=PI*.5
   const post=box(0,.473,0,.197,1.408,.162,wood)
   const cap=coin(0,.658,0,.14,.078,gold)
   for(const side of [-1,1]){
     const q=k.face(0,1.12,.084*side,.684,.684,192,192,false,true)
     q.obj.rotation.y=side>0?0:PI
     q.draw(c=>{
       disc(c,96,96,95,gold);disc(c,96,96,90,wood)
       disc(c,96,96,85,ink);disc(c,96,96,78,oat)
       for(let i=0;i<12;i++)disc(c,96+sin(PI*i/6)*69,96-cos(PI*i/6)*69,4,ink)
       wire(c,96,96,96+sin(n*PI/6)*42,96-cos(n*PI/6)*42,8,brick)
       wire(c,96,96,133,57,5,ink)
       labels(c,String(year),96,133,'22px Graduate',ink,91);disc(c,96,96,6,gold)
     })
   }
   const pearl=round(0,1.473,0,.064,.084,.064,paint(gold,true))
   k.group.rotation.y=Math.atan2(-x,-z)
   let read=false
   function visit(){
     if(stamps[key]){g.notice(note,4);g.sound('page');return}
     g.award('hike',24,0,headline,key)
     g.notice(note,4.6)
     if(marks.every(m=>stamps[m.id])){
       g.notice('Seven minutes · pocket watch in your pack',5)
       g.profile.notes.overtime=true
       g.save()
     }
   }
   function offer(){
     if(hypot(p.x-x,p.z-z)>2.75)return
     g.offer({...st,y:y+1.24,r:2.74,priority:stamps[key]?4:20+Math.max(0,1-hypot(p.x-x,p.z-z))*2,label:stamps[key]?String(year):'Read the minute',run:visit})
   }
   function update(){
     const eye=g.camera.position
     k.group.visible=abs(eye.x-x)<82&&abs(eye.z-z)<82
     if(!k.group.visible)return
     pearl.position.y=1.486+.039*sin(g.time*2.3+n)
     if(!read&&stamps[key]){read=true;pearl.material=paint('#6ed8c8');post.material=paint(ink);cap.material=paint(ink)}
     if(!read&&abs(x-p.x)+abs(z-p.z)<16&&cos(g.time*4+n)>.995&&!st.shine){
       g.fx('stars',x,y+1.62,z);st.shine=g.time
     }
     if(st.shine&&g.time-st.shine>3)st.shine=0
   }
   return {...st,year,note,clue,info:words,update,offer}
 })
 return marks
}
