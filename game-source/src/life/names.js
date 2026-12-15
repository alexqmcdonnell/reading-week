// Names are earned. The first time you meet someone you just chat. The
// next time you trade names. After that they might remember yours, and
// you try to remember theirs: right on is a real connection, close gets
// a friendly correction. No list of names to look up; that's the game.

const first=n=>{
  const s=String(n?.name||'').trim()
  if(!s)return ''
  return s.startsWith('Dr. ')?s.split(' ').slice(0,2).join(' '):s.split(' ')[0]
}
const clean=s=>String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/^(dr\.?\s+)/,'').replace(/[^a-z]/g,'')
function distance(a,b){
  const m=a.length,n=b.length,row=Array.from({length:n+1},(_,j)=>j)
  for(let i=1;i<=m;i++){
    let prev=row[0];row[0]=i
    for(let j=1;j<=n;j++){
      const t=row[j]
      row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1))
      prev=t
    }
  }
  return row[n]
}
export function judge(guess,name){
  const a=clean(guess),b=clean(name)
  if(!a)return 'blank'
  if(a===b)return 'exact'
  const d=distance(a,b)
  if(d<=(b.length>5?2:1)||b.length>3&&(b.startsWith(a)&&a.length>=3||a.startsWith(b)))return 'close'
  return 'wrong'
}

// One small paper card for typing a name. Works with a keyboard or the
// phone's own keyboard; Skip is always there.
function card(){
  let el=document.getElementById('nameCard')
  if(el)return el
  el=document.createElement('form')
  el.id='nameCard';el.hidden=true;el.autocomplete='off'
  el.innerHTML='<label for="nameField"></label><div><input id="nameField" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button type="submit">Say it</button></div><button type="button" class="skip">Not sure</button>'
  document.body.appendChild(el)
  return el
}
export function ask(g,question,placeholder=''){
  const el=card(),field=el.querySelector('input'),label=el.querySelector('label'),skip=el.querySelector('.skip')
  return new Promise(resolve=>{
    label.textContent=question
    field.value='';field.placeholder=placeholder
    el.hidden=false;g.typing=true
    document.exitPointerLock?.()
    const done=v=>{
      el.hidden=true;g.typing=false
      el.onsubmit=skip.onclick=field.onkeydown=null
      field.blur()
      resolve(v)
    }
    el.onsubmit=e=>{e.preventDefault();done(field.value.trim())}
    skip.onclick=()=>done('')
    field.onkeydown=e=>{if(e.code==='Escape'){e.stopPropagation();done('')}}
    setTimeout(()=>field.focus({preventScroll:true}),30)
  })
}

// Meeting someone officially is a little celebration: their face, their
// name and where you met, pinned up for a moment like a new yearbook page.
let portraits=null
function celebrate(g,n,where){
  const doc=globalThis.document
  if(!doc)return
  let el=doc.getElementById('metCard')
  if(!el){
    el=doc.createElement('div');el.id='metCard';el.setAttribute('aria-live','polite')
    el.innerHTML='<canvas width="160" height="160"></canvas><div><small>You met</small><b></b><span></span></div>'
    doc.body.appendChild(el)
  }
  const c=el.querySelector('canvas'),ctx=c.getContext('2d')
  ctx.fillStyle='#f6ba47';ctx.fillRect(0,0,160,160)
  try{
    if(g.renderer?.getRenderTarget&&Number.isFinite(n.seed)){
      portraits??=import('../actors/portrait-ui.js')
      portraits.then(({createPortrait})=>{
        const studio=createPortrait(g.renderer,n.seed)
        try{studio.draw(c,{slot:n.slot,role:n.role,stitch:n.stitch},'face')}finally{studio.dispose()}
      }).catch(()=>{})
    }
  }catch{}
  el.querySelector('b').textContent=n.name
  el.querySelector('span').textContent=where
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on')
  g.sound?.('unlock')
  clearTimeout(el.timer);el.timer=setTimeout(()=>el.classList.remove('on'),4600)
}

export function names(g,profile,say){
  const store=profile.names&&typeof profile.names==='object'?profile.names:(profile.names={you:'',people:{}})
  store.people??={}
  const today=()=>Math.max(1,Math.floor(g.day||1))
  const rec=n=>store.people[n.id]??={}
  const busy=()=>!!g.typing
  function hold(n,s){n.chatUntil=Math.max(n.chatUntil||0,g.time+s);n.interestUntil=n.chatUntil}
  function later(s,f){
    const at=g.time+s
    const tick=()=>{if(g.time>=at)f();else requestAnimationFrame(tick)}
    requestAnimationFrame(tick)
  }
  async function introduce(n,r){
    r.intro=today()
    if(!store.you){
      hold(n,60)
      const you=await ask(g,first(n)+' is waiting. What’s your name?','Your name')
      if(!you){r.intro=0;hold(n,2.5);say(n,'Ha, a person of mystery. Next time, then.',2.6,true);return}
      store.you=you.slice(0,24)
      g.save?.()
    }
    hold(n,3)
    say(n,'Nice to meet you, '+store.you+'!',3,true)
    r.rapport=(r.rapport||0)+1
    celebrate(g,n,r.where||place(n))
    g.save?.()
  }
  function place(n){
    const w=g.world,room=w.indoor?.(n.x,n.z)
    return (n.role&&n.role!=='student'?n.role+' · ':'')+(room?.name||w.district?.(n.x,n.z)||'Bellwether')
  }
  // An official meeting after doing something together. Returns false if
  // you'd already been introduced.
  function meet(n,where,opening){
    if(!n?.id||!first(n))return false
    const r=rec(n)
    if(r.intro){
      r.rapport=(r.rapport||0)+1
      hold(n,3);say(n,opening||('Good riding, '+(store.you||'friend')+'!'),3,true)
      return false
    }
    r.where=where||place(n)
    hold(n,4)
    say(n,(opening?opening+' ':'')+'I’m '+first(n)+', by the way.',3.6,true)
    later(1.7,()=>introduce(n,r))
    return true
  }
  async function recall(n,r){
    r.quiz=today()
    hold(n,60)
    const guess=await ask(g,'And you’re…?','Their first name')
    const name=first(n),verdict=judge(guess,name)
    let line
    if(verdict==='exact'){
      r.rapport=(r.rapport||0)+3;r.remembered=(r.remembered||0)+1
      line=['You remembered! That made my day.','Yes! Good memory, '+store.you+'.','That’s me. Good to see you, '+store.you+'.'][(r.remembered-1)%3]
      g.sound?.('success')
    }else if(verdict==='close'){
      r.rapport=(r.rapport||0)+1
      line='Close! It’s '+name+'.'
    }else{
      line=verdict==='blank'?'It’s '+name+'. Don’t worry, there’s a lot of us.':'Ha, no. It’s '+name+'.'
    }
    hold(n,3.2)
    say(n,line,3.2,true)
    g.save?.()
  }
  // Called by a conversation. Returns a line to say now, or null to let
  // the ordinary chat run.
  function turn(n,count){
    if(!n?.id||!first(n)||busy()||n.mode==='goose'||n.mode==='dog'||n.club)return null
    const r=rec(n)
    if(count<2&&!r.intro)return null
    if(!r.intro){
      const line=['I don’t think we’ve properly met. I’m '+first(n)+'.','We keep running into each other! I’m '+first(n)+'.','Hey again. I’m '+first(n)+', by the way.'][(n.index??0)%3]
      later(1.6,()=>introduce(n,r))
      hold(n,4)
      return line
    }
    if(r.quiz===today()||r.intro===today()||(r.remembered||0)>=2)return null
    const knowsYou=store.you&&(r.rapport||0)>=1
    const line=knowsYou?'Hey, '+store.you+'! Good to see you.':'Oh hey, it’s you again!'
    later(1.5,()=>recall(n,r))
    hold(n,4)
    return line
  }
  // A familiar face across the path: a glance and a word.
  function familiar(n){
    const r=store.people[n.id]
    if(r?.intro&&store.you&&(r.rapport||0)>=2)return 'Hey, '+store.you+'!'
    return r?.intro?'Oh, hey!':['Hey, don’t I know you?','Hi again!','Oh, hello!'][(n.index??0)%3]
  }
  return {turn,familiar,meet,introduced:n=>!!store.people[n.id]?.intro,get you(){return store.you},rapport:n=>store.people[n.id]?.rapport||0}
}
