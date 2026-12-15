import * as T from '../vendor/three.module.js'
import {C,Table,group,signs,PI,tau,rng,sin,cos} from './paint.js'
import {Boards,painted} from '../lake/kit.js'
import {pad} from './course.js'
import {dish} from '../food/models.js'
import {forest,tan,lockup} from '../college/arms.js'

const x=219.74,z=-60.94,yaw=1.217
const scene=(u,v)=>[x+cos(yaw)*u+sin(yaw)*v,z-sin(yaw)*u+cos(yaw)*v]
export function service(w){
 const target=(u,v,h)=>{
   const [X,Z]=scene(u,v)
   return {x:X,y:w.height(x,z)+h,z:Z}
 }
 return {plate:target(-.051,-.465,1.124),host:target(-.931,.61,0)}
}
export function reserve(w){
 // All the ropes and work stay in the glade, clear of the picnic walk.
 const y=w.height(x,z)
 for(const i of signs)for(const k of signs)w.disc(...scene(i*2.163,k*1.334),.064,y-.13,y+3.2,'soft')
 w.box(...scene(0,-.738),3.22,.824,yaw,y-.14,y+1.022,'soft')
 // The carriers stay inside the two-metre padding in the collision index.
 return w.box(pad.x-1.429,pad.z-.131,2.126,3.056,.206,y-.12,y+1.37,'soft')
}
const apricot='#f47124',ink='#1c2449',paper='#fff4d0',juice='#ffbd25',tomato='#bf243d'
function circle(c,x,y,r,colour){
 c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function letter(c,msg,x,y,size,width,col,body='Barlow'){
 c.fillStyle=col;c.font='bold '+size+'px '+body+', sans-serif'
 c.textBaseline='middle';c.textAlign='center';c.fillText(msg,x,y,width)
}
function orbitPatch(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 circle(c,0,0,1,juice);circle(c,0,0,.92,ink)
 c.rotate(-.57)
 c.strokeStyle=paper;c.lineWidth=.032;c.beginPath()
 c.ellipse(0,0,1.297,.336,0,0,tau);c.stroke()
 c.fillStyle=tomato;c.beginPath()
 c.moveTo(-.548,.124);c.lineTo(-1.003,.019);c.lineTo(-.697,-.095)
 c.lineTo(-.861,-.212);c.lineTo(-.211,-.171);c.fill()
 circle(c,.81,-.24,.091,juice)
 c.fillStyle=paper;c.fillRect(-.508,-.298,1.041,.52)
 c.fillStyle=apricot;c.fillRect(-.617,-.219,1.177,.302)
 c.fillStyle='#b9ca59';c.fillRect(-.532,.084,1.065,.085)
 circle(c,-.231,-.336,.156,paper)
 circle(c,-.187,-.334,.05,ink)
 c.restore()
}
// One screen print on the awning and choir banner. The hand-painted
// service board underneath changes when a student brings home an orbit.
function poster(g,c){
 c.fillStyle=ink;c.fillRect(0,0,1024,512)
 const random=rng('lunch desk')
 for(let j=0;j<5100;j++){
   c.fillStyle=j%4?'#f2c26010':'#edffff23'
   c.fillRect(random()*1024,random()*512,1+random()*3,1+random()*2)
 }
 for(let j=0;j<118;j++)circle(c,random()*1024,random()*256,random()*2.3+.32,paper)
 c.strokeStyle=juice;c.lineWidth=4
 c.strokeRect(7,8,1010,237);c.strokeRect(7,264,743,240)
 letter(c,'SANDWICH',578,96,124,674,paper,'Graduate')
 letter(c,'O R B I T   S O C I E T Y',578,181,55,645,juice)
 orbitPatch(c,142,127,86)
 c.fillStyle='#fff9d4';c.fillRect(31,285,493,197)
 c.save();c.translate(32,287)
 c.strokeStyle='#b3cfcb';c.lineWidth=1.5
 for(let i=0;i<8;i++){
  c.beginPath();c.moveTo(5,23+i*22);c.lineTo(484,23+i*22);c.stroke()
 }
 c.restore()
 const r=g.profile.records
 if(r.sosLaps){
  const stamp=r.sosBest?(r.sosBest/100).toFixed(2)+' s':'Brand new orbit'
  letter(c,'DAY '+r.sosBestDay+'   /   '+(r.sosBestMate?'YOU + '+r.sosBestMate.toUpperCase():'FLIGHT LOG'),275,329,36,435,ink,'Graduate')
  letter(c,stamp,r.sosPerfectDay?223:278,411,87,r.sosPerfectDay?303:398,tomato)
  if(r.sosPerfectDay){
    // Six little brass pips for the team that caught every centre.
    circle(c,450,410,43,ink)
    circle(c,450,410,37,juice)
    circle(c,450,410,28,ink)
    for(let i=0;i<6;i++)circle(c,450+17*sin(tau*i/6),410+17*cos(tau*i/6),6,paper)
  }
 }else{
  letter(c,'PILOTS WANTED',276,346,59,429,tomato,'Graduate')
  letter(c,'Lunch provided.',275,426,47,426,ink)
 }
 if(!g.north?.ink?.print?.(c,639,388,169,paper)){
   orbitPatch(c,634,386,73)
 }
 // Astronomy lent the club its good tablecloth for orientation.
 c.fillStyle=forest;c.fillRect(766,256,258,256)
 c.fillStyle=tan
 for(const s of signs)c.fillRect(778,383+s*39.7,236,1.55)
 lockup(c,896,384,229,'sky')
}
function canopy(t){
 for(const s of signs){
   for(const b of signs){
     const u=s*2.163,v=b*1.334
     t.post(u,-.217,v,.048,3.342,C.copper,7)
     t.post(u,2.962,v,.069,.197,C.orange)
     t.stud(u,3.195,v,.115,C.gold)
     t.rod([u,2.276,v],[s*1.52,2.837,v],.034,C.toast)
     t.rod([u,2.367,v],[u,2.823,v-b*.57],.041,C.caramel)
   }
 }
 for(const s of signs){
   const end=s*1.537
   for(let j=0;j<8;j++){
     const a=(j-4)*.581,b=a+.581
     const col=j%2?C.orange:C.cream
     t.facet([a,2.932,end],[a,3.84,0],[b,3.84,0],col,[b,2.932,end])
     t.facet([a,2.932,end],[b,2.932,end],[(a+b)*.5,2.497,end+s*.116],col)
   }
   t.facet([-2.32*s,2.932,-1.537],[-2.32*s,3.84,0],[-2.32*s,2.932,1.537],C.indigo)
   t.rod([2.17*s,3.189,1.339],[2.17*s,3.189,-1.339],.043,C.caramel)
   t.rod([-2.168,2.809,s*1.334],[2.168,2.809,s*1.334],.05,C.ink)
   for(const side of signs)t.rod([side*1.622,2.816,s*1.313],[side*1.622,2.176,s*1.678],.017,C.gold)
 }
 t.rod([-2.381,3.84,0],[2.381,3.84,0],.075,C.indigo)
 t.post(-1.981,3.79,0,.055,2.316,C.navy)
 t.stud(-1.981,6.113,0,.146,C.gold,9)
}
function flagArt(t){
 let top=[0,5.932,0],bottom=[0,4.771,0]
 for(let i=0;i<12;i++){
   const a=(i+1)/12,u=2.422*a,p=.276*sin(a*6.94)
   const hi=[u,5.93-.514*a+.046*sin(a*8.92),p],lo=[u,4.77+.627*a,p]
   const cloth=i===0?C.indigo:i===1||i===2?C.cream:i===8?C.gold:C.orange
   t.facet(top,bottom,lo,cloth,hi)
   top=hi;bottom=lo
 }
}
function picnic(t){
 t.box(0,.951,-.751,3.477,.104,.953,C.toast,.044)
 for(const s of signs)for(const j of signs)t.post(s*1.485,-.168,-.736+j*.34,.062,1.081,C.indigo)
 for(let i=0;i<13;i++)t.box((i-6)*.242,.694,-.276,.242,.647,.034,i%2?0x154936:0x113f2f)
 for(const s of signs){
   t.box(1.167*s,.694,-.253,.063,.641,.015,0xdfbd86)
   t.box(1.277*s,.694,-.253,.027,.641,.015,C.cream)
 }
 // Bread bag, unmarked kitchen foil, oranges from the ferry kiosk.
 for(let i=0;i<5;i++){
   const h=1.029+.056*i
   t.at(-1.283,h,-.484,[0,.073*i,0],()=>t.block(0,0,0,.44,.054,.375,i%2?C.bread:C.caramel,.016,12))
 }
 t.rod([.258,1.092,-.552],[.932,1.092,-.552],.086,C.foil,11,.08,true)
 t.box(.58,1.035,-.444,.521,.013,.238,C.tin)
 t.block(.967,1.072,-.977,.762,.134,.381,C.indigo)
 for(let j=0;j<4;j++)t.stud(.691+j*.154,1.151,-.891,.088,j===1?C.tomato:C.gold)
 t.stud(1.019,1.303,-.915,.107,C.orange)
 t.post(1.41,1.035,-.493,.072,.327,C.metal)
 t.post(1.41,1.341,-.493,.064,.083,C.cream)
 t.post(1.41,1.389,-.493,.057,.052,C.tomato)
 for(const side of signs)t.post(.899*side,.937,-.744,.032,.731,C.caramel)
 t.box(0,1.573,-.692,2.076,.674,.036,C.ink)
 // A pair of handwritten orange-slice tickets on the counter.
 for(const s of signs)t.at(-.677,1.012+.016*s,-.652,[0,.178*s,0],()=>{
   t.box(0,.019,0,.362,.008,.423,C.cream)
   t.box(0,.027,-.123,.242,.004,.021,C.red)
   t.post(0,.027,.043,.072,.011,C.orange,9)
 })
}
function landing(t,w){
 // Six kinds of worn yarn radiate around a sewn-together picnic cloth.
 const cols=[C.indigo,C.navy,C.foil,C.indigo,C.cream,C.orange,C.navy]
 const rings=[0,.794,.998,1.056,1.953,2.037,2.198,2.237]
 const r=rng('Picnic on the grass')
 const irregular=Array.from({length:36},()=>.984+r()*.039)
 function point(k,radius){
   const a=k*tau/36
   const dx=sin(a)*radius*irregular[k%36],dz=cos(a)*radius*irregular[k%36]
   return [dx,w.height(pad.x+dx,pad.z+dz)+.064,dz]
 }
 for(let k=0;k<36;k++){
   for(let j=0;j<rings.length-1;j++){
     const col=j===1&&k%6===0?C.orange:j===3&&k%6<2?C.navy:cols[j]
     const a=point(k,rings[j]),b=point(k,rings[j+1]),c=point(k+1,rings[j+1]),d=point(k+1,rings[j])
     t.facet(a,b,c,col,d)
   }
   const a=point(k,2.218),b=point(k,2.359+r()*.078)
   t.rod(a,b,.023,k%2?C.orange:C.foil,4,.009)
 }
}
export function lodge(g){
 const root=group('Launch kitchen',g.scene)
 const m=group('Upturned lunch table',root)
 m.position.set(x,g.world.height(x,z),z);m.rotation.y=yaw
 const q=new Table();canopy(q);picnic(q)
 m.add(q.model('Checkered sail',false,true))
 const t=new Table();landing(t,g.world)
 const cloth=t.model('Six-day picnic')
 cloth.position.set(pad.x,0,pad.z)
 root.add(cloth)
 const fl=new Table();flagArt(fl)
 const flag=fl.model('Tag on the bread')
 flag.position.x=-1.981
 m.add(flag)
 const signsPanel=new Boards()
 let parcel=null
 function pack(){
   const tray=group('Compliments of the society',m)
   tray.position.set(-.051,1.023,-.465)
   const china=new Table()
   china.post(0,0,0,.218,.026,C.navy,19)
   china.collar(0,.019,0,.193,.012,C.gold)
   china.box(0,.034,0,.227,.009,.24,C.cream,.008)
   for(const s of signs)china.box(.093*s,.041,0,.012,.007,.226,C.red)
   const meal=dish('sandwich')
   meal.scale.setScalar(1.36)
   meal.position.y=.123
   tray.add(china.model('Sunday china'),meal)
   return tray
 }
 for(const s of signs)signsPanel.panel(0,2.34,s*1.668,3.576,.819,s>0?0:PI,0xffffff,[0,.501,1,1])
 signsPanel.panel(.006,1.573,-.661,2.049,.648,0,0xffffff,[0,0,.743,.5])
 signsPanel.panel(0,.694,-.24,1.954,.613,0,0xffffff,[.753,.17,.997,.33])
 const page=painted(1024,512,c=>poster(g,c))
 if(page){
   page.anisotropy=4
   const canvas=signsPanel.mesh('Saturday’s guest list',new T.MeshBasicMaterial({map:page}))
   m.add(canvas)
 }
 let key=g.north?.ink?.latest,champ=g.profile.records.sosBest,master=g.profile.records.sosPerfectDay
 function show(visible){
   root.visible=visible
   if(!visible)return
   if(g.profile.records.sosParcel&&!parcel)parcel=pack()
   if(parcel)parcel.visible=!!g.profile.records.sosParcel
   flag.rotation.y=.537+.287*sin(g.time*1.843)+.092*sin(g.time*4.716)
   if(page&&(key!==g.north?.ink?.latest||champ!==g.profile.records.sosBest||master!==g.profile.records.sosPerfectDay)){
      key=g.north?.ink?.latest;champ=g.profile.records.sosBest;master=g.profile.records.sosPerfectDay
      poster(g,page.image.getContext('2d'))
      page.needsUpdate=true
   }
 }
 return {root,show}
}

