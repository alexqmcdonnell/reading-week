import {hash,tint,blend,random} from './sculpt.js'
export const core=0,head=1,eyes=2,scarf=3,tail=4,pack=5,pelvis=6
export const limbs=[
 {s:-1,upper:7,lower:8,hand:9,thigh:10,calf:11,foot:12},
 {s:1,upper:13,lower:14,hand:15,thigh:16,calf:17,foot:18}
]
export const voice=19,leftBrow=20,rightBrow=21,iris=22,boneCount=23
export const spruce=0x103f3d,port=0x902f36,cream=0xffefd3,honey=0xffbd35,
  lake=0x407879,iron=0x242733,leather=0x84452b,brass=0xe9ab4c,red=0xc62d29,navy=0x243653
const faces=[0xe3a57a,0xf3bf99,0x83482e,0xb67651,0x9e5e40,0xf4c4a5,0xce8c64,0x703e2b,0xcb8765,0xeeb689]
const shades=[0x35222a,0x31201c,0x25171c,0x372621,0x2e1c1b,0x20212b,0x5d3624,0x8a4828,0x9b6631,0xadaa99]
const hairstyles=['wave','bangs','buzz','braid','part','curls','bob','bun','bob','pony','curls','swoop']
// jacket, sleeves, edging, lower, shoe, cap, scarf, bag
export const fir=0x113f2f,buckskin=0xdfbd86
const varsity=[fir,0xf1dfb9,0x0a3027,0x263b54,0xb53526,0xc52927,0xc13432,0xda9536]
const teams=[
 varsity,
 [port,0xffe6bd,0x4a2633,0x2b3245,0x8b4437,0x334255,honey,0x843f31],
 [0x3f7292,0x3f7292,navy,0x80502e,navy,honey,0xe48626,0x456238],
 [0x758645,0x728343,0x203537,0x333847,0x9f6935,0xae4429,0xab4633,0x253a44],
 [cream,cream,port,0x1f514c,0x1c524b,0xef9132,0xb83e47,0x874325],
 [0xda6236,0xde6a40,0x4d292e,0x323147,0x863e2e,0x273246,0xf0c790,0x93602e],
 [fir,buckskin,0x0a3027,0x48322e,0x286451,0x25383e,0x933139,0x612e2c],
 [0x384a77,0x384a77,0x263355,0x886c4a,0xf2d2a2,0x9f434a,0xcd6940,0x923d42],
 [0x983c4e,0x96344c,0x5b243d,0x2b3447,0xc1524e,0x4a273c,0x3d5058,0xa77035],
 [0xf0a12c,0xdd8824,0x7d431f,0x29444b,0xf1dcc1,spruce,0x66343a,0x416554],
 [0x315949,0x315949,0x183934,0x614135,0x5b392d,0xf0d6ae,0xf09735,0x7d4436],
 [0x423851,0x423851,0xe3bf9c,0x25343c,0xb16947,0xe3d3b4,0xdd6840,0x344f4e],
 [0x156574,0x276475,0x193743,0x292e45,0x96352e,0xc04837,honey,0x7d4e36]
]
// Permanent outfit indices belong to the save format.
export const outfits=[
 ['Varsity',...varsity],
 ['Coxswain',0xa52d38,0xf3e3c1,0x24304d,0x2c3650,0x3f4e64,0x303652,0xffb83a,0x773f32],
 ['Pine Trail',0x1d5d45,0x447456,0x173e36,0x664130,0x944428,0xb8342a,0xcc8f37,0x895430],
 ['Lake Effect',0x419eb8,0x6cbcc7,0x1e4959,0x294559,0xda9337,0xfda527,0x175264,0x2f4858],
 ['Open Mic',0x513d72,0x82628b,0x2c253e,0x302d49,0xa86875,0x393355,0x62afad,0x8d3f51],
 ['Midwinter',0xf1e6cc,0xe8c795,0x882d3a,0x2e4540,0xb13e38,0x973642,0x952939,0x186059]
].map(([name,coat,sleeve,trim,pants,shoes,hat,wool,bag],id)=>({id,name,coat,sleeve,trim,pants,shoes,hat,wool,bag,
   uniform:id<2||id===5,parka:id===3,hood:id===3||id===4,striped:id===4,
   swatch:'#'+coat.toString(16).padStart(6,'0')}))
export function cast(seed,hero){
 const rand=random(seed+703)
 const index=hero?0:1+hash(3261+seed)%(teams.length-1)
 // The home jacket, the older double green sculling stripe and the
 // deep red away shirt. Don't issue everybody matching scarves.
 const club=index===1&&seed%2===1
 const [coat,sleeve,trim,pants,shoes,hat,wool,bag]=club?
   [buckskin,fir,0x133c32,0x242e3b,fir,port,fir,0x79462c]:teams[index]
 const skin=hero?0xd89161:faces[Math.floor(rand()*faces.length)]
 const hair=hero?0x342127:shades[Math.floor(rand()*shades.length)]
 const cut=hero?'wave':hairstyles[hash(seed+77)%hairstyles.length]
 const lips=blend(tint(skin,.55),0x9a413e,.46)
 const brow=blend(hair,0x171117,.5)
 const gender=hero?.55:rand()
 const uniform=hero||index===1||index===6
 const knit=hero||['wave','braid','bangs','bob'].includes(cut)&&rand()<.43
 const neckwear=hero||rand()<.56
 const pack=hero||rand()<.61
 const specs=!hero&&rand()<.23
 const beard=!hero&&gender<.35&&rand()<.45&&cut!=='braid'&&cut!=='bun'
 const freckles=hero||rand()<.3
 const iris=hero?0x70432e:[0x323529,0x342721,0x4a3730,0x425f65,0x54745d][Math.floor(rand()*5)]
 const parka=!uniform&&rand()<.35
 const hood=!uniform&&rand()<.56
 const striped=!uniform&&!parka&&rand()<.28
 const width=hero?1:.88+rand()*.24
 const scale=hero?1:.938+rand()*.103
 return {seed,hero,index,coat,sleeve,trim,pants,shoes,hat,wool,bag,skin,hair,cut,lips,brow,gender,uniform,
   knit,neckwear,pack,specs,beard,freckles,iris,parka,hood,striped,width,scale}
}
