// The minute you borrowed. Twelve little flags drop on four pins of
// one brass cylinder. A landing already occupied rocks the flag forward
// to the next free pin. A first note never has to change as you learn.
// Piano, nylon guitar and the surveyed bells. No simulated instruments.
const {min,abs}=Math
const flags=['pedal','paddle','hike','art','social','kitchen','photo','sport','wild','jump','sky','music']
const quartet=[62,66,69,71]
export function rounds(pins=[]){
 const keys=[]
 for(let i=0;i<min(4,pins?.length||0);i++){
   let k=flags.indexOf(pins[i])
   if(k<0)continue
   const dir=k>=8?3:1
   k&=3
   while(keys.includes(k))k=(k+dir)&3
   keys.push(k)
 }
 return keys
}
export const melody=pins=>rounds(pins).map(n=>quartet[n])
const piano=[['pianop1',174.2],['pianop3',277.5],['pianop4',349.6],['pianop6',555.8]]
const strings=[146.55,184.84,220.13,294.17,330.54,442.1].map((f,i)=>['nylon'+i,f])
// Each tiny bit of rhythm has the sound of one of your four afternoons.
const accents={
 pedal:['freehub',1.438,.113],paddle:['wade0',1.16,.111],hike:['leaves3',1.323,.168],art:['graphite',1.13,.192],
 social:['palm0',1.161,.136],kitchen:['crockery',1.09,.122],photo:['focusring',.983,.161],sport:['palm1',1.012,.164],
 wild:['wings1',1.231,.127],jump:['swish0',.892,.123],sky:['handlink0',1.344,.198],music:['stylus',1.231,.142]
}
// 16 bars, 3/4. D, Bm, Gmaj9, A6sus4. Quarter notes lengthen into
// the cadence. Hold the last two beats of bar eight for the quiet answer.
const changes=[
 [50,57,66,69],[47,54,62,66],[43,50,59,66],[45,52,57,62],
 [54,57,62,69],[43,50,59,66],[40,47,59,67],[45,52,61,64],
 [47,54,62,66],[45,50,57,66],[43,50,59,66],[45,52,57,64],
 [47,54,62,69],[43,50,59,66],[45,52,57,64],[50,57,62,66]
]
function voice(bank,n,gain,delta,pan){
 const hz=440*2**((n-69)/12)
 let best=bank[0]
 for(const q of bank)if(abs(hz-q[1])<abs(hz-best[1]))best=q
 return {sample:best[0],gain,pitch:hz/best[1],delta,pan}
}
export function side(pins){
 const events=[],lead=melody(pins)
 if(lead.length!==4)return {events,duration:0}
 const [a,b,c,d]=lead
 // A second line once you know the four notes, and a small turn into the
 // repeat. All 24 orders fit under the same accompanist's left hand.
 const right=[
   [a,b,c],[d,0,0],[a,71,69],[66,64,0],
   [a,b,c],[d,0,71],[69,66,64],[62,61,0],
   [d,c,b],[a,0,a+12],[b,c,d],[69,64,0],
   [a,b,c],[d,0,0],[69,64,61],[62,0,0]
 ]
 let time=.173
 for(let j=0;j<16;j++){
   const [root,fifth,third,colour]=changes[j]
   const pace=j===15?.746:j===14?.684:j===7?.637:j<4?.562:j<12?.542:.583
   const flourish=[0,4,8,12].includes(j)
   const alto=j%4===2
   for(let k=0;k<3;k++){
     const v=[]
     const pianoHit=(m,level,late=0)=>v.push(voice(piano,m,level,late,.17))
     const pluck=(m,level,late=0)=>v.push(voice(strings,m,level,late,-.18))
     const hit=(m,gain,late=0)=>v.push({sample:'hille',pitch:440*2**((m-69)/12)/500.8,gain,delta:late,pan:(m-66)*.037})
     const next=(k===0?.596:k===1?.55:.622)*pace
     if(j===0&&!k)v.push({sample:'hillhour',pitch:.936,gain:.113,delta:0,pan:-.05})
     if(k===0)pluck(root,.176,.009)
     else if(j!==7&&j!==15)pluck(k===1?third:fifth,k===1?.105:.093,.012)
     if(j===15&&k===0){
       pluck(fifth,.125,.051);pluck(third,.113,.09);pianoHit(colour,.074,.127)
       hit(74,.144,.16)
     }
     if(j!==15&&k===0&&j!==7)pluck(fifth,.082,next)
     if(k===1&&j!==7&&j!==15&&!flourish)pluck(colour,.056,.061)
     const note=right[j][k]
     if(note){
       if(j<8||j>=12)pianoHit(note,(flourish||!k?.202:.157),.024)
       else pluck(note,.195,.016)
       if(flourish)hit(note,j<4?.14:.081,.033)
       if(j%4===1&&k===0)hit(note,j===13?.161:.099,.043)
     }
     if(alto&&k===2)pianoHit(j===6?62:66,.092,next)
     if(j===3&&k===2)pianoHit(57,.103,next)
     if(j===11&&k===2)pluck(57,.14,next)
     if(j===9&&k===1)pianoHit(a,.091,next)
     if(j%4===1&&k===1){
        const [sample,pitch,gain]=accents[pins[(j-1)/4]]
        v.push({sample,pitch,gain,delta:.046,pan:j<8?-.13:.13})
     }
     if(v.length)events.push({sound:'roomWaltz',arg:{voices:v},level:1,time})
     time+=pace*(k===1?1.022:k===2?.967:1.011)
   }
 }
 return {events,duration:time+.783}
}
export function minute(m){
 return ((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0')
}
export function acetate(profile){
 const q=profile?.notes,mark=q?.chimeAt,pins=q?.firstPins
 if(!profile?.stamps?.goldenBell||!mark||!Number.isInteger(mark[1])||!Array.isArray(pins)||rounds(pins).length<4)return
 return {id:'jubilee',kind:'waltz',title:'The '+minute(mark[1])+' Waltz',artist:'Jubilee Hall',hue:'#164740',
    day:mark[0],minute:mark[1],pins:pins.slice(0,4)}
}
