import {Template,PI,tau,sin,cos,random,tint,blend,max} from './sculpt.js'
import {core,head,eyes,scarf,tail,pack,pelvis,limbs,buckskin,spruce,port,cream,honey,iron,navy,leather,brass} from './outfits.js'
import {portrait} from './portrait.js'
const white=0xf5ebd5,cord=0xba8053
const active=({lod})=>lod===0

function crest(a,x,y,z,d,size=1){
 // A little loon on a two-colour sunset. d chooses front/back.
 a.at(x,y,z,[0,d>0?0:PI,0],()=>{
   const r=size
   const circle=(x,y,z,w,h,c,n=9)=>a.oval(x*r,y*r,z*r,w*r,h*r,.0026*r,c,n,5)
   circle(0,0,0,.043,.043,iron,18)
   circle(0,0,.002,.039,.039,cream,18)
   circle(0,0,.004,.034,.034,spruce,16)
   circle(.006,.008,.006,.021,.021,honey,12)
   circle(-.003,-.006,.009,.025,.01,iron)
   circle(.014,.008,.009,.009,.009,iron)
   a.rod([.013*r,-.005*r,.009*r],[.014*r,.009*r,.009*r],.006*r,iron,6)
   a.rod([.021*r,.009*r,.009*r],[.033*r,.011*r,.009*r],.004*r,iron,4,.0001)
   circle(.016,.011,.012,.002,.002,cream,5)
   for(let i=0;i<2;i++)a.rod([(-.022+.004*i)*r,(-.017-i*.006)*r,.009*r],[(.022-.004*i)*r,(-.017-i*.006)*r,.009*r],.0018*r,cream,4)
 })
}
function jacket(a,v){
 const full=active(a),mid=a.lod<2,n=full?(v.hero?20:14):mid?10:6
 const colour=v.coat,hem=v.parka?-.125:-.035
 const waist=v.width
 const shape=(rows,c=colour,k=2.55)=>a.section(0,0,0,c,rows.map(([y,x,z,...rest])=>[y,x*waist,z,...rest]),n,k)
 a.joint(core)
 if(mid){
   shape([[hem,.132,.1,0,0,.72],[hem+.009,.166,.125,0,0,.8],[.027,.194,.129],[.057,.2,.135,-.001,0,.93],
     [.092,.192,.132,0,0,.96],[.134,.193,.139],[.223,.184,.131],[.341,.199,.139], [.405,.211,.137],
     [.461,.198,.123],[.485,.144,.108],[.50,.078,.073],[.503,0,0]])
 }else{
   shape([[hem,.148,.1],[.035,.194,.134],[.405,.205,.132],[.49,.162,.115],[.5,0,0]])
 }
 a.oval(0,.504,.002,.077,.095,.074,v.skin,n,6)
 if(!mid)return
 shape([[hem-.009,.156,.119],[hem+.001,.173,.126],[hem+.039,.185,.128],[hem+.044,.17,.121]],v.uniform?v.trim:tint(colour,.83))
 if(v.uniform){
   for(let j=0;j<2;j++){
     const y=hem+.004+j*.014
     shape([[y,.181+j*.004,.128],[y+.007,.185+j*.004,.13]],j?buckskin:cream)
   }
 }
 if(v.striped)for(let j=0;j<4;j++){
   const y=.13+j*.068
   shape([[y,.202,.141],[y+.017,.201,.143]],j===2?v.trim:cream)
 }
 if(full){
   // Quilted front seam, waist pockets, rib and front snaps.
   const zip=v.uniform?v.trim:tint(colour,.59)
   const line=[[0,hem+.024,-.128],[0,.054,-.135],[0,.138,-.14],[0,.23,-.135],[0,.34,-.141],[0,.412,-.138],[0,.468,-.12]]
   a.pipe(line,.0095,zip,7)
   if(v.uniform){
     for(let j=0;j<6;j++){
       const z=[.142,.147,.143,.144,.147,.142][j]
       a.oval(.001,.046+j*.072,-z,.009,.009,.005,brass,8,4)
     }
   }else{
     a.rod([0,.419,-.142],[0,.384,-.152],.006,brass,6)
   }
   for(const s of [-1,1]){
     const near=s*.084*waist,far=s*.157*waist
     a.pipe([[near,.169,-.124],[s*.123*waist,.129,-.114],[far,.097,-.094]],.012,v.uniform?cream:zip,7)
     a.pipe([[near,.169,-.13],[s*.123*waist,.129,-.12],[far,.097,-.1]],.004,zip,5)
   }
   if(!v.uniform&&!v.striped){
     a.block(.076*waist,.352,-.138,.059,.028,.009,v.trim,.003,8)
     a.rod([.06*waist,.353,-.142],[.085*waist,.353,-.142],.003,cream,4)
   }
 }
 if(v.hood){
   a.oval(0,.456,.084,.171,.086,.119,tint(colour,.73),n,7)
   if(full)for(const s of [-1,1]){
     a.pipe([[s*.073,.477,-.108],[s*.038,.429,-.136],[s*.047,.324,-.147]],.0048,white,5)
     a.oval(s*.047,.324,-.147,.008,.012,.007,brass,6,4)
   }
 }
 if(v.neckwear){
   wrap(a,v.wool,n,full)
 }else{
   shape([[.439,.125,.12],[.491,.099,.108,.005],[.51,.092,.098]],v.trim)
 }
}
export function wrap(a,wool,n=14,full=true){
   a.joint(core)
   a.section(0,.485,.001,wool,[[-.044,.077,.112],[-.035,.109,.137],[.002,.141,.142],[.03,.144,.135],[.06,.129,.127],[.071,.089,.09]],n)
   a.at(0,.487,-.028,[.11,0,.155],()=>a.section(0,0,0,tint(wool,.81),[[-.03,.118,.108],[-.018,.139,.121],[.01,.138,.124],[.024,.127,.11]],n))
   if(full){
     a.at(0,.521,-.002,[.05,0,-.155],()=>a.section(0,0,0,wool,[[-.021,.13,.133],[-.002,.145,.142],[.021,.13,.133]],n))
     a.oval(-.111,.502,.101,.052,.044,.063,tint(wool,.75),12,6)
   }
   for(let j=0;j<2;j++){
     a.joint(j?tail:scarf)
     // The scarf uses a separate swinging trailing panel with stitch bands.
     const offset=j?-.013:.006
     a.section(0,0,0,wool,[[-.204,.047,.012],[-.193,.058,.017,0,0,.85],
       [-.13,.053,.015,offset],[-.042,.051,.018],[.009,.045,.019]],8,3)
     if(full&&j){
       for(let i=0;i<2;i++)a.section(0,-.16+.019*i,offset*.5,i===0?cream:honey,[[0,.059,.02],[.009,.058,.02]],8,3)
       for(let i=0;i<8;i++)a.rod([-.046+.013*i,-.195,0],[-.046+.013*i,-.222-.007*(i%3),.004],.0047,tint(wool,.78),4,.003)
     }
   }
   a.joint(core)
}
function knapsack(a,v){
 if(!v.pack)return
 const hi=active(a),mid=a.lod<2
 const C=v.bag,dark=tint(C,.5),worn=blend(C,white,.09),brim=tint(leather,.69)
 const B=(x,y,z,w,h,d,c,b=.005,k=8)=>a.block(x,y,z,w,h,d,c,b,k)
 a.joint(core)
 if(mid)for(const s of [-1,1]){
   const x=s*.149*v.width
   a.pipe([[s*.116,.397,.159],[x,.497,.05],[x,.49,-.057],[s*.156*v.width,.434,-.095],[s*.176*v.width,.29,-.092],[s*.19*v.width,.18,-.054],[s*.176,.092,.126]],.024,dark,8)
   if(hi){
     a.pipe([[s*.116,.406,.171],[x,.507,.05],[x,.5,-.068],[s*.159*v.width,.435,-.109],[s*.176*v.width,.288,-.105],[s*.195*v.width,.176,-.064]],.016,C,7)
     B(s*.175*v.width,.287,-.107,.053,.033,.022,leather)
     B(s*.175*v.width,.292,-.121,.05,.018,.011,brass)
   }
 }
 a.joint(pack)
 a.section(0,0,0,C,[[-.202,.02,.018],[-.2,.127,.076],[-.179,.158,.093],[-.133,.168,.102],
   [.01,.167,.101],[.142,.158,.086],[.177,.123,.069],[.189,.062,.052],[.193,0,0]],hi?18:10,3.42)
 if(!mid)return
 a.section(0,0,0,brim,[[-.198,.131,.083],[-.179,.162,.099],[-.138,.171,.105],[-.131,.169,.104]],hi?18:10,3.5)
 B(0,-.077,.106,.273,.137,.083,tint(C,.78),.018,hi?16:8)
 B(0,-.077,.119,.269,.132,.068,C,.017,hi?16:8)
 B(0,.102,.094,.305,.163,.048,dark,.022,hi?16:8)
 B(0,.11,.102,.299,.158,.045,worn,.021,hi?16:8)
 for(const s of [-1,1]){
   const x=s*.106
   B(x,.121,.124,.026,.137,.014,leather)
   B(x,.061,.134,.038,.048,.027,brass)
   if(hi){
     B(x,.065,.147,.022,.028,.009,brim)
     B(x,.04,.137,.023,.072,.022,leather)
     a.oval(x,.023,.151,.004,.005,.003,brass,5,4)
     B(x,-.168,.102,.041,.024,.009,leather)
   }
 }
 if(!hi){
   B(0,.098,.131,.079,.049,.008,cream)
   return
 }
 a.pipe([[-.059,.181,.012],[-.052,.212,.012],[-.022,.22,.01],[.03,.22,.01],[.051,.211,.012],[.058,.18,.012]],.011,leather,7)
 // A stitched leather nameplate, bright brass zipper tabs and the loan patch.
 B(0,.111,.129,.09,.049,.011,leather)
 if(!v.hero&&!v.uniform)for(let i=0;i<2;i++)B(0,.117-.011*i,.136,.062-.013*i,.003,.002,0xf2d69a)
 B(0,-.031,.154,.224,.009,.008,dark)
 a.rod([.084,-.03,.16],[.067,-.045,.166],.0048,brass,6)
 B(.065,-.046,.164,.009,.013,.004,brass)
 if(!v.hero&&!v.uniform)crest(a,-.032,-.083,.157,1,1.04)
 for(const s of [-1,1]){
   for(let j=0;j<5;j++)B(s*(.023+j*.017),-.121,.154,.009,.002,.0016,cord,.0004,4)
   B(s*.159,-.047,.017,.056,.161,.115,tint(C,.72),.016,12)
 }
 // Small enamel flask in right elastic pocket.
 a.section(.163,.071,.02,honey,[[-.088,.034],[-.07,.04],[.029,.04],[.043,.032],[.05,.026]],12)
 a.section(.163,.132,.02,iron,[[-.014,.031],[.011,.031],[.011,0]],10)
 a.section(.163,.05,.02,white,[[.017,.041],[.026,.041]],12)
}
function trousers(a,v){
 const hi=active(a),mid=a.lod<2,n=hi?12:mid?9:6
 const dark=tint(v.pants,.77),thread=blend(v.pants,white,.12)
 a.joint(pelvis)
 a.oval(0,-.034,.014,.175,.104,.128,v.pants,n,6)
 for(const {s,thigh,calf,foot} of limbs){
   a.joint(thigh)
   const w=1+.33*(v.width-1)
   if(mid)a.section(0,0,0,v.pants,[
     [-1.12,.039,.043],[-1.05,.067,.074],[-.927,.079,.082,0,0,.94],[-.802,.078,.08,.002],
     [-.42,.092,.095,.006],[-.154,.096*w,.109,.011],[-.04,.091*w,.103,.01],[.081,.053,.069]
   ],n)
   else a.section(0,0,0,v.pants,[[-1.058,.065,.073],[-.28,.098,.109],[.041,.081,.084]],n)
   if(hi){
     a.pipe([[s*.094,-.152,.016],[s*.09,-.44,.01],[s*.077,-.82,.005],[s*.076,-.918,0]],.003,thread,4)
     a.block(s*.085,-.37,.01,.018,.231,.132,dark,.008,8)
     a.block(s*.091,-.323,.012,.017,.083,.129,v.pants,.007,8)
   }
   a.joint(calf)
   if(mid){
     a.section(0,0,0,v.pants,[[-.876,.054,.059],[-.821,.063,.063],[-.763,.061,.059],
       [-.364,.073,.079,.009],[-.211,.074,.081,.008],[-.107,.073,.076],[-.064,.078,.074],[.038,.075,.074],[.114,.057,.059]],n)
     a.section(0,0,0,thread,[[-.886,.061,.067],[-.866,.066,.069],[-.791,.068,.067],[-.782,.061,.06]],n)
     a.section(0,0,0,cream,[[-1.058,.043,.047],[-.807,.054,.047]],n)
     if(hi){
       for(let j=0;j<2;j++)a.section(0,-.944+j*.035,0,j?v.trim:v.shoes,[[0,.049,.05],[.019,.05,.051]],n)
     }
   }else a.section(0,0,0,v.pants,[[-1,.054,.057],[-.281,.076,.076],[.037,.074,.073]],n)
   a.joint(foot)
   if(!mid){
     a.oval(0,-.033,-.059,.068,.064,.138,v.shoes,7,4)
     continue
   }
   // The ankle sits 86 mm above the court. Layered sole and suede inset.
   const f=mid?n:6
   a.section(0,0,-.059,cream,[[-.086,0,0],[-.086,.065,.139,0,0,.64],[-.074,.07,.142],[-.051,.069,.142],[-.049,.064,.139]],f,2.95)
   a.section(0,0,-.059,v.shoes,[[-.056,.068,.14],[-.018,.068,.139,.003],[.003,.064,.1,.034],[.033,.061,.078,.052],[.043,.053,.074,.054],[.043,0,0,.056]],f,2.75)
   if(hi){
     const edge=tint(v.shoes,.72)
     a.section(0,-.001,0,edge,[[.021,.065,.082],[.034,.063,.08],[.04,.06,.08]],10)
     a.oval(0,-.032,-.139,.064,.027,.062,cream,10,5,2.65)
     a.pipe([[s*.061,-.011,.016],[s*.067,-.038,-.014],[s*.068,-.027,-.072],[s*.061,-.036,-.097]],.008,cream,6)
     for(let j=0;j<4;j++){
       const y=-.006+.009*j,z=-.121+.021*j
       a.rod([-.033,y,z],[.033,y+.009,z+.004],.0046,cream,5)
     }
     a.block(0,.033,.072,.028,.044,.012,white,.003,8)
   }
 }
}
function sleeves(a,v){
 const hi=active(a),mid=a.lod<2,n=hi?12:mid?8:6
 for(const {s,upper,lower,hand} of limbs){
   const C=v.sleeve,shade=tint(C,.69),rim=v.uniform?v.trim:shade
   a.joint(upper)
   if(mid)a.section(0,0,0,C,[
     [-1.19,0,0],[-1.15,.041,.04],[-1.12,.051,.05],[-1.01,.073,.073,0,0,.91],[-.876,.071,.075],
     [-.716,.082,.081,0,0,.9],[-.62,.081,.084],[-.368,.085,.087],[-.124,.089,.089],[.027,.085,.087],
     [.147,.065,.069],[.214,.029,.026],[.224,0,0]
   ],n)
   else a.section(0,0,0,C,[[-1.09,.067],[-.212,.089],[.095,.071],[.14,0]],n)
   if(mid&&v.uniform){
     for(let j=0;j<2;j++)a.section(0,-.511+j*.116,0,j?v.coat:rim,[[0,.088,.088],[.073,.089,.09]],n)
     if(hi)a.section(0,-.435,0,buckskin,[[0,.089,.089],[.023,.089,.089]],n)
   }
   a.joint(lower)
   if(mid){
     a.section(0,0,0,C,[[-.877,.054,.053],[-.825,.067,.059],[-.77,.067,.069],[-.669,.062,.071],
       [-.62,.069,.071],[-.333,.073,.072],[-.115,.073,.077],[.038,.072,.076],[.122,.054,.051],[.185,0,0]],n)
     a.section(0,0,0,rim,[[-.996,.038,.039],[-.971,.053,.055],[-.824,.056,.061],[-.808,.05,.06]],n)
     if(hi&&v.uniform)for(let i=0;i<2;i++)a.section(0,-.944+.063*i,0,i?buckskin:cream,[[0,.055,.058],[.034,.056,.059]],n)
   }else a.section(0,0,0,C,[[-1,.048],[-.21,.075],[.096,.069]],n)
   a.joint(hand)
   const palm=v.hero?navy:v.skin
   a.oval(0,0,0,.043,.065,.047,palm,hi?10:7,6)
   if(mid){
     a.oval(-s*.031,.009,-.027,.022,.029,.022,palm,7,5)
     if(v.hero){
       a.oval(-s*.029,.003,-.039,.016,.02,.013,v.skin,6,4)
       for(let j=0;j<4;j++)a.oval(.002,-.052+.004*Math.abs(j-1.5),.026-j*.017,.027,.019,.011,v.skin,6,4)
       a.rod([s*.041,.015,-.02],[s*.041,.015,.022],.004,v.coat,5)
     }
   }
 }
}
export function sculptPerson(v,lod){
 const a=new Template(lod,lod===0)
 jacket(a,v)
 knapsack(a,v)
 trousers(a,v)
 sleeves(a,v)
 portrait(a,v)
 return a.finish()
}
