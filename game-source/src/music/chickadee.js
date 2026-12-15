// A black-capped chickadee from the carillon workshop. Wings, tail,
// winding key, feet, beak and a loose scarf all pivot independently.
import * as T from '../vendor/three.module.js'
import {Template,skin} from '../actors/sculpt.js'
import {mix,smooth} from '../shore.js'
const {sin,cos,PI,max,min,exp}=Math
const night=0x111b28,black=0x100f18,ink=0x123745,lake=0x1e6c78,blue=0x3b938b,
  paper=0xfff2cf,gold=0xec9d31,honey=0xffd568,sun=0xffe3a2,buff=0xf9c773,
  red=0xdb3122,scarlet=0xff452d,wine=0x8a2130
function casting(a){
  // Shoulders and a pale apron of overlapping enamel.
  a.section(0,0,0,paper,[
    [-.139,.008,.008,-.038],[-.127,.07,.079,-.037],[-.093,.112,.135,-.029],
    [-.035,.142,.201,.01],[.032,.136,.203,.009],[.101,.1,.159,-.037],[.13,.003,.006,-.081]
  ],13)
  a.oval(0,-.042,.052,.146,.092,.173,buff,12,7)
  a.oval(0,.044,.065,.127,.084,.178,lake,11,6)
  a.oval(0,-.029,-.162,.095,.076,.062,night,11,6)
  // The little red scarf crosses the bib and covers the neck joint.
  a.section(0,0,-.097,red,[[.028,.121,.124],[.038,.153,.156],[.066,.155,.151],
    [.082,.147,.147],[.086,.103,.103]],13)
  a.section(0,0,-.097,scarlet,[[.067,.156,.154],[.079,.154,.152]],13)
  a.oval(.13,.054,.007,.049,.036,.044,wine,9)
  a.at(0,-.044,-.225,[-.11,0,0],()=>{
    a.section(0,0,0,honey,[[-.032,0],[0,.023,.01],[.031,0]],4)
  })
  // Knurled shoulder screws project a little beyond the wing hinges.
  for(const d of [-1,1]){
    a.rod([.134*d,.012,.003],[.172*d,.012,.003],.038,gold,10,.038,true)
    a.rod([.166*d,.012,.003],[.179*d,.012,.003],.022,honey,8,.022,true)
    a.rod([.179*d,.003,-.01],[.179*d,.021,.016],.006,night,5)
  }
}
function head(a){
  a.section(0,0,0,paper,[
    [-.103,.001],[-.091,.068,.074],[-.062,.114,.106],[-.034,.135,.128],[.016,.139,.133],
    [.052,.13,.129],[.091,.084,.083],[.104,.003]
  ],16)
  // Broad white cheeks and an ink-black cap with a peak above both eyes.
  for(const d of [-1,1])a.oval(.087*d,-.027,-.047,.064,.048,.087,paper,9,6)
  a.section(0,0,0,night,[
    [-.005,.144,.144,-.01],[.015,.149,.145,-.006],[.052,.143,.14],
    [.092,.121,.124,.005],[.12,.08,.088,.014],[.131,.043,.049,.018],[.136,.001,.001,.019]
  ],16)
  a.oval(0,-.046,-.098,.063,.049,.047,black,10,5)
  a.rod([0,-.007,-.126],[0,-.021,-.237],.04,gold,8,.002)
  a.rod([0,-.002,-.181],[0,-.018,-.233],.014,honey,5,.002)
}
function eyes(a){
  for(const d of [-1,1]){
    a.at(.101*d,0,-.106,[0,-d*.795,0],()=>{
      a.oval(0,0,0,.035,.04,.013,gold,10,6)
      a.oval(0,.002,-.007,.029,.034,.015,black,10,6)
      a.oval(.007,.013,-.02,.008,.009,.004,paper,7,4)
      a.oval(-.008,-.011,-.021,.003,.003,.002,sun,5,4)
    })
  }
}
function wing(a,d){
  for(let k=0;k<5;k++){
    const u=k/4,tip=.441-.103*u*u,drift=.034+.182*u
    const start=[.117*d,-.008,-.04+.104*u]
    const end=[tip*d,.012-.034*u,drift]
    a.pipe([start,[.255*d,.02-.014*u,.023+.16*u,.043],
      [.897*tip*d,.034-.034*u,drift-.018,.028],end.concat(.004)],.034,k%2?ink:night,6)
    a.rod([tip*.899*d,.036-.035*u,drift-.023],[tip*.958*d,.027-.035*u,drift-.012],.027,k%2?gold:sun,6,.017)
  }
  a.at(.146*d,.019,.006,[0,-.274*d,.12*d],()=>{
    a.oval(0,0,0,.17,.045,.105,lake,10,5)
    a.oval(-.041*d,.014,-.025,.107,.041,.091,blue,9,5)
    for(let k=-1;k<=1;k++){
      const x=.059*d,y=.053,z=.053*k
      a.rod([x-.035*d,y,z],[x+.058*d,y-.011,z],.013,k?gold:paper,6,.003)
      a.rod([x-.034*d,-.042,z],[x+.024*d,-.038,z],.008,paper,6,.002)
    }
  })
}
function turnKey(a){
  a.rod([0,.018,-.011],[0,.019,.103],.014,gold,6)
  a.rod([0,.018,.083],[0,.018,.123],.025,honey,8)
  for(const s of [-1,1])a.at(.035*s,.019,.15,[PI*.5,0,PI*.5],
    ()=>a.ring(0,0,0,.03,.009,honey,10,6))
}
function tail(a){
  for(let i=-1;i<=1;i++){
    const k=i*.042
    a.rod([k,0,0],[k*1.8,.024,.21],.042,i?ink:night,7,.024,true)
    a.rod([k*1.61,.02,.162],[k*1.69,.021,.181],.032,i?gold:honey,7,.028)
  }
}
function feet(a){
  for(const side of [-1,1]){
    const x=side*.05
    a.pipe([[x,-.082,-.04],[x,-.149,.009],[x,-.199,-.005]],.01,gold,6)
    for(const i of [-1,1])a.pipe([[x,-.185,.003],[x+.014*i,-.193,-.023],
      [x+.023*i,-.216,-.027,.005]],.008,honey,5)
    a.rod([x,-.191,0],[x,-.198,.037],.009,gold,6,.003)
  }
}
function scarf(a){
  a.pipe([[0,0,0,.027],[.019,.003,.079,.031],[.057,.019,.192,.029],[.046,.005,.269,.031]],
    .03,scarlet,6)
  a.rod([.052,.012,.237],[.049,.01,.252],.031,cream,6)
  a.rod([.046,.005,.269],[.061,-.01,.281],.027,wine,6,.02,true)
}
const cream=0xffefd0
function bird(){
  const a=new Template(0,false)
  casting(a.joint(0))
  head(a.joint(1))
  eyes(a.joint(2))
  a.joint(3).rod([0,0,0],[0,0,-.095],.033,0x9d4919,7,.004)
  wing(a.joint(4),-1)
  wing(a.joint(5),1)
  tail(a.joint(6))
  turnKey(a.joint(7))
  feet(a.joint(8))
  scarf(a.joint(9))
  const rig=skin(a.finish(),10,'metal',true)
  const [body,hat,eye,mouth,left,right,plume,key,claws,tie]=rig.bones
  body.add(hat,left,right,plume,key,tie)
  hat.add(eye,mouth)
  eye.position.y=.026
  mouth.position.set(0,-.036,-.122)
  hat.position.set(0,.153,-.115)
  plume.position.set(0,.019,.172)
  key.position.set(0,.084,.102)
  left.position.set(-.117,.008,-.009)
  right.position.set(.117,.008,-.009)
  tie.position.set(.13,.056,.018)
  rig.mesh.boundingSphere.set(new T.Vector3(),.705)
  rig.root.name='Pip • carillon apprentice'
  rig.root.visible=false
  return rig
}

// The body pitches in flight. The feet stay put while sitting, so a
// little bob and a look back over the shoulder don't slide the perch.
export function chickadee(g){
  const rig=bird(),b=rig.bones,{root}=rig
  let wind=0
  g.scene.add(root)
  function pose(dt,flying,look,call,landing,bank=0){
    const t=g.time,beat=t*27,roost=1-flying,peck=roost*sin(t*5.09)
    const nod=sin(t*3.1)*.061+.053*peck
    const twitter=call*(.46+.54*sin(31*t))
    const puff=sin(t*4.1)*.017
    b[0].scale.set(1-.48*puff,1+puff-.152*landing,1+puff)
    b[0].position.y=flying*.026*sin(beat-.68)-landing*.047
    b[0].rotation.set(nod*.43+.087*twitter-.169*flying,0,.037*peck+bank*.18)
    b[1].rotation.set(-.064+.057*peck+.096*twitter-.24*landing,look+.142*sin(t*1.79),.087*sin(t*1.51)+.185*call)
    const blink=sin(t*2.04)+.23*cos(t*4.8)
    b[2].scale.y=.027+.973*smooth(1.157,1.09,blink)
    b[3].rotation.x=-.417*twitter
    for(let i=0;i<2;i++){
      const side=i?1:-1,w=b[4+i]
      w.rotation.set(mix(.591,.174,flying),-side*mix(1.56,.075,flying),
        side*mix(-.243+.054*peck,.218+.883*sin(beat+side*.094),flying),'YXZ')
      w.scale.x=.674+.326*flying
    }
    b[6].rotation.set(-.17+.192*sin(t*8.17)*roost+.227*flying,bank*.46,0)
    wind+=dt*(.172+flying*4+twitter*6)
    b[7].rotation.z=wind
    b[8].rotation.x=-1.09*flying
    b[9].rotation.set(.083*sin(beat)*flying-.21*flying-.075, .236+.117*sin(t*5.461),0)
    const night=g.light<.36
    if(night!==root.userData.night){
      root.userData.night=night
      rig.setLamp(false,night?.926:.087)
    }
  }
  return {root,pose}
}
