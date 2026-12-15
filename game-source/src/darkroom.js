// Contact prints live with the local game. This second, optional store
// keeps a proper large JPEG for a player who decides to take one home.
// It can be missing, blocked, stale or full without holding up a save.
let opening
function negatives(){
 if(opening)return opening
 const blocked=()=>null
 opening=new Promise((resolve,reject)=>{
   const req=globalThis.indexedDB.open('readingweek.bellwether.negatives',1)
   let abandoned=false
   req.onerror=req.onblocked=()=>{abandoned=true;reject()}
   req.onupgradeneeded=()=>req.result.createObjectStore('film')
   req.onsuccess=()=>{
     const db=req.result
     if(abandoned){db.close();return}
     db.onversionchange=()=>{db.close();opening=null}
     db.onclose=()=>{opening=null}
     resolve(db)
   }
 }).catch(blocked)
 return opening
}
const edits=new Map()
const frame=(roll,slot)=>(roll||0)*14+slot
// Up to three physical rolls, including both save copies, the backup
// game and any draft awaiting permission to use browser storage.
export function forgetRoll(roll){
 if(!Number.isInteger(roll)||roll<0||roll>2)return
 const first=frame(roll,0)
 for(let i=first;i<first+14;i++)edits.delete(i)
 negatives().then(db=>{
   if(!db)return
   const bag=db.transaction('film','readwrite').objectStore('film')
   for(let i=first;i<first+14;i++)bag.delete(i)
 }).catch(()=>{})
}
export function develop(book,item,canvas){
 if(!canvas?.toBlob||!book?.filmKey)return
 const z=frame(book.roll,item.slot),key=item.negative=book.filmKey()
 edits.set(z,key)
 try{
   canvas.toBlob(blob=>{
     if(!blob||blob.type!=='image/jpeg'||blob.size>3000000)return
     negatives().then(db=>{
       if(!db||edits.get(z)!==key)return
       db.transaction('film','readwrite').objectStore('film').put({key,blob},z)
     }).catch(()=>{})
   },'image/jpeg',.94)
 }catch{}
}
export async function enlarge(book,item,a,recover){
 if(!item?.negative||!Number.isInteger(item.slot)||item.slot<0||item.slot>13)return
 const z=frame(book.roll,item.slot)
 const db=await negatives()
 if(!db)return
 try{
   const req=db.transaction('film').objectStore('film').get(z)
   req.onsuccess=()=>{
     const print=req.result
     if(!a.isConnected||print?.key!==item.negative||print.blob?.type!=='image/jpeg')return
     // Only a matching original can replace a missing contact print.
     // In the ordinary case just upgrade the download link.
     try{
       const reader=new FileReader()
       reader.onload=()=>{
         if(!a.isConnected||!reader.result?.startsWith('data:image/jpeg;'))return
         a.href=reader.result
         if(a.hidden)recover?.(reader.result)
       }
       reader.readAsDataURL(print.blob)
     }catch{}
   }
 }catch{}
}
export function proof(canvas){
 const {width:w,height:h}=canvas
 let scale=Math.min(1,498/Math.max(w,h))
 const tile=document.createElement('canvas')
 // Bound the contact sheet even on stores that charge by UTF-8 bytes.
 // The full-size negative above remains independent of these small prints.
 for(let i=0;i<5;i++){
   tile.width=Math.max(1,Math.round(w*scale))
   tile.height=Math.max(1,Math.round(h*scale))
   const c=tile.getContext('2d')
   c.imageSmoothingQuality='high'
   c.drawImage(canvas,0,0,tile.width,tile.height)
   const jpeg=tile.toDataURL('image/jpeg',i===0?.83:i===1?.786:.74)
   if(!jpeg.startsWith('data:image/jpeg'))break
   if(jpeg.length<=24500)return jpeg
   scale*=Math.min(.943,Math.sqrt(24000/jpeg.length))
 }
 throw Error('Contact print')
}

