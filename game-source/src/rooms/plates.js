// The print shop's 104 cells. 62 venues have their own printed house
// mark. Leave the other 25 names on the street, where they appear in
// stone or enamel, and save three full rows at the same texel density.
export const rows=13,pageHeight=128*rows
const stamps=`
prints bike sleeves bagel fix butter kite pub flock spoon finch eden
harvey lark till works glass botany geology astro rescue tuck maple market
boathouse chippy dive lifeguard orchid aquatic apiary gallery rope field laundry common
gannet nook wool covert owl cottage11 dugout press mill apples coops bush
reef hut corral stars summit ranger climber granite lighthouse lightkeeper runes ropes
retreat pier
`.trim().split(/\s+/)
const names=new Map(stamps.map((s,i)=>[s,i+32]))
export function plate(id){return names.get(id)}
export const bulletin=94
export function cut(n,b){
 if(n<32)return n===15?9:n // The old Loon patch uses the same block.
 if(n<119)return plate(b?.id)
 if(n===123)return 15
 return n-119+(n<123?96:95)
}
