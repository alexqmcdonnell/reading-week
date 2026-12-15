import {group,C,signs,Table,vec,PI,tau,rng,max,sin,cos,abs,mix,smooth} from './paint.js'
export const pilot=vec(-.412,.534,-.149)
export const navigatorSeat=vec(.441,.526,.521)
const aft=1.471
// Two slices of sourdough. The crumb is thicker at the front where the
// lunchbag was squashed on the way down to the field.
function sandwiches(t,far=false){
 const n=far?9:24
 const slices=[[-.473,-.143,1.105,1.573,.026], [.234,.512,1.114,1.633,.011]]
 for(const [y,h,w,d,x] of slices){
   const rows=[
     [y,0,0,0,x],[y+.016,w*.954,d*.931,0,x,.84],
     [y+.044,w,d,0,x,.91],[h-.115,w*1.017,d*1.014,0,x],
     [h-.046,w*.984,d*.971,0,x],[h-.025,w*.923,d*.886,0,x],
     [h-.009,w*.888,d*.859,0,x,1,C.bread],[h,0,0,0,x,1,C.centre]]
   t.section(0,0,-.195,C.toast,rows,n,3.32)
 }
 t.block(0,-.106,-.153,2.267,.18,3.023,C.leaf,.039,n,3.45)
 t.block(0,.041,-.114,2.123,.171,3.087,C.red,.018,n,3.134)
 t.at(0,.166,-.123,[.015,.265,-.011],()=>t.block(0,0,0,2.203,.182,2.887,C.gold,.023,n,3.74))
 if(far)return
 const r=rng('cold cuts')
 const wave=(k,q)=>Math.sign(k)*Math.pow(abs(k),q)
 for(let i=0;i<34;i++){
   const a=i*tau/34
   const x=wave(sin(a),.646),z=wave(cos(a),.646)
   const point=(l,h,w)=>[x*l,-.081+h,z*w-.144]
   const pos=point(1.069,.067*(r()-.5),1.571)
   t.at(...pos,[.13*r(),a,.13*(r()-.5)],()=>{
     t.oval(0,0,0,.145+.133*r(),.073+.078*r(),.112,r()>.32?C.lettuce:C.leaf,7,4)
     if(i%3===0)t.oval(-.088,.187,.036,.284,.091,.121,C.tomato,8,4,3)
   })
   if(i%9===3||i===29){
     const a=point(1.112,.256,1.695)
     const b=point(1.263,.088,1.82)
     t.facet([a[0]+.257*z,a[1],a[2]-.257*x],[a[0]-.262*z,a[1],a[2]+.262*x],b,C.wax)
   }
 }
 for(let i=0;i<87;i++){
   const x=(r()-.5)*1.91,z=(r()-.5)*2.991
   if(x*x+z*z*.463>.783||x>-.57&&x<.226&&z<.66&&z>-.53)continue
   t.oval(x,.512,z-.195,.014+.016*r(),.006,.016+.013*r(),i%4?C.bread:C.toast,5,3)
 }
 // Lunch ticket, punched in six places around a slice of sunshine.
 t.at(-.133,.526,-1.276,[-PI/2,.003,.147],()=>{
   t.dial(0,0,0,.342,C.cream,.026,28)
   t.illume(0,0,.015,.295,.022,C.orange,24)
   t.dial(0,0,.021,.241,C.gold,.024,22)
   t.illume(0,0,.044,.214,.011,C.cream)
   for(let i=0;i<6;i++){
     const a=i*tau/6
     t.rod([0,0,.041],[sin(a)*.214,cos(a)*.214,.041],.012,C.cream,4)
   }
 })
 // Folded paper boot well and the actual pickle control yoke.
 t.at(pilot.x,pilot.y,pilot.z,null,()=>{
   t.box(0,.005,0,.753,.092,1.116,C.indigo,.028)
   t.box(0,.274,0,.485,.369,.397,C.metal,.046)
   t.box(0,.476,.064,.517,.135,.433,C.orange,.048)
   t.box(0,.556,.241,.553,.283,.112,C.indigo,.072)
   t.pipe([[0,.045,-.515],[0,.286,-.531],[0,.558,-.314]],.041,C.foil)
   t.pipe([[-.289,.656,-.259],[-.212,.618,-.278],[0,.589,-.31],[.213,.618,-.278],[.288,.66,-.262]],.067,C.leaf,9)
   for(let j=0;j<8;j++)t.stud((r()-.5)*.313,.642+.021*r(),-.296+.022*r(),.016,C.lettuce)
   t.stud(0,.567,-.243,.069,C.tomato)
 })
 // A second student pulls the orange peel in from a folded lunch sack.
 t.at(navigatorSeat.x,navigatorSeat.y,navigatorSeat.z,null,()=>{
   t.block(0,.037,0,.663,.118,.717,C.navy,.039,12,3)
   t.block(0,.164,0,.528,.257,.327,C.toast,.026,12,3)
   t.block(0,.316,.046,.636,.081,.398,C.cream,.032,12,3)
   t.box(0,.367,.192,.601,.091,.071,C.orange)
   t.pipe([[.264,.09,-.244],[.419,.169,-.137],[.394,.303,.081],[.279,.368,.174]],.027,C.gold)
 })
}
function lining(t,far){
 // Crinkled foil and two small inverted handbells. The lunch club has
 // no proper hangar, so it still lands on the handles of a grocery bag.
 t.block(0,-.477,-.128,2.141,.215,2.853,C.tin,.09,12,3.7)
 for(const side of signs){
   t.at(side*.633,-.478,-.036,null,()=>{
     t.pipe([[0,.073,-1.02],[0,-.214,-.979],[0,-.311,-.747],[0,-.33,.736],[0,-.216,.906],[0,0,.964]],.066,C.navy)
   })
   t.at(side*.709,.014,1.226,[PI/2,0,0],()=>{
     const pieces=[[-.315,0],[-.246,.262],[-.152,.322],[.022,.332],[.16,.349],[.261,.391],[.294,.412],[.335,.413],[.336,.355],[.189,.241],[.153,.008]]
     t.section(0,0,0,C.indigo,pieces,far?8:22)
     t.collar(0,.319,0,.389,.043,C.gold,far?8:24)
     if(!far){
       t.collar(0,.21,0,.364,.016,C.foil)
       t.collar(0,.022,0,.334,.021,C.orange)
       t.post(0,.113,0,.051,.227,C.bite)
       t.stud(0,.366,0,.104,C.gold,10)
     }
   })
 }
 if(far)return
 const folded=[C.tin,C.foil,C.blue,C.metal,C.ice]
 const edge=(j,h)=>[1.036*sin(j*tau/41),-.387-h-.033*(j%2),1.29*cos(j*tau/41)-.186]
 for(let i=0;i<41;i++){
   const a=edge(i,0),b=edge(i+1,0),d=edge(i,.162),e=edge(i+1,.162)
   t.facet(a,b,d,folded[i%5]);t.facet(d,b,e,folded[(i+3)%5])
 }
}
// Warped cereal-carton wing. Bright tips trail two wax-paper ribbons.
function panel(s,far){
 const t=new Table()
 const P=(x,y,z)=>[s*x,y,z]
 const strips=[
   [0,0,-.627,1.082,C.navy],[.497,.027,-.171,1.181,C.indigo],
   [.857,.093,.165,1.25,C.orange],[1.011,.173,.22,1.271,C.cream],
   [1.183,.282,.373,1.335,C.tomato],[1.341,.445,.448,1.321,C.indigo],
   [1.429,.742,.605,1.263,C.gold],[1.464,.856,.856,1.167,C.cream]
 ]
 for(let j=1;j<strips.length;j++){
   const [x,y,z,k]=strips[j-1], [a,b,d,e,c]=strips[j]
   const top=P(x,y,z),end=P(a,b,d)
   t.facet(top,P(x,y,k),P(a,b,e),c,end)
   t.rod(top,end,.043,C.foil,6,.036)
   t.rod(P(x,y,k),P(a,b,e),.031,C.metal,5,.038)
 }
 if(!far){
   t.facet(P(.154,.037,.066),P(.298,.05,.666),P(.113,.036,.851),C.cream)
   t.facet(P(.245,.057,.771),P(.417,.067,.362),P(.564,.071,.874),C.cream)
   t.rod(P(.116,.048,.976),P(.547,.077,1.064),.025,C.orange,6)
   for(const r of [.18,.361,.553,.724])t.stud(s*r,.013+.086*r,1.013+.182*r,.028,C.bread)
 }
 t.stud(s*1.451,.848,1.064,.086,C.orange)
 const o=t.model('Two-ply cereal box')
 o.position.set(s*.967,-.216,-.204)
 return o
}
function knot(t,far){
 const p=[0,.409,1.069]
 t.at(...p,[0,-.026,.052],()=>{
   t.facet([-.049,.012,-.83],[.04,1.006,.177],[.038,1.006,.349],C.foil,[-.049,.001,.37])
   t.facet([0,.003,-.717],[.077,.924,.19],[.068,.934,.293],C.indigo,[0,.019,.313])
   t.facet([-.055,.003,-.717],[-.077,.924,.19],[-.068,.934,.293],C.indigo,[-.057,.019,.313])
   t.facet([-.069,.192,-.475],[-.096,.553,.111],[-.097,.558,.266],C.gold,[-.069,.212,.154])
   t.facet([0,.192,-.475],[.122,.553,.111],[.123,.558,.266],C.gold,[0,.212,.154])
 })
 if(far)return
 const tie=[]
 for(let i=0;i<=24;i++)tie.push([.063*sin(i*.617),.39+.74*i/24,.093*cos(i*.617)+1.17])
 t.pipe(tie,.019,C.copper,5)
 // A loose bread tag under the wire.
 t.at(.055,1.153,1.297,[.21,.17,-.311],()=>{
   t.box(0,0,0,.23,.268,.031,C.cream,.012)
   t.dial(0,.044,.013,.061,C.navy,.026,9)
   t.box(0,-.071,.022,.146,.024,.018,C.orange)
 })
}
function navigator(root,far){
 const t=new Table()
 // The folded red scarf and aviator's mitts belong to a wind-up goose.
 t.oval(.617,.786,-.43,.255,.224,.303,C.metal,11)
 t.oval(.617,.791,-.488,.237,.212,.291,C.cream,10)
 t.pipe([[.642,.766,-.493,.138],[.667,1.093,-.545,.095],[.682,1.43,-.554,.084]],.13,C.ink,11)
 t.collar(.669,1.091,-.533,.127,.049,C.tomato)
 t.pipe([[.759,1.082,-.536],[.882,1.025,-.226],[.778,.929,.006]],.054,C.red)
 t.oval(.782,.846,-.609,.097,.159,.156,C.ink)
 t.rod([.64,.727,-.259],[.754,.676,-.139],.033,C.gold)
 t.rod([.743,.678,-.124],[.877,.678,-.164],.024,C.gold)
 for(const x of [.727,.861])t.stud(x,.679,-.159,.067,C.gold)
 const head=new Table()
 head.oval(0,.044,0,.204,.197,.214,C.ink,14,7)
 head.oval(0,-.039,.039,.214,.076,.166,C.cream,13,5)
 head.oval(0,-.013,-.227,.093,.042,.153,C.gold,9,4)
 head.oval(0,-.053,-.223,.097,.026,.137,C.orange,8,4)
 head.oval(0,.156,.013,.224,.129,.224,C.red,13,6)
 if(!far){
   head.collar(0,.123,0,.209,.029,C.tomato)
   head.stud(0,.295,.026,.046,C.gold)
   for(const s of signs){
     head.oval(s*.077,.047,-.171,.073,.074,.044,C.cream)
     head.oval(s*.077,.05,-.213,.038,.047,.026,C.licorice)
     head.stud(s*.088,.077,-.23,.013,C.white)
     head.illume(s*.077,.05,-.211,.077,.012,C.gold,12)
     head.oval(s*.202,.03,0,.043,.082,.084,C.orange)
   }
 }
 const q=head.model('Goose in the observation chair')
 q.position.set(.754,1.411,-.838)
 const body=t.model('The lowest bidder')
 body.position.set(.076,0,-.284)
 root.add(q,body)
 return q
}


// A lunchbox dial that remembers every returning orange. Nothing in
// the overlay counts how many more sails the pilots need to catch.
function visitor(root,far){
 const hub=group('The tomato who stayed up for launch',root)
 hub.position.set(0,.154,aft+.23)
 hub.rotation.x=-.273
 const t=new Table()
 t.dial(0,0,-.228,.396,C.tin,.38,19,.548)
 t.dial(0,0,-.031,.576,C.indigo,.126,27)
 t.illume(0,0,.018,.553,.032,C.foil,27)
 t.illume(0,0,.046,.508,.01,C.metal,30)
 t.illume(0,0,.042,.365,.024,C.metal)
 t.oval(0,0,.069,.327,.285,.168,C.berry,17,8)
 t.oval(.01,.017,.092,.32,.26,.162,C.tomato,17,8)
 t.collar(0,.25,.127,.074,.023,C.pickle,11)
 t.pipe([[0,.193,.188],[-.009,.279,.187],[.027,.33,.187],[.093,.319,.187]],.03,C.leaf)
 const eye=new Table()
 for(const d of signs){
   t.oval(.175*d,-.065,.234,.056,.023,.01,C.rose,8,4)
   t.oval(.1*d,.053,.236,.077,.091,.014,C.cream,9,5)
   t.facet([0,.264,.191],[d*.156,.246,.162],[d*.212,.168,.208],C.lettuce)
   t.facet([0,.264,.191],[d*.088,.223,.179],[d*.094,.177,.227],C.leaf)
   eye.oval(0,0,0,.042,.056,.018,C.ink,9,5)
   eye.stud(-.008,.021,.013,.012,C.white)
 }
 t.pipe([[-.099,-.075,.236],[-.063,-.103,.24],[0,-.111,.241],[.071,-.109,.236],[.097,-.061,.234]],.014,C.ink,6)
 const model=t.model('Lunchbox lid')
 hub.add(model)
 const eyes=signs.map(d=>{
   const q=eye.model('Tomato wink')
   q.position.set(d*.107,.053,.257);hub.add(q);return q
 })
 const segments=[]
 for(let i=0;i<6;i++){
   const q=new Table(),a=i*tau/6-.451,b=a+.899
   const spot=(m,r)=>[r*sin(m),r*cos(m),.077]
   for(let j=0;j<7;j++){
     const u=mix(a,b,j/7),v=mix(a,b,(j+1)/7)
     q.facet(spot(u,.391),spot(u,.503),spot(v,.503),j%3?C.wax:C.flame,spot(v,.391))
   }
   const f=q.model('One perfect sixth',true)
   hub.add(f)
   f.visible=false;segments.push(f)
 }
 return {model,eyes,segments,hub}
}
function beacon(parent){
 const q=new Table()
 for(const d of signs){
   q.illume(d*.71,.014,1.585,.32,.024,C.wax,19)
   q.illume(d*.71,.014,1.598,.197,.069,C.flame,18)
   q.stud(d*.709,.014,1.632,.099,C.white,9)
 }
 const f=q.model('Bell rims',true)
 parent.add(f)
 return f
}
function silhouette(root){
 const t=new Table()
 sandwiches(t,true)
 t.block(0,-.26,.71,4.472,.17,.836,C.orange,.02)
 t.block(0,-.241,.708,3.669,.211,.823,C.indigo,.023)
 t.block(0,-.466,-.015,1.98,.223,2.852,C.foil,.071)
 t.oval(.022,.361,1.208,.517,.496,.336,C.red,9)
 t.box(.088,.944,1.253,.061,.97,.42,C.indigo)
 for(const side of signs)t.rod([2.081*side,-.273,1],[2.365*side,.621,1.047],.208,C.gold)
 t.oval(.64,.951,-.477,.21,.447,.188,C.ink,7,4)
 const body=t.model('Sandwich at a distance')
 root.add(body)
 return body
}
export function lunchbox(g){
 const root=group('Sandwich Orbit Society • The Long Lunch',g.scene)
 const distant=silhouette(root)
 const food=group('Sandwich',root)
 let art=null
 function full(){
   const loaf=new Table()
   sandwiches(loaf);lining(loaf);knot(loaf)
   const body=loaf.model('Sourdough No. 6',false,true)
   food.add(body)
   const wings=signs.map(s=>panel(s))
   for(const w of wings)food.add(w)
   const goose=navigator(food)
   const lights=beacon(food)
   return {wings,goose,lights,...visitor(food)}
 }
 function pose(q,near,score=0){
   const t=g.time,k=q.thrust,b=q.bank
   root.position.set(q.x,q.y,q.z)
   root.rotation.set(q.pitch,-q.yaw,b,'YXZ')
   food.visible=near
   distant.visible=!near
   if(!near)return
   art??=full()
   const {wings,goose,lights,eyes,hub,segments}=art
   const wink=1-smooth(.014,.108,abs((t+.89)%5.921-.196))
   const chirp=1-smooth(.001,.38,abs(g.time-q.signal-.178))
   const blink=1-smooth(.00,.117,abs(t%3.795-1.82))
   for(let i=0;i<2;i++){
     wings[i].rotation.z=signs[i]*(.021*sin(t*4.322+i)-.079*k+.332*q.windup)+b*.468
     eyes[i].scale.y=max(.05,1-.93*max(blink,i?wink:chirp))
     eyes[i].position.x=signs[i]*.107-b*.024
   }
   lights.visible=k>.021||q.windup>.16
   hub.rotation.z=.14*b+.153*chirp
   goose.rotation.y=.623*b+.184*sin(t*3.122)+(q.hello||0)*2.53
   goose.rotation.z=.206*chirp+.08*(q.hello||0)
   goose.rotation.x=.181*sin(t*5.8)*(.46+.54*k)
   for(let i=0;i<6;i++){
     const piece=segments[i]
     piece.visible=score>i
     piece.scale.setScalar(i===score-1&&q.colour>0?1+.117*sin(PI*q.colour):1)
   }
 }
 root.visible=false
 return {root,pose,pilot}
}

