import {playbook} from './playbook.js'
import {skillLine} from './honours.js'
import {coat} from './press/coat.js'
import {needle} from './press/thread.js'
import {fabric,wingPocket,tailor} from './press/dress.js'
import {acetate} from './jubilee/song.js'
import {jacket} from './jubilee/jacket.js'
import {invitation} from './jubilee/invitation.js'
import {showYearbook} from './life/yearbook.js'
import {flightLabel} from './pass.js'
import {reservation,letterText} from './deep/seats.js'
import {thresholds,wearable} from "./kit.js"
import {loanBooks,minutes} from './clubs/pages.js'
import {icon} from './glyph.js'
import {arms} from './college/arms.js'
import {fresh,subjects,grade,needed} from './journal.js'
import {outfits} from './actors/outfits.js'
import {createPortrait} from './actors/portrait-ui.js'
import {$,write,markup,escape,distance,palette,target,clubs,earned,badge} from './guide.js'
const {round,min,max,floor,abs,sqrt}=Math
const buttons={map:'mapTab',bag:'bagTab',pins:'pinsTab',help:'helpTab'}
const color='#e9dcbc'
const verbs=[
 ['WASD','Move or steer'],['Shift','Sprint'],['Mouse','Look around'],['J L','Look left or right'],['U K','Look up or down'],
 ['Space','Jump'],['E','Act or talk'],['F','Second action'],['X','Leave an activity'],
 ['G','Find, ride or park a bike'],['B','Ring the bell'],['C','Camera'],['Q','Quick snack'],['T','Hold to skip time'],
 ['M','Map and pause'],['Tab','Backpack'],['V','Club pins'],['/','Options']
]
const gamepad=[
 ['L','Move or steer'],['R','Look around'],['RT','Sprint or pedal'],['LT','Brake'],
 ['X','Jump'],['A','Act or talk'],['B','Second action'],['View','Leave an activity'],
 ['RB','Find, ride or park a bike'],['LB','Ring the bell'],['↑','Camera'],['↓','Quick snack'],
 ['→','Hold to skip time'],['Menu','Map and pause'],['Y','Backpack'],['R','Scroll the guide']
]
const touchKeys=[
 ['jump','Jump'],['bell','Ring the bell'],['bike','Find a bike'],['foot','Hop off'],
 ['camera','Camera'],['clock','Skip time · hold'],['map','Map and pause'],['stop','Leave activity']
]
function pinPill(k,profile){
 const total=profile.xp[k]||0,level=grade(total)
 const req=needed(level+1),prev=needed(level)
 const pct=level===99?100:round((total-prev)*100/(req-prev))
 return '<button class="club '+(level>1?'collected':'')+'" data-club="'+k+'">'+badge(k)+'<span>'+subjects[k][0]+'</span><div class="track"><span style="width:'+pct+'%"></span></div><small>'+(level>1?'Lv. '+level+' · ':'')+total+' / '+Math.ceil(req)+'</small></button>'
}
function bindings(g){
 const touch=g.touch,pad=!touch&&g.pad,list=touch?touchKeys:pad?gamepad:verbs
 const type=touch?'fingers':pad?'pad':'keys'
 const hint=touch?'Pinch to zoom. Tap a place to mark it.':pad?
   'L to pan · X for places · A to pin · Y to centre':'Drag to pan · Scroll to zoom · F to find a place'
 const line=(glyph,tip)=>'<p>'+icon(glyph)+'<span>'+tip+'</span></p>'
 return (touch?'<p>Steer with your left thumb. Push all the way to sprint. Drag to look. Tap gold to join in.</p>':'')+
   '<dl class="bindings '+type+'" style="--rows:'+Math.ceil(list.length/2)+'">'+
   list.map(([k,v])=>{
     const cap=touch?'<dt aria-label="'+k+'">'+icon(k)+'</dt>':
       '<dt><kbd'+(pad&&/^[ABXY]$/.test(k)?' class="face"':'')+'>'+escape(k)+'</kbd></dt>'
     return '<div>'+cap+'<dd>'+v+'</dd></div>'
   }).join('')+'</dl><div class="controlNotes">'+line('map',hint)+
   line('sail','Hold Jump to sail a canoe.')+
   line('plane',g.glider?.can?'Hold Jump off a high ledge to glide. Catch rising maple keys for lift.':
      'Reach level 2 in three clubs to earn a paper glider.')+'</div>'
}
function press(id,txt,variants=''){
 return '<button id="'+id+'" class="solid '+variants+'">'+txt+'</button>'
}
function section(title,rest){
 return '<header><h2>'+title+'</h2><strong>'+rest+'</strong></header>'
}
const text=(a,b)=>'<span class="story"><strong>'+escape(a)+'</strong><small>'+escape(b)+'</small></span>'
const iconTag=k=>'<i>'+icon(k)+'</i>'
function listActions(root,fn){
 root.querySelectorAll('button[data-tap]').forEach(el=>el.onclick=()=>fn(el.dataset.tap))
}
export function pages(g,book,map,ui){
 const el=$('book'),pr=g.profile,host=$('content'),panel=$('mapPage')
 if(g.haptics)g.haptics.enabled=book.option('rumble')!=='0'
 const kb=$('spine')
 const padFocus=on=>el.classList.toggle('padGuide',on)
 el.addEventListener('pointerdown',()=>padFocus(false),true)
 let carry=0,scrolled=false
 g.guidePad=press=>{
   if(!current)return false
   padFocus(!!press)
   if(press?.key==='Menu'){ui.resume();return true}
   if(current==='map')return map.pad?.(press)
   if(current==='help')reference()
   if(press?.scroll&&host.scrollHeight>host.clientHeight){
     // Carry subpixels at the soft end of the stick. A lean should
     // still turn a line at a time on a fast display.
     const v=press.scroll
     carry+=press.dt*v*(.28+.72*abs(v))*min(1090,max(435,1.63*host.clientHeight))
     const dy=Math.trunc(carry)
     if(dy){carry-=dy;host.scrollTop+=dy;scrolled=true}
     return true
   }
   if(scrolled&&press?.key){
     scrolled=false
     // A must never activate a button the reader scrolled out of view.
     const live=document.activeElement
     const button=live&&host.contains(live)?live:g.focusedButton
     if(press.key==='Enter'&&button&&host.contains(button)){
       const r=button.getBoundingClientRect?.(),page=host.getBoundingClientRect?.()
       if(r&&page&&(r.top>=page.bottom||r.bottom<=page.top)){
         button.scrollIntoView?.({block:'nearest'});return true
       }
     }
   }
   return false
 }
 let retuck=null,leaf=null
 const loose='<section style="margin:10px 0 20px" id="loosePress"></section>'
 function shelve(){leaf?.close();leaf=null}
 function insertLeaf(first){
    const slot=$('loosePress')
    if(slot)leaf=playbook(g,slot,first)
 }
 let current='',look='front',portrait=null,sectionId='bag',saved=null
 const crest=$('crest').getContext('2d')
 arms(crest,75,49.5,99)
 function address(id){return map.guide.ids.get(id)}
 function head(items,sectionId){
   return '<div class="tabs">'+Object.entries(items).map(([id,label])=>'<button data-tap="'+id+'" class="'+(sectionId===id?'active':'')+'">'+label+'</button>').join('')+'</div>'
 }
 function open(id='map',focus){
  shelve()
  carry=0;scrolled=false
  const same=current===id
  if(!current)padFocus(!!g.pad&&!g.touch)
  if(current==='map'&&id!=='map')map.close?.()
  retuck=null
  current=id
  el.hidden=false
  if(!same)g.sound('page')
  panel.hidden=id!=='map';host.hidden=!panel.hidden
  const device=g.lastSave==='saved'?'Saved locally':g.lastSave==='conflict'?'Newer save elsewhere':'Playing without saving'
  markup($('saved'),icon(g.lastSave==='saved'?'accept':'help')+device)
  for(const [name,k] of Object.entries(buttons))$(k).classList.toggle('active',name===id)
  host.scrollTop=0
  if(id==='map')map.open(focus)
  else if(id==='bag'){sectionId='bag';bag()}
  else if(id==='pins')pins()
  else options()
 }
 function pins(){
  const keys=Object.keys(subjects),list=earned(pr)
  const free=g.outings?.available()
  const flights=free?g.outings.sorted(g.player):[]
  const top=flights[0]
  function choose(k){
    if(g.outings?.available()){
      ui.resume()
      g.outings.open(g.player,k)
    }
  }
  const tier=min(3,floor(list.length/3)), lit=list.length-tier*3
  const next=['Paper glider','Ride Loonlight','Pilot Loonlight','Sky festival'][tier]
  const pier=tier>0&&g.loonlight, finished=list.length>=12
  const punches=Array.from({length:3},(_,k)=>'<i class="'+(k<lit?'punched':'')+'"></i>').join('')
  const bell=pr.notes.jubilee&&!pr.stamps.goldenBell
  const full=list.length>=4
  const loan=bell?'<button id="bellpass" class="airlabel">'+
   '<canvas id="jubileeCard" width="1024" height="768" aria-hidden="true"></canvas>'+
   '<span><small>'+Math.min(list.length,4)+' / 4 PINS</small><strong>'+(full?'Your turn':'Ring Jubilee')+'</strong>'+
   '<em>'+icon('map')+' Tower lift</em></span></button>':''
  host.innerHTML=section('Club pins',list.length+' / 12')+
   (bell?loan:(pier?'<button id="visitLoon" class="airlabel night">':'<div class="airlabel">')+
   '<canvas id="airpass" width="800" height="460" aria-hidden="true"></canvas>'+
   '<span><small>'+(finished?'12 PINS':('NEXT · '+(tier+1)*3+' PINS'))+'</small><strong>'+next+'</strong>'+
   '<span class="punches">'+(finished?'Ring in flight':punches)+(pier?' <em>'+icon('map')+' Pier</em>':'')+'</span></span>'+
   (pier?'</button>':'</div>'))+
   '<p>50 XP per pin.'+(bell&&list.length<3?' Three unlock the glider.':'')+'</p>'+
   (free&&top?'<button id="getFlight" class="openFlight">'+badge(top.key==='flight'?'sky':top.key)+'<span><small>OUT TODAY</small><strong>'+escape(top.title)+'</strong></span><i>'+icon('plane')+' Outings</i></button>':'')+
   '<div class="pinbook">'+keys.map(k=>pinPill(k,pr)).join('')+'<div hidden id="guideCard" aria-live="polite"></div></div>'
  if(bell){
    invitation($('jubileeCard').getContext('2d'),g)
    $('bellpass').onclick=()=>open('map','jubileeLift')
  }else flightLabel($('airpass').getContext('2d'),tier)
  if($('getFlight'))$('getFlight').onclick=()=>choose(top.key)
  if($('visitLoon'))$('visitLoon').onclick=()=>open('map','loonlight')
  const suggestions=$('guideCard')
  const tiles=Array.from(host.querySelectorAll('[data-club]'))
  let selected=null
  retuck=()=>{
    suggestions.hidden=true
    if(!selected)return
    let i=tiles.indexOf(selected)
    const y=selected.offsetTop
    while(i+1<tiles.length&&tiles[i+1].offsetTop===y)i++
    tiles[i].after(suggestions)
    suggestions.hidden=false
  }
  for(const button of tiles){
   button.setAttribute('aria-expanded','false')
   button.setAttribute('aria-controls','guideCard')
   button.onclick=()=>{
    g.sound('select')
    selected?.setAttribute('aria-expanded','false')
    if(selected===button){selected=null;retuck();return}
    selected=button
    button.setAttribute('aria-expanded','true')
    const key=button.dataset.club,[club,clue]=clubs[key]||clubs.pedal
    const total=pr.xp[key]||0,level=grade(total)
    const status=(level===1?(50-total)+' XP to pin':total+' XP · Level '+level)
    const skill=skillLine(key,pr)
    const title=subjects[key][0]+' · '+(level>1?'Lv. '+level:status)
    const where=key==='social'&&pr.stamps.goldenBell&&!pr.life.wayDown
    const field=key==='photo'&&level>=2&&!pr.gear.lens
    const id=field?'press':club,spot=address(id)
    const tip=where?'A new student at the overlook.':skill||clue
    suggestions.innerHTML='<div class="pageLead">'+badge(key)+text(title,tip)+(free?press('followCrease',icon('plane')+' Paper guide'):'')+press('clue',icon('map')+' '+escape(spot?.name||'Map'),'pale')+'</div>'
    if(where){
       const q=$('followCrease')
       if(q)q.innerHTML=icon('plane')+' The overlook'
    }
    if($('followCrease'))$('followCrease').onclick=()=>{
       if(field&&spot){
         const camera=g.world.byId.get('press')?.stations?.find(q=>q.kind==='camera')
         ui.resume()
         g.navigate(camera?{id:camera.id,x:camera.x,z:camera.z,name:'Field camera'}:spot)
         return
       }
       if(!where)return choose(key)
       ui.resume()
       g.navigate({id:'wayDown',name:'A new student',x:-236.72,z:-193.58})
    }
    $('clue').onclick=()=>open('map',id)
    retuck()
    suggestions.scrollIntoView?.({block:'nearest'})
   }
  }
 }
 function redraw(view=look,index=pr.outfit||0){
   if(!$('portrait'))return
   portrait??=createPortrait(g.renderer)
   portrait.draw($('portrait'),{outfit:index,crest:pr.gear.crest,colours:!!pr.stamps["colours."+(pr.gear.crest||"bell")],mended:!!pr.gear['coat'+index],badges:earned(pr),stitch:pr.notes.stitch||null,headphones:!!pr.gear.headphones,flower:!!pr.life?.four?.day,hasLens:!!pr.gear.lens,hasUmbrella:!!pr.gear.umbrella,book:pr.notes.book||null},view)
 }
 function bag(memory=null){
  shelve()
  const a=pr.outfit||0,keys=Object.keys(pr.bag||{}).filter(k=>pr.bag[k]>0)
  const labels={bag:'Pockets',yearbook:'Yearbook',album:'Pictures',field:'Field notes'}
  const picks=keys.map(k=>{
   const entry=g.pantry?.foods[k]
   const line=entry?(g.pantry.describe?.(k)??entry.desc):(k==='fishToken'?'Redeem at Off The Hook':'Keepsake')
   return '<button data-item="'+escape(k)+'" class="'+(k===pr.quick?'chosen':'')+'">'+('<i>'+(g.pantry?.icon?.(k)||icon(entry?.icon||'pack'))+'</i>')+text((entry?.name||k)+' × '+pr.bag[k],line)+'</button>'
  }).join('')
  const boost=g.flavour?.name&&g.flavour.left>0?'<div class="line"><span class="count">'+icon(g.flavour.icon||'cup')+escape(g.flavour.name)+'</span><b>'+Math.ceil(g.flavour.left)+' s</b></div>':''
  const perks=[]
  const patch=sectionId==='bag'?fabric(pr):{tag:'',box:''}
  const thread=sectionId==='bag'?needle(g):null
  const checkedOut=loanBooks.find(v=>v.place===pr.notes.book)
  if(checkedOut)perks.push(['book',checkedOut.name,checkedOut.perk+' · on loan'])
  if(pr.gear.treads)perks.push(['bike','Knobbly tires','Extra grip on corners'])
  if(pr.gear.hub)perks.push(['bike','Touring hub','Higher top speed'])
  if(pr.gear.spring)perks.push(['jump','Sprung saddle','Longer jumps'])
  if(pr.gear.bell)perks.push(['bell','The Big Ding','A second note on your bell'])
  if(pr.gear.fins)perks.push(['wave','Flying fish fins','Hold jump to leap out of the lake'])
  if(pr.gear.lens)perks.push(['camera','Long lens','Spot distant landmarks'])
  const gear=perks.map(([shape,name,desc])=>'<div class="gear">'+iconTag(shape)+text(name,desc)+'</div>').join('')
  const newSide=pr.notes.waltz||sectionId!=='bag'||!g.homeRecords?null:acetate(pr)
  const flipText=()=>icon(look==='pack'?'foot':'pack')+(look==='pack'?'Front':'Back')
  const pinCount=j=>thresholds[j]+(thresholds[j]===1?' pin':' pins')
  const clothing=sectionId!=='bag'?'':'<div class="clothes">'+thread.cover+'<div class="wardrobe">'+
    '<div id="jackets"><strong id="outfit" aria-live="polite">'+escape(outfits[a]?.name||outfits[0].name)+'</strong>'+
    '<div class="swatches">'+outfits.map((v,j)=>{
       const ok=wearable(pr,j),name=escape(v.name),desc=ok?name:name+' · '+pinCount(j)+' or mend'
       return '<button class="swatch" aria-pressed="'+(ok&&a===j)+'" data-outfit="'+j+'" title="'+desc+'" aria-label="'+desc+'">'+
        coat(v)+'<span>'+(ok?name:icon('trophy')+thresholds[j])+'</span></button>'
    }).join('')+'</div></div>'+thread.page+patch.label+'<div class="tabs"><button id="flip">'+flipText()+'</button>'+patch.tag+'</div></div></div>'+thread.tags+patch.box
  const stat='<span class="count">'+icon('trophy')+earned(pr).length+' pins'+'</span>'
  let page=section('Backpack',stat)
  page+=head(labels,sectionId)
  if(sectionId==='bag'){
    const time=pr.notes.overtime?'<button id="overtime">'+iconTag('clock')+text('Pocket watch','Wind to sunrise or dusk')+'</button>':''
    const mode=pr.preferences.parasol==='close'?'Folded':pr.preferences.parasol==='open'?'Open outside':'Open in rain'
    const rain=pr.gear.umbrella?'<button id="parasol">'+iconTag('umbrella')+text('The Golden Loon',mode+' · Change')+'</button>':''
    const home=g.nest?'<button id="visitFinch">'+(newSide?
      '<canvas width="168" height="168" id="bellSleeve" aria-hidden="true"></canvas>'+text('My room',escape(newSide.title)+' · Finch House'):
      iconTag('home')+text('My room','Finch House · '+earned(pr).length+' / 12 keepsakes'))+'</button>':''
    const ears=pr.stamps['music.dance0']?'<button id="headphones" aria-pressed="'+!!pr.gear.headphones+'">'+iconTag('note')+text('Headphones',pr.gear.headphones?'Take off':'Put on')+'</button>':''
    // Keep the things you wear beside the portrait, even after the
    // student has packed a picnic for the entire hockey team.
    page+=clothing+boost+'<div class="collection pockets">'+(home+ears+rain+time+wingPocket(g)+picks+gear||'<small>Your pockets are empty. Try the bakery on Pencil Hill.</small>')+'<div id="pocketAct" hidden></div></div>'
  }
  if(sectionId==='yearbook')page+='<section id="yearbook"></section>'
  if(sectionId==='album'){
    page+='<section id="album"><p>Take a picture anywhere on the island.</p></section>'
  }
  if(sectionId==='field'){
    page+=loose
    const field=g.fieldwork?.pages?.()||[]
    const n=Object.keys(pr.discovered).length,red=Object.keys(pr.seated).length
    const notes=Object.keys(pr.life?.met||{}).length
    page+='<div class="line"><span class="count">'+icon('map')+' Places visited</span>'+n+' / '+g.world.buildings.length+'</div>'+
      '<div class="line"><span class="count">'+icon('talk')+' Locals met</span>'+notes+'</div>'+
      '<div class="line"><span class="count">'+icon('seat')+' Pairs of red chairs</span>'+red+' / 8</div>'+
      '<div class="collection">'+field.map(x=>'<div class="gear">'+iconTag(x.icon||'leaf')+text(x.name,x.found?x.desc:'Still out there')+'</div>').join('')+'</div>'
    if(g.glider?.can&&pr.stamps.goldenBell)page+='<div class="collection"><button data-place="bell">'+iconTag('plane')+text('Jubilee Hall','Ride to the belfry and glide out over the quad.')+'</button></div>'
    if(grade(pr.xp.sport)>1&&g.sport?.mascot)page+='<div class="collection"><button data-place="gordie">'+iconTag('disc')+text('Gordie · West Field',pr.stamps['sport.gordie']?'Fetch champion · See his rosette in your room':'A retriever is waiting for a game of catch.')+'</button></div>'
    if(pr.records.swoop)page+='<div class="collection"><button data-place="slope">'+iconTag('jump')+text('The Swoop',pr.records.swoop.toFixed(1)+' m · Personal best')+'</button></div>'
    if(g.glider?.can&&g.glider.airmail?.length){
      const a=g.glider.airmail
      const count=a.filter(q=>pr.stamps[q.stamp]).length
      page+='<h3>Airmail · '+count+' / '+a.length+'</h3><small>Catch rising leaves, then glide onto a rooftop mail mat.</small>'+
      '<div class="collection">'+a.map(q=>'<button data-place="air-'+q.id+'">'+iconTag(pr.stamps[q.stamp]?'accept':'letter')+text(pr.stamps[q.stamp]?q.sender+' to '+q.to:q.mark,pr.stamps[q.stamp]?q.line:q.name)+'</button>').join('')+'</div>'
    }
    if(pr.stamps['deep.mail']){
      const used=!!pr.stamps['deep.postscript']
      page+='<h3>Two seats for Saturday</h3><canvas id="booking" width="1024" height="560" aria-label="'+letterText+'"></canvas>'+
        '<div class="collection"><button data-place="boathouse">'+iconTag(used?'accept':'letter')+text('Bellwether Boathouse',used?'Booking honoured':'Return the postcard')+'</button></div>'
    }
    if(g.deep){
      const sites=g.deep.gardens,count=sites.filter(q=>pr.stamps['photo.'+q.id]).length
      page+='<h3>Sunken gardens · '+count+' / '+sites.length+'</h3>'+
      '<small>'+(count===sites.length?'Flying fish fins · Hold jump as you surface to leap into the air.':'Dive at a red flag. Photograph seven formations to earn flying fish fins.')+'</small>'+
      '<div class="collection"><button data-place="dive-postscript">'+iconTag(pr.stamps['deep.mail']?'accept':'bell')+text('S.S. Postscript','Find the ship’s bell')+'</button>'+
      sites.map(q=>'<button data-place="dive-'+q.id+'">'+iconTag(pr.stamps['photo.'+q.id]?'accept':'camera')+text(q.name,pr.stamps['photo.'+q.id]?'Photographed':'Dive site')+'</button>').join('')+'</div>'
    }
    const clocks=g.clubs.marks,found=clocks.filter(x=>pr.stamps[x.id])
    const clues=clocks.filter((x,j)=>pr.stamps[x.id]||pr.notes['minutes.'+minutes[j][0]])
    if(clues.length){
     page+='<h3>Borrowed minutes · '+found.length+' / 7</h3><div class="collection">'+clues.map(x=>'<button data-minute="'+x.id+'">'+iconTag(pr.stamps[x.id]?'clock':'map')+text(x.year+' · '+x.name,pr.stamps[x.id]?x.note:x.clue)+'</button>').join('')+'</div>'
    }
    const crew=g.friends?.contacts?.().filter(x=>x.met)||[]
    if(crew.length){
      const ready=crew.filter(q=>q.mail&&g.friends.canLetter(q.id))
      if(ready.length)page+='<h3>College post</h3><div class="collection">'+ready.map(q=>
        '<button data-envelope="'+escape(q.id)+'">'+text('From '+q.name,'Open letter')+'<b class="newMail">'+icon('letter')+'</b></button>').join('')+'</div>'
      page+='<h3>Friends</h3><div class="collection">'+crew.map(q=>
        '<button data-buddy="'+escape(q.id)+'">'+badge(q.skill)+text(q.name+(q.active?' · with you':''),q.mail&&!ready.includes(q)?'Mail at the payphone':q.desc||q.place)+'</button>').join('')+
       '</div><small>Choose a friend to find them. Use a campus payphone to invite someone over.</small>'
    }
    const known=map.guide.records.filter(x=>pr.discovered[x.id])
    if(known.length)page+='<h3>Address book</h3><div class="collection">'+known.map(x=>'<button data-place="'+x.id+'">'+iconTag(x.glyph)+text(x.name,x.area)+'</button>').join('')+'</div>'
  }
  host.innerHTML=page
  if(sectionId==='field')insertLeaf(g.kine?.clip?'best':undefined)
  listActions(host,key=>{
   if(!(key in labels))return
   sectionId=key;bag();g.sound('page')
   const next=host.querySelector('[data-tap="'+key+'"]')
   next?.focus({preventScroll:true});g.focusedButton=next
  })
  if(sectionId==='yearbook'){showYearbook($('yearbook'),g,ui,memory);return}
  if(sectionId==='album'){g.photos?.album?.($('album'));return}
  if(sectionId==='field'){
    if($('booking'))reservation($('booking'))
    for(const q of host.querySelectorAll('[data-envelope]'))q.onclick=()=>{
      const id=q.dataset.envelope
      if(g.friends.canLetter(id)){ui.resume();g.friends.letter(id)}
    }
    for(const q of host.querySelectorAll('[data-buddy]'))q.onclick=()=>{if(g.friends.go(q.dataset.buddy))ui.resume()}
    for(const q of host.querySelectorAll('[data-minute]'))q.onclick=()=>{
      g.navigate(g.clubs.marks.find(m=>m.id===q.dataset.minute));ui.resume()
    }
    for(const q of host.querySelectorAll('[data-place]'))q.onclick=()=>open('map',q.dataset.place)
    return
  }
  redraw()
  const locate=id=>open('map',id)
  const meet=memory=>{
    sectionId='yearbook';bag(memory);g.sound('page')
    const page=$('yearbook')
    const q=page.querySelector('button')||host.querySelector('[data-tap="yearbook"]')
    q.focus({preventScroll:true});g.focusedButton=q
    page.querySelector('.rw-open')?.scrollIntoView?.({block:'nearest'})
  }
  // A fitting belongs to the paper portrait. Keep the walker's actual
  // coat and checkpoint unchanged until a jacket has been earned.
  let trying=null
  const pose=mode=>redraw(mode??(trying===null?look:'front'),trying??pr.outfit??0)
  tailor(g,host,pose,locate,meet)
  const sew=thread.bind?.(host,pose,locate,meet)
  if($('headphones'))$('headphones').onclick=()=>{
    const on=g.chimes.toggleHeadphones(),button=$('headphones')
    button.setAttribute('aria-pressed',String(on))
    write(button.querySelector('small'),on?'Take off':'Put on')
    g.focusedButton=button
    if($('threadPage')&&!$('threadPage').hidden)pose(pr.notes.stitch?'knit':'face')
    else pose($('houseMarks').hidden?undefined:'pack')
  }
  if(newSide&&$('bellSleeve'))jacket($('bellSleeve').getContext('2d'),newSide)
  if($('visitFinch'))$('visitFinch').onclick=()=>open('map',newSide&&map.guide.ids.has('records')?'records':'nest')
  if($('overtime'))$('overtime').onclick=()=>{
   ui.resume()
   if(g.activity)g.notice('Finish your activity first')
   else g.clubs.overtime()
  }
  if($('parasol'))$('parasol').onclick=()=>{
    const mode=g.golden.toggle(),button=$('parasol')
    write(button.querySelector('small'),(mode==='close'?'Folded':mode==='open'?'Open outside':'Open in rain')+' · Change')
    g.focusedButton=button
  }
  $('flip').onclick=()=>{
    if(trying!==null){
      g.kit?.reserve?.(trying)
      locate('sleeves')
      return
    }
    look=look==='pack'?'front':'pack';markup($('flip'),flipText())
    g.focusedButton=$('flip')
    redraw()
  }
  const rack=host.querySelectorAll('[data-outfit]')
  for(const q of rack)q.onclick=()=>{
    const i=+q.dataset.outfit
    g.focusedButton=q
    for(const button of rack)button.classList.remove('fitting')
    if(wearable(pr,i)){
      pr.outfit=i;g.wardrobe();g.save();g.sound('page')
      for(const button of rack)button.setAttribute('aria-pressed',String(button===q))
      trying=null
      look='front'
      markup($('flip'),flipText())
      write($('outfit'),outfits[i].name)
      redraw()
      sew?.()
    }else{
      trying=i
      q.classList.add('fitting')
      write($('outfit'),'Trying '+outfits[i].name)
      markup($('flip'),icon('map')+'Mend')
      pose()
      g.sound('page')
    }
  }
  const treats=Array.from(host.querySelectorAll('[data-item]'))
  for(const q of treats)q.onclick=()=>{
    const item=q.dataset.item,f=g.pantry?.foods[item]
    if(!f)return
    pr.quick=item;g.save()
    for(const button of treats)button.classList.toggle('chosen',button===q)
    // Unfold the action immediately under the chosen row. The old fixed
    // position scrolled back through every snack before you could eat it.
    const strip=$('pocketAct')
    strip.hidden=true
    let i=treats.indexOf(q)
    const top=q.offsetTop
    while(i+1<treats.length&&treats[i+1].offsetTop===top)i++
    treats[i].after(strip)
    strip.hidden=false
    strip.innerHTML='<div class="pageLead">'+text(f.name,g.pantry.describe?.(item)??f.desc)+press('useItem',icon(f.icon)+(f.raw?'Recipe':f.drink?'Drink':'Eat'),'gold')+'</div>'
    $('useItem').onclick=()=>{
      ui.resume()
      if(!g.activity?.exclusive)g.pantry.use(item)
      else g.notice('Finish your activity first')
    }
    const use=$('useItem')
    use.focus({preventScroll:true});g.focusedButton=use
    strip.scrollIntoView?.({block:'nearest'})
  }
 }
 function reference(){
  const area=$('inputReference')
  if(!area)return
  const rumble=g.pad&&!g.touch&&g.haptics?.supported
  const type=g.touch?'touch':!g.pad?'keys':rumble?'rumble':'pad'
  if(area.dataset.type===type)return
  area.dataset.type=type
  area.innerHTML=bindings(g)+(rumble?'<div class="line"><span>Controller rumble</span>'+press('rumbleSetting','')+'</div>':'')
  if(!rumble)return
  const key=$('rumbleSetting'),grip=g.haptics
  const label=()=>{
    write(key,grip.enabled?'On':'Off')
    key.setAttribute('aria-pressed',String(grip.enabled))
  }
  key.setAttribute('aria-label','Controller rumble')
  key.onclick=()=>{
    grip.enabled=!grip.enabled
    book.option('rumble',grip.enabled?1:0)
    label()
  }
  label()
 }
 function options(){
  shelve()
  const prior=book.previous?.(),known=prior?.position
  const quality=+book.option('quality'),preset=Math.max(0,Math.min(2,book.option('quality')==null?g.quality:quality))
  host.innerHTML=section('Options','Day '+g.day)+
  '<div class="line"><span>Island sounds</span>'+press('audioSetting','')+'</div>'+
  '<div class="line"><span>Music</span>'+press('musicSetting','')+'</div>'+
  '<div class="line"><span>Scenery</span>'+press('qualitySetting',['Light','Rich','Ultra'][preset])+'</div>'+
  '<small id="qualityHint">'+(preset===g.quality?'':'Scenery changes take effect on reload.')+'</small>'+
  '<h3>Getting around</h3>'+loose+
  '<div id="inputReference"></div>'+
  '<h3>Your save</h3><p>'+escape(g.lastSave==='saved'?'Saved in this browser.':g.lastSave==='conflict'?'Close other tabs and reload for the latest save.':'Storage unavailable. Progress lasts this visit.')+'</p>'+
  '<div class="line"><span>Back to the quad</span>'+press('recover',icon('pin')+'Jubilee')+'</div>'+
  '<button id="manageSave" aria-controls="saveDrawer" aria-expanded="false">'+icon('book')+' Manage saves</button><div id="saveDrawer" hidden>'+
    (known?'<div class="line"><span>Previous game · Day '+Math.max(1,prior.days|0)+'</span>'+press('swapSave','Switch')+'</div>':'')+
    '<button id="newGame">New game</button><div id="askNew" hidden><p></p><div class="actions">'+press('no','Keep playing')+press('yes','Start fresh','danger')+'</div></div></div>'+
  '<h3>Credits</h3><p class="subtle">Bellwether and its residents are fictional. Built with <a href="./vendor/three-LICENSE.txt" target="_blank" rel="noopener">Three.js</a>. Music by <a href="https://audionautix.com/" target="_blank" rel="noopener">Jason Shaw at Audionautix</a>. “Autumn Sunset” and “Travel Light” adapted for the island under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. <a href="./audio/CREDITS.txt" target="_blank" rel="noopener">Music and field recording credits</a>.</p>'
  insertLeaf()
  reference()
  function set(){
    $('audioSetting').innerHTML=icon(g.radio.enabled()?'sound':'mute')+(g.radio.enabled()?'On':'Off')
    write($('musicSetting'),g.radio.music()?'On':'Off')
  }
  set()
  $('audioSetting').onclick=()=>{ui.sound();set()}
  $('musicSetting').onclick=()=>{
    const on=!!g.radio.music()
    g.radio.music(on?0:1);book.option('music',on?0:1);set()
  }
  let i=preset
  $('qualitySetting').onclick=()=>{
    i=(i+1)%3;book.option('quality',i)
    write($('qualitySetting'),['Light','Rich','Ultra'][i])
    write($('qualityHint'),i!==g.quality?'Scenery changes take effect on reload.':'')
  }
  $('recover').onclick=()=>{g.teleport({x:1.8,z:21,yaw:-.025,pitch:.14});ui.resume()}
  const drawer=$('saveDrawer'),ask=$('askNew'),approve=$('yes'),keep=$('no')
  let switchBack=false,unlockAt=0
  $('manageSave').onclick=()=>{
    ask.hidden=true
    drawer.hidden=!drawer.hidden
    $('manageSave').setAttribute('aria-expanded',String(!drawer.hidden))
    if(!drawer.hidden)drawer.scrollIntoView?.({block:'nearest'})
  }
  function verify(back){
    switchBack=back
    ask.hidden=false
    ask.querySelector('p').textContent=back?'Switch games? You can switch back here.':known?
      'Start over? This game will replace your Day '+Math.max(1,prior.days|0)+' backup.':
      g.lastSave==='saved'?'Start over? This game will be kept as your backup.':'Start over? This visit may be lost.'
    write(approve,back?'Switch games':'New game')
    keep.focus({preventScroll:true});g.focusedButton=keep
    // A held controller button and a double tap both mean one request.
    unlockAt=performance.now()+950
    approve.disabled=true
    setTimeout(()=>{if(approve.isConnected&&performance.now()>=unlockAt)approve.disabled=false},985)
    ask.scrollIntoView?.({block:'nearest'})
  }
  $('newGame').onclick=()=>verify(false)
  if(known)$('swapSave').onclick=()=>verify(true)
  keep.onclick=()=>{ask.hidden=true;$('manageSave').focus({preventScroll:true});g.focusedButton=$('manageSave')}
  approve.onclick=()=>{
    if(drawer.hidden||ask.hidden||performance.now()<unlockAt||approve.disabled)return
    const r=switchBack?book.restore():book.reset()
    if(r==='conflict'){g.lastSave=r;options();return}
    if(r!=='saved'&&r!=='session'){
      const caption=$('askNew').querySelector('p')
      caption.textContent='Storage is busy or full. Your game is still here.'
      return
    }
    ui.reset()
  }
 }
 function close(){
  shelve()
  if(current==='map')map.close?.()
  padFocus(false)
  current='';el.hidden=true
  document.activeElement?.blur?.()
 }
 $('go').onclick=ui.resume
 for(const [page,id] of Object.entries(buttons))$(id).onclick=()=>open(page)
 function key(code){
   if(current==='map'&&map.key(code))return true
   if(code==='Escape'||code==='KeyP'||code==='Backspace'){
     if(code!=='KeyP'&&current==='bag'&&$('threadPage')&&!$('threadPage').hidden)$('threadPick').click()
     else if(code!=='KeyP'&&current==='bag'&&$('houseMarks')&&!$('houseMarks').hidden)$('crestPick').click()
     else ui.resume()
     return true
   }
   if(code==='KeyM'){if(current==='map')ui.resume();else open('map');return true}
   if(code==='Tab'){if(current==='bag')ui.resume();else open('bag');return true}
   if(code==='KeyV'){if(current==='pins')ui.resume();else open('pins');return true}
   if(code==='Slash'){if(current==='help')ui.resume();else open('help');return true}
   if(code==='KeyI'){open('bag');return true}
   if(code==='Enter'||code==='Space'){
     const live=document.activeElement
     if(live?.matches?.('button,a[href]')&&el.contains(live)&&!live.closest('[hidden]'))live.click()
     else if(g.focusedButton&&el.contains(g.focusedButton)&&!g.focusedButton.closest('[hidden]'))g.focusedButton.click()
     else ui.resume()
     return true
   }
   if(!code.startsWith('Arrow'))return false
   const order=[...el.querySelectorAll('button,a[href],input#query')].filter(k=>!k.disabled&&!k.closest('[hidden]')&&k.getClientRects?.().length!==0)
   const currentButton=order.includes(document.activeElement)?document.activeElement:g.focusedButton
   const pos=order.indexOf(currentButton)
   const sign=code==='ArrowLeft'||code==='ArrowUp'?-1:1
   // On a rack, move up or down to the same column. At the edges keep
   // reading through the page so the user can always reach Done.
   let n=pos<0?0:(pos+sign+order.length)%order.length
   if(pos>=0&&(code==='ArrowUp'||code==='ArrowDown')){
     const deck=currentButton.closest('.swatches,.stitched,.pinbook,.wingChoice')
     if(deck){
       const row=order.filter(q=>deck.contains(q))
       const columns=row.findIndex(e=>e.offsetTop>row[0].offsetTop)
       if(columns>0){
         const place=row.indexOf(currentButton)+columns*sign
         if(row[place])n=order.indexOf(row[place])
         else n=sign<0?order.indexOf(row[0])-1:order.indexOf(row.at(-1))+1
       }
     }
   }
   const next=order[(n+order.length)%order.length]
   if(next){g.focusedButton=next;next.focus()}
   return true
 }
 return {open,close,key,get current(){return current},resize(){leaf?.resize();if(current==='map')map.size();else if(current==='pins')retuck?.()}}
}
