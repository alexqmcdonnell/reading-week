// Lent to the map room one block at a time. A field impression belongs
// as much on a pair of wings as it does beside its address in the atlas.
import {forest,tan,linen,cedar,arms,monogram} from '../college/arms.js'
import {loon} from '../insignia.js'
import {clamp} from '../shore.js'
export const sizes=[72,113,166]
export const films=[
 {name:'Forest',edge:forest,silk:tan,light:'#f4ead2',dark:cedar,line:'#8e382f'},
 {name:'Lake',edge:'#104e64',silk:'#81cfc4',light:'#fbf0d6',dark:'#10314c',line:'#c24833'},
 {name:'Sumac',edge:'#842d38',silk:'#ed9b4e',light:'#fff4d4',dark:'#482133',line:'#a03239'},
 {name:'After hours',edge:'#362854',silk:'#cb97c6',light:'#ffeec5',dark:'#162347',line:'#7053a1'},
 {name:'Lemon',edge:'#cc832d',silk:'#f6d457',light:'#fff3cc',dark:'#104239',line:'#097475'}
]
const {cos,sin,PI,max,min,round,hypot}=Math
const names={
 loon:'Loon',bell:'University',start:'A good spot',pines:'In the woods',camp:'Pitch a tent',
 mugs:'Latte art',stars:'My stars',moose:'Moose tracks',leaves:'Flora',sport:'Loons',music:'Music',
 bicycle:'On two wheels',art:'Studio Arts',trail:'My footprints',air:'Air mail'
}
const anchors={mugs:[26,27],moose:[-182,-259],leaves:[-43,-142],stars:[-314,-298],bell:[0,-31],bicycle:[35,78]}
export const sealName=key=>names[key]||'Postmark'
export function inks(g){
 const ks=['loon','bell','start','pines','camp','air']
 if(g.pantry?.gallery?.latest)ks.push('mugs')
 if(g.north?.ink?.latest)ks.push('stars')
 if(g.grove?.wildlife?.traced)ks.push('moose')
 if(g.profile.notes?.fieldwork?.cyanotype)ks.push('leaves')
 if(g.profile.xp.sport>=50)ks.push('sport')
 if(g.profile.xp.music>=50)ks.push('music')
 if(g.profile.xp.art>=50)ks.push('art')
 if(g.profile.xp.pedal>=50)ks.push('bicycle')
 return ks
}
export function roundel(c,x,y,r,col,stroke,width){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
export function path(c,color,line,...pts){
 c.beginPath()
 for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}
 else{c.closePath();c.fillStyle=color;c.fill()}
}
export function seal(c,g,who,x,y,size,film=films[0],frame=true){
 c.save();c.translate(x,y);c.scale(size/128,size/128)
 c.lineJoin=c.lineCap='round'
 const {light:L,dark:D,silk:S,edge:E}=film
 if(frame){
   roundel(c,1.5,4,60,'#59371555')
   roundel(c,0,0,60,L,D,4)
   roundel(c,0,0,54,L,S,3)
 }
 const dot=(...pts)=>roundel(c,...pts)
 const pen=(...pts)=>path(c,...pts)
 if(who==='loon')loon(c,2,0,1.073,D)
 else if(who==='stars'){
   dot(0,0,51,D)
   if(!g.north?.ink?.print?.(c,0,0,80,L))sky(c,S,L)
 }else if(who==='leaves'&&g.grove?.wildlife?.press?.(c,0,0,98,D)){}
 else if(who==='moose'&&g.grove?.wildlife?.trace?.(c,0,0,85,D)){}
 else if(who==='mugs'&&g.pantry?.gallery?.print?.(c,-4,1,78)){}
 else if(who==='start'){
   dot(0,0,48,D)
   c.rotate(.193)
   for(let j=0;j<4;j++){
     c.rotate(PI/2)
     pen(L,0,0,-55,-10,0,0,0)
     pen(j===1?'#b53524':S,0,0,-55,10,0,0,0)
   }
   dot(0,0,8,D,L,3)
 }else if(who==='air'){
   c.rotate(-.12)
   pen(E,0,-53,-2,47,-27,2,43,-19,39,-9,-10,-53,-2)
   pen(S,0,-19,39,-9,-11,47,-27)
   pen(L,0,-53,-2,47,-27,-8,-9)
   pen(D,3,-53,-2,47,-27,-19,39,-9,-10,-53,-2)
   pen(D,3,-9,-10,47,-27)
   pen(E,3,-47,11,-24,4);pen(E,3,-37,21,-29,16)
 }else if(who==='pines'||who==='camp'){
   dot(8,-17,25,'#ef9f3d')
   pen(S,0,-47,15,-21,-5,-12,7,18,-12,46,14)
   pen(E,0,-46,22,-6,6,42,15,31,26,-29,24)
   const tree=(a,b,h)=>{
      const p=.227*h
      for(let j=0;j<3;j++){
        const r=p*(.72+j*.24),t=b-h+.207*h*j
        pen(D,0,a,t,a-r,t+.432*h,a+r,t+.432*h)
      }
      pen(D,4,a,b-.74*h,a,b)
   }
   tree(-23,21,54);tree(32,21,36)
   if(who==='pines'){
     tree(-8,26,66);tree(11,17,35)
   }else{
     pen(D,0,-14,25,-1,-7,11,-9,27,24)
     pen('#dc6a2b',0,-13,22,-1,-7,9,22)
     pen('#f5a83b',0,-1,-7,10,-8,25,21,10,22)
     pen(D,0,-9,25,-4,5,4,24)
   }
   pen(E,3,-32,28,19,29);pen(E,3,-19,34,14,34)
 }else if(who==='sport')monogram(c,0,0,73,E,L)
 else arms(c,0,0,91,who==='bicycle'?'pedal':who)
 c.restore()
}
function sky(c,S,L){
 for(const [x,y] of [[-28,0],[12,-31],[28,18],[-11,26]])roundel(c,x,y,5,S,L,3)
 path(c,L,2,-28,0,12,-31,28,18,-11,26,-28,0)
}
export function edition(note={}){
 const d={v:1,n:0,day:0,film:0,mark:'loon',lines:[],stamps:[]}
 if(!note||typeof note!=='object')return d
 for(const key of ['n','day','film'])if(Number.isSafeInteger(note[key])&&note[key]>=0)d[key]=note[key]
 if(!films[d.film])d.film=0
 if(Object.hasOwn(names,note.mark))d.mark=note.mark
 if(Array.isArray(note.lines))for(const s of note.lines.slice(-38)){
   if(!Array.isArray(s)||s.length<5||s.length%2!==1||s.some(v=>!Number.isInteger(v)||Math.abs(v)>720))continue
   d.lines.push(s.slice(0,513))
 }
 if(Array.isArray(note.stamps))for(const s of note.stamps.slice(-18)){
    if(!Array.isArray(s))continue
    const [key,x,z,r=0]=s
    if(!Object.hasOwn(names,key)||!Number.isInteger(x)||!Number.isInteger(z)||max(Math.abs(x),Math.abs(z))>704)continue
    d.stamps.push([key,x,z,clamp(r|0,0,2)])
 }
 return d
}
export function inkLines(c,d,scale=1,opacity=1){
 if(!d?.lines?.length)return
 const f=films[d.film]||films[0]
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha*=opacity
 for(const s of d.lines){
   const track=s[0]===-1,col=track?f.dark:[f.line,f.dark,f.edge,f.silk][s[0]]||f.line
   const size=clamp(6.6/scale,2.9,10)
   c.beginPath();c.moveTo(s[1],s[2])
   for(let i=3;i<s.length-2;i+=2)c.quadraticCurveTo(s[i],s[i+1],(s[i]+s[i+2])*.5,(s[i+1]+s[i+3])*.5)
   c.lineTo(s.at(-2),s.at(-1))
   c.strokeStyle=f.light;c.lineWidth=size*1.49;c.stroke()
   if(track)c.setLineDash([size*1.127,size*1.72])
   c.strokeStyle=col;c.lineWidth=size;c.stroke()
   if(track)c.setLineDash([])
 }
 c.restore()
}
export function impressions(c,g,d,scale=1,opacity=1){
 if(!d?.stamps)return
 const f=films[d.film]||films[0]
 c.save()
 c.globalAlpha*=opacity
 for(const [key,x,z,rank] of d.stamps){
   c.save();c.translate(x,z);c.rotate(.146*sin(x*.071+z*.51))
   seal(c,g,key,0,0,min(sizes[rank]||sizes[0],124/scale),f)
   c.restore()
 }
 c.restore()
}
export function track(g,d){
 let prev=0,segment=d.at(-1)
 function update(){
   const p=g.player
   if(g.menu||g.cinema||g.activity?.freeze||g.fly||g.time-prev<.16)return
   prev=g.time
   const x=round(p.x),z=round(p.z)
   if(!Number.isFinite(x+z)||max(Math.abs(x),Math.abs(z))>701)return
   const distance=segment?hypot(x-segment.at(-2),z-segment.at(-1)):Infinity
   if(distance<7.8)return
   if(distance>31){
     if(segment?.length<7)d.pop()
     d.push(segment=[-1,x,z])
   }else{
     if(segment.length>263)d.push(segment=[-1,segment.at(-2),segment.at(-1)])
     segment.push(x,z)
   }
   if(d.length>5)d.shift()
 }
 return update
}

