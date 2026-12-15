// A compact embroidery sampler is both the controller and the preview.
// The same little chevrons are woven into the scarf mesh by the actor rig.
import {samples,colours,mending,bobbinX} from './samples.js'
const {PI,sin,cos,abs,floor,min,max}=Math
const gold='#efb64a',cream='#ffe9b5',pine='#133739',dark='#0d2329',blush='#b85e49',twill='#294a4d'
const tau=2*PI
export const pageWidth=826,pageHeight=1000
function line(c,x,y,u,v,stroke,t=1){
 c.strokeStyle=stroke;c.lineWidth=t
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function circle(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function box(c,x,y,w,h,r,col){
 r=min(r,w/2,h/2);c.fillStyle=col
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fill()
}
function frame(c,x,y,w,h,r,ink,t){
 c.strokeStyle=ink;c.lineWidth=t
 box(c,x,y,w,h,r,'rgba(0,0,0,0)')
 c.stroke()
}
function edge(c,x,y,w,h,r,f,t){
 c.setLineDash([t*2,t*1.547])
 frame(c,x,y,w,h,r,f,t*.32)
 c.setLineDash([])
}
function glint(c,x,y,u,v,t){
 line(c,x,y,u,v,'#fffae840',t)
}
function knot(c,x,y,w,dye,guide){
 const v=w*.33,d=w*.28,b=w*.276
 if(guide){
   c.setLineDash([5,6])
   frame(c,x-.425*w,y-.426*w,w*.851,w*.853,w*.167,cream,w*.046)
   c.setLineDash([])
   line(c,x-.213*w,y,x+.213*w,y,dye,w*.1)
   line(c,x,y-.213*w,x,y+.213*w,dye,w*.1)
   return
 }
 for(const side of [-1,1]){
   line(c,x+v*side,y-b+4,x+.051*w*side,y+b+6,'#0005',d*1.069)
   line(c,x+v*side,y-b,x+.051*w*side,y+b,dye,d)
   if(w<24)continue
   const x1=x+(v-.022*w)*side,x2=x+.051*w*side
   glint(c,x1,y-b-w*.042,x2,y+b-w*.076,w*.063)
   line(c,x+v*side,y-b+w*.069,x+.064*w*side,y+b+w*.082,'#22253343',w*.047)
   for(let k=0;k<4;k++){
     const t=k*.199+.137,X=x1*(1-t)+x2*t,Y=y+(2*t-1)*b
     line(c,X-.087*w*side,Y-.082*w,X+.088*w*side,Y+.041*w,'#24151f3c',w*.018)
   }
 }
}
export function picture(c,cells,x,y,w,large=true){
 const k=w/7
 for(let i=0;i<49;i++){
   const n=+cells[i],a=x+(i%7+.5)*k,b=y+(floor(i/7)+.5)*k
   if(!n)continue
   if(large)knot(c,a,b,k*.99,colours[n],false)
   else box(c,a-.48*k,b-.48*k,k*.96,k*.948,.12*k,colours[n])
 }
}
function tab(c,x,y,i,locked,claimed,selected){
 box(c,x-46,y-42,92,92,12,'#0005')
 box(c,x-46,y-47,92,92,12,selected?gold:'#bb9561')
 box(c,x-41,y-42,82,82,9,selected?'#335e5b':dark)
 c.globalAlpha=locked?.517:1
 picture(c,samples[i].word,x-34,y-35,68,false)
 c.globalAlpha=1
 if(locked){
   const X=x+27,Y=y+24
   circle(c,X,Y,21,dark)
   frame(c,X-8,Y-14,16,24,8,cream,4)
   box(c,X-13,Y-4,26,18,4,gold);circle(c,X,Y+4,3,dark)
 }else if(claimed){
   const X=x+29,Y=y+27
   circle(c,X,Y,16,gold);line(c,X-8,Y,X-1,Y+6,pine,4);line(c,X-1,Y+6,X+8,Y-7,pine,4)
 }
}
function bobbin(c,x,y,i,selected){
 circle(c,x,y+4,43,'#0006')
 circle(c,x,y,44,selected?gold:pine)
 circle(c,x,y,38,selected?cream:dark)
 circle(c,x,y,34,colours[i])
 if(i===0){
   c.save();c.translate(x,y);c.rotate(.64)
   box(c,-16,-23,32,46,5,'#f28c76')
   box(c,-16,3,32,21,3,cream)
   line(c,-15,3,15,3,dark,2)
   c.restore()
   return
 }
 for(let h=1;h<6;h++){
   const q=h*4.5+6
   c.strokeStyle='#0a162441';c.lineWidth=1.9
   c.beginPath();c.arc(x+.5,y,q,0,tau);c.stroke()
   c.strokeStyle='#fff6cc67'
   c.beginPath();c.arc(x,y,q-1,PI+.3*h,PI*1.5+.29*h);c.stroke()
 }
 circle(c,x,y,12,'#a67537')
 circle(c,x,y-1,9,'#ecc383')
 circle(c,x,y-1,6,dark)
}
function tools(c,ready){
 const u=bobbinX(-1),v=bobbinX(7),y=906
 circle(c,u,y+3,35,dark);circle(c,v,y+3,35,dark)
 const dye=ready?cream:'#8a8266'
 line(c,u-17,y-9,u-5,y-22,dye,7)
 line(c,u-17,y-9,u-5,y+2,dye,7)
 c.beginPath();c.moveTo(u-17,y-9);c.lineTo(u+5,y-9)
 c.arc(u+5,y+4,13,-PI/2,PI/2)
 c.lineTo(u-1,y+17);c.stroke()
 // A new swatch, with a folded corner and tiny fastening stitch.
 box(c,v-16,y-20,33,42,5,cream)
 box(c,v+2,y-20,15,14,3,gold)
 line(c,v-8,y+5,v+8,y+5,pine,5)
 line(c,v,y-3,v,y+13,pine,5)
}
function ground(c){
 c.save()
 c.fillStyle=pine;c.fillRect(0,0,pageWidth,pageHeight)
 for(let y=0;y<pageHeight;y+=7)line(c,0,y,pageWidth,y,'#f7e7920a',3)
 for(let x=0;x<pageWidth;x+=8)line(c,x,0,x,pageHeight,'#05191133',2)
 for(let x=0;x<69;x++){
   const u=x*12
   line(c,u,5,u,18,blush,4)
   line(c,u,pageHeight-5,u,pageHeight-18,blush,4)
 }
 frame(c,26,26,774,948,23,'#dfab64',4)
 edge(c,39,40,748,919,15,'#ffdea2ba',7)
 for(let row=0;row<7;row++)for(let col=0;col<7;col++){
   const x=63+100*col,y=150+100*row
   box(c,x+1,y+2,98,97,11,(row+col)%2?twill:'#254346')
   for(let i=0;i<7;i++){
     const t=i*13+9
     line(c,x+t,y+8,x+t,y+92,'#ffffff0c',4)
     line(c,x+8,y+t,x+92,y+t,'#11181e17',4)
   }
   circle(c,x+50,y+50,4,'#102e30')
 }
 for(let y=0;y<=7;y++)for(let x=0;x<=7;x++)circle(c,63+x*100,150+y*100,3,'#f5d6a740')
 c.restore()
}
export function card(c,q,g,active,linen){
 c.save()
 c.lineCap='round';c.lineJoin='round'
 if(linen)c.drawImage(linen,0,0,pageWidth,pageHeight)
 else ground(c)
 const motif=mending(q)&&samples[q.sample]
 const claimed=i=>g.profile?.stamps?.[samples[i].stamp]
 for(let i=0;i<7;i++){
   const x=113+i*100,t=samples[i]
   tab(c,x,93,i,!!i&&!g.profile?.discovered?.[t.place],claimed(i),t===motif)
   c.save();c.translate(bobbinX(i),906);c.scale(.874,.874)
   bobbin(c,0,0,i,i===q.paint)
   c.restore()
 }
 tools(c,q.history?.length)
 if(motif)for(let i=0;i<49;i++){
   const n=+motif.word[i]
   if(n===0||q.cells[i])continue
   knot(c,113+100*(i%7),200+100*floor(i/7),94,colours[n],true)
 }
 picture(c,q.cells,63,150,700)
 if(active){
   const w=q.y===7?76:100,x=q.y===7?bobbinX(q.x)-w*.5:63+q.x*100,y=q.y<0?44:q.y===7?868:150+q.y*100
   frame(c,x-1,y-1,w+2,w+2,19,dark,11)
   frame(c,x-1,y-1,w+2,w+2,19,cream,7)
   for(let j=0;j<4;j++){
     const a=x+(j%2?w-4:4),b=y+(j<2?4:w-4)
     circle(c,a,b,8,gold);circle(c,a-2,b-2,3,cream)
   }
 }
 c.restore()
}
export function fabric(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 c.scale(w/pageWidth,h/pageHeight)
 ground(c)
 return canvas
}
export function gallery(c,word){
 c.save()
 c.fillStyle=dark;c.fillRect(0,0,512,512)
 for(let i=0;i<512;i+=6){
   line(c,i,0,i,512,'#ffeadb0a',2);line(c,0,i,512,i,'#ffffff09',4)
 }
 c.lineCap='round'
 edge(c,14,14,484,484,8,cream,7)
 picture(c,word,29,29,454)
 c.restore()
}
