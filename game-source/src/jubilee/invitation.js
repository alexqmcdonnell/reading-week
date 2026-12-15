// A card from the bell committee. The same die strikes the four sockets
// of the old lending machine upstairs and the little ticket in the book.
import {cameo} from '../college/arms.js'
import {strike} from '../pins.js'
import {rng} from '../shore.js'
const {PI,sin,cos}=Math
const turn=PI*2
const ink='#102f32',paper='#fff5d7',blue='#16434b',ochre='#fbaf29',gold='#ffda79',clay='#bc3f2f',sun='#ffedac'
const dot=(c,x,y,r,pigment)=>{
 c.fillStyle=pigment;c.beginPath();c.arc(x,y,r,0,turn);c.fill()
}
function mark(c,x,y,scale,tint){
 c.save();c.translate(x,y);c.scale(scale,scale)
 c.fillStyle=tint;c.beginPath()
 c.moveTo(0,-18)
 for(const [a,b] of [[4,-4],[14,0],[4,4],[0,18],[-4,4],[-14,0],[-4,-4]])c.lineTo(a,b)
 c.closePath();c.fill();c.restore()
}
function silhouette(c){
 c.beginPath()
 c.moveTo(-107,68)
 c.bezierCurveTo(-49,25,-104,-61,-11,-82)
 c.bezierCurveTo(90,-86,50,10,107,68)
 c.quadraticCurveTo(0,99,-107,68);c.closePath()
}
export function brass(c,x,y,scale,rot=-.19){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale)
 c.lineJoin=c.lineCap='round'
 dot(c,0,-91,24,ink);dot(c,0,-91,17,gold);dot(c,0,-91,9,ink)
 dot(c,0,85,29,ink);dot(c,0,85,23,ochre);dot(c,-8,96,7,paper)
 silhouette(c)
 c.fillStyle=ochre;c.fill();c.lineWidth=11;c.strokeStyle=ink;c.stroke()
 c.save();c.clip()
 c.fillStyle=gold;c.beginPath();c.moveTo(-59,77);c.lineTo(-21,-85);c.lineTo(17,-79);c.lineTo(-4,87);c.closePath();c.fill()
 c.fillStyle='#d87624';c.beginPath();c.moveTo(11,-84);c.quadraticCurveTo(47,-42,52,90);c.lineTo(109,85);c.lineTo(70,-84);c.fill()
 for(const [dy,hue,w] of [[-63,clay,3],[-57,clay,3],[16,clay,5],[25,clay,3],[42,paper,7],[54,clay,12],[68,gold,6]]){
   c.beginPath();c.moveTo(-111,dy);c.quadraticCurveTo(0,dy+28,111,dy);c.strokeStyle=hue;c.lineWidth=w;c.stroke()
 }
 // The inlaid bird on the original 1902 casting, on the ticket too.
 cameo(c,0,-9,101)
 c.restore()
 c.lineWidth=8;c.strokeStyle=ink;silhouette(c);c.stroke()
 c.restore()
}
export function firstPins(g){
 return (g.profile.notes.firstPins||g.player.badges||[]).slice(0,4)
}
export function inlay(c,x,y,r,key){
 c.save();c.translate(x,y)
 dot(c,0,r*.073,r*1.035,'#87361e')
 dot(c,0,0,r,ink)
 dot(c,0,0,r*.952,gold)
 dot(c,0,0,r*.86,'#804e28')
 dot(c,0,0,r*.815,blue)
 if(key&&typeof Path2D!=='undefined'){
   c.translate(-r,-r)
   strike(c,key,r*2)
 }else{
   c.strokeStyle=gold;c.lineWidth=.029*r;c.setLineDash([3,5])
   c.beginPath();c.arc(0,0,r*.712,0,turn);c.stroke();c.setLineDash([])
   if(key)brass(c,0,0,r*.005)
   else{
     dot(c,0,r*.035,r*.185,'#698070')
     dot(c,0,-r*.018,r*.197,'#091d22')
     dot(c,-r*.023,r*.047,r*.101,'#051419')
   }
 }
 c.restore()
}
export function invitation(c,g){
 const rand=rng('The extra minute')
 c.save()
 c.scale(c.canvas.width/1024,c.canvas.height/768)
 c.fillStyle=paper;c.fillRect(0,0,1024,768)
 const block=(x,y,w,h,p)=>{c.fillStyle=p;c.fillRect(x,y,w,h)}
 block(20,17,984,734,clay);block(26,23,972,722,paper);block(35,32,954,704,ink)
 c.save()
 c.beginPath();c.rect(50,48,924,459);c.clip()
 block(50,48,924,459,blue)
 c.translate(512,232)
 for(let n=0;n<54;n++){
   c.rotate(turn/54)
   c.fillStyle=n%3===1?'#61a5911e':'#eef0bf0e'
   c.beginPath();c.moveTo(0,0);c.lineTo(720,-37);c.lineTo(720,0);c.closePath();c.fill()
 }
 c.restore()
 c.save()
 c.translate(512,216)
 dot(c,0,0,155,ink);dot(c,0,0,148,clay);dot(c,0,0,141,paper);dot(c,0,0,136,clay)
 for(let i=0;i<48;i++){
   c.rotate(turn/48)
   block(-1,-133,2,i%2===0?12:5,sun)
 }
 brass(c,0,1,.9,-.28)
 for(const side of [-1,1]){
   c.save();c.scale(side,1)
   // Steam-era printer's wings, cut a little differently at the tip.
   for(let n=0;n<4;n++){
     const d=n*22
     c.beginPath();c.moveTo(152,6+d);c.lineTo(179,-20+d)
     c.bezierCurveTo(245,-12+d,287,-21+d,369-n*34,-60+d+n*11)
     c.quadraticCurveTo(310-n*29,3+d+n*6,181,1+d)
     c.fillStyle=n===3?clay:n===0?paper:gold;c.fill()
   }
   for(const [x,y,r] of [[169,-90,.63],[214,-69,1.43],[361,48,1.21],[403,-113,.86],[297,-81,.38],[383,-26,.41],[263,112,.78],[127,-122,.43]])mark(c,x,y,r,r<1?sun:ochre)
   c.restore()
 }
 c.restore()
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.font='37px Graduate,serif';c.fillStyle=gold
 c.fillText('EST.',251,118);c.fillText('1902',773,118)
 const name=g.profile.stamps.goldenBell?'Bell Ringer':'Ring Jubilee'
 c.font='148px Yellowtail,cursive'
 c.lineWidth=21;c.strokeStyle=ink;c.strokeText(name,503,413,853)
 c.fillStyle=clay;c.fillText(name,504,417,853)
 c.fillStyle=paper;c.fillText(name,501,409,853)
 block(50,505,924,215,paper)
 for(const x of [0,1,2,3,4,5]){
   const u=57+151*x
   block(u,509,139,7,clay)
   block(u,700,139,7,clay)
 }
 block(50,608,924,10,ink)
 for(const side of [86,938])mark(c,side,612,1.93,clay)
 const pins=firstPins(g)
 for(let j=0;j<4;j++)inlay(c,216+197*j,609,80,pins[j])
 block(74,687,876,68,clay)
 c.font='600 52px Barlow, sans-serif';c.fillStyle=paper
 const line=g.profile.stamps.goldenBell?'Take another turn':pins.length===4?'Pull the rope atop Jubilee Hall':'Earn any four club pins'
 c.fillText(line,512,719,796)
 // Foxing and a crossed fold, not a clean overlay.
 for(let j=0;j<16500;j++){
   const x=rand()*1024,y=rand()*768
   c.fillStyle=rand()<.31?'#feedd52b':'#3f140418'
   c.fillRect(x,y,.6+rand()*2.1,.48+rand()*1.8)
 }
 block(506,0,3,768,'#60331819');block(509,0,6,768,'#fbe8b716')
 for(const x of [36,988])for(const y of [33,732]){
   dot(c,x,y,24,paper);dot(c,x,y,15,clay);mark(c,x,y,.66,paper)
 }
 c.restore()
}
