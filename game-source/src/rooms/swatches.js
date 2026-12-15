// Seven stitches in seven colours fit into four base-36 letters per row.
// Keep the first original and the last 47. Campus patterns and the pieces
// friends are wearing have their own permanent references in the journal.
import {signature} from '../actors/embroidery.js'
import {samples} from './samples.js'

const capacity=48
const sample=word=>samples.find(row=>row.word===word)
function caption(word,day){
 return sample(word)?.name||(day?'Day '+day:'My design')
}
function press(word,day){
 const rows=word.match(/.{7}/g).map(row=>parseInt(row,7).toString(36).padStart(4,'0'))
 const date=Number.isSafeInteger(day)&&day>0?Math.min(36**5-1,day):0
 return rows.join('')+date.toString(36)
}
function unfold(pr){
 const saved=pr.notes?.wool
 const result=new Map()
 if(!Array.isArray(saved))return result
 for(const line of saved.slice(0,capacity)){
   if(typeof line!=='string'||!/^[a-z0-9]{29,33}$/.test(line))continue
   const rows=line.slice(0,28).match(/.{4}/g).map(row=>parseInt(row,36).toString(7).padStart(7,'0'))
   const word=signature(rows.join(''))
   if(word)result.set(word,parseInt(line.slice(28),36))
 }
 return result
}
// Commit a design only on Wear. Leaving the workbench or clearing its
// grid to try another idea never changes the student's saved clothes.
export function putOn(pr,next,day,earned=false){
 const notes=pr.notes,book=unfold(pr)
 function keep(value,date){
   const word=signature(value)
   if(!word||book.has(word))return
   const item=sample(word)
   if(item&&pr.stamps[item.stamp])return
   book.set(word,date)
 }
 if(!book.size){
   const order=pr.records?.['co-op.order']
   keep(order?.prior,0)
   keep(order?.word,0)
   for(const [key,word] of Object.entries(notes))if(key.startsWith('gift.scarf.'))keep(word,0)
 }
 keep(notes.stitch,0)
 if(!earned)keep(next,day)
 else book.delete(next)
 const lines=Array.from(book,([word,date])=>press(word,date))
 if(lines.length>capacity)lines.splice(1,lines.length-capacity)
 if(lines.length)notes.wool=lines
 else delete notes.wool
 if(signature(next))notes.stitch=next
 else delete notes.stitch
}

export function swatches(g){
 const pr=g.profile,notes=pr.notes,book=unfold(pr)
 const rows=new Map()
 function include(value){
   const word=signature(value)
   if(!word)return
   if(!rows.has(word))rows.set(word,{word,label:caption(word,book.get(word)),friends:[]})
   return rows.get(word)
 }
 include(notes.stitch)
 for(const q of g.friends?.deck||[]){
   const row=include(notes['gift.scarf.'+q.id])
   if(row&&q.memory?.met&&q.n?.name)row.friends.push({id:q.n.id,name:q.n.name.split(' ')[0]})
 }
 for(const word of [...book.keys()].reverse())include(word)
 const order=pr.records?.['co-op.order']
 include(order?.word)
 include(order?.prior)
 for(const item of samples)if(pr.stamps[item.stamp])include(item.word)
 if(!rows.size)return []
 // The plain scarf remains handy on the first page. Its colour comes
 // from the coat, and putting it on never unpicks the original.
 const plain={word:null,label:'Plain knit',friends:[]}
 const list=Array.from(rows.values())
 list.splice(signature(notes.stitch)?1:0,0,plain)
 return list
}
