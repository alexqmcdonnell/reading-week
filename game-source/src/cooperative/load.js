// Each place along the yoke is a hand-span further out. The same apple
// at the end of the beam counts three times as much as one in the middle.
// Integers keep the clapper quiet right up to a genuine equilibrium.
const sets=['1122','1123','112233','123456','123345','113566','112345','233446','122346','113456','112456','122356']
export const stationIds=['union','market']
export const span=(length,i)=>i-(length>>1)+(i>=length/2?1:0)
export function tilt(load,except=-1){
 let t=0
 for(let i=0;i<load.length;i++)if(i!==except)t+=span(load.length,i)*load[i]
 return t
}
const decks=new Map()
function shuffled(s,a,b){
 const row=s.split('')
 row[a]=s[b];row[b]=s[a]
 return row.join('')
}
// Starting from every possible balanced outcome, plan the shortest
// series of swaps back. Even the hardest assignment fits on 720 cards.
// A friend can always start an optimal move from the *current* load.
function deck(key){
 if(decks.has(key))return decks.get(key)
 const cards=new Map(),levels=[[]]
 const n=key.length
 function build(left,row){
   if(!left){
     if(!tilt(row)){levels[0].push(row);cards.set(row,{cost:0})}
     return
   }
   for(let i=0;i<left.length;i++){
     if(i&&left[i]===left[i-1])continue
     build(left.slice(0,i)+left.slice(i+1),row+left[i])
   }
 }
 build(key,'')
 for(let cost=1;cost<=levels.length;cost++){
   const next=[]
   for(const row of levels[cost-1]){
     for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
       if(row[i]===row[j])continue
       const candidate=shuffled(row,i,j)
       if(cards.has(candidate))continue
       cards.set(candidate,{cost,pick:i,drop:j})
       next.push(candidate)
     }
   }
   if(next.length)levels.push(next)
 }
 const answer={cards,levels,key}
 decks.set(key,answer)
 return answer
}
export function challenge(round,market=false,draft=null){
 const code=round<3?round:3+((round-3)*5+(market?4:0))%(sets.length-3)
 const {cards,levels,key}=deck(sets[code])
 const rank=round===1?1:levels.length-1
 const hands=levels[rank]
 const initial=round===0?(market?'1212':'2121'):hands[(round*37+(market?3:11))%hands.length]
 const good=draft?.round===round&&typeof draft.order==='string'&&cards.get(draft.order)?.cost>0
 const cargo=(good?draft.order:initial).split('').map(Number)
 const game={round,key,cargo,initial,par:rank,moves:good&&Number.isSafeInteger(draft.moves)?Math.max(0,draft.moves):0,asked:!!(good&&draft.asked)}
 game.next=()=>cards.get(cargo.join(''))
 game.swap=(a,b)=>{
   if(!Number.isInteger(a)||!Number.isInteger(b)||!cargo[a]||!cargo[b]||cargo[a]===cargo[b])return false
   const first=cargo[a]
   cargo[a]=cargo[b];cargo[b]=first
   game.moves++
   return true
 }
 game.draft=()=>({round,order:cargo.join(''),moves:game.moves,asked:game.asked})
 return game
}
// Goods correspond to actual campus crops. The students send woollies,
// notes and exercise books in exchange. Colours identify each load by sight.
const goods={
 union:{autumn:'toque',winter:'scarf',spring:'book',summer:'toque'},
 market:{autumn:'apple',winter:'honey',spring:'sap',summer:'apple'}
}
export function cargo(site,season){return goods[site][season]||goods[site].autumn}
export const names={apple:'apples',honey:'clover honey',sap:'maple sap',toque:'toques',scarf:'scarves',book:'field guides'}
export const destination=site=>site==='market'?'union':'market'
export const place=site=>site==='market'?'Saturday Market':'the Union'
export const count=(a,id)=>Number.isSafeInteger(a[id])&&a[id]>=0?a[id]:0
