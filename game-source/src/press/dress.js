import {keepsakes,keepsakeNote} from '../actors/colours.js'
import {patches} from '../kit.js'
import {cutWing} from './wings.js'
import {activeEdition} from './nightflight.js'
import {arms,legacy} from '../college/arms.js'
import {icon} from '../glyph.js'

function patch(k){
 return '<canvas data-insignia="'+k+'" aria-hidden="true" width="128" height="144"></canvas>'
}
function setButton(host,button,query){
 for(const q of host.querySelectorAll(query))q.setAttribute('aria-pressed',String(button===q))
}
export function fabric(pr){
 const focus=pr.gear.crest
 const marks=patches(pr)
 const main=marks.includes(focus)?focus:'bell'
 const tag='<button id="crestPick" aria-controls="houseMarks" aria-expanded="false">'+patch(main)+'<span>Crests</span></button>'
 const label='<div id="crestSample" hidden>'+patch(main)+'<div aria-live="polite">'+
   '<strong id="crestFaculty"></strong><small id="crestCharm"></small></div>'+
   '<button id="crestGiver" hidden>'+icon('book')+'<span></span></button></div>'
 // A gift is a conversation, not a checklist. Only show what you've earned.
 const box='<div id="houseMarks" role="group" aria-label="Your crests" class="stitched" hidden>'+marks.map(key=>{
   const won=pr.stamps['colours.'+key]
   return '<button data-college="'+key+'" aria-pressed="'+(main===key)+'"'+
    (won?' aria-label="'+legacy[key][0]+' · '+keepsakes[key]+'"':'')+'>'+
    patch(key)+'<span>'+legacy[key][0]+'</span>'+(won?icon('stars'):'')+'</button>'
 }).join('')+'</div>'
 return {tag,label,box}
}
export function wingPocket(g){
 if(!g.glider?.can)return ''
 const draft=g.wren?.current
 const text=draft?.n?'Wren Press · № '+draft.n:'Print a wing at Wren'
 const choose='<button id="viewWren" class="stampEdit">'+icon('map')+text+'</button>'
 const sheet=activeEdition(g)
 const types=[['news','The Daily Loon',!sheet]]
 if(draft?.n)types.push(['press','My edition',sheet===draft])
 if(g.north?.ink?.latest)types.push(['sky','Star Club',!!sheet?.ink])
 if(g.migration?.wings)types.push(['silk','Monarch',typeof sheet==='string'])
 const options=types.length>1?'<div class="wingChoice">'+types.map(([id,name,on])=>{
   const pic=id==='news'?icon('plane'):'<canvas id="'+(id==='press'?'wing':id)+'Sample" aria-hidden="true" width="280" height="192"></canvas>'
   return '<button data-edition="'+id+'" aria-pressed="'+on+'">'+pic+name+'</button>'
 }).join('')+'</div>':''
 return '<div class="paperWing"><div>'+icon('plane')+'<span class="story"><strong>Glider</strong><small>Hold jump off a ledge or in rising air</small></span></div>'+options+choose+'</div>'
}

export function tailor(g,host,redraw,locate,meet){
 const pr=g.profile
 const marks=host.querySelector('#houseMarks')
 const button=host.querySelector('#crestPick')
 function wear(){
   g.wardrobe()
   g.save()
   g.sound('page')
 }
 function stamp(q){
   const c=q.getContext('2d')
   c.clearRect(0,0,128,144)
   arms(c,64,72,142,q.dataset.insignia)
 }
 if(button&&marks){
   const sample=host.querySelector('#crestSample')
   const cover=button.querySelector('canvas')
   const list=host.querySelector('#jackets')
   const rack=host.querySelector('#flip')
   const face=sample.querySelector('canvas')
   const label=button.querySelector('span')
   let printed=false
   stamp(cover)
   function preview(key){
     for(const q of [cover,face]){q.dataset.insignia=key;stamp(q)}
     const charm=pr.stamps['colours.'+key]
     sample.querySelector('#crestFaculty').textContent=legacy[key][0]
     sample.querySelector('#crestCharm').textContent=charm?keepsakes[key]:
       'Say hi to a matching sleeve.'
     const giver=sample.querySelector('#crestGiver')
     const id=pr.notes['colours.'+key]
     const name=pr.life?.encounters?.[id]?.name
     giver.hidden=!(charm&&name&&meet)
     if(!giver.hidden){
       giver.querySelector('span').textContent='From '+(name.startsWith('Dr. ')?name:name.split(' ')[0])
       giver.onclick=()=>meet({id,note:keepsakeNote(key)})
     }
     redraw('pack')
   }
   function focus(q){
     if(!q)return
     q.focus({preventScroll:true});g.focusedButton=q
     q.scrollIntoView?.({block:'nearest'})
   }
   button.onclick=()=>{
     const showing=marks.hidden
     marks.hidden=sample.hidden=!showing
     list.hidden=rack.hidden=showing
     const knit=host.querySelector('#threadPick')
     if(knit)knit.hidden=showing
     button.setAttribute('aria-expanded',String(showing))
     label.textContent=showing?'Done':'Crests'
     if(showing){
       if(!printed)for(const q of marks.querySelectorAll('[data-insignia]'))stamp(q)
       printed=true
       preview(cover.dataset.insignia)
       focus(marks.querySelector('[aria-pressed="true"]'))
     }else{
       redraw()
       focus(button)
     }
     g.sound('page')
   }
   for(const q of marks.querySelectorAll('[data-college]'))q.onclick=()=>{
     const key=q.dataset.college
     if(marks.hidden||!patches(pr).includes(key))return
     pr.gear.crest=key
     setButton(marks,q,'[data-college]')
     wear()
     preview(key)
     focus(q)
   }
 }
 const q=host.querySelector('#viewWren')
 if(q)q.onclick=()=>locate(g.wren?.s?'desk.'+g.wren.s.id:'archives')
 const page=host.querySelector('#wingSample')
 if(page)cutWing(page.getContext('2d'),g,g.wren.current,g.wren.chart(),140,105,267)
 const sky=host.querySelector('#skySample'),silk=host.querySelector('#silkSample')
 if(sky)cutWing(sky.getContext('2d'),g,g.north.ink.latest,null,140,105,267)
 if(silk)cutWing(silk.getContext('2d'),g,'silk',null,140,105,267)
 for(const q of host.querySelectorAll('[data-edition]'))q.onclick=()=>{
   pr.preferences.wing=q.dataset.edition
   pr.preferences.newsprint=q.dataset.edition==='news'
   setButton(host,q,'[data-edition]')
   wear()
 }
}
