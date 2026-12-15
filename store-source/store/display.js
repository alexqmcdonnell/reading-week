import {bundle,readFile} from './bundle.js'
import {inventory} from './inventory.js'
const {files,films,shots}=inventory
const items=films.concat(shots)
const $=id=>document.getElementById(id)
const all=sel=>[...document.querySelectorAll(sel)]
function el(tag,cn,parent,content) {
  const node=document.createElement(tag)
  if(cn)node.className=cn
  if(content!=null)node.textContent=content
  if(parent)parent.append(node)
  return node
}
function icon(name,parent,cn='') {
  const ns="http://www.w3.org/2000/svg"
  const a=document.createElementNS(ns,'svg')
  a.setAttribute('aria-hidden','true')
  if(cn)a.setAttribute('class',cn)
  const symbol=document.createElementNS(ns,'use')
  symbol.setAttribute('href','#'+name)
  a.append(symbol)
  parent.append(a)
  return a
}
function image(parent,src,alt='',lazy=true) {
  const im=el('img','',parent)
  im.alt=alt
  if(lazy)im.loading='lazy'
  im.src=src
  return im
}
function action(parent,fn,aria='',cn='') {
  const b=el('button',cn,parent)
  if(aria)b.setAttribute('aria-label',aria)
  b.addEventListener('click',fn)
  return b
}
function linkedFile(parent,record,label,download=true) {
  const a=el('a','',parent)
  a.href=record.src
  if(download)a.download=record.name.split('/').at(-1)
  icon(download?'down':'file',a)
  a.append(label)
  return a
}
function number(n) {return n>=1e6?(n/1e6).toFixed(1)+' MB':Math.ceil(n/1e3)+' KB'}
function inGroup(group) {return files.filter(x=>x.group===group)}
function isCurrent(el,active,value='true') {
  if(active)el.setAttribute('aria-current',value)
  else el.removeAttribute('aria-current')
}
const film=$('film'),still=$('poster'),viewer=$('viewer'),strip=$('strip'),position=$('position'),launch=$('openMedia'),overlay=$('overlay'),expand=$('expandMedia'),lightbox=$('lightbox')
let index=0,showing=false,gesture=null,lastIndex=-1,trial=0
const unavailable=$('offlineFilm')
const options=items.map(({id,code,title},i)=>{
  const b=action(strip,()=>select(i),(code?'Trailer · ':'Screenshot · ')+title)
  b.title=title
  image(b,'thumbs/'+id+'.jpg','',false)
  if(code)icon('play',b)
  return b
})
position.max=String(items.length)
function track() {
  if(strip.clientWidth===0)return
  const thumb=options[index]
  const gap=thumb.getBoundingClientRect().left-strip.getBoundingClientRect().left
  if(gap<0||gap+thumb.offsetWidth>strip.clientWidth+1)
    strip.scrollLeft+=gap-(strip.clientWidth-thumb.offsetWidth)*.5
}
function select(id) {
  const i=(Number(id)+items.length)%items.length
  const m=items[i]
  if(!m)return
  const movie=!!m.code
  index=i
  unavailable.hidden=true
  trial++
  showing=false
  film.pause()
  film.hidden=true
  still.hidden=false
  launch.hidden=false
  overlay.hidden=!movie
  expand.hidden=false
  launch.classList.toggle('zoom',!movie)
  launch.setAttribute('aria-label',movie?'Play '+m.title:lightbox.open?'Next image':'Enlarge '+m.title)
  const poster=movie?(lightbox.open?'film/'+m.id+'.jpg':'thumbs/'+m.id+'-wide.jpg'):'shots/'+m.id+'.jpg'
  still.alt=m.alt
  still.src=poster
  overlay.querySelector('strong').textContent=m.title
  $('songBy').hidden=!movie
  $('credit').textContent=movie?m.track+' · Jason Shaw':m.title+' · Screenshot '+(i-films.length+1)+' of '+shots.length
  if(movie) {
    const src='film/'+m.code+'.mp4'
    if(film.getAttribute('src')!==src)film.src=src
    film.setAttribute('aria-label',m.title)
    film.poster=poster
  }
  const label=(i+1)+' of '+items.length+' · '+m.title
  $('viewTitle').textContent=label
  $('current').textContent=label
  $('raw').href=movie?'film/'+m.code+'.mp4':poster
  $('raw').download=m.title+(movie?'.mp4':'.jpg')
  $('raw').textContent=movie?'Save 720p':'Save image'
  options.forEach((b,j)=>isCurrent(b,i===j))
  position.value=String(i+1)
  position.setAttribute('aria-valuetext',label)
  requestAnimationFrame(track)
}
function stop() {
  const focused=document.activeElement===film
  select(index)
  if(focused)launch.focus({preventScroll:true})
}
function failedFilm(reason){
  const m=items[index]
  if(!m?.code||!showing||!film.error&&reason?.name!=='NotSupportedError')return
  const focused=document.activeElement===film||document.activeElement===launch
  showing=false
  film.pause()
  film.hidden=true
  still.hidden=false
  unavailable.hidden=false
  $('saveFilm').href='film/'+m.code+'.mp4'
  $('saveFilm').download=m.title+'.mp4'
  if(focused)$('replayFilm').focus({preventScroll:true})
}
film.addEventListener('error',failedFilm)
$('replayFilm').addEventListener('click',()=>playFilm(true))
async function playFilm(again=false) {
  const start=++trial
  const focus=document.activeElement===launch||document.activeElement===$('replayFilm')
  unavailable.hidden=true
  if(again||film.error)film.src='film/'+items[index].code+'.mp4'
  showing=true
  launch.hidden=overlay.hidden=expand.hidden=still.hidden=true
  film.hidden=false
  try {
    await film.play()
    if(focus&&showing&&trial===start)film.focus({preventScroll:true})
  } catch(err) {
    if(trial!==start||!showing)return
    // Browsers in data-saver mode sometimes want a tap on native play.
    film.hidden=false
    failedFilm(err)
  }
}
function enlarge(i=index,play=false) {
  if(lightbox.open)return
  lastIndex=index
  film.pause()
  $('expanded').append(viewer)
  lightbox.showModal()
  select(i)
  viewer.focus({preventScroll:true})
  if(play)playFilm()
}
lightbox.addEventListener('close',()=>{
  film.pause()
  $('dock').append(viewer)
  select($('store').hidden?lastIndex:index)
})
for(const dialog of [lightbox,$('transfer')]){
  dialog.querySelector('.dismiss').addEventListener('click',()=>dialog.close())
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  })
}
film.addEventListener('ended',stop)
launch.addEventListener('click',()=>items[index].code?playFilm():lightbox.open?select(index+1):enlarge())
expand.addEventListener('click',()=>enlarge())
$('older').addEventListener('click',()=>select(index-1))
$('newer').addEventListener('click',()=>select(index+1))
position.addEventListener('input',()=>select(+position.value-1))
viewer.addEventListener('keydown',e=>{
  if([position,film].includes(e.target)||e.altKey||e.ctrlKey||e.metaKey)return
  const step={ArrowLeft:-1,ArrowRight:1}[e.key]
  if(step){
    e.preventDefault()
    const focus=strip.contains(document.activeElement)
    select(index+step)
    if(focus)options[index].focus({preventScroll:true})
  }else if(e.target===viewer&&[' ','Enter'].includes(e.key)){
    e.preventDefault()
    if(showing){if(film.paused)film.play().catch(()=>{});else film.pause()}
    else launch.click()
  }
})
launch.addEventListener('pointerdown',e=>{
  gesture=e.isPrimary&&e.pointerType!=='mouse'?{x:e.clientX,y:e.clientY}:null
})
launch.addEventListener('pointercancel',()=>gesture=null)
launch.addEventListener('pointerup',e=>{
  const g=gesture
  gesture=null
  if(!g)return
  const delta=e.clientX-g.x
  if(Math.abs(delta)<42||Math.abs(delta)<Math.abs(e.clientY-g.y)*1.8)return
  const absorb=ev=>{ev.preventDefault();ev.stopImmediatePropagation()}
  launch.addEventListener('click',absorb,{once:true,capture:true})
  setTimeout(()=>launch.removeEventListener('click',absorb,true),240)
  select(index+(delta<0?1:-1))
})
window.addEventListener('resize',track)
all('[data-shot]').forEach(b=>{
  const i=items.findIndex(m=>m.id===b.dataset.shot)
  b.addEventListener('click',()=>enlarge(i))
})
for(const m of films){
  const list=$(m.code+'Text')
  for(const [i,scene] of m.scenes.entries()){
    const li=el('li','',list)
    el('time','',li,'0:'+String(i*2).padStart(2,'0')).dateTime='PT'+i*2+'S'
    el('span','',li,scene)
  }
}
for(const m of shots) {
  const b=action($('libraryShots'),()=>enlarge(items.indexOf(m)),'Enlarge '+m.title)
  image(b,'shots/'+m.id+'.jpg',m.alt)
}
function openSection() {
  const hash=location.hash.slice(1)
  const target=$(hash)
  const focus=target?.closest('.view')||$('store')
  if(lightbox.open)lightbox.close()
  if($('transfer').open)$('transfer').close()
  if(focus.id!=='store'&&showing)stop()
  for(const view of all('.view'))view.hidden=view!==focus
  for(const tab of all('[data-tab]'))isCurrent(tab,tab.dataset.tab===focus.id,'page')
  document.title='Reading Week · '+({store:'Steam store preview',library:'Library preview',kit:'Media kit'})[focus.id]
  if(hash) {
    if(target?.closest('.view')&&target!==focus)target.scrollIntoView({block:'start'})
    else window.scrollTo(0,0)
  }
  requestAnimationFrame(track)
}
document.querySelector('.skip').addEventListener('click',e=>{
  e.preventDefault()
  $('main').focus({preventScroll:true})
  $('main').scrollIntoView({block:'start'})
})
window.addEventListener('hashchange',openSection)
for(const link of all('[data-launch]'))link.addEventListener('click',()=>film.pause())
window.addEventListener('pagehide',()=>film.pause())
const transfer=$('transfer'),save=$('save'),retry=$('retry'),progress=transfer.querySelector('progress')
const jobs=new Map()
let request=null,last=null
function launchDownload(file=null) {
  last=file
  const name=file?file.name.split('/').at(-1):'Reading Week - Media kit.zip'
  const job=request={id:name}
  $('downloadTitle').textContent=file?file.title:'Reading Week · Complete media kit'
  retry.hidden=save.hidden=true
  progress.value=0
  progress.hidden=false
  $('preparing').textContent='Preparing '+name+'…'
  if(!transfer.open)transfer.showModal()
  const report=n=>{
    if(request===job)progress.value=n*100
  }
  let work=jobs.get(name)
  if(!work){
    work=(file?readFile(file,report):bundle('Reading Week',files,report)).then(blob=>{
      const rec={url:URL.createObjectURL(blob),size:blob.size}
      return rec
    }).catch(err=>{jobs.delete(name);throw err})
    jobs.set(name,work)
  }else progress.removeAttribute('value')
  work.then(rec=>{
    if(request!==job)return
    $('preparing').textContent=name+' · '+number(rec.size)+' · Verified'
    progress.hidden=true
    save.href=rec.url;save.download=name
    save.hidden=false
    save.focus({preventScroll:true})
  }).catch(()=>{
    if(request!==job)return
    $('preparing').textContent='Couldn’t verify the download. Check your connection and try again.'
    progress.hidden=true
    retry.hidden=false
  })
}
transfer.addEventListener('close',()=>{request=null})
retry.addEventListener('click',()=>launchDownload(last))
$('pack').addEventListener('click',()=>launchDownload())
$('packSize').textContent=number(files.reduce((s,f)=>s+f.size,0))+' · '+files.length+' files'
for(const record of inGroup('movie')) {
  const m=items.find(s=>s.id===record.key)
  const card=el('div','mediaItem',$('masters'))
  const b=action(card,()=>enlarge(items.indexOf(m),true),'Play '+m.title,'movieImg')
  image(b,'thumbs/'+m.id+'-wide.jpg',m.alt)
  icon('play',b,'postericon')
  const meta=el('div','mediaDesc',card)
  el('strong','',meta,m.title)
  el('span','',meta,'Music · '+m.track+' by Jason Shaw')
  el('br','',meta)
  const d=action(meta,()=>launchDownload(record),'Download '+m.title+' master')
  icon('down',d)
  d.append('1080p · '+number(record.size))
  linkedFile(meta,inGroup('poster').find(r=>r.key===m.id),'Poster')
}
for(const [group,container,type] of [['art','capsules',''],['icon','icons','marks'],['shot','gallery','capture']]){
  for(const rec of inGroup(group)) {
    const card=el('div','mediaItem '+type,$(container))
    let drawer
    if(type==='capture') {
      const i=items.findIndex(m=>m.id===rec.key)
      drawer=action(card,()=>enlarge(i),'Enlarge '+rec.title,'mediaThumb')
    }else{
      drawer=el('a','mediaThumb',card)
      drawer.href=rec.src
      if(/icns|\.ico/.test(rec.src))drawer.download=rec.name.split('/').at(-1)
      else {drawer.target='_blank';drawer.rel='noopener'}
    }
    image(drawer,rec.thumb||rec.src,rec.title)
    const meta=el('div','mediaDesc',card)
    el('strong','',meta,rec.title)
    el('span','',meta,rec.desc)
    el('br','',meta)
    linkedFile(meta,rec,'Save · '+number(rec.size))
  }
}
for(const f of inGroup('copy')){
  const card=el('div','mediaDesc',$('copy'))
  el('strong','',card,f.title)
  linkedFile(card,f,'Open text',false)
  linkedFile(card,f,'Save · '+number(f.size))
}
select(0)
openSection()

