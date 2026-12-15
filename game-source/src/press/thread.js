// A scrap of the student's actual wool opens a leaf of folded scarves.
// The large view stays on the live garment, down to each raised stitch.
import {swatches,putOn} from '../rooms/swatches.js'
import {colours} from '../rooms/samples.js'
import {outfits} from '../actors/outfits.js'
import {signature,threadDye} from '../actors/embroidery.js'
import {icon} from '../glyph.js'
import {escape} from '../guide.js'

const ink='#142b38',cream='#ffebbc'
const swatch='<canvas width="154" height="182" aria-hidden="true"></canvas>'
const portrait='<canvas width="280" height="395" id="portrait" aria-label="Your outfit"></canvas>'
const size=6

export function drape(canvas,word,coat){
 const c=canvas.getContext('2d')
 const dye=word?threadDye(word):outfits[coat]?.wool??outfits[0].wool
 const colour='#'+dye.toString(16).padStart(6,'0')
 c.clearRect(0,0,154,182)
 c.fillStyle=colour;c.beginPath()
 c.roundRect(2,0,150,158,7);c.fill()
 c.fillStyle=word?ink:colour
 c.fillRect(6,8,142,129)
 c.lineCap='round'
 function thread(x,y,u,v,dye,w=2){
   c.strokeStyle=dye;c.lineWidth=w;c.beginPath()
   c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 for(let j=0;j<13;j++){
   const x=11+11*j
   thread(x,153,x+Math.sin(j)*3,175+(j%3)-1,colour,7)
   thread(x-1,158,x+Math.sin(j)*3-1,174+(j%3)-1,cream+'51',2)
 }
 for(let k=0;k<24;k++){
   const x=k*6+7
   thread(x,6,x,154,'#00091835',4)
   thread(x+2,6,x+2,154,'#fff7d818')
 }
 if(word){
   for(let i=0;i<49;i++){
     if(word[i]==='0')continue
     const x=23+(i%7)*18,y=18+Math.floor(i/7)*18
     c.fillStyle=colours[+word[i]];c.beginPath()
     c.moveTo(x,y+8);c.lineTo(x-8.35,y+3);c.lineTo(x-8.35,y-8)
     c.lineTo(x,y-4.7);c.lineTo(x+8.35,y-8);c.lineTo(x+8.35,y+3);c.fill()
     thread(x-6,y-5,x,y+4,'#fffbe846',2.45)
     thread(x+6,y-5,x,y+4,'#15263131',2.45)
   }
 }
 for(const y of [139,147])thread(7,y,147,y,y===139?cream:'#eba23f',6)
 for(const x of [9,145])for(let y=9;y<136;y+=13)thread(x-1,y,x+1,y+6,cream+'a5',2.7)
}

export function needle(g){
 const pr=g.profile,rows=swatches(g)
 if(!rows.length)return {cover:portrait,page:'',tags:''}
 const multi=rows.length>size
 const turn=d=>'<button data-leaf="'+d+'" aria-label="'+(d<0?'Previous':'More')+' scarves">'+(d<0?'‹':'›')+'</button>'
 const make='<button id="visitTailor" aria-label="Embroider at Second Hand">'+icon('map')+'<span>Embroider</span></button>'
 return {
   cover:'<div class="wearer">'+portrait+
     '<button id="threadPick" aria-label="Scarves" aria-expanded="false" aria-controls="threadPage">'+swatch+'<span>Scarves</span></button></div>',
   page:'<div hidden id="threadPage" class="'+(multi?'many':'')+'">'+
     '<strong id="threadName" aria-live="polite"></strong><div id="threadRack" class="swatches"></div>'+
     '<div class="threadTools">'+(multi?turn(-1)+make+turn(1):make)+'</div></div>',
   tags:'<div hidden id="twins"></div>',
   bind(host,redraw,locate,meet){
     const find=id=>host.querySelector('#'+id)
     const cover=find('threadPick'),page=find('threadPage'),rack=find('threadRack')
     const plate=find('portrait'),twins=find('twins')
     const label=cover.querySelector('span')
     const max=Math.ceil(rows.length/size)
     let which=0,sheet=0
     function focus(q){
       if(!q)return
       q.focus({preventScroll:true});g.focusedButton=q
       q.scrollIntoView?.({block:'nearest',inline:'nearest'})
     }
     function iconArt(){
       drape(cover.querySelector('canvas'),signature(pr.notes.stitch),pr.outfit)
     }
     function show(){
       const row=rows[which]
       for(const q of rack.querySelectorAll('[data-knit]'))q.setAttribute('aria-pressed',String(+q.dataset.knit===which))
       find('threadName').textContent=row.label
       twins.hidden=!row.friends.length
       if(!twins.hidden){
         twins.innerHTML='<span>Matching</span>'+row.friends.map(({name},j)=>
           '<button data-twin="'+j+'">'+icon('book')+escape(name)+'</button>').join('')
         for(const q of twins.querySelectorAll('[data-twin]'))q.onclick=()=>meet({id:row.friends[+q.dataset.twin].id})
       }
       plate.setAttribute('aria-label','Scarf · '+row.label)
       iconArt()
       redraw(row.word?'knit':'face')
     }
     function unfold(){
       const a=sheet*size,subset=rows.slice(a,a+size)
       rack.innerHTML=subset.map(({label,friends},i)=>{
         const tag=friends.length?' · '+friends.map(q=>q.name).join(', '):''
         return '<button data-knit="'+(a+i)+'" class="swatch" aria-pressed="'+(a+i===which)+
           '" aria-label="Scarf '+(a+i+1)+' · '+escape(label+tag)+'">'+swatch+(friends.length?icon('heart'):'')+'</button>'
       }).join('')
       for(const button of rack.querySelectorAll('[data-knit]')){
         const i=+button.dataset.knit
         drape(button.querySelector('canvas'),rows[i].word,pr.outfit)
         button.onclick=()=>{
           if(page.hidden)return
           if(which!==i){
             which=i
             putOn(pr,rows[i].word)
             g.wardrobe();g.save();g.sound('cloth')
             show()
           }
           focus(button)
         }
       }
     }
     iconArt()
     cover.onclick=()=>{
       const open=page.hidden
       page.hidden=!open
       find('jackets').hidden=open
       find('flip').parentElement.hidden=open
       cover.setAttribute('aria-expanded',String(open))
       label.textContent=open?'Done':'Scarves'
       cover.setAttribute('aria-label',open?'Done':'Scarves')
       if(open){
         sheet=Math.floor(which/size)
         unfold();show();focus(rack.querySelector('[aria-pressed="true"]'))
       }else{
         twins.hidden=true
         plate.setAttribute('aria-label','Your outfit')
         redraw();focus(cover)
       }
       g.sound('page')
     }
     for(const turn of page.querySelectorAll('[data-leaf]'))turn.onclick=()=>{
       sheet=(sheet+max+Number(turn.dataset.leaf))%max
       unfold()
       g.sound('page')
       focus(turn)
     }
     find('visitTailor').onclick=()=>locate('sleeves')
     return iconArt
   }
 }
}
