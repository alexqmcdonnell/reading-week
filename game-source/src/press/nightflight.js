// The atelier cuts through the indigo to leave a scatter of snow-white
// holes. The player’s outline is the star chart on each half of the kite.
import {path} from './blocks.js'
import {rng} from '../shore.js'
const {cos,sin,PI}=Math
const sky='#14203e',iron='#091430',pearl='#fff8d2',gold='#ffc66d',turquoise='#85f1d9'
function diamond(c,x,y,r,ink){
 path(c,ink,0,x-r,y,x-r*.21,y-r*.19,x,y-r*1.33,x+r*.2,y-r*.23,x+r,y,x+r*.15,y+r*.15,x,y+r*1.33,x-r*.23,y+r*.17)
}
export function nightFlight(c,g,d){
 const f=rng('late light '+d.title)
 c.save()
 const transfer=g.north.ink
 const pat=transfer.sample()
 const aqua=c.createLinearGradient(-40,-360,215,390)
 aqua.addColorStop(0,'#69469a');aqua.addColorStop(.23,sky)
 aqua.addColorStop(.48,'#223e6a');aqua.addColorStop(.74,'#238f96');aqua.addColorStop(1,turquoise)
 c.fillStyle=aqua;c.fillRect(-810,-521,1620,1042)
 c.lineJoin='round';c.lineCap='round'
 // A ribbon of northern light, made from short, overlapping strokes.
 for(let i=-160;i<=160;i++){
    const x=5*i,u=sin(i*.044)+.49*cos(i*.121),y=203+u*73
    c.globalAlpha=.079+.23*f()
    path(c,f()>.6?pearl:turquoise,0,x,y,x-7,y+68,x+27+f()*31,y-151-f()*166)
 }
 c.globalAlpha=1
 for(let i=0;i<166;i++)diamond(c,(f()-.5)*1460,(f()-.5)*942,1.8+f()**6*9,i%3?pearl:gold)
 for(const side of [-1,1]){
    c.save();c.scale(side,1)
    for(const [ink,a] of [[iron,-26],[sky,9],[iron,65]]){
       const points=[0,160,53,18+a]
       for(let i=0;i<28;i++)points.push(84+i*27,a+i*14-83*f()+27*cos(i*3.38)+11)
       path(c,ink,0,...points,748,489,83,208,0,101)
    }
    for(const [width,raise,colour] of [[36,-33,iron],[12,-46,turquoise],[5,-9,gold],[23,0,iron]])
       path(c,colour,width,0,-424+raise,693,193+raise,774,221+raise)
    path(c,iron,0,0,-520,113,129,0,137)
    path(c,turquoise,5,3,-437,84,95)
    for(let i=0;i<13;i++)diamond(c,76+i*47,49+i*22,7.2,i%2?turquoise:pearl)
    path(c,pearl,9,0,45,739,406)
    path(c,iron,33,645,105,684,406)
    path(c,turquoise,11,653,118,695,410)
    c.restore()
    // Both projections read upright from the perch, never reflected.
    c.save();c.translate(319*side,-42);c.rotate(.62*side)
    const r=158
    c.beginPath();c.arc(0,0,r+34,0,PI*2)
    c.lineWidth=3;c.strokeStyle='#fff0c045';c.stroke()
    const haze=c.createRadialGradient(0,0,0,0,0,220)
    haze.addColorStop(0,'#0e1640ee');haze.addColorStop(.66,'#151d38aa');haze.addColorStop(1,'#151d3800')
    c.fillStyle=haze;c.fillRect(-220,-220,440,440)
    transfer.print(c,0,0,r*2,side>0?pearl:turquoise)
    for(const [x,y] of pat){
      diamond(c,x*r,y*r,17.54,pearl)
      diamond(c,x*r,y*r,10.63,gold)
    }
    c.fillStyle=pearl;c.font='32px Yellowtail,serif';c.textAlign='center'
    if(side>0)c.fillText(d.title,0,173,311)
    c.restore()
 }
 for(let i=0;i<6;i++)diamond(c,0,i*60-391,i*1.38+1.5,gold)
 diamond(c,0,-28,47,pearl);diamond(c,0,-28,32,turquoise)
 c.restore()
}
export function activeEdition(g){
 const prefs=g.profile?.preferences
 if(prefs?.wing==='silk'&&g.migration?.wings)return 'silk#'+(g.migration.pattern||0)
 if(prefs?.wing==='sky'&&g.north?.ink?.latest)return g.north.ink.latest
 return g.wren?.current?.n&&!prefs?.newsprint?g.wren.current:null
}
