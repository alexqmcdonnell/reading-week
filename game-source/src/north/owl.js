// The saw-whet has no ear tufts. Her head and facial disks turn together,
// primaries fold aside the flanks, pupils pick up the moon above the lake.
import * as T from '../vendor/three.module.js'
import {Sheet,FLAT,WOOD} from '../college/fabric.js'
const {PI,cos,sin,hypot,min,max,abs,atan2,tan,atan,exp,sqrt}=Math
const tau=PI*2
const clamp=t=>min(1,max(0,t)),ease=t=>clamp(t)**2*(3-2*clamp(t)),mix=(a,b,t)=>a+(b-a)*t
const angle=x=>atan2(sin(x),cos(x))
const black=0x211918,dark=0x3d2a25,maple=0x815032,rust=0xab6632,
 oatmeal=0xe4b980,cream=0xffedc5,buff=0xfcdb9c,sable=0x68422f,
 straw=0xe5aa40,gold=0xffca35,pearl=0xfffdec
const two=[-1,1]
// The cards are solid, even on the wing undersides. Radius and inclination
// vary independently so amber can show through the fine edge of a feather.
function oval(f,x,y,z,rx,ry,rz,col,n=10,rings=6,tilt=0,slant=0,light=0){
 const a=cos(tilt),b=sin(tilt)
 let last=[]
 for(let j=0;j<=rings;j++){
  const v=PI*(j/rings-.5),l=cos(v),k=sin(v)*ry
  let row=[]
  for(let i=0;i<=n;i++){
   const u=tau*i/n,m=l*sin(u)*rx
   row.push([x+m*a-k*b,y+k*a+m*b,z+l*cos(u)*rz+slant*m])
   if(j&&i){
    if(j===1)f.q(last[i-1],row[i],row[i-1],null,col,FLAT,null,light)
    else if(j===rings)f.q(last[i-1],last[i],row[i],null,col,FLAT,null,light)
    else f.q(last[i-1],last[i],row[i],row[i-1],col,FLAT,null,light)
   }
  }
  last=row
 }
}
function bake(f,g,name,root){
 const base=!root?16:name==='Ruff'?48:35
 // A little available light from the stainless observation lens keeps
 // plumage readable on the darker half of the lake.
 for(let j=1;j<2*f.v;j+=2)f.T[j]=max(base,f.T[j])
 const m=new T.Mesh(f.geometry(),g.college.art.mat)
 m.castShadow=m.receiveShadow=true;m.name=name
 ;(root||g.scene).add(m)
 return m
}
function bird(g){
 const root=new T.Group(),head=new T.Group(),wings=[],feet=new T.Group()
 root.name='Mrs. Whet • Night-school tutor'
 root.add(head,feet);g.scene.add(root)
 const f=new Sheet(),face=new Sheet(),eyes=new Sheet(),claws=new Sheet()
 oval(f,0,.177,-.007,.109,.143,.097,sable,15,9)
 oval(f,0,.159,.019,.093,.135,.084,oatmeal,14,8)
 oval(f,0,.216,.024,.09,.093,.092,cream,15,8)
 for(let j=-2;j<=2;j++){
  const x=j*.025
  oval(f,x,.027,-.098+abs(x)*.372,.017,.093,.013,j%2===0?sable:maple,7,4,.062*j)
  for(const h of [-.026,.019,.055])oval(f,x,.027+h,-.109+abs(x)*.382,.014,.008,.005,oatmeal,6,3)
 }
 for(let j=-2;j<=2;j++)for(let h=0;h<4;h++){
  const x=j*.033+.007*(h%2),y=.213-h*.036-.009*(j%2)
  const z=sqrt(max(.001,1-(x/.116)**2-((y-.17)/.16)**2))*.105
  oval(f,x,y,z,.009-.002*(h%2),.026,.008,j%2?sable:rust,7,4,-j*.097)
 }
 for(const s of two){
  oval(f,s*.044,.066,.011,.031,.038,.028,buff,8,4)
  oval(claws,s*.043,.042,.021,.011,.033,.012,straw,7,4)
  for(let i=-1;i<=1;i++){
   const x=s*.043+i*.016
   oval(claws,x,.023,.037,.008,.012,.024,straw,7,4,i*.123)
   oval(claws,x,.011,.058,.005,.011,.006,black,6,3)
  }
  const w=new Sheet()
  for(let i=0;i<8;i++){
   const ratio=i/7,span=.347-.122*ratio*ratio
   const z=.024-i*.023
   oval(w,s*span*.53,0,z,span*.52,.013,.023,i%2===0?maple:sable,9,5,0,-s*(.172+ratio*.29))
   for(let j=0;j<3;j++){
    const x=span*(.77-j*.18)
    oval(w,x*s,.01,z-.02*(3-j),.013,.004,.018,j===1?dark:oatmeal,6,3)
   }
  }
  oval(w,.087*s,.003,-.051,.143,.036,.089,maple,10,6,0,-s*.273)
  for(let i=0;i<5;i++){
   const a=.151-.012*i
   oval(w,a*s,.029,-.009-i*.027,.039,.012,.019,i%2?rust:buff,7,3)
   oval(w,.047*s,.034,.016-i*.024,.037,.013,.016,i%2?sable:maple,6,3)
  }
  const m=bake(w,g,'Primaries',root)
  m.position.set(s*.076,.231,.023)
  m.rotation.order='YZX';m.userData.side=s;wings.push(m)
 }
 oval(face,0,.011,-.003,.14,.113,.114,sable,19,11)
 oval(face,0,-.009,.002,.126,.092,.122,maple,15,8)
 for(let j=-4;j<=4;j++)for(let k=0;k<3;k++){
  const u=j*.294,v=.72+k*.247
  const x=.142*sin(u)*cos(v),y=.011+.113*sin(v),z=.115*cos(u)*cos(v)
  oval(face,x,y,z,.0054,.011,.006,k%2?oatmeal:buff,6,4,-x*3)
 }
 for(const s of two){
  const x=s*.056
  oval(face,x,-.007,.075,.07,.076,.042,oatmeal,12,8)
  oval(face,x,-.009,.086,.059,.066,.036,cream,14,8)
  for(let i=0;i<19;i++){
   const a=tau*i/19
   const u=x+s*.058*sin(a),v=-.009+.063*cos(a)
   oval(face,u,v,.097-sin(a)*.017,.005,i%3===0?.02:.012,.008,i%4===0?buff:i%2?oatmeal:sable,6,3,-s*a)
  }
  oval(face,x,.002,.099,.049,.055,.023,dark,13,7)
  oval(face,x,-.011,.096,.048,.051,.028,sable,12,6)
  for(let i=0;i<4;i++){
   const dx=.011+i*.018
   oval(face,s*dx,.031+i*.007,.119-dx*.187,.026,.008,.008,i%2?cream:pearl,7,4,s*(.72-i*.21))
  }
  // Shallow amber iris, black pupil, white reflected sky.
  eyes.round(x,0,.123,.039,0,black,24,FLAT,.13)
  eyes.round(x,0,.124,.034,0,straw,24,FLAT,.26)
  eyes.round(x,0,.125,.031,0,gold,24,FLAT,.325)
  eyes.round(x,0,.126,.0224,0,0x0f100e,24,FLAT,.08)
  eyes.round(x-.008,.011,.127,.008,0,pearl,12,FLAT,.96)
  eyes.round(x+.012,-.012,.127,.0033,0,cream,9,FLAT,.55)
 }
 oval(face,0,.001,.126,.012,.042,.015,pearl,9,6)
 face.cut([-.013,-.022],[0,-.055],[.014,-.022],[0,-.008],.141,.018,black)
 face.cut([0,-.053],[.011,-.024],[0,-.013],null,.151,.004,sable)
 const gaze=bake(eyes,g,'Amber eyes',head)
 gaze.position.y=-.004
 head.position.y=.337
 bake(face,g,'Ruff',head);bake(f,g,'Belly',root);bake(claws,g,'Talons',feet)
 function pose(t,air,turn,tilt){
  head.position.y=.326+.005*sin(t*3.27)+.011*air
  head.rotation.set(-.032+.047*cos(t*2.81),turn,tilt,'YXZ')
  gaze.scale.y=1-.974*ease(1-abs((t*1.11)%4.19-3.95)/.155)
  feet.position.y=.084*air
  for(const w of wings){
   const s=w.userData.side
   w.rotation.set(-1.332*(1-air),s*1.231*(1-air),s*mix(-.631,.847*sin(t*20.771),air),'YZX')
   w.scale.set(1,.79+.21*air,.57+.43*air)
  }
 }
 return {root,pose}
}
function branch(f,x,y,X,Y,a,b,z=0,salt=0){
 const n=11,L=hypot(X-x,Y-y),u=(X-x)/L,v=(Y-y)/L
 const tone=[0x80604a,0x98775c,0x735038,0x735038,0x6e5140,0x927050]
 function verts(i,r,p,q){
  const t=tau*i/n
  const h=cos(t)*r
  return [p+h*v,q-h*u,z+r*sin(t)]
 }
 for(let i=0;i<n;i++){
  const col=tone[(i+salt)%tone.length]
  const m=verts(i,a,x,y),p=verts(i,b,X,Y),q=verts(i+1,b,X,Y),r=verts(i+1,a,x,y)
  const A=i/n,B=(i+1)/n
  f.q(m,p,q,r,col,WOOD,[A,0,A,L,B,L,B,0])
  f.q([X,Y,z],q,p,null,0xc89360)
 }
}
function spray(f,x,y,a,count=9){
 let u=x,v=y
 for(let i=0;i<count;i++){
  const m=x+cos(a)*i*.061,h=y+sin(a)*i*.061
  if(i)branch(f,u,v,m,h,.009,.005,0,i)
  const sign=i%2?-1:1,t=a+sign*(1.13-.184*cos(i))
  const X=m+.112*cos(t),Y=h+.112*sin(t),Z=.044*sin(3*i)
  const l=.033*sin(t),q=-.033*cos(t)
  const r=[m,h,0],s=[X,Y,Z],b=[(m+X)*.5-l,(h+Y)*.5-q,Z*.51],d=[b[0]+2*l,b[1]+2*q,b[2]]
  f.q(r,b,s,d,i%3?0xb78421:0xeab522,FLAT,null,.16)
  f.q(r,d,s,b,i%3?0xf3b53e:0xc85e20,FLAT,null,.21)
  u=m;v=h
 }
}
function perches(g,spot){
 const f=new Sheet(),x=spot.x,z=spot.z,y=spot.y
 const home=new T.Vector3(x-2.8,y+3.376,z+3.29),snag=new T.Vector3(x+.259,y+1.476,z+2.989)
 for(const s of [-1,1]){
  const p=s<0?home:snag,tx=p.x-x+.866*s,tz=p.z-z,base=g.world.height(x+tx,z+tz)-y
  const h=p.y-y-.056
  f.face(tx,tz,0)
  branch(f,0,base-.29,-.031,h+.21,.239,.126)
  branch(f,-.031,h+.16,-.083*s,h+.527,.129,.084)
  branch(f,-.083*s,h+.509,.065*s,h+.909,.087,.054)
  branch(f,-.083*s,h+.492,-.36*s,h+.862,.064,.038)
  spray(f,-.36*s,h+.862,1.87,7)
  branch(f,.026*s,h+.842,.32*s,h+.974,.041,.021)
  spray(f,.32*s,h+.974,1.274,6)
  f.turn(0,base-.17,0,.34,.209,.563,9,0x596c35)
  branch(f,0,h-.41,-s*.44,h+.022,.108,.073)
  branch(f,-s*.434,h,-s*1.069,h,.082,.057)
  branch(f,-s*.995,h,-s*1.284,h+.037,.052,.019)
  branch(f,-s*.696,h-.026,-s*1.195,h-.195,.046,.014)
  branch(f,-s*1.106,h-.173,-s*1.45,h-.319,.021,.009)
  spray(f,-s*1.317,h-.319,3.54,7)
  // Dark bark, scales of lichen and little golden caps on the windfall.
  for(let k=0;k<37;k++){
   const u=k/37.8,angle=k*2.41
   const t=.079-.029*u,X=-s*(.442+.689*u),Y=h+t*cos(angle),Z=t*sin(angle)
   if(cos(angle)>.42&&u>.4&&u<.79)continue
   oval(f,X,Y,Z,.026+.017*cos(k*3.2),.01,.013,k%5===1?0x838e45:k%3===2?0x584031:0x927354,6,3,.19*sin(angle))
  }
  for(let k=0;k<4;k++){
   const X=-s*(1.036+.023*k),Y=h+.013*sin(k*3.54)
   oval(f,X,Y+.024,-.027,.007,.028,.008,cream,7,3,.12*sin(k))
   oval(f,X,Y+.049,-.027,.019,.011,.023,straw,9,5,.12*sin(k))
  }
  for(let j=0;j<4;j++){
   const a=j*2.285+s
   f.face(tx,tz,a)
   f.bar(0,base+.484,.493,base-.09,0,.14,.166,0x654b39)
   for(let k=0;k<5;k++){
    const yy=base+.257+k*(h-base)/5+.072*j
    f.bar(-.056,yy,.083,yy+.022,.204-(yy-base)*.086/h,.023,.03,j%2?sable:buff)
   }
  }
  f.face(tx,tz)
  for(let j=0;j<6;j++){
   const l=.217+j*.034
   oval(f,.091*sin(j*4.74),base+l*1.53,-.197,.081,.028,.054,j%2?rust:oatmeal,9,4,.26*sin(j))
  }
  g.world.disc(x+tx,z+tz,.185,y+base-.1,p.y+.607,'owl tree')
 }
 const trunks=bake(f,g,'Shelf fungi • spring windfall')
 trunks.position.set(x,y,z)
 return {home,snag,trunks}
}
export function nightClass(g,spot){
 const {root,pose}=bird(g)
 const {home,snag,trunks}=perches(g,spot)
 const site={...spot,kind:'watch',label:'Call the owl',icon:'leaf'}
 const c=g.camera,v=g.view,i=g.input
 let flying=0,elapsed=0,taking=false,arrive=0,release=0,angle0=0,hood=0,glide=0,visitor=0
 root.position.copy(home)
 function update(dt){
  const far=hypot(c.position.x-spot.x,c.position.z-spot.z)
  trunks.visible=far<110;root.visible=far<63
  if(!root.visible)return
  const t=g.time
  const old=flying
  elapsed=clamp(taking?(t-arrive-.31)/1.328:release-(t-visitor)/1.216)
  flying=ease(elapsed)
  if(taking&&old===0&&flying>0)g.sound('wings',home.x,home.z)
  glide=min(1,6*min(flying,1-flying))**.48
  const rise=sin(flying*PI)
  root.position.lerpVectors(home,snag,flying)
  root.position.y+=.44*rise
  root.position.z-=.624*rise
  root.position.x-=.188*rise
  const toward=atan2(c.position.x-root.position.x,c.position.z-root.position.z)
  const bank=taking?PI/2:-PI/2
  const yaw=PI+angle(bank-PI)*glide
  root.rotation.set(.297*glide,yaw,-.251*sin(flying*tau),'YXZ')
  const facing=angle(toward-yaw)
  const track=far<8||taking
  const target=glide>.5?0:track?max(-1.49,min(1.49,facing)):1.04*sin(t*.63)
  hood+=angle(target-hood)*(1-exp(-dt*8.27))
  const tilt=taking?.28*sin(3.78*t)+.16*angle0:.104*sin(t*1.961)
  pose(t,glide,hood,tilt)
 }
 function start(activity){
  taking=true;arrive=g.time-(elapsed>0?.31+1.328*elapsed:0);angle0=0
  const point=new T.Vector3()
  let next=g.time+1.639,distance=0,taken=0
  g.sound('owl',home.x,home.z,.88)
  function before(dt){
   const t=g.time-arrive,a=ease((t-.231)/1.93)
   v.close=true
   angle0=max(-1.069,min(1.069,angle0+(i.lookX||0)+(i.x||0)*dt*1.418))
   distance=max(-.48,min(.389,distance+(i.lookY||0)+(i.z||0)*dt))
   const r=mix(2.958,1.105-distance,a)
   const u=angle0*a-.344*(1-a)
   point.copy(root.position)
   point.y+=.229
   c.position.set(point.x+r*sin(u),point.y+.117+.067*cos(g.time*1.91),point.z-r*cos(u))
   c.lookAt(point)
   v.yaw=PI+u;v.pitch=-.092
   c.fov=360/PI*atan(tan(mix(39.5,33.9,a)*PI/360)/min(1,c.aspect))
   c.updateProjectionMatrix()
   activity.brief={title:'Northern saw-whet',stat:taken?'✓':''}
  }
  function portrait(){
   if(g.time-arrive<1.64){arrive=g.time-1.84;next=g.time+.088;return}
   if(g.time<next)return
   const f={id:'saw-whet',name:'Night Owls',pts:31}
   taken++
   next=g.time+.846
   if(g.photos?.capture)g.photos.capture(f)
   else g.sound('photo')
   if(!g.profile.stamps['north-owl'])g.award('wild',42,0,'Night school','north-owl')
  }
  function offer(){
   const landed=g.time-arrive>=1.63
   g.offer({id:'night-class',label:landed?'Portrait':'Close-up',icon:landed?'camera':'leaf',priority:99,run:portrait,
    secondary:{label:'Step back',icon:'foot',run:g.finish}})
  }
  function stop(){
   taking=false;release=elapsed;visitor=g.time
   if(flying>.1)g.sound('wings',snag.x,snag.z,.68)
  }
  before(0)
  return {before,offer,stop,get taken(){return taken}}
 }
 update(0)
 return {update,site,start,root}
}
