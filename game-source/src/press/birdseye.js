// Bellwether University's little folding view. Block prints seen from
// the southeast. North stays up and every building meets the pavement
// at its surveyed footprint. Keep the little doors on the real sills.
import {lineage} from '../college/years.js'

const {PI,max,min,cos,sin,abs,round}=Math
const ink='#253e43',ivory='#fff1c7',honey='#f6bf60',gilt='#ffdf82',brick='#ac4941',
      copper='#498577',mustard='#c18a43',cedar='#16483e',jade='#347967',bay='#24585f',glass='#9ad8c8',
      tan='#d6a06c',linen='#f2deae',shade='#785644',slate='#394e57',wine='#753234',sun='#ffe49a',pale='#efc58a'
const flags=['#d94c34','#208179','#d9a134','#4682a2','#a44238']
const coats={
 bell:[linen,slate,ink],archives:[pale,jade,bay],finch:[brick,bay,ink],eden:[tan,brick,wine],
 stage:[linen,brick,shade],works:[brick,'#688085',slate],glass:[ivory,glass,copper],
 arena:[ivory,jade,bay],fm:[brick,mustard,shade],tuck:[linen,copper,bay],
 chippy:[sun,brick,wine],ferry:[tan,'#506984',ink],boathouse:[brick,copper,bay],mill:[brick,copper,bay],
 market:[tan,brick,wine],field:[tan,slate,ink],maple:[brick,wine,shade],stars:[brick,jade,cedar],
 reef:[tan,'#d07645',brick],pub:[cedar,jade,slate],owl:[tan,slate,ink],apiary:[honey,'#ca7a40',brick],
 prints:['#f1cfc2',slate,'#233052'],covert:[tan,brick,wine],botany:[ivory,copper,bay],
 common:[tan,slate,ink],kite:[tan,brick,wine]
}
const atlases=new WeakMap()
function drawBlock(b){
 const {form,era,shed,ribbon}=lineage({...b})
 const x=b.w/2,y=b.d/2,cs=cos(b.rot),sn=sin(b.rot)
 const {id,kind,colour,levels}=b
 const lof=levels||1
 const big=b.w>20||b.d>18,shop=['bike','shop','pub','cafe','bakery'].includes(kind)
 const hotel=form==='hotel',tower=id==='bell',light=form==='light',tall=big||light
 const height=light?2.7:2.5+lof*(big?2.6:1.97)
 const gable=big?2.87:2.2
 const [wall,sunlit,shadow]=coats[id]||(
   kind==='house'?[colour,era===3?jade:brick,era===3?bay:wine]:
   form==='glass'?[ivory,glass,copper]:
   ribbon?[era===4?tan:pale,era===4?copper:'#768785',slate]:
   shed?[colour,slate,ink]:shop?[colour,'#68584b','#473e3a']:[colour,bay,ink])
 const cmds=[]
 let clock,beacon
 let channel=0
 // Fixed plate paths. No per-frame extrusion of rooflines while panning.
 function path(fill,points,stroke=ink,size=.25){
   const p=new Path2D()
   for(let i=0;i<points.length;i++)p[i?'lineTo':'moveTo'](...points[i])
   if(fill)p.closePath()
   cmds.push([p,fill,stroke,size,channel])
 }
 const fill=(colour,...a)=>path(colour,a,null)
 const poly=(colour,...a)=>path(colour,a)
 const line=(colour,width,...a)=>path(null,a,colour,width)
 const at=(u,v,h=0)=>[u*cs+v*sn-h*.287,v*cs-u*sn-h*.64]
 const add=([u,v],a=0,h=0)=>[u+a,v+h]
 function dot([px,py],r,fill,stroke=ink,size=.23){
   const p=new Path2D()
   p.arc(px,py,r,0,PI*2)
   cmds.push([p,fill,stroke,size,channel])
 }
 function panel(u,v,W,H,h=0,col=tan,edge=ink,thick=.24){
    path(col,[at(u-W,v-H,h),at(u+W,v-H,h),at(u+W,v+H,h),at(u-W,v+H,h)],edge,thick)
 }
 const corners=(X,Y,h=0)=>[at(-X,Y,h),at(X,Y,h),at(X,-Y,h),at(-X,-Y,h)]
 // Straw-coloured outer registration stroke and a soft offset on the ground.
 path('#88664469',corners(x,y).map(pt=>add(pt,1.37,1.4)),null)
 const base=corners(x,y)
 const roof=corners(x,y,height)
 path(wall,base,ivory,.91)
 path(wall,roof,ivory,.91)
 for(let i=0;i<4;i++){
   const j=(i+1)%4
   const a=base[i],b=base[j],c=roof[j],d=roof[i]
   const du=b[0]-a[0],dv=b[1]-a[1]
   const breadth=Math.hypot(du,dv)
   const front=(du*.64-dv*.287)/breadth
   if(front<.002)continue
   const S=(t,h)=>[a[0]+du*t-h*.287,a[1]+dv*t-h*.64]
   poly(wall,a,b,c,d)
   if(dv<0)fill('#0f30334a',a,b,c,d)
   line(linen,.27,S(.003,height-.44),S(.997,height-.44))
   channel=1
   if(front>.135){
     const n=max(3,2*round(breadth/(big?7.1:5.3))+1),span=(shop?.32:.245)/n
     for(let l=0;l<lof;l++){
       const z=height/lof,lo=z*l+.47,hi=z*(l+1)-.83
       for(let k=0;k<n;k++){
         const t=(k+.5)/n,middle=k===(n-1)/2
         const door=middle&&l===0&&bDoors(i)
         const A=t-span,B=t+span
         channel=!door&&(k*17+l*3+i*5+round(breadth))%5>=2?2:1
         if(hi>lo)path(door?shade:ink,[S(A,door?0:lo),S(B,door?0:lo),S(B,hi),S(A,hi)],ivory,.132)
         channel=1
         if(door)line(gilt,.28,S(A-.053,0),S(B+.053,0))
       }
     }
     if(shop&&!i){
       for(let q=0;q<9;q++){
         const s=(q+.46)*.1,e=s+.1
         fill(q%2?ivory:colour,S(s,1.67),S(e,1.67),add(S(e,1.04),.24,.34),add(S(s,1.04),.24,.34))
       }
     }
   }
   channel=0
 }
 function bDoors(i){return b.doors?.includes(['front','right','back','left'][i])}
 function hut(x0,x1,y0,y1,h,rise,col1,col2,hip=0){
   const top=h+rise,z=(y0+y1)/2
   const f=at(x0+hip,z,top),g=at(x1-hip,z,top)
   const a=at(x0,y0,h),m=at(x1,y0,h),k=at(x1,y1,h),s=at(x0,y1,h)
   poly(col2,a,m,g,f)
   if(cs>0)poly(hip?shadow:wall,g,m,k)
   else poly(hip?shadow:wall,f,a,s)
   poly(col1,s,k,g,f)
   line(ivory,.143,s,k)
   line(pale,.31,f,g)
   if((big||shop)&&x1-x0>8){
     const n=max(2,round((x1-x0)/4.4))
     channel=1
     for(let i=1;i<n;i++){
       const t=i/n,u=x0+t*(x1-x0)
       line('#f7ebbe68',.162,at(u,y0,h),at(u+hip*(1-t*2),z,top),at(u,y1,h))
     }
     channel=0
   }
 }
 function pipe(u,v,w,h,col){
   const p=at(u,v,height),q=at(u,v,height+h)
   poly(col,add(p,-w),add(p,w),add(q,w*.86),add(q,-w*.86))
   line('#f3dfb993',.4,add(p,-w*.55),add(q,-w*.55))
   line(ink,1.02,add(q,-w),add(q,w))
   line(tan,.32,add(q,-w),add(q,w))
 }
 function dial(origin,scale=1,isLamp=false){
   const xy=(a,h)=>add(origin,(a-h*.19)*scale,-h*.85*scale)
   const slab=(y,z,x,r,color,edge=ink)=>path(color,[xy(-x,y),xy(x,y),xy(r,z),xy(-r,z)],edge,.27)
   const side=(y,z,x,color)=>line(color,scale*.4,xy(x,y),xy(x,z))
   if(isLamp){
     slab(-1.5,9,4.8,2.56,ivory)
     slab(1,3.5,4.48,3.78,brick)
     slab(6,7.6,3.35,2.85,brick)
     slab(8.1,8.82,3.63,3.6,slate)
     slab(8.9,12,2.28,2.06,honey)
     beacon=xy(0,10.6)
     for(const x of [-1,1])side(9,12,x,shade)
     slab(12,14.9,3.1,.43,brick)
     dot(xy(0,15.1),.5,honey)
     return
   }
   slab(-4,9,4.74,4.39,linen)
   slab(-4,9,4.74,4.39,'#855d3523')
   for(const i of [-1,1])side(-3.8,8.9,i*4,shade)
   slab(-2.1, -1.63,5,5,shade)
   slab(-1.66,-1.25,5,5,pale)
   slab(8.66,9.62,5.04,5.04,jade)
   slab(9.65,14.62,3.9,3.77,pale)
   for(const u of [-2.6,0,2.6]){
     line(ink,1.48,xy(u,10.12),xy(u,13.3))
     dot(xy(u,13.56),.79*scale,ink)
   }
   slab(14.7,15.2,4.73,4.73,honey)
   slab(15.14,21.41,5.09,1.01,cedar)
   line('#6da791',1.19,xy(-2.64,15.88),xy(-.45,20.9))
   slab(20,20.4,2.43,2.22,ivory)
   dot(xy(0,3.69),3.54*scale,shade,ivory)
   dot(xy(0,3.69),2.96*scale,ivory)
   clock=xy(0,3.69)
   line(mustard,.47,xy(0,20.78),xy(0,23.46))
   dot(xy(0,23.72),.77*scale,gilt)
 }
 function dome(){
   const O=at(0,0,height)
   const r=min(x*.75,y*.78)
   dot(O,r,slate,linen,.46)
   dot(add(O,0,-1.04),r*.9,jade)
   dot(add(O,-r*.21,-r*.46),r*.52,'#5e9c8a',null)
   line(ink,r*.446,add(O,-r*.59,r*.41),add(O,-r*.2,-r*.35),add(O,.2*r,-r*.94))
   line(pale,r*.09,add(O,-r*.49,r*.42),add(O,-r*.08,-r*.31),add(O,.33*r,-r*.86))
 }
 if(form==='glass'||form==='factory'||form==='saw'){
   const n=id==='glass'?4:form==='glass'?3:4
   for(let j=0;j<n;j++){
     const a=j/n,b=(j+1)/n
     hut(x*(a*2-1),x*(b*2-1),-y,y,height,gable,sunlit,shadow)
   }
   if(form==='factory'){
     pipe(-x*.65,-y*.37,1.29,14,brick)
     pipe(-x*.4,-y*.37,1.23,17,brick)
   }else if(form==='glass'){
     for(let j=1;j<5;j++)line(ivory,.45,at(-x,-y+2*y*j/5,height+1.14),at(x,-y+2*y*j/5,height+1.14))
   }
 }else if(form==='dome'||ribbon||['parapet','step','gallery','dentil','folded','factory'].includes(form)){
   panel(0,0,x,y,height,sunlit)
   panel(0,0,x-.66,y-.66,height+.13,shadow,pale,.29)
   if(form==='dome')dome()
   else{
     const n=big?3:2
     for(let i=0;i<n;i++){
       const X=(i-.5*(n-1))*x*1.57/n
       panel(X,y*.27,.555*x/n,y*.18,height+.5,glass,ivory)
       line(bay,.26,at(X-.54*x/n,y*.27,height+.58),at(X+.54*x/n,y*.27,height+.58))
     }
     panel(-x*.37,-y*.51,x*.38,y*.122,height+.76,sunlit,linen)
     if(id==='fm')pipe(x*.56,0,.43,9,brick)
   }
 }else if(light){
   panel(0,0,x,y,height,sunlit)
   dial(at(0,0,height+1),1.48,true)
 }else{
   const steep=form==='gambrel'||form==='station'
   hut(-x-.3,x+.3,-y-.24,y+.24,height,gable,sunlit,shadow,min(x*.54,shed?0:2.63))
   if((big&&era<3||tower)&&x>10)for(const i of [-1,1]){
      const a=x*.782*i
      hut(a-x*.223,a+x*.223,-y-1,y+1,height+.29,gable+1,shadow,sunlit,1)
      if(tower||hotel||id==='archives')pipe(a,-y*.61,.8,5.13,brick)
   }
   if(!big&&!shed&&!light)pipe(x*.53,-y*.48,.63,3.61,shade)
   if(steep)line(colour,.74,at(-x,y*.42,height+1),at(x,y*.42,height+1))
   if(tower)dial(at(0,6.46,height+4.1),1.13)
   else if(form==='spire'){
     const O=at(0,-1,height)
     poly(cedar,add(O,-2.56,2),add(O,1.36,2),add(O,-4.21,-13.661))
     dot(add(O,-4.21,-14),.51,gilt)
   }else if(id==='mill'){
     const o=at(0,2,height+1.04)
     for(let i=0;i<6;i++){
       const v=i*PI/3+.16
       line(tan,1.56,o,add(o,cos(v)*5,sin(v)*4))
     }
     dot(o,1.25,brick)
   }else if(shop){
     const p=at(-x*.4,y*.31,height+1)
     line(ink,.4,p,add(p,-.8,-4))
     fill(flags[era],add(p,-.8,-4),add(p,-3.62,-3.31),add(p,-.49,-2.31))
   }
 }
 return {id:b.id,x:b.x,z:b.z,cmds,tall,clock,beacon,extent:Math.hypot(x,y)+(.74*height+4)+(tower?24:light?20:0)}
}
function jubilee(c,[u,v],hour){
 const h=hour*PI/6,m=hour*PI*2
 c.strokeStyle=ink;c.lineWidth=.485
 c.beginPath()
 c.moveTo(u+1.86*sin(h),v-1.86*cos(h))
 c.lineTo(u,v)
 c.lineTo(u+2.72*sin(m),v-2.72*cos(m))
 c.stroke()
 c.beginPath();c.arc(u,v,.42,0,2*PI);c.fillStyle=brick;c.fill()
}
export function avenues(c,w,k,x,z,radius,cut,hour=15.62,twilight=0,ry=radius){
 if(k<.67||typeof Path2D==='undefined')return
 let blocks=atlases.get(w)
 if(!blocks) {
   blocks=w.buildings.map(drawBlock).sort((a,b)=>a.z-b.z)
   atlases.set(w,blocks)
 }
 c.save()
 c.lineJoin=c.lineCap='round'
 c.globalAlpha=min(1,(k-.67)*3.14)
 for(const b of blocks){
   const u=b.x,v=b.z
   if(abs(u-x)>radius+b.extent||abs(v-z)>ry+b.extent||cut?.has(b.id))continue
   c.save();c.translate(u,v)
   for(const [p,f,s,d,q] of b.cmds){
     if(q&&k<(b.tall?1.54:2.76))continue
     if(f){c.fillStyle=q===2&&twilight>.28?twilight>.72?sun:honey:f;c.fill(p)}
     if(s){c.lineWidth=d;c.strokeStyle=s;c.stroke(p)}
   }
   if(b.clock)jubilee(c,b.clock,hour)
   if(b.beacon&&twilight>.12){
     const [u,v]=b.beacon, glow=c.createRadialGradient(u,v,0,u,v,13)
     glow.addColorStop(0,'#fff7cd');glow.addColorStop(.21,'#ffdb83b0');glow.addColorStop(1,'#efae4200')
     c.globalAlpha=twilight
     c.fillStyle=glow;c.fillRect(u-13,v-13,26,26)
   }
   c.restore()
 }
 c.restore()
}


// The observatory dome and clock face rise beyond their actual footprint.
// Test the printed area as well, in back-to-front order. Skip textures and
// strokes, including the shade cast on the footpath.
export function roofAt(c,w,k,x,z,cut){
 const town=atlases.get(w)
 if(!town||k<1||!c.isPointInPath)return
 c.save();c.setTransform(1,0,0,1,0,0)
 try{
   for(let j=town.length-1;j>=0;j--){
     const t=town[j],u=x-t.x,v=z-t.z
     if(abs(u)>t.extent||abs(v)>t.extent||cut?.has(t.id))continue
     for(let i=t.cmds.length-1;i>0;i--){
       const cmd=t.cmds[i]
       if(cmd[1]&&(!cmd[4]||k>=(t.tall?1.54:2.76))&&c.isPointInPath(cmd[0],u,v))return t.id
     }
   }
 }finally{c.restore()}
}
