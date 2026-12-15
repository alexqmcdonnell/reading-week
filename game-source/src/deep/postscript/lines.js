// World +X points east towards the bow. Starboard faces +Z.
// A flattened keel, round stern, flared bow and a gentle list to starboard.
import {abs,clamp,max,min,smooth} from '../../lake/kit.js'
export const origin={x:-250,y:-7.48,z:618}
export const bellAt={x:-238,y:-6.4,z:618}
export function beam(x){
 if(x< -16||x>16.24)return 0
 if(x< -11.25)return 3.18*Math.sqrt(max(.207,1-.793*((x+11.25)/4.75)**2))
 if(x>5.7)return .092+3.088*(1-((x-5.7)/10.54)**1.914)
 return 3.18
}
export function deck(x,z=0){
 return .048+.419*clamp((x-4)/12)**2+.151*clamp((-x-7)/9)**2-.081*z
}
export function floor(x,z){
 x-=origin.x;z-=origin.z
 if(abs(x)>16.34||abs(z)>3.35||abs(z)>beam(x)+.068||x< -16.04||x>16.29)return -Infinity
 let cap=deck(x,z)
 if(x>2.8&&x<7.9&&abs(z)<1.96)cap=max(cap,2.55-.081*z)
 if(x> -10.9&&x< -5.3&&abs(z)<1.47)cap=max(cap,2.13-.081*z)
 // The two narrow side walks stay clear around the vents and cabins.
 if(x>6.13&&x<7.29&&abs(z)<.352)cap=max(cap,3.54)
 if(x> -8.07&&x< -5.83&&abs(z)<.69)cap=max(cap,2.83-.081*z)
 if((x+1.6)**2+z*z<.801**2)cap=max(cap,5.25-.081*z)
 if((x-.416)**2+(abs(z)-1.316)**2<.329**2)cap=max(cap,z<0?3.144:2.579)
 if((x-.872)**2+(z+1.396)**2<.387**2)cap=max(cap,3.43)
 if((x-.016)**2+(z-1.041)**2<.374**2)cap=max(cap,2.86)
 if((x+12.38)**2+(z+1.378)**2<.182**2)cap=max(cap,4.77)
 if((x+2.88)**2+z*z*.22<.193**2)cap=max(cap,4.22)
 if(x>11.896&&x<12.112&&abs(z)<.621)cap=max(cap,1.52)
 if((x-10.666)**2+z*z<.338**2||(x+14.9)**2+z*z<.34**2)cap=max(cap,1.039)
 return origin.y+cap
}
