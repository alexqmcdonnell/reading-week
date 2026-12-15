// This wool sampler travels with the mending circle. It only holds
// cloth the visitor has earned. There are no blank cells to fill in.
import {arms,legacy,linen,cedar,tan,forest,monogram} from '../college/arms.js'
import {rng} from '../shore.js'
import {caseX,primaryRail} from './silkscreen.js'
const {cos,sin,floor,PI,min,max,abs}=Math
export function cases(g){
 const cases=[]
 for(const room of g.rooms?.all||[]){
   const {b,plan}=room
   const peg=plan.prop.find(o=>o.kind==='rack'&&primaryRail(b.id,o.o))
   if(!peg)continue
   const place=(d,y)=>plan.at(peg.x+caseX*cos(peg.r)+d*sin(peg.r),peg.z-caseX*sin(peg.r)+d*cos(peg.r),peg.r,y)
   cases.push({id:b.id+'-crests',building:b.id,kind:'crest',...place(1.276,0),target:place(.043,2.135),
     rack:b.stations.find(s=>s.kind==='outfit'),origin:plan.at(peg.x,peg.z,peg.r),style:peg.o})
 }
 return cases
}
export function sampler(keys,current){
 const count=keys.length
 const n=count<2?1:count<=4?2:count<=9?3:4
 const dx=1.146/n,dz=1.399/n,size=min(.599,.903*dz)
 const positions=keys.map((key,i)=>{
   const cols=min(n,count-n*floor(i/n))
   return {key,x:-.392+dx*(i%n-(cols-1)*.5),z:dz*(floor(i/n)-(Math.ceil(count/n)-1)*.5)}
 })
 const game={
   type:'crest',name:'Crests',keys,positions,size,index:max(0,keys.indexOf(current)),done:false,
   guest:count<2?'Each pin comes with its own crest.':'On the sleeve? Or the pack? Both, eh?',
   act(side){
     if(game.done)return
     if(side===0){game.done=true;return {done:true,sound:'stamp'}}
     game.index=side===1?(game.index+1)%count:side-2
     return {sound:'page'}
   },
   hit(x,z){
     const j=positions.findIndex(p=>abs(p.x-x)<dx*.5&&abs(p.z-z)<dz*.5)
     if(j===game.index||x>.235&&x<.976&&abs(z)<.607)return 0
     if(j>=0)return j+2
   },
   prompt(){
     const key=keys[game.index],name=key==='bell'?'Bellwether U.':legacy[key][0]
     return {brief:{title:name,sub:count<2?'More with each pin':'Match a sleeve · say hi'},labels:['Wear','Next'],icons:['pack','arrow']}
   }
 }
 return game
}
function weave(c,w,h,ink){
 const seed=rng('striped twill')
 c.fillStyle=ink;c.fillRect(0,0,w,h)
 c.fillStyle='#ffedba12'
 for(let i=0;i<w;i+=5)c.fillRect(i,0,2,h)
 c.fillStyle='#10112621'
 for(let y=0;y<h;y+=6)c.fillRect(0,y,w,2)
 for(let j=0;j<2000;j++){
   c.fillStyle=seed()<.58?'#171d232a':'#edc07c30'
   c.fillRect(seed()*w,seed()*h,seed()*2,1+seed()*8)
 }
}
function border(c,x,y,w,h,ink=tan){
 c.save()
 c.strokeStyle=ink;c.lineWidth=3
 c.setLineDash([11,8]);c.strokeRect(x,y,w,h);c.restore()
}
function label(c,s,x,y,k,w,ink){
 c.font='bold '+k+'px Georgia,serif';c.fillStyle=ink
 c.textBaseline='middle';c.textAlign='center';c.fillText(s,x,y,w)
}
function sewn(c,x,y,size,k){
 // A subtly dark backing and flecks of cream along the outer edge.
 c.save();c.translate(x,y);c.scale(size/200,size/200)
 c.beginPath();c.moveTo(-79,-84);c.lineTo(0,-100);c.lineTo(79,-84)
 c.lineTo(79,6);c.bezierCurveTo(79,56,46,79,0,100)
 c.bezierCurveTo(-45,79,-79,56,-79,6);c.closePath()
 c.fillStyle='#1219227e';c.translate(1,4);c.fill();c.translate(-1,-4)
 c.strokeStyle=linen;c.lineWidth=4;c.setLineDash([1.6,2.7]);c.stroke();c.setLineDash([])
 arms(c,0,0,200,k)
 c.clip()
 for(let i=-200;i<=200;i+=3){
   c.beginPath();c.moveTo(i+99,-104);c.lineTo(i-96,103)
   c.strokeStyle=i%2?'#fff0ca21':'#160f1b1c';c.lineWidth=.75;c.stroke()
 }
 c.restore()
}
const rose=0xab3129,ochre=0xc59254,green=0x194535,cream=0xffefd1,gold=0xffbb39,silver=0xc8d1dc
export function crease(kit,game){
 const {positions,size}=game
 kit.top.name='The mending circle'
 kit.make(a=>{
   // A clasp and three brass rings along the fold of a felt binder.
   a.block(0,-.031,0,2.108,.125,1.608,0x753422,.035,20)
   a.block(0,-.003,0,2.079,.091,1.57,cream,.027,18)
   a.block(-.392,.03,0,1.197,.056,1.52,green,.019)
   a.block(.612,.03,0,.76,.056,1.52,green,.019)
   for(const z of [-.637,0,.637]){
     a.rod([.204,.057,z],[.213,.103,z],.013,gold,7)
     a.rod([.214,.103,z],[.243,.057,z],.013,gold,7)
     for(const x of [.19,.25])a.oval(x,.064,z,.014,.017,.021,ochre)
   }
   a.rod([-1.001,.034,-.77],[-1.001,.034,.77],.037,rose,10)
   a.block(1.028,.024,0,.107,.118,.403,rose,.023)
   a.oval(1.025,.08,0,.036,.008,.041,gold)
 })
 // The left page never changes. One texture for an entire year's crests.
 const page=kit.face(600,760)
 const c=page.ctx
 weave(c,600,760,'#235342')
 border(c,12,13,576,734)
 for(const p of positions)sewn(c,300+(p.x+.392)*500,380+p.z*500,size*500,p.key)
 page.tex.needsUpdate=true
 page.item.scale.setScalar(.595)
 page.item.position.set(-.392,.061,0)
 const sheet=kit.face(380,760)
 sheet.item.position.set(.612,.063,0)
 sheet.item.scale.setScalar(.376)
 const ring=kit.make(a=>{
   const s=size*.49
   for(const i of [-1,1])for(const j of [-1,1]){
     const x=i*s,z=j*s
     a.rod([x,.092,z],[x*.57,.092,z],.011,gold,7)
     a.rod([x,.092,z],[x,.092,z*.62],.011,gold,7)
     a.oval(x,.092,z,.014,.013,.014,gold,6)
   }
 })
 const needle=kit.make(a=>{
   a.rod([0,0,0],[.081,.117,-.104],.002,silver,6,.009,true)
   a.oval(.071,.106,-.095,.011,.009,.012,gold)
   a.pipe([[.081,.117,-.104],[.129,.131,-.114],[.158,.071,-.069],[.186,.033,.023],[.26,.023,.011]],.006,rose,5)
 })
 function pattern({key}){
   const c=sheet.ctx,[name]=legacy[key]
   weave(c,380,760,'#eed3a0')
   border(c,13,13,354,734,forest)
   c.fillStyle=forest;c.fillRect(20,140,340,456)
   border(c,27,152,326,432)
   label(c,key==='bell'?'Bellwether':name,190,92,43,303,cedar)
   sewn(c,190,363,350,key)
   monogram(c,190,657,75)
   for(const d of [-1,1])for(let j=-1;j<2;j++){
     c.fillStyle=forest;c.fillRect(190+d*97-36,654+j*13,72,j?3:6)
   }
   sheet.tex.needsUpdate=true
 }
 let visible=-1,since=0,stitch=0
 return {update(dt,t){
   const chosen=positions[game.index]
   if(visible!==game.index){pattern(chosen);visible=game.index;since=t}
   ring.visible=!game.done;ring.position.set(chosen.x,.007*cos(t*5.6),chosen.z)
   sheet.item.position.y=.063+.042*sin(PI*min(1,(t-since)*5))
   needle.visible=game.done
   if(game.done){
     stitch=min(1,stitch+dt/.78)
     const r=2*PI*stitch
     needle.position.set(.61-.292*sin(r),.069+.087*abs(sin(7*r)),.307*cos(r))
   }
 }}
}
