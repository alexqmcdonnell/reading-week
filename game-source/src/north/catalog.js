// Mean equatorial coordinates J2000. Right ascension in hours, declination
// in degrees. The last two entries are apparent visual magnitude and a
// broad colour class. The four observation circuits are circumpolar at 48°N.
import * as T from '../vendor/three.module.js'
const {PI,sin,cos,atan2,hypot}=Math
const R=PI/180
export const circles=[
 {id:'chair',name:'Cassiopeia',title:'The W',lines:[0,1,2,3,4],stars:[
  ['Caph',.153,59.15,2.27,1],['Schedar',.675,56.54,2.23,2],['Navi',.945,60.72,2.47,-1],
  ['Ruchbah',1.43,60.24,2.68,0],['Segin',1.907,63.67,3.38,-1]]},
 {id:'bear',name:'Big Dipper',title:'The Plough',lines:[0,1,2,3,0,3,4,5,6],stars:[
  ['Dubhe',11.062,61.75,1.79,2],['Merak',11.03,56.38,2.37,0],['Phecda',11.897,53.69,2.44,0],
  ['Megrez',12.257,57.03,3.31,0],['Alioth',12.9,55.96,1.76,0],['Mizar',13.399,54.93,2.23,0],
  ['Alkaid',13.792,49.31,1.86,-1]]},
 {id:'house',name:'Cepheus',title:'The House',lines:[0,1,2,3,4,0],stars:[
  ['Alderamin',21.31,62.59,2.45,0],['Alfirk',21.477,70.56,3.23,-1],['Errai',23.656,77.63,3.21,2],
  ['Iota Cephei',22.828,66.20,3.52,2],['Zeta Cephei',22.181,58.2,3.39,2]]},
 {id:'pole',name:'Little Dipper',title:'True North',lines:[0,1,2,3,4,5,6,3],stars:[
  ['Polaris',2.53,89.264,1.98,1],['Yildun',17.537,86.59,4.36,0],['Epsilon UMi',16.766,82.04,4.21,1],
  ['Zeta UMi',15.735,77.79,4.32,0],['Eta UMi',16.292,75.76,4.95,1],['Pherkad',15.345,71.83,3,0],['Kochab',14.845,74.16,2.08,2]]}
]
// Bright naked-eye stars. Enough context for familiar figures around the
// Summer Triangle, the Winter Hexagon and the great square of Pegasus.
export const bright=[
 ['Sirius',6.752,-16.716,-1.46,0],['Arcturus',14.261,19.18,-.05,2],['Vega',18.616,38.78,.03,-1],
 ['Capella',5.278,45.998,.08,1],['Rigel',5.242,-8.20,.13,-1],['Procyon',7.655,5.225,.34,1],
 ['Betelgeuse',5.919,7.41,.42,3],['Altair',19.846,8.869,.77,0],['Aldebaran',4.599,16.51,.85,2],
 ['Antares',16.491,-26.43,.96,3],['Spica',13.420,-11.16,.98,-1],['Pollux',7.755,28.03,1.14,2],
 ['Fomalhaut',22.961,-29.62,1.16,0],['Deneb',20.69,45.28,1.25,-1],['Regulus',10.139,11.97,1.35,-1],
 ['Adhara',6.977,-28.97,1.50,-1],['Castor',7.577,31.89,1.58,0],['Bellatrix',5.419,6.35,1.64,-1],
 ['Elnath',5.438,28.61,1.65,-1],['Alnilam',5.603,-1.20,1.69,-1],['Alnitak',5.679,-1.943,1.74,-1],
 ['Mintaka',5.533,-.297,2.23,-1],['Saiph',5.796,-9.67,2.06,-1],['Mirfak',3.405,49.861,1.79,1],
 ['Wezen',7.14,-26.39,1.83,1],['Kaus Australis',18.403,-34.39,1.85,-1],['Menkalinan',5.992,44.95,1.9,0],
 ['Alhena',6.629,16.4,1.93,0],['Alphard',9.46,-8.66,1.98,2],['Hamal',2.119,23.46,2.01,2],
 ['Alpheratz',.14,29.09,2.06,-1],['Mirach',1.162,35.62,2.06,2],['Almach',2.065,42.33,2.1,2],
 ['Algol',3.136,40.96,2.12,-1],['Denebola',11.818,14.57,2.14,0],['Sadr',20.37,40.26,2.23,1],
 ['Gienah',20.77,33.97,2.48,2],['Albireo',19.512,27.96,3.05,2],['Rukh',19.75,45.13,2.87,-1],
 ['Markab',23.079,15.21,2.49,-1],['Scheat',23.063,28.08,2.42,3],['Algenib',.221,15.18,2.84,-1],
 ['Enif',21.736,9.875,2.39,2],['Eltanin',17.94,51.49,2.24,2],['Rastaban',17.507,52.3,2.79,1],
 ['Thuban',14.073,64.38,3.67,0],['Cor Caroli',12.934,38.31,2.88,0],['Alcor',13.42,54.99,3.99,0]
]
export function equatorial(ra,dec){
 const a=ra*PI/12,d=dec*R
 return new T.Vector3(cos(a)*cos(d),sin(d),sin(a)*cos(d))
}
export function skyMatrix(g,out=new T.Matrix3()){
 // Anchor the first afternoon in October. A sidereal day slips by
 // four minutes on Earth. Here the year passes in eight campus days,
 // so the same seasonal drift takes three hours a day. No calendar
 // switch at midnight or through the passage of the seasons.
 const annual=3*(maxday(g)-1+(g.hour-15.78)/24)
 const phi=48.31*R,L=(g.hour+1.697+annual%24)*PI/12
 const C=cos(phi),S=sin(phi),u=cos(L),v=sin(L)
 return out.set(-v,0,u,C*u,S,C*v,S*u,-C,S*v)
}
const maxday=g=>Math.max(1,g.day||1)
export const direction=vector=>({yaw:atan2(vector.x,-vector.z),pitch:atan2(vector.y,hypot(vector.x,vector.z))})
