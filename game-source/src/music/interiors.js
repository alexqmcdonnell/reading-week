import {releaseBench} from '../college/fabric.js'
import {stock,room} from './carpentry.js'
import {booth} from './booth.js'
import {pavilion} from './stage.js'
export function studios(g,fm,stage,pulse){
 const mats=stock(g)
 const station=room(g,fm.b,mats,'Radio Loon')
 booth(station)
 station.finalize()
 const band=room(g,stage.b,mats,'Boardwalk Chorus')
 pavilion(band)
 band.finalize()
 releaseBench()
 return {update(){station.update(pulse);band.update(pulse)}}
}
