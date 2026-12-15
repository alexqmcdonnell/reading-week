// Postal history collection. A single drawing for the recovered
// paper, including a fictitious packet company’s green prepaid frank.
import {rng} from '../shore.js'
const {cos,sin,PI}=Math
const tau=2*PI
const green='#17453f',sea='#30605a',umber='#755333',blue='#243a59',sepia='#59474a'
export const letterText='To the Keeper, Bellwether Boathouse, Lake Superior. Please hold two seats for Saturday, if the rain lets up. Yours, M. Pike. October 3, 1912.'
export function reservation(page){
 const w=page.width=1024,h=page.height=560
 const c=page.getContext('2d'),r=rng(1912)
 const rect=(x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)}
 function line(x,y,u,v,pigment,l=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
   c.strokeStyle=pigment;c.lineWidth=l;c.stroke()
 }
 function word(what,x,y,font,ink,width,align='center'){
   c.font=font;c.textAlign=align;c.fillStyle=ink;c.textBaseline='middle'
   c.fillText(what,x,y,width)
 }
 function disc(x,y,k,tint){
   c.fillStyle=tint;c.beginPath();c.arc(x,y,k,0,tau);c.fill()
 }
 function stained(cx,cy,m,a,count){
   c.save();c.translate(cx,cy);c.scale(1,a)
   for(let i=0;i<count;i++){
      const x=r()*m*2-m,y=r()*m*2-m
      if(x*x+y*y>m*m)continue
      disc(x,y,r()*m*.28,'rgba(125,70,24,'+(.014+.01*r())+')')
   }
   c.restore()
 }
 const silk=c.createRadialGradient(494,254,71,526,279,529)
 silk.addColorStop(0,'#fff1cf');silk.addColorStop(.74,'#f4dfac');silk.addColorStop(1,'#d4af72')
 rect(0,0,w,h,silk)
 stained(70,527,162,1.1,322);stained(484,-19,114,1.17,347);stained(959,197,138,2,271)
 for(let j=0;j<14551;j++){
   const i=r()>.5
   rect(w*r(),h*r(),1+r()*3,1+r()*1.8,i?'#fff1ce4a':'#593a2020')
 }
 c.strokeStyle='#88653080';c.lineWidth=2;c.strokeRect(17,16,990,528)
 line(496,147,496,496,umber,1.5)
 for(const y of [144,498]){
    c.save();c.translate(496,y);c.rotate(PI/4);rect(-4,-4,8,8,umber);c.restore()
 }
 for(const [x,u] of [[49,291],[695,766]]){
    for(const y of [77,84])line(x,y,u,y,umber,y===77?1.2:3)
 }
 word('POST  CARD',491,79,'65px Graduate,serif',umber,362)
 word('B E L L W E T H E R    P A C K E T    C O .',494,126,'17px Georgia,serif',umber,368)
 for(const y of [313,391,469])line(542,y,964,y,'#674424a8')
 word('To the Keeper,',556,282,'50px Yellowtail,cursive',blue,376,'left')
 word('Bellwether Boathouse,',571,362,'51px Yellowtail,cursive',blue,368,'left')
 word('Lake Superior.',655,439,'52px Yellowtail,cursive',blue,302,'left')
 c.save();c.translate(56,202);c.rotate(-.057)
 for(const [s,i] of [['Please hold two seats',0],['for Saturday, if the',1],['rain lets up.',2]]){
   word(s,0,10+i*69,'57px Yellowtail,cursive',blue,393,'left')
 }
 word('Yours,  M. Pike',164,236,'50px Yellowtail,cursive',blue,227,'left')
 c.beginPath();c.moveTo(255,269);c.bezierCurveTo(336,234,463,298,361,277);c.lineWidth=2;c.strokeStyle=blue;c.stroke()
 c.restore()
 word('S. S.   P O S T S C R I P T',255,502,'22px Graduate,serif',umber,316)
 // Perforated one-cent ticket. A tiny rendering of the same ship.
 c.save();c.translate(896,125);c.rotate(.047)
 rect(-84,-90,168,180,'#f8e6c0')
 for(let x=-84;x<=84;x+=12)for(const y of [-90,90])disc(x,y,2.84,'#daba81')
 for(let y=-90;y<=90;y+=12)for(const x of [-84,84])disc(x,y,2.84,'#daba81')
 rect(-76,-82,152,164,green);rect(-72,-78,144,156,'#fdecc6');rect(-69,-75,138,150,green)
 c.save();c.beginPath();c.ellipse(0,-3,61,46,0,0,tau);c.clip()
 rect(-69,-51,138,100,'#faf0c7')
 for(let i=-51;i<43;i+=3)line(-63,i,63,i,sea,i>21?1.36:.52)
 for(let i=0;i<12;i++)line(-65+i,13+i*.4,57-i*.41,13+i*.4,green,1.4)
 rect(-41,-4,73,15,green);rect(14,-13,20,9,green);rect(-18,-30,9,26,green);rect(-19,-31,11,3,green)
 for(let j=-38;j<30;j+=7)rect(j,1,4,5,'#e7d391')
 for(let i=0;i<6;i++)disc(-22-i*5,-34-i,.9+i,sea)
 line(42,-28,42,13,green,1.9);line(43,-27,58,12,green)
 c.restore()
 word('C A N A D A',0,-63,'bold 18px Georgia,serif','#ffebbf',114)
 word('1   CENT   1',0,59,'22px Graduate,serif','#ffebbf',120)
 c.restore()
 // A rubbed round date stamp with four wavy cancellation lines.
 c.save();c.translate(758,140);c.rotate(-.162);c.globalAlpha=.77
 for(const u of [73,68,46]){
    c.beginPath();c.arc(0,0,u,0,tau);c.strokeStyle=sepia;c.lineWidth=u===73?3:1.5;c.stroke()
 }
 const mark='BELLWETHER'
 c.font='bold 16px Georgia,serif'
 for(let i=0;i<mark.length;i++){
   c.save();c.rotate((i-4.5)*.238);word(mark[i],0,-55,'bold 17px Georgia,serif',sepia,14);c.restore()
 }
 for(let j=0;j<4;j++){
    c.beginPath()
    for(let i=75;i<199;i++)c.lineTo(i,(j-1.5)*14+4*sin(i*.089))
    c.strokeStyle=sepia;c.lineWidth=2;c.stroke()
 }
 word('OCT  3',0,-14,'bold 21px Georgia,serif',sepia,72)
 word('1912',0,14,'26px Graduate,serif',sepia,65)
 word('ONT.',0,55,'bold 16px Georgia,serif',sepia,48)
 c.restore()
 for(let i=0;i<8229;i++)rect(w*r(),h*r(),.7+r()*2.4,.8+r()*2.2,'#f5e0b557')
 for(let i=0;i<510;i++){
   const x=r()*w,y=r()*h,a=r()*4,b=r()*3
   for(const j of [0,h])rect(x,j-b,a,2*b,'#69410947')
   for(const j of [0,w])rect(j-a,y,2*a,b,'#6941096f')
 }
 return page
}
export function receipt(g){
 const hud=globalThis.document?.getElementById?.('hud')
 let view,until=0
 function update(){
    if(!hud)return
    if(g.player.mailAt&&!g.deep.active&&!g.menu){
       g.player.mailAt=0
       if(!view){
         view=document.getElementById('postscript')
         view.setAttribute('aria-label',letterText)
         reservation(view)
       }
       view.hidden=false;until=g.time+5.68
       g.sound('page')
    }
    if(view&&!view.hidden&&(g.time>until||g.deep.active||g.activity||g.player.speed>2.7))view.hidden=true
 }
 return {update}
}
