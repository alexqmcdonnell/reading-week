import {school} from './classmate.js'
import {inside,record,read,route} from './lawn.js'
import {alleys} from './alleys.js'
import {flatten} from './grass.js'
const {sin,PI,hypot,max,min,abs}=Math

function trace(g,accept){
  const w=g.world,p=g.player
  let was=null,marks=null
  return function sample(dt){
    if(!(dt>0&&dt<=.108)||!inside(p.x,p.z)||g.cinema||g.fly||g.menu||g.activity||g.nav?.racing||
       g.lockPlayer||p.mode!=='foot'&&p.mode!=='bike'||!p.grounded||p.climb||p.airborneRoof){
      was=marks=null
      return
    }
    const x=p.x,z=p.z,r=w.path(x,z)
    const moved=was&&p.mode===was.mode&&hypot(x-was.x,z-was.z)<dt*26+.13
    if(!moved||abs(w.height(x,z)-p.y)>.34)marks=null
    if(moved&&r>.08){
      if(!marks&&was.r<=.08)marks=[[was.x,was.z]]
      if(marks){
        const a=marks.at(-1)
        if(hypot(a[0]-x,a[1]-z)>.53)marks.push([x,z])
        if(marks.length>142)marks=null
      }
    }else if(marks){
      if(marks.length>=6){
        const a=marks.at(-1)
        if(hypot(a[0]-x,a[1]-z)<.28)marks.pop()
        marks.push([x,z])
        const cut=record(w,marks,g.day)
        if(cut)accept(cut)
      }
      marks=null
    }
    was={x,z,r,mode:p.mode}
  }
}

function pencil(c,k,cut){
  if(!cut||!(k>.98))return
  const line=cut.line
  c.save()
  c.lineCap='round';c.lineJoin='round'
  const width=max(.33,min(.64,1.48/k))
  const alpha=min(1,(k-.98)*.9)
  c.beginPath()
  for(const [x,z] of line)c.lineTo(x,z)
  c.strokeStyle='#fff0c1';c.globalAlpha=.68*alpha;c.lineWidth=width*2.91;c.stroke()
  c.lineWidth=width;c.strokeStyle='#504641';c.globalAlpha=.8*alpha;c.stroke()
  c.beginPath();c.moveTo(...line[0])
  for(let i=1;i<line.length;i++)c.lineTo(line[i][0]+sin(2.1*i)*.39,line[i][1]+sin(4.3*i)*.32)
  c.globalAlpha=.47*alpha;c.lineWidth=width*.69;c.stroke()
  c.restore()
}

export function footprints(g){
  const w=g.world,notes=g.profile.notes
  const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  const today=max(g.day,g.profile.days||1)
  let cut=read(w,notes?.footpath,today),practice=null
  let pulse=-10,flight=null,scratch=false,imprinted=false
  const stones=g.scene&&alleys(g)
  const sample=trace(g,q=>{
    // One compact impression. A bad impression from an earlier layout
    // can be replaced, but never rewrite it just for opening a save.
    if(!notes)return
    cut=q
    notes.footpath=q.raw
    practice=school(g,q)
    flight=g.nav
    pulse=g.time
    scratch=true
    if(flight&&g.paperInAir?.visible)g.sound('page',g.player.x,g.player.z,.64)
    g.save()
  })
  if(cut){
    practice=school(g,cut)
    if(today>cut.raw.day){
      flatten(g,cut.line)
      imprinted=true
    }
  }
  function update(dt){
    stones?.update()
    if(!cut)sample(dt)
    // Avoid an abrupt change underfoot if the rider is right here at
    // midnight. The first trip away is the only runtime upload.
    if(cut&&!imprinted&&g.day>cut.raw.day&&
      (g.player.x+49)**2+(g.player.z+43)**2>65**2){
      flatten(g,cut.line)
      imprinted=true
    }
    const age=g.time-pulse
    if(age>1.14)return
    if(scratch&&age>.16){
      scratch=false
      if(!g.activity&&!g.cinema)g.sound('sketch',g.player.x,g.player.z,.77)
    }
    const s=g.paperInAir
    if(!quiet&&flight&&flight===g.nav&&s?.visible&&!g.activity){
      const t=age/1.14
      s.rotateY(.57*sin(PI*t)*sin(PI*4*t))
      s.rotateX(.115*sin(PI*t)*sin(PI*2*t))
    }
  }
  function guide(path,nav){
    if(!cut||g.activity||!nav||nav.racing||nav.airmail||nav.bike||nav.friend||nav.guide||nav.offshore)return path
    return route(w,path,cut)
  }
  return {ink(c,k){pencil(c,k,cut);stones?.ink(c,k)},guide,before:dt=>practice?.(dt),reply:n=>practice?.reply(n),update}
}
