// A pocket field guide in three dimensions. Small enough that each
// animal can be animated in one pass, large enough for a photograph.
// +Y up, bill points toward −Z. Species share the same joints.
import * as T from '../vendor/three.module.js'
const {sin,cos,PI,abs,max,min}=Math,tau=PI*2
const v=(x,y,z)=>new T.Vector3(x,y,z)
const rgb=new Map()
function dye(c){
 if(!rgb.has(c))rgb.set(c,new T.Color(c))
 return rgb.get(c)
}
function model(species){
 const pos=[],colors=[],norm=[],joints=[],tri=[]
 let bone=0
 function pt(p,n,col,ao=1,reach=0){
   pos.push(p.x,p.y,p.z)
   const c=dye(col)
   colors.push(c.r*ao,c.g*ao,c.b*ao)
   norm.push(n.x,n.y,n.z)
   joints.push(bone,species,reach,0)
 }
 function face(color,...points){
   const a=pos.length/3
   const list=points.map(u=>v(...u))
   const n=list[1].clone().sub(list[0]).cross(list[2].clone().sub(list[0])).normalize()
   for(const p of list)pt(p,n,color)
   for(let i=1;i<list.length-1;i++)tri.push(a,a+i,a+i+1)
 }
 function ball(x,y,z,s,h,d,col,n=7,nr=4,tilt=0){
   const a=pos.length/3
   const rot=new T.Matrix4().makeRotationX(tilt)
   for(let j=0;j<=nr;j++){
     const k=PI*(j/nr-.5),cy=cos(k),sy=sin(k)
     for(let i=0;i<n;i++){
       const t=i*tau/n,u=cos(t)*cy,w=sin(t)*cy
       const p=v(s*u,h*sy,d*w).applyMatrix4(rot).add(v(x,y,z))
       const l=v(u/s,sy/h,w/d).applyMatrix4(rot).normalize()
       const c=typeof col==='function'?col(u,sy,w,p):col
       pt(p,l,c,.91+.09*l.y)
       if(j===nr)continue
       const q=a+j*n+i,b=a+j*n+(i+1)%n
       if(j>0)tri.push(q,q+n,b)
       if(j<nr-1)tri.push(b,q+n,b+n)
     }
   }
 }
 function twig(A,B,w,h,col,n=5){
   const x=v(...A),y=v(...B),axis=y.clone().sub(x).normalize()
   const t=axis.clone().cross(abs(axis.x)<.936?v(1,0,0):v(0,1,0)).normalize()
   const k=axis.clone().cross(t)
   const offset=pos.length/3
   for(let i=0;i<n;i++){
     const a=i*tau/n
     const N=t.clone().multiplyScalar(cos(a)).addScaledVector(k,sin(a))
     pt(x.clone().addScaledVector(N,w),N,col,.93,0)
     pt(y.clone().addScaledVector(N,h),N,col,1,1)
     const u=offset+2*i,m=offset+2*((i+1)%n)
     tri.push(u,m,u+1,m,m+1,u+1)
   }
 }
 function make(){
   const shape=new T.InstancedBufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   shape.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
   shape.setAttribute('traits',new T.Float32BufferAttribute(joints,4))
   shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   shape.setIndex(tri)
   return shape
 }
 return {pt,face,ball,twig,make,joint:n=>{bone=n},rings:tri,size:()=>pos.length/3}
}
const rust=0xaa542c,cinnamon=0xc36b35,honey=0xe29544,toast=0xe9a858
const oat=0xf2d4a2,milk=0xffecbf,umber=0x602f1c,coffee=0x36262a
const eye=0x101b25,cloud=0xfffbeb
export function chipmunk(){
 const m=model(0)
 const {ball,twig,joint,face}=m
 // Cream belly, amber fur. The five dark dorsal stripes wrap over
 // the flanks and converge just as the tail leaves the back.
 ball(0,.087,.011,.069,.072,.136,(x,y,z)=>y<-.36?oat:y>.54?rust:honey,10,6,-.094)
 for(const n of [0,-1,1,-2,2]){
   const s=n===0?1:n>0?1:-1
   const angle=abs(n)*.537
   const x=s*sin(angle),y=cos(angle)
   for(let k=0;k<(n?2:1);k++)for(let i=0;i<6;i++){
     const a=.285+(i/6)*2.514,b=.285+((i+1)/6)*2.514
     const get=(u,d)=>{
       const t=angle+(d+(k?.198:0))
       const z=-.137*cos(u)
       return [s*sin(t)*.071*sin(u),.087+cos(t)*.074*sin(u)+z*.094,.011+z]
     }
     const w=k?.075:.121,col=k?milk:n===0?coffee:umber
     face(col,get(a,-w),get(a,w),get(b,w),get(b,-w))
   }
 }
 for(const d of [-1,1]){
   joint(3)
   ball(.043*d,.059,.078,.041,.049,.064,cinnamon,6,4,-.07)
   ball(.053*d,.014,.052,.026,.014,.061,0xa5502f,6,3)
   joint(4)
   twig([d*.047,.097,-.049],[d*.044,.027,-.069],.018,.011,rust,6)
   ball(d*.041,.024,-.084,.017,.015,.029,toast,6,3)
   joint(0)
 }
 joint(1)
 ball(0,.132,-.104,.062,.062,.068,cinnamon,10,6,.088)
 for(const d of [-1,1]){
   // Rounded ears with a cinnamon rim, an ivory eye streak, and a
   // cheek pouch large enough for the night's hoard of beech nuts.
   ball(d*.041,.183,-.083,.021,.027,.018,toast,6,4,.41)
   ball(d*.043,.186,-.094,.014,.021,.011,umber,6,4,.41)
   ball(d*.037,.119,-.131,.034,.031,.043,toast,7,4)
   face(oat,[d*.031,.153,-.164],[d*.056,.17,-.119],[d*.05,.16,-.084],[d*.052,.152,-.11])
   twig([d*.048,.145,-.154],[d*.064,.13,-.083],.0067,.0048,coffee,4)
   ball(d*.045,.149,-.148,.014,.014,.015,eye,7,5)
   ball(d*.046,.156,-.159,.004,.004,.004,cloud,5,3)
 }
 ball(0,.119,-.15,.036,.03,.044,milk,7,4)
 ball(0,.134,-.159,.029,.019,.041,cinnamon,7,4)
 ball(0,.132,-.197,.014,.012,.009,coffee,6,3)
 joint(2)
 const tail=[
   [0,.081,.084,.02],[0,.095,.146,.025],[.007,.147,.187,.033],
   [.022,.207,.182,.038],[.017,.258,.143,.037],[-.003,.273,.09,.033],
   [-.012,.263,.045,.022],[-.014,.245,.027,.003]
 ]
 for(let i=1;i<tail.length;i++){
   const A=tail[i-1],B=tail[i]
   twig(A,B,A[3],B[3],i>6?toast:i>4?umber:cinnamon,7)
   if(i<7)ball(B[0],B[1],B[2],B[3],B[3],B[3],i>4?umber:cinnamon,6,3)
   for(const s of [-1,1]){
     const a=[A[0]+s*A[3]*.79,A[1],A[2]],b=[B[0]+s*B[3]*.79,B[1],B[2]]
     twig(a,b,A[3]*.287,B[3]*.28,i>5?oat:s===-1?coffee:rust,4)
   }
 }
 // Where the animal sits up a nut appears between the paws.
 joint(5)
 ball(0,.141,-.169,.019,.021,.019,0x9f5a28,6,4)
 ball(0,.158,-.168,.021,.011,.021,0x552b1c,6,3)
 return m.make()
}

const robin=0x3e77ce,sky=0x639ddd,delft=0x183668,slate=0x476474
export function songbird(species){
 const m=model(1)
 const {ball,twig,face,joint}=m
 const jay=species==='jay',red=species==='blackbird'
 const back=jay?robin:red?0x243345:0x516472
 const under=jay?0xd7dfd8:red?0x1d2833:0xf5d9a1
 const caps=jay?sky:0x162331
 const edge=jay?delft:red?eye:0x35434e
 const body=(x,y,z)=>y>.34?back:y<-.2?under:jay?0xb8d1dc:red?0x202830:0xc6b89c
 ball(0,.106,.009,.068,.073,.109,body,9,5,.354)
 joint(1)
 ball(0,.175,-.076,.063,.059,.066,(x,y,z)=>y>.18?caps:y<-.67?eye:red?0x273041:cloud,10,6)
 if(jay){
   for(let k=-2;k<3;k++){
     const x=k*.016
     face(k%2?sky:robin,[x-.027,.206,-.108],[x+.018,.203,-.103],[x,.267-abs(k)*.008,-.006],[x,.204,-.035])
     face(k%2?delft:sky,[x,.226,-.092],[x,.197,-.047],[x,.263-abs(k)*.008,-.001])
   }
 }
 if(!red)ball(0,.14,-.095,.044,.023,.045,eye,7,4)
 const tip=red?-.219:jay?-.205:-.176
 twig([0,.173,-.119],[0,.171,tip],.024,.0006,eye,7)
 for(const s of [-1,1]){
   if(!red){
     ball(s*.043,.165,-.086,.024,.026,.041,cloud,6,4)
     twig([s*.045,.178,-.119],[s*.061,.181,-.058],.007,.01,jay?delft:eye,6)
   }
   ball(s*.051,.183,-.113,.013,.013,.014,eye,7,5)
   ball(s*.055,.189,-.123,.004,.004,.004,cloud,5,3)
 }
 joint(0)
 for(let i=-2;i<=2;i++){
   const x=i*.0155
   const z=(jay?.249:.202)-abs(i)*.012
   const front=[x-.018,.109,.054],back=[x+.018,.109,.054]
   face(jay?delft:edge,front,back,[x+.011,.161,z],[x-.012,.158,z])
   if(!red)face(cloud,[x-.011,.161,z],[x+.012,.164,z],[x+.01,.166,z+.012],[x-.013,.165,z+.012])
 }
 for(const s of [-1,1]){
   // The dark primary flights fold flush to the body. A jay has
   // paired blue and white bars, a territorial male has red epaulettes.
   ball(s*.058,.125,.028,.022,.047,.094,back,8,4,.126)
   face(edge,[s*.077,.132,-.013],[s*.054,.154,.049],[s*.051,.147,.145],[s*.069,.098,.075])
   if(red){
     ball(s*.071,.136,-.029,.021,.031,.042,0xff8a19,6,4)
     ball(s*.078,.141,-.035,.018,.029,.037,0xe33721,6,4)
   }else{
     for(let j=0;j<(jay?4:2);j++){
       const x=s*(.082-j*.002),z=.003+.018*j
       face(jay&&j%2?delft:cloud,[x,.139,z],[x,.143,z+.009],[x,.094,z+.029],[x,.094,z+.018])
     }
   }
   joint(3)
   twig([s*.024,.074,.003],[s*.022,.017,.006],.0054,.0048,coffee,5)
   for(const q of [-1,1])twig([s*.022,.017,.006],[s*.022+.012*q,.005,-.025],.0042,.002,coffee,4)
   joint(2)
   // Hinged, individually fingered primaries. The shoulder lifts
   // first, then the feather tips follow on the return stroke.
   for(let j=0;j<10;j++){
     const t=j/9
     const x=s*(.218+.086*sin(PI*t+.084))
     const z=-.118+t*.308
     const root=[s*.054,.136,-.044+t*.124]
     const col=j%3===0?edge:back
     const h=.161+.023*sin(PI*t)
     face(col,root,[s*.144,.165,z*.5-.031],[x,h,z],[x*.923,h,z+.038],[s*.126,.155,z*.45+.037])
     if((jay||!red)&&j%2===1)face(jay?cloud:0x99a8b1,[x*.86,h+.01,z*.85],[x*.96,h+.011,z*.95],[x*.89,h+.011,z+.019],[x*.775,h+.011,z*.96+.024])
   }
   if(red)face(0xea3821,[s*.052,.157,-.099],[s*.141,.194,-.078],[s*.179,.186,-.01],[s*.089,.176,.04])
   if(jay)face(sky,[s*.054,.156,-.071],[s*.131,.18,-.091],[s*.215,.186,.079],[s*.089,.176,.058])
   joint(0)
 }
 return m.make()
}

// Each coloured cell meets the dark vein on its own edge. There is
// only one wing surface, even where the white marginal dots show.
export function monarch(){
 const m=model(2),{ball,twig,joint,pt}=m
 const soot=0x211b2b,scarlet=0xe74a18,sun=0xff9412,dawn=0xffca4d
 const normal=v(0,1,0)
 ball(0,.021,.006,.0074,.008,.048,soot,6,4)
 ball(0,.021,-.028,.0091,.0092,.009,soot,6,4)
 const fore=[[.012,-.041],[.066,-.104],[.111,-.124],[.126,-.118],[.135,-.104],
   [.141,-.083],[.139,-.06],[.132,-.039],[.127,-.017],[.112,.008],[.087,.023],[.057,.024]]
 const hind=[[.05,.02],[.102,.023],[.111,.041],[.11,.062],[.096,.083],
   [.082,.091],[.06,.097],[.037,.098],[.023,.09],[.009,.075],[.003,.057]]
 for(const s of [-1,1]){
   joint(0)
   twig([0,.021,-.029],[s*.022,.044,-.067],.0018,.001,soot,3)
   ball(s*.022,.044,-.067,.0022,.003,.003,soot,4,3)
   for(const i of [-1,1])twig([s*.004,.021,-.007],[s*.016,0,.017*i-.01],.0014,.001,soot,3)
   ball(s*.005,.026,-.016,.003,.003,.007,cloud,4,3)
   joint(2)
   for(const wing of [fore,hind]){
     const front=wing===fore,z0=front?-.018:.007
     for(let i=1;i<wing.length;i++){
       const [x,z]=wing[i-1],[u,w]=wing[i]
       const p=(a,b)=>{
         const r=.004+(x+(u-x)*a-.004)*b
         const q=z0+(z+(w-z)*a-z0)*b
         return v(s*r,(front?.023:.017)+r*.039,q)
       }
       function cell(tone,a,b,d,e){
         const n=m.size()
         pt(p(a,d),normal,tone);pt(p(b,d),normal,tone)
         pt(p(b,e),normal,tone);pt(p(a,e),normal,tone)
         m.rings.push(n,n+1,n+2,n,n+2,n+3)
       }
       const tip=front&&i>1&&i<7
       const root=front?.135:.089,end=tip?.576:.799
       cell(soot,0,1,0,root)
       cell(soot,0,.118,root,1)
       cell(i%4?sun:scarlet,.118,1,root,end)
       if(tip){
         cell(soot,.118,1,end,.676)
         cell(i===2?cloud:dawn,.118,1,.676,.798)
       }
       cell(soot,.118,1,tip?.798:end,.892)
       cell(soot,.118,.279,.892,.967)
       cell(cloud,.279,.813,.892,.967)
       cell(soot,.813,1,.892,.967)
       cell(soot,.118,1,.967,1)
     }
   }
 }
 return m.make()
}
export function butterfly(){
 const m=model(2)
 const {ball,twig,joint,pt}=m
 const velvet=0x441b28,margin=0xffe19c,pin=0x427cdf
 ball(0,.019,0,.0075,.008,.051,coffee,6,3)
 for(const s of [-1,1]){
   joint(0)
   twig([0,.019,-.031],[s*.016,.032,-.072],.0019,.0011,coffee,3)
   ball(s*.016,.032,-.072,.002,.002,.002,eye,4,3)
   joint(2)
   // The cream border has a scalloped edge and a dotted cobalt band.
   for(let l=0;l<2;l++){
     const n=l?16:19
     const edge=l?.091:.13
     const start=l?-.05:-1.235,arc=l?1.373:1.51
     const colours=[0x70272a,velvet,0x191932,margin,margin]
     const rings=[.047,.58,.789,.854,1.]
     const p0=m.size()
     const normal=v(0,1,-.152).normalize()
     for(let j=0;j<=n;j++){
       const t=j/n,a=start+arc*t
       const length=edge*(.732+.251*sin(t*PI)+.078*(j%2))
       const z=l?.009:-.013
       for(let k=0;k<5;k++){
         const d=length*rings[k]
         const p=v(s*(.004+cos(a)*d),.02+.01*sin(a*4)+d*.045,z+sin(a)*d)
         const col=k===2&&j%2===1?pin:colours[k]
         pt(p,normal,col,.87+.09*(j%2))
         if(j&&k){
           const b=p0+j*5+k
           m.rings.push(b-6,b-1,b,b-6,b,b-5)
         }
       }
     }
   }
 }
 return m.make()
}

// Dense, waterproof outer coat, fur-lined ears, slate paddle and a
// freshly gnawed end on the willow. Dimensions are close to an adult.
export function beaver(){
 const {ball,twig,face,joint,make}=model(3)
 const liver=0x6a3825,coat=0x7b452c,cedar=0x984f2b,faceCol=0x9f5e35
 const blonde=0xde995b,lip=0x61382a,paddle=0x403137,hide=0x311f24
 const fur=(x,y,z)=>y>.84?0x974f33:y>.18?coat:y>-.38?liver:lip
 const ridges=(x,y,z)=>Math.floor((z+x+.34)*8)%2?0x4c3938:paddle
 ball(0,.071,.066,.194,.185,.358,fur,14,9,.061)
 ball(0,.076,.231,.177,.15,.218,liver,10,6)
 for(const s of [-1,1]){
   ball(.119*s,.047,.136,.077,.091,.149,coat,7,5)
   for(let i=0;i<6;i++){
      const x=s*(.137+.021*Math.sin(i)),y=.179+.014*Math.cos(i)
      const z=-.131+.05*i
      twig([x,y,z],[x*.99,y+.018,z+.062],.01,.004,i%2?0x9a5736:0x723623)
   }
 }
 joint(1)
 ball(0,.162,-.218,.149,.151,.164,faceCol,13,8,.143)
 ball(0,.208,-.254,.12,.102,.149,cedar,10,6)
 ball(0,.174,-.347,.119,.084,.088,0xc5844d,11,7)
 ball(0,.197,-.408,.057,.031,.034,hide,10,6,.19)
 ball(0,.131,-.385,.084,.034,.051,lip,8,5)
 for(const s of [-1,1]){
    ball(s*.096,.276,-.161,.039,.043,.021,liver,8,5)
    ball(s*.096,.28,-.176,.028,.029,.011,0xc68458,8,5)
    ball(s*.097,.278,-.183,.021,.021,.01,lip,8,5)
    ball(s*.094,.231,-.334,.027,.029,.024,lip,8,4)
    ball(s*.097,.232,-.341,.023,.024,.021,eye,8,5)
    ball(s*.104,.244,-.356,.006,.006,.005,cloud,5,3)
    ball(s*.061,.158,-.392,.059,.041,.043,blonde,8,5)
    ball(s*.014,.126,-.427,.012,.022,.008,0xf5b461,7,4)
    for(let k=0;k<3;k++){
       const d=.018*(k-1)
       twig([.081*s,.162+d,-.399],[s*(.172+.013*k),.158+2*d,-.426],.003,.001,0x493033,4)
    }
 }
 joint(2)
 ball(0,.049,.425,.069,.059,.112,hide,9,5,.084)
 ball(0,.052,.553,.113,.036,.206,ridges,12,6,-.047)
 for(let k=0;k<7;k++){
    const z=.438+.038*k
    const width=.089-.007*Math.abs(k-4)
    const y=.083-.043*(k*.31-1)**2*.17
    twig([-width,y-.002,z-.031],[width,y+.001,z+.02],.0037,.0034,0x291e29,4)
 }
 joint(3)
 for(const s of [-1,1]){
   twig([.118*s,.083,.16],[.147*s,-.068,.277],.043,.026,coat,7)
   ball(.152*s,-.082,.325,.061,.021,.112,paddle,8,4)
   twig([.102*s,.14,-.128],[.161*s,-.022,-.147],.051,.028,liver,6)
   ball(.168*s,-.032,-.159,.047,.02,.053,hide)
 }
 joint(4)
 const twigCol=0x986740
 twig([-.527,.145,-.369],[-.19,.124,-.398],.021,.025,twigCol,7)
 twig([-.19,.124,-.398],[.241,.112,-.414],.024,.025,0x845233,7)
 twig([.241,.112,-.414],[.439,.152,-.347],.026,.024,twigCol,7)
 twig([.439,.152,-.347],[.485,.162,-.328],.025,.004,0xf7cc81,7)
 twig([-.264,.126,-.392],[-.372,.241,-.482],.013,.009,twigCol)
 twig([-.372,.241,-.482],[-.527,.336,-.542],.009,.002,twigCol)
 for(let k=0;k<4;k++){
   const x=-.379-.052*k,y=.236+.031*k,z=-.462-.026*k
   const side=k%2?-1:1
   face(k%2?0x97932b:0xcdaa29,[x,y,z],[x-.04,y+.042,z+.046*side],[x-.126,y+.092,z+.048*side],[x-.042,y+.024,z-.006*side])
 }
 return make()
}
export function lodge(random){
 const {ball,twig,face,make}=model(4),r=random(8144341)
 const bark=[0x442720,0x553626,0x5f4941,0x7b5743,0x83543a,0x90704e,0x86674a,0x664d42]
 const wood=()=>bark[(r()*bark.length)|0]
 const polar=(a,d,y)=>[cos(a)*d,y,sin(a)*d*.93]
 const mud=(x,y,z)=>y>.84?0x4e4d23:y>.52?0x5e442c:0x3e3227
 ball(0,-.141,0,1.207,.89,1.10,mud,11,7)
 for(let i=0;i<57;i++){
    const angle=i*2.47,u=r()
    const p=polar(angle,1.163+.323*r(),-.089+.12*r())
    const q=polar(angle+.96*(r()-.5),.629+.17*r(),.632+.11*r())
    const tip=polar(angle+1.87*(r()-.5),.281+.303*r(),.734+.19*r())
    const col=wood(),large=i%4===0,s=large?.072:.027+.024*r()
    twig(p,q,s,s*.79,col,6)
    twig(q,tip,s*.8,s*.55,col,5)
    if(large){
      const chip=polar(angle,.932,.292)
      const end=polar(angle+.326,1.23,.595)
      twig(chip,end,.049,.031,col)
      twig(end,polar(angle+.372,1.265,.67),.03,.002,0xc59054)
    }
    if(r()<.58){
      const a=polar(angle+2.611*(u-.56),.84,.476+r()*.11)
      const b=polar(angle+.621,.478,.76)
      twig(a,b,.053,.033,wood())
    }
 }
 for(let i=0;i<39;i++){
    const a=r()*tau,d=.356+.38*r(),h=.74+.107*r()-.15*d
    const p=polar(a,d,h),q=polar(a+1,d,.811+.137*r())
    twig(p,q,.031,.017,wood())
    if(i%3===1)twig(q,polar(a+.91,d+.287,.944+r()*.271),.019,.008,0x4d3327)
 }
 // Bright cuts of stripped aspen on the outer raft.
 for(let i=0;i<14;i++){
    const a=r()*tau,b=a+.233+r()*.62,d=1.43+.045*r()
    const p=polar(a,d,.108*r()),q=polar(b,d,.238*r()),col=wood()
    twig(p,q,.064,.05,col,6)
    twig(q,polar(b+.104,d-.04,.179),.051,.008,0xd7a664,7)
    const dx=-.34+.72*r(),z=.13+r()*.53
    face(i%2?0x855620:0xc69537,[dx,.86,z],[dx+.044,.93,z+.086],[dx+.092,.94,z+.063],[dx+.058,.865,z])
 }
 return make()
}
