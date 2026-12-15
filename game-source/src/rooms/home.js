import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {E,N,W} from './objects.js'
import {graphics,stamp} from './press.js'
import {SIGN,FLAT} from '../college/fabric.js'
const {sin,cos,floor,min,max,PI,round}=Math
const straight='fblrt',pegs=[-1,1]
export const choice=(s,items=paint)=>items[floor(s.rnd()*items.length)]
export function legs(s,x,y,z,w,h,d,r=.06,c=walnut){
 for(const u of pegs)for(const v of pegs)s.box(x+u*w*.445,y+h*.5,z+v*d*.406,r,h,r,c,WOOD,'fblr')
}
export function book(s,x,y,z,w=.26,d=.18,c=choice(s),h=.047){
 s.box(x,y+h/2,z,w,h,d,c,LINEN,straight)
 s.box(x+.007,y+h/2,z+.009,w-.014,h*.66,d,cream)
 s.box(x-w*.493,y+h*.5,z,.018,h*1.12,d+.022,c,WOOD,straight)
}
export function openBook(s,x,y,z,k=1){
 for(const u of pegs){
   s.box(x+u*.091*k,y+.012,z,.178*k,.026,.248*k,port,LINEN)
   s.box(x+u*.091*k,y+.028,z,.171*k,.025,.234*k,cream)
   for(let i=0;i<5;i++)s.box(x+u*.091*k,y+.042,z+(-.079+i*.032)*k,(i===4?.093:.135)*k,.002,.006*k,i===0?port:0x8c8175,FLATINK,'t')
 }
 s.box(x+.01,y+.042,z+.078*k,.012,.006,.163,clay)
}
export function cup(s,x,y,z,c=cream,tea=false){
 s.turn(x,y,z,.112,.125,.012,10,tile)
 s.turn(x,y+.012,z,.056,.079,.126,11,c)
 s.turn(x,y+.137,z,.07,.07,.002,11,tea?0x815329:0x412626)
 s.round(x+.075,y+.083,z,.043,.028,c,8)
 s.round(x+.075,y+.083,z+.01,.042,.029,c,8)
}
export function bottle(s,x,y,z,c,k=1){
 s.turn(x,y,z,.05*k,.061*k,.201*k,7,c)
 s.turn(x,y+.2*k,z,.061*k,.026*k,.038*k,7,c)
 s.turn(x,y+.235*k,z,.026*k,.026*k,.064*k,7,c)
 s.turn(x,y+.288*k,z,.028*k,.028*k,.029*k,7,brass)
 s.turn(x,y+.04*k,z,.061*k,.061*k,.092*k,7,cream,LINEN)
 s.round(x,y+.089*k,z+.064*k,.025*k,0,c,7)
}
export function leaves(s,x,y,z,k,amount=17,flower=false){
 for(let j=0;j<amount;j++){
   const a=j*2.4+sin(j*.88),u=cos(a),v=sin(a),l=(.13+s.rnd()*.19)*k
   const h=(.18+s.rnd()*.62)*k
   const end=[x+l*u,y+h,z+l*v],dx=-v*k*.055,dz=u*k*.055
   const b=[x+l*u*.64,y+h*.98,z+l*v*.64],tip=[x+l*u*1.39,y+h*.87,z+l*v*1.39]
   s.pole([x,y,z],b,.006*k,j%2?moss:spruce,4)
   const r=[b[0]+dx,b[1]-.056*k,b[2]+dz],q=[b[0]-dx,b[1]-.056*k,b[2]-dz]
   const f=[x+l*u*.2,y+h*.53,z+l*v*.2]
   const col=choice(s,[leaf,0x51846a,moss,0x285f42,0x81a145])
   s.q(f,r,tip,q,col);s.q(q,tip,r,f,col)
   if(flower&&j%2===0){
     s.oval(...end,.047*k,.04*k,.044*k,j%4?honey:port,5)
   }
 }
}
function fern(s,o){
 const k=o.h/1.25,pot=o.pot||choice(s,[clay,cream,spruce,copper])
 s.spot(0,0,.39*k)
 s.turn(0,.03,0,.145*k,.227*k,.39*k,11,pot,STONE)
 s.turn(0,.03+.314*k,0,.238*k,.238*k,.086*k,11,pot)
 s.turn(0,.03+.399*k,0,.216*k,.215*k,.003,10,walnut)
 leaves(s,0,.03+.393*k,0,k,24,!!o.flowers)
}
function rug(s,o){
 const {w,d,style}=o,a=w*.5,b=d*.5
 const col=o.c||choice(s,[port,sea,navy]),sel=o.edge||cream
 const tick=style==='tile',y=.034
 s.box(0,.029,0,w,.01,d,col,tick?TILE:LINEN,'t')
 for(const v of pegs){
   s.box(v*(a-.1),y+.002,0,.085,.002,d-.17,sel,LINEN,'t')
   s.box(0,y+.003,v*(b-.1),w-.12,.002,.085,sel,LINEN,'t')
   if(tick)continue
   s.box(v*(a-.172),y+.002,0,.021,.002,d-.32,sel,LINEN,'t')
   s.box(0,y+.002,v*(b-.172),w-.32,.002,.021,sel,LINEN,'t')
   const n=min(36,round(w/.076))
   for(let i=0;i<n;i++){
     const x=(i+.5)/n*w-a
     s.box(x,y+.001,v*b,.04,.002,.067+.112*s.rnd(),cream,FLATINK,'t')
   }
 }
 if(tick||style==='field')return
 const n=max(1,round(d/(w-1))),f=min(a-.27,b/n-.12)
 for(let j=0;j<n;j++){
   const z=((j+.5)/n-.5)*d
   s.at(0,z,.785,()=>{
     for(let i=0;i<3;i++){
       const k=f*(1-i*.235)
       s.box(0,y+.003+i*.0012,0,k,.001,k,i===0?brass:i===1?col:sel,LINEN,'t')
     }
   })
 }
}
function chair(s,x,z,rot,material,seat=.459){
 s.at(x,z,rot,()=>{
   s.spot(0,.016,.45,.43,.52)
   legs(s,0,.032,0,.43,seat-.061,.473,.039,walnut)
   s.box(0,seat-.036,0,.458,.055,.467,oak,WOOD)
   s.cushion(0,seat-.005,0,.445,.06,.453,material,LINEN,.038)
   for(const k of pegs)s.pole([.195*k,seat-.02,-.215],[.195*k,seat+.494,-.285],.023,walnut,6)
   s.box(0,seat+.432,-.276,.454,.108,.053,oak,WOOD)
   if(seat<.6)for(let i=-2;i<=2;i++)s.pole([.068*i,seat,-.207],[.068*i,seat+.391,-.269],.014,oak,5)
 })
}
export function couch(s,o){
 const c=o.c||port,w=o.w||2.15
 s.spot(0,.024,w*.74,.64,.61)
 legs(s,0,.024,0,w,.24,.84,.096,walnut)
 s.box(0,.258,0,w,.188,.824,walnut,WOOD)
 s.cushion(0,.617,-.315,w-.024,.788,.267,c,LINEN,.076)
 const n=max(2,round(w/.614))
 for(let i=0;i<n;i++){
   const x=(w-.204)*((i+.5)/n-.5)
   const ww=(w-.204)/n
   s.cushion(x,.383,.126,ww-.014,.17,.588,c,LINEN,.054)
   s.cushion(x,.741,-.213,ww-.006,.53,.192,c,LINEN,.069)
   for(const u of pegs)for(const v of pegs)s.round(x+u*ww*.193,.739+v*.11,-.113,.012,0,brass,6)
 }
 for(const i of pegs){
   s.cushion(i*(w*.5-.091),.469,0,.166,.45,.88,c,LINEN,.066)
   s.box(i*(w*.5-.091),.706,0,.17,.042,.855,oak,WOOD)
 }
 if(o.pillow){
   s.cushion(w*.5-.45,.692,.009,.359,.43,.213,o.pillow)
   s.round(w*.5-.45,.697,.118,.076,0,c,9)
 }
}
export function table(s,o){
 const w=o.w||1.48,d=o.d||.886,h=o.h||.76
 const c=o.c||oak,dining=o.cafe
 s.spot(0,0,w*.78,d*.76,.39)
 if(dining){
   for(const u of w<1.3?[0]:[-.31,.31]){
     s.turn(u*w,.032,0,.269,.237,.042,9,ink)
     s.turn(u*w,.069,0,.058,.043,h-.109,8,ink)
   }
 }else legs(s,0,.03,0,w,h-.09,d,.077,walnut)
 s.box(0,h-.085,0,w-.13,.083,d-.078,walnut,WOOD,'fblr')
 s.box(0,h-.038,0,w,.075,d,c,WOOD)
 const chairs=o.chairs||[]
 for(const hand of chairs){
   const [x,z,r]=hand
   chair(s,x,z,r,o.seat||port)
 }
 if(o.read){
   openBook(s,-w*.21,h,0)
   book(s,w*.282,h,.085,.262,.194,navy)
   if(w>1.4)banker(s,.09,h,-.184)
 }else if(dining){
   cup(s,-w*.214,h,.14,choice(s))
   cup(s,w*.204,h,-.14,choice(s))
   if(o.note)book(s,w*.191,h,.158,.217,.128,port,.025)
   else{
     s.turn(0,h,0,.067,.044,.161,8,sea)
     leaves(s,0,h+.16,0,.259,7,true)
   }
 }
}
export function banker(s,x,h,z){
 s.turn(x,h,z,.13,.117,.035,9,ink)
 s.turn(x,h+.029,z,.027,.012,.402,8,brass)
 s.pole([x,h+.413,z],[x,h+.464,z+.083],.023,brass,7)
 s.cushion(x,h+.394,z+.075,.369,.076,.204,0xffdb87,FLATINK,.037)
 s.box(x,h+.357,z+.069,.304,.024,.183,0xffdc94,FLATINK,'fblrtu',.9)
 s.cushion(x,h+.44,z+.074,.391,.142,.217,spruce,FLATINK,.061)
 s.box(x,h+.39,z+.19,.312,.009,.012,brass)
 s.pole([x+.128,h+.385,z],[x+.128,h+.227,z],.0034,brass,4)
 s.oval(x+.128,h+.227,z,.011,.015,.011,brass,5)
 s.spot(x,z,.559,.559,.19,h+.011,true)
 s.halo(x,h+.342,z+.075,.344,.195,.08)
}
export function shelf(s,o){
 const w=o.w||2.01,d=o.d||.464,h=o.h||2.47,n=o.n||5
 const c=o.c||walnut
 s.spot(0,0,w*.674,d*.99,.44)
 if(!o.through)s.box(0,h*.5,-d*.5+.022,w,.996*h,.05,c,WOOD)
 for(const x of pegs){
   s.box(x*(w*.5-.03),h*.5,0,.061,h,d,c,WOOD)
   s.box(x*(w*.5-.03),h*.5,d*.5,.071,h,.029,oak,WOOD)
 }
 s.box(0,h-.031,0,w+.08,.078,d+.063,oak,WOOD)
 s.box(0,h-.116,d*.5,w,.041,.051,c,WOOD)
 s.box(0,.139,0,w,.193,d,c,WOOD)
 for(let i=0;i<n;i++){
   const base=.233+(h-.364)*i/n
   const cell=(h-.364)/n,w2=w*.5-.081
   s.box(0,base-.029,0,w,.058,d,c,WOOD,straight)
   s.box(0,base-.022,d*.51,w,.041,.036,pine,WOOD,'ft')
   if(o.empty)continue
   if(o.ware==='bottles'){
     for(let x=-w2+.077;x<w2-.07;x+=.154)bottle(s,x,base,d*.206,choice(s,[port,spruce,clay,moss,sea]),min(1,cell*2.69))
   }else if(o.ware==='pots'){
     for(let x=-w2+.147;x<w2-.131;x+=.3){
       const hh=.08+s.rnd()*cell*.45
       s.turn(x,base,d*.188,.068,.104,hh,7,choice(s))
       s.turn(x,base+hh-.021,d*.188,.107,.109,.037,7,cream)
     }
   }else{
     let x=-w2
     while(x<w2-.063){
       const w0=.042+s.rnd()*.075,hh=cell*(.55+s.rnd()*.31)
       const z=d*.146+s.rnd()*.061
       const col=choice(s,[port,sea,navy,copper,steel,cream,0x57432f,spruce,0x783931,0x35242e,0x995642])
       s.box(x+w0*.5,base+hh*.5,z,w0-.004,hh,d*.62,col,LINEN,'flrt')
       if(s.rnd()<.73){
         s.panel(x+w0*.5,base+hh*.72,z+d*.31+.002,w0*.88,.031,cream)
         if(s.rnd()<.5)s.panel(x+w0*.5,base+.063,z+d*.31+.002,w0*.68,.009,brass)
       }
       x+=w0
       if(s.rnd()<.046)x+=.066
     }
   }
 }
}
function lamp(s,o){
 const {h,type}=o,ceiling=s.overhead()-.015
 const c=o.c||choice(s,[spruce,ink,port,copper])
 s.turn(0,h,0,.013,.012,ceiling-h,6,ink)
 s.turn(0,ceiling-.067,0,.079,.136,.083,8,brass)
 const tier=type==='tiered'
 const span=tier?.619:type==='small'?.143:.285
 if(tier){
   for(let i=0;i<8;i++){
     const x=span*.92*cos(i*tau/8),z=span*.92*sin(i*tau/8)
     s.turn(x,h-.021,z,.032,.029,.219,7,brass)
     s.turn(x,h+.193,z,.073,.073,.21,8,paper,FLATINK,0,true,1)
     s.turn(x,h+.39,z,.073,.037,.032,8,honey)
     s.pole([0,h+.329,0],[x,h,z],.018,brass)
   }
   for(let i=0;i<8;i++)s.halo(span*.92*cos(i*tau/8),h+.316,span*.92*sin(i*tau/8),.434,.236,.108)
   s.halo(0,h-.103,0,.793,.185,.179)
   s.turn(0,h-.061,0,span,span,.131,16,copper,FLATINK,0,false)
   s.turn(0,h+.032,0,span+.017,span+.017,.039,16,brass,FLATINK,0,false)
   s.turn(0,h-.089,0,.11,.42,.084,16,cream,FLATINK,0,false,.66)
 }else{
   s.turn(0,h+.091,0,span*.256,span*.236,.131,8,brass)
   s.turn(0,h,0,span,span*.39,.149,12,c,FLATINK,0,false)
   s.turn(0,h-.021,0,span*1.03,span,.023,12,brass)
   s.oval(0,h-.044,0,span*.63,.078,span*.63,0xffe59f,9,.97)
   s.halo(0,h-.063,0,.365+span*.48,.217,.119)
 }
 s.spot(0,0,span*2+1.61,span*2+1.61,.098,.044,true)
}
function leaflet(s,x,y,z,sheet,roll){
 const a=sin(roll),b=cos(roll)
 function sheetAt(u,v,d,w,h,c,img,crop=0){
   const f=(h,l)=>[x+b*h-a*l,y+a*h+b*l,z+d]
   const l=u-w*.5,r=u+w*.5,t=v+h*.5,o=v-h*.5
   const uv=img?stamp(graphics[img]):null
   if(crop){
     const k=(uv[2]-uv[0])*crop
     uv[0]+=k;uv[6]+=k;uv[2]-=k;uv[4]-=k
   }
   s.q(f(l,o),f(r,o),f(r,t),f(l,t),c,img?SIGN:FLAT,uv,.043)
 }
 const k=sheet%4,brand=choice(s,[port,spruce,navy,ink,clay])
 const w=[.264,.361,.223,.198][k],h=[.272,.182,.28,.208][k]
 sheetAt(.011,-.012,0,w,h,0x9b562a)
 const tag=choice(s,[0xffd882,0xd8ce94,0xc3decb,0xf8b083,0xbee6e1,0xf2bfac])
 if(k===0){
   // Instant photos, with the handwritten date left in marker.
   sheetAt(0,0,.003,w,h,cream)
   sheetAt(0,.012,.005,w-.031,h-.061,0xffffff,
      ['fall','bird','shore','trees','lake','night','flower','grand','glass','atlas'][sheet>>2],.211)
   for(let j=0;j<7;j++)sheetAt(.043+j*.009,-.112,.005,.005,.006+s.rnd()*.008,ink)
 }else if(k===1){
   sheetAt(0,0,.003,w,h,0xffffff,
     ['bike','week','good','flower','wren','loon','tunes','lake','gear','play'][sheet>>2])
 }else{
   sheetAt(0,0,.003,w,h,k===2?paper:tag)
   sheetAt(-.013,h*.285,.005,w*.633,k===2?.026:.018,brand)
   for(let j=0;j<4;j++){
     const len=w*(j===3?.49:.58+.22*s.rnd())
     sheetAt(-w*.39+len*.5,h*(.126-j*.118),.005,len,j===3?.007:.009,ink)
   }
   if(k===2)sheetAt(.037,-.101,.005,.094,.016,brand)
 }
 if(sheet%3===0)sheetAt(.013,h*.468,.008,.112,.038,0xecc875)
 else s.round(x-.39*h*a,y+.39*h*b,z+.011,.014,0,brand,6)
}
function pinboard(s,o){
 const w=o.w||2.08,h=o.h||1.3
 const y=o.y||1.82
 s.box(0,y,0,w+.146,h+.146,.088,walnut,WOOD)
 s.box(0,y,.051,w,h,.041,0xb26d37,STONE)
 s.box(0,y-h*.5-.039,.066,w+.165,.024,.129,oak,WOOD)
 for(const side of pegs)s.box(side*(w*.5+.038),y,.057,.033,h+.12,.024,brass)
 let left=-w*.5,right=w*.5
 for(const b of o.bills||[]){
   const {u,v,w:a,h:d,id}=b
   if(u<0)left=u+a*.5+.036
   else right=u-a*.5-.036
   s.panel(u+.018,v-.021,.081,a+.017,d+.031,0x813f22)
   s.panel(u,v,.09,a+.021,d+.022,paper)
   s.picture(u,v,.097,a,d,id,null,.107)
   // Little tear-off tickets, with a couple already taken.
   const n=11,pitch=a/n
   for(let i=0;i<n;i++){
     if(i===(id+4)%9||i===id%4)continue
     const x=u+(i-5)*pitch,bottom=v-d*.5-.049
     s.panel(x,bottom,.096,pitch*.87,.078,cream)
     s.panel(x,bottom+.009,.1,.01,.044,navy)
     s.panel(x,bottom-.019,.102,.017,.009,port)
   }
   for(const k of pegs){
     const x=u+k*(a*.5-.037),top=v+d*.5-.031
     s.round(x,top,.115,.019,0,port,8)
     s.round(x-.005,top+.007,.119,.006,0,honey,6)
   }
 }
 const columns=max(1,floor((right-left)/.357)),rows=max(2,min(5,floor(h/.318)))
 const head=floor(s.rnd()*40)
 for(let i=0;i<columns*rows;i++){
   const j=i%columns,row=floor(i/columns)
   const edge=j===0||j===columns-1
   const x=left+(j+.5)*(right-left)/columns+(s.rnd()-.5)*(edge?.077:.227)
   const v=y+(row+.5-rows*.5)*(h-.122)/rows+(s.rnd()-.5)*.159
   const z=.077+(j%2+row%2*2)*.015
   leaflet(s,x,v,z,(head+i*7)%40,(s.rnd()-.5)*.572)
 }
}
function poster(s,o){
 if(o.hanging||!o.fixed&&o.frame!==brass)for(const k of pegs){
   const x=k*o.w*.357,h=(o.y||1.87)+(o.h||.941)*.5
   s.box(x,(h+s.overhead())*.5,0,.022,s.overhead()-h,.022,ink)
   s.turn(x,h+.012,0,.036,.038,.089,6,brass)
 }
 s.picture(0,o.y||1.87,0,o.w||1.872,o.h||.941,o.id,o.frame||oak,o.glow)
}
function flag(s,o){
 const {h=1.55,w=.781,c=port,id='loon',y=2.26}=o
 s.cut([0,y-h],[w/2,y-h*.771],[w/2,y],[-w/2,y],0,.033,c,LINEN)
 s.cut([0,y-h],[-w/2,y],[-w/2,y-h*.771],null,0,.031,c,LINEN)
 s.box(0,y+.018,0,w+.135,.042,.044,brass)
 for(const u of pegs)s.pole([w*.411*u,y,0],[w*.411*u,s.overhead(),0],.008,ink,4)
 s.picture(0,y-h*.366,.022,w*.832,w*.416,id,null,0)
 for(const q of pegs)s.line(0,y-.103+(q*.016),.021,w-.028,.014,honey)
}
function clock(s,o){
 const k=o.r||.519,h=o.y||2.13
 s.pole([0,h+k-.024,0],[0,s.overhead(),0],.025,brass,6)
 s.round(0,h,0,k,0,walnut,30)
 s.round(0,h,.012,k*.923,0,cream,30)
 s.round(0,h,.026,k*.951,k*.915,brass,30)
 for(let i=0;i<12;i++){
   const t=i*tau/12
   s.bar(.671*k*sin(t),h+.671*k*cos(t),.84*k*sin(t),h+.84*k*cos(t),.034,.053*k,.012,navy)
 }
 for(const [speed,y] of [[12,.716],[1,.489]]){
   s.moving(0,h,.05+y*.016,(obj,time,_,day,hour)=>{obj.rotation.z=-hour*PI/6*speed},q=>{
     q.box(0,.5*k*y,0,.053*k,y*k,.017,ink)
   })
 }
 s.round(0,h,.086,.069*k,0,port,10)
}
export const basics={fern,rug,lamp,shelf,table,couch,pinboard,poster,flag,clock,
 chair(s,o){chair(s,0,0,0,o.c||port,o.h)},
 desk(s,o){table(s,{...o,read:true})}}
