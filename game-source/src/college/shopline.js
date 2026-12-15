// Light boxes, reverse glass, reprographics and painted boards. Small
// things, read at a run. The words follow the making of the sign.
import {plot} from './typecase.js'
const {PI,sin,cos,min,max}=Math
const collegiate='Graduate,serif',roman='bold Georgia,serif',slab='Alfa,serif',
      brush='Yellowtail,cursive',captain='italic bold Georgia,serif'
export function shopline(c,id,name,fg,detail,bg){
 c.save()
 const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
 const line=(ink,w,...p)=>{
   c.beginPath();c.moveTo(p[0],p[1]);c.strokeStyle=ink;c.lineWidth=w
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.stroke()
 }
 const d=(x,y,r,ink)=>{c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=ink;c.fill()}
 const text=(word,font,x,y,w,h,ink,thickness=0,layer=bg)=>{
   c.save();c.translate(x,y)
   c.font=font.includes(' ')?font.replace('Georgia','100px Georgia'):'100px '+font
   c.textBaseline='alphabetic';c.textAlign='center'
   const m=c.measureText(word)
   const up=m.actualBoundingBoxAscent||76,down=m.actualBoundingBoxDescent||0
   const advance=max(1,m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight||0)
   c.scale(min(6.91*h*.01,w/advance),h/(up+down))
   const u=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5||0,v=(up-down)*.5
   c.lineJoin='round'
   if(thickness){c.lineWidth=thickness;c.strokeStyle=layer;c.strokeText(word,u,v)}
   c.fillStyle=ink;c.fillText(word,u,v)
   c.restore()
 }
 const display=(value,x,y,w,h,style='wire',kern=4.2,ink=fg,stroke=detail)=>plot(c,value,x,y,w,h,ink,stroke,bg,style,kern)
 const swash=(x,y,w,h,ink=detail)=>{
   c.fillStyle=ink;c.beginPath();c.moveTo(x,y+h)
   c.quadraticCurveTo(x+w*.3,y-h,x+w,y)
   c.bezierCurveTo(x+w*.31,y+2.74,x+w*.18,y+h*1.02,x,y+h*1.743)
   c.closePath();c.fill()
 }
 const waves=(x,y,w,ink=detail)=>{
   c.beginPath();c.moveTo(x,y)
   for(let i=1;i<=8;i++)c.quadraticCurveTo(x+w*(i-.5)/8,y+(i%2?3:-3),x+w*i/8,y)
   c.strokeStyle=ink;c.lineWidth=1.45;c.stroke()
 }
 const faint=(alpha,draw)=>{c.save();c.globalAlpha=alpha;draw();c.restore()}
 const raised=(word,font,x,y,w,h)=>{
   faint(.49,()=>text(word,font,x+1.2,y+1.75,w,h,detail,3,detail))
   text(word,font,x,y,w,h,fg)
 }
 const arc=(word,font,x,y,w,h,bend)=>{
    c.save()
    const n=word.length,unit=w/n
    for(let i=0;i<n;i++){
      const u=(i+.5)/n-.5
      c.save()
      c.translate(x+w*u,y+bend*(4*u*u-.341))
      c.rotate(5*bend*u/w)
      text(word[i],font,0,0,unit*.978,h,fg,1.814,detail)
      c.restore()
    }
    c.restore()
 }
 const pairs=[-1,1]
 switch(id){
  case 'sos':
   // A wide tray, a small payload.
   text('Sandwich',brush,82.53,17.398,98.81,23.966,fg)
   display('ORBIT',173.43,18.529,68.347,21.898,'slab',5.231,detail)
   text('Society',captain,254.532,19.23,81.546,19.714,fg)
   break
  case 'astro':
   // A comet has dragged the dot of its star behind the C.
   c.beginPath();c.moveTo(37,26.345);c.bezierCurveTo(115,37.816,265,25.281,286,5.11)
   c.strokeStyle=detail;c.lineWidth=1.566;c.stroke()
   text('Star',brush,99.32,15.963,83.137,22.678,fg)
   display('CLUB',209.596,16.57,103.46,23.922,'slab',5.401)
   for(const [x,y,r] of [[42,11,3.987],[54,22,2.783],[284,5,4.348],[278,27,3.953]]){
     line(fg,r*.318,x-r,y,x+r,y)
     line(fg,r*.318,x,y-r,x,y+r)
   }
   break
  case 'stars':
   text('MacLeod',captain,87,18.738,107.377,21.613,fg)
   text('OBSERVATORY',collegiate,224.338,18.628,135.681,15.927,detail)
   for(const y of [6,31.3])rect(156.69,y,136.634,.812,detail)
   break
  case 'mugs':
   for(const i of pairs){
     const x=163.5+84.5*i
     line(detail,2,x,20.56,x+41.271*i,20.56)
     d(x+47.37*i,20.56,2.136,detail)
   }
   text(name,brush,163.5,17.167,162.868,27.14,fg,4.1,'#632f23')
   swash(101,29.031,117,1.857)
   break
  case 'spoon':
   raised('Common',slab,119.821,17.32,133.281,19.445)
   text('Soup',brush,233.27,18.493,77.99,27.221,fg)
   for(const x of [44,282]){
     c.beginPath();c.moveTo(x-8,19.92);c.quadraticCurveTo(x-7,27.05,x,27.05)
     c.quadraticCurveTo(x+7,27.05,x+8,19.92);c.fillStyle=detail;c.fill()
     c.beginPath();c.moveTo(x,17.5);c.bezierCurveTo(x+5,13,x-4.63,11.12,x,6.776)
     c.strokeStyle=detail;c.lineWidth=1.683;c.stroke()
   }
   break
  case 'nook':
   // Two facing pages, held a little open.
   for(const i of pairs){
     c.save();c.translate(163.5,18.58);c.transform(1,i*-.039,0,1,0,0)
     text(i<0?'Nook':'Books',captain,i*54.68,-.5,91.288,18.186,fg)
     line(detail,1.541,0,14,103.47*i,14,103.47*i,-9)
     line(detail,.96,5.343*i,16.743,109*i,16.74,109*i,3.7)
     c.restore()
   }
   d(163.5,29.627,2.791,detail)
   break
  case 'prints':
   // A header and a pair of lead spacers kept with the press.
   text('The',captain,48.16,16.784,33.184,13.55,fg)
   text('CARIBOU',roman,133.214,18.297,125.23,21.694,fg)
   rect(207,5.146,84.393,26.711,detail)
   text('PRESS',collegiate,249.369,18.54,72.68,15.412,bg)
   break
  case 'kite':
   // The thread passes underneath the word and out of the frame.
   c.beginPath();c.moveTo(22,9);c.bezierCurveTo(47,8,42,32.8,72,31.598)
   c.bezierCurveTo(122,31,216,15.8,302.24,34)
   c.strokeStyle=detail;c.lineWidth=1.704;c.stroke()
   for(let i=0;i<5;i++){
     const x=i*4.6+35.35,y=14+i*3.213
     line(detail,1.233,x-4.171,y+1.873,x+1.9,y-2.74)
   }
   text(name,slab,169.484,16.183,189.848,21.67,fg,11,bg)
   break
  case 'market':
   text('Saturday',brush,87.687,18.673,112.827,23.339,fg)
   display('MARKET',221.213,18.738,121.614,22.454,'slab',5.932)
   for(const x of [154,289])for(const y of [11,19,27])d(x,y,1.267,detail)
   break
  case 'ferry':
   text('TUCK',roman,73.724,17.571,69.185,19.218,fg)
   text('Ferry',brush,155.138,18.417,71.834,24.769,detail)
   text('TERMINAL',collegiate,244.89,17.906,91.82,16.379,fg)
   waves(37,31.077,72.29);waves(202.74,31.077,85.008)
   break
  case 'gallery':
   // Masking tape has carried the letters a little past their line.
   line('#e6a123',5.41,42,28.782,172,23.72)
   line('#3b8272',2.167,146.332,33.75,289,29.219)
   text('Open Air',brush,109.517,16.535,107.349,22.85,fg)
   display('STUDIO',228.59,17.232,98.64,21.293,'block',4.93,detail)
   break
  case 'stage':
   // A 1936 marquee, as broad as the proscenium.
   for(const dir of pairs)for(let i=0;i<3;i++){
     rect(162.49+dir*(124.45+4.456*i),5.31+3.379*i,2.32,26.38-6.758*i,i?detail:fg)
   }
   text('The',brush,58.6,17.96,31.42,17.97,fg)
   display('HUNTSMAN',181.1,18.41,194.1,27.92,'wire',4.92,fg,'#d59241')
   rect(44,29,32,1.516,detail)
   break
  case 'fm':
   // Repainted call letters, with the two 'O's set up as tuning dials.
   raised('Radio',brush,93,17.1,95,25.9)
   display('LOON',214.9,18.3,119.1,26.91,'light',4.33,fg,'#e89a3f')
   for(const [x,sgn] of [[197.8,-1],[230.4,1]]){
     d(x,18.6,2.36,bg);d(x,18.6,1.36,detail)
     line(detail,1.4,x,18.6,x+sgn*4.346,13.501)
   }
   for(let i=0;i<3;i++)rect(35-i*3,11+i*2,1.2,14-i*4,detail)
   break
  case 'works':
   text('THE',collegiate,49,17.3,31,12,detail)
   rect(33,26,32,1.48,fg)
   display('STEAM PLANT',182.3,18.38,208,24.6,'slab',5.476,fg)
   for(const x of [72,293])for(const y of [5,32])d(x,y,1.79,detail)
   break
  case 'union':
   // The two colours on the terrazzo clock are repeated in reverse.
   for(const x of [30,297])d(x,18.4,1.6,detail)
   text('The',captain,69.8,17.25,48,17.4,fg)
   display('UNION',193.36,18.45,172.48,25.828,'wire',5.641,detail,fg)
   swash(49.4,27.3,41.89,2.13)
   break
  case 'bike':
   for(const i of pairs)for(const k of [0,1,2]){
     const x=165+i*(124.58+5.327*k)
     line(detail,k===1?1.273:3.479,x+2.73,6,x-3.82,31)
   }
   // The last word follows the downhill stroke of the frame.
   c.save();c.translate(128.71,17.908);c.transform(1,.005,-.183,1,0,0)
   display('RUBBER SIDE',0,0,158.8,22.88,'slab',4.52,fg)
   c.restore()
   c.save();c.translate(245.082,18.487);c.rotate(.106)
   text('Down',brush,0,-2.11,63.742,20.843,fg,6.276,'#b83a25')
   swash(-27.2,9.477,56.652,2.154)
   c.restore()
   break
  case 'fix':
   // A cyan copy slipped a bit in the improvised two-colour pass.
   text('Copy That',slab,163.36,18.891,203,25.1,'#e77259',4.47,'#e77259')
   text('Copy That',slab,161.39,17.267,203,25.1,fg)
   for(const x of [39,287]){
     rect(x,10,1.218,17,detail);rect(x-8,18,17,1.218,detail)
     c.beginPath();c.arc(x+.5,18.5,6.3,0,2*PI);c.strokeStyle=detail;c.lineWidth=1.076;c.stroke()
   }
   break
  case 'press':
   // The masthead folds over a red rule on the sports pages.
   rect(35,2.3,257,1.478,detail);rect(35,33,257,1.617,fg)
   text('The',captain,58,17.7,42.11,15.6,detail)
   text('PRESS BOX',roman,189,17.7,204,20.94,fg,1.413,fg)
   break
  case 'till':
   // A specimen card with the description set in a brass window.
   display('TILLMAN',105.54,18.446,137.281,24.443,'slab',5.373)
   rect(183.83,6.348,110.607,24.441,fg)
   text('SCIENCE',collegiate,239.03,18.42,99.66,16.217,bg)
   break
  case 'geology':
   // Thin bands cut from two stone seams.
   text('Gneiss Hall',slab,163.62,18.49,193.17,23.74,fg)
   c.save();c.beginPath();c.moveTo(47,27.2);c.lineTo(181,18.038);c.lineTo(282,21.142)
   c.lineTo(282,35);c.lineTo(47,35);c.closePath();c.clip()
   text('Gneiss Hall',slab,164.2,19.46,193.17,23.74,detail)
   c.restore()
   break
  case 'glass':
   display('GLASSHOUSE',163.55,18.56,223.61,23.94,'wire',4.921,fg,'#b5c778')
   for(const i of pairs){
     const x=163.5+i*124.01
     line(detail,1.36,x+5.218,30,x+5.218,10,x,5,x-5.218,10,x-5.218,30)
     line(detail,1.23,x,14,x,30)
   }
   break
  case 'aquatic':
   display('FISHERIES',135.61,18.16,177,23.48,'slab',4.81)
   text('Lab',brush,262.16,16.528,54.707,20.688,detail)
   waves(232.31,29.5,57.84)
   break
  case 'apiary':
   for(const i of pairs)for(const j of [1,2]){
     const x=163.5+i*(111.727+9.23*j),y=j*8+6
     for(let k=0;k<6;k++)line(detail,1.41,x+5.514*cos(k*PI/3),y+5.514*sin(k*PI/3),x+5.514*cos((k+1)*PI/3),y+5.514*sin((k+1)*PI/3))
   }
   raised(name,roman,163.5,18.23,212.12,21.58)
   break
  case 'arena':
   for(const i of pairs){
     const x=163.5+i*113.8
     d(x,18.61,7.59,detail);d(x,18.61,5.323,bg)
     for(const j of [-1,0,1]){
       const X=x+i*13
       line(detail,2.36,X,18+j*6,X+i*(10-j*3),18+j*6)
     }
   }
   c.save();c.translate(163.7,18.69);c.rotate(-.038)
   swash(-92,7.94,172,3.749)
   text('The Barn',brush,0,-3.05,172,23.976,fg,7.672,'#cd8a4e')
   c.restore()
   break
  case 'rescue':
   display('LAKE RESCUE',163.8,18.47,214,24.06,'race',4.621,fg,'#e7a472')
   for(const j of pairs)for(const k of pairs)rect(j*128.9+155.34,17.02+k*6.034,16,2.923,detail)
   break
  case 'lifeguard':
   raised(name,brush,162.84,15.9,170.34,21.26)
   waves(70.43,30.302,185.412)
   break
  case 'laundry':
   for(const i of pairs){
     const x=163.3+i*128.23
     d(x,18.78,8.824,detail);d(x,18.78,7.582,bg)
     d(x,18.78,4.79,detail);d(x+1.413,18,2.23,bg)
   }
   raised('Sock',brush,83.46,17.61,65.296,23.1)
   display('EXCHANGE',202.56,18.452,157.017,22.664,'wire',4.297,fg,'#dcc287')
   break
  case 'gannet':
   raised(name,captain,165.19,17.7,213,22.29)
   break
  case 'corral':
   display('THE WOODSHOP',163.64,18.466,240.61,23.81,'slab',5.1)
   for(const i of pairs)rect(163.5+i*126.659-2.27,6.271,4.354,24,detail)
   break
  case 'hut':
   arc('BATHERS',slab,118.633,18.643,155.459,19.762,-5.232)
   text('Union',brush,246.361,17.61,77.29,21.7,fg)
   swash(208.45,28.37,71.31,2.667)
   break
  case 'granite':
   // A fault jump between the two words.
   text('The',captain,51,16.142,31.21,14.239,fg)
   text('GREAT',slab,121.3,16.24,95.812,19.832,fg)
   line(detail,3.182,187.66,0,180.7,16.28,188,16.28,175.27,37)
   text('SPLIT',slab,243.5,20.744,93.32,19.614,fg)
   break
  case 'summit':
   raised('The Last Kettle',captain,164.29,19.414,212.685,21.29)
   for(const i of pairs)for(let k=0;k<3;k++){
     const x=163.5+i*(116.686+6.422*k)
     c.beginPath();c.moveTo(x,30);c.bezierCurveTo(x+5.7,21,x-7.3,17,x+1.17,7+2.49*k)
     c.strokeStyle=detail;c.lineWidth=1.617;c.stroke()
   }
   break
  case 'lightkeeper':
   display('FOG WATCH',163.2,18.55,205,22.746,'slab',5.219)
   for(const i of pairs)for(const k of [0,1,2])rect(161.2+i*(113+k*7.925),17.129,5.848,2.6,detail)
   break
  case 'ropes':
   arc('TIMBER CAMP',collegiate,163.52,18.716,238,19.88,7.611)
   swash(101,29.094,124.25,2)
   break
  case 'cottage6':
   text('Pine House',roman,163.3,18.25,191.271,21.17,fg)
   for(const i of pairs)for(let j=-1;j<=1;j++)line(detail,1.5,163+i*115,18+j*6,163+i*(j*2.621+125),18+j*6-6)
   break
  case 'cottage9':
   display('WYE HOUSE',163.4,18.479,202.23,22.878,'slab',5.211)
   break
  case 'cottage11':
   text('Loon House',brush,163.5,16.632,179.731,22.917,fg)
   waves(76.5,30.035,174.45)
   break
  default:c.restore();return false
 }
 c.restore()
 return true
}
