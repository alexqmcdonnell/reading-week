// The Barn. Maple court with patched faces, hand-painted lines, loose
// entrance gaps and two low-slung goals for the rec league.
import {E,N,W} from './objects.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,steel,tile,honey,dark,navy,clay,leaf,moss,paint,WOOD,LINEN,STONE,TILE,FLATINK,tau} from './studio.js'
import {stamp,graphics} from './press.js'
import {SIGN} from '../college/fabric.js'
import {choice,cup,bottle} from './home.js'
import {scoreboard} from './score.js'
const {sin,cos,PI,abs}=Math
const sides=[-1,1]
function rink(s){
 const rule=0xb93936,blue=0x32568a
 s.box(0,.031,0,34.087,.011,16.051,0xe9c78e,WOOD,'t')
 // Board repairs. Set end grain and duller stripes into the old maple.
 for(let j=-15;j<=15;j++)s.box(0,.036,j*.514,33.883,.003,.019,0xa1794c,WOOD,'t')
 for(let i=0;i<68;i++){
   const x=28*(s.rnd()-.5),z=.514*(i%30-15)+.257
   s.box(x,.036,z,1.4+s.rnd()*2.63,.0024,.489,choice(s,[0xe0bd8c,0xf0cf99,0xdeb785]),WOOD,'t')
 }
 const ring=(x,z,a,b,c,h=.04,lo=0,hi=tau)=>{
   function point(t,r){return [x+r*sin(t),h,z+r*cos(t)]}
   for(let j=0;j<40;j++){
     const u=lo+(hi-lo)*j/40,v=lo+(hi-lo)*(j+1)/40
     s.q(point(u,b),point(v,b),point(v,a),a>0?point(u,a):null,c)
   }
 }
 for(const k of sides){
   s.box(k*5.475,.039,0,.18,.003,15.96,blue,FLATINK,'t')
   s.box(k*15,.039,0,.088,.003,15.96,rule,FLATINK,'t')
   ring(k*15,0,0,2.164,0x81b1b0,.041,k>0?PI:0,k>0?tau:PI)
   ring(k*15,0,2.059,2.163,rule,.042,k>0?PI:0,k>0?tau:PI)
   for(const j of sides){
     const x=k*10.661,z=j*4.302
     ring(x,z,1.93,2,rule)
     ring(x,z,0,.253,rule)
     ring(k*4.203,z,0,.211,rule)
     for(const u of sides)for(const v of sides){
       s.box(x+u*.746,.039,z+v*.396,.568,.004,.063,rule,FLATINK,'t')
       s.box(x+u*.494,.04,z+v*.701,.063,.004,.672,rule,FLATINK,'t')
     }
   }
 }
 for(let i=0;i<40;i++)s.box(0,.039,.394*(i-19.5),.153,.002,.332,i%2?rule:0xf5e2b7,FLATINK,'t')
 ring(0,0,2.862,2.963,blue,.043)
 ring(0,0,0,2.291,cream,.044)
 ring(0,0,2.181,2.288,port,.046)
 s.q([-1.78,.048,.873],[1.78,.048,.873],[1.78,.048,-.873],[-1.78,.048,-.873],0xffffff,SIGN,stamp(graphics.loon))
 for(const k of sides){
   s.at(k*15,0,k<0?E:W,()=>goal(s))
   // Soft-edged yellow toe boards pick out both arena entrances.
   for(const j of sides){
     const x=j*9.59
     s.box(x,.14,8.061*k,14.792,.196,.126,brass)
     s.box(x,.581,8.061*k,14.792,.758,.119,cream)
     s.box(x,.992,8.061*k,14.894,.078,.229,port)
     for(let i=-3;i<=3;i++)s.box(x+i*1.97,.592,8.061*k,.032,.811,.125,steel)
     const posters=['grand','ice','flower','loon','bike','tunes']
     const face=k>0?N:0
     s.at(x,8.061*k,face,()=>{
       for(let i=0;i<6;i++)s.picture(-6.019+i*2.401,.579,.089,1.796,.491,posters[(i+(k>0?2:0))%6],null)
     })
   }
   s.box(k*17.09,.14,0,.126,.196,16.246,brass)
   s.box(k*17.09,.581,0,.117,.758,16.242,cream)
   s.box(k*17.09,.992,0,.228,.081,16.289,port)
   for(let i=-3;i<=3;i++)s.box(k*17.09,.593,2.036*i,.123,.804,.033,steel)
 }
}
function goal(s){
 s.spot(0,-.556,2.441,.852,.48)
 const red=0xce322c
 for(const k of sides){
   const x=1.6*k
   s.turn(x,.044,0,.047,.047,1.338,8,red)
   s.pole([x,1.362,0],[x*.96,1.16,-.769],.044,cream,6)
   s.pole([x*.96,1.16,-.769],[x*.896,.08,-1.119],.037,cream,6)
   s.pole([x,.076,0],[x*.896,.089,-1.119],.047,red,7)
   for(let j=1;j<=5;j++){
     const u=j/6
     s.pole([x*(1-u*.104),.078,-1.119*u],[x*(1-u*.04),1.366-.206*u,-.769*u],.009,cream,4)
   }
   for(let j=1;j<=6;j++){
     const u=j/7
     s.pole([x,.086+1.272*u,0],[x*(.896+.064*u),.08+1.08*u,-1.119+.35*u],.008,cream,4)
   }
 }
 s.pole([-1.6,1.362,0],[1.6,1.362,0],.048,red,9)
 s.pole([-1.536,1.16,-.769],[1.536,1.16,-.769],.036,cream,7)
 s.pole([-1.434,.08,-1.119],[1.434,.08,-1.119],.051,red,7)
 for(let j=-9;j<=9;j++){
   const x=j*.16
   s.pole([x,1.361,0],[x*.96,1.16,-.769],.011,cream,4)
   s.pole([x*.96,1.16,-.769],[x*.896,.076,-1.119],.011,cream,4)
 }
 for(let j=1;j<=6;j++){
   const u=j/7,w=1.6*(.896+.064*u),y=.08+1.08*u,z=-1.119+.35*u
   s.pole([-w,y,z],[w,y,z],.009,cream,4)
 }
}
function sticks(s){
 s.spot(0,0,1.34,.611,.61)
 s.box(0,.326,0,1.828,.541,.576,navy,WOOD)
 s.box(0,.596,0,1.872,.089,.606,brass)
 s.picture(-.241,.343,.31,.784,.369,'ice',null)
 for(let i=-3;i<=3;i++){
   const x=-.286+i*.167,c=i%2?ink:ash
   s.bar(x,.631,x+.106,1.69,.054,.059,.053,c)
   s.bar(x+.106,1.69,x+.112,1.799,.054,.073,.057,port)
   s.box(x,1.137,.066,.053,.069,.061,i%2?cream:port)
 }
 // One obvious stick and the bucket of balls.
 s.bar(.171,.443,.897,1.623,.379,.076,.074,pine)
 s.bar(.171,.443,-.403,.403,.379,.123,.081,ink)
 s.bar(.791,1.485,.938,1.686,.379,.091,.079,port)
 s.turn(.606,.616,-.034,.136,.176,.185,9,spruce)
 for(let j=0;j<6;j++)s.oval(.611+.112*sin(j),.804,-.034+.112*cos(j),.063,.063,.063,j%2?honey:clay,7)
}
function bleachers(s,o){
 const n=o.n||8,w=n*.741,c=o.c||port
 s.spot(0,0,w*.707,2.103,.469)
 s.box(0,.401,.017,w,.741,2.153,walnut,WOOD)
 for(let j=0;j<3;j++){
   const z=.826-j*.861,y=.449+j*.439
   s.box(0,y-.225,z,w,.438,.858,oak,WOOD)
   s.box(0,y,z,w+.06,.054,.869,pine,WOOD)
   s.box(0,y-.058,z+.436,w,.044,.023,brass)
   for(let i=0;i<n;i++){
     const x=(i+.5-n*.5)*.741
     s.box(x,y+.068,z+.114,.628,.081,.477,c,LINEN)
     s.box(x,y+.296,z-.116,.606,.505,.092,c,LINEN)
     s.panel(x,y+.417,z-.062,.106,.038,cream)
   }
 }
}
function lockers(s,o){
 const {n=7,c=sea}=o
 for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*.558
   s.box(x,1.007,0,.55,1.981,.552,0x42605f)
   s.box(x,1.027,-.277,.529,1.817,.022,0x738e83)
   for(let k=0;k<2;k++)s.box(x+(k?1:-1)*.221,1.027,-.287,.032,1.792,.024,steel)
   s.box(x,1.011,.282,.533,1.864,.052,c)
   for(let q=0;q<4;q++)s.line(x,1.643+q*.058,.312,.301,.031,navy)
   s.box(x+.137,1.057,.333,.119,.203,.041,steel)
   s.box(x+.141,1.028,.366,.052,.087,.029,ink)
   s.round(x+.141,1.079,.398,.027,0,brass,8)
   s.line(x,1.45,.321,.231,.095,cream)
   s.line(x,1.44,.339,.181,.043,navy)
 }
 // In the dorms the backs face the common room. Make a notice rail
 // out of the top seam, with screen prints tucked under brass magnets.
 if(n>=4&&s.b.kind==='dorm'){
   const count=Math.floor(n/2.1)
   for(let j=0;j<count;j++){
     const u=(j+.5-count*.5)*1.184
     s.at(u,-.301,PI,()=>{
       const y=1.199+(j%2)*.179
       s.picture(0,y,0,.956,.596,['bird','camp','week','trees'][j%4],null,.053)
       for(const k of sides)s.round(.379*k,y+.232,.014,.023,0,brass,7)
     })
   }
 }
 s.spot(0,0,n*.39,.557)
}
export const sportArt={rink,bleachers,scoreboard,sticks,lockers}
export function arena(l){
 const {put,block,mark,resident,lamp,rug,plant,sit}=l
 put('rink',0,0)
 for(const k of sides){
   // The goals are deliberately left open from the field side.
   block(16.026*k,0,.109,2.942,0,1.024)
   for(const j of sides)block(k*15.543,j*1.547,1.095,.082,0,1.319)
   put('scoreboard',k*18.365,0,k<0?E:W)
   for(const j of sides){
     const x=9.714*j,z=13.034*k
     put('bleachers',x,z,k<0?0:N,{n:13,c:k<0?navy:port})
     block(x,z,9.634,2.599,0,1.837)
     put('poster',x,17.346*k,k<0?0:N,{y:2.576,w:4.467,h:1.965,id:k>0?'ice':'grand'})
     put('flag',14.443*j,15.099*k,k<0?0:N,{w:1.479,y:4.268,h:2.866,id:'loon',c:k>0?port:spruce})
     put('bunting',9.64*j,8.507*k,k<0?0:N,{w:13.757,n:23,y:4.06,fall:.681,c:k>0?port:navy})
     put('lockers',21.696*j,14.536*k,k<0?0:N,{n:11,c:k>0?sea:port})
     block(21.696*j,14.536*k,6.097,.542,0,2.013)
     put('couch',22.244*j,11.993*k,k<0?N:0,{w:4.922,c:j>0?spruce:navy})
     block(22.244*j,11.993*k,4.904,.82,0,1.01)
     resident(j>0?'cheer':'talk',x+.712,10.318*k,k<0?N:0,'rec league')
     if(j>0)sit('talk',22.214*j,12.041*k,k<0?0:N,'goalie')
   }
   put('sticks',2.747,8.883*k,k>0?0:N)
   block(2.747,8.883*k,1.824,.605,0,1.154)
   mark('hockey',2.747,8.883*k,k>0?0:N,1.047,1.198)
   resident('talk',4.337,9.018*k,k>0?E:W,'rec volunteer',{staff:k>0})
   put('cardDesk',23.878*k,.972,k>0?W:E,{w:6.013})
   block(23.878*k,.972,5.96,.802,k>0?W:E,1.309)
   put('pinboard',27.264*k,1.065,k>0?W:E,{w:5.41,h:2.054})
   put('poster',27.402*k,-6.801,k>0?W:E,{w:4.07,h:1.765,id:'ice'})
 }
 for(const x of [-21,-11.33,-3.89,3.89,11.33,21])for(const z of [-12.974,-4.006,4.006,12.974])lamp(x,z,3.817,6.83,'dome',{c:ink})
}
