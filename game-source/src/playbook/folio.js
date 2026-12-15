import {ink,red,lake,sheet,sun,lead,fern,snow,PI,sin,cos,min,max,abs,cap,here,line,oval,paint,words,paper,maple,burst} from './ink.js'
import {lessons,pressed,emphasis} from './lessons.js'
import {head} from './campus.js'

const ratio=320/194
function frame(c,lesson,t){
 c.save()
 c.beginPath();c.rect(0,41,320,153);c.clip()
 lesson.draw(c,t)
 c.restore()
 head(c,lesson.title.toUpperCase())
}
function wash(c,x,y,w,h){
 c.save()
 c.lineCap=c.lineJoin='round'
 c.beginPath();c.rect(x,y,w,h);c.clip()
 c.translate(x,y)
 paper(c,w,h)
}
export function drawFlicker(c,key,t01,w=320,h=194){
 const lesson=Object.hasOwn(lessons,key)&&lessons[key].draw?lessons[key]:lessons.bike
 if(!(w>0&&h>0))return
 wash(c,0,0,w,h)
 const s=min(w/320,h/194)
 here(c,w*.5-s*160,h*.5-s*97,0,s)
 frame(c,lesson,cap(t01??lesson.poster))
 c.restore()
 c.restore()
}

// The outside quarter of a folded sheet becomes the key. On a phone
// it folds down instead. Keep the live controls at least 44px square.
export function dimensions(width){
 const w=min(512,max(1,width)),wide=w>=386
 const h=wide?Math.round(w*.362+63):Math.round(min(268,w*.57+109))
 const seam=wide?Math.round(min(w*.635,w-144)):h-108
 const centre=wide?(w+seam)/2:w/2
 const pad=wide?44:min(93,(w-72)/2)
 const button=i=>({x:centre+(i-1)*pad,y:h-26})
 const sw=wide?seam-6:w-9,sh=wide?h-10:seam-5
 const widthOnPaper=min(sw,sh*ratio),heightOnPaper=widthOnPaper/ratio
 const box={x:5+(sw-widthOnPaper)*.5,y:4+(sh-heightOnPaper)*.5,w:widthOnPaper,h:heightOnPaper}
 return {w,h,wide,seam,centre,buttons:[button(0),button(1),button(2)],box}
}
function pencilArrow(c,x,y,dir,hot){
 here(c,x,y,-.073*dir,dir,1)
 paint(c,hot?sun:'#ffd469',null,0,-20,-8,3,-10,4,-17,22,-1,6,16,5,9,-19,10,-15,3,-22,-1)
 line(c,ink,3,-12,0,[0,-1.25,12,-1],4,-8,[12,-1],4,7)
 c.restore()
}
function transport(c,x,y,stop,hot){
 here(c,x,y,-.047)
 oval(c,0,.6,16.6,16.3,hot?lake:ink)
 if(stop)paint(c,snow,null,0,-4.3,-7.5,8,.1,-4.8,8.2)
 else line(c,snow,3.75,-3.8,-5.8,-3.8,6.3,[3.5,-5.8],3.25,6)
 c.restore()
}
function jumpGlyph(c,col){
 line(c,col,2.6,-7,-.8,0,-7.8,7,-.8,[0,-7],0,4.1,[-7,8.2],7,8.2)
}
function bellGlyph(c,col){
 line(c,col,2,-8,5,-6,1,[-7,-8,0,-8],[7,-8,6,1],8,5,-8,5,[-2,8],[0,10,2,8],[-9,-7],-10,-4,[9,-7],10,-4)
}
function keycap(c,w,on){
 const edge=on?ink:'#626a60'
 const fill=on?red:snow
 paint(c,edge,edge,2,-w,-9,[-w,-12,0,-12],[w,-13,w,-10],w,11,[w,17,w-5,17],-w+5,17,[-w,17,-w,13])
 paint(c,fill,edge,2,-w,-10,[-w,-16,-w+5,-16],w-5,-16,[w,-16,w,-11],w,8,[w,12,w-5,12],-w+6,12,[-w,12,-w,8])
}
function eachKey(c,x,y,label,age,pad=false){
 const on=age>=0,col=on?snow:ink
 here(c,x,y+(on?2:0),-.025*cos(x+.329))
 if(pad&&label.length===1){
    oval(c,0,1,16,16,ink)
    oval(c,0,-1,15.2,15.3,on?red:snow,ink,2)
 }else keycap(c,label==='SPACE'?32:label.length>1?20:16,on)
 if(label==='SPACE')words(c,label,0,-7.3,10.8,col,48,.5,1.76)
 else words(c,label,0,-8.9,14,col,24,.5,1.92)
 if(on&&age<.162)burst(c,0,-7,.612,-.91,red)
 c.restore()
}
function touchKey(c,x,y,action,age){
 const on=age>=0
 here(c,x,y+(on?1:-1))
 const r=action==='jump'?16.5:14.7
 oval(c,0,1.1,r,r,ink,ink)
 oval(c,0,0,r,r,on?red:snow,ink,2)
 if(action==='jump')jumpGlyph(c,on?snow:ink)
 else bellGlyph(c,on?snow:ink)
 if(on&&age<.19)burst(c,7,-7,.61,-.87,red)
 c.restore()
}
function pencilStick(c,x,y,up,right,pad){
 here(c,x,y)
 oval(c,0,.5,18.5,18.7,snow,ink,1.72)
 c.save()
 c.setLineDash([1.6,2.7])
 oval(c,0,0,15,15,null,lake,1)
 c.restore()
 const tx=right?6.7:0,ty=up?right?-6.7:-9.1:0
 if(up)line(c,lake,2,0,11,tx,ty)
 oval(c,tx,ty+1,10.1,10,ink)
 oval(c,tx,ty,10.1,10,up?red:snow,ink,1.55)
 if(up){
   here(c,tx,ty,right?PI*.25:0)
   line(c,snow,2.1,-4,-.7,0,-5,4,-.6,[0,-4],0,5)
   c.restore()
 }else if(!pad)oval(c,tx,ty,2,2,lake)
 if(pad){
   if(up)oval(c,-8,8,6,6,snow)
   words(c,'L',up?-8:0,up?4:-4,8.3,ink,12,.5,1.9)
 }
 c.restore()
}
function inputs(c,lesson,t,x,y,maxWidth,device){
 const pad=device==='pad',keys=device==='keys'
 const age=k=>pressed(lesson,k,t)
 const hasD=!!lesson.beats?.right,hasBell=!!lesson.beats?.bell
 const w=keys?(hasD||hasBell?159:119):hasBell?141:99
 const size=min(maxWidth/w,1)
 here(c,x,y,0,size)
 if(keys){
   const a=hasBell?-59:hasD?-60:-35
   eachKey(c,a,0,'W',age('up'))
   if(hasD)eachKey(c,-19,0,'D',age('right'))
   eachKey(c,a+(hasD?98:58),0,'SPACE',age('jump'))
   if(hasBell)eachKey(c,58,0,'B',age('bell'))
 }else{
   pencilStick(c,hasBell?-48:-29,0,age('up')>=0,age('right')>=0,pad)
   if(pad){
      eachKey(c,hasBell?-2:29,0,'X',age('jump'),true)
      if(hasBell)eachKey(c,48,0,'LB',age('bell'),true)
   }else{
      if(hasBell)touchKey(c,0,0,'bell',age('bell'))
      touchKey(c,hasBell?48:29,0,'jump',age('jump'))
   }
 }
 c.restore()
}
function fold(c,x,y,w,len){
 const g=c.createLinearGradient(x-w,y,x+w,y)
 g.addColorStop(0,'#b8813700')
 g.addColorStop(.447,'#b8813736')
 g.addColorStop(.509,'#a56d364a')
 g.addColorStop(.527,'#fffce578')
 g.addColorStop(1,'#fffde800')
 c.fillStyle=g;c.fillRect(x-w,y,w*2,len)
}
function reverse(c,w,h,t,side,prior){
 // Roll a slim edge back across the new ink as the page settles.
 here(c,side<0?w:0,0,0,side<0?-1:1,1)
 const flap=min(w*.243,95)*sin(t*PI)**.75
 const x=w*(1-t)**1.25
 c.beginPath();c.rect(0,0,w,h);c.clip()
 if(x>0){
    c.save();c.beginPath();c.rect(0,0,x,h);c.clip()
    if(side<0){c.translate(w,0);c.scale(-1,1)}
    if(prior)prior()
    else paper(c,w,h)
    c.restore()
 }
 paint(c,'#8543212d',null,0,x,0,x+flap*1.06,0,x+flap*1.21,h,x,h)
 const fill=c.createLinearGradient(x,0,x+flap,0)
 fill.addColorStop(0,'#cfb687');fill.addColorStop(.4,'#fcf4cf');fill.addColorStop(1,'#efdbb5')
 paint(c,fill,'#dcbf87',1,x,0,x+flap*.9,0,x+flap,h,x,h)
 if(flap>12)maple(c,x+flap*.45,16,min(.68,flap/44),-.185,'#bf422054')
 c.restore()
}
export function folio(c,layout,lesson,t,device,paused,record,turn=1,side=1,hot=-1,was=null){
 const {w,h,wide,box,seam,centre,buttons}=layout
 wash(c,0,0,w,h)
 const {x,y,w:bw,h:bh}=box
 here(c,x,y,0,bw/320,bh/194)
 if(lesson===lessons.best&&record?.draw)record.draw(c,t,320,194)
 else frame(c,lesson,t)
 c.restore()
 if(wide)fold(c,seam,0,16,h)
 else{
   here(c,w,seam,PI*.5)
   fold(c,0,0,14,w)
   c.restore()
 }
 const width=(wide?w-seam:w)-12
 if(wide){
   maple(c,centre,30,.916,-.18)
   line(c,'#937751',1.2,centre-37,31,centre-19,31,[centre+17,31],centre+38,31)
 }
 const inputY=wide?h*.401:seam+22
 if(lesson.beats)inputs(c,lesson,t,centre,inputY,width,device)
 else{
   // A print of the player's own trip shares the flipbook binding.
   const scale=wide?1:.83
   here(c,centre,inputY,-.101,scale)
   for(let j=-1;j<=1;j++)maple(c,j*34,-2-8*(!j),j?1:1.38,j*.44,j?lake:red)
   c.restore()
 }
 const cue=lesson.cue.toUpperCase()
 const cueY=wide?h*.62:seam+46.5
 words(c,cue,centre,cueY,w>=267?11.4:10.68,ink,width-10,.5,1.76,emphasis(lesson,t))
 for(const [i,p] of buttons.entries()){
   if(i===1)transport(c,p.x,p.y,paused,i===hot)
   else pencilArrow(c,p.x,p.y,i-1,i===hot)
 }
 if(turn<1)reverse(c,w,h,turn,side,was&&(()=>folio(c,layout,was.leaf,was.phase,device,paused,record)))
 c.restore()
}
