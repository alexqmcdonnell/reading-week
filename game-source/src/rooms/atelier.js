// SECOND HAND. A former boarding-house parlour on High Street. The brass
// clothes rails came from the ferry. Every drawer belonged to another desk.
import {E,W,N} from './objects.js'
import {object,move} from './fixtures.js'
import {book,openBook,banker,cup,choice} from './home.js'
import {oak,pine,ash,walnut,ink,port,spruce,sea,cream,paper,copper,brass,tile,honey,dark,navy,clay,WOOD,LINEN,FLATINK,tau} from './studio.js'
const {PI,sin,cos,abs,floor,pow}=Math
const rose=0xbf4450,damson=0x722c43,claret=0x862e3f,pool=0x4d9791,glint=0xffc947,
 silk=0xf1d6a9,deep=0x133c42,inkwell=0x122831,oxblood=0x502833,peach=0xef9778,butter=0xffd978
const S=[-1,1],tones=[rose,inkwell,butter,deep,clay,pool,damson,cream,navy]
export const backing={x:0,z:-4.963,y:1.334,w:1.626,h:2.189}
export const studio={x:-3.649,z:-.127,r:E,y:.873,w:3.062,d:1.148}
export const plinth={x:3.411,z:4.187,angle:-.116}
const choose=s=>choice(s,tones)
export function atelier(l){
 const {put,block,glow,rug,mark,lamp,plant,resident,sit}=l
 const t=studio
 // Hero walks between the machine, the rail and the fitting mirror.
 put('tailorDesk',t.x,t.z,t.r)
 block(t.x,t.z,t.w,t.d,t.r,t.y+.129)
 const seat=move(t.x,t.z,t.r,-.433,.134)
 mark('stitch',...seat,t.r,1.304,t.y+.053,{label:'Embroider',icon:'art',skill:'art'})
 glow(...seat,t.y+.667,2.481,1.326)
 put('fabricWall',-5.154,-.202,E)
 block(-5.154,-.202,.366,3.321,0,2.448)
 object(l,'bolts',-4.743,-2.973,E,1.751,.771,1.537,{n:6})
 object(l,'rack',2.689,.104,W,4.783,.715,1.859,{w:4.783,n:6,start:0},{kind:'outfit',v:.107,y:1.338})
 object(l,'rack',3.313,-4.652,0,3.163,.711,1.856,{w:3.163,n:4,start:2})
 object(l,'wardrobe',4.806,-.177,W,5.499,.834,2.633,{})
 rug(2.758,-.112,3.853,5.632,0,'field',{c:claret,edge:butter})
 put('glassFrame',backing.x,backing.z)
 block(backing.x,backing.z,2.856,.367,0,2.943)
 put('rugRound',0,-3.558)
 for(const side of S)glow(1.021*side,-4.288,1.78,2.629,.817)
 // A little place to read between alterations.
 object(l,'couch',-3.271,-4.819,0,2.491,.802,1.043,{w:2.495,c:rose,pillow:butter})
 sit('read',-3.645,-4.716,N,'costume designer')
 mark('seat',-2.856,-4.631,0,1.139,.632,{seat:{...l.at(-2.856,-4.714,N),height:.462}})
 put('readingBay',-3.271,-4.819)
 block(-4.837,-4.788,.339,.386,0,1.734)
 glow(-4.835,-4.737,1.403,2.85,1.031)
 rug(-3.033,-4.014,3.306,2.37,0,'woven',{c:deep,edge:honey})
 put('registerTill',-3.149,3.455,0)
 block(-3.149,3.455,2.757,.874,0,1.27)
 resident('talk',-3.433,2.416,N,'tailor',{name:'Anya',staff:true,dialogue:'I kept the old needle. It remembers everyone’s favourite colour.'})
 resident('think',3.633,-3.456,0,'fashion student')
 put('smallTrunk',-4.763,2.451,E)
 block(-4.763,2.451,.518,1.264,0,.973)
 put('fitting',plinth.x,plinth.z,plinth.angle)
 block(plinth.x,plinth.z,2.243,1.003,plinth.angle,1.76)
 glow(3.403,4.224,2.483,3.012,1.476)
 plant(4.899,4.66,0,1.877)
 put('clothRail',0,1.834)
 put('clothRail',0,-2.815,N,{second:true})
 for(const side of S){
   for(const z of [-2.983,1.817,5.483]){
     put('pleats',side*4.862,z,z>4?N:0,{c:side<0?deep:damson,side})
   }
 }
 for(const [x,z,c] of [[-3.147,3.421,butter],[2.205,.438,rose],[-.075,-2.813,pool],[-3.361,.449,rose]]){
   put('paperLamp',x,z,0,{c});glow(x,z,2.538,3.84,1.084)
 }
 lamp(3.116,-3.98,2.56,3.594,'small',{c:glint})
 rug(-.267,4.141,2.21,2.346,0,'tile',{c:pool,edge:deep})
}
function paperLamp(s,{c}){
 const h=2.703
 s.turn(0,h+.193,0,.012,.011,s.overhead()-h-.19,6,walnut)
 s.turn(0,h+.203,0,.071,.051,.131,8,brass)
 let r=.073
 for(let i=0;i<9;i++){
   const a=sin((i+1)*PI/10),R=.073+.199*a
   s.turn(0,h+.199-(i+1)*.047,0,R,r,.047,13,i%2?c:cream,FLATINK,0,false,i%2?.573:.783)
   s.turn(0,h+.199-(i+1)*.047,0,R+.004,R+.004,.008,13,brass,FLATINK,0,false)
   r=R
 }
 s.oval(0,h-.214,0,.114,.052,.114,butter,8,.912)
 s.turn(0,h-.295,0,.037,.023,.057,7,brass)
 s.halo(0,h-.011,0,.77,.212,.295)
 s.dust(0,h-.765,0,1.984,1.81,1.638,8)
 s.spot(0,0,2.369,2.118,.168,.046,true)
}
function pleats(s,{c,side}){
 // Tied curtains that hang either side of the old wide parlour window.
 const X=(u,v)=>side*(.28*cos(v*1.967)+(.153+.273*(1-sin(v*PI)))*u)
 const Z=(u,v)=>.12*sin(u*12.56)*(.51+.61*abs(cos(v*3.14)))
 const V=(u,v)=>[X(u,v),3.289-v*(2.876+.071*sin(6.28*u)),Z(u,v)]
 for(let i=-6;i<6;i++)for(let j=0;j<6;j++){
   const p=V(i/6,j/6),q=V((i+1)/6,j/6),r=V((i+1)/6,(j+1)/6),v=V(i/6,(j+1)/6)
   s.q(p,q,r,v,c,LINEN);s.q(v,r,q,p,c,LINEN)
 }
 s.oval(X(0,.5),1.854,0,.216,.059,.091,brass,8)
 s.pole([X(0,.5),1.875,.079],[X(0,.56),1.651,.121],.013,brass,5)
 s.turn(X(0,.56),1.554,.121,.046,.019,.108,7,honey)
}
function spool(s,x,h,z,c,k=1){
 for(const y of [0,.106])s.turn(x,h+y*k,z,.053*k,.053*k,.013*k,9,ash)
 s.turn(x,h+.014*k,z,.047*k,.047*k,.093*k,9,c,LINEN)
 s.turn(x,h+.116*k,z,.014*k,.014*k,.004,8,walnut)
}
function glassFrame(s){
 const y=backing.y,d=.103
 s.box(0,1.338,-.169,2.611,2.616,.164,walnut,WOOD)
 s.box(0,.162,-.034,2.687,.244,.289,walnut,WOOD)
 s.box(0,.092,-.027,2.757,.097,.341,brass)
 s.box(0,.241,-.034,2.741,.066,.313,oak,WOOD)
 s.box(0,2.523,-.04,2.643,.171,.274,walnut,WOOD)
 s.box(0,2.609,-.04,2.784,.061,.348,brass)
 s.box(0,2.828,-.059,2.554,.419,.184,spruce,WOOD)
 s.picture(0,2.841,.039,2.351,.422,'brand',walnut,.251)
 s.box(0,3.099,-.059,2.768,.096,.303,copper)
 // The smoked underlay is visible when the glass is beyond the turn
 // down the street. It is always completely behind the live reflection.
 s.box(0,y,-.047,1.722,2.235,.057,0x47646c,FLATINK,'f',.116)
 for(const side of S){
   s.box(side*.817,y,.012,.058,2.169,.064,brass)
   s.box(side*1.054,y,-.041,.413,2.223,.15,claret,WOOD)
   s.box(side*1.258,y,.023,.056,2.213,.086,brass)
   s.box(side*1.047,y,.046,.332,2.095,.055,walnut,WOOD)
   for(let j=0;j<6;j++){
     const a=.497+j*.339
     s.round(side*1.047,a,.083,.119,0,copper,9)
     s.round(side*1.047,a,.091,.101,0,brass,9)
     s.oval(side*1.047,a,.115,.073,.073,.068,0xffe7bc,8,.892)
     s.halo(side*1.047,a,.116,.242,.204,.093)
   }
   for(const h of [.248,2.418]){
     const k=h<1?1:-1
     const u=.803*side
     s.bar(u,h+k*.223,u-.221*side,h,d,.042,.059,brass)
     s.round(u-.08*side,h+.081*k,.136,.041,0,brass,7)
   }
 }
 s.spot(0,-.004,1.732,.519,.618)
 s.spot(0,.372,1.428,1.252,.238,.047,true)
}
function rugRound(s){
 const radii=[0,.243,.346,.566,.613,.931,1.028,1.148,1.223]
 const cols=[brass,claret,paper,claret,rose,claret,deep,brass]
 const P=(t,r,y=.031)=>[r*sin(t),y,.793*r*cos(t)]
 for(let i=0;i<48;i++){
   const a=i*tau/48,b=a+tau/48
   for(let j=0;j<cols.length;j++){
     const lo=radii[j],hi=radii[j+1]
     s.q(P(a,lo),P(a,hi),P(b,hi),lo?P(b,lo):null,j===4&&i%2?damson:cols[j],LINEN)
   }
   if(i%2)continue
   s.q(P(a,.432,.034),P(a,.737,.034),P(b,.832,.034),P(b,.621,.034),butter,LINEN)
   s.q(P(b,1.025,.034),P(b-.033,1.097,.034),P(b,1.156,.034),P(b+.033,1.097,.034),cream)
 }
}
function clothRail(s,{second}){
 const y=3.222,w=9.856,h=second?.316:.443
 const tops=u=>[u*w-w*.5,y-h*sin(PI*u),0]
 for(let j=0;j<26;j++){
   const a=tops(j/26),b=tops((j+1)/26)
   s.pole(a,b,.01,walnut,4)
   const c=second?tones[(j+3)%9]:tones[(8*j+2)%9],Y=second?.134:.188
   const e=[a[0]+.049,a[1],0],f=[b[0]-.049,b[1],0]
   const angle=(s.rnd()-.5)*.131
   const g=[f[0]-.038,f[1]-Y,angle],u=[e[0]+.04,e[1]-Y,angle]
   s.q(e,f,g,u,c,LINEN);s.q(u,g,f,e,c,LINEN)
   if(!second){
     const p=[(e[0]+f[0])*.5,u[1]-.079,angle]
     s.q(u,g,p,null,c);s.q(p,g,u,null,c)
   }
   s.box(e[0]+.034,e[1],0,.028,.107,.036,ash,WOOD)
 }
}
function boxes(s,x,y,z,c,k=1){
 s.turn(x,y,z,.224*k,.227*k,.214*k,12,c,LINEN)
 s.turn(x,y+.209*k,z,.239*k,.242*k,.051*k,12,cream)
 s.turn(x,y+.169*k,z,.232*k,.231*k,.024*k,12,brass)
 s.box(x,y+.109*k,z+.221*k,.174*k,.082*k,.024*k,cream)
 s.box(x,y+.112*k,z+.237*k,.121*k,.017*k,.013*k,walnut)
}
function readingBay(s){
 const x=-1.517
 s.spot(x,0,.437)
 s.turn(x,.036,0,.212,.148,.086,11,ink)
 s.turn(x,.119,0,.028,.021,1.522,8,brass)
 s.turn(x,1.431,0,.32,.177,.394,14,butter,LINEN,0,false,.477)
 s.turn(x,1.434,0,.331,.328,.021,14,bronze,FLATINK,0,false)
 s.oval(x,1.446,0,.129,.104,.122,cream,10,.984)
 s.halo(x,1.45,.02,.773,.298,.148)
 s.spot(x,.094,.74,.811,.283,.044,true)
 for(const d of S){
   s.box(d*1.28,1.997,-.431,.077,2.08,.126,walnut,WOOD)
   s.box(d*1.269,1.412,-.342,.133,.139,.327,brass)
 }
 s.box(0,2.412,-.321,2.76,.096,.451,oak,WOOD)
 s.box(0,2.328,-.188,2.744,.036,.228,walnut)
 for(let j=0;j<4;j++)boxes(s,-1.003+j*.612,2.456,-.327,choose(s),.917)
 for(const d of S){
   const X=d*.979
   s.picture(X,1.685,-.221,.531,.713,d>0?'fall':'lake',walnut,.101)
   s.bar(X-.25,2.068,X,2.31,-.234,.015,.012,brass)
   s.bar(X+.25,2.068,X,2.31,-.234,.015,.012,brass)
 }
 // An abandoned novel is open at the train ticket.
 s.at(.824,.27,.11,()=>openBook(s,0,.461,0,.814))
 s.spot(0,-.016,1.76,.616,.415)
}
function fabricWall(s){
 s.box(0,1.326,0,3.219,2.594,.267,deep,WOOD)
 for(let j=0;j<3;j++){
   const y=.291+j*.626
   s.box(0,y,.091,3.24,.072,.356,oak,WOOD)
   for(let k=0;k<9;k++){
     const x=(k-4)*.341,h=.408+.153*s.rnd()
     s.cushion(x,y+h*.5+.034,.158,.318,h,.194,choose(s),LINEN,.021)
     s.box(x,y+.131,.256,.311,.083,.015,cream)
     s.box(x,y+.131,.268,.178,.024,.012,copper)
   }
 }
 s.box(0,2.166,.093,3.244,.077,.371,oak,WOOD)
 for(let j=0;j<16;j++)spool(s,(j-7.5)*.182,2.21,.129,choose(s),1.452)
 s.box(0,2.548,.093,3.293,.116,.384,pine,WOOD)
 s.spot(0,.167,2.149,.614,.443)
}
function wardrobe(s){
 const w=5.399
 s.box(0,1.311,-.272,w,2.509,.155,walnut,WOOD)
 for(const side of S){
   for(const x of [.832,2.655])s.box(x*side,1.309,.071,.084,2.492,.697,oak,WOOD)
 }
 for(const y of [.169,.764,2.42])s.box(0,y,.049,w,.084,.732,pine,WOOD)
 s.box(0,2.541,.014,w+.111,.117,.86,walnut,WOOD)
 for(let j=0;j<8;j++){
   const x=(j-3.5)*.645
   s.box(x,.479,.12,.598,.482,.628,j%2?oak:pine,WOOD)
   s.box(x,.476,.444,.177,.067,.018,brass)
   s.oval(x,.423,.468,.033,.029,.027,walnut,7)
 }
 for(const side of S){
   const x=side*1.746
   for(const y of [1.336,1.878])s.box(x,y,.044,1.743,.062,.656,oak,WOOD)
   for(let k=0;k<9;k++){
     const u=x+(k%3-1)*.533,y=.813+floor(k/3)*.541
     if(k===0||k===5){boxes(s,u,y,.116,choose(s));continue}
     for(let j=0;j<4;j++)s.cushion(u,y+.052+.104*j,.149,.483,.101,.452,choose(s),LINEN,.047)
   }
 }
 s.picture(0,1.641,-.077,1.286,1.207,'patch',brass,.189)
 for(let i=-1;i<=1;i++)boxes(s,1.676*i,2.592,.036,choose(s),1.034)
 s.spot(0,.283,3.274,.744,.373)
}
function smallTrunk(s){
 s.cushion(0,.373,0,1.222,.651,.584,deep,WOOD,.085)
 s.cushion(0,.693,0,1.246,.151,.624,sea,LINEN,.073)
 for(const d of S){
   s.box(d*.36,.378,.274,.056,.624,.071,copper)
   s.box(d*.36,.702,0,.063,.17,.631,brass)
 }
 s.box(0,.511,.303,.127,.154,.017,brass)
 boxes(s,.181,.771,.08,cream,.913)
 for(let j=0;j<3;j++)book(s,-.303,.771+.052*j,0,.329,.251,choose(s))
 s.spot(0,0,.848,.593,.48)
}
function registerTill(s){
 s.box(0,.55,0,2.699,1.053,.799,deep,WOOD)
 for(let j=-2;j<=2;j++){
   const x=j*.516
   s.box(x,.546,.383,.458,.761,.079,pool,WOOD)
   s.box(x,.546,.423,.374,.671,.058,spruce,WOOD)
   s.bar(x-.098,.504,x+.017,.607,.463,.014,.016,brass)
   s.bar(x-.017,.607,x+.098,.504,.463,.014,.016,brass)
 }
 for(const y of [.142,.974])s.box(0,y,.392,2.707,.069,.086,copper)
 s.box(0,1.029,0,2.801,.083,.921,oak,WOOD)
 s.box(0,1.079,0,2.863,.051,.932,ash,WOOD)
 const h=1.106
 s.cushion(.576,h+.082,.016,.617,.156,.526,inkwell,FLATINK,.031)
 s.cushion(.576,h+.259,.138,.547,.374,.227,spruce,FLATINK,.061)
 s.cushion(.576,h+.481,.171,.58,.116,.181,brass,FLATINK,.035)
 s.box(.574,h+.483,.077,.463,.077,.012,cream)
 for(let j=0;j<6;j++)for(let k=0;k<3;k++)s.turn(.353+.087*j,h+.155,-.157+.073*k,.026,.027,.023,7,k===2?port:cream)
 s.pole([.874,1.267,-.024],[.992,1.516,-.024],.02,brass)
 s.oval(.992,1.515,-.024,.049,.042,.039,walnut,8)
 banker(s,-1.142,h,-.163)
 s.at(-.472,-.008,PI+.062,()=>openBook(s,0,h,0,1.342))
 cup(s,-.86,h,-.031,cream,true)
 s.spot(0,.119,1.867,.732,.423)
}
function fitting(s){
 s.cushion(0,.137,.004,2.361,.194,.994,walnut,WOOD,.082)
 s.box(0,.228,0,2.337,.036,.964,brass)
 s.cushion(0,.272,0,2.307,.069,.961,spruce,LINEN,.035)
 // A padded dress form in a striped wool wrap.
 const x=-.452
 s.turn(x,.309,0,.24,.129,.049,12,walnut)
 s.turn(x,.357,0,.037,.024,1.36,8,copper)
 for(const [h,a,b,c] of [[.839,.311,.192,deep],[1.029,.192,.179,deep],[1.219,.179,.235,clay],[1.409,.235,.241,clay],[1.599,.241,.103,silk]]){
   s.turn(x,h,0,a,b,.19,16,c,LINEN)
 }
 s.turn(x,1.188,0,.199,.184,.056,16,brass)
 s.turn(x,1.753,0,.106,.089,.117,10,silk)
 s.oval(x,1.925,0,.068,.078,.068,brass,8)
 for(const side of S){
   s.oval(x+side*.181,1.616,0,.106,.104,.097,clay,10)
   s.pole([x+side*.193,1.612,0],[x+side*.291,1.117,.014],.088,clay,8,.062)
 }
 for(let i=0;i<3;i++)s.turn(x,1.731+.023*i,0,.182,.182,.029,14,[deep,cream,deep][i],LINEN)
 s.cushion(x-.057,1.533,.204,.139,.441,.072,deep,LINEN,.052)
 for(let j=0;j<2;j++)s.box(x-.058,1.358+.025*j,.235,.137,.014,.031,j?cream:brass)
 boxes(s,.821,.306,.081,cream,1.076)
 boxes(s,.78,.586,.073,rose,.917)
 // A little easel for the latest commission, visible from the street.
 for(const d of S){
   s.pole([.308,.315,.283*d],[.308,1.749,0],.026,pine)
   s.box(.307,1.398,.125*d,.612,.682,.056,oak,WOOD)
   s.box(.307,1.398,.157*d,.565,.637,.021,brass)
   s.box(.307,1.398,.171*d,.529,.588,.017,inkwell)
 }
 s.spot(0,-.041,1.616,.809,.39)
 s.spot(0,0,1.431,1.024,.193,.046,true)
}
const bronze=0xca8840
export const fittingArt={glassFrame,rugRound,clothRail,paperLamp,pleats,readingBay,registerTill,smallTrunk,fitting,fabricWall,wardrobe}
