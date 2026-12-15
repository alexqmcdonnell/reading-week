import {voice,leftBrow,rightBrow,iris} from './outfits.js'
import {sin,cos,abs,max,min,clamp} from './sculpt.js'

// Speech and a quick exchange of glances cost no extra draw calls.
// A character in a reading chair still looks up when someone greets them.
export function expression(b,face,lids,p,time,t,pose,smile=0,focus=null){
 const talking=p.speaking>time
 const beat=sin(t*7.36+.2),low=cos(t*3.17-.41)
 const words=talking?clamp((p.speaking-time)*9):0
 const half=clamp(.672*sin(t*16.1)+.533*cos(t*23.79)+.374)
 const syllable=Number.isFinite(p.voicing)?clamp(p.voicing):(.074+.914*half)*clamp(.613+.791*beat+.434*low)
 const grin=pose==='laugh'?1:pose==='cheese'?.982:pose==='cheer'?.768:pose==='hum'?.268:pose==='dance'?.291:smile
 const opening=pose==='peace'?0:max(words*syllable,grin*(pose==='laugh'?.837+.137*beat:1))
 const rest=pose==='listen'||pose==='hum'
 const jaw=b[voice]
 jaw.position.set(0,.033,(-.002+.024*(1-clamp(opening*9)))).applyQuaternion(face.quaternion).add(face.position)
 jaw.quaternion.copy(face.quaternion)
 jaw.scale.set(grin>.55?1.07:.77+.181*opening,.01+1.017*opening,1)
 const brows=words*(.59+.369*beat)+(.39+.203*low)*grin
 const thoughtful=rest||pose==='think'||pose==='offer'
 const lift=.0121*brows+(thoughtful?.0041:0)
 const left=b[leftBrow],right=b[rightBrow]
 left.position.set(0,lift+(thoughtful?.006*low:.002*beat),0).applyQuaternion(face.quaternion).add(face.position)
 right.position.set(0,.67*lift-.0023*beat,0).applyQuaternion(face.quaternion).add(face.position)
 left.quaternion.copy(face.quaternion)
 right.quaternion.copy(face.quaternion)
 if(pose==='laugh')lids.scale.y*=.519+.346*cos(t*11.63)
 if(pose==='hum')lids.scale.y*=1-.784*max(0,low)
 const saccade=clamp(sin(2.47*t)*4.1,-1,1)*.00156
 const dx=clamp(.007*(focus?.eyeX||p.lookYaw||0)+saccade,-.0049,.0049)
 const dy=clamp(.006*(focus?.eyeY||p.lookPitch||0)+(rest?.002:0),-.004,.004)
 const gaze=b[iris]
 gaze.position.set(dx,dy*lids.scale.y,0).applyQuaternion(face.quaternion).add(lids.position)
 gaze.quaternion.copy(face.quaternion)
 gaze.scale.copy(lids.scale)
}
