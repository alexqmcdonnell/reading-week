// Radio Loon and the Bandstand share a little tape library. A hook
// recorded on foot can turn up in the quad days later.
import {local,offset,clamp} from './shore.js'
import {layout,pads,dance,sides} from './music/layout.js'
import {postcard,records} from './music/requests.js'
import {studios} from './music/interiors.js'
import {theatre} from './music/theatre.js'
import {cuts as soundPress} from './music/cuts.js'
const {abs,min,max,hypot,floor}=Math
const songs=[
 ['Loons at four','132'],['Tea for two','213'],['Canoe blue','342'],['Lake effect','142'],
 ['Wet mitts','1243'],['Porch swing','3124'],['Home by dark','4213'],['High water','2432'],
 ['Huron moon','13241'],['Marmalade','41213'],['New strings','24132'],['After hours','31423'],
 ['Copper roof','421324'],['A little north','312413'],['Ferry tale','213142'],['Take the stairs','123432']
]
const rotation=[0,5,10,15,6,11,13,8,2,4,14,12,1,7,3,9]
const letters='1234'
function savedTune(data){
 const value=data['music.single']
 return typeof value==='string'&&/^[1-4]{4,8}$/.test(value)?value:''
}
export function broadcast(g){
 const {player:p,profile}=g
 const data=profile.records??={}
 const {fm,stage}=layout(g)
 const cabinet=theatre(g,stage)
 const cuts=soundPress(g,fm)
 const pulse={lamps:[0,0,0,0],flash:0,record:false,air:false,arm:0,deck:0,paint:0,
  piano:-1,punch:0,snare:0,tape:0,notes:0,chorus:0}
 const sets=g.scene?studios(g,fm,stage,pulse):null
 const coords=pads.map(([x,z])=>offset(stage.b,dance[0]+x,dance[1]+z))
 let active=null,held=0,adjust=0,airUntil=-1,nextInstrument=-1,tapeUntil=-1
 let tapIndex=0,curtain=0,kitIndex=0,micUntil=-1
 let station=g.radio?.station?.(),dial=station?.id
 function serial(){return floor(g.day*24+g.hour)}
 function count(key){const n=data[key];return Number.isSafeInteger(n)&&n>=0?n:0}
 function say(room,text,seconds=3.65){
  if(room===fm)micUntil=g.time+seconds
  const h=room.host
  if(!g.life?.sayAt?.(h.id,text,seconds))g.bark?.(text,h.x,h.y+1.79,h.z,seconds)
 }
 function sound(id,pos,power=1){g.sound(id,pos?.x,pos?.z,power)}
 function credit(job,key,title){
   const stamp='music.'+job,keyTime=stamp+'.hour',keyLast=stamp+'.last'
   if(data[keyTime]>=serial()||data[keyLast]===key)return false
   const oldTime=data[keyTime],oldLast=data[keyLast]
   data[keyTime]=serial();data[keyLast]=key
   const first=!profile.stamps[stamp]
   if(g.award('music',first?(job==='boardwalk'?70:60):20,0,title,first?stamp:undefined))return true
   data[keyTime]=oldTime;data[keyLast]=oldLast
   return false
 }
 function begin(id,title,room,fields){
  const a={id,title,room,exclusive:true,...fields,brief:{},stop(){
   if(active===a){
    active=null;adjust=0
    pulse.record=false;pulse.notes=0
   }
  }}
  if(!g.begin(a))return null
  return (active=a)
 }
 function fold(){if(active)g.cancel()}
 function action(label,icon,run){return {label,icon,run}}
 function controls(a,primary,secondary){
   g.offer({id:'music-'+a.id+'-'+a.phase,...primary,secondary,priority:99})
 }
 function prop(s,r,priority,primary,secondary){
   const t=s.target
   g.offer({id:s.id,x:t.x,y:t.y,z:t.z,r,priority,...primary,secondary})
 }
 function flip(track){
   const song=track??(g.radio?.station?.().id==='travel'?0:1)
   const next=records[song]
   sound(next.id,fm.radio.target)
   pulse.arm=1;pulse.deck=song
   airUntil=g.time+5
   if(track==null){
    g.notice(next.title+' · Jason Shaw')
    if(savedTune(data))sound('aircheck',fm.radio.target,.78)
   }
 }
 function startRadio(){
   const n=count('music.letters'),letter=postcard(n)
   if(!begin('radio','Radio Loon',fm,{phase:'request',n,letter}))return
   sound('studio',fm.radio.target);pulse.arm=1
   say(fm,n===0?'Pick a record for our caller. Then sign it off.':'Next caller’s on line two.')
 }
 function spin(a,i){
   if(active!==a||a.phase!=='request')return
   a.pick=i;a.phase='message'
   flip(i)
 }
 function dedicate(a,i){
   if(active!==a||a.phase!=='message')return
   const l=a.letter,matchSong=a.pick===l.song,matchMsg=i===l.side
   const great=matchSong&&matchMsg
   data['music.letters']=a.n+1
   airUntil=g.time+6
   const onTape=savedTune(data)
   sound(onTape?'aircheck':'dedicate',fm.radio.target,onTape?.78:.95)
   const listener=g.life?.dedication?.(l.id,great?l.answer:matchMsg?
      'Thanks for the shout-out, eh? Next time I’m picking the record.':
      'That was me on the radio! I think. The dedication was a bit of a mystery.')
   const name=listener?.name?.split(' ')[0]||l.name
   const credited=great&&credit('radio',l.id,'For '+name)
   if(great){
    data['music.onAir']=count('music.onAir')+1
    say(fm,'“'+l.right+'.” '+(credited?l.name+(l.song?' just turned it up.':' is humming along.'):'Beauty. Line two’s blinking.'))
    sound('handclap',fm.host,.65)
   }else{
    say(fm,!matchSong?'Good spin. '+l.name+' wanted something '+(l.song?'faster.':'gentler.'):
     'Right tune! That last bit was for a different caller.')
   }
   g.finish()
 }
 function radioButtons(a){
  const l=a.letter,request=a.phase==='request'
  a.brief={title:l.name+(request?' · Pick a record':' · Sign off'),stat:request?'1 / 2':'2 / 2',sub:l.prompt}
  const btn=i=>request?action(records[i].mood,'disc',()=>spin(a,i)):action(l.signoff[i],'talk',()=>dedicate(a,i))
  controls(a,btn(0),btn(1))
 }
 function exchange(){
  // The keeper borrows a line when the northern lights come out.
  if(g.north?.sky?.aurora===true&&data['music.greenWire']!==g.day){
   const marker=g.world.spots.find(q=>q.id==='keeper')
   const s=fm.archive.target
   data['music.greenWire']=g.day
   sound('ring',s,.83);micUntil=g.time+5
   g.bark?.('Fog Watch here. Green curtains off North Head! Look due north.',s.x,s.y+.39,s.z,4.7)
   if(marker)g.navigate?.(marker)
   g.save();return
  }
  // The 1958 switchboard still patches three local extensions.
  const calls=[
   ['Bandstand','Kit speaking. Play a tune with your feet and I’ll run the tape.',stage.duet],
   ['The quad','Nell here. I’ve got tomorrow’s open mic, if you fancy a song.',g.world.spots.find(s=>s.id==='clover')],
   ['Studio A','You’ve reached the old exchange. Please hang up and wave.',fm.radio]
  ]
  const i=count('music.calls')%calls.length,[name,line,place]=calls[i]
  data['music.calls']=i+1
  sound(i===2?'laugh':'ring',fm.archive.target,.87)
  const s=fm.archive.target
  g.bark?.(line,s.x,s.y+.39,s.z,4.18)
  if(place)g.navigate?.({...place,name})
  g.save()
 }
 function playTape(room){
   if(tapeUntil>g.time)return
   const tune=savedTune(data)
   sound('aircheck',room.tape.target)
   tapeUntil=g.time+.62+.271*(tune.length||6)
   g.notice(tune?'Your B-side · '+tune.split('').join(' '):'House tape · Record yours on the floor')
 }
 function line(){
  return songs[rotation[count('music.duets')%rotation.length]]
 }
 function listen(a,once=false){
  if(active!==a||a.phase==='record')return
  a.phase='listen';a.passed=0;a.index=0;a.when=g.time+(once?.83:.39)
  pulse.notes=0
  pulse.lamps.fill(0)
 }
 function chorus(record){
   const [title,call]=line(),played=count('music.duets')
   const mode=played<3?0:[1,0,2,0,1,2][(played-3)%6]
   const song=mode===1?call.split('').reverse().join(''):mode===2?call.replace(/[13]/g,n=>n==='1'?'3':'1'):call
   const clue=mode===1?'Play the tune backwards':mode===2?'Swap 1 and 3':'Play the notes in order'
   const a=begin('boardwalk',record?'Cut a B-side':'Boardwalk Chorus',stage,
     {phrase:'',phase:record?'record':'listen',song,call,mode,clue,music:title,attempts:0})
   if(!a)return
   adjust=.58
   pulse.lamps.fill(0)
   if(record){
     pulse.record=true
     sound('studio',stage.tape.target)
     say(stage,'I’m rolling. Give me four to eight notes on those boards.')
   }else{
     say(stage,!played?'Watch the lights. Play it back with your feet.':mode===1?'B-side! Start with the last note and work back.':mode===2?'Mirror me. Left becomes right, right becomes left.':'You take the second verse, eh?')
     listen(a,true)
   }
 }
 function ring(i,host=false,power=1){
   const [x,z]=coords[i-1]
   g.sound((host?'ivory':'plank')+i,x,z,power)
   pulse.lamps[i-1]=1
 }
 function take(a){
  if(active!==a||a.phase!=='record'||a.phrase.length<4)return
  data['music.single']=a.phrase
  data['music.tapes']=count('music.tapes')+1
  say(stage,'To Radio Loon! Listen for it when the record changes.')
  sound('aircheck',stage.host,.95)
  tapeUntil=g.time+2.9
  pulse.chorus=1
  g.finish()
 }
 function onBoard(i){
  const a=active
  if(a&&a.id==='boardwalk'&&a.phase==='listen')return
  ring(i)
  if(!a)return
  if(a.phase==='record'){
    if(a.phrase.length<8)a.phrase+=letters[i-1]
    pulse.notes=a.phrase.length
    if(a.phrase.length===8)take(a)
    return
  }
  if(a.phase!=='answer')return
  if(Number(a.song[a.passed])!==i){
    a.attempts++
    pulse.flash=1
    if(a.attempts===1)say(stage,'Close! Here it is once more. No rush.')
    listen(a,true)
    return
  }
  pulse.notes=++a.passed
  if(a.passed!==a.song.length)return
  data['music.duets']=count('music.duets')+1
  const credited=credit('boardwalk',a.music,a.music)
  sound('clap',stage.host,.94)
  say(stage,credited?'That’s the one! Let’s cut a B-side.':'That’ll be in my head all week.')
  pulse.chorus=1;curtain=g.time+.53
  g.finish()
 }
 function musicButtons(a){
   const stop=action('Step out','stop',fold)
   if(a.phase==='record'){
     const can=a.phrase.length>=4
     a.brief={title:'On tape',stat:a.phrase.length+' / 8',
       sub:a.phrase?a.phrase.split('').join('   '):'Step on 4–8 coloured boards'}
     const undo=action('Start over','disc',()=>{a.phrase='';pulse.notes=0;sound('studio',stage.tape.target)})
     controls(a,can?action('Cut single','accept',()=>take(a)):undo,stop)
     return
   }
   const watch=a.phase==='listen',help=a.mode&&a.attempts>0
   const order=help?a.song:a.call
   const row=order.split('').map((x,i)=>{
    if(watch)return i<a.index?a.call[i]:'·'
    const answered=a.mode===1&&!help?i>=a.song.length-a.passed:i<a.passed
    return answered?'✓':x
   }).join('   ')
   a.brief={title:watch?'Watch the lights':'Step on the boards',stat:row,
     sub:help&&!watch?'Hint · follow this order':a.mode||!watch?a.clue:a.music}
   controls(a,action('Hear again','note',()=>listen(a)),stop)
 }
 function instrument(kind){
   if(g.time<nextInstrument)return
   nextInstrument=g.time+.16
   if(kind==='strum'||kind==='pluck'){
    nextInstrument=g.time+(kind==='strum'?.29:.89)
    p.gesture='play';p.gestureEnd=g.time+1.49
    sound(kind,p);return
   }
   if(kind==='piano'){
    const n=Number((savedTune(data)||'12432123')[tapIndex++%(savedTune(data).length||8)])
    sound('ivory'+n,stage.upright.target)
    pulse.piano=n;pulse.punch=1
   }else{
    const drum=['drum','handclap','drum','drum','handclap','bass'][kitIndex++%6]
    sound(drum,stage.drums.target,.94);pulse.snare=1
   }
   p.gesture='hands';p.gestureEnd=g.time+.42
 }
 function during(a){
   if(a.phase==='listen'&&g.time>=a.when){
    if(a.index<a.song.length){
      ring(Number(a.call[a.index]),true)
      a.index++
      a.when=g.time+(a.index%4===0?.78:.637)
    }else{
      a.phase='answer'
      a.passed=0
    }
   }
 }
 function playerRoom(){
   if(p.airborneRoof||p.gliding||p.loonRide)return null
   if(abs(p.x-fm.b.x)<15&&abs(p.z-fm.b.z)<15||abs(p.x-stage.b.x)<20&&abs(p.z-stage.b.z)<20){
     const b=g.world.insidePlayer?g.world.insidePlayer(p):g.world.indoor(p.x,p.z)
     if(b===stage.b)return stage
     if(b===fm.b)return fm
   }
   return null
 }
 function offer(){
   if(cabinet.offer()||cuts.offer())return
   if(active){
    if(active.room===fm)radioButtons(active)
    else musicButtons(active)
    return
   }
   if(g.activity||p.mode!=='foot')return
   const room=playerRoom()
   if(room===fm){
     prop(fm.radio,3.48,22,action('Take requests','talk',startRadio),action('Flip record','disc',()=>flip()))
     prop(fm.crates,2.95,14,action('Mellow','disc',()=>flip(0)),action('Upbeat','disc',()=>flip(1)))
     prop(fm.archive,2.72,14,action('Patch a call','call',exchange))
     prop(fm.tape,2.72,18,action('Make beats','note',cuts.begin),action('Play tape','disc',()=>playTape(fm)))
   }else if(room===stage){
     prop(stage.duet,4.99,23,action('Play duet','note',()=>chorus(false)),action('Record song','disc',()=>chorus(true)))
     prop(stage.strings,2.73,14,action('Strum','note',()=>instrument('strum')),action('Fingerpick','note',()=>instrument('pluck')))
     prop(stage.drums,2.21,14,action('Drum break','note',()=>instrument('drum')))
     prop(stage.upright,2.16,14,action('Play keys','note',()=>instrument('piano')))
     prop(stage.tape,2.12,17,action('Play tape','note',()=>playTape(stage)))
   }
 }
 function update(dt){
   const room=playerRoom(),a=active
   if(a){
     if(a.room!==room||p.mode!=='foot'||(room===fm?hypot(p.x-fm.radio.x,p.z-fm.radio.z)>4.71:hypot(p.x-stage.duet.x,p.z-stage.duet.z)>6.57))fold()
     else during(a)
   }
   if(adjust>0&&g.view){
     if(abs(g.input?.lookY||0)>.001)adjust=0
     else{
       g.view.pitch+=(min(g.view.pitch,-.412)-g.view.pitch)*min(1,dt*6.3)
       adjust-=dt
     }
   }
   if(room===stage&&(!g.activity||active)&&p.mode==='foot'&&p.grounded){
    const [u,v]=local(stage.b,p.x,p.z)
    const x=u-dance[0],z=v-dance[1]
    let found=0
    for(let i=0;i<4;i++){
      const [a,b]=pads[i]
      if(max(abs(x-a),abs(z-b))<sides*.5+(held===i+1?.117:0)){found=i+1;break}
    }
    if(found&&held!==found)onBoard(found)
    held=found
   }else held=0
   if(curtain&&g.time>curtain){
    curtain=0
    if(!active){
     const friend=g.friends?.is?.('nell')?'nell':g.friends?.is?.('amir')?'amir':''
     if(friend){
       sound(friend,stage.host,.89)
       g.friends.remember?.(friend,'duet')
       g.friends.say?.(friend,savedTune(data)?'I know this bit! You cut that here.':
        friend==='nell'?'There’s room for two guitars, eh?':'Hear that bass line? I stole it from Nell.')
     }else sound('encore',stage.host,.83)
    }
   }
   if(room===fm){
    if(!g.menu&&!g.activity&&g.north?.sky?.aurora===true&&data['music.greenCast']!==g.day&&g.time>micUntil+.85){
      data['music.greenCast']=g.day
      sound('studio',fm.radio.target,.69)
      say(fm,'North Head has an aurora! The lightkeeper’s on the switchboard.',4.5)
      airUntil=g.time+5
    }
    station=g.radio?.station?.()
    if(station){
      if(station.id!==dial) {dial=station.id;pulse.arm=1}
      pulse.deck=station.id==='travel'?1:0
      pulse.paint=station.elapsed/station.duration
    }
   }
   pulse.tape=cuts.playing||cuts.active?1:clamp((tapeUntil-g.time)*4)
   pulse.air=g.time<airUntil||active?.room===fm||!!cuts.playing||!!cuts.active
   for(let i=0;i<4;i++)pulse.lamps[i]=max(0,pulse.lamps[i]-dt*1.84)
   pulse.punch=max(0,pulse.punch-dt*3.65)
   pulse.snare=max(0,pulse.snare-dt*2.77)
   pulse.arm=max(0,pulse.arm-dt*1.3)
   pulse.chorus=max(0,pulse.chorus-dt*.55)
   pulse.flash=max(0,pulse.flash-dt*1.4)
   cabinet.update(dt)
   cuts.update(dt)
   sets?.update(dt)
 }
 return {update,offer,cabinet,cuts}
}
