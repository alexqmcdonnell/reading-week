import {offset} from '../shore.js'
import {ASHLAR,WOOD,PARQUET,FLAT,BOARD} from '../college/fabric.js'
import {run} from '../college/walls.js'
const {abs,hypot,min,max,round,PI}=Math
const amber=0xffdc96,spruce=0x194344,oak=0xb57444,walnut=0x59332a,
 brass=0xe5af55,claret=0x983743,cream=0xffe3b7,ink=0x232f38
const sides=[-1,1]
function finish(b){return b.id==='stage'?0x843140:b.id==='archives'?0x205350:0x20454b}

// Reserve the ceiling, opening and jambs even while the façade streams.
// Smooth contact underfoot follows the nosings, not the vertical risers.
// The upper guard is see-through to the camera. The floor and steps stop it.
export function obstacles(g,s){
 const b=s.b,l=b.loft
 function block(x,z,w,d,low,high,tag){
   const [u,v]=offset(b,x,z)
   g.world.box(u,v,w,d,b.rot,b.y+low,b.y+high,tag)
 }
 block(0,0,b.w,b.d,l?.top??b.ceiling,s.cap+.22,'ceiling')
 if(!l)return
 const h=l.rise
 for(const [x,u,z,v] of l.panels)block((x+u)/2,(z+v)/2,u-x,v-z,b.ceiling,h,'ceiling')
 if(b.id==='bell')block(0,9.15,8.674,7.82,b.ceiling,l.top,'wall')
 for(const [x,z,u,v] of l.rails){
   block((x+u)/2,(z+v)/2,abs(x-u)+.11,abs(z-v)+.11,b.ceiling-.112,h+1.126,'soft')
 }
 for(const f of l.stairs){
   const half=f.w/2,run=f.length/14
   for(let j=0;j<14;j++){
     const z=f.v-run*(j+.5),top=(j+1)*h/14
     block(f.x,z,f.w,run,0,top,'ceiling')
     // Keep legacy positions, bike stands and ground-floor walkers out
     // of the casing. Leave a shoe radius and half-riser for the slope.
     if(top>.61)block(f.x,z,f.w,run,0,top-.61,'soft')
     // The sloping stringer crosses the lens at the foot of a turn.
     // Keep the balcony overhead see-through, but sweep this rail.
     for(const side of sides)block(f.x+side*half,z,.124,run+.016,0,top+.831,'furniture')
   }
   // Full-height casing closes the blind back of the stairs at ground level.
   block(f.x,f.z+.164,f.w,.325,0,h-.58,'wall')
 }
}
function rail(c,f,x,z,u,v,h,colour){
 const along=X=>abs(X-u)<.01,side=along(x)
 const len=hypot(u-x,v-z),midX=(u+x)*.5,midZ=(v+z)*.5
 const beam=(y,width,d,paint,q=c)=>q.box(midX,h+y,midZ,side?d:len,width,side?len:d,paint,WOOD)
 beam(-.137,.312,.198,walnut)
 beam(-.239,.026,.212,brass,f)
 beam(.081,.121,.16,colour)
 beam(.993,.085,.151,walnut)
 beam(.936,.043,.142,brass,f)
 const n=max(3,round(len/.386))
 for(let j=0;j<=n;j++){
   const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
   if(j===0||j===n||j%6===0){
     c.box(X,h+.558,Z,.177,1.118,.177,colour,WOOD)
     f.box(X,h+1.093,Z,.217,.095,.217,brass)
     f.turn(X,h+1.131,Z,.147,.064,.10,4,walnut,WOOD,PI/4)
   }else{
     f.box(X,h+.544,Z,.047,.83,.047,colour)
     f.box(X,h+.515,Z,.086,.093,.086,brass)
   }
 }
}
function flight(c,f,l,stair,colour,runner){
 const {x,z,v,w,n,length}=stair
 const rise=l.rise/n,run=length/n,h=l.rise
 for(let i=0;i<n;i++){
   const top=(i+1)*rise,y=top-.043,Z=v-(i+.5)*run
   c.box(x,top/2,Z,w-.026,top,run+.003,walnut,WOOD,'frl')
   c.box(x,y,Z+.012,w,.086,run+.031,oak,WOOD,'tfrl')
   c.box(x,top-.069,Z+.023,w*.7,.17,run+.038,runner,BOARD,'tf',.059)
   for(const side of sides)f.box(x+side*w*.314,top-.067,Z+.028,.047,.178,run+.045,brass,FLAT,'tf',.14)
   f.box(x,top-rise+.03,Z+run/2+.058,w*.7,.025,.033,brass,FLAT,'ft')
 }
 for(const side of sides){
   const X=x+side*w*.5
   // Long uninterrupted rails make the pitch legible from downstairs.
   for(const q of [c,f])q.face(X,v,PI*.5)
   c.bar(0,.104,length,h+.104,0,.214,.139,colour,WOOD)
   c.bar(0,.972,length,h+.972,0,.116,.155,walnut,WOOD)
   f.bar(0,.912,length,h+.912,0,.045,.166,brass)
   f.bar(0,.413,length,h+.413,0,.034,.06,brass)
   c.face();f.face()
   for(let j=0;j<=n;j++){
     const major=j%7===0,y=j*rise,Z=v-j*run
     if(!major){
       f.box(X,y+.552,Z,.048,.78,.053,colour,WOOD,'frlb')
       f.box(X,y+.672,Z,.083,.115,.081,brass,FLAT,'frlb')
       continue
     }
     c.box(X,y+.537,Z,.174,1.114,.174,colour,WOOD)
     f.box(X,y+.932,Z,.194,.061,.194,brass)
     if(j===0){
       c.box(X,y+.149,Z,.292,.301,.292,walnut,WOOD)
       c.turn(X,y+1.055,Z,.14,.225,.106,8,brass)
       c.turn(X,y+1.161,Z,.166,.139,.359,8,amber,FLAT,0,true,.995)
       c.turn(X,y+1.521,Z,.209,.059,.143,8,colour)
       f.turn(X,y+1.66,Z,.051,.028,.087,7,brass)
     }else f.box(X,y+1.086,Z,.193,.085,.193,brass)
   }
   // Panelling and shadow moulding under each flight.
   f.face(X,v,PI*.5)
   f.bar(.79,.127,length,.127,0,.159,.126,oak,WOOD)
   f.bar(.736,.132,length,h-.281,0,.104,.132,oak,WOOD)
   for(let j=4;j<=n;j+=3){
     const H=j*rise-.245
     f.box(j*run-.062,H*.5,0,.109,H,.114,oak,WOOD,'frlb')
   }
   f.face()
 }
 c.box(x,h*.5-.041,z+.013,w,h-.082,.062,colour,BOARD)
 for(const j of sides)f.box(x+j*w*.44,h*.5-.049,z-.031,.111,h-.114,.135,oak,WOOD)
}
export function galleryShell(s){
 const {b,core:c,lining:f}=s,l=b.loft
 c.face();f.face()
 const colour=finish(b),h=l.rise,top=l.top
 for(const [x,u,z,v] of l.panels){
   c.box((x+u)/2,h-.052,(z+v)/2,u-x,.147,v-z,b.id==='archives'?0xdeae78:0xce9262,PARQUET,'t',.067)
 }
 c.box(0,top+.055,0,b.w-.33,.11,b.d-.33,cream,BOARD,'u',.169)
 const n=round(b.d/3.8)
 for(let j=0;j<n;j++){
   const z=((j+.5)/n-.5)*(b.d-.32)
   c.box(0,top-.088,z,b.w-.335,.176,.213,walnut,WOOD,'fbu')
   f.box(0,top-.176,z,b.w-.348,.046,.267,brass,FLAT,'fbu')
 }
 // A box on the lift casing forms the back of the landing.
 if(b.id==='bell'){
   c.box(0,h+(top-h)*.5,9.13,8.476,top-h,7.87,colour,BOARD,'brl')
   f.box(0,h+.28,5.145,8.499,.532,.11,walnut,WOOD)
   f.box(0,h+.571,5.128,8.516,.071,.146,brass)
 }
 for(const r of l.rails)rail(c,f,...r,h,colour)
 for(const step of l.stairs)flight(c,f,l,step,colour,b.id==='archives'?spruce:claret)
 c.face();f.face()
}

// Real paired lights instead of a painted reflection. Preserve the seeded
// façade sequence used by the later roofline, including the blind bays.
export function galleryFace(s,a){
 const {b,wall,mat,core:c,lining:f,glass:g,trim,frame,storey}=s
 f.face(a.U,a.V,a.a)
 const h=b.ceiling,n=a.n,m=a.m
 const colour=finish(b),pair=b.id==='archives'&&m>3.62
 const front=a.side==='front',hall=b.id==='bell'
 for(let i=0;i<s.upper;i++){
   const base=h+i*storey+.01,H=base+storey
   const tall=i===0,lo=base+(hall?.741:.675),hi=H-(tall?.402:.609),Y=(lo+hi)/2
   const radius=min(m*.35,pair?1.135:1.046)
   // Nominal widths telescope through both courses of stone.
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*m
     if(!front||!hall||abs(x)>=4.87){
       s.R()
       if(pair)s.R()
     }
     const blind=front&&(hall?abs(x)<4.87:b.id==='stage'?abs(x)<5.62:abs(x)>10)
     if(blind){
       c.box(x,(base+H)*.5,0,m,storey,.34,wall,mat,'f')
       f.box(x,(base+H)*.5,-.137,m,storey,.088,colour,BOARD,'b',.114)
       continue
     }
     const anchor=x+(m*.5+radius)*.5
     for(const k of sides){
       const X=x+(anchor-x)*k
       c.box(X,(base+H)*.5,0,m*.5-radius,storey,.34,wall,mat,k>0?'fl':'fr')
       f.box(X,(base+H)*.5,-.154,m*.5-radius,storey,.052,s.inside,FLAT,'b',.158)
       c.box(x+k*(radius-.032),Y,0,.079,hi-lo,.191,frame,WOOD,'frlb')
       c.box(x+k*(radius+.05),Y,.196,.111,hi-lo+.107,.112,trim,ASHLAR,'frl')
       f.box(x+k*(radius+.06),Y,-.197,.132,hi-lo+.095,.124,colour,WOOD,'brl')
       f.box(x+k*(radius+.057),Y,-.259,.044,hi-lo+.072,.036,brass,FLAT,'b')
     }
     const w=2*radius
     c.box(x,(lo+base)/2,0,w,lo-base,.34,wall,mat,'ft')
     c.box(x,(hi+H)/2,0,w,H-hi,.34,wall,mat,'fu')
     f.box(x,(lo+base)/2,-.152,w,lo-base,.055,s.inside,FLAT,'b',.136)
     f.box(x,(hi+H)/2,-.152,w,H-hi,.055,s.inside,FLAT,'b',.125)
     g.panel(x,Y,.016,w,hi-lo,0xffffff)
     c.box(x,Y,0,pair?.114:.073,hi-lo,.116,frame,WOOD,'frlb')
     c.box(x,hi-.53,0,w,.075,.127,frame,WOOD,'ftbu')
     f.box(x,Y-.29,0,w,.044,.103,frame,WOOD,'ftbu')
     c.box(x,lo-.054,.078,w+.41,.119,.356,trim,ASHLAR,'frltu')
     c.box(x,hi+.059,.178,w+.29,.146,.179,trim,ASHLAR,'frlu')
     f.box(x,lo-.014,-.179,w+.365,.094,.28,oak,WOOD,'btrlu')
     f.box(x,hi+.042,-.184,w+.315,.133,.152,colour,WOOD,'bru')
     if(!tall||b.id==='stage'){
       for(const side of sides)f.bar(x+side*.481,hi-.495,x,hi-.055,-.102,.047,.048,brass)
       f.round(x,hi-.314,.078,.089,0,brass,7)
     }
   }
   if(i){
     c.box(0,base,.166,run(a,a.L,.166,.162),.143,.162,trim,ASHLAR,'ftu')
     f.box(0,base,-.193,a.L-.318,.214,.125,colour,WOOD,'btu')
     f.box(0,base-.077,-.259,a.L-.341,.045,.04,brass,FLAT,'b')
   }
 }
 f.box(0,h+.41,-.184,a.L-.326,.342,.145,colour,WOOD,'bt')
 f.box(0,h+.604,-.218,a.L-.338,.064,.143,brass,FLAT,'bt')
}
