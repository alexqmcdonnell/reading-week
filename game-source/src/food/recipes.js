// Counter games are built around moves a cook would show a friend,
// a café's weekly tradition or a house game you could ask to join.
import {steam} from './steam.js'
import {supper} from './supper.js'
import {batch} from './batch.js'
import {crokinole} from './board.js'
import {shortbread} from './shortbread.js'
import {divide} from './divide.js'
import {pollinate} from './clover.js'

export function counter(context){
 const {g,s,k,round,emit}=context
 switch(k){
 case 'crokinole':return crokinole(round,s.building,emit)
 case 'clover':return pollinate(round)
 case 'shortbread':return shortbread(round,!!g.friends?.is?.('maddie'),emit)
 case 'apple':return divide(round,emit)
 case 'coffee':return steam(context)
 case 'soup':case 'syrup':case 'cider':return batch(context)
 default:return supper(context)
 }
}
