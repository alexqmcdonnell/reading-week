// Paper-thin cotton, cut by the same hand as the printing plate. Veins
// and eyespots are drawn around the actual leading fold of the glider.
const {PI,cos,sin,min,max,hypot}=Math
const coal='#211e29',wool='#fff1cd',light='#ffca56',gold='#ff9a31'
const flare=['#f4671c','#e24c18','#db5d12','#f98a24']
function layer(c,colour,draw){
 c.beginPath();draw();c.closePath();c.fillStyle=colour;c.fill()
}
function dot(c,x,y,w,h,a=0,col=wool){
 c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fillStyle=col;c.fill()
}
function seam(c,width,colour,draw){
 c.beginPath();draw();c.lineWidth=width;c.strokeStyle=colour;c.stroke()
}
export function path(c,points,x,y,w,h,slant,scale=1){
 const n=points?.length||0
 if(n<4){
   // A milkweed umbel on the club's original sample.
   for(let k=0;k<7;k++){
      const a=k*2.3996,r=scale*19*Math.sqrt(k)
      const xx=x+r*cos(a),yy=y+r*sin(a)
      for(let j=0;j<5;j++){
        const u=j*2*PI/5
        dot(c,xx+9*scale*cos(u),yy+9*scale*sin(u),8*scale,4*scale,u,wool)
      }
      dot(c,xx,yy,5*scale,5*scale,0,coal)
   }
   return
 }
 let l=1e9,r=-l,t=l,b=-l
 for(let i=0;i<n-1;i+=2){
   l=min(l,points[i]);r=max(r,points[i]);t=min(t,points[i+1]);b=max(b,points[i+1])
 }
 const ratio=min(w/max(1,r-l),h/max(1,b-t)),cx=(l+r)/2,cy=(t+b)/2
 const trace=()=>{
   c.moveTo((points[0]-cx)*ratio,(points[1]-cy)*ratio)
   for(let i=2;i<n-1;i+=2)c.lineTo((points[i]-cx)*ratio,(points[i+1]-cy)*ratio)
 }
 c.save();c.translate(x,y);c.rotate(slant)
 c.lineJoin=c.lineCap='round'
 seam(c,14*scale,'#73310d',trace)
 c.setLineDash([9*scale,7*scale])
 seam(c,7*scale,wool,trace)
 dot(c,(points[0]-cx)*ratio,(points[1]-cy)*ratio,10*scale,10*scale)
 dot(c,(points[n-2]-cx)*ratio,(points[n-1]-cy)*ratio,11*scale,11*scale,0,coal)
 dot(c,(points[n-2]-cx)*ratio,(points[n-1]-cy)*ratio,6*scale,6*scale,0,light)
 c.restore()
}
function panel(c,peak,p,i,colour){
 const a=p[i],b=p[i+1]
 const bend=.047*(i%3-1)
 const [u,v]=peak
 const offset=(a,b,t)=>a+(b-a)*t
 layer(c,colour,()=>{
   c.moveTo(u,v)
   c.bezierCurveTo(u+31,v+8,offset(u,a[0],.804)-17,offset(v,a[1],.804)+bend*(a[0]-u),a[0],a[1])
   c.quadraticCurveTo(offset(a[0],b[0],.49)+27,offset(a[1],b[1],.49)+7,b[0],b[1])
   c.quadraticCurveTo(offset(u,b[0],.61),offset(v,b[1],.61)+24,u,v)
 })
 c.strokeStyle=coal;c.lineWidth=8;c.stroke()
}
// A 1536 by 1024 press. Centreline x=0, y=22 at the beak.
export function broadside(c,w,h,pattern){
 c.save();c.scale(w/1536,h/1024);c.translate(768,0)
 c.lineJoin='round';c.lineCap='round'
 c.fillStyle=coal;c.fillRect(-768,0,1536,1024)
 const t=pattern?.year||1
 for(const side of [-1,1]){
   c.save();c.scale(side,1)
   const tips=[[259,335],[353,421],[508,565],[596,697],[638,811],[530,786],[433,747],[331,687],[234,653],[119,550]]
   const colours=[gold,light,gold,'#ff8c18',flare[1],flare[2],flare[1],flare[0],flare[1]]
   for(let j=0;j<tips.length-1;j++)panel(c,[56,281],tips,j,colours[j])
   layer(c,flare[t%4],()=>{
     c.moveTo(52,121);c.bezierCurveTo(181,196,431,457,512,606)
     c.bezierCurveTo(343,693,94,583,52,407)
   })
   c.strokeStyle=coal;c.lineWidth=17;c.stroke()
   layer(c,gold,()=>{
     c.moveTo(80,194);c.quadraticCurveTo(321,397,476,585)
     c.bezierCurveTo(357,632,124,473,80,194)
   })
   for(let k=1;k<=15;k++){
      const x=k*43
      dot(c,x,42+x*.877,16,8,.698)
      if(k%4!==0)dot(c,x-10,67+x*.902,8,5,.649,k%2?wool:light)
      const y=556+x*.491
      dot(c,x,y,13,8,.46)
      dot(c,x-6,y+22,5,4,.46)
   }
   for(let k=0;k<5;k++){
      dot(c,698+7*k,694+k*45,k%2?9:15,13,.46,k===2?gold:wool)
      dot(c,659+12*k,664+k*49,7,7,.46)
   }
   path(c,pattern?.lines,263,464,239,142,.561,1.114)
   c.restore()
 }
 dot(c,0,340,44,273,0,coal)
 for(let i=0;i<6;i++)dot(c,0,281+i*47,13,7,0,i%2?light:wool)
 c.restore()
 return true
}

// Two scalloped hindwings sit behind the silk stretched over the upper
// sticks. The brass eye is the real point where the bow string attaches.
export function butterfly(c,w,h,pattern,dusk=false){
 c.clearRect(0,0,w,h)
 c.save();c.scale(w/600,h/428);c.translate(300,215)
 c.lineJoin=c.lineCap='round'
 const n=(pattern?.year||1)%4
 const fill=dusk?'#5098c1':flare[n],flash=dusk?'#9adee8':gold,hot=dusk?'#cce7cd':light
 for(const s of [-1,1]){
   c.save();c.scale(s,1)
   layer(c,coal,()=>{
     c.moveTo(5,-37);c.bezierCurveTo(56,-28,267,-18,221,81)
     c.quadraticCurveTo(219,123,181,139);c.quadraticCurveTo(158,176,121,170)
     c.bezierCurveTo(54,217,5,174,4,43)
   })
   const tail=[[42,147],[79,155],[121,142],[163,115],[187,79],[185,30],[143,10]]
   for(let k=0;k<tail.length-1;k++)panel(c,[14,14],tail,k,k===0?flash:fill)
   c.globalCompositeOperation='source-atop'
   for(let j=0;j<10;j++){
     const a=-.27+j*.172
     const x=53+157*sin(a),y=34+135*cos(a)
     dot(c,x,y,j%2?3:6,j%3?8:4,-a,j%3?wool:hot)
   }
   c.globalCompositeOperation='source-over'
   layer(c,coal,()=>{
     c.moveTo(4,10);c.bezierCurveTo(1,-56,159,-205,261,-201)
     c.bezierCurveTo(315,-201,296,-89,213,16)
     c.bezierCurveTo(181,61,96,67,6,31)
   })
   layer(c,fill,()=>{
     c.moveTo(18,-26);c.bezierCurveTo(31,-72,179,-166,224,-147)
     c.quadraticCurveTo(252,-100,184,8)
     c.quadraticCurveTo(112,68,19,17)
   })
   const edges=[[93,41],[126,37],[152,31],[184,8],[198,-21],[216,-56],[228,-95],[224,-147]]
   for(let j=0;j<edges.length-1;j++){
     const a=edges[j],b=edges[j+1],x=95+j*9,y=-16-j*10
     layer(c,j%3===2?hot:flash,()=>{
       c.moveTo(x,y);c.lineTo(...a);c.quadraticCurveTo((a[0]+b[0])*.5+8,(a[1]+b[1])*.5+6,...b)
     })
     c.lineWidth=5;c.strokeStyle=coal;c.stroke()
   }
   layer(c,flash,()=>{
      c.moveTo(25,-9);c.quadraticCurveTo(115,-129,222,-138)
      c.bezierCurveTo(230,-87,163,4,96,16);c.quadraticCurveTo(59,15,25,-9)
   })
   c.lineWidth=6;c.strokeStyle=coal;c.stroke()
   c.globalCompositeOperation='source-atop'
   path(c,pattern?.lines,128,-59,118,54,-.646,.54)
   for(let j=0;j<10;j++){
      const a=j*.171
      dot(c,227+44*sin(a*1.86),-172+97*a,6,9,.522,j%3?wool:hot)
      dot(c,207+78*sin(a*1.76),-185+76*a,3,3,.51)
   }
   for(let j=0;j<6;j++)dot(c,124+j*16,-123-j*8.76,4,3,-.381)
   c.globalCompositeOperation='source-over'
   seam(c,3,coal,()=>{c.moveTo(0,-37);c.quadraticCurveTo(16,-99,47,-117)})
   dot(c,48,-119,5,8,.74,coal)
   c.restore()
 }
 dot(c,0,21,15,114,0,coal)
 dot(c,0,-42,18,22,0,coal)
 for(let j=0;j<6;j++)dot(c,0,-4+j*18,6,3,0,wool)
 dot(c,0,0,11,11,0,coal);dot(c,0,0,5,5,0,hot)
 c.restore()
}
