import {study,paint,script} from '../fieldwork/case.js'
import {cs,hex} from '../fieldwork/art.js'
import {specimens,names,outline,paints} from './botanic.js'
import {pick,print} from './cyanotype.js'
import {workbench} from './workbench.js'
const blue=0x124769,navy=0x0a2d54
const {min,sin,PI}=Math
function arrow(c,x,y,a){
 c.save();c.translate(x,y);c.rotate(a)
 c.lineJoin='round';c.lineCap='round';c.lineWidth=.079
 c.strokeStyle='#19627a'
 c.beginPath();c.moveTo(-.092,-.14);c.lineTo(.083,0);c.lineTo(-.092,.14);c.stroke()
 c.restore()
}
export function studio(ctx,s){
 const {book,entries,g}=ctx
 const list=specimens.map((id,j)=>entries[id]?j:null).filter(i=>i!==null)
 const [selected,rays]=pick(book)
 const crew=workbench(ctx,s,blue)
 return study(ctx,s,{title:'Cyanotype',no:'1891',base:0xe8d8a9,ink:navy,tone:blue,design:crew.card,
   hint:'← →    Leaf        ↑ ↓    Petals',verb:'Print',icon:'leaf'},({root,win,sound})=>{
   let i=Math.max(0,list.indexOf(selected)),n=rays,finished=false,motion=-16
   paint(root,-2.81,-.471,3.746,5.53,c=>{
     c.fillStyle='#ffefcd';c.fillRect(-1.77,-2.719,3.54,5.438)
     c.strokeStyle=hex(blue);c.lineWidth=.021;c.strokeRect(-1.68,-2.63,3.36,5.26)
     script(c,'S P E C I M E N',0,2.156,.251,navy,'900','sans-serif')
     script(c,'P E T A L S',-.342,-2.128,.248,navy,'900','sans-serif')
     arrow(c,1.336,.461,0);arrow(c,-1.336,.461,PI)
     arrow(c,1.264,-1.894,PI/2);arrow(c,1.264,-2.344,-PI/2)
     c.strokeStyle='#dfba7f';c.lineWidth=.021
     c.beginPath();c.moveTo(-1.61,-1.531);c.lineTo(1.61,-1.531);c.stroke()
   },.113)
   const proof=paint(root,1.688,-.459,5.78,5.797,()=>{},.144)
   const key=paint(root,-2.81,-.471,3.331,5.152,()=>{},.213)
   function expose(){
     if(!proof||!key)return
     const index=list[i]
     const layer=proof.material.map,tile=key.material.map
     const card=layer.image,c=card.getContext('2d')
     c.setTransform(1,0,0,1,0,0)
     c.clearRect(0,0,card.width,card.height)
     print(c,card.width/2,card.height/2,min(card.width,card.height),index,n)
     layer.needsUpdate=true
     const page=tile.image,b=page.getContext('2d')
     b.setTransform(1,0,0,1,0,0)
     b.clearRect(0,0,page.width,page.height)
     b.setTransform(page.width/3.331,0,0,-page.height/5.152,page.width/2,page.height/2)
     script(b,names[index],0,-1.064,.371,navy,'italic bold','serif',2.93)
     script(b,String(n),.762,-2.127,.461,blue,'italic 900','serif')
     b.beginPath()
     for(const [x,y] of outline(index))b.lineTo(1.072*x,1.291*y+.469)
     b.closePath();b.fillStyle=hex(paints[index]);b.fill()
     tile.needsUpdate=true
   }
   expose()
   return {
     get id(){return specimens[list[i]]},get petals(){return n},
     select(x,y){
       if(finished)return
       i=(i+list.length+x)%list.length
       n=(n-3+y+7)%7+3
       sound('page',.36)
       motion=g.time
       expose()
     },
     animate(){
       if(!proof)return
       const age=g.time-motion
       proof.rotation.z=age<.276?.048*sin(age/.276*PI):0
     },
     use(){
       if(finished)return
       finished=true
       const old=book.cyanotype,index=list[i]
       if(old?.[0]===index&&old?.[1]===n){ctx.done();return}
       book.cyanotype=[index,n]
       sound('stamp')
       crew.finish('We printed '+names[index].toLowerCase()+' together.')
       if(entries['field-print']){g.save();ctx.done();return}
       win('Made by hand','field-print','art',32)
     }
   }
 })
}
