import {rng} from '../../shore.js'
const {PI,sin,cos}=Math
const tau=PI*2

// Printed enamel, with the ingredients of the local kitchen. The only
// movable pieces are wood, sugar and brass. Their contact shadows and the
// old tracks made by other students are screenprinted under the glaze.
function workshop(ctx,b){
 const ice=b.recipe==='syrup',boiling=b.recipe==='soup'
 const {route}=b,r=rng('thin broth '+b.recipe+route.index)
 const c=ctx
 const dot=(x,y,rad,col,line=0,ry=rad)=>{
   c.beginPath();c.ellipse(x,y,rad,ry,0,0,tau)
   if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}
   else{c.fillStyle=col;c.fill()}
 }
 const trail=(pts,w,col)=>{
   c.lineWidth=w;c.lineJoin=c.lineCap='round';c.strokeStyle=col;c.beginPath()
   pts.forEach(([x,y])=>c.lineTo(x,y));c.stroke()
 }
 const ink=(x,y,n,dy,shade)=>{
   for(let i=0;i<n;i++)dot(x+(r()-.5)*1.69,y+(r()-.5)*dy,.0007+r()*.0033,shade)
 }
 c.save()
 c.translate(480,320);c.scale(510.638,510.638)
 const colors=boiling?['#da7226','#eb9835','#c34818']:ice?['#d6edf0','#fff5e9','#7cbad5']:['#aac468','#a1b640','#497e36']
 const base=c.createRadialGradient(0,0,.03,0,0,1.146)
 base.addColorStop(0,colors[0]);base.addColorStop(.738,colors[1]);base.addColorStop(1,colors[2])
 c.fillStyle=base;c.fillRect(-1,-.66,2,1.32)
 if(!boiling){
   // A meltwater run across the slope. In the orchard the mill
   // race crosses the same path and drops into the press.
   const pts=[],side=route.sign,d=route.reverse
   for(let i=0;i<=116;i++){
     const x=i*.018-.99
     const y=ice?.179*sin(x*5+.6)+.17*x:.18*sin(5*x+.72)+.27*x-.089
     pts.push([x*side,y*d])
   }
   const river=ice?['#9dc5cd','#c7e9ec','#8bc5db']:['#628f39','#d8d475','#4c9c9b']
   for(const [i,w] of [.304,.286,.246].entries())trail(pts,w,river[i])
   if(ice){
     for(let i=0;i<79;i++){
       const [x,y]=pts[0|(r()*115)],d=(r()-.5)*.176
       trail([[x-.012,y+d+.032],[x+.014,y+d]],.003+r()*.008,'#fffffc77')
     }
   }else{
     for(let i=0;i<32;i++){
       const [x,y]=pts[0|(r()*115)],d=(r()-.5)*.16
       trail([[x-.057,y+d],[x-.038,y+d+.006],[x,y+d]],.004+r()*.003,'#fbffe888')
     }
   }
   // The short paths remain clues to the gardeners' shortcuts.
   for(let j=0;j<4;j++){
     const pts=[]
     for(let k=0;k<80;k++){
       const y=-.681+k*.018
       pts.push([(-.719+.496*j+sin(y*7+1.31*j)*.087)*side,y*d])
     }
     if(ice){
       trail(pts,.039,'#b2d4db96')
       trail(pts,.024,'#e4e9f05f')
     }else{
       trail(pts,.105,'#7f652178')
       trail(pts,.089,'#e7b268a7')
       trail(pts,.055,'#f5d88693')
     }
   }
   for(let j=0;j<330;j++){
     const x=(r()-.5)*1.9,y=(r()-.5)*1.25
     const light=r()>.44
     const col=ice?(light?'#ffffffbc':'#86bccca7'):(light?'#fff5767a':'#46663162')
     for(let i=0;i<3;i++){
       const slant=.017*(i-1)
       trail([[x+.006*i,y],[x+.006*i+slant*.5,y-.007-r()*.019]],.002+r()*.004,col)
     }
   }
   if(ice){
     for(let i=0;i<13;i++){
       const x=(r()-.5)*1.8,y=(r()-.5)*1.19,d=.014+r()*.03
       for(let j=0;j<6;j++){
         const a=tau*j/6
         trail([[x,y],[x+cos(a)*d,y+sin(a)*d]],.004,'#f6ffffee')
       }
     }
   }
 }else{
   // Sesame oil, thyme, leek rings and a little red pepper.
   for(let i=0;i<4;i++){
     const pts=[]
     for(let j=0;j<153;j++){
       const a=j*.024+tau*i/4,rr=.023+.128*j*.024
       pts.push([cos(a)*rr*1.54,sin(a)*rr])
     }
     trail(pts,.065,'#a929103d')
     trail(pts,.013,'#fbd2458f')
   }
   for(let i=0;i<440;i++){
     const x=(r()-.5)*1.94,y=(r()-.5)*1.29,d=r()**4*.041+.004
     dot(x,y,d,'#b42d103b');dot(x,y,d,'#febb3fab',.003)
     dot(x-.44*d,y-.44*d,d*.25,'#ffe477d5')
     if(i<43){
       const x=(r()-.5)*1.84,y=(r()-.5)*1.25
       trail([[x,y],[x+r()*.042-.021,y+r()*.04-.02]],.004+r()*.008,r()>.32?'#497c30':'#a5230e')
     }
   }
 }
 ink(0,0,600,1.22,'#33231d32');ink(0,0,520,1.22,'#ffffff33')
 // Soft room light on the left. Short, blurred occlusion at the base.
 for(const o of route.obstacles){
   const {x,z:y}=o
   if(o.kind==='bank'){
     const {dx,dz}=o
     trail([[x+.017,y+.02],[x+dx+.017,y+dz+.02]],.096,'#35251f46')
   }else{
     for(let i=0;i<4;i++)dot(x+.021,y+.024,o.r+.011*i,'#2018231a')
     dot(x+o.h*.19,y+o.h*.226,o.r*1.13,'#20212325')
   }
 }
 for(const f of [...route.bells,route.goal]){
   const x=f.x,y=f.z
   const goal=f===route.goal
   if(goal){
     dot(x+.022,y+.018,.202,'#221f235a');dot(x,y,.188,'#63381e')
     dot(x,y,.172,'#f8ba57',.008)
     continue
   }
   dot(x+.014,y+.018,.138,'#241a193c')
   dot(x,y,.136,'#431a2c');dot(x,y,.127,'#ffd775')
   dot(x,y,.115,'#ad1723');dot(x,y,.097,'#92202d')
   for(let j=0;j<17;j++){
     const a=tau*j/17
     dot(x+.109*cos(a),y+.109*sin(a),.005,'#ffdf8b')
   }
 }
 c.restore()
}

export function enamel(kit,tray,b){
 const tile=kit.face(960,640)
 tray.add(tile.item)
 tile.item.position.y=.002
 tile.item.scale.set(.946,1,.946)
 workshop(tile.ctx,b)
 tile.tex.needsUpdate=true
}
