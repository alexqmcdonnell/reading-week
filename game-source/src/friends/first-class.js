// Stationery printed at the campus press. Use the same sheet as the
// outing guide. Even the stamp folds into the nose of the paper plane.
import * as T from '../vendor/three.module.js'
import {sculpt} from '../life/plumage.js'
const {cos,sin,PI,min,max}=Math
const cream='#fcf0c8',claret='#ab3425',blue='#184e70',spruce='#10483d',gold='#f4b72e',ink='#192e39'
const tau=PI*2
function disk(c,x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function text(c,t,x,y,font,col,width,align='left'){
  c.font=font;c.textAlign=align;c.fillStyle=col;c.fillText(t,x,y,width)
}
function curve(c,pts,color,weight,fill=false){
  c.beginPath();c.moveTo(...pts[0])
  for(const p of pts.slice(1)){
    if(p.length===6)c.bezierCurveTo(...p)
    else c.lineTo(...p)
  }
  if(fill){c.fillStyle=color;c.closePath();c.fill()}
  else{c.strokeStyle=color;c.lineWidth=weight;c.stroke()}
}
function plum(c,id){
  c.save();c.strokeStyle=spruce;c.lineWidth=8
  const line=(pts,w=8,col=spruce)=>curve(c,pts,col,w)
  const ring=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
  if(id==='maddie'){
    curve(c,[[0,-31],[-77,-57,-58,33,-20,42],[0,33],[15,42],[64,39,66,-68,0,-31]],claret,0,true)
    line([[1,-28],[4,-49],[18,-61]])
    curve(c,[[-27,-63],[-22,-20,-1,-43,0,-43],[-8,-66,-15,-63,-27,-63]],spruce,0,true)
    line([[-38,-6],[-35,-16]],6,cream)
  }else if(id==='pete'){
    curve(c,[[-61,6],[-24,-37,18,-37,42,0],[62,-21],[58,24],[41,7],[19,36,-22,41,-61,6]],blue,0,true)
    disk(c,-36,3,5,cream)
    line([[-7,-11],[14,4],[-3,14]],5,cream)
    line([[-48,39],[17,39]],4)
  }else if(id==='aicha'){
    ring(-37,14,23);ring(39,14,23)
    line([[-37,14],[2,14],[-13,-19],[-37,14]],6)
    line([[-13,-19],[26,-22],[39,14]],6)
    line([[-18,-19],[-23,-30],[-35,-30]],6)
    line([[26,-22],[20,-39],[37,-39]],6)
  }else if(id==='ezra'){
    c.fillStyle=spruce;c.fillRect(-52,-24,104,62);c.fillRect(-29,-36,30,16)
    disk(c,-6,6,24,cream);disk(c,-6,6,18,blue);disk(c,-12,0,5,cream)
    c.fillStyle=cream;c.fillRect(29,-14,14,9)
  }else if(id==='nell'){
    disk(c,0,0,49,ink);disk(c,0,0,20,claret);disk(c,0,0,6,gold)
    for(let i=0;i<4;i++)line([[-13-i*4,-36+i*2],[-24-i*4,-31+i*4]],3,cream)
  }else{
    line([[-33,21],[-33,-38],[31,-48],[31,9]],9)
    line([[-33,-24],[31,-34]],8)
    disk(c,-44,27,16,spruce);disk(c,20,15,16,spruce)
    line([[41,-41],[51,-54]],5,claret)
  }
  c.restore()
}
function stamp(c,id){
  c.save()
  c.translate(843,106);c.rotate(.127)
  c.fillStyle=cream;c.fillRect(-89,-69,178,138)
  for(let i=-4;i<=4;i++){
    for(const y of [-73,73])disk(c,i*20,y,8,cream)
  }
  c.fillStyle=claret;c.fillRect(-83,-63,166,126)
  c.fillStyle=gold;c.fillRect(-77,-57,154,114)
  c.scale(.848,.848);plum(c,id)
  c.restore()
}
function seal(c,day){
  c.save()
  c.translate(735,108);c.rotate(-.201);c.globalAlpha=.84
  c.strokeStyle=ink;c.lineWidth=3
  for(const r of [59,52]){
    c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
  }
  text(c,'OCT',0,-19,'bold 28px Graduate,Georgia,serif',ink,68,'center')
  text(c,'DAY '+day,0,13,'bold 25px sans-serif',ink,88,'center')
  text(c,'ONT.',0,39,'bold 22px serif',ink,59,'center')
  for(const y of [-14,0,14])curve(c,[[53,y],[90,y-21,128,y+19,172,y]],ink,2)
  c.restore()
}
function lines(c,body,width){
  const out=[]
  let row=''
  for(const word of body.split(' ')){
    const next=(row?row+' ':'')+word
    if(row&&c.measureText(next).width>width){out.push(row);row=word}
    else row=next
  }
  out.push(row)
  return out
}
export function inkLetter(map,card,photo,index,number){
  const {q,station,request,opening,day}=card
  const page=map.image,c=page.getContext('2d')
  c.save()
  c.setTransform(page.width/1024,0,0,page.height/768,0,0)
  c.lineCap='round';c.lineJoin='round';c.textBaseline='alphabetic'
  c.fillStyle=cream;c.fillRect(0,0,1024,768)
  for(let i=-14;i<19;i++){
    c.fillStyle=i%2===0?claret:blue
    const x=i*76
    c.beginPath();c.moveTo(x,0);c.lineTo(x+49,0);c.lineTo(x+816,768);c.lineTo(x+768,768);c.fill()
  }
  c.fillStyle=cream;c.fillRect(19,19,986,730)
  c.strokeStyle=q.info.colour;c.lineWidth=3;c.strokeRect(29,28,966,712)
  text(c,'B E L L W E T H E R',61,83,'bold 38px Graduate,Georgia,serif',q.info.colour,443)
  text(c,'College Post',55,163,'89px Yellowtail,Georgia,serif',ink,518)
  stamp(c,q.id);seal(c,day)
  c.save();c.translate(81,223);c.rotate(-.077)
  c.fillStyle='#bca477';c.fillRect(5,7,303,353)
  c.fillStyle='#fff9e7';c.fillRect(0,0,303,353)
  c.fillStyle=q.info.colour;c.fillRect(15,15,273,270)
  disk(c,148,163,119,gold)
  if(photo)c.drawImage(photo,12,11,279,275)
  else{c.save();c.translate(156,158);c.scale(1.61,1.61);plum(c,q.id);c.restore()}
  text(c,q.n.name,152,326,'bold 37px Graduate,Georgia,serif',ink,275,'center')
  c.translate(149,-1);c.rotate(.189)
  c.fillStyle='#daa73c99';c.fillRect(-68,-18,136,41)
  c.restore()
  const left=433,w=506
  const label=station.place
  text(c,label,left,247,'bold 51px Graduate,Georgia,serif',q.info.colour,w)
  c.strokeStyle='#90a6a193';c.lineWidth=2
  for(let j=0;j<5;j++){c.beginPath();c.moveTo(left,328+51*j);c.lineTo(952,328+51*j);c.stroke()}
  let rows
  for(let size=46;size>=32;size--){
    c.font='italic '+size+'px Georgia,serif'
    rows=lines(c,opening+' '+request,w)
    if(rows.length<=5)break
  }
  for(let i=0;i<rows.length;i++)text(c,rows[i],left,319+i*51,c.font,ink,w)
  text(c,q.n.name.split(' ')[0],862,614,'84px Yellowtail,Georgia,serif',blue,270,'center')
  c.fillStyle=q.info.colour;c.fillRect(56,642,911,72)
  text(c,station.title,84,692,'bold 44px Graduate,serif',cream,633)
  if(number>1)text(c,'‹  '+(index+1)+' / '+number+'  ›',875,691,'bold 43px Barlow,sans-serif',cream,156,'center')
  else{
    c.strokeStyle=cream
    for(let j=0;j<3;j++)curve(c,[[823,666+j*12],[852,654+j*12,904,681+j*12,941,665+j*12]],cream,3)
  }
  c.restore()
  map.needsUpdate=true
}

// An airmail edge is visible in the slots of the red pillar boxes and
// under the hook of every telephone that has a number for the sender.
export function envelope(){
  const {box,oval,finish}=sculpt()
  const navy=0x174c6d,red=0xb32d1c,cream=0xffefce
  box(0xba9663,0,.118,.001,.397,.249,.023)
  box(cream,0,.123,0,.389,.241,.026)
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      box(i%2?navy:red,-.165+i*.036,.227,side*.014,.024,.016,.002,0,0,.34)
      box(i%2?red:navy,-.165+i*.036,.019,side*.014,.024,.016,.002,0,0,.34)
    }
    box(navy,-.086,.154,.015*side,.052,.187,.003,0,0,1.023)
    for(const x of [-.082,.082])box(0x956952,x,.166,.017*side,.009,.205,.003,0,0,x<0?-.989:.989)
    oval(red,0,.109,side*.019,.043,.043,.011,0,0,0,12)
    oval(0xfaca58,0,.109,side*.029,.019,.019,.004)
  }
  const geo=finish(),mat=new T.MeshStandardMaterial({vertexColors:true})
  function at(g,s){
    const mesh=new T.Mesh(geo,mat)
    mesh.name='First class • '+s.name
    const a=s.yaw||0
    mesh.position.set(s.x+.337*sin(a),s.y+1.075,s.z-.337*cos(a))
    mesh.rotation.order='YXZ'
    mesh.rotation.y=-a
    mesh.rotation.z=.083
    mesh.visible=false
    g.scene.add(mesh)
    return mesh
  }
  return {at}
}
