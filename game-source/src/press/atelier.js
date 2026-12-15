// When the cartography students ran out of paper they began printing
// their editions on the back of the Daily Loon. A strong westerly gust
// did the rest.
import {forest,cedar,tan,linen,lockup,arms} from '../college/arms.js'
import {inks,inkLines,impressions,roundel,path,seal,films,sizes} from './blocks.js'
import {rng} from '../shore.js'
const {PI,cos,sin,abs,min,max,round}=Math
const rouge='#ae3c2f',paper='#f7ebc9',shade='#493d2f44',rule='#b6a780'
export function stock(W,H){
 const m=document.createElement('canvas')
 m.width=W;m.height=H
 return m.getContext('2d')
}
function type(c,title,x,y,font,w,ink){
 c.fillStyle=ink;c.font=font;c.textAlign='center';c.textBaseline='middle'
 c.fillText(title,x,y,w)
}
function box(c,x,y,w,h,tint){c.fillStyle=tint;c.fillRect(x,y,w,h)}
function chip(c,x,y,r,ink){
 roundel(c,x+1,y+6,r+1,shade)
 roundel(c,x,y,r,paper,cedar,3)
 roundel(c,x,y,r-7,ink)
}
export function atlas(c,g,d,x,y,span,chart,details=true){
 const f=films[d.film]
 const w=span*.5,top=y-w,bottom=y+w
 c.save();c.translate(x,y);c.scale(span/1480,span/1480)
 c.beginPath();c.rect(-740,-740,1480,1480);c.clip()
 c.drawImage(chart,-740,-740,1480,1480)
 if(d.film!==1){
   c.globalAlpha=.091
   box(c,-740,-740,1480,1480,f.silk)
   c.globalAlpha=1
 }
 c.lineCap=c.lineJoin='round'
 inkLines(c,d,.72)
 impressions(c,g,d,.72)
 c.restore()
 if(!details)return
 c.save();c.translate(x,y);c.scale(span/1000,span/1000)
 c.lineWidth=3;c.strokeStyle=f.dark;c.strokeRect(-499,-499,998,998)
 c.strokeStyle=f.light;c.lineWidth=2;c.strokeRect(-491,-491,982,982)
 for(let i=1;i<20;i++){
   const w=-500+i*50
   for(const s of [-1,1]){
     const a=489*s,b=a-(i%5?9:21)*s
     path(c,f.dark,2,w,a,w,b)
     path(c,f.dark,2,a,w,b,w)
   }
 }
 // Corners are part of the drawing desk, beyond the farthest
 // headland. Keep the island itself unencumbered by a title.
 c.translate(-379,-417);c.rotate(-.069)
 c.fillStyle=shade;c.fillRect(-95,-46,204,126)
 box(c,-100,-52,204,126,f.light)
 c.strokeStyle=f.edge;c.lineWidth=3;c.strokeRect(-93,-45,190,112)
 type(c,'Bellwether',4,-4,'53px Yellowtail, cursive',171,f.dark)
 type(c,'I S L A N D',2,38,'bold 23px Georgia,serif',158,f.edge)
 c.restore()
 c.save()
 seal(c,g,'start',x+span*.404,top+span*.095,span*.101,f,false)
 type(c,'N',x+span*.41,top+.036*span,'bold '+(.024*span)+'px Georgia,serif',span*.038,f.dark)
 c.translate(x+span*.361,bottom-span*.058);c.rotate(-.198)
 type(c,'Lake Superior',0,0,'italic bold '+(.033*span)+'px Georgia,serif',span*.239,'#265459')
 c.restore()
}
export function proof(c,g,d,chart){
 const {width:W,height:H}=c.canvas
 const f=films[d.film]
 c.save()
 c.scale(W/1024,H/768)
 box(c,0,0,1024,768,f.light)
 box(c,0,0,332,768,f.edge)
 box(c,14,15,303,738,f.dark)
 box(c,18,19,295,730,f.edge)
 box(c,24,25,284,717,f.silk)
 box(c,29,30,274,707,f.dark)
 type(c,'Bellwether',164,96,'71px Yellowtail,cursive',239,f.light)
 type(c,'T H E   I S L A N D',164,162,'bold 22px Georgia,serif',227,f.silk)
 for(let j=0;j<15;j++){
   const r=2.31+j*.313
   c.lineWidth=2;c.strokeStyle=f.edge
   c.beginPath();c.arc(166,334,6+j*10,r,r+4.691);c.stroke()
 }
 seal(c,g,d.mark,166,334,188,f)
 type(c,'FIELD NOTES',164,502,'34px Graduate,serif',236,f.light)
 type(c,'ED. '+String(d.n||1).padStart(2,'0'),164,561,'47px Alfa, serif',202,f.silk)
 for(const y of [616,621])path(c,f.silk,2,59,y,268,y)
 lockup(c,167,679,246,'archives')
 atlas(c,g,d,678,384,650,chart)
 type(c,'W R E N    P R E S S       •       L A K E   S U P E R I O R',674,29,'bold 20px Georgia,serif',562,f.dark)
 type(c,'Drawn on the island      ✶      Day '+(d.day||1),680,737,'italic bold 23px Georgia,serif',503,f.dark)
 c.restore()
}
export function layout(g,tall){
 // Leave a hand's width between the stamps and the sea. The same tools
 // turn through a quarter circle when a player turns the phone.
 const W=tall?1152:1800,H=tall?1788:1118
 const x=tall?576:558,y=555,span=1046
 const step=(key,x,y,size=58)=>({key,x,y,r:size})
 const list=inks(g)
 const controls=[],buttons=[]
 for(let j=0;j<5;j++)controls.push(step('dye'+j,tall?139+j*217:1187+j*132,tall?1378:553,tall?77:58))
 // The objects in this strip are also direct alternatives to pad controls.
 const tools=['pen','pencil','tracks','erase','undo']
 tools.forEach((k,j)=>controls.push(step(k,tall?139+j*217:1187+j*132,tall?1193:407,tall?75:59)))
 const cols=tall?7:5,r=tall?72:59
 const gap=tall?157:132
 for(let i=0;i<list.length;i++){
    const n=i%cols,q=Math.floor(i/cols),left=tall?576:1451
    const count=min(cols,list.length-q*cols)
    const x=left+(n-(count-1)*.5)*gap
    const y=(tall?1557:703)+q*(tall?152:131)
    buttons.push(step(list[i],x,y,r))
 }
 return {W,H,x,y,span,controls,buttons,tall}
}
function worktop(c,W,H){
 box(c,0,0,W,H,forest)
 box(c,8,8,W-16,H-16,tan)
 box(c,16,16,W-32,H-32,'#143b32')
 const R=rng(1923)
 for(let j=0;j<3600;j++)box(c,R()*W,R()*H,1+R()*28,R()*2,R()<.43?'#05221c33':'#f9edd312')
 for(const u of [28,W-28])for(const v of [28,H-28]){
   roundel(c,u,v,10,tan,cedar,3);path(c,cedar,2,u-4,v+4,u+4,v-4)
 }
}
export function tools(c,g,d,l,tool){
 const f=films[d.film]
 const {W,H,x,y,span,controls,buttons,tall}=l
 c.lineCap=c.lineJoin='round'
 worktop(c,W,H)
 box(c,x-span/2-5,y-span/2-5,span+10,span+10,linen)
 if(!tall){
   lockup(c,1444,137,573,'archives')
   type(c,'Wren Press',1451,277,'89px Yellowtail,cursive',580,tan)
   for(const side of [-1,1])for(let i=0;i<2;i++)path(c,tan,2,1451+side*182,272+i*7,1451+side*283,272+i*7)
 }
 for(const q of controls){
   c.save();c.translate(q.x,q.y);c.scale(q.r/60,q.r/60)
   const k=q.key
   if(k.startsWith('dye')){
     const i=Number(k.at(-1))
     const col=films[i]
     chip(c,0,0,50,col.edge)
     c.beginPath();c.arc(0,0,42,.6,3.742);c.closePath()
     c.fillStyle=col.silk;c.fill()
     if(d.film===i){
       roundel(c,0,0,24,cedar,linen,3)
       path(c,linen,7,-9,1,-2,7,11,-10)
     }
   }else{
     chip(c,0,0,53,k===tool?'#ffcc5b':paper)
     if(k==='pen'||k==='pencil'||k==='erase'){
       c.rotate(.675)
       const clear=k==='erase'
       box(c,-16,-33,32,clear?67:51,cedar)
       box(c,-12,-30,24,clear?60:45,clear?'#db715e':k==='pen'?f.line:f.dark)
       if(clear){box(c,-17,-17,34,27,paper);box(c,-10,-7,20,4,rouge)}
       else{
         path(c,cedar,0,-16,17,0,42,16,17)
         path(c,tan,0,-11,13,0,33,11,13)
         box(c,-8,-22,4,29,linen)
         path(c,cedar,0,-6,27,0,36,6,27)
       }
     }else if(k==='tracks'){
       for(const j of [-1,1]){
         c.save();c.translate(j*16,-6*j);c.rotate(.19*j)
         roundel(c,0,-8,12,cedar)
         box(c,-10,-6,20,14,cedar)
         box(c,-9,12,18,12,cedar)
         for(let r=0;r<3;r++)box(c,-9,-11+r*6,18,2,tan)
         c.restore()
       }
     }else{
       path(c,cedar,10,-24,-13,-5,-13,14,-11,23,-3,24,6,17,16,0,23)
       path(c,cedar,0,-34,-12,-6,-34,-7,8)
     }
   }
   c.restore()
 }
 for(const q of buttons){
   if(q.key===tool){
     roundel(c,q.x,q.y,q.r*1.032,'#ffc554')
     roundel(c,q.x,q.y,q.r*.907,forest)
   }
   c.save();c.translate(q.x,q.y);c.rotate(.104*sin(q.x+q.y))
   seal(c,g,q.key,0,0,q.r*(q.key===tool?1.59:1.88),f)
   c.restore()
 }
}
export function stationary(c,g,d,chart){
 const w=c.canvas.width,h=c.canvas.height
 c.save()
 box(c,0,0,w,h,paper)
 c.translate(w/2,h/2)
 const f=films[d.film]
 const R=rng('proof.'+d.n)
 for(let j=0;j<2;j++){
   const sign=j?1:-1
   c.save();c.translate(sign*w*.391,0);c.rotate(-sign*.133)
   for(let i=0;i<6;i++){
     const offset=(i-3)*h*.123
     box(c,-w*.091,offset+4,w*.19,h*.093,'#5047304d')
     box(c,-w*.091,offset,w*.19,h*.093,f.light)
     const k=inks(g)
     seal(c,g,k[i%k.length],-w*.062,offset+h*.045,h*.077,f)
     for(let n=0;n<4;n++)box(c,-w*.026,offset+12+n*7,w*(.057+R()*.038),3,rule)
   }
   c.restore()
 }
 atlas(c,g,d,0,0,h*.969,chart)
 c.restore()
}
