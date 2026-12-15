// A front-of-the-crate favour from the engineers at Finch. One copy
// of each matrix. The four cameos are music notes on the lower staff.
import {brass,inlay} from './invitation.js'
import {seasonAt} from '../forecast.js'
import {rounds} from './song.js'
import {rng} from '../shore.js'

const stocks={
 autumn:['#123b37','#265850','#cc442d','#ffc14d','#fff3d6'],
 winter:['#102441','#29557a','#228883','#ffce66','#f1f3d4'],
 spring:['#0b3836','#2f706b','#b13847','#efa489','#fff7d8'],
 summer:['#122f53','#095866','#9d2838','#ff9d43','#ffeec4']
}
const {PI,sin,cos}=Math
export function jacket(c,q){
 const s=seasonAt(q.day,q.minute/60).key
 const [ink,soft,red,sun,ivory]=stocks[s]
 const R=rng(1968+q.minute)
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,r,col,t=0){
   c.beginPath();c.arc(x,y,r,0,PI*2)
   if(t){c.strokeStyle=col;c.lineWidth=t;c.stroke()}
   else{c.fillStyle=col;c.fill()}
 }
 function slab(col,a,b,d,e,f,g){
   c.fillStyle=col;c.beginPath()
   c.moveTo(a,b);c.lineTo(d,e);c.lineTo(f,g);c.fill()
 }
 function star(x,y,r,col){
   slab(col,x-r,y,x,y-r*.31,x+r,y)
   slab(col,x-r,y,x,y+r*.31,x+r,y)
   slab(col,x,y-r*1.14,x-r*.297,y,x,y+r*1.14)
   slab(col,x,y-r*1.14,x+r*.297,y,x,y+r*1.14)
 }
 function name(text,x,y,width,font,col){
    c.font=font;c.fillStyle=col;c.fillText(text,x,y,width)
 }
 c.save()
 const w=c.canvas.width
 c.setTransform(w/512,0,0,w/512,0,0)
 c.textAlign='center';c.textBaseline='middle'
 c.lineJoin=c.lineCap='round'
 box(0,0,512,512,ivory)
 box(7,7,498,498,ink)
 c.save()
 c.beginPath();c.rect(12,12,488,421);c.clip()
 c.translate(255,181)
 for(let j=0;j<35;j++){
   c.rotate(2*PI/35)
   slab(soft,0,0,-21,-351,2,-348)
 }
 for(let i=0;i<95;i++){
   const x=R()*492-246,y=R()*314-177
   if(y< -140||x*x+y*y<24800)continue
   star(x,y,1.7+R()**4*15,R()<.4?sun:ivory)
 }
 oval(0,0,156,sun)
 oval(0,0,151,ink)
 oval(0,0,147,ivory,1.7)
 for(let k=0;k<60;k++){
   c.rotate(PI/30)
   if(k%5===4){box(-2.9,-144,5.8,16,sun);oval(0,-122,2.7,sun)}
   else box(-.96,-143,1.92,7,ivory)
 }
 oval(0,0,114,red);oval(0,0,109,sun,1.5)
 // Side-light against the clock dial.
 for(let k=0;k<10;k++)oval(0,0,107-k*4,'#fff2b02b',1.73)
 brass(c,0,-3,.771,-.27)
 for(const [a,span] of [[q.minute*PI/360,78],[q.minute*PI/30,136]]){
   c.save();c.rotate(a)
   c.strokeStyle=ink;c.lineWidth=9
   c.beginPath();c.moveTo(0,-span);c.lineTo(0,17);c.stroke()
   box(-1.6,-span,3.2,span+17,ivory)
   c.restore()
 }
 oval(0,0,7,ink);oval(0,0,4,sun)
 c.restore()
 for(const [x,y,r] of [[50,55,14],[460,57,19],[87,126,19],[430,159,15],[73,202,12]])star(x,y,r,sun)
 // A real label pasted askew on the last sleeve in the run.
 c.save();c.translate(255,289);c.rotate(-.089)
 c.font='96px Yellowtail,cursive'
 for(const [t,k] of [[22,ink],[17,sun],[13,ink]]){
   c.lineWidth=t;c.strokeStyle=k;c.strokeText(q.title,0,0,432)
 }
 c.fillStyle=ivory;c.fillText(q.title,0,-1,432)
 c.restore()
 box(12,349,488,108,red)
 for(let j=0;j<5;j++)box(16,378+j*13,480,1.7,ivory)
 for(const x of [27,30,476,482])box(x,378,2.7,54,ivory)
 const pins=rounds(q.pins)
 for(let j=0;j<4;j++){
   const x=102+j*103,y=424-pins[j]*13
   oval(x+1.3,y+4.6,35,ink)
   inlay(c,x,y,35,q.pins[j])
 }
 name('FINCH',54,23,66,'bold 17px Graduate,serif',ivory)
 name('33⅓',453,24,66,'bold 21px Georgia,serif',ivory)
 name('JUBILEE  HALL',256,481,288,'29px Graduate,serif',ivory)
 for(const x of [77,435]){
   box(x-42,480,84,2,sun)
   oval(x,481,10,ink)
   star(x,481,7,sun)
 }
 for(let j=0;j<2000;j++){
   box(R()*512,R()*512,.75+.96*R(),.47+1.6*R(),R()>.5?'#f1e8cc39':'#5b2c242d')
 }
 c.restore()
}
