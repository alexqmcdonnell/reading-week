// Alces alces · an old bull with one old broken tine and one long
// pendant under his throat. A moose's pendant is called its bell.
import {PI,sin,cos,max,min,sqrt,abs,mix,clamp,hypot,smooth,Sculpt,tint,sides,sweep,ink,linen,eye,mark} from './parts.js'
const bark=0x643730,fur=0x63362a,rump=0x784739,coal=0x382328,
 sable=0x44262a,glaze=0x865347,grey=0xb69577,fawn=0xc89568,hoof=0x322332
const amber=0xc58147,palm=0xdba369,bleach=0xf8ce8e
function shovel(m,s){
 // The polished tips come through the dark velvet first.
 const R=(a,b,r,h,c=amber)=>m.rod([s*a[0],a[1],a[2]],[s*b[0],b[1],b[2]],r,c,6,h)
 R([0,0,0],[.113,.013,0],.039,.044)
 R([.109,.015,0],[.341,.11,.048],.046,.066)
 const first=[.165,.028,.019]
 R(first,[.242,.047,-.13],.043,.049)
 R([.242,.047,-.13],[.343,.12,-.234],.045,.018,palm)
 R([.301,.089,-.197],[.332,.167,-.304],.032,.002,bleach)
 R([.201,.046,-.093],[.201,.113,-.208],.023,.002,palm)
 R([.258,.052,-.123],[.311,.147,-.111],.022,.005,bleach)
 const slab=(u,a,z)=>[u*s,a,z]
 const key=slab(.385,.142,.072),edge=[]
 for(let i=0;i<=11;i++){
   const phase=i*(PI*1.61/11)-1.832,u=cos(phase),v=sin(phase)
   const d=.195+.014*sin(i*19+s)
   const x=.408+d*u,y=.198+.097*u+.078*v,z=.094+.242*v
   edge.push(slab(x,y,z))
   if(i>8)continue
   const x1=x+.099*u,y1=y+.115+.032*cos(i*2.4),z1=z+.068*v
   R([x,y-.007,z],[x1,y1,z1],.034,.022,palm)
   const end=[x1+.052*u-.02,y1+.115+(i%3)*.038,z1+.028*v-.014]
   if(s>0&&i===6)R([x1,y1,z1],[x1+.014,y1+.012,z1],.02,.016,palm)
   else R([x1,y1-.006,z1],end,.023,.001,bleach)
 }
 for(let i=0;i<edge.length;i++){
   const p=edge[i],q=edge[(i+1)%edge.length]
   const a=p.slice(),b=q.slice();a[1]-=.021;b[1]-=.021
   mark(m,[key,p,q],i%3?0xe4a365:0xf1b870)
   mark(m,[[key[0],key[1]-.039,key[2]],b,a],i%2?0xbd7849:0xab6739)
   mark(m,[p,a,b,q],palm)
 }
}
function forehead(m){
 m.joint(2)
 sweep(m,fur,[[-.319,.018,.038,-.065],[-.26,.105,.148,-.03],[-.166,.163,.19,-.016],
   [-.031,.177,.205,.004],[.115,.142,.173,.011],[.171,.017,.045]],11)
 // Overhanging muzzle, nostrils and a narrow strip of lip.
 sweep(m,glaze,[[-.583,.0,.0,-.226,coal],[-.544,.098,.091,-.202,sable],
   [-.484,.135,.12,-.184,glaze],[-.373,.123,.114,-.151,0xa76849],
   [-.264,.098,.148,-.084,glaze],[-.148,.124,.136,-.031,fur]],12,2.73)
 for(const s of sides){
   m.oval(s*.071,-.179,-.537,.032,.027,.023,coal,7)
   m.oval(s*.069,-.18,-.541,.021,.017,.024,ink,7)
   m.rod([s*.102,-.269,-.472],[s*.121,-.207,-.159],.009,0xc09067,6,.023)
   m.rod([s*.153,.068,-.137],[s*.152,.091,-.052],.018,0xad714d,6,.006)
 }
 m.joint(5)
 sweep(m,0xad7d61,[[-.323,0,0,-.047],[-.284,.075,.052,-.044],[-.119,.103,.077,-.002],
   [.033,.103,.067,.032],[.138,.045,.026,.041]],10)
 m.joint(6)
 m.section(0,0,.005,coal,[[-.478,0,0,-.044],[-.362,.062,.071,-.027],[-.223,.051,.061,.014],
   [-.109,.085,.111],[0,.039,.08]],8)
 m.pipe([[0,-.417,-.01,.05],[0,-.501,-.042,.037],[0,-.542,-.061,.001]],.034,sable,6)
 m.joint(7)
 eye(m,.151,.018,0,.036,0xefa04f)
 for(const s of sides){
   m.joint(s<0?3:4)
   m.section(0,0,0,rump,[[0,.021,.032],[.093,.074,.047],[.164,.073,.049],[.231,.035,.028],[.264,0,0]],8)
   m.section(0,0,0,grey,[[.019,.007,.011,-.033],[.109,.046,.024,-.029],[.182,.041,.021,-.031],[.237,0,0,-.02]],7)
   m.joint(s<0?8:9)
   shovel(m,s)
 }
}
export function moose(){
 const m=new Sculpt()
 m.joint(0)
 // Broad shoulders and deep chest against the lean hindquarters.
 sweep(m,rump,[[-.995,.011,.022,.154],[-.895,.27,.358,.122,bark],
   [-.612,.351,.499,.088,bark],[-.424,.352,.514,.081,fur],
   [.063,.333,.438,.02,rump],[.46,.27,.34,.056,rump],
   [.716,.271,.357,.054,fur],[.889,.213,.27,.105],[.988,.026,.031,.078]],13,2.17)
 m.oval(0,.31,-.576,.288,.324,.352,sable,10)
 for(let i=0;i<13;i++){
   const z=-.938+i*.073
   const y=.613-(z+.596)**2*.63
   m.rod([0,y-.109,z],[0,y+.028+.016*sin(i*3.69),z-.09],.097,coal,6,.013)
 }
 m.oval(0,-.216,.043,.19,.203,.434,0x9d6c53,9)
 m.oval(0,-.02,.881,.177,.193,.084,fawn,8)
 m.joint(10);m.oval(0,-.058,.022,.076,.099,.051,sable,8)
 m.joint(1)
 sweep(m,bark,[[-.776,.015,.024],[-.601,.135,.166,.044,fur],[-.336,.168,.254,.033],
   [-.062,.248,.329,.011,sable],[.215,.151,.212]],10)
 for(let i=0;i<8;i++){
   const z=-.469+i*.072
   m.rod([0,.164,z],[0,.306+.093*i/8,z+.059],.074,i%3?coal:sable,5,.002)
 }
 forehead(m)
 for(let i=0;i<4;i++){
   // Sculpt each section so its far joint can be placed on terrain.
   const rear=i>=2
   m.joint(11+i*3)
   m.section(0,0,0,fur,[[-1,.066,.072,0,0,.92,glaze],[-.82,.089,.091],
     [-.559,.137,.179,rear?.094:-.012],[-.19,.166,rear?.286:.236,rear?.093:.006],
     [.132,.139,.203,.072],[.31,.017,.024,.062]],8)
   m.joint(12+i*3)
   m.section(0,0,0,grey,[[-1,.039,.048],[-.73,.037,.041],
     [-.26,.048,.054],[0,.071,.097,0,0,1,0x916650],[.072,.023,.024]],7)
   m.joint(13+i*3)
   m.oval(0,-.015,.017,.053,.061,.049,grey,8)
   m.section(0,0,0,hoof,[[-.124,0,0,-.021],[-.117,.072,.112,-.033],
     [-.077,.066,.081,-.018],[-.027,.054,.057],[0,.011,.018]],9)
   m.rod([0,-.109,-.149],[0,-.072,-.095],.005,ink,5,.017)
 }
 return m.finish()
}
