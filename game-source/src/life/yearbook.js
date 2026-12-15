// The notebook opens to a familiar face. It never counts the empty pages.
import {escape} from '../guide.js'
import {icon} from '../glyph.js'
import {portrait} from './portraits.js'
import {haunt,memories} from './signatures.js'
import {originalIndex} from './people.js'
import {inscription} from './inscriptions.js'
import {sketch} from './sketches.js'

const sheetSize=12
const violet='<span class="rw-violet" title="Four oh three"><svg viewBox="0 0 86 99" aria-hidden="true">'+
  '<path d="M13 91Q29 60 46 35" fill="none" stroke="#236b50" stroke-width="3"/>'+
  '<path fill="#327857" d="M27 68Q11 62 12 39Q29 49 27 68M22 77Q33 53 63 63Q43 84 22 77"/>'+
  [0,72,144,216,288].map(a=>'<g transform="rotate('+a+' 44 36)"><path fill="#815196" d="M44 39L30 18L43 5L58 16Z"/><path fill="#b78dce" d="M44 39L43 5L58 16Z"/></g>').join('')+
  '<circle cx="44" cy="36" r="8" fill="#ec9926"/><circle cx="45" cy="34" r="5" fill="#ffe38b"/></svg></span>'
const first=name=>name.startsWith('Dr. ')?name:name.split(' ')[0]
const ink=day=>Number.isSafeInteger(day)&&day>0?'Day '+day+' · ':''
const press=(attr,label,extra='')=>'<button '+attr+' '+extra+'>'+label+'</button>'
function note(e){
  if(e.day)return {day:e.day,title:'Met '+(e.place?.startsWith('Near ')?'near '+e.place.slice(5):e.place?.startsWith('Upstairs ')?'upstairs '+e.place.slice(9):'at '+e.place),quote:e.quote}
  if(e.quote)return {day:e.recorded,title:e.place,quote:e.quote}
}
export function classmates(g){
  const profile=g.profile.life||{},signatures=profile.encounters||{}
  const cast=g.life.locals.concat(g.life.visitors||[]),met=profile.met||{},deck=g.friends?.deck||[]
  const people=new Map(cast.map(n=>[n.id,n]))
  const contacts=new Map(deck.filter(q=>q.memory.met).map(q=>[q.n.id,q]))
  const ids=new Set([...Object.keys(met),...contacts.keys(),...Object.keys(signatures)])
  const rows=[]
  for(const id of ids){
    const q=contacts.get(id),n=people.get(id),e=signatures[id]||{}
    if(!n&&!e.name||!q&&!e.name&&!(met[id]>0))continue
    const name=String(n?.name||e.name),seed=n?.seed??e.seed,index=n?.index??originalIndex(id,seed)
    const home=n?haunt(g.world,n,q):e.place
    const role=q?.info.craft||n?.beforeLoan?.role||e.role||n?.role
    const notes=memories(e,q,id),start=note(e)
    if(start)notes.push({...start,key:'first',art:e.margin&&inscription(id,e,'first')?.art})
    if(!notes.length&&q?.info.note)notes.push({quote:q.info.note,title:q.info.craft})
    const last=Math.max(e.seen||0,notes[0]?.day||0,q?.memory.met||0)
    const pressed=!!e.notes?.petal||!!n&&!!profile.four?.day&&(g.life.four?.k===n||g.life.four?.l===n)
    rows.push({n,q,id,name,seed,index,home,role,notes,last,pressed,paper:e.paper,order:e.order||0})
  }
  // Fall back to journal insertion order for people met before the album.
  return rows.reverse().sort((a,b)=>b.last-a.last||b.order-a.order)
}

function empty(kept){
  return '<div class="rw-blank">'+(kept?violet:'')+'<svg aria-hidden="true" viewBox="0 0 192 104">'+
    '<path fill="none" stroke="#998a70" stroke-width="2" stroke-dasharray="5 5" d="M8 72Q30 90 92 63Q118 49 91 40Q72 37 76 53Q85 77 139 29"/>'+
    '<path d="M113 19L181 8L145 66L133 39Z" fill="#f6c36c" stroke="#804037" stroke-width="2"/>'+
    '<path d="M132 37L181 8L129 58Z" fill="#fff0be" stroke="#804037" stroke-width="2"/>'+
    '<path d="M137 43L129 58L141 52Z" fill="#804037"/>'+
    '<path d="M26 31Q31 27 37 33Q38 27 45 26M48 18Q54 17 58 23Q63 18 70 19" fill="none" stroke="#17484c" stroke-width="3" stroke-linecap="round"/></svg>'+
    '<strong>Save me a page?</strong><p>Say hello on campus for a signed portrait.</p></div>'
}
function entry(a,i){
  const m=a.notes[i],name=first(a.name)
  const picture='<div class="rw-print">'+portrait(a.seed,a.index,a.paper)+'<span>'+escape(name)+'</span>'+(a.pressed?violet:'')+'</div>'
  const facts='<div class="rw-copy"><strong>'+escape(a.name)+'</strong>'+
    '<span class="rw-where">'+escape([a.role,a.home].filter(Boolean).join(' · '))+'</span>'
  const keepsake=m?.art?'<i class="rw-kept">'+sketch(m.art,a.index)+'</i>':''
  const story=m?'<div class="rw-memory">'+keepsake+'<span>'+ink(m.day)+escape(m.title)+'</span>'+
    (m.quote?'<p>“'+escape(m.quote)+'”</p>':'')+'</div>':''
  const controls='<div class="rw-actions">'+
    (a.n?press('data-find',icon('plane')+'Find '+escape(name),'class="solid"'):'')+
    (a.notes.length>1?press('data-flip',icon('book')+(i+1<a.notes.length?'Earlier note':'Latest note')):'')+'</div>'
  return '<div class="rw-entry">'+picture+facts+'</div>'+story+controls+'</div>'
}
function photo(a,on){
  return press('data-face="'+escape(a.id)+'"',portrait(a.seed,a.index,a.paper)+'<span>'+escape(a.name)+'</span>',
    'aria-pressed="'+on+'" aria-label="'+escape(a.name)+'"')
}
// Read loose prints straight from the roll. Earlier notes can bring
// back a photograph taken that same day, including a shared class photo.
function tuckIn(open,g,a,day){
  const roll=g.profile.photos?.roll
  if(!Array.isArray(roll)||typeof g.photos?.printURL!=='function')return
  const frames=[],used=new Set()
  for(const f of roll.slice(0,12)){
    // The camera rotates through fourteen slots, including two spares.
    if(!Number.isInteger(f?.slot)||f.slot<0||f.slot>=14||used.has(f.slot))continue
    used.add(f.slot)
    if(f.sitter===a.id||Array.isArray(f.guests)&&f.guests.includes(a.id))frames.push(f)
  }
  if(!frames.length)return
  if(day)frames.sort((x,y)=>Number(y.day===day)-Number(x.day===day))
  const card=open.querySelector('.rw-entry'),doc=card.ownerDocument
  function next(){
    if(!open.parentNode||card.parentNode!==open)return
    while(frames.length){
      const f=frames.shift()
      let url
      try{url=g.photos.printURL(f.slot)}catch{continue}
      if(typeof url!=='string'||!url.startsWith('data:image/jpeg;base64,'))continue
      const mount=doc.createElement('figure'),paper=doc.createElement('span'),img=doc.createElement('img')
      mount.className='rw-snapshot'
      mount.hidden=true
      const group=Array.isArray(f.guests)&&f.guests.length
      img.alt=(group?'Group photograph with ':f.id==='together'?'Me with ':'My photograph of ')+a.name
      img.decoding='async'
      img.draggable=false
      paper.append(img)
      mount.append(paper)
      if(Number.isSafeInteger(f.day)&&f.day>0){
        const caption=doc.createElement('figcaption')
        caption.textContent='Day '+f.day
        mount.append(caption)
      }
      card.append(mount)
      img.onload=()=>{
        img.onload=img.onerror=null
        if(card.parentNode!==open)return
        mount.hidden=false
        card.classList.add('rw-illustrated')
      }
      img.onerror=()=>{
        img.onload=img.onerror=null
        mount.remove()
        next()
      }
      img.src=url
      return
    }
  }
  next()
}
export function showYearbook(host,g,ui,memory=null){
  if(!host)return
  const rows=classmates(g)
  if(!rows.length){host.innerHTML=empty(g.profile.life?.four?.day);return}
  const alpha=rows.slice().sort((a,b)=>a.name.localeCompare(b.name,'en-CA'))
  const ribbon=g.life.reunion?.bookmark?.()
  const id=memory?.id||ribbon?.id
  const initial=id?Math.max(0,rows.findIndex(q=>q.id===id)):0
  let sheet=Math.floor(initial/sheetSize),sorted=false,chosen=rows[initial]
  let page=memory?Math.max(0,chosen.notes.findIndex(q=>q.title===memory.note)):
    ribbon&&chosen.id===id?Math.max(0,chosen.notes.findIndex(q=>q.key===ribbon.key)):0
  host.innerHTML='<div class="rw-open" aria-live="polite"></div><div class="rw-prints"></div>'
  const open=host.querySelector('.rw-open'),prints=host.querySelector('.rw-prints')
  const turn=()=>g.sound?.('page')
  function show(){
    open.innerHTML=entry(chosen,page)
    tuckIn(open,g,chosen,page?chosen.notes[page]?.day:null)
    const go=open.querySelector('[data-find]'),flip=open.querySelector('[data-flip]')
    if(go)go.onclick=()=>{
      const {n,q}=chosen
      if(!q||!g.friends.go?.(q.id)){
        g.navigate({id:'hello-'+n.id,name:n.name,x:n.x,y:n.y,z:n.z,upstairs:n.slot?.upstairs})
      }
      g.life.reunion?.find?.(n,chosen.notes[page]?.key)
      ui.resume()
    }
    if(flip)flip.onclick=()=>{
      page=(page+1)%chosen.notes.length
      show();turn()
      open.querySelector('[data-flip]')?.focus({preventScroll:true})
    }
  }
  function gallery(){
    const all=sorted?alpha:rows,start=sheet*sheetSize
    const slice=all.slice(start,start+sheetSize)
    let ctrl=''
    if(rows.length>sheetSize){
      ctrl='<div class="rw-leafs">'+press('data-back','←','aria-label="Previous page"')+
        press('data-sort',sorted?'By name':'Recent','aria-label="Sort by '+(sorted?'recent conversations':'name')+'"')+
        press('data-next','→','aria-label="Next page"')+'</div>'
    }
    prints.innerHTML=ctrl+'<div class="rw-gallery">'+slice.map(a=>photo(a,a===chosen)).join('')+'</div>'
    for(const button of prints.querySelectorAll('[data-face]'))button.onclick=event=>{
      chosen=slice.find(q=>q.id===button.dataset.face)
      page=0
      for(const other of prints.querySelectorAll('[data-face]'))other.setAttribute('aria-pressed',String(other===button))
      turn();show()
      if(!event?.detail)open.querySelector('button')?.focus({preventScroll:true})
      open.scrollIntoView?.({block:'nearest'})
    }
    if(ctrl){
      const pageCount=Math.ceil(all.length/sheetSize)
      const change=(key,step)=>{
        const selector='[data-'+key+']'
        prints.querySelector(selector).onclick=()=>{
          if(step)sheet=(sheet+step+pageCount)%pageCount
          else{sorted=!sorted;sheet=0}
          turn();gallery()
          prints.querySelector(selector).focus({preventScroll:true})
        }
      }
      change('back',-1);change('sort',0);change('next',1)
    }
  }
  show()
  if(rows.length>1)gallery()
}
