import * as T from '../vendor/three.module.js'
import {school} from './lesson.js'
import {fixedSheet} from '../residency.js'
import {forest,tan,cedar,linen,arms} from '../college/arms.js'

function checks(c,x,y,width,h,n){
 const s=width/n
 for(let j=0;j<h;j++)for(let i=0;i<n;i++){
  c.fillStyle=(i+j)%2?forest:linen
  c.fillRect(x+i*s,y+j*s,s+.25,s+.25)
 }
}
// The boards read properly from the cut as well as the club line.
export function placard(a,b,g){
 const finish=!a
 const canvas=document.createElement('canvas')
 canvas.width=finish?1152:448;canvas.height=finish?192:588
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const box=(ink,x,y,w,h)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
 const type=(ink,style,value,x,y,width)=>{
   c.fillStyle=ink;c.font=style;c.textAlign='center';c.fillText(value,x,y,width)
 }
 if(finish){
   box('#ab262b',0,0,W,H)
   for(const y of [6,179])box(tan,0,y,W,7)
   for(const x of [0,W-H]){
     checks(c,x,0,H,6,6)
     box(tan,x===0?H:W-H-12,0,12,H)
   }
   type('#6e1724','135px Alfa','FINISH',577,156,648)
   type(linen,'135px Alfa','FINISH',576,148,648)
 }else cover()
 function cover(){
   box(cedar,0,0,W,H);box(tan,6,6,W-12,H-12)
   box(forest,14,14,W-28,H-28);box(linen,18,18,W-36,H-36)
   checks(c,18,18,W-36,3,14)
   box(forest,18,110,W-36,218)
   type(tan,'77px Yellowtail','Loose Leaf',219,194,381)
   type(linen,'99px Alfa','RACES',224,292,375)
   box(tan,18,326,W-36,8)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const material=new T.MeshBasicMaterial({map})
 const board=new T.Group()
 const face=new T.PlaneGeometry(finish?10.78:1.34,finish?1.79:1.758)
 for(const s of [-1,1]){
   const panel=new T.Mesh(face,material)
   panel.rotation.y=s<0?Math.PI:0
   panel.position.z=finish?.008*s:.062*s
   board.add(panel)
 }
 if(!finish)board.post=pr=>{
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;cover()}
   box(linen,18,334,W-36,236)
   for(const s of [-1,1])box(tan,224+s*119-72,448,144,6)
   for(const [r,line] of [[a,0],[b,1]]){
     const id='run.'+r.id,t=pr.records[id],y=398+line*119
     if(!t){
       type(cedar,'44px Graduate',r.to.toUpperCase(),224,y+5,372)
       continue
     }
     // Visits leave an actual hand-stamped time on the club board.
     type(cedar,'41px Graduate',r.to.toUpperCase(),224,y-10,372)
     const ink=pr.stamps[id+'.gold']?'#aa2027':forest
     type(ink,'28px Alfa',t.toFixed(2)+' s',224,y+24,245)
     checks(c,85,y+2,42,2,4);checks(c,321,y+2,42,2,4)
   }
   arms(c,224,451,53,'pedal')
   const back=board.children[0]
   const recent=Object.keys(pr.notes?.linesClub||{}).reverse().find(k=>k===a.id||k===b.id)
   const ride=recent===a.id?a:b
   const trace=recent&&school(pr,ride,g.world)
   if(trace){
     if(back.material===material)back.material=new T.MeshBasicMaterial()
     back.material.map=fieldGuide(g,ride,trace,back.material.map)
     back.material.needsUpdate=true
   }
   fixedSheet(g,map)
   map.needsUpdate=true
 }
 return board
}

// At meetings the club uses the back of the start board as a field guide.
// One small print per recent ride. The tracing underneath is the conventional
// route. Look for the new ink where the rider left the path.
function fieldGuide(g,route,trace,sheet){
 const w=g.world,red='#bf342b',gold='#ffc548'
 if(!sheet){
   sheet=new T.CanvasTexture(document.createElement('canvas'))
   sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=4
 }
 const page=sheet.image
 page.width=336;page.height=441
 const c=page.getContext('2d')
 const box=(ink,x,y,width,h)=>{c.fillStyle=ink;c.fillRect(x,y,width,h)}
 const type=(ink,style,str,x,y,W)=>{
   c.fillStyle=ink;c.font=style;c.textAlign='center';c.fillText(str,x,y,W)
 }
 box(cedar,0,0,336,441);box(tan,5,5,326,431);box(linen,10,10,316,421)
 box(forest,13,13,310,64)
 type(linen,'48px Yellowtail','Loose Leaf',164,59,241)
 for(const x of [22,281])checks(c,x,30,33,3,3)
 box(cedar,17,85,302,298);box('#b9c399',20,88,296,292)
 c.save();c.beginPath();c.rect(20,88,296,292);c.clip()
 const pts=[]
 for(let t=0;t<trace.len;t+=1.54)pts.push(trace.at(t))
 pts.push(trace.at(trace.len))
 const all=[...route.route,...pts]
 const bounds=key=>{
   const a=all.map(p=>p[key]),l=Math.min(...a),r=Math.max(...a)
   return {span:r-l,mid:(l+r)/2}
 }
 const x=bounds('x'),z=bounds('z'),scale=Math.min(244/x.span,204/z.span)
 c.translate(168,208);c.scale(scale,scale);c.translate(-x.mid,-z.mid)
 c.lineJoin=c.lineCap='round'
 // Shoreline and marshes from the same relief as the ride.
 const unit=8.55/scale
 for(let j=-21;j<21;j++)for(let i=-21;i<21;i++){
   const u=x.mid+unit*i,v=z.mid+unit*j
   const h=w.height(u+unit*.5,v+unit*.5)
   if(h<.22)box('#88b8bd',u,v,unit+1,unit+1)
   else if(h>25)box('#9aae85',u,v,unit+1,unit+1)
 }
 for(const r of w.paths){
    c.beginPath();c.lineWidth=Math.max(r.width,1.65/scale);c.strokeStyle='#f9e8c0'
    for(const [u,v] of r.points)c.lineTo(u,v)
    c.stroke()
 }
 for(const b of w.buildings){
    c.save();c.translate(b.x,b.z);c.rotate(-b.rot||0)
    box('#647b63',-b.w/2,-b.d/2,b.w,b.d)
    c.restore()
 }
 const draw=(path,col,width)=>{
    c.strokeStyle=col;c.lineWidth=width/scale;c.beginPath()
    for(const p of path)c.lineTo(p.x,p.z)
    c.stroke()
 }
 draw(route.route,linen,7.7)
 c.setLineDash([5/scale,6/scale]);draw(route.route,forest,3.5);c.setLineDash([])
 draw(pts,linen,8.4);draw(pts,red,5)
 for(const [p,ink] of [[pts[0],forest],[pts.at(-1),red]]){
   c.beginPath();c.arc(p.x,p.z,9/scale,0,2*Math.PI);c.fillStyle=ink;c.fill()
   c.strokeStyle=linen;c.lineWidth=2.6/scale;c.stroke()
   c.beginPath();c.arc(p.x,p.z,3.7/scale,0,2*Math.PI);c.fillStyle=gold;c.fill()
 }
 c.restore()
 c.save();c.translate(169,355);c.rotate(-.038)
 box(forest,-138,-19,276,39)
 type(linen,'25px Graduate',route.to.toUpperCase(),0,9,249)
 c.restore()
 type(red,'35px Yellowtail','Tried your way!',163,417,217)
 arms(c,42,405,34,'pedal');arms(c,294,405,34,'pedal')
 fixedSheet(g,sheet)
 sheet.needsUpdate=true
 return sheet
}
