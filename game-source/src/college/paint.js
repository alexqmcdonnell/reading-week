// Tiny period-specific screen prints. The same alphabet appears on
// a lintel, a clockwork plate, the ferry and the recycled walls of the dock.
import * as T from '../vendor/three.module.js'
import {bills,ink} from './bills.js'
import {VINTAGE,FLAT} from './fabric.js'
const {PI,cos,sin,floor,min}=Math
const pine='#163d3e',fire='#9d3127',sun='#ffc153',cream='#ffeecb',black='#161d27',marine='#193658'
const inscriptions=[
 ['fish',marine,cream,'S U P E R I O R    •    1 8 7 1','LAKE FISH CO.','F R E S H   &   S M O K E D'],
 ['storm','#ad7c37',black,'GREAT STORM','1913','HIGH WATER'],
 ['clock','#634d34',cream,'THE STUDENTS’ CLOCK','1902','ONE MINUTE AT A TIME'],
 ['estate',pine,cream,'BELLWETHER COLLEGE','1891','P E R   L A C U M'],
 ['steam',fire,cream,'BELLWETHER HEAT','STEAM','W O R K S   •   1 9 2 4'],
 ['line',black,sun,'LONG DISTANCE','TELEPHONE','EXCHANGE  •  1958'],
 ['onair',fire,cream,'R A D I O    L O O N','ON AIR','1 9 7 6'],
 ['roller','#345748',cream,'B E L L W E T H E R','LOONS','I C E   C L U B'],
 ['depot',marine,cream,'S U P E R I O R','FERRY','A R R I V A L S'],
 ['store',pine,sun,' B I K E  C O - O P ','1973','DUE BACK WEDNESDAY'],
 ['weigh','#33312a',cream,'W E I G H   H E R E','0   10   20   30','S C A L E S'],
 ['pearl','#d2b16b',fire,'THE HUNTSMAN','PLAYBILL','SHADOW PUPPETS'],
 ['ecology',pine,cream,'S U P E R I O R','FIELD LAB','S C I E N C E   •   A R T'],
 ['cider','#ebdcb3',fire,'P O M M E S    P O I N T','CIDER','B Y   T H E   J U G'],
 ['rooms','#91342f',cream,'F U R N I S H E D','ROOMS','B O A R D   •   B A T H'],
 ['carfree',marine,sun,'THE EXPERIMENT','1996','W A L K   O R   R I D E'],
 ['net',pine,cream,'H A R B O U R','N° 1','T U C K   •   1 8 6 7'],
 ['lights',fire,cream,'LIGHT STATION','1878','NORTH HEAD'],
 ['loan',marine,cream,'F R E E   T O   A L L','LOANS','L I B R A R Y'],
 ['vacancy',pine,cream,'LAKE SUPERIOR','L O D G E','V A C A N C Y'],
 ['flour','#d2ad72',fire,'S T O N E   M I L L E D','FLOUR','1 9 2 7'],
 ['papers','#e9d8af',black,'Get your news here','DAILY LOON','P R I N T   •   R A D I O'],
 ['hockey','#113f2f',cream,'D R E S S I N G','ROOMS','1   2   3   4'],
 ['coal',black,cream,'D E L I V E R I E S','COAL','B O I L E R   2']
]
// The illustration changes with the old sign shop’s stock. Tiny lines
// are set in sturdy book type, with the display face reserved for the
// place to be read from the opposite end of the quay.
const vintage={
  fish:'italic bold 34px Georgia,serif',steam:'35px Alfa,serif',
  line:'31px Graduate,serif',onair:'30px Alfa,serif',
  roller:'35px Graduate,serif',depot:'italic bold 40px Georgia,serif',
  pearl:'31px Graduate,serif',ecology:'30px Graduate,serif',
  cider:'34px Alfa,serif',rooms:'italic bold 39px Georgia,serif',
  loan:'34px Graduate,serif',vacancy:'36px Graduate,serif',
  papers:'bold 31px Georgia,serif',hockey:'30px Alfa,serif',
  coal:'35px Alfa,serif'
}
const height=704
const uv=(x,y,w,h)=>{
 const l=(x+.66)/1024,r=(x+w-.66)/1024,a=1-(y+h-.73)/height,b=1-(y+.73)/height
 return [l,a,r,a,r,b,l,b]
}
const glyphs=Array.from({length:10},(_,i)=>uv(6+i*102.4,393,91,114))
const slots=new Map(inscriptions.map(([key],i)=>[key,uv(6+i%6*170,4+floor(i/6)*96,161,88)]))
for(let i=0;i<bills.length;i++)slots.set('bill-'+bills[i],uv(2+i*128,514,124,188))
export function image(g){
 const sheet=document.createElement('canvas')
 sheet.width=1024;sheet.height=height
 const p=sheet.getContext('2d')
 p.fillStyle='#3a2419';p.fillRect(0,0,1024,512)
 p.textAlign='center';p.textBaseline='middle'
 const R=g.rng(2312)
 for(let i=0;i<inscriptions.length;i++){
  const [id,base,letter,a,b,c]=inscriptions[i]
  const x=6+i%6*170,y=4+floor(i/6)*96
  p.save();p.translate(x,y);p.fillStyle=base;p.fillRect(-5,-4,170,96)
  p.fillStyle=letter;p.strokeStyle=letter;p.lineWidth=1.33
  p.strokeRect(3,3,154,81)
  if(i%3!==1){p.fillRect(25,23,110,1.15);p.fillRect(25,64,110,1.15)}
  p.font='bold 13.4px Georgia,serif';p.fillText(a,80,14.93,138.8)
  p.font=vintage[id]||'bold 37px Georgia,serif'
  p.fillText(b,80,44.795,141.217)
  p.font='12.4px Graduate,serif';p.fillText(c,80,74.7,137.613)
  for(let j=0;j<340;j++){
   p.fillStyle=R()>.48?'#f8e5bd3a':'#25172827'
   p.fillRect(R()*160,R()*88,1+R()*4,.38+R()*1.6)
  }
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
   p.fillStyle='#3c2824';p.fillRect(6+j*144,6+k*72,3,3)
   p.fillStyle='#eeba68';p.fillRect(6+j*144,6+k*72,1,2)
  }
  p.restore()
 }
 // Individually cast numerals in a limestone date panel.
 p.fillStyle='#d8be93';p.fillRect(0,384,1024,128)
 p.font='bold 111px serif'
 for(let i=0;i<10;i++){
  const x=51+i*102.4
  p.fillStyle='#fff2d7';p.fillText(String(i),x+3,452,83)
  p.fillStyle='#654d39';p.fillText(String(i),x,448,83)
  p.fillStyle='#362b2b';p.fillText(String(i),x,446,82)
 }
 ink(p,g.rng)
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=g.quality?4:2
 return map
}
export function print(c,key,x,y,z,w,h,col=0xffffff,light=.12){
 c.panel(x,y,z,w,h,col,VINTAGE,light,slots.get(key))
}
export function plaque(c,key,x,y,z,w=1.05,h=.57,metal=0x816647){
 c.box(x,y,z,w+.081,h+.081,.13,metal,FLAT,'frltu')
 print(c,key,x,y,z+.071,w,h)
}
export function numbers(f,year,x,y,z,h=.34,tint=0xffffff){
 const w=.661*h,line=String(year)
 f.box(x,y,z,w*line.length+.159,h+.11,.108,0xc7af8c,FLAT,'frltu')
 for(let j=0;j<line.length;j++){
  f.panel(x+(j+.5-line.length*.5)*w,y,z+.057,w,h,tint,VINTAGE,.03,glyphs[Number(line[j])])
 }
}
