// The physical campus plan is also the address book, the walkers’ route
// graph and the source of the printed map. Coordinates are in metres.
import {circuit} from './circuit.js'
import {floatPlans} from './lake/landings.js'
import {offset,field,shore,polar,mix,rng} from './shore.js'
import {overlook,longBike} from './firstlook.js'
export const start={...overlook,pitch:-.186}
export const places={
 jubilee:'Jubilee Quad',brock:'Pencil Hill',shore:'Tuck Harbour',fens:'The Fens',chemist:'North Campus',
 mounts:'The Shield',cliff:'North Head',orchard:'Pommes Point',steps:'The Switchbacks',pitch:'West Field',low:'Cedar Village'
}
export const school=['hall','library','science','arts','dorm','sports']
export function university(){
 const buildings=[],paths=[],spots=[],lifeSlots=[],patches=[],groveSites=[],docks=[],runs=[]
 const E=Math.PI/2,W=-E,N=Math.PI,S=0
 let district='jubilee'
 // `pad` keeps a building on the level its foundations were graded at
 // when it has since been set back a metre or two from a path.
 function add(id,name,kind,x,z,w,d,rot=0,levels=2,colour,extra={}){
   const b={id,name,kind,x,z,w,d,rot,levels,colour,district,...extra}
   b.doors??=school.includes(kind)?['front','back']:['front']
   buildings.push(b);return b
 }
 function path(id,width,surface,...points){
  const p={id,points,width,surface}
  paths.push(p);return p
 }
 function stone(id,width,...points){return path(id,width,'stone',...points)}
 function ride(id,width,...points){return path(id,width,'asphalt',...points)}
 function dirt(id,...points){return path(id,2.64,'dirt',...points)}
 function spot(id,name,kind,x,z,yaw=0,extra={}){
    const s={id,name,kind,x,z,yaw,district,...extra}
    spots.push(s);return s
 }
 function plot(id,x,z,w,d,surface,y,rot=0,ramp=10){
   const p={id,x,z,w,d,surface,y,rot,ramp}
   patches.push(p);return p
 }
 // The quad frames the face of the clock, with inhabited frontages on
 // three sides. Keep the south end open toward Pencil Hill and the water.
 add('bell','Jubilee Hall','hall',0,-38,42,26,S,3,'#97382d')
 add('archives','Wren Library','library',-46,-4,35,22,E,3,'#265a55')
 add('stage','The Huntsman','arts',46,-5,34,21,W,2,'#9d3525')
 add('mugs','Mugs & Co.','cafe',26,27,13,12,W,2,'#8c2d29')
 add('union','The Union','shop',-29.5,29,18,15,E,2,'#176652')
 add('prints','The Caribou Press','shop',-50,29,16,14,S,2,'#1c3b57')
 add('fm','Radio Loon','arts',48,28,17,14,S,2,'#91332a')
 plot('quad',0,-2,129,108,undefined,18,S,35)
 stone('clockWalk',6,[0,-25],[0,-19],[0,1],[0,14],[0,22],[0,40],[0,47])
 stone('westCloister',4.8,[-30,-60],[-30,-32],[-30,-19],[-30,-4],[-30,14],[-30,17.5])
 stone('eastCloister',4.8,[30,-60],[30,-33],[30,-19],[30,-5],[30,14],[30,17.5])
 stone('libraryWalk',4.2,[-34,-4],[-30,-4],[-20,-4],[-10,-2],[0,1],[10,-2],[20,-5],[30,-5],[35.5,-5])
 stone('ribbon',4.6,[-67,-26],[-35,-26],[-30,-22],[0,-19],[30,-22],[35,-26],[70,-26])
 stone('ribbonSouth',4.2,[-67,16],[-30,16],[-17,16],[0,14],[17,16],[30,16],[69,16])
 stone('coffee',3.6,[-22,29],[-16,29],[0,22],[16,27],[20,27])
 stone('printers',4.6,[-68,40],[-50,40],[-21,41],[0,40],[20,40],[48,40],[69,40])
 dirt('desireWest',[-22,16],[0,1],[20,-19])
 dirt('desireEast',[22,16],[0,1],[-20,-19])
 ride('alumniWay',5.6,[-69,-60],[-67,-19],[-67,16],[-68,40],[-68,78],[-64,107])
 ride('foundry',5.6,[70,-61],[70,-19],[69,16],[69,40],[69,63],[69,92],[69,121])
 ride('deans',5.5,[-69,-60],[-30,-60],[0,-60],[30,-60],[70,-61])
 spot('first','Bellwether Bike Co-op','rack',.59,18.35,1.24,{hero:true})
 spot('clover','Quad Commons','plaza',-11,7)
 spot('bellboard','The Daily Loon','notice',9,-15)
 spot('chalk','The Big Chalk','chalk',18,7)
 // Brightly painted rowhouses, corner shops, dorms and bicycle alleys.
 district='brock'
 const row=[
 ['bike','Rubber Side Down','bike','#a43827'],
 ['sleeves','Second Hand','shop','#1c4b48'],
 ['discs','Side B','shop','#cc7723'],
 ['bagel','Was It Bagels?','bakery','#924232'],
 ['fix','Copy That','shop','#335560'],
 ['butter','Golden Crust','bakery','#244f57'],
 ['kite','Paper Kite','shop','#c75035'],
 ['pub','The Late Fee','pub','#164232'],
 ['flock','Flock & Feather','shop','#a14033'],
 ['spoon','Common Soup','cafe','#286968']]
 // Lots grew around the old printing lane and the hill bend. Keep
 // the club house, laundry cable and the Cyclists' Co-op on the brow.
 // Every corner stays clear of Cedar Lane, Eden Way and the hill
 // crossing; the last shop turns with the street where it bends.
 const frontages=[
    [-13,54,E,2],[13,54,W,3],
    [-13.33,68.05,E+.086,1],[15.23,67.86,W-.114,2],
    [-10.36,85.99,E-.105,3],[16.96,86.46,W-.147,1],
    [-6.45,99.27,E+.107,2],[19.3,99.9,W-.08,3],
    [-2.04,114.2,E+.249,1],[23.44,114.1,W+.09,2]
 ]
 row.forEach(([id,name,kind,col],i)=>{
   const [x,z,rotation,storeys]=frontages[i]
   add(id,name,kind,x,z,11.6,12,rotation,storeys,col)
 })
 stone('highStreet',9,[0,47],[0,54],[.65,69],[2.6,84],[5.85,99],[10.4,114],[15,127],[23,140])
 stone('cedarLane',4.2,[-68,78],[-39,77],[-22,77],[1.5,77],[26,77],[42,77],[69,77])
 add('finch','Finch House','dorm',-43,58,31,18,S,3,'#284439')
 add('eden','Eden Hall','dorm',44,58,31,18,S,3,'#9a4432')
 add('harvey','Harvey House','dorm',-39,93,30,19,N,3,'#344e62')
 add('lark','Lark Hall','dorm',47,97,27,18,N,3,'#703937')
 stone('finchWay',3.2,[-23,42],[-22,58],[-22,77],[-18,97],[-15,112],[-10,128])
 stone('edenWay',3.2,[23,42],[23,55],[26,77],[28,97],[32,112],[36,126])
 ride('hillCross',6,[-64,107],[-44,112],[-15,112],[-7,128],[15,127],[36,126],[69,121],[109,115])
 spot('sprint','Spillway Sprint','race',1.5,47,3.13)
 spot('alumni','Alumni Steps','rack',-61,47)
 spot('slope','The Swoop','ramp',54,135,2.5)
 // North campus
 district='chemist'
 add('till','Tillman Science','science',-44,-95,45,26,E,3,'#436f6c')
 add('works','The Steam Plant','arts',45,-93,42,26,W,2,'#913d28')
 add('glass','Glasshouse','greenhouse',0,-136,39,22,S,1,'#255345')
 add('botany','Herbarium','science',-43,-142,28,20,S,2,'#496d54')
 add('geology','Gneiss Hall','science',46,-142,28,20,S,2,'#616e75')
 add('astro','Star Club','library',89,-149,21,22,S,2,'#234869')
 plot('labs',0,-109,124,96,undefined,18.9,0,28)
 stone('herbs',5,[0,-51],[0,-60],[0,-91],[0,-118],[0,-125])
 stone('steam',3.8,[-31,-95],[0,-91],[32,-93])
 stone('stoneGarden',5,[-86,-121],[-43,-122],[-25,-122],[0,-118],[25,-121],[46,-122],[72,-122],[92,-121],[137,-114])
 stone('kitchenGarden',3,[-25,-122],[-25,-151],[0,-164],[25,-151],[25,-121])
 ride('scienceDrive',5.6,[-69,-60],[-67,-95],[-67,-121],[-67,-156],[-43,-170],[0,-164],[45,-166],[71,-167],[72,-122],[72,-93],[70,-61])
 spot('outcrop','The Specimen Garden','garden',14,-104)
 spot('gardenRack','Glasshouse Cycle Share','rack',-9,-117)
 spot('drop','Gravity Club','race',0,-162)
 // From campus to the inlet, a fast boulevard and wooded shortcuts.
 district='shore'
 ride('spillway',6.4,[23,140],[32,161],[35,184],[45,212],[61,231],[65,256],[67,279],[65,292])
 dirt('tuckCut',[23,140],[15,161],[20,189],[36,225],[55,245],[65,256])
 dirt('jumpLine',[36,126],[54,135],[67,153],[68,176],[58,190],[45,212])
 ride('rimEast',5.5,[69,121],[98,143],[132,156],[154,180],[166,202],[170,225],[155,268],[141,306],[147,353],[164,379],[180,384])
 stone('station',5,[45,212],[71,211],[99,214],[124,220],[154,226],[170,225])
 ride('rimWest',5.2,[-64,107],[-54,149],[-65,184],[-64,217],[-46,238],[-10,251],[14,262],[17,293],[8,330],[-24,362],[-35,390],[-37.17,406.81])
 stone('westLink',4,[-46,238],[-19,222],[7,216],[26,212],[45,212])
 stone('fisher',5.8,[14,262],[35,262],[65,256],[92,260],[117,265],[155,268])
 stone('wharf',6,[17,293],[29,289],[46,285],[67,279],[90,286],[115,293],[141,306])
 add('rescue','Lake Rescue','barn',51,164,15,12,W,1,'#ad4327')
 add('tuck','Tuck House','dorm',94,186,34,22,S,3,'#185e63')
 add('maple','Maple Shed','cafe',16,232,15,10,N,1,'#9f4728')
 add('market','Saturday Market','barn',90,236,29,19,S,1,'#762818',{doors:['front','back','right','left']})
 add('ferry','Tuck Ferry Terminal','shop',46.7,272.3,20,12,S,1,'#24536d',{doors:['front','back']})
 add('boathouse','Borrow a Boat','boathouse',88,273,21,12,S,1,'#8f342a',{doors:['front','back']})
 add('chippy','Off The Hook','shop',28,275,11,11,S,2,'#176057')
 add('dive','The Common Loon','pub',123,245,25,16,S,2,'#822928')
 add('lifeguard','Beach Hut','shop',142,196,13,12,E,1,'#276372')
 plot('harbour',68,269,90,22,undefined,1.88,0,17)
 plot('bazaar',90,238,35,28,'stone',3.94,0,11)
 spot('harbourRack','Harbour Wheels','rack',69,283)
 spot('boats','The Paddle Club','canoe',84,309,3.07)
 spot('catch','Horseshoe Pier','fish',45,344,2.95)
 spot('lido','Cold Plunge Club','plunge',64,335,2.7)
 spot('supper','Lunch on the Rocks','picnic',24,311,2.6)
 spot('liner','Island Ferry','ferry',45,325)
 // Docks are actual solid timber decks, ramps to shore and gaps for water.
 docks.push([65,281,7,61],[45,293,5,56],[84,283,5,35],[43,312,46,5],[35,294,54,5],[63,333,12,6],[80,310,9,6])
 docks.push(...floatPlans)

 // East headland gardens and working marsh. Trails stop at the water's
 // edge. A physical wooden deck continues to each boarding position.
 district='fens'
 add('orchid','Orchid Room','greenhouse',104,-29,20,16,W,1,'#1e705a')
 add('aquatic','Fisheries Lab','science',158,-47,34,22,S,2,'#265f70')
 add('pond','Wetlands Cabin','house',305.4,-17.8,12,12,S,1,'#186354',{pad:[304,-17]})
 add('apiary','Pollinator House','barn',225,-90,16,12,S,1,'#bc6a31')
 add('gallery','Open Air Studio','arts',144,44,31,18,W,2,'#843437')
 add('chapel','The Hush','library',209,54,19,15,N,1,'#654743')
 add('rope','Knot Club','barn',348,66,20,15,N,1,'#792729')
 add('field','Outpost Eight','boathouse',446.9,148,26,18,W,2,'#294457',{pad:[446,148]})
 ride('lakeshorePath',5.1,[70,-61],[93,-62],[121,-39],[153,-26],[192,-16],[228,-25],[262,-16],[306,3],[361,6],[391,16],[417,42],[414,87],[423,124],[424,149],[415,190],[397,262],[367,293])
 stone('willow',4.2,[69,16],[95,14],[125,19],[167,21],[209,29],[251,25],[277,7],[306,3])
 stone('pathArts',4.5,[69,40],[93,47],[124,45],[134,44])
 dirt('studioCross',[125,19],[124,45],[118,72],[109,115],[149,116],[180,104],[188,66],[193,45],[209,29],[192,-16],[201,-51],[225,-76])
 ride('apiaryPath',4.4,[137,-114],[167,-96],[200,-77],[225,-76],[262,-58],[278,-39],[306,3])
 dirt('gardenPath',[348,56],[348,35],[361,6],[381,-26],[404,-42],[428,-47],[476,-61],[513,-85])
 dirt('ferns',[209,29],[287,50],[348,35],[417,42])
 spot('bee','Pumpkin Patch','garden',236,-66)
 spot('garden','Field Gardens','garden',127,-92)
 spot('artists','Seated Class','rack',123,56)
 spot('eastern','The Big Knots','ropes',329,58)
 spot('stone','East Beach','skip',474.5,122,1.69)
 // Common rooms and kitchens line a sloping residential crescent.
 district='low'
 add('laundry','Sock Exchange','shop',-91,22,16,14,E,2,'#6e352c')
 add('common','Pine Common','dorm',-98,-14,34,22,E,3,'#1e5266')
 add('gannet','Gannet Lodge','dorm',-101,-70,36,23,E,3,'#9a472b')
 add('nook','Nook Books','shop',-94,57,14,10,E,2,'#26564c')
 add('wool','Camp Supply','shop',-95,78,16,12,E,2,'#744032')
 add('covert','The Covert','pub',-147,105,24,17,E,2,'#163941')
 add('owl','Owl & Birch','cafe',-109,147,19,14,S,2,'#74362e')
 const homes=['Gull','Stone','Poplar','Cedar','Tern','Stag','Pine','Juniper','Pike','Wye','Swift','Loon']
 // The first houses cluster above the old east-west mill track.
 // Later groups grew around two yards. Their porches face each other
 // across the garden commons rather than lining up with a survey grid.
 const lots=[
   [-166.4,-66.8,1.20,2,'#9a4030'],[-132,-81.4,-.97,2,'#31564b'],
   [-161.3,-33.05,.11,1,'#345276'],[-129,-59.6,-1.85,2,'#b85f36'],
   [-171.7,-9.3,1.57,2,'#5c664a'],[-129.2,-20.7,-1.85,1,'#993d33'],
   [-166.4,12.3,2.39,1,'#277076'],[-116.7,17.6,-1.17,2,'#735044'],
   [-163.8,34.4,1.31,2,'#a6572a'],[-130.5,34.4,-1.89,1,'#366052'],
   [-160.8,72.7,2.41,2,'#823639'],[-117.8,67.8,-1.28,2,'#335675']
 ]
 lots.forEach(([x,z,rot,levels,tint],i)=>{
   add('cottage'+i,homes[i]+' House','house',x,z,14+i%3,13,rot,levels,tint,i===3?{pad:[-128,-59.6]}:{})
 })
 stone('circle',4.84,[-144,-121],[-146,-86],[-149,-75],[-147,-60],[-145,-46],
    [-142,-35],[-145,-25],[-152,-17],[-155,-9],[-153,-1],[-147,10],[-144,20],
    [-145,34],[-143,49],[-141,59],[-134,72],[-118,92],[-122,118],[-109,133],[-88,132],[-64,107])
 stone('mill',4,[-67,-39],[-79,-40],[-99,-40],[-118,-46],[-145,-46],[-184,-46])
 stone('exchange',4,[-67,40],[-93,40],[-108,41],[-121,49],[-141,49],[-193,49])
 dirt('pineCut',[-155,-9],[-147,-2],[-125,0],[-102,8],[-67,16])
 ride('cedarDrive',5.4,[-144,-121],[-105,-118],[-86,-121],[-67,-121])
 ride('lowerDrive',4.8,[-193,49],[-181,90],[-177,114],[-164,156],[-128,166],[-91,169],[-65,184])
 dirt('houses',[-109,133],[-122,137],[-123,149],[-128,166],[-127,209],[-155,246])
 spot('cedarShare','House Bikes','rack',-98,99)
 // Sport and recreation grounds. Pitches stay flat and clear.
 district='pitch'
 add('arena','The Barn','sports',-227,-23,56,36,E,2,'#892d3d')
 add('rec','Change Rooms','house',-207,105,19,12,E,1,'#237461')
 add('dugout','Concession Nine','shop',-299,28,14,12,W,1,'#8f3326')
 add('press','The Press Box','arts',-321,-86,19,14,W,2,'#4b5c6c')
 plot('football',-269,72,114,69,'grass',14,0,16)
 plot('basketball',-219,-103,35,22,'asphalt',21.2,0,9)
 plot('court',-260,-104,35,22,'asphalt',21.2,0,9)
 plot('diamond',-373,-10,68,78,'dirt',13.4,0,24)
 ride('team',6,[-193,49],[-191,19],[-191,-23],[-184,-46],[-182,-83],[-185,-115],[-192,-148])
 ride('club',4.6,[-191,19],[-227,21],[-260,21],[-287,15],[-321,20],[-342,35],[-350,77],[-329,123],[-273,132],[-217,132],[-177,114])
 ride('eastEnd',4.6,[-331,32],[-321,-15],[-319,-60],[-291,-73],[-268,-76],[-225,-76],[-182,-83],[-146,-86])
 dirt('upperField',[-144,-121],[-185,-115],[-207,-124],[-241,-124],[-277,-124],[-319,-106],[-343,-90],[-369,-88])
 spot('foul','Backboard Club','hoops',-219,-93)
 spot('serve','North Court','tennis',-261,-96)
 spot('rouge','Third & Loon','football',-280,100,0)
 spot('net','Three Post Challenge','soccer',-218,72,-E)
 spot('home','Centre Field','baseball',-352,16)
 spot('pitchShare','Varsity Wheels','rack',-199,-23)
 // Rural edge, community orchards and swimming holes.
 district='orchard'
 spot('disc1','Cider Press Disc Golf · 1','disc',-223,153,-2.1067)
 spot('disc2','Cider Press Disc Golf · 2','disc',-262,172.8,-1.9387)
 spot('disc3','Cider Press Disc Golf · 3','disc',-317,202,1.4565)
 add('mill','Cider Works','barn',-192,212,27,18,S,2,'#88442a')
 add('apples','Over Easy','cafe',-228,246,21,14,N,1,'#962e2a')
 add('coops','The Hen House','house',-179,279,16,13,N,1,'#8c482e')
 add('bush','Sugar Shack','barn',-343.6,234.2,22,15,S,1,'#90362b',{pad:[-344,234]})
 add('reef','Loon Lake Lodge','dorm',-414,342,27,16,E,2,'#377067')
 add('hut','Bathers Union','boathouse',-291,455,19,15,S,1,'#bf533b')
 add('corral','The Woodshop','barn',-170,400.1,19,15,W,1,'#aa5142',{pad:[-169,401]})
 plot('appleFair',-261,229,48,40,'grass',11.6,0,16)
 ride('orchard',5.6,[-177,114],[-164,156],[-159,190],[-155,246],[-169,256],[-228,229],[-276,257],[-349,264],[-383,304],[-386,353],[-357,407],[-317,440],[-311,470])
 dirt('orchardCut',[-217,132],[-217,168],[-225,195],[-228,229],[-210,239],[-208,257],[-202,299],[-190,337],[-192,401],[-223,433],[-275,473],[-311,470])
 dirt('corral',[-226,132],[-276,157],[-344,202],[-363,239],[-349,264],[-321,313],[-289,326],[-229,346],[-190,337],[-143,342],[-119,326],[-92,318],[-63,341],[-24,362])
 dirt('woods',[-321,313],[-344,384],[-341,408],[-317,440])
 spot('apple','The Great Windfall','fruit',-252,236)
 spot('rackApple','Pomme Bikes','rack',-214,239)
 spot('beach','Bathers Beach','skip',-304,546,3.39)
 // North cliff and the long switchbacks. Unmarked natural downhill cuts.
 district='mounts'
 add('stars','MacLeod Observatory','science',-314,-298,23,20,S,2,'#56877e')
 add('summit','The Last Kettle','cafe',-280,-283,15,11,W,1,'#6d2920')
 add('ranger','Park Office','house',-176,-192,14,12,S,1,'#8d542d')
 add('climber','Belay Hut','house',-352,-364,13,11,N,1,'#266765')
 add('granite','The Great Split','barn',-89,-328,24,16,E,1,'#436966')
 plot('plateau',-303,-295,54,21,'grass',59,0,27)
 ride('baseline',5.1,[-192,-148],[-160,-173],[-115,-180],[-68,-191],[-43,-170])
 ride('survey',4.4,[-160,-173],[-195,-178],[-245,-169],[-302,-149],[-351,-149],[-385,-174],[-382,-212],[-358,-235],[-322,-251],[-281,-252],[-248,-246],[-228,-230],[-218,-212],[-200,-204],[-174,-211],[-160,-247],[-161,-288],[-180,-335],[-213,-370],[-249,-358],[-257,-332],[-239,-295],[-249,-274],[-277,-262],[-308,-270],[-314,-278])
 dirt('downhill',[-314,-278],[-333,-251],[-304,-222],[-277,-213],[-240,-174],[-192,-148])
 dirt('descent',[-314,-278],[-292,-274],[-267,-270],[-243,-319],[-205,-331],[-191,-338],[-142,-346],[-64,-348],[-3,-301],[0,-246])
 dirt('cliffTop',[-314,-278],[-332,-281],[-344,-303],[-369,-351],[-370,-375],[-352,-376],[-331,-398],[-292,-410],[-263,-407],[-213,-370])
 spot('timer','Loose Leaf Descent','race',-311,-277,2.98)
 spot('baselineBike','Overlook Wheels','rack',-305,-280)
 spot('arrival','The Old Slide','rack',longBike.x,longBike.z,longBike.yaw)
 dirt('schoolSlide',[-244,-199],[-249,-203],[-254,-210],[-258,-220],[-260,-229],[-262,-237],[-269,-249.5])
 spot('ropeWay','A Long Way Down','climb',-361,-346)
 district='cliff'
 add('lighthouse','North Light','lighthouse',45,-530,12,12,S,3,'#aa2c26')
 add('lightkeeper','Fog Watch','house',24,-502,15,12,E,1,'#266664')
 add('shelter','The Hide','house',238,-398,13,12,W,1,'#3d5e48')
 add('runes','Cabin 13','house',320,-237,11,10,S,1,'#6b3938')
 add('ropes','Timber Camp','barn',172,-195,17,12,W,1,'#772e2b')
 ride('north',5,[0,-164],[-9,-211],[0,-246],[43,-281],[100,-292],[133,-275],[152,-240],[145,-205],[146,-151],[137,-114])
 dirt('light',[43,-281],[51,-311],[40,-358],[8,-398],[11,-442],[40,-473],[45,-504],[45,-520])
 dirt('shoreBirds',[100,-292],[147,-345],[195,-386],[226,-406],[246,-411],[263,-403],[285,-362],[297,-306],[308,-254],[305,-215],[247,-165],[200,-128],[167,-96])
 dirt('timber',[145,-205],[168,-179],[213,-170],[247,-165],[316,-141],[374,-120],[419,-88],[428,-47])
 spot('lightShare','Beacon Bikes','rack',45,-514)
 spot('owlWatch','Night Owls','watch',224,-401)
 // Southeast headland
 district='steps'
 add('pavilion','The Bandstand','arts',286,213,25,18,S,1,'#1c6155')
 add('retreat','Wind & Wool','house',319,300,15,14,W,1,'#b34d3a')
 add('pier','Gull Club','boathouse',244,412,21,13,S,1,'#72322b')
 ride('theBend',5.2,[170,225],[219,218],[263,237],[286,237],[325,245],[350,267],[367,293],[355,334],[329,363],[292,394],[273,418],[244,437],[210,416],[180,384])
 dirt('steps',[263,237],[273,264],[303,300],[299,350],[292,394])
 dirt('eastCut',[180,104],[200,154],[219,218],[201,257],[172,316],[147,353])
 dirt('hillCut',[329,363],[276,341],[251,313],[239,276],[219,218])
 spot('gig','Sound Check','music',286,228)
 spot('bowl','The Big Lawn','kite',322,225)
 spot('eastRack','Loon Wheels','rack',284,232)
 spot('eastFloat','Skipper School','fish',247,455)
 const redChairs=[
 ['sunset','The Long Goodbye',-489,324,4.48],['keeper','Fog Signal',22,-549,-.3],
 ['islet','Halfway Home',159,367,4.17],['high','Dean’s List',-337,-277,2.32],
 ['appleSeat','Under the Apples',-247,199,2.95],['eastSeat','First Light',466,132,1.61],
 ['breakwater','Small Hours',9,365,1.99],['quadSeat','Class Dismissed',-21,10,1.18]
 ]
 for(const [id,name,x,z,yaw] of redChairs)spot(id,name,'chair',x,z,yaw)
 dirt('sounderPath',[149,-473],[155,-472],[160,-467],[165,-462])
 dirt('ledgePath',[-169,-433],[-163,-425],[-163,-421],[-170,-417],[-183,-416],[-191,-417],[-203,-410])
 dirt('combPath',[320,-190],[314,-189],[307,-182],[299,-180],[291,-175])
 dirt('sawyerPath',[-407,96],[-407,92.5])
 const loop=circuit()
 ride('islandLoop',4.2,...loop)
 const link=(point,id)=>{
   let near,dist=Infinity
   for(const [x,z] of loop){const d=(x-point[0])**2+(z-point[1])**2;if(d<dist){dist=d;near=[x,z]}}
   // Keep the forest path high and east of the Lodge's north wall.
   if(id==='connector1')dirt(id,point,[-394,341],[-399,330],[-404,324],[-413,317],[-426,310],near)
   else if(dist>36)dirt(id,point,near)
 }
 for(const [i,p] of [[-350,77],[-386,353],[-311,470],[45,-504],[226,-406],[-369,-88],[-331,-398],[417,42],[367,293],[244,437],[424,149],[513,-85],[-213,-370],[-352,-376],[476,-61]].entries())link(p,'connector'+i)
 const specimen=(x,z,kind,scale)=>groveSites.push({x,z,kind,scale,seed:1513+groveSites.length*337})
 groveSites.push({kind:'maple',x:-7.37,z:10,scale:1.21,seed:8901,colour:0xf6a126},{kind:'maple',x:7.44,z:10,scale:1.01,seed:9907,colour:0xc73321})
 for(const s of [-1,1]){
   for(let i=0;i<3;i++)specimen(s*(i===0?16:11.8),[-10,3.5,12.2][i],'maple',[1.22,1.12,.9][i])
   for(let i=0;i<3;i++)specimen(s*25,[-12,0,9][i],i%2?'maple':'birch',1.03)
   for(let i=0;i<4;i++)specimen(s*25,[-54,-44,-34,-26][i],i%2?'maple':'birch',1.1)
   for(let i=0;i<4;i++)specimen(s*61,[-52,-31,0,26][i],'maple',1.21)
 }
 for(let i=0;i<8;i++)specimen(-54-i*3,219+i*13,i%3?'pine':'maple',1.22)
 // Wind-combed red pine and one old sugar maple framing the point.
 groveSites.push({kind:'maple',x:-233.4,z:-203.86,scale:.88,seed:31518,colour:0xe8461c},
  {kind:'pine',x:-240.9,z:-187.8,scale:.854,seed:20472,colour:0x28604e},
  {kind:'birch',x:-245.3,z:-190.8,scale:.59,seed:8171,colour:0xfeca41})
 return {buildings,paths,spots,lifeSlots,patches,docks,groveSites,runs}
}
