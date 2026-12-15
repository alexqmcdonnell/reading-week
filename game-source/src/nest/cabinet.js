import * as T from '../vendor/three.module.js'
import {subjects,grade} from '../journal.js'
import {palette} from '../guide.js'
import {rng,smooth,mix} from '../shore.js'
import {relief} from '../press/linocut.js'
import {Paper,brass,gold,cream,teal,wine,soot,sky,wood,lemon,PI,sin,cos,tau} from '../festival/cane.js'
import {pad,boss,circle,board,label} from './skin.js'

const {floor,round,sqrt,min,max,abs,exp}=Math
const maple=0x9c5835,walnut=0x452321,steel=0x284140,lead=0x19273c
const names={
  pedal:'Coast to coast',paddle:'A bit tippy',jump:'The Swoop',hike:'Last foothold',
  wild:'Oak & acorn',social:'The dean',sport:'Off the glass',kitchen:'A double double',
  art:'House lights',photo:'One for the album',sky:'Five to four',music:'Requests only'
}
const order=['sky','social','pedal','art','paddle','kitchen','wild','music','jump','photo','sport','hike']
const letter=0xf0ca86
const engrave=()=>board(1024,1024,(c,w,h)=>{
 const r=rng('toyprint')
 c.fillStyle='#11282b';c.fillRect(0,0,w,h)
 for(let i=0;i<12;i++){
    const key=order[i]
    const x=i%2*512,y=floor(i/2)*160
    c.fillStyle=palette[key];c.fillRect(x+1,y+1,510,158)
    c.save()
    c.translate(x+256,y+44);c.scale(.521,.29)
    relief(c,key,palette[key])
    c.restore()
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#ffebbb'
    c.font='48px Graduate,serif';c.fillText(subjects[key][0],x+256,y+119,461)
    c.globalAlpha=.31
    for(let j=0;j<308;j++)c.fillRect(x+6+r()*498,y+3+r()*149,r()*5,r()*1.3)
    c.globalAlpha=1
 }
})
function lettering(map,idx,host){
 const a=label(host,map,.637,.198,0,.346,.172)
 a.rotation.x=-.107
 const u=a.geometry.getAttribute('uv')
 const x=idx%2*.5,y=1-floor(idx/2)*160/1024
 for(let j=0;j<u.count;j++)u.setXY(j,x+.004+.492*u.getX(j),y-.003-.149*(1-u.getY(j)))
 return a
}
function fixtures(material,wall,slots){
 const a=new Paper(material)
 // The back of each drawer is dark. Two brass straps, a fluted lip
 // and a stitched felt lining keep it visually warm even when empty.
 for(const t of slots){
   const {x,y,k}=t
   const dye=palette[k]
   pad(a,x,y+.397,.024,.99,.844,.02,0x103434)
   pad(a,x,y+.401,.039,.896,.745,.018,dye)
   pad(a,x,y+.402,.053,.88,.729,.017,0x213333)
   pad(a,x,y-.037,.259,1.02,.059,.477,walnut)
   pad(a,x,y-.011,.263,.925,.016,.406,0x274245)
   pad(a,x,y-.029,.491,.962,.071,.037,maple)
   pad(a,x,y-.006,.511,.962,.012,.007,brass,-.75)
   pad(a,x,y-.092,.423,1.032,.112,.161,walnut)
   pad(a,x,y-.096,.503,.911,.086,.014,dye)
   for(const s of [-1,1]){
     pad(a,x+s*.443,y+.438,.077,.014,.73,.021,brass)
     pad(a,x+s*.344,y-.088,.515,.153,.017,.009,brass)
     boss(a,x+s*.394,y-.088,.523,.024,gold,-.64,8)
     boss(a,x+s*.413,y+.74,.085,.017,brass,-.39,7)
   }
   a.rod([x,y-.081,.477],[x,y-.081,.526],.068,brass,-.89,16,.062)
   boss(a,x,y-.081,.526,.062,brass);boss(a,x,y-.081,.532,.047,steel)
 }
 for(const x of [-2.046,-1.023,0,1.023,2.046]){
    pad(a,x,1.46,.26,.046,2.838,.484,maple)
    pad(a,x,1.476,.498,.022,2.731,.029,walnut)
    for(let n=0;n<4;n++){
      const y=.064+n*.94
      pad(a,x,y,.498,.077,.071,.032,brass)
      boss(a,x,y,.515,.021,lemon)
    }
 }
 for(const h of [2.876,.039]){
    pad(a,0,h,.256,4.181,.067,.504,maple)
    pad(a,0,h,.503,4.192,.018,.034,brass)
 }
 a.finish('Oiled walnut · twelve brass drawers',wall)
}
function invitation(m){
 const a=new Paper(m)
 pad(a,0,.309,0,.648,.332,.018,0xc99e65)
 pad(a,0,.286,.018,.681,.291,.023,cream)
 a.quad([-.34,.428,.036],[0,.262,.056],[.34,.428,.036],null,letter,.063)
 a.quad([-.34,.142,.035],[0,.264,.054],[.34,.142,.035],null,0xe3be81,.072)
 a.rod([0,.267,.046],[0,.267,.069],.053,wine,-.74,11,.048)
 boss(a,0,.267,.071,.049,0xdb3630)
 boss(a,0,.267,.082,.023,brass)
 for(const s of [-1,1]){
   a.rod([s*.204,0,-.06],[s*.204,.276,-.179],.018,brass)
   a.rod([s*.204,.01,.105],[s*.204,.179,.081],.017,brass)
   a.rod([s*.204,.012,.11],[s*.204,.012,-.166],.017,wood)
 }
 return a.finish('Your invitation')
}
function crank(m){
 const a=new Paper(m)
 a.rod([0,0,0],[0,0,.049],.025,brass,-.71,10)
 a.rod([0,0,.051],[.113,0,.051],.018,gold,-.74,7)
 a.rod([.113,0,.047],[.113,0,.104],.019,brass,-.63,7)
 a.sphere(.113,0,.109,.039,.039,.058,0xac341c,-.75)
 return a.finish('Quarter turn')
}
function notes(mat){
 const a=new Paper(mat)
 for(const s of [-1,1]){
    // Paired golden brackets tucked into the sides of the selected toy.
    const x=s*.43
    a.quad([x,.2,.501],[x,.51,.501],[s*.344,.349,.51],null,gold,1.54)
    a.quad([s*.415,.281,.519],[s*.415,.434,.519],[s*.37,.351,.524],null,cream,2)
 }
 return a.finish('Selected keepsake')
}
const q=()=>new T.Vector3()
export function cabinet(g,b,material,makers){
 const root=new T.Group()
 root.position.set(b.x+11,b.y+.17,b.z+.11)
 root.rotation.y=PI
 g.scene.add(root)
 const slots=order.map((k,i)=>({i,k,name:names[k],x:((i%4)-1.5)*1.023,y:2.112-floor(i/4)*.957,model:null,card:null,crank:null,excite:-100,heat:0,angle:-1.09+sin(i*9.37)*.46}))
 const {profile:pr,player:p}=g
 const focus=material.uniforms.focus.value,go=material.uniforms.go
 const invites=invitation(material),knob=crank(material),engraving=engrave()
 const brackets=notes(material)
 root.add(brackets);brackets.visible=false
 fixtures(material,root,slots)
 let selection=-1,pressed=0,first=-1,queued=0
 function earned(s){return grade(pr.xp[s.k])>1}
 for(const s of slots){
   const card=new T.Group()
   s.card=card;root.add(card)
   card.position.set(s.x,s.y,.248)
   const piece=invites.clone()
   piece.rotation.x=-.218;card.add(piece)
   const sign=lettering(engraving,s.i,card)
   sign.position.set(0,.521,-.051)
   padLabel(card,material)
   s.crank=knob.clone()
   s.crank.position.set(s.x,s.y-.081,.542);root.add(s.crank)
   s.crank.visible=false
   s.crank.rotation.z=s.angle
 }
 function padLabel(card,m){
   const a=new Paper(m)
   pad(a,0,.526,-.09,.663,.237,.04,0xdebd7d)
   a.finish('Deckle edge',card)
 }
 function load(s){
   if(!earned(s)||s.model||!makers[s.k])return false
   const toy=makers[s.k](g,s.k,material)
   s.model=toy
   s.at=g.time
   toy.root.position.set(s.x,s.y,.275)
   root.add(toy.root)
   s.crank.visible=true
   s.card.visible=false
   toy.update(0,0)
   return true
 }
 function enter(){
    const invited=slots.find(s=>s.model&&!pr.notes['nest.'+s.k])
    const start=invited||slots.find(s=>s.k===pr.notes.cabinet)||slots.find(s=>s.model)||slots[2]
    choose(start.i)
 }
 function choose(idx){
   selection=(idx+12)%12
   const t=slots[selection]
   load(t)
   brackets.position.set(t.x,t.y,0)
   focus.set(b.x+11-t.x,b.y+.17+t.y+.28,b.z-.19,.98)
   pr.notes.cabinet=t.k
   return t
 }
 function turn(){
   const s=slots[selection]
   if(!s||!s.model||g.time-s.excite<.24)return
   s.excite=g.time
   pr.notes['nest.'+s.k]=1
   g.sound('windup',b.x+11-s.x,b.z,1,s.k)
   g.fx('stars',b.x+11-s.x,b.y+.67+s.y,b.z-.25)
   g.save()
 }
 function close(){selection=-1;focus.w=0;go.value=0;brackets.visible=false}
 function update(dt){
   if(first<0)first=g.time
   const now=g.time
   for(const s of slots)if(load(s))break
   if(selection>=0){
      const s=slots[selection],since=now-s.excite
      go.value=s.heat
      brackets.visible=since>5.94
      brackets.position.y=s.y+sin(now*3.01)*.012
   }
   for(const s of slots){
      if(s.model){
         const age=now-s.at,d=now-s.excite
         s.heat=smooth(0,.43,d)*(1-smooth(4.92,5.89,d))
         s.crank.rotation.z=s.angle-tau*2*smooth(0,1.22,d)
         const pop=smooth(0,.4,age)
         s.model.root.scale.setScalar(pop+.079*sin(7.7*pop)*sin(pop*PI))
         s.model.update(now,s.heat)
         if(!pr.notes['nest.'+s.k]&&selection<0)s.crank.rotation.z+=.16*sin(now*3.7-s.i)
      }
   }
 }
 return {root,enter,slots,choose,turn,close,update,get pick(){return slots[selection]}}
}
