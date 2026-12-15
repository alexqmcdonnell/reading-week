// Drawing partners in the little café. The cast sits where the player
// actually poured, even when it's nowhere near the requested sketch.
import {signature,threads} from '../../actors/embroidery.js'
import {clamp} from '../../shore.js'
const {min,sin,cos,PI,hypot}=Math
const cocoa='#3a1c19',rose='#ee7761',sugar='#ffefc5',gold='#e69824'
export const shapes=[
 {id:'seal',name:'Pearl',dots:[[-.42,.23],[.42,.23],[0,-.26]],quote:'If anyone asks, that’s a lake seal.'},
 {id:'bear',name:'Bannock',dots:[[-.38,-.34],[.38,-.34],[0,.19]],quote:'Save the honey. Here comes Bannock.'},
 {id:'bunny',name:'Clover',dots:[[-.24,-.52],[.24,-.52],[-.13,.25],[.13,.25]],quote:'Already eyeing the carrot cake.'},
 {id:'owl',name:'Birch',dots:[[-.31,-.21],[.31,-.21],[0,.28]],quote:'Birch is awake! Decaf tomorrow.'},
 {id:'otter',name:'Bob & Flo',dots:[[-.44,-.21],[-.43,.23],[.41,-.22],[.47,.24]],quote:'I give them till spring to open a waterslide.',pair:true},
 {id:'cat',name:'Mittens',dots:[[-.41,-.36],[.41,-.36],[-.35,.2],[.35,.2],[0,.07]],quote:'Mittens has all eight o’clock lectures.'},
 {id:'moose',name:'Spruce',dots:[[-.52,-.41],[.52,-.41],[0,0],[0,.49]],quote:'I think we made a mousse.'},
 {id:'owl',name:'All-nighter',dots:[[-.45,-.25],[.42,-.29],[-.39,.15],[.38,.12]],quote:'Oh good. The night shift is here.',pair:true},
 {id:'pip',name:'Pip',dots:[[-.39,-.216],[.39,-.216],[.368,.244],[-.368,.244]],quote:'Pip takes four sugars. In that order.'}
]
function silhouette(c,id){
 const oval=(x,y,w,h,r=0)=>{c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fill()}
 if(id==='bunny'){
   for(const d of [-1,1])oval(.36*d,-.62,.22,.77,d*.16)
   oval(0,.28,.81,.66)
 }else if(id==='otter'){
   oval(0,0,1,.88)
   for(const d of [-1,1])oval(.8*d,-.46,.21,.21)
 }else if(id==='bear'){
   oval(0,.06,1,.89)
   for(const d of [-1,1])oval(.68*d,-.52,.367,.367)
 }else if(id==='cat'||id==='owl'){
   for(const d of [-1,1]){
     c.beginPath();c.moveTo(.23*d,-.54)
     c.lineTo(.84*d,-1.03);c.lineTo(.91*d,-.11);c.closePath();c.fill()
   }
   oval(0,.05,1,.82)
 }else if(id==='moose'){
   oval(0,.12,.707,.91)
 }else oval(0,0,1,.89)
}
function portrait(c,id,blink=0,look=0,t=0){
 c.save()
 c.lineCap=c.lineJoin='round';c.strokeStyle=cocoa
 function oval(x,y,w,h,col=cocoa,r=0){
   c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fillStyle=col;c.fill()
 }
 function stroke(w,...v){
   c.lineWidth=w;c.beginPath();c.moveTo(v[0],v[1])
   for(let i=2;i<v.length;i+=4)c.quadraticCurveTo(...v.slice(i,i+4))
   c.stroke()
 }
 function eye(x,z,w,h){
   if(blink>.7){stroke(.064,x-w,z,x,z+.072,x+w,z);return}
   oval(x,z,w+.032,h+.038,sugar)
   oval(x+look*.047,z,w,h*(1-blink))
   oval(x-.023+look*.047,z-.046,w*.38,.038,sugar)
 }
 const hare=id==='bunny',owl=id==='owl',cat=id==='cat',elk=id==='moose',pip=id==='pip'
 const seal=id==='seal',otter=id==='otter',bear=id==='bear'
 if(hare)c.translate(0,.237)
 if(elk)c.translate(0,.073)
 if(pip){
   c.strokeStyle=gold
   stroke(.079,-.53,-.569,-.831,-.798,-1,-.9)
   for(const d of [-1,1]){
     oval(-.95+d*.095,-.939-d*.097,.154,.154,gold)
     oval(-.95+d*.095,-.939-d*.097,.069,.069,cocoa)
   }
   c.strokeStyle=cocoa
   oval(0,-.306,.89,.569,'#291e25')
   oval(0,.213,.356,.306,'#291e25')
 }
 const w=elk?.272:hare?.31:owl?.374:.413
 for(const d of [-1,1]){
   c.save();c.scale(d,1)
   if(bear||otter){
     const x=bear?.68:.75,z=bear?-.52:-.41
     oval(x,z,bear?.193:.128,bear?.184:.123)
     oval(x,z+.069,.093,.069,'#cf7f56')
   }
   if(hare)oval(.37,-.879,.124,.426,rose,.151)
   if(cat){
     c.beginPath()
     c.moveTo(.465,-.516);c.lineTo(.709,-.77);c.lineTo(.734,-.404)
     c.closePath();c.fillStyle=rose;c.fill()
   }
   if(elk){
     stroke(.178,.327,-.424,.96,-.46,1.136,-.987)
     stroke(.148,.82,-.575,.828,-.81,.781,-1.038)
     stroke(.135,.581,-.507,.559,-.731,.477,-.842)
     oval(.676,-.293,.226,.103,cocoa,-.48)
   }
   if(pip){
     oval(.431,.084,.334,.291,sugar)
     oval(.409,-.106,.219,.224,gold)
   }
   if(owl){
     oval(.381,-.106,.384,.398)
     oval(.372,-.108,.305,.313,sugar)
     stroke(.108,.267,-.504,.634,-.48,.77,-.662)
   }
   if(cat||otter||seal){
     stroke(.045,.684,.062,.881,.006,1.053,-.017)
     stroke(.045,.699,.133,.91,.153,1.074,.238)
   }
   const x=elk?.4:hare?.467:.561,z=owl?.361:elk?.177:.187
   oval(x,z,.125,.083,rose,-.087)
   c.restore()
   eye(d*w,owl?-.115:elk?-.114:-.092,owl?.177:.098,owl?.184:.135)
 }
 if(pip){
   c.beginPath();c.moveTo(0,-.017);c.lineTo(.188,.171);c.lineTo(0,.302);c.lineTo(-.189,.171)
   c.closePath();c.fillStyle=gold;c.fill()
   c.beginPath();c.moveTo(0,.001);c.lineTo(.171,.154);c.lineTo(-.168,.154)
   c.closePath();c.fillStyle='#ffdb61';c.fill()
 }else if(owl){
   c.beginPath();c.moveTo(0,.033);c.lineTo(.126,.167);c.lineTo(0,.389);c.lineTo(-.126,.167)
   c.closePath();c.fillStyle=gold;c.fill()
   for(const d of [-1,1])stroke(.045,d*.114,.454,d*.176,.54,d*.224,.459)
 }else if(elk){
   oval(0,.456,.592,.353,'#c07942')
   for(const d of [-1,1])oval(d*.287,.411,.099,.14,cocoa,d*-.33)
   stroke(.045,-.086,.599,0,.693,.126,.599)
 }else{
   if(bear||seal)oval(0,.249,.35,.267,'#fff7dc')
   if(otter)oval(0,.247,.421,.237,sugar)
   const open=.062*(.9+.29*cos(t*1.31))
   oval(0,.278,open,.124+open*.38,rose)
   stroke(.058,-.223,.216,-.157,.39,0,.194,.138,.387,.23,.216)
   stroke(.059,0,.123,0,.167,0,.214)
   oval(0,.087,seal||bear?.161:.092,seal||bear?.099:.073)
   oval(-.029,.056,.035,.017,'#fff8daa1')
   if(seal||otter)for(const d of [-1,1]){
      oval(d*.266,.078,.021,.019)
      oval(d*.334,.129,.022,.023)
      oval(d*.286,.151,.018,.018)
   }
 }
 c.restore()
}
// A little discrete search for the foamiest spot on the cup, then a
// second one if there's enough space for two heads. Only on release.
const ring=Array.from({length:12},(_,n)=>[cos(PI*n/6),sin(PI*n/6)])
export function features(cup,shape){
 const faces=[]
 for(const seat of shape.pair?[-1,1]:[0]){
   let best=null,high=-Infinity
   const hx=seat*.398,hz=shape.id==='bunny'?.113:.011
   for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
     const x=i*.115,z=j*.115,d=hypot(x,z)
     if(d>.844)continue
     let room=1.062-d
     if(seat>0){
       const f=faces[0];room=min(room,hypot(f.x-x,f.z-z)-f.r-.023)
       if(room<.174)continue
     }
     const dab=cup.milk(x,z)
     let fit=-.59*hypot(x-hx,z-hz)+dab*.48
     let sum=0
     for(let k=1;k<=6;k++){
       const r=k*.093
       if(r>room||seat&&k>4)break
       let coverage=0
       for(let a=0;a<12;a++)coverage+=cup.milk(x+r*ring[a][0],z+r*ring[a][1])
       sum+=coverage/12
       if(sum<.19&&dab<.29)continue
       const score=fit+sum*.64-r*1.75
       if(score>high){best={x,z,r};high=score}
     }
   }
   if(!best)break
   best.r=clamp(best.r+.098,.211,seat?.385:.601)
   faces.push(best)
 }
 return faces
}
// The cook folds the student's scarf pattern into a tiny sugar tag.
const syrups=threads.map(c=>'#'+c.toString(16).padStart(6,'0'))
function knit(c,word,id){
 const motif=signature(word)
 let dye=3,count=0
 if(motif)for(let i=1;i<syrups.length;i++){
   const n=motif.split(String(i)).length-1
   if(n>count){dye=i;count=n}
 }
 const col=syrups[dye]
 c.save()
 c.translate(0,id==='moose'?.92:id==='bunny'?.85:.691)
 c.rotate(-.124)
 c.lineCap='round'
 for(const [w,tone] of [[.317,cocoa],[.242,col]]){
   c.lineWidth=w;c.strokeStyle=tone
   c.beginPath();c.moveTo(-.631,-.017);c.quadraticCurveTo(-.047,.173,.609,-.027);c.stroke()
   c.beginPath();c.moveTo(.19,.106);c.quadraticCurveTo(.339,.182,.433,.33);c.stroke()
 }
 c.fillStyle=sugar
 for(const x of [-.48,-.36])c.fillRect(x,-.075,.058,.226)
 if(motif){
   c.fillStyle=syrups[0]
   c.fillRect(.089,-.133,.378,.378)
   for(let i=0;i<49;i++)if(motif[i]!=='0'){
     c.fillStyle=syrups[+motif[i]]
     c.fillRect(.103+i%7*.05,-.119+(i/7|0)*.05,.052,.052)
   }
 }else{
   c.beginPath();c.fillStyle=gold;c.arc(.279,.044,.113,0,2*PI);c.fill()
   c.beginPath();c.fillStyle=sugar;c.arc(.251,.024,.041,0,2*PI);c.fill()
 }
 c.restore()
}
export function sketch(c,shape,faces,blink=0,look=0,t=0,scarf){
 for(const face of faces){
   c.save();c.translate(face.x,face.z)
   c.scale(face.r,face.r)
   portrait(c,shape.id,blink,look,t)
   if(scarf||shape.id==='pip')knit(c,scarf,shape.id)
   c.restore()
 }
}
export function coaster(c,shape){
 c.save()
 const dark='#0f4e4e',rose='#b5322e'
 c.fillStyle='#fff4d2';c.fillRect(0,0,296,335)
 c.lineWidth=4;c.strokeStyle=dark;c.strokeRect(9,9,278,317)
 c.fillStyle=rose
 c.beginPath();c.arc(148,146,120,0,PI*2);c.fill()
 c.fillStyle='#81342a'
 c.beginPath();c.arc(148,146,110,0,PI*2);c.fill()
 for(let i=0;i<19;i++){
   const a=i*2*PI/19
   c.fillStyle=sugar
   c.beginPath();c.arc(148+115*cos(a),146+115*sin(a),2,0,PI*2);c.fill()
 }
 c.fillStyle=sugar
 for(const i of shape.pair?[-1,1]:[0]){
   c.save()
   c.translate(148+i*48,shape.id==='bunny'?161:146)
   const s=i?44:shape.id==='bunny'?76:78;c.scale(s,s)
   silhouette(c,shape.id);portrait(c,shape.id)
   c.restore()
 }
 c.fillStyle=dark;c.font='italic 900 46px serif';c.textAlign='center'
 c.fillText(shape.name,148,309,248)
 c.restore()
}
