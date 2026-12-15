// The Finch House listening library, Bellwether 1968.
// Open the hinged box from the room. Put something on, leave it
// playing, and take a book back to the window.
import {acetate,side} from '../jubilee/song.js'
import {jacket} from '../jubilee/jacket.js'
import {uncover} from '../worklight.js'
import * as T from '../vendor/three.module.js'
import {Sculpt} from '../actors/sculpt.js'
import {rng,smooth,mix,clamp} from '../shore.js'
import {loon} from '../insignia.js'
import {printSleeve} from '../music/sleeves.js'
import {sideTimes} from '../radio.js'
const {PI,sin,cos,min,max,floor,round,abs,hypot,exp}=Math
const TAU=PI*2
const field={
 fm:{title:'Radio Days',rows:[9,41,5,2],bank:[2,1,0,2],seed:0x452831,
   hook:[4,0,4,2,3,2,5,2,4,3,0,5]},
 mugs:{title:'Double Double',rows:[43,17,9,1],bank:[0,0,2,0],seed:0x15886b,
   hook:[0,4,2,1,2,0,3,5,4,2,4,2]},
 discs:{title:'Sweater Weather',rows:[21,9,54,8],bank:[1,1,1,1],seed:0x800239,
   hook:[4,2,7,5,4,5,2,1,0,2,1,2]}
}
const evening={id:'sunset',title:'Autumn Sunset',artist:'Jason Shaw',kind:'song',hue:'#d85b2a',length:96.37}
const morning={id:'travel',title:'Travel Light',artist:'Jason Shaw',kind:'song',hue:'#367d84',length:113.15}
const receiver={id:'local',title:'Radio Loon',artist:'89.1 FM · Live on campus',kind:'radio',hue:'#c03e2f'}
const steps={id:'steps',kind:'suite',title:'The Walk Home',artist:'Finch House Strings',hue:'#a93437'}
function notebook(g){
 const p=g.profile,r=p.records?.['music.single']
 if(typeof r==='string'&&/^[1-4]{4,8}$/.test(r))return r.split('').map(n=>[55,59,62,67][Number(n)-1])
 const q=p.notes?.single
 if(Array.isArray(q)&&q.length>=5&&q.length<=12&&q.every(n=>Number.isInteger(n)&&n>=0&&n<=7))
   return q.map(n=>[60,62,64,65,67,69,71,72][n])
}
// A friend sometimes brings a record down the hall. The same sleeve
// stays in the crate until midnight, including after a save and reload.
// While the visitor is here there is an empty part for them to play.
function lender(g){
 const q=g.profile.life?.visits
 return q?.day===g.day&&(q?.who==='nell'||q?.who==='maddie')?q.who:null
}
function duet(g,who){
 const string=who==='nell'
 const notes=notebook(g)
 const keys=[0,2,4,7]
 const hook=notes?notes.map(n=>{
   const i=[55,59,62,67].indexOf(n)
   if(i>=0&&g.profile.records['music.single'])return keys[i]
   return max(0,[60,62,64,65,67,69,71,72].indexOf(n))
 }):string?[4,2,0,4,7,5,4,1,2,5,4,2]:[0,2,4,0,5,4,7,4,2,1,4,2]
 const band=string?{rows:[21,9,32,0],bank:[0,0,1,0]}:{rows:[43,9,36,0],bank:[1,0,2,0]}
 const name=string?'Nell':'Maddie',title=string?'Thin Walls':'Extra Tart'
 return {id:'loan-'+who,artist:name+'  •  Due at midnight',hue:string?'#2f7368':'#b73b28',
    title,kind:'cut',who,borrowed:!!notes,name,chart:{...band,title,hook}}
}
function crate(g){
 const d=g.profile.discovered||{},paper=notebook(g)
 const record=g.broadcast?.cuts?.current?.()
 const items=[evening,receiver,morning,steps]
 if(record)items.unshift({id:'own',kind:'cut',artist:'Your pressing',title:record.title,hue:'#ad343b',chart:record})
 if(paper)items.push({id:'duet',kind:'tape',artist:'Your recording',title:'In Your Hand',hue:'#196b6b',notes:paper})
 if(d.archives)items.push({id:'window',kind:'suite',title:'Yellow Slicker',artist:'Wren Library',hue:'#c35422'})
 if(d.boathouse)items.push({id:'lake',kind:'suite',title:'Feather Wake',artist:'Borrow a Boat',hue:'#0e7480'})
 if(d.lighthouse)items.push({id:'aurora',kind:'suite',title:'Northern Lights',artist:'North Light',hue:'#7d3d70'})
 for(const [id,name] of [['mugs','Mugs & Co.'],['discs','Side B'],['fm','Radio Loon']]){
   if(d[id])items.push({id,kind:'cut',artist:name,title:field[id].title,hue:'#ba3d33',chart:field[id]})
 }
 const special=acetate(g.profile)
 if(special)items.unshift(special)
 const who=lender(g)
 if(who)items.unshift(duet(g,who))
 return items
}
// One brass selector, up to two sides of radio chatter, and the exact
// rests and key strikes of a student pressing. Times use the same bars
// as the live musicians, so an FM set can refer to the player's B-side.
function programme(g,q){
 if(q.kind==='waltz')return side(q.pins)
 const events=[]
 let time=0
 function add(sound,arg={},level=1){events.push({sound,arg,level,time})}
 function instrumental(id){
   const times=sideTimes(id)
   for(let bar=0;bar<times.length;bar++){
     add('roomSide',{sheet:id,bar},1.25)
     time+=times[bar]
   }
   time+=1.16
 }
 function single(chart){
   for(let index=0;index<48;index++){
     add('cutBeat',{chart,index},1.052)
     time+=.25
   }
   time+=1.48
 }
 function tape(notes){
   for(let i=0;i<4;i++){
     for(let n=0;n<notes.length;n++){
       add('roomTape',{note:notes[n],piano:i%2===1,accent:n%3===0})
       time+=i===3?.451:.393
     }
     time+=i===1?1.28:.624
   }
   time+=.883
 }
 if(q.kind==='radio'){
   const now=g.hour??15,wet=(g.weather?.rain||0)>.2
   const light=now>6&&now<20
   const side=wet?'window':now<6||now>20?'aurora':now<12?'lake':'steps'
   add('roomFM',{},.98);time+=2.24
   instrumental(side)
   const press=g.broadcast?.cuts?.current?.()
   single(press||(!light?field.discs:now<13?field.mugs:field.fm))
   const notes=notebook(g)
   if(notes)tape(notes)
   else instrumental(side==='lake'?'steps':'lake')
 }else if(q.kind==='cut')single(q.chart)
 else if(q.kind==='tape')tape(q.notes)
 else if(q.kind==='suite')instrumental(q.id)
 return {events,duration:time}
}

const ivory='#ffefc7',sea='#147074',ink='#162f3b',gold='#ffb82f',red='#bd3828'
function drawSurface(size,draw,h=size){
 const canvas=document.createElement('canvas')
 canvas.width=size;canvas.height=h
 const c=canvas.getContext('2d')
 c.lineJoin='round';c.lineCap='round'
 draw?.(c)
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=2
 return tex
}
let fleck
function paint(c){
 const shape=(pts,col,w=0)=>{
   c.beginPath()
   for(let i=0;i<pts.length;i+=2){
      if(!i)c.moveTo(pts[i],pts[i+1])
      else c.lineTo(pts[i],pts[i+1])
   }
   if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
   else{c.closePath();c.fillStyle=col;c.fill()}
 }
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const disc=(x,y,r,col,width=0)=>{
   c.beginPath();c.arc(x,y,r,0,TAU)
   if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 const text=(s,x,y,w,style,col,align='center')=>{
   c.font=style;c.textBaseline='middle';c.textAlign=align;c.fillStyle=col
   c.fillText(s,x,y,w)
 }
 const sun=(x,y,r,col)=>{
   disc(x,y,r,col)
   for(let j=0;j<7;j++)rect(x-r-1,y+r*(.075+j*.141),2*r+2,1.2+j*.53,'#fff5d045')
 }
 const pine=(x,y,h,col)=>{
   const r=h*.246
   for(let j=0;j<3;j++){
     const d=r*(1-j*.18),b=y-h*(.083+j*.232)
     shape([x-d,b,x,b-h*.453,x+d,b],col)
   }
   rect(x-h*.024,y-h*.161,h*.047,h*.19,col)
 }
 const gull=(x,y,s,col)=>{
   c.beginPath();c.moveTo(x-s,y);c.quadraticCurveTo(x-s*.35,y-3.6,x,y+4.6)
   c.quadraticCurveTo(x+s*.42,y-5.2,x+s,y-3)
   c.strokeStyle=col;c.lineWidth=2.24;c.stroke()
 }
 const speck=(seed,w,h,n)=>{
   if(!fleck){
     fleck=document.createElement('canvas')
     fleck.width=fleck.height=192
     const p=fleck.getContext('2d'),r=rng('Finch paper')
     for(let i=0;i<236;i++){
       p.fillStyle=r()>.43?'#fff9c44a':'#330a171f'
       p.fillRect(r()*192,r()*192,r()*2.31+.86,r()*1.17+.57)
     }
   }
   c.save()
   c.globalAlpha=min(1,.74+n/8000)
   c.fillStyle=c.createPattern(fleck,'repeat')
   c.fillRect(0,0,w,h)
   c.restore()
 }
 return {shape,rect,disc,text,sun,pine,gull,speck}
}

// The collective used the same screen and ink for the physical records
// hanging in town. Two Canadian touring sleeves predate their press.
function cover(c,q){
 if(q.kind==='waltz')return jacket(c,q)
 const w=c.canvas.width
 c.save()
 c.setTransform(w/512,0,0,w/512,0,0)
 if(q.chart&&q.id==='own'){
   c.scale(.8,.8);printSleeve(c,q.chart);c.restore();return
 }
 const {shape,rect,disc,text,sun,pine,gull,speck}=paint(c)
 const R=rng('Vinyl // '+q.id)
 function swimming(x,y,width,right=false){
   c.save();c.translate(x,y);c.scale(right?-width:width,width)
   c.fillStyle=ink
   c.beginPath()
   c.moveTo(-47,-7)
   c.lineTo(-34,-11)
   c.bezierCurveTo(-30,-26,-12,-23,-11,-11)
   c.lineTo(-9,-1)
   c.bezierCurveTo(9,-9,21,4,35,2)
   c.lineTo(43,3)
   c.bezierCurveTo(19,12,-18,15,-24,2)
   c.lineTo(-25,-6);c.fill()
   shape([-25,-4,-12,-7,-11,-4,-22,0],ivory)
   disc(-26,-14,2.14,red)
   for(let i=0;i<14;i++)disc(-6+(i%7)*3.79,1+floor(i/7)*3.11,1.05,ivory)
   shape([-42,11,-27,11],ink,1.32)
   shape([-21,14,15,14],ink,1.71)
   shape([26,10,45,10],ink,1.32)
   c.restore()
 }
 const night=q.id==='aurora',wake=q.id==='lake',travel=q.id==='travel',radio=q.id==='local'
 const a=q.id==='mugs'?'#83452d':q.id==='discs'?'#134851':q.id==='fm'?'#472749':night?'#092944':wake?'#036276':travel?'#b03923':q.id==='steps'?'#8a3341':radio?'#104954':'#cd5127'
 rect(0,0,512,512,ivory)
 rect(11,11,490,490,a)
 c.save();c.beginPath();c.rect(17,17,478,426);c.clip()
 if(night||wake||q.id==='sunset'){
   const tone=night?'#69e1ba':wake?'#86d6b8':'#fa7a2a'
   const grain=c.createLinearGradient(0,158,0,388)
   grain.addColorStop(0,a);grain.addColorStop(.83,tone);grain.addColorStop(1,ivory)
   rect(0,123,512,281,grain)
   sun(night?348:295,282,night?63:122,night?ivory:gold)
   if(night){
     for(let j=0;j<88;j++){
       const x=R()*512,y=R()*293
       disc(x,y,.5+R()*1.9,ivory)
     }
     for(let j=0;j<210;j++){
       const x=j*2.7,y=210+43*cos(x*.022)+12*sin(x*.046)
       rect(x,y-(.54+R()*.51)*116,2.5,110,'#50efaf32')
     }
   }else for(let j=0;j<5;j++)gull(79+R()*163,147+R()*62,8+R()*7,ink)
   const colours=night?['#125777','#114861','#091f35']:wake?['#0f9295','#10666a','#112f40']:['#d14b23','#8d2c23','#31343e']
   for(let j=0;j<3;j++){
     const b=248+j*38,points=[-1,437]
     for(let i=0;i<30;i++){
       const x=18*i
       points.push(x,b+sin(i*.47+j*2.73)*21+R()*3)
     }
     points.push(522,437);shape(points,colours[j])
   }
   rect(0,335,512,133,night||wake?'#087386':'#d45f31')
   for(let j=0;j<43;j++){
     const y=340+R()*92,r=R()*44
     rect(R()*512,y,r,1+R()*4,j%2?'#ffedb65e':'#22143e46')
     if(j<14)rect(234+R()*85,y,r,1+R()*4,'#fff498a7')
   }
   for(let j=0;j<28;j++)pine(R()*154-9,343,34+R()*124,ink)
   for(let j=0;j<14;j++)pine(464+R()*74,368,41+R()*153,ink)
   if(night){
     shape([104,342,119,229,151,229,168,342],ivory)
     rect(112,228,46,12,red);rect(112,195,46,29,ink);rect(118,201,34,18,gold)
     shape([106,195,135,168,165,195],red)
     shape([147,203,518,145,518,226,147,214],'#fff4c466')
     for(let j=0;j<2;j++)rect(125,260+j*39,13,20,ink)
   }else if(wake){
     shape([136,352,190,366,320,366,365,351,330,386,172,386],ink)
     shape([133,348,185,359,325,359,369,347,327,378,174,378],red)
     disc(229,308,16,ink)
     shape([197,358,216,324,239,322,257,359],gold)
     shape([279,305,219,389],ink,6);shape([225,376,202,402,218,410,237,384],ivory)
   }else{
     swimming(264,366,2.78,true)
   }
 }else if(q.id==='mugs'){
   // A double-double at the green counter. The server has put two
   // maple cubes beside it and the steam has taken on a life of its own.
   rect(0,143,512,320,'#e89548')
   for(let i=0;i<16;i++)shape([237,313,29+i*72,132,62+i*72,132],'#faba5d')
   rect(0,338,512,141,sea)
   for(let j=0;j<8;j++)for(let i=0;i<15;i++)
     if((i+j)%2===0)rect(i*44-20,j*21+338,44,21,'#2c8f86')
   const oval=(x,y,a,b,col)=>{c.save();c.translate(x,y);c.scale(a,b);disc(0,0,1,col);c.restore()}
   oval(245,387,171,37,ink);oval(228,375,164,31,ivory)
   oval(228,375,151,24,gold);oval(228,377,142,20,ivory)
   disc(338,310,49,ink,32);disc(338,308,51,ivory,19)
   shape([104,251,346,251,333,343,305,376,268,384,176,384,138,370,115,334],ink)
   shape([109,251,342,251,330,342,301,370,263,377,176,377,145,364,120,332],ivory)
   oval(225,253,122,26,ink);oval(225,249,119,24,ivory)
   oval(225,251,107,19,'#53251f');oval(239,251,87,11,'#a85d3d')
   oval(240,248,63,7,'#623025');oval(213,249,27,3,ivory)
   loon(c,226,329,1.52,sea)
   for(const x of [194,248]){
     c.beginPath();c.moveTo(x,249)
     c.bezierCurveTo(x+36,216,x-39,205,x+14,170)
     c.bezierCurveTo(x+1,207,x+60,223,x,249)
     c.fillStyle=ivory;c.fill()
   }
   for(const [x,y] of [[368,391],[412,375]]){
     shape([x,y,x+31,y,x+41,y-37,x+21,y-43,x,y-33],red)
     rect(x,y-32,30,32,ivory)
     shape([x,y-32,x+16,y-43,x+42,y-42,x+30,y-32],gold)
   }
 }else if(q.id==='discs'){
   // A letter sweater on the back of a chair at Side B.
   rect(0,150,512,304,'#e4a145')
   for(let j=0;j<8;j++)rect(0,161+j*39,512,8,ivory)
   c.save();c.translate(250,311);c.rotate(-.068)
   const coat=[-61,-126,-134,-109,-225,31,-163,77,-111,-4,-107,106,107,106,111,-4,163,77,225,31,134,-109,61,-126]
   shape(coat,ink,17);shape(coat,'#b0332d')
   for(let i=-8;i<9;i++)rect(11*i,-107,3,195,'#ed5b403e')
   rect(-106,72,212,11,ivory);rect(-106,90,212,9,sea)
   for(const s of [-1,1]){
     for(let i=0;i<2;i++)shape([s*(171-i*11),56-i*17,s*(210-i*11),19-i*17],i?ivory:sea,11)
     for(let j=-3;j<=3;j++){
       const x=28*j,y=s*55
       shape([x,y-11,x+10,y,x,y+11,x-10,y],gold)
       disc(x,y,4,red)
     }
   }
   c.fillStyle=ink;c.beginPath();c.arc(0,-123,54,0,PI);c.fill()
   c.lineWidth=11;c.strokeStyle=ivory;c.stroke()
   text('B',2,2,82,'79px Graduate,serif',ivory)
   c.restore()
 }else if(q.id==='fm'){
   // Lamp-lit faces in the studio windows, the tower still on the air.
   const shade=c.createLinearGradient(0,147,0,423)
   shade.addColorStop(0,a);shade.addColorStop(1,'#fd754b')
   rect(0,124,512,320,shade)
   for(let j=0;j<68;j++)disc(26+R()*461,145+R()*206,.54+R()*1.73,ivory)
   sun(373,274,61,gold)
   for(let i=1;i<4;i++)disc(236,246,36+i*35,'#fbd095',3.9)
   shape([0,406,92,367,219,414,396,301,538,368,535,466,0,456],'#3b2b4e')
   for(let j=0;j<16;j++)pine(j*32,452,41+R()*89,ink)
   rect(286,372,118,65,ink)
   shape([272,375,307,344,401,344,421,375],ink)
   for(let j=0;j<6;j++)rect(291+19*j,385,11,26,j===4?gold:'#fc6935')
   shape([176,445,236,221,292,445],ink,12)
   for(let j=0;j<6;j++){
     const x=8+7.4*j,y=261+31*j
     shape([236-x,y,236+x,y,228-x,y+31,243+x,y+31],ink,6)
   }
   shape([236,251,236,156],ivory,7);disc(236,159,13,red);disc(236,159,6,ivory)
   disc(236,246,19,ink);disc(236,246,12,gold)
 }else if(q.who==='maddie'){
   rect(0,138,512,315,'#f0a448')
   for(let i=0;i<10;i++){
     rect(i*59,138,29,320,'#af272832')
     rect(0,i*59+138,512,29,'#b7282a45')
   }
   disc(247,298,147,sea);disc(239,284,148,ivory)
   disc(239,284,138,sea,5);disc(239,284,125,red,2)
   function tart(x,y,r){
     c.save();c.translate(x,y);c.scale(r,r)
     const pts=[]
     for(let i=0;i<20;i++){
       const a=TAU*i/20,b=i%2?92:74
       pts.push(b*cos(a),b*sin(a))
     }
     disc(7,7,80,'#ae5523');shape(pts,'#df7e29')
     disc(0,0,64,'#874028');disc(0,0,57,'#612514')
     for(let i=0;i<19;i++){
       const a=R()*TAU,b=R()*54
       disc(b*cos(a),b*sin(a),1+R()*5,i%2?'#d2712a':'#331c13')
     }
     c.restore()
   }
   tart(204,233,.811);tart(298,289,.911);tart(183,337,.721)
   c.save();c.translate(412,274);c.rotate(.11)
   rect(0,-79,16,234,ink)
   for(let i=-2;i<=2;i++)rect(3+i*9,-95,8,66,ink)
   c.restore()
 }else if(q.who==='nell'){
   rect(0,127,512,315,'#22464a')
   for(let i=0;i<23;i++)rect(i*24,127,12,315,'#30716c')
   c.save();c.translate(204,342);c.rotate(-.534)
   disc(-64,0,109,ink);disc(66,0,83,ink)
   disc(-68,-9,109,gold);disc(63,-9,87,gold)
   disc(32,-9,53,red);disc(32,-9,43,ink)
   rect(87,-31,197,43,'#52352b')
   for(let i=0;i<9;i++)rect(93+i*22,-31,3,43,ivory)
   rect(278,-39,73,61,red)
   rect(-94,-53,24,85,ink)
   for(let i=0;i<6;i++)rect(-84,-24+i*6,398,1.8,ivory)
   c.restore()
   for(let i=0;i<3;i++)gull(88+i*49,178+i*4,13,gold)
 }else if(travel){
   for(let i=0;i<7;i++){
     const z=i*24
     shape([-22,414-z,522,204-z,522,227-z,-22,437-z],['#6cb5a7',ivory,ink,sea,red,gold,'#eb6245'][i])
   }
   sun(341,255,117,gold)
   shape([-5,237,240,382,439,248,538,349,538,510,0,510],sea)
   for(let i=0;i<18;i++)pine(i*26,442,39+R()*83,ink)
   c.save();c.translate(249,343);c.rotate(-.13)
   for(const x of [-98,98]){
     disc(x,0,69,ivory);disc(x,0,58,ink);disc(x,0,50,'#84bdb4')
     for(let j=0;j<22;j++)shape([x,0,x+51*cos(j*TAU/22),51*sin(j*TAU/22)],ivory,1)
     disc(x,0,7,ink)
   }
   shape([-98,0,-33,-85,0,4,-98,0],red,9)
   shape([0,4,69,-82,-33,-85],red,9)
   shape([98,0,60,-109,81,-111],red,9)
   shape([-59,-90,-14,-95],ink,12)
   disc(0,4,15,ivory);disc(0,4,8,ink)
   shape([-22,-126,36,-147,72,-110,22,-101,-14,-89,-45,-94],ink)
   shape([-32,-107,13,-172,41,-153,0,-100],ivory)
   shape([-9,-95,29,-66,14,-8],ink,19)
   shape([11,-10,37,-9],red,11)
   disc(24,-182,20,ink);disc(21,-195,18,red);rect(-2,-195,44,8,ivory)
   shape([-6,-161,-48,-176,-73,-154,-155,-178,-95,-137,-47,-154],red)
   c.restore()
 }else if(radio){
   for(let j=0;j<19;j++){
     const u=j*TAU/19,v=u+.132
     shape([252,329,252+500*cos(u),329+500*sin(u),252+500*cos(v),329+500*sin(v)],'#80cebc31')
   }
   for(let j=0;j<5;j++)disc(250,287,99+24*j,j%2?'#7db99a':'#e7c45c',2.5)
   disc(250,287,113,'#f49428')
   for(let j=0;j<4;j++)rect(58,375+j*15,412,7,ivory)
   swimming(250,313,3.91)
   for(let j=0;j<3;j++)gull(372+j*24,218-j*26,12,ivory)
 }else if(q.id==='window'){
   for(let i=0;i<101;i++){
     const x=R()*513,y=R()*459
     shape([x,y,x-13,y+31],ivory,1.5)
   }
   rect(125,176,244,291,ink)
   for(let j=0;j<2;j++)for(let i=0;i<2;i++)rect(139+i*113,189+j*109,100,98,gold)
   c.fillStyle=sea;c.beginPath();c.arc(250,337,149,PI,TAU);c.fill()
   for(const dx of [-97,0,97])disc(250+dx,344,27,ink)
   shape([250,176,250,390,262,405,285,405,294,390],ivory,8)
 }else{
   const tape=q.id==='duet'
   const hue=tape?'#cba97b':'#f3b154'
   rect(0,155,512,315,hue)
   disc(253,333,177,tape?'#ef7042':red)
   if(tape){
     rect(70,203,374,215,ink);rect(83,212,348,137,ivory)
     for(let i=0;i<5;i++)rect(81,215+i*10,348,7,[red,'#e89222',gold,sea,ink][i])
     for(let i=0;i<2;i++)for(let j=0;j<3;j++)disc(153+i*197,310,39-j*11,[ink,hue,sea][j])
     shape([127,410,158,366,355,366,388,410],sea)
   }else{
     shape([0,433,204,163,412,448],ink)
     shape([164,435,367,193,510,402,512,448],sea)
     for(let j=0;j<21;j++)pine(j*29,460,50+R()*111,ink)
     shape([135,462,191,398,277,384,293,344,255,304,324,352,283,416,208,436,203,455],ivory)
   }
 }
 c.restore()
 c.save();c.translate(254,111);c.rotate(-.075)
 text(q.title,2,4,425,'103px Yellowtail,cursive',ink)
 text(q.title,-3,-3,425,'103px Yellowtail,cursive',ivory);c.restore()
 text(q.artist.toUpperCase(),257,473,330,'bold 25px Barlow,sans-serif',ivory)
 text(radio?'FM':'33',45,473,42,'23px Graduate,serif',gold)
 text('ST',466,473,41,'22px Graduate,serif',gold)
 rect(11,176,16,96,'#fffed48a')
 if(q.who){
   c.save();c.translate(409,396);c.rotate(-.155)
   rect(-71,-31,142,56,ivory)
   text('From  '+q.name,0,-6,131,'32px Yellowtail,cursive',ink)
   c.restore()
 }
 speck('Sleeve '+q.id,512,512,950)
 c.restore()
}

function grille(c){
 const {rect,shape,disc,text,speck}=paint(c),R=rng(734)
 rect(0,0,512,288,'#371c20')
 const tile=document.createElement('canvas')
 tile.width=56;tile.height=48
 const pass=tile.getContext('2d')
 for(let j=0;j<8;j++)for(let i=-1;i<9;i++){
   const x=i*7+3.5*(j%2)
   pass.fillStyle=R()<.6?'#ae6735':'#d1904b'
   pass.fillRect(x,j*6,5.4,2.6)
   pass.fillStyle='#efbf7852';pass.fillRect(x,j*6,2.7,1.2)
 }
 c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,512,288)
 for(let j=0;j<10;j++)rect(j*56,0,2,288,'#4221166d')
 rect(36,26,119,53,ink)
 text('Finch',96,51,98,'43px Yellowtail,cursive',gold)
 rect(37,76,117,2,gold);speck(971,512,288,526)
}
function scaleFace(c){
 const {shape,rect,disc,text,speck}=paint(c)
 rect(0,0,768,288,'#f3d28a')
 rect(6,6,756,276,ink)
 rect(11,11,746,266,'#16484b')
 for(let i=0;i<64;i++)rect(11,13+i*4,746,1,'#21c68923')
 text('FINCH HOUSE',171,42,213,'33px Graduate, serif',ivory)
 text('Student Loan',404,43,175,'38px Yellowtail,cursive',gold)
 text('1968   •   STEREO',608,45,177,'bold 23px Barlow,sans-serif',ivory)
 for(let j=0;j<2;j++){
   for(let i=0;i<81;i++){
     const x=93+7.2*i
     rect(x,92+j*55,i%10?1.6:2.8,i%5?7:21,j?ivory:gold)
     if(i%10===0)text(String(j?55+i*1.2:88+i*.25),x,126+j*55,45,'bold 19px Barlow,sans-serif',ivory)
   }
   text(j?'AM':'FM',46,106+j*54,45,'22px Graduate,serif',j?ivory:gold)
 }
 // Frequency painted on the studio door. The needle actually lands here.
 shape([116,78,134,78,125,95],red)
 shape([44,77,731,77],gold,2)
 shape([44,207,731,207],gold,2)
 text('B E L L W E T H E R',388,242,319,'30px Graduate,serif',ivory)
 for(let j=0;j<5;j++)for(const x of [145,617])rect(x+j*11,231,5,20,gold)
 speck(673,768,288,920)
}
function pressing(c,q){
 const {shape,rect,disc,text,speck}=paint(c)
 const n=c.canvas.width
 c.save()
 c.setTransform(n/512,0,0,n/512,0,0)
 rect(0,0,512,512,'#101324')
 for(let i=246;i>=79;i-=3){
   disc(256,256,i,i%6===0?'#1b2636':'#384953',i%4?1.5:2.07)
 }
 for(let j=0;j<7;j++){
   c.beginPath();c.arc(256,256,229-j*19,remainder(j),remainder(j)+.567)
   c.strokeStyle='#c5fff426';c.lineWidth=6;c.stroke()
 }
 function remainder(j){return -.72-.066*j}
 disc(256,256,86,ivory)
 disc(256,256,80,q?.hue||'#be3429')
 disc(256,256,74,ivory,1.5)
 text('FINCH  •  HOUSE',256,202,105,'bold 13px Graduate,serif',ivory)
 loon(c,256,226,.43,ivory)
 text(q?.title||'Bellwether',256,282,121,'bold 19px Barlow,sans-serif',ivory)
 text('SIDE A',256,303,55,'bold 13px Graduate,serif',ivory)
 disc(256,256,11,ivory);disc(256,256,6,ink)
 speck(281,512,512,1644);c.restore()
}
function flag(c){
 const {shape,rect,disc,text,speck}=paint(c)
 rect(0,0,768,214,'#f5d895')
 rect(9,9,750,196,'#922326')
 rect(18,18,732,178,'#ac2a29')
 for(let j=0;j<9;j++){
   shape([0,29+j*19,768,76+j*11],j%2?'#8f212539':'#e6502146',4.5)
 }
 loon(c,124,104,1.68,ink)
 text('Finch House',449,89,455,'106px Yellowtail,cursive',ivory)
 text('L E N D I N G   L I B R A R Y',443,166,471,'27px Graduate,serif',gold)
 speck(868,768,214,1497)
}
// Fine, waxed striations across stained wood. A few of the marks
// remain visible through the enamel on the lid. The little goldfinch
// and its tonearm came out of the same shop.
function veneer(c){
 const r=rng('Cabinetmakers of Fort William 1968')
 c.fillStyle='#fffaf3';c.fillRect(0,0,256,128)
 for(let i=0;i<88;i++){
   const y=i*1.483,bend=(r()-.5)*5
   const x=r()*256,skip=i%4===0
   c.beginPath()
   if(skip){
     c.moveTo(x,y)
     c.quadraticCurveTo(x+12,y-.13*bend,x+28+r()*38,y+.421*bend)
   }else{
     c.moveTo(-.5,y)
     c.bezierCurveTo(73,y+bend,166,y-bend,256.5,y)
   }
   c.strokeStyle=i%5?'#b59072':'#6e4c43'
   c.globalAlpha=.079+r()*.213
   c.lineWidth=.237+r()*(i%5?.89:.416);c.stroke()
 }
 c.globalAlpha=.329
 c.fillStyle='#fffdef'
 for(let i=0;i<489;i++)c.fillRect(r()*256,r()*128,.47+4.36*r(),.627)
 c.globalAlpha=1
}
function* cabinet(g,root){
 const lite=g.quality===0
 const colours={oak:0xab5928,edge:0x713519,dark:0x331a20,honey:0xe39743,glow:0xffbd41,cream:0xf8dac0,metal:0xdf9231,enamel:0x126362,sea:0x207f7b,ink:0x10212d,red:0xc53925}
 const {oak,edge,dark,honey,glow,cream,metal,enamel,sea,ink:midnight,red:cherry}=colours
 const oil=drawSurface(256,veneer,128)
 oil.wrapS=oil.wrapT=T.RepeatWrapping
 oil.repeat.set(.143,.281)
 const warm=new T.MeshLambertMaterial({map:oil,vertexColors:true,emissive:0x3a2012,emissiveIntensity:.373})
 const glowPaint=new T.MeshBasicMaterial({vertexColors:true})
 const board=new Sculpt()
 function blob(part,parent=root,lit=false){
   const geo=part.finish()
   for(const key of ['skinIndex','skinWeight'])geo.deleteAttribute(key)
   const m=new T.Mesh(geo,lit?glowPaint:warm)
   parent.add(m)
   return m
 }
 function paper(parent,width,height,texture,x,y,z){
   const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false})
   const m=new T.Mesh(new T.PlaneGeometry(width,height),mat)
   m.position.set(x,y,z);parent.add(m)
   return m
 }
 const bar=(x,y,z,w,h,d,f,r=.006,n=12)=>board.block(x,y,z,w,h,d,f,r,n,11)
 const line=(a,b,r,f,s=r,n=8)=>board.rod(a,b,r,f,n,s,true)
 const button=(x,y,z,r,f)=>line([x,y,z],[x,y,z+.028],r,f,r*.98,14)
 // A raised chest of 45s, thin brass-capped legs, cane grille, real
 // shelf edges and paper spines in the shadow of its overhanging top.
 for(const x of [-.914,.914])for(const z of [-.233,.233]){
   const foot=x*1.032
   line([foot,.021,z],[x,.214,z],.021,edge,.044)
   line([foot,.012,z],[foot,.054,z],.026,metal,.025)
 }
 bar(0,.556,0,2.111,.717,.638,dark,.021)
 bar(0,.206,0,2.14,.062,.662,oak)
 bar(0,.873,0,2.185,.078,.698,honey,.018)
 bar(0,.917,0,2.167,.026,.695,oak,.007)
 for(const x of [-1.035,1.035,-.028])bar(x,.539,.312,.069,.632,.063,honey)
 bar(-.535,.537,.336,.931,.56,.032,metal)
 paper(root,.904,.527,drawSurface(512,grille,288),-.535,.536,.355)
 yield
 const rand=rng('The music room before exams')
 const bound=[cream,midnight,cherry,enamel,honey,cream,sea,edge,glow]
 for(let i=0;i<31;i++){
   const x=.045+i*.031,h=.346+rand()*.151
   const colour=bound[floor(rand()*bound.length)]
   bar(x,.245+h*.5,.335,.026,h,.057,colour,.002,8)
   if(i%3===0)bar(x,.262+h*.612,.367,.017,.032,.003,glow,.001,8)
 }
 bar(.498,.259,.354,.975,.07,.036,edge)
 bar(.498,.796,.354,.975,.052,.039,oak)
 bar(.49,.788,.376,.126,.042,.008,glow)
 for(const x of [-.95,.947])button(x,.87,.347,.006,metal)
 yield
 // Moss green portable set. Radio behind the lid, platter in the base.
 bar(-.529,.979,.021,.972,.116,.571,enamel,.021,16)
 bar(-.529,1.038,.021,.967,.021,.561,metal)
 bar(-.529,1.056,.021,.943,.027,.555,cream)
 bar(-.529,1.074,.021,.919,.017,.536,dark)
 bar(-.53,1.37,-.228,.97,.654,.096,sea,.019,16)
 bar(-.53,1.377,-.172,.931,.602,.021,metal,.013)
 bar(-.53,1.377,-.156,.913,.582,.021,honey)
 bar(-.53,1.392,-.139,.86,.35,.025,edge)
 const glass=paper(root,.842,.322,drawSurface(768,scaleFace,288),-.53,1.393,-.123)
 yield
 for(const s of [-1,1]){
   button(-.529+s*.348,1.165,-.151,.043,midnight)
   button(-.529+s*.348,1.166,-.123,.034,metal)
   bar(-.529+s*.348,1.181,-.091,.004,.023,.004,cream)
   bar(-.529+s*.346,1.608,-.141,.111,.013,.01,metal)
   button(-.529+s*.374,.988,.302,.023,glow)
   bar(-.529+s*.379,.986,.325,.03,.06,.017,metal)
 }
 for(let i=0;i<7;i++){
   const x=-.653+.0412*i
   bar(x,1.162,-.127,.033,.046,.038,i===0?cherry:cream,.005,8)
   bar(x,1.159,-.103,.015,.007,.008,dark,.002,8)
 }
 bar(-.532,1.612,-.141,.44,.015,.008,enamel)
 bar(-.536,.977,.331,.298,.026,.035,edge)
 for(const x of [-.657,-.417])button(x,.978,.328,.014,glow)
 const dx=-.625,dz=.056
 function flange(y,h,r,col){board.section(dx,y,dz,col,[[0,0],[0,r],[h,r],[h,0]],44,2)}
 flange(1.078,.022,.203,midnight)
 flange(1.098,.006,.197,glow)
 flange(1.103,.009,.194,midnight)
 line([dx,1.111,dz],[dx,1.143,dz],.009,glow,.006,10)
 // Right-hand changer. The stylus settles into successively inner cuts.
 const pivot={x:-.346,y:1.12,z:-.048}
 line([pivot.x,1.074,pivot.z],[pivot.x,1.148,pivot.z],.035,metal,.031,12)
 button(-.254,1.088,.204,.012,cherry)
 for(let i=0;i<3;i++){
   const x=-.232+i*.041
   line([x,1.072,.162],[x,1.1,.162],.015,i?cream:cherry,.014)
 }
 bar(-.191,1.093,.052,.124,.015,.068,metal)
 bar(-.191,1.103,.052,.114,.009,.06,0xffde99)
 bar(-.191,1.11,.051,.05,.004,.009,dark)
 yield
 // Divided browser. The two smaller jackets stand behind the chosen one.
 bar(.512,.963,-.006,1.014,.062,.529,edge)
 bar(.512,1.047,.219,1.037,.111,.053,oak)
 bar(.512,1.108,.219,1.051,.016,.058,honey)
 bar(.512,1.028,.25,.371,.062,.013,metal)
 bar(.512,1.027,.261,.332,.044,.013,edge)
 paper(root,.312,.041,drawSurface(288,c=>{
   const {rect,text}=paint(c);rect(0,0,288,38,'#522625')
   text('R E C O R D   C L U B',144,20,253,'23px Graduate,serif',ivory)
 },38),.512,1.028,.27)
 for(const x of [.017,1.005])bar(x,1.025,-.02,.043,.14,.536,honey)
 for(let i=0;i<8;i++)bar(.068+i*.128,1.023,.249,.033,.022,.006,glow,.002,8)
 bar(.51,1.178,-.235,1.022,.39,.042,oak)
 for(let i=0;i<17;i++)bar(.076+i*.054,1.22,-.196,.043,.461,.04,bound[floor(rand()*bound.length)],.003,8)
 yield
 // Stitched pennant, repaired corners and two fasteners keep it up.
 const post=.223
 const curtain=paper(root,1.438,.388,drawSurface(768,flag,214),post,2.016,-.307)
 curtain.rotation.z=.018
 for(const x of [-.725,.731])bar(x+post,2.017,-.317,.023,.424,.034,oak)
 for(const x of [-.696,.702])for(const y of [1.871,2.168])button(x+post,y+x*.019,-.305,.012,metal)
 const badge=paper(root,.366,.364,drawSurface(192,c=>{
   const {rect,shape,disc,text,speck}=paint(c)
   rect(0,0,192,192,ivory);rect(6,6,180,180,'#164842')
   for(let i=0;i<9;i++)disc(96,86,87-7*i,i%2?'#0a4f4e':ink,2.4)
   text('Radio Loon',96,63,148,'51px Yellowtail,cursive',ivory)
   text('89.1',96,115,139,'49px Graduate,serif',gold)
   shape([61,150,131,150],gold,3)
   speck(6331,192,192,264)
 }),-.798,1.985,-.307)
 badge.rotation.z=-.078
 button(-.787,2.145,-.307,.012,metal)
 yield
 const wood=blob(board)
 yield

 const diskTex=drawSurface(lite?256:448,c=>pressing(c))
 const disc=new T.Mesh(new T.CircleGeometry(.19,56),new T.MeshBasicMaterial({map:diskTex,side:T.DoubleSide,toneMapped:false}))
 disc.position.set(dx,1.116,dz);disc.rotation.order='YXZ';disc.rotation.x=-PI/2
 root.add(disc)
 yield
 const iron=new Sculpt()
 iron.rod([0,.022,-.039],[0,.022,.196],.009,metal,10,.009,true)
 iron.rod([0,.022,.196],[-.024,.023,.25],.009,cream,9,.01,true)
 iron.rod([0,.022,-.073],[0,.022,-.02],.017,midnight,9,.017,true)
 iron.block(-.024,.017,.246,.028,.023,.047,cherry,.004)
 iron.rod([-.024,.017,.255],[-.024,-.003,.255],.003,midnight)
 iron.rod([-.021,.015,.25],[.016,.031,.25],.003,metal)
 const arm=blob(iron)
 arm.position.set(pivot.x,pivot.y,pivot.z)
 // A goldfinch someone carved out of a cribbage peg. Its spring is
 // attached to the same motor as the turntable.
 const toy=new Sculpt()
 toy.oval(0,.074,0,.083,.066,.061,glow,12,8)
 toy.oval(.056,.124,.009,.053,.047,.051,glow,12,8)
 toy.oval(.066,.158,.017,.042,.018,.036,midnight,10,6)
 toy.rod([.093,.126,.012],[.136,.118,.016],.022,cherry,9,.001,true)
 toy.rod([-.051,.072,.004],[-.162,.126,.008],.029,midnight,8,.011,true)
 toy.rod([-.042,.061,.022],[-.145,.096,.025],.025,cream,8,.011,true)
 for(const s of [-1,1]){
   toy.oval(.077,.128,.01+s*.043,.01,.011,.007,midnight,8,5)
   toy.oval(.079,.13,.01+s*.048,.0033,.0033,.002,cream,6,4)
   toy.rod([.016,.082,s*.051],[-.092,.065,s*.038],.031,midnight,10,.004,true)
   toy.rod([-.011,.093,s*.078],[-.024,.059,s*.074],.004,cream,8)
   toy.rod([0,.022,.023*s],[.013,-.007,.027*s],.005,metal)
 }
 const bird=blob(toy)
 bird.position.set(-.282,1.704,-.191)
 yield
 const pointer=new Sculpt()
 pointer.block(0,0,0,.004,.147,.005,0xff482f,.002)
 pointer.oval(0,.069,0,.008,.005,.002,glow)
 const dial=blob(pointer,root,true)
 dial.position.set(-.68,1.404,-.116)
 const lamps=new Sculpt()
 for(let i=0;i<3;i++)lamps.oval(-.58+i*.049,1.612,-.129,.012,.012,.009,glow)
 const light=blob(lamps,root,true)
 const arrows=new Sculpt()
 for(const s of [-1,1]){
   const x=.51+s*.394
   arrows.rod([x,1.058,.266],[x,1.058,.282],.038,enamel,16,.038,true)
   for(const j of [-1,1])arrows.rod([x+s*.012,1.058,.286],[x-s*.009,1.058+j*.018,.286],.005,glow,6)
 }
 blob(arrows,root,true)
 const sleeves=[],catalogue=new Map()
 for(let i=-1;i<=1;i++){
   const map=null
   const mesh=paper(root,1,1,map,0,0,0)
   const spine=new T.Mesh(new T.BoxGeometry(.998,.998,.023),new T.MeshLambertMaterial({color:0xe1a563}))
   spine.position.z=-.014
   mesh.add(spine)
   sleeves.push({i,mesh,printed:null})
 }
 let direction=0,changed=2,rotation=0,turn=0,advance=0,last=null,active=null
 function sleeve(q){
   const code=q.id==='own'?q.chart:q.id
   let map=catalogue.get(code)
   if(map)catalogue.delete(code)
   else map=drawSurface(lite?352:480,c=>cover(c,q))
   catalogue.set(code,map)
   return map
 }
 function trim(){
   for(const [k,map] of catalogue){
     if(catalogue.size<=5)break
     if(sleeves.some(page=>page.mesh.material.map===map))continue
     catalogue.delete(k)
     map.dispose()
   }
 }
 function prime(items,id){
   for(const delta of [2,-2]){
     const q=items[(id+items.length+delta)%items.length]
     if(!catalogue.has(q.id==='own'?q.chart:q.id)){
       sleeve(q);trim();return
     }
   }
 }
 function show(items,id,delta=0){
   const n=items.length
   for(const page of sleeves){
     const q=items[(id+page.i+n)%n]
     if(page.printed===q)continue
     const mat=page.mesh.material
     if(!mat.map)mat.needsUpdate=true
     mat.map=sleeve(q)
     page.printed=q
   }
   trim()
   direction=delta;changed=delta?0:2
 }
 function pose(dt,playing,t){
   const live=playing&&playing.age>=0
   const radio=playing?.kind==='radio'
   const age=playing?.age||0
   const cuts=playing?.kind==='cut'
   const wet=playing?.kind==='song'
   const ready=live&&!radio
   const cue=playing&&playing!==last
   if(cue){
     const q=playing.track
     if(!radio){
       pressing(diskTex.image.getContext('2d'),q)
       diskTex.needsUpdate=true
     }
     last=playing
     advance=0
   }
   const needle=playing&&!radio?smooth(-.427,.039,age):0
   advance+=((needle||0)-advance)*(1-exp(-19*dt))
   turn+=((ready?1:0)-turn)*(1-exp(-7*dt))
   const level=(live?.072:0)+turn*.07
   const beat=age*TAU*(cuts?2:radio?1.2:wet?1.51:1.26)
   // Warm reading lamp, and a little amber spill from the dial lamps.
   const tint=1-clamp(g.light??1)
   warm.color.setRGB(1.12+2.07*tint,1.123+1.573*tint,1.169+.843*tint)
   warm.emissiveIntensity=.304+.466*tint+level*.813
   const hit=live?.5+.5*sin(beat):0
   rotation=(rotation-TAU*(33.333/60)*dt*turn)%TAU
   const eject=playing&&!radio?1-smooth(-1.35,-.409,age):0
   const lift=sin(PI*eject)
   disc.position.set(dx+1.097*eject,1.116+.171*eject+.258*lift,dz+.203*eject+.107*lift)
   disc.rotation.y=rotation
   disc.rotation.x=-PI/2+1.201*eject
   disc.rotation.z=-.157*lift
   const angle=playing?clamp(age/max(.51,playing.duration)):0
   arm.rotation.order='YXZ'
   arm.rotation.y=.02-(.476+.56*angle)*advance
   arm.rotation.x=-.139*sin(PI*advance)
   bird.rotation.z=.108*sin(t*1.618)-level*1.78*hit
   bird.rotation.y=.183*sin(t*.829)-.38*hit
   bird.position.y=1.704+.018*hit
   light.visible=!!playing
   // Search the dial, settle on Radio Loon at 89.1 and stay there.
   const seek=1-smooth(-.256,.461,age)
   const setting=radio?.055+.617*seek:live?.382+.537*angle:.242
   dial.position.x+=((-.849+setting*.631)-dial.position.x)*(1-exp(-(radio?13:6)*dt))
   const faint=radio?.541+.36*hit:live?.35+.46*hit:0
   glass.material.color.setRGB(1+.143*faint,1+.16*faint,1+.079*faint)
   const wait=smooth(0,.393,changed)
   changed+=dt
   for(const q of sleeves){
     const side=q.i,c=side===0
     const place=.511+.284*side+direction*(1-wait)*(c?.145:.064)
     const emerge=Math.sin(wait*PI)
     const edge=c?.54+.039*emerge:.421
     q.mesh.scale.setScalar(edge)
     q.mesh.position.set(place,(c?1.371:1.303)+(c?.047:.022)*emerge,c?.128:.061)
     q.mesh.rotation.set(-.121,-.046*side,-.132*side-.11*(1-wait)*direction)
   }
   active=playing
 }
 return {wood,disc,arm,bird,dial,glass,badge,sleeves,show,pose,prime,get active(){return active}}
}

// The lens physically crosses the room. Keep the sleeves large in
// portrait, then travel left with the disc to watch the needle drop.
function listener(g,root,model){
 const c=g.camera,v=g.view
 if(!c?.isPerspectiveCamera)return null
 const hold={pos:c.position.clone(),rot:c.quaternion.clone(),fov:c.fov,
   lock:g.lockCamera,yaw:v.yaw,pitch:v.pitch,close:v.close}
 const lens=new T.PerspectiveCamera(),target=new T.Vector3()
 const finger=new T.Vector2(),ray=new T.Raycaster(),meet=new T.Vector3()
 const paper=new T.Plane(new T.Vector3(1,0,0),-root.position.x-.162)
 const eye=root.position
 let zoom=0
 g.lockCamera=true
 function view(dt,a){
   zoom=clamp(zoom+dt*(a.leaving?-2.36:1.91))
   const t=smooth(0,1,zoom),portrait=c.aspect<=1.062
   uncover(g,root,.693,t)
   const show=a.stay>0?smooth(.061,.963,a.elapsed):0
   const x=portrait?mix(.461,-.511,show):mix(-.014,-.112,show)
   const y=portrait?mix(1.318,a.tuning?1.411:1.289,show):1.254
   const high=mix(1.764,2.037,show)
   lens.position.set(eye.x+1.216,eye.y+high,eye.z-x)
   target.set(eye.x+.009,eye.y+y,eye.z-x)
   lens.lookAt(target)
   const width=portrait?1.21:2.34
   const height=portrait?1.34:1.295
   const fov=2*Math.atan(max(width/c.aspect,height)/(2*hypot(1.054,high-y)))*180/PI
   c.position.lerpVectors(hold.pos,lens.position,t)
   c.quaternion.slerpQuaternions(hold.rot,lens.quaternion,t)
   c.fov=mix(hold.fov,fov,t)
   v.yaw=hold.yaw;v.pitch=hold.pitch;v.close=hold.close||zoom>.084
   c.updateProjectionMatrix()
   if(portrait){
     c.projectionMatrix.elements[9]-=.231*t
     c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
   }
   c.updateMatrixWorld()
   return zoom
 }
 function pick(x,y){
   ray.setFromCamera(finger.set(x*2-1,1-2*y),c)
   for(const i of [1,0,2]){
     const m=model.sleeves[i].mesh
     m.updateWorldMatrix(true,false)
     if(ray.intersectObject(m,false).length)return i-1
   }
   for(const m of [model.glass,model.badge]){
     m.updateWorldMatrix(true,false)
     if(ray.intersectObject(m,false).length)return 'radio'
   }
   if(!ray.ray.intersectPlane(paper,meet))return
   const u=eye.z-meet.z,h=meet.y-eye.y
   if(h<.851||h>1.747)return
   if(u<-.073&&u>-1.106)return 0
   if(u<.305&&u>-.046)return -1
   if(u>.696&&u<1.102)return 1
 }
 function restore(){
   g.lockCamera=hold.lock
   Object.assign(v,{yaw:hold.yaw,pitch:hold.pitch,close:hold.close})
   c.position.copy(hold.pos);c.quaternion.copy(hold.rot);c.fov=hold.fov
   c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 return {view,pick,restore}
}
export function records(g,b){
 const root=new T.Group()
 root.name='The Finch House listening library'
 root.position.set(b.x+7.406,b.y,b.z-5.984)
 root.rotation.y=PI/2
 g.scene.add(root)
 const {player:p,profile:pr,world:w}=g
 const spot={x:root.position.x+.292,y:b.y+1.161,z:root.position.z}
 const motor={x:root.position.x+.031,z:root.position.z+.579}
 const where=(id,level=1,detail)=>g.sound?.(id,motor.x,motor.z,level,detail)
 let pieces=null,progress=null,items=[],index=0,active=null,record=null,portrait=null
 let favourite=pr.records['nest.favourite']||'sunset',swipe=null
 let inRoom=false,nearby=false,change=0,mark='',previousCut=null
 function refresh(force=false){
   if(!pieces)return
   const pressing=pr.records['music.cut']||null
   const tape=pr.records['music.single']||pr.notes?.single?.join(',')||''
   const d=pr.discovered||{}
   const guest=lender(g)
   const code=[guest,pr.stamps?.goldenBell,pr.notes?.waltz,d.fm,d.archives,d.mugs,d.discs,d.boathouse,d.lighthouse,tape,pr.records['music.edition']].join(':')
   // A new cut replaces the complete object, even when the title or
   // melody stayed the same. Always print the newest student artwork.
   if(!force&&mark===code&&previousCut===pressing)return
   mark=code;previousCut=pressing
   const first=pr.stamps?.goldenBell&&!pr.notes?.waltz&&acetate(pr)
   const old=active?items[index]?.id:guest?'loan-'+guest:first?'jubilee':favourite
   items=crate(g)
   index=max(0,items.findIndex(q=>q.id===old))
   pieces.show(items,index)
 }
 function build(immediate=true){
   if(pieces)return
   progress??=cabinet(g,root)
   do{
     const step=progress.next()
     if(step.done){
       pieces=step.value
       progress=null
       refresh(true)
       pieces.pose(0,null,g.time)
       break
     }
   }while(immediate)
   root.visible=!!pieces
 }
 function reachable(){
   return !g.activity&&p.mode==='foot'&&p.grounded&&!p.gliding&&
      p.x>spot.x&&abs(p.y-b.y)<.44&&hypot(p.x-spot.x,p.z-spot.z)<1.876&&
      w.indoor(p.x,p.z)===b
 }
 function flip(side=1){
   if(!active||active.leaving||active.stay>0||!items.length)return
   index=(index+items.length+side)%items.length
   pieces.show(items,index,side<0?-1:1)
   where('sleeve',.861)
 }
 function lift(quiet=false){
   if(!record)return
   record=null
   g.radio?.deck?.()
   if(!quiet)where('recordOff',.78)
 }
 function spin(track,remember=true){
   if(!track)return
   lift(true)
   const fm=track.kind==='radio'
   const programmeSide=programme(g,track)
   record={...motor,kind:track.kind,id:track.id,track,start:false,played:false,cursor:0,
      age:fm?-.364:-1.312,duration:track.length||programmeSide.duration,side:programmeSide}
   where(fm?'studio':'sleeve',.945)
   if(remember&&!track.who&&pr.records['nest.favourite']!==track.id){
     favourite=track.id
     pr.records['nest.favourite']=track.id
     g.save?.()
   }
 }
 function quick(){
   if(!reachable())return
   build();refresh()
   if(record){lift();return}
   index=max(0,items.findIndex(q=>q.id===favourite))
   pieces.show(items,index)
   spin(items[index])
 }
 function play(){
   if(!active||active.stay>0||active.leaving)return
   const q=items[index]
   if(!q)return
   if(q.id===record?.id){lift();return}
   spin(q)
   active.tuning=q.kind==='radio'
   active.stay=active.tuning?1.728:2.021
   active.elapsed=0
   swipe=null
 }
 function receiverTap(){
   if(!active||active.stay>0||active.leaving)return
   index=items.indexOf(receiver)
   pieces.show(items,index)
   play()
 }
 function key(code){
   if(!active)return false
   if(code==='KeyR'){receiverTap();return true}
   if(code==='Space'){play();return true}
   if(code==='BracketLeft'){flip(-1);return true}
   if(code==='BracketRight'){flip();return true}
   return false
 }
 function touch(x,y,phase){
   if(!active||active.leaving||active.stay>0||active.age<.261)return
   if(phase==='start')swipe={x,y,hit:portrait?.pick(x,y)}
   else if(phase==='end'){
     if(swipe?.hit==='radio')receiverTap()
     else if(swipe?.hit!=null)swipe.hit?flip(swipe.hit):play()
     swipe=null
   }else if(swipe&&abs(x-swipe.x)>.08&&abs(x-swipe.x)>abs(y-swipe.y)){
     flip(x<swipe.x?1:-1)
     swipe=null
   }
 }
 function steer(dt){
   const x=g.input?.x||0,z=-(g.input?.z||0)
   const step=max(abs(x),abs(z))>.44?Math.sign(abs(x)>=abs(z)?x:z):0
   const a=active
   a.hold-=dt
   if(step&&(a.held!==step||a.hold<=0)){
     flip(step)
     a.hold=a.held===step?.26:.418
   }
   a.held=step
 }
 function leave(){
   if(!active)return
   portrait?.restore()
   active=portrait=swipe=null
 }
 function browse(){
   if(active||!reachable())return false
   build();refresh()
   const job={id:'finch-records',title:'Records',tabletop:true,freeze:true,exclusive:true,
     noJump:true,noMove:true,noLook:true,age:0,hold:0,held:0,stay:0,elapsed:0,brief:{},
     job:{touch,key},stop:leave}
   if(!g.begin(job))return false
   active=job
   portrait=listener(g,root,pieces)
   where('sleeve',.649)
   return true
 }
 function offer(){
   if(active){
     const q=items[index],now=record?.id===q.id
     const together=q?.who&&q.who===g.friends?.room?.guest?.id&&g.friends?.room?.row?.phase==='sit'
     const ready=active.stay===0
     const title=q.title
     active.brief={title,stat:ready?(index+1)+' / '+items.length:'♫',
       sub:g.radio?.musicEnabled===false?'Music is off':q.artist}
     if(!active.leaving)g.offer({id:'finch-select',priority:135,
       label:ready?now?'Stop':together?'Play together':q.kind==='radio'?'Tune in':'Play':'Done',icon:ready?now?'mute':'disc':'accept',
       run:()=>{if(active?.stay>0)active.leaving=true;else play()},
       secondary:ready?{icon:'arrow',label:'Next',run:()=>flip(1)}:undefined})
     return
   }
   if(!reachable())return
   g.offer({id:'finch-player',label:'Browse records',icon:'disc',...spot,r:1.878,priority:13,
     run:browse,secondary:{label:record?'Stop music':'Play favourite',icon:record?'mute':'note',run:quick}})
 }
 function sound(dt){
   const q=record
   if(!q)return
   if(q.unavailable){
     // Local instruments keep playing if the long MP3 is unavailable.
     // Keep the student's original favourite for another try.
     lift()
     if(inRoom&&pieces){
       index=items.indexOf(receiver)
       pieces.show(items,index)
       if(active)active.tuning=true
       spin(receiver,false)
       g.notice?.('Record unavailable · Tuning Radio Loon')
     }
     return
   }
   if(!inRoom&&hypot(p.x-spot.x,p.z-spot.z)>13){lift(true);return}
   q.age+=dt
   if(!q.start&&q.age>=-.497){
     q.start=true
     g.radio?.deck?.(q)
   }
   if(!q.played&&q.age>=-.057){
     q.played=true
     if(q.kind!=='radio')where('recordOn')
     if(q.kind==='waltz'&&!pr.notes.waltz){
       pr.notes.waltz=g.day
       g.save?.()
     }
   }
   if(!q.played)return
   if(q.kind==='song'){
     const station=g.radio?.station?.()
     if(station?.playing&&station.id===q.id)q.age=max(0,station.elapsed)
     if(q.age>=q.duration+.127)lift()
     return
   }
   const guest=q.track.who
   if(guest&&!q.answered&&q.age>=1.356){
     q.answered=true
     const room=g.friends?.room
     if(guest===room?.guest?.id&&room?.row?.phase==='sit'){
       const line=q.track.borrowed?'Wait, I know this one! You wrote it.':
         guest==='nell'?'My upstairs neighbour knows this one by heart. Poor guy.':
         'Hear the clicks? Those are my pastry tongs.'
       q.together=room.listen?.(line,10.53)
     }
   }
   const events=q.side.events
   while(q.cursor<events.length&&events[q.cursor].time<q.age+.105){
     const e=events[q.cursor++]
     if(e.time<q.age-.137||g.radio?.musicEnabled===false)continue
     const delay=max(0,e.time-q.age)
     where(e.sound,e.level,{...e.arg,delay,atHome:true})
     if(q.together&&e.sound==='cutBeat'){
       const person=g.friends?.room?.guest
       if(guest===person?.id&&g.friends.room.row?.phase==='sit'&&person.n){
         g.sound?.('sitIn',person.n.x,person.n.z,1,{guest,index:e.arg.index,delay,atHome:true})
       }
     }
   }
   if(q.age>=q.duration){
     if(q.kind==='radio'&&inRoom){
       q.age-=q.duration;q.cursor=0
       q.side=programme(g,q.track);q.duration=q.side.duration
     }else lift()
   }
 }
 function update(dt){
   const close=abs(p.x-spot.x)<21&&abs(p.z-spot.z)<21
   if(!close&&!active&&!record&&!nearby)return
   nearby=close
   inRoom=close&&p.x-b.x>7&&p.z-b.z<.25&&abs(p.y-b.y)<2.35&&w.indoor(p.x,p.z)===b
   root.visible=close
   if(close&&!pieces)build(inRoom&&hypot(p.x-spot.x,p.z-spot.z)<3.2)
   if(active){
     const a=active
     if(a!==g.activity||p.mode!=='foot'||!inRoom){
       if(g.activity===a)g.cancel()
       else leave()
     }else{
       a.age+=dt
       if(a.stay>0){a.elapsed+=dt;if(a.elapsed>=a.stay)a.leaving=true}
       else if(!a.leaving)steer(dt)
       const frame=portrait?.view(dt,a)
       if(a.leaving&&(!portrait||frame<=0))g.finish()
     }
   }else if(close&&pieces){
     change-=dt
     if(change<=0){refresh();pieces.prime(items,index);change=.61}
   }
   sound(dt)
   if(pieces&&close)pieces.pose(dt,record,g.time)
 }
 return {root,spot,browse,quick,lift,update,offer,get inRoom(){return inRoom},get playing(){return record},
   get models(){return pieces},get items(){return items},get active(){return active}}
}

