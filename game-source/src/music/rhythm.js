// Four rows in a six-eight jig. Each instrument has two free voices,
// and each of the island's twelve brass pins gives a new one to borrow.
import {sketch} from '../food/shortbread.js'
const {min,max,round,floor,abs}=Math
export const voices=[
 [['Piano','note'],['Six strings','disc'],['Duet','note','music'],['Hill bells','stars','sky'],['Plucked ink','art','art']],
 [['Biscuit tin','food'],['Boot heel','foot'],['Hockey puck','ball','sport'],['Timber','leaf','hike'],['Pedals','bike','pedal']],
 [['Drumsticks','dice'],['Sugar maple','leaf'],['Tea cup','cup','kitchen'],['Paddle','paddle','paddle'],['Shutter','camera','photo']],
 [['Loon','wave'],['Goose','flag'],['Night owl','moon','wild'],['Applause','heart','social'],['Tailwind','jump','jump']]
]
const inHouse=[0,2,4,2,5,4,2,4,7,6,4,2]
const names=[
 ['Pocket Change','Maple Keys','One More Song','Big Ben, Eh?','A Dot of Ink'],
 ['Berry Jam','New Boots','Top Shelf','Knock on Wood','Borrowed Bike'],
 ['Stick Season','Sweater Weather','Double Double','Portage Party','Sunny Side'],
 ['Lake Effect','Goose Crossing','Night Class','Good Company','Catch the Wind']
]
const integers=(a,length,top)=>Array.isArray(a)&&a.length===length&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=top)
function hook(n){
 return Array.isArray(n)&&n.length>=4&&n.length<=12&&integers(n,n.length,7)
}
function melody(p){
 const tape=p.records?.['music.single']
 if(typeof tape==='string'&&/^[1-4]{4,8}$/.test(tape))
   return tape.split('').map(n=>[0,2,4,7][Number(n)-1])
 const own=p.notes?.single
 return hook(own)?own.slice():inHouse.slice()
}
export function available(p,row){
 const free=[]
 voices[row].forEach(([,icon,pin],i)=>{
    if(!pin||(p.badges||[]).includes(pin))free.push(i)
 })
 return free
}
export function draft(profile){
 const from=read(profile.records?.['music.cut'])
 return {rows:from?.rows.slice()||[13,9,36,1],bank:from?.bank.slice()||[0,0,0,0],hook:melody(profile)}
}
export function bit(chart,row,col){
 return (chart.rows[row]>>col)&1
}
export function weight(chart){
 let count=0,active=0
 for(let i=0;i<4;i++){
   if(chart.rows[i])active++
   for(let j=0;j<6;j++)count+=bit(chart,i,j)
 }
 return {count,active}
}
export function identity(chart){
 // Repeatable sleeve number and ink palette for a given pattern.
 let hash=137
 for(const n of [...chart.rows,...chart.bank,...chart.hook])hash=(Math.imul(hash,131)+n+1)>>>0
 return hash
}
function name(chart){
 const hash=identity(chart)
 const playing=[0,1,2,3].filter(i=>chart.rows[i])
 if(!playing.length)return 'Quiet Please'
 const earned=playing.filter(i=>chart.bank[i]>1)
 const pool=earned.length?earned:playing
 const row=pool[(hash>>>7)%pool.length]
 return names[row][chart.bank[row]]
}
const digit=x=>max(0,min(255,round(x*255)))
const pack=(x,y,col,jump)=>(jump?1<<20:0)+((col&7)<<16)+(digit(x)<<8)+digit(y)
function artwork(p,press){
 // Snapshot the student's actual linework. The record sleeve won't change
 // when a new canvas goes on the easel or a biscuit is eaten.
 const choices=[]
 const icing=sketch(p.records?.['pantry.display'])
 if(icing)choices.push({type:4,points:icing.map(({x,z,i})=>pack(.5+x*.81,.5+z*.81,i,false))})
 for(const type of [1,0,3,2]){
   const art=p.notes?.['art-'+type]
   if(!Array.isArray(art)||art.length<5||art.length>4600)continue
   const points=[]
   let jump=false
   const stride=max(1,art.length/182)
   let take=0
   for(let j=0;j<art.length;j++){
     const v=art[j]
     if(!Array.isArray(v)||!Number.isFinite(v[0])||!Number.isFinite(v[1]))continue
     jump=jump||!!v[3]
     if(j<take)continue
     take+=stride
     points.push(pack(v[0]/768,v[1]/592,v[2],jump))
     jump=false
   }
   if(points.length>4)choices.push({type,points})
 }
 if(!choices.length)return null
 return choices[abs(floor(press||0))%choices.length]
}
function validArt(a){
 return a&&Number.isInteger(a.type)&&a.type>=0&&a.type<=4&&a.points?.length>=2&&a.points.length<=185&&integers(a.points,a.points.length,2097151)
}
export function read(a){
 if(!a||a.v!==1||!integers(a.rows,4,63)||!integers(a.bank,4,4)||!hook(a.hook))return null
 if(weight(a).active<2)return null
 return {rows:a.rows,bank:a.bank,hook:a.hook,title:name(a),art:validArt(a.art)?a.art:null,seed:identity(a)}
}
export function press(p,chart){
 const out={v:1,bank:chart.bank.slice(),rows:chart.rows.slice(),hook:chart.hook.slice(),art:artwork(p,p.records?.['music.edition'])}
 if(!read(out))return null
 p.records['music.cut']=out
 p.records['music.edition']=((p.records['music.edition']|0)+1)>>>0
 return read(out)
}
