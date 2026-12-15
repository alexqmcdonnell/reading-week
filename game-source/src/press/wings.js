// Cropped from one uncut sheet. The ink on both sides of a crease is
// continuous. Port carries your route, starboard your printer's device.
import {films,path,inkLines,impressions,seal,roundel} from './blocks.js'
import {nightFlight} from './nightflight.js'
import {arms} from '../college/arms.js'
const {PI}=Math

export function pennant(c,g,d,chart){
 if(d?.ink)return nightFlight(c,g,d)
 if(typeof d==='string'&&g.migration?.wings){
    c.save();c.translate(-768,-512)
    g.migration.print(c,1536,1024)
    c.restore();return
 }
 const f=films[d.film]
 const {light:L,dark:D,silk:S,edge:E}=f
 const ruled=(colour,w,...points)=>path(c,colour,w,...points)
 c.save()
 c.lineJoin=c.lineCap='round'
 c.fillStyle=E;c.fillRect(-820,-560,1640,1120)
 // Send a drawing round to the back. A double border remains visible
 // even at the tip of the wing where the registration is least exact.
 for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   ruled(D,0,14,-475,812,198,799,572,16,318)
   ruled(L,0,68,-334,702,177,715,350,74,31)
   ruled(S,0,68,-312,675,178,695,335,75,28)
   for(let i=0;i<11;i++){
     const k=i*22
     ruled(i===2?E:L,i===2?14:4,54+k,-318+k*.47,597+k,160+k*.47)
   }
   c.restore()
 }
 // Soil, water and ink. A narrow coastline around the player's handiwork.
 c.save()
 c.translate(-292,-14);c.rotate(-.628)
 const r=172
 roundel(c,0,0,r+16,D,L,4)
 roundel(c,0,0,r+5,S)
 c.beginPath();c.arc(0,0,r,0,PI*2);c.clip()
 if(chart)c.drawImage(chart,-204,-204,408,408)
 c.scale(.276,.276)
 inkLines(c,d,.383)
 impressions(c,g,d,.383)
 c.restore()
 c.save()
 c.translate(307,-12);c.rotate(.581)
 const type=(txt,font,x,y,w,col)=>{
    c.fillStyle=col;c.font=font;c.textAlign='center';c.textBaseline='middle'
    c.fillText(txt,x,y,w)
 }
 ruled(D,0,-292,-161,309,-151,343,108,-292,164)
 ruled(S,6,-281,78,161,78,212,88,276,87)
 ruled(E,2,-281,87,151,87,212,97,276,96)
 type('W R E N   •   P R E S S','bold 20px Georgia,serif',-83,-92,190,S)
 type('Field Notes','80px Yellowtail,cursive',-82,-22,240,L)
 type('№ '+String(d.n||1).padStart(2,'0')+'     ✶     Day '+(d.day||1),'23px Graduate,serif',-82,46,211,S)
 seal(c,g,d.mark,144,22,176,f)
 c.restore()
 for(const s of [-1,1]){
   c.save();c.scale(s,1)
   // The register crosses, borders and edge tapes use a second colour.
   ruled(D,0,500,-184,825,-162,822,554,677,488)
   ruled(S,0,566,-103,832,111,810,492,686,438)
   ruled(E,0,596,-48,818,142,825,545,708,417)
   ruled(L,9,582,0,696,489)
   ruled(D,0,-4,-519,118,122,0,115)
   ruled(S,0,0,-469,77,115,0,107)
   ruled(L,8,7,-356,34,104)
   ruled(S,28,0,-471,726,195)
   ruled(D,11,0,-479,726,187)
   ruled(L,7,0,-445,725,219)
   ruled(E,25,16,52,763,397)
   ruled(S,8,17,30,771,381)
   for(let j=0;j<20;j++){
     const x=j*34+45,y=x*.48+31
     c.save();c.translate(x,y);c.rotate(.49)
     ruled(j%2?S:L,0,-14,-10,6,-10,14,10,-6,10)
     c.restore()
   }
   c.restore()
 }
 roundel(c,0,-57,83,D,S,9)
 arms(c,0,-57,134,'archives')
 c.restore()
}

// Die cut a miniature to slip under the printed copy at the drafting table.
export function cutWing(c,g,d,chart,x,y,span){
 c.save()
 c.translate(x,y)
 c.scale(span/1504,span/1504)
 const shape=()=>path(c,'#00000000',0,0,-489,679,94,742,171,742,435,678,384,106,118,0,64,-106,118,-678,384,-742,435,-742,171,-679,94,0,-489)
 shape();c.strokeStyle='#113026';c.lineWidth=25;c.stroke()
 shape();c.strokeStyle='#faf1d9';c.lineWidth=16;c.stroke()
 c.clip()
 pennant(c,g,d,chart)
 c.restore()
}
