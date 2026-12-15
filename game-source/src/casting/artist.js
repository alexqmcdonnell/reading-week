import {Sculpt,PI,sin,cos,mix,smooth,group,
 pine,coal,salt,foam,glow,gilt,ochre,rust,brown,ivory} from './foundry.js'

// The seven bows of 1936. An old trestle-stage tap performer in a
// verdigris swallowtail coat. All joints pivot from the real hinge pins.
function torso(shop,pelvis){
 const chest=group(pelvis)
 const a=new Sculpt()
 a.section(0,0,0,pine,[
  [-.086,0],[-.079,.178,.139],[.013,.204,.152],
  [.194,.156,.118],[.351,.173,.147],[.493,.224,.147],
  [.537,.233,.132],[.585,.169,.122],[.616,.084,.084],[.613,.019]
 ],16,2.516)
 a.rod([0,.506,0],[0,.749,0],.079,ochre,12,.085)
 for(const s of [-1,1]){
  a.at(s*.121,.073,-.093,[.275,0,-.261*s],()=>{
    a.section(0,0,0,coal,[[-.44,.072,.031],[-.423,.081,.042],
        [-.238,.111,.064],[-.017,.101,.085],[.042,.074,.061]],11,3)
    a.rod([s*.069,-.418,0],[s*.081,-.091,-.025],.013,gilt)
  })
  a.at(s*.038,.389,.132,[.048,0,-.138*s],()=>{
    a.block(0,0,0,.104,.333,.042,foam,.019,9,3.6)
  })
  a.at(s*.124,.389,.128,[0,.387*s,-.319*s],()=>{
    a.block(0,0,0,.074,.387,.039,coal,.012,10,5)
    a.block(.031*s,.019,.017,.012,.359,.017,ochre,.006,7,3)
    a.rod([s*.01,.024,.017],[s*.062,.101,.021],.011,foam)
  })
  a.oval(.069*s,.565,.176,.073,.049,.029,rust,10)
  a.oval(.114*s,.565,.166,.031,.057,.032,gilt,8)
  a.oval(.068*s,.069,.15,.033,.035,.029,ochre)
  a.oval(.068*s,.082,.168,.019,.016,.016,glow)
 }
 a.oval(0,.569,.192,.04,.042,.028,ochre,9)
 for(let i=0;i<4;i++)a.oval(0,.236+i*.065,.164,.013,.013,.012,gilt)
 const chain=[]
 for(let j=0;j<=12;j++){
   const t=j/12
   chain.push([.14*t,.218-.073*sin(t*PI)-.063*t,.15+.028*cos(t*PI)])
 }
 a.pipe(chain,.008,gilt)
 shop.mesh(chest,a)
 return chest
}

function face(shop,chest){
 const jaw=group(chest,0,.79,.028)
 const a=new Sculpt()
 a.section(0,0,0,ochre,[
  [-.194,.019,.058,.041],[-.158,.104,.112,.029],[-.072,.152,.149,.019],
  [.026,.184,.174],[.138,.177,.172],[.192,.144,.136],
  [.226,.08,.08],[.237,.008]
 ],16,2.16)
 a.oval(0,.066,-.073,.182,.169,.151,brown,15)
 for(const s of [-1,1]){
   a.oval(.175*s,-.002,.021,.039,.066,.054,ochre,11)
   a.oval(.19*s,-.009,.055,.017,.043,.023,rust,8)
   a.oval(.148*s,.022,.076,.034,.092,.045,brown,9)
   a.at(s*.072,.043,.162,[0,s*.26,0],()=>{
     a.oval(0,.002,.002,.029,.039,.016,coal,10)
     a.oval(.003,.017,.017,.011,.012,.007,glow,7)
     a.pipe([[-.032,.055,.009],[-.004,.074,.019],[.038,.064,.004]],.012,brown)
     a.at(0,-.014,.021,[0,PI*.5,0],()=>a.ring(0,0,0,.061,.007,glow,15,5))
   })
   a.rod([s*.129,.034,.162],[s*.188,.017,.061],.007,gilt)
   a.oval(.084*s,-.057,.142,.058,.053,.039,ochre)
   a.oval(.039*s,-.054,.187,.056,.03,.026,brown,9)
   a.pipe([[.025*s,-.052,.177],[.069*s,-.071,.188],
     [.105*s,-.055,.173],[.113*s,-.032,.165],[.102*s,-.044,.172]],.011,brown)
 }
 a.rod([-.023,.027,.186],[.023,.027,.186],.009,glow)
 a.oval(0,-.018,.183,.039,.043,.062,gilt,10)
 a.pipe([[-.04,-.092,.156],[-.01,-.111,.162],[.023,-.106,.162],[.062,-.092,.153]],.009,brown)
 shop.mesh(jaw,a)
 const hat=group(jaw,0,.139,.007)
 const f=new Sculpt()
 f.section(0,0,0,coal,[
  [-.013,.025],[-.009,.235,.23],[.001,.268,.259],[.024,.25,.242],
  [.033,.181],[.039,.176],[.135,.172],[.199,.142],[.222,.085],[.224,.001]
 ],20)
 f.rod([0,.038,0],[0,.096,0],.181,gilt,18,.177)
 f.rod([0,.042,0],[0,.053,0],.183,rust,18,.181)
 f.rod([.147,.064,.097],[.268,.209,.133],.009,ochre,7)
 f.at(.25,.192,.128,[.278,0,-.71],()=>{
   f.oval(0,0,0,.033,.105,.013,foam,8)
   f.rod([0,-.096,.011],[0,.093,.014],.004,gilt,5)
 })
 shop.mesh(hat,f)
 return {jaw,hat}
}
function leg(shop,pelvis,s){
 const hip=group(pelvis,s*.114,0,0)
 const knee=group(hip,0,-.355,0)
 const ankle=group(knee,0,-.344,0)
 const f=new Sculpt()
 f.section(0,0,0,pine,[[-.374,.064,.084],[-.332,.079,.094],[-.159,.082,.102],
   [-.053,.096,.124],[.033,.091,.118],[.061,.083,.066]],12)
 f.rod([s*.087,-.07,0],[s*.068,-.332,0],.015,ochre)
 shop.mesh(hip,f)
 const k=new Sculpt()
 k.oval(0,.022,0,.084,.081,.091,pine,10)
 k.oval(.074*s,.001,0,.019,.026,.027,ochre,8)
 k.rod([0,.005,0],[0,-.291,0],.069,coal,10,.042)
 k.rod([0,-.258,0],[0,-.301,0],.062,ochre,11,.053)
 k.rod([0,-.3,0],[0,-.35,0],.049,foam,10,.044)
 shop.mesh(knee,k)
 const foot=new Sculpt()
 foot.block(0,-.047,.035,.169,.106,.311,brown,.041,12,4)
 foot.oval(0,-.033,.139,.086,.051,.094,coal,10)
 foot.block(0,-.087,.051,.187,.041,.322,ochre,.018,12,4)
 foot.oval(0,-.071,.174,.091,.029,.073,gilt,10)
 for(let j=0;j<3;j++)foot.block(0,.004,.08-.034*j,.113,.017,.015,gilt,.006,6,3)
 shop.mesh(ankle,foot)
 return {hip,knee,ankle}
}

function arm(shop,chest,s){
 const shoulder=group(chest,.209*s,.514,0)
 const elbow=group(shoulder,0,-.272,0)
 const palm=group(elbow,0,-.244,0)
 const a=new Sculpt()
 a.oval(0,0,0,.079,.078,.099,pine)
 a.rod([0,.011,0],[0,-.272,0],.083,pine,10,.054)
 a.oval(s*.057,0,0,.036,.035,.036,gilt)
 shop.mesh(shoulder,a)
 const b=new Sculpt()
 b.oval(0,0,0,.061,.069,.066,salt)
 b.rod([0,0,0],[0,-.204,0],.062,pine,10,.052)
 b.rod([0,-.162,0],[0,-.196,0],.059,gilt,9,.057)
 b.rod([0,-.193,0],[0,-.234,0],.052,foam,9,.046)
 shop.mesh(elbow,b)
 const hand=new Sculpt()
 hand.oval(0,-.032,0,.059,.066,.037,foam,10)
 for(let i=0;i<4;i++){
   const length=i===0?.058:i===3?.061:.074
   const x=(i-1.5)*.024
   hand.rod([x,-.063,.003],[x*1.47,-.061-length,.018],.015,foam,7,.013,true)
 }
 hand.rod([s*.033,-.02,.019],[s*.074,-.082,.03],.026,foam,7,.017,true)
 hand.oval(s*.026,-.054,.031,.012,.011,.009,glow)
 shop.mesh(palm,hand)
 return {shoulder,elbow,palm}
}
export function performer(shop,stage){
 const root=group(stage)
 const pelvis=group(root,0,.81,0)
 const chest=torso(shop,pelvis)
 const {jaw,hat}=face(shop,chest)
 const arms=[],legs=[]
 for(const side of [-1,1]){
   arms.push(arm(shop,chest,side))
   legs.push(leg(shop,pelvis,side))
 }
 function pose(t,side=0,face=0,kick=0,bow=0,raised=0,hop=0,life=0){
   const s=side||.01
   const step=sin(t*6.63)*life
   pelvis.position.y=.791+hop*.463-.067*bow+.023*step
   pelvis.position.x=.098*step+.038*s*kick
   pelvis.rotation.y=.082*s
   chest.rotation.set(.078+.731*bow+.039*step,.226*s,-.107*s-.096*step)
   jaw.rotation.set(-.091+.271*bow-.262*raised+.034*step,face*.63,-.124*s+.123*raised)
   hat.position.set(-.216*raised,.139+.146*raised+.661*hop,.007+.033*raised)
   hat.rotation.set(-.241*raised,-.126*hop,-.064-.327*hop+.486*raised)
   for(let i=0;i<2;i++){
     const sign=i*2-1,same=smooth(-.493,.493,sign*s)
     const {hip,knee,ankle}=legs[i],{shoulder,elbow,palm}=arms[i]
     const dancing=mix(.031*life,kick,same)
     hip.rotation.set(-.169-.659*dancing-.23*hop-.183*bow,sign*.185,
         sign*(.061+.201*dancing+.046*s+.116*hop))
     knee.rotation.x=.309+.076*step+.423*bow+.541*hop+.383*dancing
     ankle.rotation.set(-.147-.183*bow+.367*dancing+.431*hop,sign*.058,0)
     shoulder.rotation.set(mix(.51-.57*bow,-.393-.148*kick,same),sign*-.087,
        sign*(mix(.31,1.264,same)+.273*kick+.619*raised+.411*hop-.246*bow))
     elbow.rotation.x=mix(-1.316+.413*bow,-.247-.33*raised,same)
     palm.rotation.set(-.082+.206*step,sign*.034,-sign*.284)
   }
 }
 pose(0,1)
 return {root,hat,pose}
}

export function understudy(shop,parent){
 const root=group(parent)
 const a=new Sculpt()
 a.oval(0,0,0,.133,.148,.248,foam,12)
 a.oval(0,-.041,.081,.116,.106,.154,ivory)
 a.oval(0,.122,.189,.102,.099,.111,ivory)
 for(const s of [-1,1]){
   a.oval(.084*s,.139,.239,.016,.016,.019,coal,7)
   a.rod([s*.04,-.077,.007],[s*.063,-.186,.037],.011,ochre)
   a.oval(.061*s,-.181,.053,.024,.013,.051,gilt,6)
 }
 a.rod([0,.121,.267],[0,.096,.406],.034,gilt,8,.013,true)
 a.block(0,.061,-.223,.161,.039,.221,salt,.017,9,3)
 shop.mesh(root,a)
 const wings=[]
 for(const s of [-1,1]){
   const w=group(root,s*.094,.032,.032)
   const a=new Sculpt()
   a.oval(.189*s,0,0,.232,.056,.121,foam,12)
   for(let j=0;j<5;j++){
    a.at(.319*s,0,.087-j*.031,[0,.532*s,.124*s],()=>{
      a.block(.146*s,0,-.022,.353-.046*j,.026,.051,j<2?pine:salt,.011,7)
    })
   }
   shop.mesh(w,a);wings.push(w)
 }
 function flap(t,spread){
   for(let i=0;i<2;i++){
     const s=i*2-1
     wings[i].rotation.set(0,s*1.391*(1-spread),s*(.071+sin(t*15.73)*spread*.866),'ZYX')
   }
 }
 flap(0,0)
 return {root,flap}
}
