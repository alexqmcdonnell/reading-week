import {icon} from '../glyph.js'
import {acetate,side} from '../jubilee/song.js'
import {jacket} from '../jubilee/jacket.js'
import {master} from '../jubilee/master.js'
import {drawing} from './rotoscope.js'
import {pocket} from './flick.js'
import {tear,printSheet} from './copies.js'
const {max}=Math
const tile=(c,w,h)=>{
   c.width=w;c.height=h
   return c.getContext('2d')
}
function copy(g,kind,c,landing){
   if(kind==='sound'||kind==='jacket'){
      const record=acetate(g.profile)
      if(!record)return
      if(kind==='sound'){
         g.radio?.vinylReady?.()
         return master(side(record.pins),g.radio?.vinyl)
      }
      jacket(tile(c,1440,1440),record)
      return c.toDataURL('image/jpeg',.966)
   }
   const k=g.kine?.clip
   if(kind==='gif'&&k)return pocket(c,k)
   if(kind==='folio'&&k){
      tear(tile(c,1545,2000),k)
      return printSheet(c,'Reading Week - '+(k.d/10).toFixed(1)+' m')
   }
   if(kind==='map'&&g.wren.current.n){
      g.wren.print(tile(c,1920,1440))
      return c.toDataURL('image/jpeg',.96)
   }
   if(kind==='dart'&&landing&&g.wren.current.n){
      landing(tile(c,1545,2000),g)
      return printSheet(c,'Reading Week - Island edition '+g.wren.current.n)
   }
}
function collect(g,kind,name,button,landing){
   const c=document.createElement('canvas')
   const a=document.createElement('a')
   let url
   try{
     const contents=copy(g,kind,c,landing)
     if(!contents)throw Error('Missing plate')
     if(typeof contents!=='string')url=URL.createObjectURL(contents)
     a.download='Reading-Week-'+name
     a.href=url||contents
     a.hidden=true
     document.body.appendChild(a)
     a.click()
     g.sound?.('stamp')
   }catch{
     const label=button.querySelector('span')
     if(label)label.textContent='Try again'
   }finally{
     c.width=c.height=1
     a.remove()
     if(url)setTimeout(()=>URL.revokeObjectURL(url),45000)
   }
}
function print(g,root,label,plate,title,buttons,landing){
  const article=document.createElement('div')
  article.className='reprint'
  article.innerHTML='<canvas width="264" height="160" aria-hidden="true"></canvas><div><strong></strong><small></small></div><div class="pressbar"></div>'
  article.querySelector('strong').textContent=title
  article.querySelector('small').textContent=label
  const c=article.querySelector('canvas')
  plate(c)
  for(const [key,glyph,name,format,subtitle] of buttons){
     const el=document.createElement('button')
     const ext=format.split('.').at(-1).toUpperCase()
     el.innerHTML=icon(glyph)+'<span>'+name+'</span><small>'+ext+'</small>'
     el.setAttribute('aria-label',subtitle+' · '+ext)
     el.onclick=()=>collect(g,key,format,el,landing)
     article.querySelector('.pressbar').appendChild(el)
  }
  root.appendChild(article)
}
export function takehome(root,g,landing,flightPrint){
 const track=g.profile?.notes?.waltz&&acetate(g.profile)
 if(track){
   const stamp=track.title.replaceAll(' ','-').replace(':','.')
   g.radio?.vinylReady?.()
   print(g,root,'Finch House · Stereo',c=>jacket(tile(c,248,248),track),track.title,[
     ['sound','note','Save song',stamp+'.wav','Save your four-pin waltz'],
     ['jacket','disc','Cover',stamp+'.jpg','Save the record sleeve']
   ])
 }
 const k=g.kine?.clip
 if(k){
   const top=max(0,k.frames.findIndex(q=>q.h===k.high))
   const label=(k.d/10).toFixed(1)+' m · Huntsman Film Society'
   print(g,root,label,c=>drawing(tile(c,264,160),(top+.5)/k.frames.length,264,160,k),'My long jump',[
     ['gif','movie','Save film','Long-Jump.gif','Save your jump as a short animation'],
     ['folio','snip','Cut &amp; flip','Flipbook.pdf','Print and cut out your flipbook']
   ])
 }
 const m=g.wren?.current
 if(m?.n){
   const list=[['map','map','Save map','Edition-'+m.n+'.jpg','Save your campus map']]
   if(landing)list.push(['dart','plane','Fold &amp; fly','Plane-'+m.n+'.pdf','Print your map as a paper plane'])
   print(g,root,'Edition '+m.n+' · Wren Press',c=>flightPrint?flightPrint(tile(c,264,198),g):g.wren.print(tile(c,264,198)),'My island',list,landing)
 }
}

