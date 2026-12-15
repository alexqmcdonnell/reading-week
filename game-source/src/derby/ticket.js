import {arms,forest,tan,linen,cedar} from '../college/arms.js'
import {smooth} from '../shore.js'
const {min,max,abs,sin}=Math
// One printed finish slip. Stamp it once, then let it settle on the
// original safe line above the view, even if the phone has turned.
function print(photo){
 const page=document.createElement('canvas')
 page.width=728;page.height=192
 const c=page.getContext('2d'),ink=photo.place===1?forest:cedar
 c.translate(12,12)
 function cut(){
  c.beginPath()
  c.moveTo(0,0)
  for(const x of [209,569]){
   c.lineTo(x-9,0);c.arc(x,0,9,Math.PI,0,true)
  }
  c.lineTo(704,0)
  for(let i=0;i<8;i++){c.lineTo(699,10.5+i*21);c.lineTo(704,21+i*21)}
  for(const x of [569,209]){
   c.lineTo(x+9,168);c.arc(x,168,9,0,Math.PI,true)
  }
  c.lineTo(0,168)
  for(let i=0;i<8;i++){c.lineTo(5,157.5-i*21);c.lineTo(0,147-i*21)}
  c.closePath()
 }
 c.save();c.translate(0,6);cut();c.fillStyle='#092b255c';c.lineWidth=8;c.fill();c.strokeStyle='#092b252a';c.stroke()
 c.restore()
 cut()
 c.clip()
 c.fillStyle=linen;c.fillRect(0,0,704,168)
 c.fillStyle=ink;c.fillRect(0,0,209,168)
 for(let j=0;j<8;j++)for(let i=0;i<2;i++){
   c.fillStyle=(i+j)%2?tan:ink
   c.fillRect(i*21,j*21,21,21)
 }
 c.textAlign='center'
 c.fillStyle=photo.place===1?'#ffd04c':linen
 c.font='105px Alfa'
 c.fillText(String(photo.place),90,121,75)
 c.font='49px Alfa'
 c.fillText(['','st','nd','rd','th'][photo.place],163,82,58)
 c.fillRect(140,99,46,6)
 c.font='34px Graduate'
 c.fillStyle=photo.record?'#a62b28':forest
 c.fillText(photo.record?'PB  −'+Math.abs(photo.split).toFixed(2)+' s':photo.name.toUpperCase(),388,52,326)
 c.fillStyle=cedar
 c.font='74px Alfa'
 c.fillText(photo.score.toFixed(2)+' s',388,134,312)
 for(let i=0;i<11;i++)for(const x of [209,569]){
  c.fillStyle=x===209?tan:'#c4a26b';c.fillRect(x-2,18+i*12.6,4,7)
 }
 c.save()
 c.translate(636,84);c.rotate(.127)
 if(photo.cut){
  // Right-hand stub becomes a brass club bell on the secret line.
  arms(c,0,1,133,'pedal')
 }else{
  const ink=photo.place===1?'#b02c30':forest
  c.beginPath();c.arc(0,0,53,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=4;c.stroke()
  c.fillStyle=ink;c.font='42px Graduate'
  c.fillText('+'+(photo.receipt?.xp||0),0,3,84)
  c.font='28px Graduate';c.fillText('XP',0,35)
 }
 c.restore()
 return page
}
// A finish can happen just as the player passes another bike stand.
// Reserve the full offer stack at the outset, even if nothing is nearby.
// The ticket's entire swing fits in one third of the chosen width.
export function ticketLane(H,mid,rows,stick,offers){
 let score=-Infinity,best
 const cap=min(356,H*.848)
 function fit(l,r,y,limit){
   const w=min(cap,r-l,(limit-y)*3)
   if(w<=0)return
   const x=min(r-w*.5,max(mid,l+w*.5))
   const rank=w-abs(x-mid)*.34-(y-rows[0][2])*.42
   if(rank>score){best=[x,y,w];score=rank}
 }
 for(const [l,r,y] of rows){
   const a=max(l,stick.x),b=min(r,offers.x)
   fit(l,r,y,min(stick.y,offers.y))
   fit(a,r,y,offers.y)
   fit(l,b,y,stick.y)
   fit(a,b,y,H)
 }
 return best
}
export function ticket(c,photo,[x,y,w],height){
 const t=photo.elapsed,fade=smooth(2.38,2.056,t)
 const width=min(w*.92,328,height*.783)
 const h=width*192/728
 const enter=photo.still?1:smooth(0,.246,t),rise=1-enter
 const push=photo.still?0:sin(12*t)*smooth(.71,.13,t)
 c.save()
 c.globalAlpha=smooth(0,.073,t)*fade
 c.translate(x,y+h*(.69-.09*rise-.1*(1-fade)+.035*push))
 c.rotate(-.017+.122*rise-.027*push)
 const z=.83+enter*.17+.119*push
 c.scale(z,z)
 c.drawImage(photo.slip??=print(photo),-width/2,-h/2,width,h)
 c.restore()
}
