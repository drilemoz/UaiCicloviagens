export const fmt=(n:number,max=1)=>n.toLocaleString('pt-BR',{maximumFractionDigits:max})
export const kg=(g:number)=>fmt(g/1000,3)+' kg'
export {editableNumber} from '../domain/primitives.mjs'
