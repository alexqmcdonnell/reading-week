// Under the apples. In 1996 one member of the assembly abstained.
// Cast facing +Z so that the crooked neck can follow tiny head turns.
import {Sculpt,PI,sin,cos,abs,max,
  group,pine,salt,foam,coal,gilt,glow,ivory,ochre,brown,rust,shade,granite,sandstone,plaque,touchBell} from './foundry.js'

export function bird(shop,parent,chick=false){
 const root=group(parent)
 const shoulder=group(root,0,.588,0)
 const neck=group(shoulder,0,.094,.327)
 const skull=group(neck,0,.731,.124)
 const down=chick?ochre:pine,flight=chick?gilt:coal
 const a=new Sculpt()
 a.oval(0,0,0,.366,.333,.603,down,18,12)
 a.oval(0,-.069,.206,.341,.282,.426,chick?gilt:foam,18,10)
 a.oval(0,.141,-.144,.314,.256,.467,chick?ochre:salt,14)
 // A broad staggered fan of five tail feathers.
 for(let i=-2;i<=2;i++)a.at(i*.086,.161,-.519,[.35,i*-.107,0],()=>{
   a.block(0,0,-.113,.135,.071,.433,i%2?coal:pine,.03,8,2.53)
   a.block(0,0,-.294,.121,.076,.075,ochre,.03,8,2.59)
 })
 if(!chick)for(let j=-2;j<=2;j++)a.oval(j*.084,.375-j*j*.018,-.221,.056,.025,.168,j%2?pine:salt,7)
 shop.mesh(shoulder,a)
 const n=new Sculpt()
 n.section(0,0,0,flight,[
   [-.18,.176,.18,-.043],[-.07,.184,.178,0],
   [.08,.154,.141,.061],[.186,.117,.123,.07],[.364,.089,.098,.045],
   [.518,.088,.097,.021],[.627,.099,.11,.045],[.701,.119,.127,.105],
   [.736,.097,.119,.116],[.754,.062,.073,.134]
 ],14)
 // The vote is still on the agenda. A numbered identification ring
 // has been polished bright by generations of anxious candidates.
 n.rod([0,.215,.071],[0,.277,.061],.122,gilt,14,.11)
 n.rod([0,.232,.071],[0,.248,.065],.121,rust,14,.119)
 for(let j=-2;j<=2;j++)n.oval(j*.042,.236,.177-j*j*.011,.008,.014,.007,glow,6)
 shop.mesh(neck,n)
 const h=new Sculpt()
 h.oval(0,.01,.018,.143,.153,.186,flight,15,10)
 // The distinctive white cheek strap loops below the jaw.
 h.oval(0,-.058,.046,.139,.073,.153,chick?glow:foam,15)
 for(const s of [-1,1]){
   h.at(.114*s,-.023,.035,[.326,0,-s*.1],()=>{
     h.oval(0,0,0,.039,.072,.114,chick?glow:ivory,13)
   })
   h.oval(.119*s,.061,.103,.027,.032,.035,gilt,11)
   h.oval(.131*s,.063,.111,.024,.024,.024,coal)
   h.oval(.149*s,.074,.121,.008,.009,.008,glow,7)
   h.oval(.086*s,.036,.239,.014,.009,.042,rust,7)
 }
 h.at(0,.002,.201,[-.084,0,0],()=>{
   h.block(0,-.007,.07,.161,.081,.238,chick?rust:brown,.036,12,3)
   h.oval(0,-.008,.157,.08,.042,.083,chick?rust:brown,13)
   h.oval(0,-.025,.228,.042,.021,.022,gilt,9)
   h.oval(0,.029,.077,.033,.01,.087,ochre,8)
 })
 shop.mesh(skull,h)
 const jaw=group(skull,0,-.039,.159)
 const bill=new Sculpt()
 bill.oval(0,-.021,.122,.073,.022,.147,brown,13)
 shop.mesh(jaw,bill)
 const wings=[],feet=[],skates=[]
 for(const s of [-1,1]){
   const hinge=group(shoulder,s*.247,.093,.182)
   const f=new Sculpt()
   f.oval(s*.043,.024,-.173,.101,.209,.328,chick?gilt:salt,12)
   for(let j=0;j<7;j++){
     const r=j/6
     const y=-.158+.296*r
     f.at(s*(.127-.028*abs(1-r*2)),y,-.35,[.176+r*.098,s*.072,0],()=>{
       f.block(0,0,-.151-.066*r,.057,.106,.59+r*.267,j%2?pine:flight,.024,8,2.5)
       f.block(s*.021,0,-.161-.109*r,.022,.01,.37,ochre,.003,7,2.7)
       f.block(s*.024,0,-.378-r*.171,.015,.078,.109,j%2?foam:salt,.007,8,3)
     })
   }
   for(let i=0;i<2;i++)for(let j=0;j<5;j++){
     const y=(j-2)*.069+.034*i
     f.at(s*(.128-.014*abs(j-2)+i*.008),y,-.359+i*.18,[.316,.079*s,.01],()=>{
       f.oval(0,0,0,.037,.055,.173,j%2===i?salt:pine,7)
       f.oval(0,.031,-.081,.036,.013,.074,i?ochre:foam,7)
     })
   }
   shop.mesh(hinge,f)
   wings.push(hinge)
   const joint=group(root,s*.154,.365,-.064)
   const leg=new Sculpt()
   leg.rod([0,.074,.027],[0,-.155,-.048],.047,ochre,8,.034)
   leg.rod([0,-.152,-.048],[0,-.319,.03],.038,brown,8,.032)
   leg.oval(0,-.151,-.049,.049,.046,.049,rust,8)
   leg.oval(.006*s,-.325,.102,.102,.034,.138,ochre,9,5)
   for(let j=-1;j<=1;j++){
     const front=[j*.091,-.349,.256-abs(j)*.036]
     leg.rod([0,-.313,.068],front,.031,gilt,6,.021)
     leg.oval(...front,.023,.017,.026,ochre,6)
   }
   shop.mesh(joint,leg)
   if(!chick){
     // Strap-on runners, mended in the Steam Plant every November.
     const b=new Sculpt()
     b.block(0,-.364,.113,.167,.027,.334,pine,.012,8,2.83)
     for(const z of [.014,.184]){
       b.rod([0,-.371,z],[0,-.428,z],.019,foam,6,.026)
       b.pipe([[-.082,-.369,z],[-.09,-.331,z],[-.057,-.304,z],
        [.014,-.289,z],[.079,-.314,z],[.084,-.369,z]],.016,0xad3f2b)
       b.oval(s*.087,-.338,z,.019,.015,.023,gilt,7)
     }
     b.pipe([[0,-.394,-.081],[0,-.436,-.024],[0,-.444,.121],
       [0,-.438,.262],[0,-.402,.315],[0,-.384,.317]],.017,foam,7)
     b.rod([0,-.455,.002],[0,-.454,.241],.006,ivory,5)
     const iron=shop.mesh(joint,b);iron.visible=false;skates.push(iron)
   }
   feet.push(joint)
 }
 // The election paper occupies the bill, never a player text bubble.
 const vote=group(skull,0,-.03,.337)
 if(!chick){
   const f=new Sculpt()
   f.at(0,0,0,[-.54,.168,.077],()=>{
     f.block(0,-.14,.036,.212,.287,.019,ivory,.009,8,9)
     f.block(0,-.238,.047,.184,.036,.006,foam,.003,8,9)
     f.rod([-.052,-.088,.053],[-.005,-.139,.053],.011,pine,5)
     f.rod([-.005,-.139,.053],[.061,-.044,.053],.011,pine,5)
   })
   shop.mesh(vote,f)
 }
 function pose(t,step,pace,wingspan,hop,yaw,bow,say,awake=1,winter=false){
   const glide=winter?pace*3.57:0
   shoulder.position.y=.588+.022*sin(t*3)*awake+abs(sin(step))*pace*.067
   shoulder.rotation.set(-.047*pace-.222*hop,0,sin(step)*(.064*pace+.138*glide))
   neck.rotation.set(.107*pace+bow*.56+.082*sin(step+.58)*pace-.15*say,.59*yaw,-.057+.074*sin(2.6*t)*awake)
   skull.rotation.set(.115*pace-.096*hop+.18*bow-.041*say,.41*yaw,.026+.127*say+.037*sin(t*3.5)*awake)
   vote.rotation.x=-.073*pace+.151*sin(t*9)*max(pace,.5*say)
   jaw.rotation.x=.46*say
   for(let i=0;i<2;i++){
     const s=i*2-1,q=step+i*PI
     wings[i].rotation.set(.015*pace-.243+wingspan*.46,-s*(.058+wingspan*1.294),s*(.055+wingspan*(.45+sin(t*19.5)*.655)),'ZXY')
     if(skates[i])skates[i].visible=winter
     feet[i].rotation.set(sin(q)*pace*.77+.58*hop,winter?s*(.147+.294*glide*sin(q)):0,0)
     feet[i].position.x=s*(.154+.136*glide*(.5+.5*sin(q)))
     feet[i].position.y=.365+.079*max(0,cos(q))*(pace+glide)+.174*hop
   }
 }
 pose(0,0,0,0,0,0,0,0,0)
 return {root,vote,pose}
}

export function plinth(shop,home,angle){
 const q=group(shop.root,home.x,home.y,home.z,angle)
 const a=new Sculpt()
 a.block(0,.012,0,1.764,.288,1.592,granite,.073,12,7)
 a.block(0,.188,0,1.691,.105,1.49,shade,.047,10,6)
 a.block(0,.476,0,1.478,.49,1.253,sandstone,.063,16,8)
 a.block(0,.738,0,1.619,.133,1.389,granite,.035,10,6)
 a.block(0,.821,0,1.403,.057,1.288,coal,.011,12,5)
 for(const s of [-1,1]){
   a.oval(s*.154,.842,.057,.124,.02,.191,gilt,8)
   a.rod([s*.61,.278,.608],[s*.61,.691,.608],.021,ochre)
 }
 shop.mesh(q,a,shop.base)
 plaque(q,0,.472,.643,1.178,'All in favour','1996','social')
 const f=new Sculpt()
 f.pipe([[-.61,.83,.44],[-.61,1.146,.44],[-.612,1.146,.713]],.027,ochre)
 f.oval(-.612,1.147,.713,.034,.043,.041,gilt)
 shop.mesh(q,f)
 return touchBell(shop,q,-.612,1.14,.713)
}
export function ballotBox(shop,site,yaw){
 const q=group(shop.root,site.x,site.y,site.z,yaw)
 const a=new Sculpt()
 a.block(0,.009,0,1.248,.283,1.158,granite,.059,12,5)
 a.block(0,.265,0,1.102,.225,.969,shade,.044,12,5)
 a.block(0,.783,0,.992,.834,.805,pine,.028,12,8)
 a.block(0,1.219,0,1.132,.108,1.031,gilt,.029,12,8)
 a.block(0,1.281,0,.47,.016,.078,brown,.006,8,8)
 for(const s of [-1,1]){
   for(const z of [-1,1])a.block(.462*s,.78,.37*z,.064,.796,.081,ochre,.012,8)
   a.rod([s*.555,.989,-.076],[s*.555,.989,.17],.033,brown)
 }
 // Two opposed maple wings make one checked ballot.
 a.at(0,.816,.427,[-.036,0,.199],()=>{
   a.block(0,0,0,.492,.542,.046,foam,.015,8,9)
   a.block(0,0,.024,.433,.478,.031,ivory,.01,8,9)
   a.rod([-.122,.008,.046],[-.012,-.107,.046],.024,pine)
   a.rod([-.012,-.107,.046],[.126,.119,.046],.024,pine)
 })
 // A ballot clerk put an old survey flag to practical use.
 a.rod([.547,.234,-.411],[.547,2.738,-.411],.029,brown)
 a.oval(.547,2.765,-.411,.071,.075,.068,gilt)
 a.pipe([[.547,1.816,-.411],[.648,1.991,-.411],[.877,2.094,-.411],
   [1.028,2.08,-.411],[1.038,2.058,-.411]],.021,gilt)
 shop.mesh(q,a,shop.base)
 const bell=touchBell(shop,q,1.038,2.065,-.411)
 const rope=new Sculpt()
 rope.rod([0,-.248,0],[0,-.277,0],.045,glow,8,.032)
 shop.mesh(bell,rope,shop.lights)
 const pitch={x:site.x+1.038*cos(yaw)-.411*sin(yaw),y:site.y+1.911,z:site.z-1.038*sin(yaw)-.411*cos(yaw)}
 const flag=group(q,.547,2.61,-.411)
 const f=new Sculpt()
 f.block(.312,-.185,0,.62,.37,.023,0xae3526,.01,8,12)
 f.block(.174,-.185,.002,.266,.368,.028,ivory,.01,8,12)
 f.block(.322,-.185,0,.616,.029,.036,gilt,.009,8,10)
 shop.mesh(flag,f)
 const stamp=group(q)
 const s=new Sculpt()
 for(const sign of [-1,1]){
  for(let j=-1;j<=1;j++){
    s.rod([sign*.168,1.282,-.112],[sign*.176+j*.097,1.284,.251],.024,ochre,6)
    s.rod([sign*.176+j*.097,1.284,.251],[sign*.177+j*.095,1.284,.28],.023,gilt,6)
  }
 }
 shop.mesh(stamp,s)
 return {stamp,flag,bell,pitch}
}
