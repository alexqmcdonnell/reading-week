// A contact print from the real negative. The tucked corners do not
// show from above, so each wing fits in one affine draw of the sheet.
import {survey} from '../../paper.js'
import {path} from '../blocks.js'
const {sin,cos,PI,sqrt,hypot,ceil}=Math

// Keep the normal full survey if we already have it. Opening the album
// before the first trip to the map desk should not pay for a second map.
function small(w){
 const input=w.grid,n=input.row
 const stride=ceil(n/205),row=ceil(n/stride)
 const samples=new Float32Array(row*row)
 for(let j=0;j<row;j++){
    for(let i=0;i<row;i++)samples[j*row+i]=input.samples[(j*n+i)*stride]
 }
 const grid={samples,row,step:input.step*stride,half:input.half}
 return survey({grid,patches:w.patches,decks:w.decks,paths:w.paths,buildings:w.buildings},329)
}
function stock(w,h){
 const sheet=document.createElement('canvas')
 sheet.width=w;sheet.height=h
 return sheet
}
function release(canvas){
 if(canvas)canvas.width=canvas.height=1
}
// Elevate the wing tips eight degrees and look down at the wing from
// a slight angle. The inner two edges of the wings touch after folding.
export function project(d,turn,tilt,x,y,scale){
 const h=d.height,half=.5*d.width,unit=h*612/(792*d.width),q=d.slope*unit
 const a=cos(turn),b=sin(turn),dx=cos(tilt),dy=sin(tilt)
 const rise=8*PI/180,norm=hypot(1,q)
 const point=(s,u,v)=>{
   const away=((u-half)*s*unit-q*v)/norm
   const along=(v+q*(u-half)*s*unit)/norm
   const across=away*s*cos(rise)
   return [x+scale*(a*across+b*along),
           y+scale*(dx*(a*along-b*across)-dy*sin(rise)*away)]
 }
 return [-1,1].map(side=>{
   const tx=side*half+half
   const uv=[[half,0],[tx,half*unit/(sqrt(2)-1)],[tx,h],[half+side*d.slope*h,h]]
   const corners=uv.map(([u,v])=>point(side,u,v))
   const [X,Y]=point(side,0,0),[A,B]=point(side,1,0),[C,D]=point(side,0,1)
   return {side,uv,corners,transform:[A-X,B-Y,C-X,D-Y,X,Y]}
 })
}
function dart(c,p,print,ink){
 const [left,right]=project(p,-.513,.518,241,15,.0943)
 const outside=[...left.corners,...right.corners.slice(1,3).reverse()]
 const poly=corners=>{
    c.beginPath()
    for(const [x,y] of corners)c.lineTo(x,y)
    c.closePath()
 }
 c.save()
 c.translate(1,6)
 poly(outside)
 c.fillStyle='rgba(21,31,36,.53)';c.fill()
 c.strokeStyle='rgba(21,31,36,.27)';c.lineWidth=5;c.stroke()
 c.restore()
 poly(outside)
 c.strokeStyle=ink;c.lineWidth=6;c.stroke()
 c.strokeStyle='#fffef2';c.lineWidth=3.5;c.stroke()
 const tail=left.corners[3]
 path(c,'#dcd8cc',0,...left.corners[0],...tail,tail[0]-1,tail[1]+9)
 for(const face of [right,left]){
   c.save();poly(face.corners);c.clip()
   c.save()
   c.transform(...face.transform)
   c.drawImage(print,0,0,p.width,p.height)
   c.restore()
   c.fillStyle=face.side>0?'rgba(29,36,59,.25)':'rgba(255,250,208,.08)'
   c.fill();c.restore()
 }
 path(c,'#0d3b4380',1.7,...left.corners[0],...tail)
 path(c,'#fff4d8bc',.85,...left.corners[0],tail[0]-1,tail[1]-.6)
}
function chart(c,p,print){
 c.save();c.translate(96,99);c.rotate(-.061)
 c.fillStyle='rgba(12,22,26,.48)';c.fillRect(-77,-76,164,164)
 c.fillStyle='#fff6da';c.fillRect(-82,-82,164,164)
 const k=print.width/p.width,y=print.height/p.height
 c.drawImage(print,(p.width/2-592)*k,323*y,1184*k,1184*y,-77,-77,154,154)
 c.restore()
}
// 2.74 MB transient RGBA backing stores on a cold open, 1.8 MB warm.
// Release both work surfaces before returning the thumbnail to the album.
export function thumbnail(ctx,g,p,f,draw){
 const print=stock(430,557),tile=stock(528,396)
 let draft
 try{
   const a=print.getContext('2d'),c=tile.getContext('2d')
   const map=g.surveySheet||(g.world?.grid?(draft=small(g.world)):g.wren.chart())
   a.scale(print.width/p.width,print.height/p.height)
   draw(a,map)
   c.scale(2,2)
   c.lineJoin=c.lineCap='round'
   c.fillStyle=f.dark;c.fillRect(0,0,264,198)
   c.fillStyle=f.edge;c.fillRect(4,4,256,190)
   c.strokeStyle=f.silk;c.lineWidth=1.2;c.strokeRect(7,7,250,184)
   chart(c,p,print)
   dart(c,p,print,f.dark)
   // Two stragglers from the flock above the first pair of folds.
   c.strokeStyle='#fff7d9'
   for(const [x,y,s] of [[227,152,11],[242,139,7]]){
      c.save();c.translate(x,y);c.scale(s,s)
      c.beginPath();c.moveTo(-1,-.34)
      c.quadraticCurveTo(-.31,-.4,0,.19);c.quadraticCurveTo(.33,-.5,1,-.46)
      c.lineWidth=.254;c.stroke();c.restore()
   }
   ctx.drawImage(tile,0,0,ctx.canvas.width,ctx.canvas.height)
 }finally{
   release(draft);release(tile);release(print)
 }
 return true
}
