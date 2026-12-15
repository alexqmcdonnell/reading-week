// There are no missed calls. A relay exchanges two boat circuits or
// passes them straight through, so a whole watch can experiment at leisure.
import {card,rect,disc,line,ink,wash} from './paper.js'
const rows=[143,261,379],X=[200,345,490,635]
const cable=['#ff8359','#77cafa','#a2e480']
const muted=['#ac4029','#297ea3','#5f9546']
const symbol=['▲','●','■']
const cream='#f5dc9c',brass='#e3b872',blue='#10272b',yellow='#feec97',iron='#0b1518'
const turns=[[1,2,0],[2,0,1],[2,1,0]]
function route(key){
 const lanes=[0,1,2],path=[lanes.slice()]
 for(let k=0;k<4;k++){
  const j=k%2
  if(key>>k&1)[lanes[j],lanes[j+1]]=[lanes[j+1],lanes[j]]
  path.push(lanes.slice())
 }
 return path
}
function panel(c,key,next,calls,paths,boats,win){
 const end=paths[4]
 c.lineCap='round';c.lineJoin='round'
 rect(c,2,6,830,528,21,'#301e15')
 rect(c,2,1,830,520,21,wash(c,1,508,'#edb770','#874323','#4c281b'))
 for(let k=1;k<120;k++){
  const y=k*4.2
  if(y>23&&y<492)line(c,8,y,826,y+.61,1,'#632c2182')
 }
 rect(c,22,8,790,502,16,wash(c,16,494,'#fac483','#3d241f','#d27838'))
 rect(c,27,13,780,491,11,wash(c,16,501,'#306765','#153d3e','#0a2429'))
 for(const x of [45,788])for(const y of [31,485]){
  disc(c,x,y,9,iron);disc(c,x-.5,y-1,7.2,brass);line(c,x-4,y+3,x+4,y-5,2,'#582f1e')
 }
 rect(c,56,91,722,338,17,wash(c,91,338,'#0a1d1f','#133537','#284448'))
 for(let k=0;k<8;k++)for(const x of [80,594]){
  const X=x+8.4*k
  line(c,X,39,X,70,5,'#65877d');line(c,X,37,X,68,5,iron)
 }
 ink(c,'B E L L W E T H E R   /   M A R I N E',355,39,'bold 18px sans-serif',cream)
 ink(c,win?'All clear':'Patch the matching colours',358,68,'bold 23px serif',win?'#abff92':'#f9f5d7')
 for(let k=0;k<3;k++){
  const x=681+29*k
  disc(c,x,54,13,brass);disc(c,x,54,11,iron)
  if(end[k]===calls[k]){
   c.shadowColor='#9ff720';c.shadowBlur=9
   disc(c,x,54,8.4,'#c9ff75');c.shadowBlur=0
   disc(c,x-1,51,4,'#fff9c6')
  }else disc(c,x,54,8.4,'#69472e')
 }
 for(let j=0;j<4;j++){
  const x=X[j],row=j%2,z=rows[row],h=rows[row+1]-z
  const on=j===next
  rect(c,x-61,z-29,122,h+58,18,on&&!win?yellow:'#617e78')
  rect(c,x-57,z-25,114,h+50,15,on&&!win?'#66552e':'#1d3835')
 }
 for(let j=0;j<3;j++){
  line(c,118,rows[j],136,rows[j],8,cable[j])
  line(c,698,rows[j],716,rows[j],8,cable[end[j]])
 }
 for(let j=0;j<4;j++){
  for(let k=0;k<3;k++){
   const boat=paths[j][k],v=paths[j+1].indexOf(boat)
   const x=X[j],y=rows[k],z=rows[v]
   for(const [w,col,shift] of [[22,'#0b1311b0',3],[18,iron,0],[14,muted[boat],0],[10,cable[boat],-1],[2,'#fffadc96',-4]]){
    c.beginPath();c.moveTo(x-72.5,y+shift)
    c.bezierCurveTo(x+4,y+shift,x-4,z+shift,x+72.5,z+shift)
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
  }
 }
 for(let k=0;k<3;k++){
  const y=rows[k],a=calls[k],v=end[k]===a
  for(const [x,n] of [[104,k],[731,a]]){
   disc(c,x,y,29,iron);disc(c,x,y,26,brass);disc(c,x,y,23,iron)
   disc(c,x,y,19,cable[n]);ink(c,symbol[n],x,y+1,'bold 21px sans-serif',iron)
   if(v&&x>500)disc(c,x+28,y-19,6,'#cfff98')
  }
  ink(c,(boats[k]?.name||['Ida','Aksel','Rina'][k]).toUpperCase(),106,y+39,'bold 16px sans-serif',cable[k])
  ink(c,'CH '+(11+k),729,y+39,'bold 16px sans-serif',cable[a])
 }
 for(let j=0;j<4;j++){
  const x=X[j],y=464,on=j===next
  if(on&&!win){
   rect(c,x-61,y-24,122,48,23,yellow);rect(c,x-58,y-21,116,42,21,'#5a4726')
   for(const u of [-1,1])for(const v of [-1,1])line(c,x+u*38,y+v*8,x+u*47,y,3,yellow)
  }
  disc(c,x,y+2,25,iron);disc(c,x,y,22,on?yellow:brass)
  disc(c,x,y,19,'#1b2b2a')
  const a=key>>j&1?-1:1
  line(c,x+10*a,y-9,x-10*a,y+9,7,cream)
 }
}
export function desk(g,b,site,activity){
 const boats=g.lake?.sailors||[],assign=b.id==='rescue'?0:2
 const station='north-'+b.id
 let key=0,next=0,paths,calls=turns[assign],won=false,repeat=0
 function solve(){
  paths=route(key)
  const n=calls.filter((v,k)=>paths[4][k]===v).length
  activity.brief={title:b.id==='rescue'?'Launch radio':'Lightkeeper',stat:n+' / 3'}
  won=n===3
 }
 solve()
 const face=card(g,site,834,536,c=>panel(c,key,next,calls,paths,boats,won),n=>{
  if(!won)next=(next+4+n)%4
 })
 function change(){
  if(won){g.finish();return}
  key^=1<<next
  solve()
  face.draw()
  g.sound('studio')
  if(won){
   boats.forEach(s=>s.signalUntil=g.time+5.1)
   if(!g.award('sky',48,8,b.id==='rescue'?'No one adrift':'On the air',station))g.sound('success')
   g.sound('ship')
  }
 }
 function again(){
  repeat++
  calls=turns[(assign+repeat)%3]
  key=0;next=0;solve();face.draw()
 }
 function offer(){
  g.offer({id:'north-desk',priority:99,label:won?'Hang up':'Flip relay '+(next+1),icon:won?'foot':'arrow',run:change,
   secondary:won?{label:'Next call',icon:'talk',run:again}:{label:'Step back',icon:'foot',run:g.finish}})
 }
 return {...face,offer,get won(){return won},get paths(){return paths},get next(){return next}}
}
