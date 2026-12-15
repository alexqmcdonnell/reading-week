// Birch Hill Bird Club. Cedar, an old coffee tin for the roof, sunflower
// seed in the trough and a proper landing rail for the long-tailed jays.
const {cos,sin,PI}=Math
const paint={
  jay:[0x295280,0x639aa3,0xe5ad4b],
  chickadee:[0x9e392d,0xbd5f3d,0x8aa49e],
  blackbird:[0x16605e,0x398477,0xe27934]
}
const stations=[
  [-276,249,-2.187,'jay'],[-337,247,-2.706,'jay'],
  [295,-3,1.779,'blackbird'],[224,-82,3.054,'blackbird'],
  [13,-102,-1.619,'chickadee'],[-12,227,1.347,'chickadee']
]
function tray(m,f,color){
 const [roof,rim,band]=paint[color]
 const timber=0x9c673f,end=0xe1ad6a,cream=0xffe5b2,tin=0x404954
 m.box(0,.547,0,.104,1.36,.104,timber)
 m.box(0,.315,0,.114,.143,.114,band)
 m.box(0,.391,0,.114,.021,.114,cream)
 for(const k of [-1,1])m.beam([0,.897,0],[0,1.179,.235*k],.061,.059,end)
 m.box(0,1.181,0,.528,.041,.74,0x905334)
 m.box(0,1.203,0,.526,.012,.737,end)
 for(const k of [-1,1]){
    m.box(k*.246,1.234,0,.03,.066,.743,timber)
    m.box(0,1.231,k*.361,.524,.061,.024,rim)
    for(const sign of [-1,1]){
       m.box(sign*.162,1.318,k*.152,.029,.263,.037,end)
       f.box(sign*.162,1.302,k*.152,.034,.031,.042,band)
    }
    m.box(k*.136,1.539,0,.367,.038,.494,roof,0,0,-.552*k)
    m.box(k*.289,1.453,0,.033,.043,.502,rim)
    f.box(k*.093,1.267,0,.029,.138,.264,cream,0,0,-.176*k)
    f.box(0,1.462,k*.157,.351,.042,.046,cream)
    for(const j of [-1,1]){
       f.beam([.161*j,1.467,k*.158],[.018*j,1.566,k*.158],.026,.031,timber)
       f.box(j*.143,1.243,k*.367,.027,.023,.138,cream)
    }
    f.rod([-.211,1.263,.423*k],[.211,1.263,.423*k],.016,.016,timber)
    for(let i=0;i<4;i++)f.box(.136*k,1.566,(i-1.5)*.117,.344,.011,.014,rim,0,0,-.552*k)
 }
 m.box(0,1.619,0,.047,.038,.5,rim)
 f.post(0,1.628,0,.057,.029,.012,band,6)
 f.ball(0,1.69,0,.043,.042,band,8)
 f.box(0,1.241,0,.166,.079,.286,0x61412c)
 f.box(0,1.297,0,.161,.042,.319,tin)
 for(let i=0;i<7;i++){
   const j=(i%3)*.01,sign=i%2?1:-1
   f.ball(-.061+i*.02,1.218+j*.4,sign*(.167+.027*cos(i*2)),.021,.01,i%3?0x4a392e:0xeee1b3,5)
   f.ball(-.062+i*.02,1.317,sign*.109,.018,.012,i%3?0xae803d:0xf2d384,5)
 }
 // Pierced hanging bracket and four domed screw heads.
 f.post(0,1.343,0,.139,.02,.013,tin)
 for(const k of [-1,1]){
   f.post(0,1.233,.36*k,.044,.008,.011,tin)
   for(let j=0;j<3;j++)f.box(k*.052,.578+j*.128,.017*sin(j*3),.003,.083+.059*j,.008,0xb47d4f)
 }
}
export function feeders(ctx){
 const {m,f,g,w,find,claim,block,shade}=ctx
 if(w.spots.some(s=>s.id==='disc1')){
   ctx.bystander('cider-volunteer',-221.78,157.45,-.27,'wave','Disc club',
      'A little curve around the birch on two. Sorry, I mean the pine. The birch was last year.',
      {name:'Heidi Moreau'})
   ctx.shade(-221.78,157.45,.72)
 }
 let seed=137109
 for(const [x0,z0,yaw,kind] of stations){
   const pos=find(x0,z0,.537,'',4.5,2.1)
   if(!pos)continue
   const [x,z]=pos,y=w.height(x,z)
   m.at(x,y,z,yaw,62,1.787,'Field club')
   f.at(x,y,z,yaw,19,1.787,'Sunflower dish')
   tray(m,f,kind)
   block(x,z,.137,y,1.69)
   claim(x,z,.54,'Bird feeder')
   shade(x,z,.5)
   const [u,v]=m.world(.011,-.423)
   const perch={x:u,y:y+1.279,z:v,yaw:yaw+PI-.151,high:true}
   g.grove?.wildlife?.feeder?.({x,y,z,yaw,kind,perch,seed:seed++})
 }
}
