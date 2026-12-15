// Felt pen, soft pencil and two little pots of printing ink.
// The letters on a drawing also have to work while the game's fonts load.
export const ink='#183444', lake='#20776e', red='#c7402c', sun='#f8b636',
  sheet='#fff3cc', snow='#fff9e6', fern='#a4bfa8', lead='#684f44'
export const {sin,cos,PI,min,max,abs,atan2,hypot,sqrt,floor}=Math
export const tau=2*PI
export const cap=x=>max(0,min(x,1))
export const part=(t,a,b)=>cap((t-a)/(b-a))
export const mix=(a,b,t)=>a+t*(b-a)
export const ease=(t,a=0,b=1)=>{const x=part(t,a,b);return x*x*(3-2*x)}
export function here(c,x,y,rotation=0,sx=1,sy=sx){
 c.save()
 c.translate(x,y)
 if(rotation)c.rotate(rotation)
 if(sx!==1||sy!==1)c.scale(sx,sy)
}
function finish(c,colour,edge,n){
 if(colour){c.fillStyle=colour;c.fill()}
 if(edge&&n>0){c.lineWidth=n;c.strokeStyle=edge;c.stroke()}
}
// Use a pair for a dash to a new part of the letter, four for a curve.
function path(c,p){
 c.beginPath()
 c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i++){
   const a=p[i]
   if(typeof a==='number')c.lineTo(a,p[++i])
   else if(a.length===2)c.moveTo(a[0],a[1])
   else if(a.length===4)c.quadraticCurveTo(...a)
   else c.bezierCurveTo(...a)
 }
}
export function line(c,colour,n,...p){
 path(c,p);finish(c,null,colour,n)
}
export function paint(c,colour,edge,n,...p){
 path(c,p);c.closePath()
 finish(c,colour,edge,n)
}
export function oval(c,x,y,rx,ry,colour,edge,n=1.7,a=0){
 c.beginPath()
 c.ellipse(x,y,rx,ry,a,0,tau)
 finish(c,colour,edge,n)
}
export function paper(c,w,h){
 // A fine vertical crease through the back of the page, faint fibres and
 // ragged ends of the lines and punched holes of an old exercise sheet.
 const g=c.createLinearGradient(0,0,w,h*.6)
 g.addColorStop(0,'#fbedcb')
 g.addColorStop(.37,'#fff5d9')
 g.addColorStop(.84,'#fff2d0')
 g.addColorStop(1,'#f3e2b8')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.beginPath()
 for(let y=14;y<h;y+=16){c.moveTo(0,y);c.quadraticCurveTo(w*.43,y-.7,w,y+.2)}
 finish(c,null,'#569c991f',.8)
 let seed=119
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
 c.fillStyle='#94492017'
 for(let i=0,n=min(326,w*h/208);i<n;i++)c.fillRect(random()*w,random()*h,.54+random()*1.5,.5+random()*.43)
}
export function maple(c,x,y,k,a=0,colour=red){
 here(c,x,y,a,k)
 paint(c,colour,null,0,-1,6,-7,7,-6,5,-11,0,-9,-.3,-9.6,-5,-6.2,-4,-5.8,-6,-3,-2,-4.4,-10,-2.2,-9,0,-13,2.1,-9,4.3,-10,3,-2,6,-6,6.6,-4.3,10.7,-5.3,9.6,-1,11,0,6,5,6.7,7,0,6,1.1,11,-.8,11)
 c.restore()
}
export function twinkle(c,x,y,r,colour=red,inside=colour){
 here(c,x,y,.07,r/10)
 paint(c,inside,colour,1.5,-9.2,0,[-1.4,-1.1,0,-12],[.9,-2,8,.2],[1,1,0,10],[-1,1,-9.2,0])
 c.restore()
}
export function burst(c,x,y,r,ang=0,col=red){
 here(c,x,y,ang,r)
 line(c,col,2.75,9,-4,15,-10,[14,2],25,1,[9,8],16,13)
 c.restore()
}
// Lettered by hand on a six-by-ten grid. Push the downstroke on big
// titles, but spare the counters on the very smallest drawings.
const pen={
 A:[0,10,2.8,0,6.2,10,[1.5,6.4],5,6.2],
 B:[0,10,0,.1,[7.7,-1,5,3.3],[4.1,4.7,.7,4.9],[6,4.6,5.8,7.6],[5.7,10.3,0,10]],
 C:[5.9,1.5,[.9,-2.7,-.1,3.7],[0,11.7,5.7,9]],
 D:[0,10,0,0,[6.4,-.2,5.9,5],[5.8,10,0,10]],
 E:[5.8,.2,.2,0,0,10,5.7,9.9,[0,5],4,4.9],
 F:[.1,10,0,.2,5.8,0,[.1,5.4],4.4,5.2],
 G:[5.4,1,[.3,-2.1,0,4.6],[-.2,11.8,5.5,9],5.8,5.7,3,5.8],
 H:[0,0,0,10,[.2,5.1],5.9,4.8,[5.8,0],5.8,10],
 I:[.2,0,2.6,0,[1.4,.1],1.4,10,[.1,10],2.7,10],
 J:[5.6,0,5.6,6.9,[5.4,11.8,.2,9.2]],
 K:[0,0,.1,10,[5.9,0],.1,5.6,[2.4,3.5],6,10],
 L:[.1,0,0,10,5.8,9.9],
 M:[0,10,.5,0,4,6.8,7.6,.1,7.8,10],
 N:[.1,10,0,0,5.9,9.9,6,.1],
 O:[3.2,.1,[-.1,0,0,5.2],[.1,10.3,3.2,9.9],[6.6,10.1,6.1,4.4],[6,-.1,3.2,.1]],
 P:[0,10,.1,0,[5.8,-.5,5.7,2.5],[5.6,6.1,.2,5.7]],
 Q:[3.1,.1,[-.1,0,0,5.2],[.1,10.3,3.1,9.9],[6.6,10.1,6.1,4.4],[6.1,-.1,3.1,.1],[3.5,7.4],6.8,11],
 R:[.1,10,.1,0,[6.1,-.4,5.7,2.8],[5.6,5.2,.1,5.1],[2.4,5.1],6,10],
 S:[5.8,1,[1.2,-1.7,.2,2.1],[-.4,4.1,3.7,5.2],[7.5,6.4,5,9.2],[3.3,10.9,.1,9]],
 T:[0,.2,5.9,0,[3,.1],3.2,10],
 U:[0,.2,.1,7.3,[.2,10.2,3,10],[6,10,5.9,6.9],6.2,0],
 V:[0,0,2.9,10,6,0],
 W:[0,0,1.3,9.9,4,3.6,6.6,10,8.1,0],
 X:[0,0,5.9,10,[5.9,.1],0,10],
 Y:[.1,.1,3.2,5,6,0,[3.2,5],3,10],
 Z:[0,0,6,.1,0,10,6,9.9],
 0:[3,.1,[-.1,-.2,0,5.1],[0,10.4,3.2,9.9],[6.2,10.1,5.7,4.1],[5.7,-.1,3,.1]],
 1:[.5,2.6,3.2,0,3.4,10,[.3,10],6.1,9.9],
 2:[.3,2.2,[.8,-.2,3.3,.1],[6.6,.4,5.4,3.8],[5,4.8,.1,10],6,9.9],
 3:[0,.1,5.9,.1,2.1,4.3,[6.1,3.9,5.9,7.2],[5.6,11.2,.3,9.6]],
 4:[3.4,.1,0,6.5,6.8,6.4,[5,3.2],5.2,10],
 5:[6,.1,.6,.1,.3,4.7,[5.8,3.6,6,6.5],[6.1,10.3,2.3,10],[1.3,10,.1,9]],
 6:[5.4,.3,[.5,-1,-.1,5.8],[0,10.2,3.2,10],[6.1,10,5.7,6.6],[5,3.4,.4,5.6]],
 7:[.1,.2,6,.1,1.3,10],
 8:[3,4.7,[-2.1,1.8,.9,.2,2.9,.1],[9.1,.4,3.8,4.3,3,4.7],[.6,5.7,0,6.7],[-1.4,11.5,7,11.2,5.9,7],[5.5,5.9,3,4.7]],
 9:[.5,9.5,[5,11.9,5.8,4],[6.1,.2,3.3,.1],[.2,-.5,0,3.2],[.2,6.5,5.5,4.7]],
 '!':[.3,.2,.1,6.6,[.2,9.7],.2,10],
 '.':[.2,9.7,.2,10],
 '+':[0,5,6,5,[3,1.7],3,8.1]
}
const space=k=>k===' '?3.9:k==='I'?5.2:k==='M'||k==='W'?10.46:k==='!'||k==='.'?3.56:8.79
export function words(c,txt,x,y,h,col=ink,limit=999,align=0,weight=1.7,mark=null){
 let len=-2.51
 for(const k of txt)len+=space(k)
 const m=h/10,scale=min(m,limit/len)
 here(c,x-len*scale*align,y,0,scale,m)
 let d=0,start=0
 for(let i=0;i<txt.length;i++){
   if(mark&&i===mark[0])start=d
   const k=txt[i]
   const p=pen[k]
   if(p){
     here(c,d,.16*sin(31*i+23*k.charCodeAt(0)),.041*sin(5*i+.6))
     c.transform(1,0,-.074,1,.39,0)
     line(c,col,weight,...p)
     c.restore()
   }
   d+=space(k)
   if(mark&&i===mark[1]){
     const end=d-2.37
     line(c,red,1.46,start-1,13.61,[(start+end)*.46,12.22,end+.27,13.02])
   }
 }
 c.restore()
}
