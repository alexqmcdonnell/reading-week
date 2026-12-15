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
    g.save?.()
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
  return {turn,familiar,get you(){return store.you},rapport:n=>store.people[n.id]?.rapport||0}
}
