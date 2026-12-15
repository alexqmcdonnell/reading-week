// Over Easy. Guests agree to share a pie, but everyone wants different
// berries in their slice. A clockwise sweep reads like a kitchen clock.
import {rng,clamp} from '../shore.js'
const {min,max,abs,sign}=Math
// Each entry is one bite around the edge. Lower-case fruit are on the
// outside, second letters put a second berry closer to the centre.
const seed=[
 ['rr','bbb','brrb'],
 ['bbr','rbr','rr','bb'],
 ['brr','brbb','rr','bbr'],
 ['br','rrr','bbr','rrbb'],
 ['rbr','bb','brbr','brrr'],
 ['rbbb','rr','bbrr','bbr']
]
const guest=['Ari','Jules','Mina','Cam','Joy','Lev','Zoe','Ash']
function shuffle(arr,r){
 for(let i=arr.length-1;i>0;i--){
  const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]
 }
 return arr
}
const count=code=>[code.split('r').length-1,code.split('b').length-1]
export function divide(round=0,emit=()=>{}){
 const R=rng('apple-social-'+round)
 const plates=[],pie=[]
 for(const group of shuffle(seed[round%seed.length].slice(),R)){
   const sequence=round<2?group.split(''):shuffle(group.split(''),R)
   if(round>=3&&sequence.length>2&&R()>.2){
      const k=Math.floor(R()*(sequence.length-1))
      sequence.splice(k,2,sequence[k]+sequence[k+1])
   }
   pie.push(...sequence)
   plates.push({berries:count(group)})
 }
 shuffle(plates,R)
 const names=shuffle(guest.slice(),R)
 plates.forEach((plate,i)=>plate.name=names[i])
 const b={type:'divide',name:'Pie social',pie,plates,order:[],from:0,size:1,done:false,cut:null,
  guest:'I’ll do the plates. You cut!'}
 let mouse=0,held=0,age=0,next=0,swing=0
 const capacity=()=>pie.length-b.from
 function set(n){
   b.size=clamp(n,1,capacity())
   b.cut=choice(b.from,b.size)
 }
 function change(dir){
   if(b.done)return
   const prior=b.size
   set(b.size+dir)
   if(b.size!==prior)emit('peg',.46)
 }
 function choice(at,width){
   const [r,s]=count(pie.slice(at,at+width).join(''))
   return plates.find(o=>!o.served&&o.berries[0]===r&&o.berries[1]===s)
 }
 // An early cut can fit a plate but leave a last order unsatisfiable.
 // Consult remaining combinations before we carry a slice away.
 function possible(at,left){
   if(!left.length)return at===pie.length
   for(let i=0;i<left.length;i++){
    const plate=left[i]
    for(let end=at+1;end<=pie.length;end++){
     const [r,s]=count(pie.slice(at,end).join(''))
     if(plate.berries[0]<r||plate.berries[1]<s)break
     if(plate.berries[0]!==r||plate.berries[1]!==s)continue
     if(possible(end,left.filter(q=>q!==plate)))return true
    }
   }
   return false
 }
 function fits(width=b.size){
   const plate=choice(b.from,width)
   return !!plate&&possible(b.from+width,b.plates.filter(q=>!q.served&&q!==plate))
 }
 function act(side){
   if(b.done)return null
   if(side){
    if(b.order.length===0){
      set(b.size===capacity()?1:b.size+1)
      return {sound:'peg'}
    }
    const old=b.order.pop()
    b.from=old.at;old.plate.served=false
    set(old.size)
    return {sound:'sweep',back:true}
   }
   const plate=b.cut
   if(!plate)return {bad:true,say:'Count red and blue in your slice.'}
   if(!fits())return {bad:true,say:'Wrong fit for the last plate.'}
   plate.served=true
   b.company?.react('grin',plate.name+'!')
   b.order.push({at:b.from,size:b.size,plate})
   b.from+=b.size;b.done=b.from===pie.length
   if(!b.done)set(b.order.length===plates.length-1?capacity():1)
   return {sound:'chink',done:b.done,plate}
 }
 function update(dt,input={}){
   if(b.done)return
   age+=dt
   if(age<.45)return
   const axis=abs(input.x||0)>abs(input.z||0)?input.x:input.z||0
   const dir=abs(axis)>.246?sign(axis):0
   if(!dir){swing=0;held=0}
   else if(swing!==dir){
     swing=dir;held=0;next=.351
     change(dir)
   }else{
     held+=dt
     if(held>next){
       next+=.138
       change(dir)
     }
   }
   mouse=clamp(mouse+(input.lookX||0),-.49,.49)
   if(abs(mouse)>.151){change(sign(mouse));mouse-=.151*sign(mouse)}
 }
 function prompt(){
   const labels=['Serve',b.order.length?'Undo':'']
   return {labels,icons:['food','arrow'],
    brief:{title:'Match the berries',sub:'Drag to slice',stat:b.order.length+' / '+b.plates.length}}
 }
 // Follow the knife at the edge of the tart. Each plate is also
 // playable, so dropping a portion in front of its guest serves it.
 let cutting=false,tap=null
 function touch(x,z,phase){
   if(b.done)return
   if(phase==='cancel'){cutting=false;tap=null;return}
   if(phase==='end'){
     const held=cutting;cutting=false
     if(tap?.served&&b.order.at(-1)?.plate===tap)return act(1)
     if(!held&&!tap)return
     if(tap&&tap!==b.cut)return {bad:true,say:'Different berries'}
     if(b.cut)return act(0)
     return
   }
   const u=x+.233,r=Math.hypot(u,z)
   if(phase==='start'){
     cutting=r<.85
     tap=null
   }
   if(x>.519){
     const n=plates.length,j=Math.floor(n*(z+.536)/1.156)
     tap=plates[j]
     return
   }
   tap=null
   if(!cutting||r<.109)return
   const tau=Math.PI*2,t=(Math.atan2(u,-z)+tau)%tau
   const pick=Math.round(t*pie.length/tau)
   const raw=pick-b.from
   change((raw<=0&&b.size>=capacity()*.6?capacity():Math.max(1,raw))-b.size)
   b.focusX=x
 }
 set(1)
 return Object.assign(b,{set,act,prompt,update,fits,touch,surface:.214})
}
