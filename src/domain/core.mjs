import { quantityToKg, calculateMaterialValue, calculateRequiredQuantity } from '../legacy/recycling.js'
export { calculateRequiredQuantity }
export const VERSION='0.1.0-alpha.3'
export const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100)
export const day=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export const id=()=>globalThis.crypto.randomUUID()
export function number(raw, decimals=2){
 let s=String(raw??'').trim(); if(!s)throw Error('Informe um valor.')
 if(s.includes(',')){if(!/^\d+(?:\.\d{3})*(?:,\d+)?$/.test(s))throw Error('Número inválido.');s=s.replaceAll('.','').replace(',','.')}
 else if(/^\d{1,3}(?:\.\d{3})+$/.test(s)&&decimals!==3)s=s.replaceAll('.','')
 if(!new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`).test(s))throw Error('Número inválido ou casas decimais em excesso.')
 const n=Number(s); if(!Number.isFinite(n)||n>1e7)throw Error('Valor fora do limite.');return n
}
export const cents=raw=>Math.round(number(raw)*100)
export function positive(n){if(!Number.isFinite(n)||n<=0)throw Error('O valor deve ser maior que zero.');return n}
export function fresh(){return {schema:1,settings:{daily:2000,dark:false},ledger:[],materials:[],collections:[],sales:[],budget:[],purchases:[],fuels:[],routes:[],bike:[],gear:[],energy:[]}}
export function addLedger(s,{kind,amount,label,source='',date=day(),key=id()}){
 if(!['income','expense'].includes(kind)||!Number.isSafeInteger(amount)||amount<=0||!label.trim())throw Error('Lançamento inválido.')
 if(s.ledger.some(x=>x.id===key||(source&&x.source===source)))throw Error('Lançamento já registrado.')
 s.ledger.push({id:key,kind,amount,label:label.trim(),source,date})
}
export function summary(s,date=day()){
 const balance=s.ledger.reduce((a,x)=>a+(x.kind==='income'?x.amount:-x.amount),0)
 const today=k=>s.ledger.filter(x=>x.kind===k&&x.date===date).reduce((a,x)=>a+x.amount,0)
 const grams=s.collections.reduce((a,x)=>a+x.grams,0)-s.sales.reduce((a,x)=>a+x.grams,0)
 return {balance,income:today('income'),expense:today('expense'),grams,days:s.settings.daily>0?Math.max(0,balance)/s.settings.daily:null}
}
export function stock(s,material){return s.collections.filter(x=>x.material===material).reduce((a,x)=>a+x.grams,0)-s.sales.filter(x=>x.material===material).reduce((a,x)=>a+x.grams,0)}
export function collect(s,materialId,qty,key=id()){
 const m=s.materials.find(x=>x.id===materialId);if(!m)throw Error('Cadastre um material primeiro.');positive(qty)
 if(m.unitType==='units'&&!Number.isInteger(qty))throw Error('Informe unidades inteiras.')
 const grams=positive(Math.round(quantityToKg(m,qty)*1000));if(s.collections.some(x=>x.id===key))throw Error('Coleta duplicada.')
 s.collections.push({id:key,material:materialId,qty,grams,date:day(),estimated:Math.round(calculateMaterialValue(m,qty)*100)})
}
export function sell(s,materialId,grams,received,key=id()){
 if(!Number.isInteger(grams)||grams<=0||grams>stock(s,materialId))throw Error('Peso maior que o estoque ou inválido.')
 if(!Number.isSafeInteger(received)||received<=0)throw Error('Valor recebido inválido.')
 const m=s.materials.find(x=>x.id===materialId);if(!m)throw Error('Material não encontrado.')
 if(s.sales.some(x=>x.id===key))throw Error('Venda duplicada.')
 addLedger(s,{kind:'income',amount:received,label:`Venda: ${m.name}`,source:`sale:${key}`})
 s.sales.push({id:key,material:materialId,grams,received,date:day()})
}
export function monthly(x){return x.period==='weekly'?Math.round(x.amount*52/12):x.period==='annual'?Math.round(x.amount/12):x.amount}
export function budgetTotal(s){return s.budget.reduce((a,x)=>a+(x.kind==='income'?monthly(x):-monthly(x)),0)}
export function purchaseTotal(x){return Math.round(x.qty*x.unit)}
export function buy(s,key,actual){const x=s.purchases.find(x=>x.id===key);if(!x||x.done)throw Error('Compra já concluída ou inexistente.');addLedger(s,{kind:'expense',amount:actual,label:`Compra: ${x.name}`,source:`purchase:${key}`});x.done=true;x.actual=actual}
export function fuelCompare(g,e,ge,ee,d){[g,e,ge,ee].forEach(positive);if(!Number.isFinite(d)||d<0)throw Error('Distância inválida.');return {gas:g/ge*d,ethanol:e/ee*d,threshold:g*ee/ge}}
export function fuelCost(s,x,amount){addLedger(s,{kind:'expense',amount,label:`Combustível: ${x.name}`,source:`fuel:${x.id}`});s.fuels.push(x)}
const lists=['ledger','materials','collections','sales','budget','purchases','fuels','routes','bike','gear','energy']
const integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min&&x<=1e12
const str=x=>typeof x==='string'&&x.length>0&&x.length<=300
const dated=x=>typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)
export function validate(s){
 if(!s||s.schema!==1||!s.settings||!integer(s.settings.daily)||typeof s.settings.dark!=='boolean')throw Error('Backup incompatível.')
 for(const l of lists){if(!Array.isArray(s[l])||s[l].length>20000||s[l].some(x=>!x||!str(x.id))||new Set(s[l].map(x=>x.id)).size!==s[l].length)throw Error('Registros inválidos: '+l)}
 const sources=s.ledger.filter(x=>x.source).map(x=>x.source)
 if(new Set(sources).size!==sources.length||s.ledger.some(x=>!['income','expense'].includes(x.kind)||!integer(x.amount,1)||!str(x.label)||!dated(x)||typeof x.source!=='string'))throw Error('Financeiro inválido.')
 if(s.materials.some(x=>!str(x.name)||!['kg','units'].includes(x.unitType)||!Number.isFinite(x.pricePerKg)||x.pricePerKg<0||!integer(x.unitsPerKg,1)))throw Error('Materiais inválidos.')
 if(s.collections.some(x=>!s.materials.some(m=>m.id===x.material)||!integer(x.grams,1)||!dated(x)||!integer(x.estimated)))throw Error('Coletas inválidas.')
 if(s.sales.some(x=>!s.materials.some(m=>m.id===x.material)||!integer(x.grams,1)||!integer(x.received,1)||!dated(x)||!s.ledger.some(y=>y.source===`sale:${x.id}`&&y.kind==='income'&&y.amount===x.received))||s.materials.some(x=>stock(s,x.id)<0))throw Error('Vendas inválidas.')
 if(s.budget.some(x=>!str(x.name)||!integer(x.amount,1)||!['income','expense'].includes(x.kind)||!['monthly','weekly','annual'].includes(x.period)))throw Error('Orçamento inválido.')
 if(s.purchases.some(x=>!str(x.name)||!str(x.list)||!Number.isFinite(x.qty)||x.qty<=0||!integer(x.unit)||typeof x.done!=='boolean'||(x.done&&(!integer(x.actual,1)||!s.ledger.some(y=>y.source===`purchase:${x.id}`&&y.kind==='expense'&&y.amount===x.actual)))))throw Error('Compras inválidas.')
 if(s.fuels.some(x=>!str(x.name)||!integer(x.amount,1)||!dated(x)||!s.ledger.some(y=>y.source===`fuel:${x.id}`&&y.kind==='expense'&&y.amount===x.amount)))throw Error('Combustíveis inválidos.')
 for(const l of ['routes','bike','gear','energy'])if(s[l].some(x=>!str(x.name)||typeof x.note!=='string'||!Number.isFinite(x.value)||x.value<0||!dated(x)))throw Error('Registro inválido: '+l)
 if(JSON.stringify(s).length>800000)throw Error('Base excede limite desta versão; exporte um backup.')
 return s
}
