// Student loose-leaf society. The same botanical contours get cut out
// at the press and reappear as a small blue print in the student's map.
import {outline,specimens} from './botanic.js'
const {PI,sin,cos}=Math
const white='#fff2ce',indigo='#103968'
export function pick(book){
 if(!book?.entries?.['pressed-own'])return
 const a=book.cyanotype
 if(!Array.isArray(a)||a.length!==2)return [0,5]
 const [leaf,count]=a
 if(!Number.isInteger(leaf)||!specimens[leaf]||!book.entries[specimens[leaf]]||
    !Number.isInteger(count)||count<3||count>9)return [0,5]
 return a
}
function circle(c,x,y,r){
 c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()
}
function path(c,x,y,u,v,r){
 c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function blade(c,index,key,sideLength){
 c.save()
 const ratio=index===2||index===3||index===6?.77:1
 c.scale(sideLength*ratio,sideLength)
 c.beginPath()
 for(const [x,y] of outline(index))c.lineTo(x,-y)
 c.closePath()
 c.lineWidth=.087;c.strokeStyle=key;c.stroke()
 c.fillStyle=white;c.fill()
 if(index===2||index===6||index===8){
   c.strokeStyle=white;c.lineWidth=index===2?.043:.016
   c.stroke()
 }
 if(index!==2&&index!==3&&index!==6&&index!==8){
   c.clip();c.strokeStyle=key
   path(c,0,.47,0,-.694,.038)
   const veins=index===0?[[-.31,-.19,.668,.031],[-.07,-.251,.287,-.647]]:
                index===4?[[.324,.26,.504,.228],[.042,0,.65,-.18],[-.269,0,.41,-.616]]:
                  [[.409,0,.53,.068],[.173,0,.49,-.092],[-.081,0,.51,-.353],[-.278,0,.361,-.551]]
   for(const [a,b,x,y] of veins)for(const s of [-1,1])path(c,0,a,s*x,y,.024)
 }
 c.restore()
}
export function print(c,x,y,size,index,n,colour=indigo){
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 c.lineCap='round';c.lineJoin='round'
 c.beginPath()
 for(let j=0;j<72;j++){
   const a=j*PI/36,r=j%2===1?49.73:47.43
   c.lineTo(cos(a)*r,sin(a)*r)
 }
 c.closePath()
 c.fillStyle=white;c.fill()
 c.fillStyle=colour;circle(c,0,0,45.71)
 c.strokeStyle=white;c.lineWidth=.83
 c.beginPath();c.arc(0,0,41.3,0,PI*2);c.stroke()
 const first=index===0?0:.12
 for(let j=0;j<n;j++){
   c.save();c.rotate(j*2*PI/n+first)
   c.fillStyle=white;circle(c,0,-43.45,1.13)
   c.translate(0,-23.441)
   const s=16.71
   c.scale(Math.min(1,5/n),1)
   blade(c,index,colour,s)
   c.restore()
 }
 c.fillStyle=white
 circle(c,0,0,8.8)
 c.fillStyle=colour;circle(c,0,0,6.77)
 c.fillStyle=white;circle(c,0,0,3.91)
 c.restore()
 return true
}
export function press(g){
 return function stamp(c,x,y,size,colour){
   const a=pick(g.profile?.notes?.fieldwork)
   return !!a&&print(c,x,y,size,...a,colour)
 }
}
