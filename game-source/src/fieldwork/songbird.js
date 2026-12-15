// Field markings inspired by visitors to the Lake Superior shoreline.
// Five channels of motion per bird. A quick glance or tail flick keeps
// even a bird on the empty perch behind the player's shoulder alive.
import {Sculpt,skin} from '../actors/sculpt.js'
import {sin,cos,clip,PI} from './art.js'

const coal=0x1b1c26,cloud=0xd9e6e1,belly=0xfff4d8,red=0xd12636,gold=0xe99734
export const plumage=[
  ['Black-capped chickadee',0x75818a,belly,coal,0x505858,cloud,0x15141a,0xa87d5a,.91],
  ['Cedar waxwing',0xa76a49,0xf5c868,0xbb8462,0x64594f,red,coal,0x866542,1.08],
  ['Blue jay',0x3479c4,cloud,0x4083ce,0x203857,0xffffff,coal,0x3c5477,1.22],
  ['Red-breasted nuthatch',0x597385,0xe57b40,coal,0x4a596c,cloud,coal,0x555f72,.96],
  ['White-throated sparrow',0xb67e4e,0xe6dbb5,coal,0x714528,0xeabb7e,0x62534a,0x8d5336,.98],
  ['Common redpoll',0x935036,0xf9b391,red,0x56392f,cloud,gold,0x744936,.93],
  ['Downy woodpecker',coal,belly,coal,coal,cloud,coal,0x595964,1.12],
  ['Purple finch',0x984456,0xf9bcc1,0xc32f49,0x673442,0xed9390,0x9e593c,0x55313b,1.02],
  ['Evening grosbeak',0xe79929,0xfacb41,0x5b4836,coal,belly,0xede68b,0x8c663d,1.14]
]
export function songbird(parent,species,n){
  const [name,back,breast,cap,wing,patch,beak,shank,scale]=plumage[species]
  const size=.118*scale
  const m=new Sculpt()
  const O=(...args)=>m.oval(...args),R=(...args)=>m.rod(...args)
  m.joint(0)
  O(0,0,0,.429,.417,.689,back,12)
  O(0,-.126,-.114,.422,.376,.539,breast,12)
  O(0,.095,-.345,.364,.371,.397,breast,10)
  if(species===0||species===5)O(0,.21,-.514,.281,.289,.194,coal,10)
  for(const s of [-1,1]){
    R([s*.163,-.197,-.027],[s*.145,-.687,-.093],.029,shank)
    R([s*.149,-.686,-.09],[s*.147,-.705,-.272],.029,shank)
    R([s*.138,-.679,-.094],[s*.082,-.701,.047],.026,shank)
    if(species===2)R([s*.195,.236,-.595],[s*.222,.074,-.428],.095,coal)
  }
  m.joint(1)
  O(0,0,0,.368,.368,.374,back,14)
  O(0,-.045,-.04,.372,.28,.368,species===7?0xf3aea4:species===1?0xd59150:breast,12)
  O(0,.141,-.02,.366,.288,.389,cap,14)
  if(species===1||species===2)R([0,.247,.116],[0,.641,.507],.232,cap,9,.016)
  if(species===6)O(0,.198,.249,.235,.128,.148,red,10)
  for(const s of [-1,1]){
    if([0,2,3,4,5,6].includes(species))O(s*.265,-.056,.013,.112,.137,.237,belly,10)
    const eye=species===1||species===3||species===6
    if(eye||species===2||species===4){
      R([s*.282,.076,-.25],[s*.378,.076,.056],.066,coal,8)
      R([s*.351,.126,-.166],[s*.324,.221,.168],.061,belly,8)
    }
    if(species===8||species===4)O(s*.308,.16,-.163,.073,.061,.175,0xffd238,8)
    O(s*.274,.067,-.243,.081,.088,.068,0xb49477,9)
    O(s*.291,.074,-.259,.076,.079,.066,0x101218,10)
    O(s*.321,.102,-.3,.019,.019,.019,0xffffff,6)
  }
  const bulky=species===8||species===7
  R([0,-.026,-.281],[0,-.067,species===3||species===6?-.799:-.655],bulky?.191:.132,beak,8,.019,true)
  m.joint(2)
  for(let j=-1;j<=1;j++){
    const z=(species===3?.385:.693)-Math.abs(j)*.061
    R([j*.078,.005,0],[j*.112,-.21,z],.087,wing,7,.072)
    if(species===1||species===2)O(j*.112,-.21,z,.078,.047,.104,species===1?0xffd844:cloud)
  }
  for(let i=0;i<2;i++){
    m.joint(3+i)
    const s=i*2-1
    O(s*.093,-.009,.112,.161,.308,.531,wing,10)
    for(let j=0;j<4;j++){
      const p=.226-j*.115
      R([s*.124,p,.288],[s*.144,p*.51-.134,.73-j*.045],.09,wing,7,.035)
      R([s*.229,p-.017,.162],[s*.191,p*.7+.03,.33],.039,patch,6,.036,true)
      if(species===6)O(s*.245,p*.617,.031,.028,.047,.066,cloud)
      if(species===2)R([s*.218,p,.318],[s*.184,p*.52-.108,.586],.035,back)
    }
  }
  const {root,bones}=skin(m.finish(),5)
  parent.add(root);root.scale.setScalar(size)
  root.name=name
  const [body,head,tail]=bones
  tail.position.set(0,.034,.456)
  function pose(t,moving,coo){
    const u=t+n*3.813,glance=sin(u*1.321)+.4*sin(u*4.15)
    const twitch=Math.max(0,sin(u*2.4))**9
    const food=Math.max(0,sin(u*1.056+.16))**21*(1-moving)*(coo?0:1)
    const pulse=.082*cos(u*3.55)
    body.position.y=.709+.02*pulse
    body.rotation.x=.085*food
    head.position.set(.044*glance,1.115+.063*twitch-.32*food,-.456-.132*food)
    head.rotation.set(.02+pulse-1.098*food+(coo?.192:0),.493*glance,.137*glance,'YXZ')
    tail.position.y=.702+.049*twitch
    tail.rotation.x=.176*sin(u*4.41)+.27*twitch
    for(let i=0;i<2;i++){
      const s=i*2-1,w=bones[i+3]
      w.position.set(s*.279,.835,.072)
      w.rotation.set(-.24*moving,-s*1.3*moving*(.52+sin(t*41)*.5),s*(.052+.038*twitch+.61*moving*cos(t*41)),'ZYX')
    }
  }
  return {name,species,size,pose,root,id:'bird-'+species,n}
}
