// Tuck Two • diesel launch, winter refit 1968. All passenger stations
// and the boarding ramp are measured from the same deck as the hull.
import * as T from '../vendor/three.module.js'
import {teak} from './refit.js'
import {stand} from './wheel.js'
import {PI,TAU,abs,cos,sin,smooth,Yard,Boards,colours as C,label,lettering,plain} from './kit.js'
const red=0x9f3429,green=0x1e534b,linen=0xffedc0,oxide=0xd45131
export const watch={u:0,v:-1.86}
export const HALF=3.04,DECK=1.14
export function beam(z){
 return HALF*(1-.91*smooth(3.86,7.12,-z)-.25*smooth(4.88,6.66,z))
}
const profile=[-7.12,-6.79,-6.36,-5.84,-5.27,-4.84,-4.36,-3.86,-2.6,-1.3,0,1.3,2.6,3.86,4.8,5.31,5.86,6.31,6.66]
export const passengers=[
 {id:'helmsman',u:.63,v:4.22,yaw:0,seat:false,pose:'hands',name:'Fran Wade',role:'Skipper',line:'This is my third time around. Today.'},
 {id:'knitter',u:-2.61,v:-2.33,yaw:PI*.5,seat:true,pose:'read',name:'Moira',role:'Classics',line:'It’s a page-turner. That’s mostly the wind.'},
 {id:'camera',u:-2.61,v:.12,yaw:PI*.5,seat:true,pose:'photo',name:'Geordie',role:'Film club',line:'Lake on the left. More lake on the right.'},
 {id:'fan',u:2.61,v:2.195,yaw:-PI*.5,seat:true,pose:'sip',name:'Joey',role:'Scouts',line:'The coffee’s local. Just like the spray.'}
]
function shell(plate,deck){
 const bands=[[-.276,.889,0x701c20],[.176,.956,oxide],[.27,.973,green],[.72,.99,C.ivory],[.795,.997,green],[.973,1,C.coal],[1.093,1,linen],[1.137,1,linen]]
 for(let i=1;i<profile.length;i++){
   const z=profile[i-1],Z=profile[i]
   const p=(s,z,k)=>[s*beam(z)*bands[k][1],bands[k][0],z]
   for(const s of [-1,1])for(let j=0;j<bands.length-1;j++){
     const pts=[p(s,z,j),p(s,z,j+1),p(s,Z,j+1),p(s,Z,j)]
     plate.quad(...(s>0?pts:pts.reverse()),bands[j][2])
   }
 }
 for(let j=0;j<bands.length-1;j++){
   for(const side of [-1,1]){
     const z=side===1?6.66:-7.12
     const p=(s,k)=>[s*beam(z)*bands[k][1],bands[k][0],z]
     const pts=[p(-1,j),p(1,j),p(1,j+1),p(-1,j+1)]
     plate.quad(...(side===1?pts:pts.reverse()),bands[j][2])
   }
 }
 if(deck){
   for(let j=1;j<profile.length;j++){
     const p=k=>[beam(profile[k]),DECK,profile[k]]
     const u=p(j-1),v=p(j)
     deck.quad(u,[-u[0],u[1],u[2]],[-v[0],v[1],v[2]],v,C.pine)
   }
 }
}
function* rails(deck,a,detail){
 for(let j=1;j<profile.length;j++){
   const at=(z,k)=>[beam(z)*k,DECK,z]
   const z=profile[j-1],Z=profile[j]
   const points=[at(Z,-1),at(Z,1),at(z,1),at(z,-1)]
   deck.quad(...points,C.light,points.flatMap(([x,dy,v])=>[.5+x/(2*HALF),1-(v+7.12)/13.78]))
 }
 yield
 for(const s of [-1,1]){
   for(const [h,d,c] of [[1.079,.072,C.coal],[1.184,.052,C.pine]])a.pipe(profile.map(z=>[s*beam(z),h,z]),d,c,8)
   const runs=s>0?[profile.filter(z=>z<=-1.3),profile.filter(z=>z>=1.3)]:[profile]
   for(const row of runs){
     const pt=(z,y)=>[s*(beam(z)-.023),y,z]
     const spans=row.filter((z,j)=>j===0||j===row.length-1||j%2===0||abs(z)<4.1)
     for(const z of spans){
       a.rail(pt(z,1.16),pt(z,2.045),.031,linen)
       detail.post(pt(z,1.16)[0],1.17,z,.046,.102,C.coal)
     }
     a.pipe(row.map(z=>pt(z,2.04)),.047,C.pine,7)
     a.pipe(row.map(z=>pt(z,1.621)),.021,linen,6)
   }
   yield
   for(const z of [-4.31,-2.29,2.451,4.221]){
     const x=beam(z)*s
     a.rail([x,1.61,z],[x+s*.102,.77,z],.018,C.rope)
     a.post(x+s*.132,.293,z,.157,.624,C.coal,10,.112)
     a.post(x+s*.132,.709,z,.141,.106,linen)
   }
   for(const z of [-3.91,2.3,4.14])detail.bollard((beam(z)-.215)*s,1.144,z)
   for(const z of [-2.32,.12,2.197]){
     if(s>0&&abs(z)<1)continue
     const x=2.61*s
     for(const u of [-1,1]){
       a.box(x,1.35,z+.38*u,.393,.392,.058,green)
       a.box(2.866*s,1.684,z+.38*u,.057,.861,.081,green)
     }
     for(let j=0;j<4;j++)a.box(s*(2.38+j*.145),1.57,z,.131,.061,1.135,C.pine)
     for(let j=0;j<2;j++)a.box(2.851*s,1.849+j*.176,z,.062,.162,1.13,woodTone(j))
   }
   yield
 }
 for(const z of [-7.12,6.66]){
   const d=beam(z)
   a.rail([-d,2.04,z],[d,2.04,z],.049,C.pine)
   a.rail([-d,1.621,z],[d,1.621,z],.022,linen)
   if(z>0)for(const x of [-1,0,1])a.post(x,1.11,z,.033,.93,linen)
 }
}
function woodTone(i){return i%2?0xbe7d48:0x995c33}
function* house(a,f,panels){
 // The pilot house is set aft, clear of the open touring deck.
 a.box(0,1.549,4.804,4.44,.822,3.02,green,.062,16)
 a.box(0,1.996,4.804,4.504,.122,3.064,C.pine,.025,16)
 a.box(0,3.227,4.804,4.65,.206,3.168,linen,.026,16)
 a.box(0,3.386,4.804,4.887,.141,3.376,green,.037,16)
 a.box(0,3.479,4.804,4.829,.071,3.321,C.gold,.022,16)
 yield
 for(const sign of [-1,1]){
   for(let i=0;i<6;i++){
     const x=(i-2.5)*.859
     a.box(x,2.601,4.804+1.478*sign,.097,1.142,.098,linen)
     if(i===5)continue
     f.box(x+.43,3.042,4.804+1.477*sign,.777,.148,.057,0x4b706e)
   }
   for(let j=0;j<5;j++){
     a.box(2.154*sign,2.614,3.332+.734*j,.114,1.148,.091,linen)
     if(j<4)f.box(2.154*sign,3.037,3.7+.734*j,.105,.154,.663,0x4c7374)
   }
   a.post(sign*1.45,3.094,4.348,.022,.142,C.rope)
   a.post(sign*1.45,3.081,4.348,.193,.065,C.gold,10,.121)
   a.post(sign*1.45,2.881,4.348,.125,.215,C.ivory,10)
   a.post(sign*1.45,2.862,4.348,.135,.043,C.oak,10)
   a.lifeRing(sign*1.502,1.568,3.191,.256)
   a.lifeRing(2.279*sign,1.571,4.858,.254,sign*PI/2)
   a.box(sign*2.31,3.292,3.329,.148,.201,.212,sign>0?0x0b8d4e:C.red)
   a.stud(sign*2.371,3.297,3.258,.086,sign>0?0x95e58a:0xff694b)
   yield
 }
 // Nameplates, mizzen mast, engine telegraph and wheel.
 a.box(0,1.568,3.281,1.912,.586,.125,C.pine)
 label(panels,4,0,1.568,3.213,1.84,PI)
 label(panels,4,0,1.57,6.324,1.84)
 const x=.578,y=2.174,z=3.738
 f.post(x,DECK,z,.106,.978,C.oak)
 f.at(x,y,z,[0,PI/2,0],()=>f.ring(0,0,0,.363,.029,C.pine,23,6))
 for(let j=0;j<8;j++){
   const a=j*TAU/8
   f.rail([x,y,z],[x+.427*cos(a),y+.427*sin(a),z],.017,C.gold)
 }
 f.stud(x,y,z,.068,C.gold)
 yield
 for(const x of [-1.63,1.61]){
   a.post(x,3.511,5.417,.121,.528,linen)
   f.at(x,4.029,5.417,[PI/2,0,0],()=>f.post(0,-.183,0,.18,.244,C.rust,12,.123))
 }
 a.post(-.744,3.53,4.835,.389,1.149,red,16)
 a.post(-.744,4.224,4.835,.396,.165,C.ivory,16)
 a.post(-.744,4.634,4.835,.418,.108,C.coal,16)
 a.post(-.744,4.727,4.835,.332,.022,0x191818,16)
 a.post(.734,3.462,4.448,.045,2.178,linen,8,.037)
 a.rail([.064,5.043,4.448],[1.412,5.043,4.448],.033,C.gold)
 a.stud(.734,5.663,4.448,.091,C.honey)
 f.post(0,3.418,5.938,.054,.57,C.gold)
 f.rail([0,3.942,5.938],[0,3.942,5.347],.051,C.gold,9,.166,true)
}
function shipBell(a){
 a.post(0,1.13,-5.579,.083,1.298,green)
 a.post(0,2.402,-5.579,.125,.049,C.gold)
 a.rail([0,2.375,-5.579],[0,2.375,-5.105],.054,C.pine)
 a.rail([0,2.303,-5.213],[0,2.303,-5.084],.031,C.coal)
 const b=new Yard()
 b.section(0,-.287,0,C.gold,[[0,.193],[.043,.193],[.066,.134],[.226,.093],[.254,.03],[.296,.022]],15)
 b.post(0,-.277,0,.196,.012,C.honey,15)
 b.post(0,-.091,0,.104,.014,C.oak,15)
 b.stud(0,-.31,0,.054,C.coal)
 b.pipe([[0,-.309,0],[.064,-.475,.106],[.056,-.762,.127]],.014,C.rope)
 b.post(.056,-.781,.127,.029,.094,red,8)
 b.stud(.056,-.791,.127,.045,C.honey)
 const bell=b.mesh('Piper',plain(),false)
 bell.position.set(0,2.303,-5.153)
 return bell
}
// The distant boat shares the exact waterline, sheer and principal
// dimensions of the boarding model. The individual deck seats and
// railings are below one pixel out here.
export function launchOutline(){
 const b=new Boards(),a=new Yard(),o=new T.Group()
 shell(b,b)
 a.box(0,1.548,4.804,4.44,.822,3.02,green,.041)
 a.box(0,2.594,4.804,4.327,1.267,3,0x4b706e)
 a.box(0,3.369,4.804,4.881,.231,3.376,linen,.022)
 a.post(-.744,3.53,4.835,.389,1.149,red,9)
 a.post(-.744,4.224,4.835,.396,.165,C.ivory,9)
 a.post(-.744,4.634,4.835,.418,.108,C.coal,9)
 a.post(.734,3.462,4.448,.045,2.178,linen,5,.037)
 for(const s of [-1,1]){
   const path=profile.map(z=>[s*(beam(z)-.023),2.04,z])
   a.pipe(path,.049,C.pine,4)
   for(let j=0;j<path.length;j+=3)a.rail([path[j][0],DECK,path[j][2]],path[j],.048,C.coal,4)
 }
 o.add(b.mesh('Tuck Two • waterline'),a.mesh('Silhouette',plain(),false))
 return o
}
export function* launchArt(host){
 const root=new T.Group(),a=new Yard(),f=new Yard(),boards=new Boards(),deck=new Boards(),plates=new Boards()
 root.name='Tuck Two • 1968'
 shell(boards)
 yield
 yield* rails(deck,a,f)
 yield* house(a,f,plates)
 const bell=shipBell(a)
 yield
 const wheel=stand(root,watch.u,DECK,watch.v,red)
 const pieces=f.mesh('Deck hardware',plain(),false)
 root.add(boards.mesh('Riveted hull'),deck.mesh('Laid teak',teak()))
 yield
 root.add(a.mesh('Open-air launch'),pieces)
 yield
 root.add(plates.mesh('Lake register',lettering()))
 yield
 const arm=new Yard()
 arm.box(.413,-.04,0,.944,.083,2.437,C.coal,.014,12)
 for(let j=0;j<6;j++)arm.box(.064+j*.141,.013,0,.132,.035,2.392,woodTone(j))
 for(const d of [-1,1])arm.box(.423,.029,d*1.143,.938,.06,.107,C.honey)
 for(const side of [-1,1]){
   arm.rail([.28,.033,0],[.541,.033,.246*side],.027,linen,5)
   arm.rail([.017,.017,.912*side],[.017,.017,1.134*side],.051,C.gold,8)
 }
 const ramp=arm.mesh('Gangway')
 ramp.position.set(2.938,DECK,0)
 root.add(ramp)
 const flag=new Boards()
 for(let j=0;j<7;j++){
   const u=.106*j,v=u+.105
   const p=(z,y)=>[.021*sin(z*7),y-.11*z,z]
   flag.quad(p(u,0),p(v,0),p(v,.329),p(u,.329),j<2||j>=5?red:linen)
 }
 flag.quad([.038,.09,.371],[.038,.17,.26],[.038,.273,.371],[.038,.17,.471],red)
 const pennant=flag.mesh('Lake ensign',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 pennant.position.set(.736,5.239,4.451)
 root.add(pennant,bell)
 host.add(root)
 return {root,ramp,pieces,pennant,bell,wheel}
}
