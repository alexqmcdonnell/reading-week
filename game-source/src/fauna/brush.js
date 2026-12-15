// Vulpes vulpes. Black stockings, thick white brush and the backs
// of the ears almost pitch black. Its four paws use the same measured
// stride as the moose, but on opposing diagonals at a trot.
import {Sculpt,PI,TAU,sin,cos,abs,min,max,clamp,smooth,mix,blink,joint,
    sides,eye,ink,linen,cream,sweep,tint,blend,mark} from './parts.js'
import {four,parents} from './hoof.js'
import {clippings,nose} from './tuft.js'
const red=0xe46232,back=0xb23c23,cider=0xf78c34,fur=0xff912c,shadow=0x95341e,
      coal=0x3a2430,black=0x2e202a,soot=0x512731,warm=0xffbf72
function face(m){
 m.joint(2)
 sweep(m,red,[[-.13,.01,.01],[-.093,.065,.049,.006,cider],[-.046,.097,.091,.022,fur],
    [.02,.099,.098,.016,red],[.073,.071,.069,.016],[.09,.011,.021]],11)
 for(const s of sides){
   m.oval(s*.06,-.022,-.017,.039,.04,.06,linen)
   m.rod([s*.063,-.027,-.013],[s*.127,.007,.031],.04,linen,6,.001)
   m.rod([s*.07,-.033,-.007],[s*.119,-.025,.044],.027,cream,6,.001)
   m.rod([s*.068,.002,-.007],[s*.126,.032,.031],.034,cider,6,.001)
   m.rod([s*.066,.052,-.068],[s*.074,.071,-.032],.009,warm,6,.0023)
   m.joint(s<0?3:4)
   m.section(0,0,0,black,[[0,.037,.03],[.048,.048,.026],[.087,.022,.014],[.13,.002,.004,-.005]],8)
   m.section(0,0,0,red,[[.008,.044,.026,-.009],[.044,.042,.019,-.012],
      [.118,.001,.001,-.011]],8)
   m.section(0,0,0,0xe47663,[[.016,.03,.018,-.019],[.041,.031,.013,-.023],
      [.101,.001,.001,-.017]],8)
   m.rod([s*.007,.026,-.028],[s*.021,.066,-.029],.015,warm,6,.001)
   m.joint(2)
 }
 sweep(m,cream,[[-.198,.008,.004,-.023],[-.157,.025,.022,-.021],
    [-.099,.048,.037,-.021],[-.058,.057,.037,-.031]],8)
 sweep(m,cider,[[-.178,.016,.011,-.008],[-.139,.025,.023,-.003],
    [-.097,.045,.037,.017],[-.043,.061,.064,.018,fur]],8)
 m.oval(0,-.005,-.184,.022,.015,.017,ink,9,5,2.7)
 m.oval(-.003,.004,-.193,.011,.005,.006,0x80797f,7,4)
 for(const s of sides)m.rod([s*.018,-.03,-.169],[s*.048,-.029,-.088],.0023,coal,4,.0034)
 m.joint(5)
 m.oval(0,0,0,.032,.012,.044,linen,8)
 m.joint(7)
 eye(m,.066,.027,-.076,.0214,0xf9a82c)
}
function brush(m){
 m.joint(10)
 sweep(m,back,[[-.053,.041,.052],[.065,.064,.068,-.007],[.146,.082,.083],[.193,.061,.064]],10)
 m.joint(23)
 sweep(m,red,[[-.042,.057,.074],[.051,.091,.097],[.134,.089,.092,-.006,cider],[.207,.063,.081]],10)
 m.joint(24)
 sweep(m,linen,[[-.049,.066,.076,-.003,cider],[.002,.082,.081,.003,cider],
    [.039,.072,.078],[.109,.037,.049],[.197,0,0,.012]],10)
 for(const s of sides){
   m.rod([s*.038,.028,.092],[s*.028,.047,.163],.017,cream,5,.001)
   m.rod([s*.058,-.006,-.003],[s*.059,-.018,.064],.022,cider,5,.001)
 }
}
export function fox(){
 const m=new Sculpt()
 m.joint(0)
 sweep(m,red,[[-.32,.008,.022],[-.25,.101,.144,.016],[-.112,.122,.148,0,cider],
    [.077,.091,.117,.016,red],[.198,.119,.137,.002,back],[.287,.081,.087,.022],[.326,.012,.022]],11)
 m.oval(0,-.091,-.064,.088,.052,.164,warm)
 m.oval(0,-.054,-.221,.084,.115,.088,linen)
 for(let i=0;i<6;i++){
   const z=-.021+i*.045
   m.rod([0,.102,z],[0,.136+.008*sin(i*2),z+.067],.035,back,5,.001)
 }
 m.joint(1)
 sweep(m,red,[[-.189,.062,.067],[-.117,.085,.098],[-.042,.105,.134,.023],[.097,.084,.118,.013]],9)
 m.oval(0,-.059,-.094,.079,.061,.095,cream)
 for(const s of sides){
   m.rod([s*.06,-.036,-.084],[s*.113,-.113,-.023],.039,linen,5,.001)
   m.rod([s*.064,.017,-.067],[s*.119,-.021,.049],.04,cider,5,.001)
 }
 face(m);brush(m);clippings(m)
 for(let i=0;i<4;i++){
   const rear=i>=2
   m.joint(11+i*3)
   m.section(0,0,0,rear?red:cider,[[-1,.024,.032,0,0,.94,soot],[-.86,.031,.032],
     [-.53,.047,rear?.069:.046,rear?.025:0],[-.14,.052,rear?.098:.054,rear?.018:0],
     [.15,.041,.046],[.3,.003,.004]],8)
   m.joint(12+i*3)
   m.section(0,0,0,black,[[-1,.023,.022],[-.74,.021,.023],[-.32,.023,.026],
    [0,.029,.037,0,0,1,soot]],8)
   m.joint(13+i*3)
   m.oval(0,-.015,0,.026,.032,.024,black,7)
   m.oval(0,-.034,-.017,.031,.024,.052,black,8)
   for(const j of sides)m.oval(j*.012,-.042,-.049,.016,.016,.018,ink,6)
 }
 return m.finish()
}
export const foxParents={...parents,23:10,24:23}
export function poseFox(g,n,b){
 const t=g.time+n.phase,beat=n.stride*TAU/.63,step=n.step
 const leap=n.leap||0,pounce=n.pounce||0,duck=n.duck||0,dig=n.dig||0
 const reply=n.state==='match'?n.echo:null
 const age=g.time-(n.fleckAt??-16)
 const sniff=age<1.4?smooth(.452,.886,age)*smooth(1.291,1.106,age):0
 const shake=age<1.7?smooth(1.124,1.244,age)*smooth(1.68,1.364,age):0
 const shakeYaw=shake*sin((age-1.19)*31)
 const spring=sin(pounce*TAU)*leap
 const head=n.look*(1-leap)*(1-dig)*(1-duck)
 const up=n.alert,graze=n.graze
 const roll=.041*step*sin(beat)-.043*head+(reply?.roll||0)
 const tilt=n.grade-.068*step*sin(beat*2)+.567*spring-.321*dig-.11*duck
 const body=.319+.009*sin(t*3)-.022*step*cos(beat*2+.61)-.083*duck-.038*dig
 joint(b[0],0,body,0,tilt,0,roll)
 // A listening pounce leads with the ears. The brush catches up last.
 const neck=.548+.17*up*(1-dig)+.042*sin(t*2.67)-1.1*graze+.54*duck-.94*dig+.44*spring-.33*leap
 const face=-.548-.106*step+.049*n.chew*sin(t*8.66)+n.nod+.064*dig-.184*spring
 joint(b[1],0,.052,-.207,neck+.16*sniff-.221*shake,.36*head+.11*shakeYaw)
 joint(b[2],0,0,-.129,face+.096*sniff-.196*shake,.64*head+.382*shakeYaw,
   .071*sin(t*1.44)*up+(n.listen||0)*.483+.218*shakeYaw)
 for(const s of sides){
   const twitch=.381*smooth(.843,1,sin(5.41*t+s))*(.82-.46*up)
   const hear=reply?max(0,s*n.listen):0
   joint(b[s<0?3:4],s*.054,.069,.009,-.24+.207*up-.63*leap+twitch-.53*shake-.473*hear,
     s*(.349-.074*up+.4*step+twitch+.69*hear),-s*(.319+.109*step-.167*up+.121*sin(t*2.2)+.43*hear))
 }
 joint(b[5],0,-.037,-.114,-.046-.231*step)
 b[7].scale.y=blink(t,1.87)*(.98-.83*dig)*(1-.88*shake)
 nose(n,b,age)
 joint(b[10],0,.062,.236,.61-.29*step-.538*leap-.86*dig,.35*sin(t*1.3)+n.turn*.66)
 joint(b[23],0,0,.146,.111-.117*step-.23*dig+.093*sin(t*2.34),.19*sin(t*1.3+.79)+.361*n.turn)
 joint(b[24],0,0,.166,-.588+.216*step-.35*dig+.189*sin(t*2.32+1.4),.292*sin(t*1.36+.231))
 four(g.world,n,b,body,roll,tilt,false)
}
