// Bellwether is fictional. These dates mark the buildings' original uses,
// often long before the club or business painted its name over the door.
const built={
 boathouse:1867,chippy:1871,ferry:1874,lighthouse:1878,lightkeeper:1878,rescue:1879,tuck:1881,market:1883,dive:1885,lifeguard:1887,
 bell:1897,archives:1908,finch:1900,eden:1912,chapel:1894,maple:1899,reef:1909,mill:1896,bush:1904,coops:1907,corral:1911,
 stage:1936,works:1924,mugs:1927,prints:1930,bike:1929,sleeves:1925,discs:1924,bagel:1931,fix:1932,butter:1927,
 kite:1929,pub:1936,flock:1938,spoon:1928,nook:1925,wool:1926,owl:1932,covert:1928,laundry:1931,
 harvey:1956,lark:1959,fm:1958,union:1962,common:1966,gannet:1971,till:1964,geology:1973,arena:1967,press:1974,rec:1963,dugout:1968,
 astro:1975,hut:1956,apples:1958,granite:1938,climber:1968,ranger:1936,ropes:1957,
 glass:2004,botany:2001,orchid:2014,aquatic:2018,pond:1997,field:1999,apiary:2008,gallery:2006,rope:1998,
 stars:2003,summit:2012,shelter:2017,runes:1926,pavilion:1996,retreat:2022,pier:2008
}
const cottages=[1891,1893,1902,1904,1910,1906,1928,1933,1958,1961,1968,1972]
export function constructionYear(b){
 return built[b.id]||cottages[Number(b.id.substring(7))]||1906
}
const roofline={
 bike:'shoulder',sleeves:'parapet',discs:'dentil',bagel:'jerkin',fix:'gallery',butter:'copper',kite:'step',
 pub:'bow',flock:'folded',spoon:'cone',dive:'gallery',ferry:'station',rescue:'beacon',chippy:'wholesale',
 mugs:'coffee',prints:'press',nook:'step',covert:'gallery',laundry:'dentil',wool:'shoulder',owl:'bow',
 lighthouse:'light',works:'factory',chapel:'spire',field:'saw',gallery:'saw',pavilion:'saw',mill:'gambrel',
 glass:'glass',orchid:'glass',stars:'dome',astro:'dome',arena:'rink',market:'gambrel',boathouse:'shed',pier:'saw',
 rope:'folded',apiary:'saw',lifeguard:'beacon',tuck:'hotel',reef:'hotel',bush:'shed'
}
export function lineage(b){
 const year=b.year=constructionYear(b)
 const era=year<1890?0:year<1922?1:year<1956?2:year<1996?3:4
 const form=roofline[b.id]||(b.kind==='house'?'home':era===3?'modern':era===4?'eco':'campus')
 const ribbon=era>=3&&(b.kind==='science'||b.kind==='dorm'||b.kind==='arts'||b.kind==='sports'||b.id==='astro'||b.id==='union'||b.id==='field')
 const stark=ribbon||form==='glass'
 const harbour=era===0
 const shed=['shed','gambrel','wholesale','station','beacon'].includes(form)
 const lumber=b.kind==='house'||b.kind==='barn'||b.kind==='boathouse'
 return {year,era,form,ribbon,stark,harbour,shed,lumber}
}
