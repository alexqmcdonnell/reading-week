// Three different clocks. Mesh lettering changes the printed number on a
// single existing panel, so a score update never builds a new GPU buffer.
import {SIGN} from '../college/fabric.js'
import {pageHeight} from './plates.js'
import {graphics} from './press.js'
import {ink,navy,brass,cream,spruce,oak,port,honey,copper,steel,walnut,WOOD,FLATINK} from './studio.js'
const {floor,round,min,max}=Math
const two=n=>Math.max(0,Math.min(99,n|0)).toString().padStart(2,'0')
function glyph(d){
 const n=graphics.numbers,x=(n%8)*256+d%5*51,y=floor(n/8)*128+floor(d/5)*64
 const l=(x+1)/2048,r=(x+50)/2048,t=1-(y+1)/pageHeight,b=1-(y+63)/pageHeight
 return [l,b,r,b,r,t,l,t]
}
const set=Array.from({length:10},(_,i)=>glyph(i))
function numerals(s,positions,y,z,h,get,c=cream){
 let before='',stamp=-2
 s.moving(0,y,z,(obj,t,_,day,hour)=>{
   const word=get(t,hour)
   if(word!==before){
     const a=obj.geometry.attributes.uv
     for(let i=0;i<word.length;i++){
       const p=set[word[i]]||set[0]
       for(let j=0;j<8;j++)a.array[i*8+j]=round(p[j]*32767)
     }
     a.needsUpdate=true
     before=word;stamp=t
   }
   const flip=max(0,min(1,1-(t-stamp)*18))
   obj.scale.y=1-.934*flip*(1-flip)
 },f=>{
   for(const x of positions)f.panel(x,0,0,h*.797,h,c,SIGN,.76,set[0])
 })
 for(const x of positions)s.line(x,y,z+.015,h*.801,.011,ink)
}
export function scoreboard(s){
 const score=()=>s.room.plan.g.rooms?.score||{}
 const y=3.203
 s.box(0,y,0,5.301,1.961,.227,ink)
 s.box(0,y,.119,5.167,1.846,.043,navy)
 s.picture(0,y+.47,.17,4.889,.735,'clubs',null,.414)
 s.box(0,y-.37,.19,4.972,.851,.093,ink)
 for(const k of [-1,1]){
   s.box(k*1.838,4.416,0,.111,.791,.137,ink)
   s.box(k*2.536,y,.217,.048,1.891,.024,honey)
   s.round(0,y-.389+k*.102,.268,.043,0,cream,9,FLATINK,.813)
 }
 numerals(s,[-2.167,-1.681,-.767,-.333,.333,.767,1.681,2.167],y-.383,.277,.531,()=>{
   const {home,away,seconds=60}=score()
   return two(home)+two(floor(seconds/60))+two(seconds%60)+two(away)
 })
}
export function departures(s){
 const arrival=()=>s.room.plan.g.lake?.ferry
 const y=2.371
 s.box(0,y,0,3.644,1.664,.158,spruce,WOOD)
 s.box(0,y+.039,.074,3.481,1.494,.111,ink)
 s.picture(0,y+.333,.146,3.273,.751,'camp',null,.433)
 const hh=y-.372
 s.box(0,hh,.133,3.268,.633,.039,navy)
 for(const k of [-1,1]){
   s.pole([k*1.296,y+.73,.011],[k*1.296,s.b.ceiling,.011],.041,ink)
   s.round(k*1.197,hh,.157,.216,0,brass,16)
   s.round(k*1.197,hh,.164,.18,0,ink,16)
 }
 s.moving(0,hh,.18,(obj,t)=>{
   obj.scale.setScalar(arrival()?.boarding?1+.069*Math.sin(t*5):.477)
 },f=>{for(const k of [-1,1])f.round(1.197*k,0,0,.131,0,0x5dff98,12,FLATINK,.99)})
 for(const k of [-1,1])s.round(-.224,hh+k*.078,.166,.027,0,cream,8,FLATINK,.96)
 numerals(s,[-.546,.123,.531],hh,.183,.479,()=>{
   const n=arrival()?.seconds??180
   return String(floor(n/60))+two(n%60)
 },honey)
}
