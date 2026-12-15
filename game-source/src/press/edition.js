// Two student cuts for the corners of the survey. They're printed with the
// waves, never stamped over a walkable point. The southern one can acquire
// a phosphorescent second impression from the top of MacLeod.
const {cos,sin,PI,abs,max,min,hypot}=Math
const dark='#255363',bay='#327987',white='#fbe8bc',paper='#efefcd',cinnabar='#963732',aqua='#acdad0'
function cut(c){
 function pass(col,t,...a){
    c.beginPath()
    for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
    if(t){c.lineWidth=t;c.strokeStyle=col;c.stroke()}
    else{c.closePath();c.fillStyle=col;c.fill()}
 }
 return {s:pass,p:(col,...a)=>pass(col,0,...a),d(col,x,y,w,h=w,r=0){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fill()
 }}
}
function brood(c){
 const {p,s,d}=cut(c)
 c.lineCap=c.lineJoin='round'
 // Shoreline, low islands and their reflection.
 d('#efc778',-12,-31,43)
 for(const [x,y,width] of [[12,-39,37],[4,-31,57],[-69,-55,46],[-42,-58,35]])s(aqua,3.2,x,y,x+width,y)
 p(bay,-115,-5,-74,-19,-48,-15,6,3,-37,2)
 p(bay,16,-11,37,-20,75,-6)
 for(let i=0;i<17;i++){
   const x=i*10-96,h=11+9*(1+sin(i*43))+(i===3?18:0)
   p(bay,x-8,-6,x-2,-h-9,x+8,-6)
 }
 s(paper,2.7,-89,-7,-28,-7)
 s(aqua,4.2,-110,-1,81,-1)
 for(let k=0;k<7;k++)s('#56a1a7',3,-75+((k*37)%55),15+k*5,89-(k*13)%34,15+k*5)
 for(let k=0;k<8;k++)s(aqua,2,-61+(k*13)%36,5*k,63-k,5*k)
 function loon(x,y,size,colour,small){
   c.save();c.translate(x,y);c.scale(size,size)
   d(colour,-32,-28,14.7,13.2)
   p(colour,-34,-23,-71,-30,-41,-32)
   p(colour,-42,-29,-19,-32,-14,-10,25,-8,50,-3,70,-5,53,3,-24,3,-35,-3)
   d(colour,4,-4,45,8.9)
   d(white,-39,-30,2.24);d(cinnabar,-39,-30,1.6)
   if(!small){
     for(let i=0;i<6;i++)s(paper,1.95,-32+i*2.36,-16,-30+i*2.49,-12.2)
     for(let j=0;j<2;j++)for(let i=0;i<6;i++)d(aqua,i*6-9+j*3,-9+j*4.37,1.88,1.39)
   }
   s('#fff2c7',3.1,-53,4,56,4)
   s(paper,1.73,-32,10,34,10)
   c.restore()
 }
 loon(-30,16,1,dark,false)
 loon(57,19,.38,dark,true)
 loon(91,32,.27,dark,true)
}
function letter(c){
 const {p,s}=cut(c)
 c.lineCap=c.lineJoin='round'
 // The blue cut shows through the fold.
 p(bay,-72,16,54,-54,22,20,-7,9,-22,25,-29,7)
 p(white,-72,10,54,-55,-31,5)
 p(paper,-17,4,54,-55,22,16)
 p(dark,-26,18,-17,4,1,9)
 s(dark,1.7,-27,19,-32,4,50,-52)
 s(paper,2.87,-34,20,-56,37,-74,45,-83,42,-84,34,-77,29,-58,32,-42,43,-22,50,-9,52)
 s(aqua,2.4,-5,52,2,51)
}
export function cuts(c){
 for(const [x,z,a,size,print] of [[-568,-464,-.05,1.01,brood],[528,468,.036,.79,letter]]){
   c.save()
   c.translate(x,z);c.rotate(a);c.scale(size,size);c.globalAlpha=.82
   print(c);c.restore()
 }
}
// Split fountain, navy from above. The late plate still has clear roads.
// Keep the white lettering and the player’s own ink on top.
export function dusk(c,g,k,x,z,W,H,blue){
 if(blue<.013)return
 c.save()
 const dx=W/k*.52,dz=H/k*.55
 const wash=c.createLinearGradient(-60,-520,70,502)
 wash.addColorStop(0,'#0c2059');wash.addColorStop(.57,'#162f5a');wash.addColorStop(1,'#20416b')
 c.fillStyle=wash;c.globalAlpha=blue*(.387+.095*min(1,k))
 c.fillRect(x-dx,z-dz,dx*2,dz*2)
 c.restore()
}
// These marginal prints also tell you which club put them there. The
// visitor still decides whether to fold up the map and make the trip.
export function marginalia(g,k,u,v){
 if(abs(u+568)<max(99,min(126,16/k))&&abs(v+467)<max(54,min(72,14/k)))return 'loonlight'
 if(hypot(u-528,v-468)<max(69,min(91,16/k)))return g.light<.49&&g.north?.ink?.latest?'stars':'desk.upstairs-archives-draught'
}
export function reflection(c,g,k,x,z,dx,dz,blue){
 if(blue<.09)return
 const transfer=g.north?.ink
 if(!transfer?.latest||abs(x-528)>dx+130||abs(z-468)>dz+130)return
 c.save();c.translate(528,468)
 const halo=c.createRadialGradient(0,0,12,0,0,123)
 halo.addColorStop(0,'#102954');halo.addColorStop(.47,'#102951e3');halo.addColorStop(1,'#143e6800')
 c.globalAlpha=blue;c.fillStyle=halo;c.fillRect(-124,-124,248,248)
 const {s,p}=cut(c)
 for(let i=0;i<28;i++){
   const a=2.3923*i,u=cos(a),v=sin(a),r=69+(i%4)*4
   s(aqua,i%3===0?2:1,u*r,v*r,(r+2)*u,(r+2)*v)
 }
 transfer.print(c,0,0,111,'#ffe29c')
 const sample=transfer.sample?.()
 if(sample)for(const [u,v] of sample){
    const x=u*55.5,y=v*55.5
    p(paper,x,y-8,x+1.7,y-2,x+7,y,x+1.6,y+1.6,x,y+8,x-1.65,y+1.7,x-7,y,x-1.5,y-1.6)
 }
 c.restore()
}
// Soft, irregular accordion folds. A crease is always in the same place
// on the island, whether it's on the menu, your desk or the paper plane.
export function folds(c,k,x,z,W,H){
 c.save()
 const dx=W/k*.52,dz=H/k*.55
 const seam=min(2.8,1.09/k),radius=min(52,31/k)
 for(let q=0;q<2;q++){
   const size=q?dz:dx,at=q?z:x
   if(q)c.transform(0,1,1,0,0,0)
   const lo=q?x-dx:z-dz,h=q?dx*2:dz*2
   const spacing=q?501:294
   for(let i=-2;i<=3;i++){
     const a=(i-.5)*spacing
     if(abs(at-a)>size+radius)continue
     const j=i%2===0?1:-1
     const g=c.createLinearGradient(a-j*radius,0,a+j*radius,0)
     for(const [n,col] of [[0,'#fffce000'],[.44,'#fff9da12'],[.48,'#fff2df21'],[.5,'#9376520e'],[.53,'#553b3018'],[.63,'#4332200b'],[1,'#56442500']])g.addColorStop(n,col)
     c.fillStyle=g;c.fillRect(a-radius,lo,2*radius,h)
     c.fillStyle='#fff0c93d';c.fillRect(a-seam,lo,seam,h)
   }
 }
 c.restore()
}
export function compass(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r/19,r/19)
 const {p,d}=cut(c)
 const ink='#163632',red='#b23931',stock='#fff3d7'
 d(ink,0,0,18.6);d(stock,0,0,17.3);d(ink,0,0,14.9);d(stock,0,0,14.2)
 for(let j=0;j<8;j++){
   const height=j%2?11.54:j===0?20:j===4?18:17
   p(ink,-2,0,0,-height,2,0)
   p(j?stock:red,0,-height+.1,2.6,-1,0,0)
   if(!j)p(red,-3.89,0,0,-21,0,0)
   c.rotate(PI/4)
 }
 d(ink,0,0,2.9);d(white,0,0,2.01)
 c.lineWidth=3.5;c.strokeStyle=stock;c.textAlign='center';c.textBaseline='middle'
 c.font='bold 12px Barlow,sans-serif';c.fillStyle=ink
 c.strokeText('N',0,-25);c.fillText('N',0,-25)
 c.restore()
}
