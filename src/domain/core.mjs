import { quantityToKg, calculateMaterialValue, calculateRequiredQuantity } from '../legacy/recycling.js'
export { calculateRequiredQuantity }
import {validateResources,recordSupply} from './resources.mjs'
import {validateTracks,trackMeters,finishTrack} from './tracks.mjs'
import {validateLegacyImports} from './legacy-import.mjs'
import {validateJournal} from './journal.mjs'
import {day,id,str,integer,validDate,dated,positive} from './primitives.mjs'
export {VERSION,money,day,id,number,cents,positive,editableNumber} from './primitives.mjs'
import {validBudget,budgetReport} from './budget.mjs'
export {budgetPeriods,budgetBuckets,monthDays,monthly,saveBudget,budgetReport,budgetTotal,budgetProjection} from './budget.mjs'
export function fresh(){return {schema:14,settings:{gearLimits:{},campDaily:{gas:0,ethanol:0},daily:2000,dark:false,budgetReserve:0,budgetWorkDays:22},accounts:[{id:"main",name:"Carteira principal",opening:0,reserve:false}],transfers:[],bills:[],ledger:[],materials:[],buyers:[],priceHistory:[],recyclingGoals:[],collections:[],sales:[],budget:[],purchases:[],shoppingLists:[],catalog:[],shoppingPrices:[],fuels:[],campFuel:[],trips:[],stages:[],routes:[],bike:[],bikeReadings:[],bikeParts:[],bikeServices:[],gear:[],gearItems:[],energy:[],energyDevices:[],supplies:[],supplyMoves:[],journal:[],purchaseLinks:[],corrections:[],tracks:[],legacyImports:[]}}
export function addLedger(s,{kind,amount,label,source='',date=day(),key=id(),account='main',category='Outros'}){
 if(!s.accounts.some(x=>x.id===account)||!validDate(date)||!str(category)||!['income','expense'].includes(kind)||!Number.isSafeInteger(amount)||amount<=0||!label.trim())throw Error('Lançamento inválido.')
 if(s.ledger.some(x=>x.id===key||(source&&x.source===source)))throw Error('Lançamento já registrado.')
 s.ledger.push({id:key,kind,amount,label:label.trim(),source,date,account,category})
}
export function summary(s,date=day()){
 const balances=accountBalances(s);const balance=s.accounts.filter(x=>!x.reserve).reduce((a,x)=>a+balances.get(x.id),0);const reserve=s.accounts.filter(x=>x.reserve).reduce((a,x)=>a+balances.get(x.id),0)
 const today=k=>s.ledger.filter(x=>x.kind===k&&x.date===date).reduce((a,x)=>a+x.amount,0)
 const grams=s.collections.reduce((a,x)=>a+x.grams,0)-s.sales.reduce((a,x)=>a+x.grams,0)
 return {balance,reserve,total:balance+reserve,income:today('income'),expense:today('expense'),grams,days:s.settings.daily>0?Math.max(0,balance)/s.settings.daily:null}
}
export function stock(s,material){return s.collections.filter(x=>x.material===material).reduce((a,x)=>a+x.grams,0)-s.sales.filter(x=>x.material===material).reduce((a,x)=>a+x.grams,0)}
export function collect(s,materialId,qty,key=id(),date=day()){
 const m=s.materials.find(x=>x.id===materialId);if(!m)throw Error('Cadastre um material primeiro.');if(!validDate(date))throw Error('Data inválida.');positive(qty)
 if(m.unitType==='units'&&!Number.isInteger(qty))throw Error('Informe unidades inteiras.')
 const grams=positive(Math.round(quantityToKg(m,qty)*1000));if(s.collections.some(x=>x.id===key))throw Error('Coleta duplicada.')
 s.collections.push({id:key,material:materialId,qty,grams,date,estimated:Math.round(calculateMaterialValue(m,qty)*100)})
}
export function sell(s,materialId,grams,received,key=id(),account="main",{buyer="",goal="",date=day()}={}){
 if(!validDate(date)||buyer&&!s.buyers.some(x=>x.id===buyer)||goal&&!s.recyclingGoals.some(x=>x.id===goal&&x.material===materialId))throw Error("Comprador, meta ou data inválida.");
 if(!Number.isInteger(grams)||grams<=0||grams>stock(s,materialId))throw Error('Peso maior que o estoque ou inválido.')
 if(!Number.isSafeInteger(received)||received<=0)throw Error('Valor recebido inválido.')
 const m=s.materials.find(x=>x.id===materialId);if(!m)throw Error('Material não encontrado.')
 if(s.sales.some(x=>x.id===key))throw Error('Venda duplicada.')
 addLedger(s,{kind:'income',amount:received,label:`Venda: ${m.name}`,source:`sale:${key}`,account,date,category:"Reciclagem"})
 s.sales.push({id:key,material:materialId,grams,received,date,buyer,goal})
}
export const shoppingUnits=['un','kg','L','pacote','cartucho']
export function purchaseTotal(x){return Math.round(x.qty*x.unit)}
const norm=x=>x.trim().toLocaleLowerCase('pt-BR')
const optionalText=x=>typeof x==='string'&&x.length<=300
const qtyOk=x=>Number.isFinite(x)&&x>0&&x<=1e7&&Math.abs(x*1000-Math.round(x*1000))<1e-5
export function saveShoppingList(s,{key=id(),name,budget=0,market=''}){
 name=String(name).trim();market=String(market).trim();if(!str(name)||!integer(budget)||!optionalText(market)||s.shoppingLists.some(x=>x.id!==key&&norm(x.name)===norm(name)))throw Error('Lista inválida ou duplicada.')
 const old=s.shoppingLists.find(x=>x.id===key);if(old){for(const p of s.purchases)if(p.list===old.name)p.list=name;Object.assign(old,{name,budget,market})}else s.shoppingLists.push({id:key,name,budget,market})
}
export function saveCatalog(s,{key=id(),name,category='Outros',measure='un',unit=0,target=null,barcode='',favorite=false}){
 name=String(name).trim();barcode=String(barcode).trim();const old=s.catalog.find(x=>x.id===key)
 if(!str(name)||!str(category)||!shoppingUnits.includes(measure)||!integer(unit)||(target!==null&&!integer(target,1))||!optionalText(barcode)||typeof favorite!=='boolean'||s.catalog.some(x=>x.id!==key&&(norm(x.name)===norm(name)&&x.measure===measure||barcode&&x.barcode===barcode)))throw Error('Produto inválido ou duplicado.')
 if(old&&old.measure!==measure&&(s.purchases.some(x=>x.product===key)||s.shoppingPrices.some(x=>x.product===key)))throw Error('Unidade com histórico não pode ser alterada. Cadastre outra variante.')
 const row={id:key,name,category,measure,unit,target,barcode,favorite};if(old)Object.assign(old,row);else s.catalog.push(row)
}
export function savePurchase(s,{key=id(),name,list,qty,unit,measure='un',category='Outros',product='',market=''}){
 name=String(name).trim();market=String(market).trim();const old=s.purchases.find(x=>x.id===key),p=s.catalog.find(x=>x.id===product)
 if(old?.done||!str(name)||!s.shoppingLists.some(x=>x.name===list)||!qtyOk(qty)||!integer(unit)||!integer(purchaseTotal({qty,unit}))||!shoppingUnits.includes(measure)||!str(category)||!optionalText(market)||product&&(!p||p.measure!==measure))throw Error('Item de compra inválido ou concluído.')
 const row={id:key,name,list,qty,unit,measure,category,product,market,done:false};if(old)Object.assign(old,row);else s.purchases.push(row)
}
export function recordShoppingPrice(s,{key=id(),product,unit,market='',date=day(),purchase=''}){
 market=String(market).trim();const p=s.catalog.find(x=>x.id===product);if(!p||!integer(unit,1)||!optionalText(market)||!validDate(date)||s.shoppingPrices.some(x=>x.id===key||purchase&&x.purchase===purchase))throw Error('Preço inválido ou duplicado.')
 s.shoppingPrices.push({id:key,product,unit,measure:p.measure,market,date,purchase})
 // Keep the catalog reference price editable; observations are immutable.
}
export function buy(s,key,actual,account='main',{qty,date=day(),market}={}){
 const x=s.purchases.find(x=>x.id===key);if(!x||x.done)throw Error('Compra já concluída ou inexistente.');qty=qty??x.qty;market=String(market??x.market??'').trim();const unit=Math.round(actual/qty)
 if(!qtyOk(qty)||!integer(actual,1)||!validDate(date)||!optionalText(market)||!integer(unit)||x.product&&s.shoppingPrices.some(y=>y.purchase===key))throw Error('Compra inválida.')
 addLedger(s,{kind:'expense',amount:actual,label:('Compra: '+x.name).slice(0,300),source:`purchase:${key}`,account,category:x.category??'Compras',date});x.done=true;x.actual=actual;x.actualQty=qty;x.market=market;x.date=date
 if(x.product&&unit>0)recordShoppingPrice(s,{product:x.product,unit,market,date,purchase:key})
}
export function shoppingSummary(s,list){const rows=s.purchases.filter(x=>!list||x.list===list),pending=rows.filter(x=>!x.done).reduce((a,x)=>a+purchaseTotal(x),0),spent=rows.filter(x=>x.done).reduce((a,x)=>a+x.actual,0),budget=s.shoppingLists.find(x=>x.name===list)?.budget??0;return {pending,spent,total:pending+spent,budget,remaining:budget?budget-pending-spent:null}}
export function shoppingComparison(s,product){const latest=new Map();for(const x of s.shoppingPrices.filter(x=>x.product===product&&x.market)){const k=norm(x.market);if(!latest.has(k)||latest.get(k).date<=x.date)latest.set(k,x)}return [...latest.values()].sort((a,b)=>a.unit-b.unit)}
export function fuelCompare(g,e,ge,ee,d){[g,e,ge,ee].forEach(positive);if(!Number.isFinite(d)||d<0)throw Error('Distância inválida.');return {gas:g/ge*d,ethanol:e/ee*d,threshold:g*ee/ge}}
export function fuelCost(s,x,amount,account="main"){addLedger(s,{kind:'expense',amount,label:`Combustível: ${x.name}`,source:`fuel:${x.id}`,date:x.date,account,category:"Combustíveis"});s.fuels.push(x)}
// Quantities are integer grams (gas) or millilitres (ethanol). No inferred density.
export const campTypes={gas:{name:'Gás de fogareiro',unit:'g',priceUnit:'kg'},ethanol:{name:'Álcool / etanol',unit:'mL',priceUnit:'L'}}
function validCampRow(x){return Object.hasOwn(campTypes,x.type)&&['stock','purchase','use'].includes(x.kind)&&integer(x.qty,1)&&dated(x)&&optionalText(x.note)&&integer(x.amount)&& (x.kind==='purchase'?x.amount>0:x.amount===0)}
function orderedCamp(rows){return [...rows].sort((a,b)=>a.date.localeCompare(b.date))}
function campBalance(rows){let total=0;for(const x of orderedCamp(rows)){total+=x.kind==='use'?-x.qty:x.qty;if(!integer(total))throw Error('Consumo maior que o estoque disponível na data.')}return total}
export function setCampDaily(s,type,qty){if(!Object.hasOwn(campTypes,type)||!integer(qty))throw Error('Consumo diário inválido.');s.settings.campDaily[type]=qty}
export function recordCampFuel(s,{key=id(),type,kind,qty,amount=0,date=day(),note='',account='main'}){
 const x={id:key,type,kind,qty,amount,date,note:String(note).trim()};if(!str(key)||!validCampRow(x)||s.campFuel.some(y=>y.id===key)||s.fuels.some(y=>y.id===key))throw Error('Movimento de combustível inválido ou duplicado.');
 campBalance([...s.campFuel.filter(y=>y.type===type),x]);
 if(kind==='purchase')fuelCost(s,{id:key,name:campTypes[type].name,amount,date},amount,account);
 s.campFuel.push(x)
}
export function campReport(s,type,date=day()){
 if(!Object.hasOwn(campTypes,type)||!validDate(date))throw Error('Combustível ou data inválida.');
 const rows=orderedCamp(s.campFuel.filter(x=>x.type===type&&x.date<=date)),stock=campBalance(rows),daily=s.settings.campDaily[type];
 const start=new Date(date+'T00:00:00Z');start.setUTCDate(start.getUTCDate()-6);const recent=rows.filter(x=>x.kind==='use'&&x.date>=start.toISOString().slice(0,10));
 const paid=rows.map(x=>({...x,amount:x.kind==='purchase'?x.amount:linkedPurchaseAmount(s,'fuel',x.id)})).filter(x=>x.amount>0);
 const used7=recent.reduce((a,x)=>a+x.qty,0),last=paid.at(-1),unitPrice=last?last.amount/last.qty*1000:null;
 return {stock,daily,used7,average7:used7/7,days:daily?stock/daily:null,unitPrice,dailyCost:daily&&last?Math.round(last.amount/last.qty*daily):null,priceDate:last?.date??null,spent:paid.filter(x=>x.date.startsWith(date.slice(0,7)+'-')).reduce((a,x)=>a+x.amount,0)}
}
const lists=['accounts','transfers','bills','ledger','materials','buyers','priceHistory','recyclingGoals','collections','sales','budget','purchases','shoppingLists','catalog','shoppingPrices','fuels','campFuel','trips','stages','routes','bike','bikeReadings','bikeParts','bikeServices','gear','gearItems','energy','energyDevices','supplies','supplyMoves','journal','purchaseLinks','corrections','tracks','legacyImports']
// Upgrade only genuine schema-1 snapshots; preserve all historical IDs and amounts.
export function migrate(s){
 if(s?.schema===1){
  if(!Array.isArray(s.ledger))throw Error('Backup antigo inválido.')
  s={...s,schema:2,accounts:fresh().accounts,transfers:[],bills:[],ledger:s.ledger.map(x=>({...x,account:'main',category:'Outros'}))}
 }
 if(s?.schema===2)s={...s,schema:3,buyers:[],priceHistory:[],recyclingGoals:[],sales:Array.isArray(s.sales)?s.sales.map(x=>({...x,buyer:'',goal:''})):s.sales}
 if(s?.schema===3)s={...s,schema:4,settings:{...s.settings,budgetReserve:0,budgetWorkDays:22},budget:Array.isArray(s.budget)?s.budget.map(x=>({...x,category:'Outros',bucket:'cash',deduction:0,times:1})):s.budget}
 if(s?.schema===4){const purchases=Array.isArray(s.purchases)?s.purchases.map(x=>({...x,measure:'un',category:'Compras',product:'',market:'',...(x.done?{actualQty:null,date:s.ledger?.find(y=>y.source==='purchase:'+x.id)?.date}: {})})):s.purchases;s={...s,schema:5,purchases,shoppingLists:Array.isArray(purchases)?[...new Set(purchases.map(x=>x.list))].map((name,i)=>({id:'legacy-list-'+i,name,budget:0,market:''})):[],catalog:[],shoppingPrices:[]}}
 if(s?.schema===5)s={...s,schema:6,settings:{...s.settings,campDaily:{gas:0,ethanol:0}},campFuel:[]}
 if(s?.schema===6)s={...s,schema:7,trips:[],stages:[]}
 if(s?.schema===7)s={...s,schema:8,bikeReadings:[],bikeParts:[],bikeServices:[]}
 if(s?.schema===8)s={...s,schema:9,settings:{...s.settings,gearLimits:{}},gearItems:[]}
 if(s?.schema===9)s={...s,schema:10,energyDevices:[],supplies:[],supplyMoves:[]}
 if(s?.schema===10)s={...s,schema:11,journal:[],purchaseLinks:[]}
 if(s?.schema===11)s={...s,schema:12,corrections:[]}
 if(s?.schema===12)s={...s,schema:13,tracks:[],legacyImports:[]}
 if(s?.schema===13)s={...s,schema:14,journal:Array.isArray(s.journal)?s.journal.map(x=>({...x,photo:x.photo??''})):s.journal}
 return s
}
export function accountBalances(s){
 const balances=new Map(s.accounts.map(x=>[x.id,x.opening]));const inc=(key,delta)=>{if(!balances.has(key))throw Error('Carteira inexistente.');const n=balances.get(key)+delta;if(!Number.isSafeInteger(n))throw Error('Saldo fora do limite.');balances.set(key,n)}
 for(const x of s.ledger)inc(x.account,x.kind==='income'?x.amount:-x.amount)
 for(const x of s.transfers){inc(x.from,-x.amount);inc(x.to,x.amount)}
 return balances
}
export function addAccount(s,{name,opening=0,reserve=false,key=id()}){
 name=String(name).trim();if(!str(name)||name.length>50||!Number.isSafeInteger(opening)||!integer(Math.abs(opening))||typeof reserve!=='boolean'||s.accounts.some(x=>x.id===key||x.name.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR')))throw Error('Carteira inválida ou duplicada.')
 s.accounts.push({id:key,name,opening,reserve})
}
export function transfer(s,{from,to,amount,date=day(),note='',key=id()}){
 const balances=accountBalances(s);if(from===to||!balances.has(from)||!balances.has(to)||!integer(amount,1)||!validDate(date)||s.transfers.some(x=>x.id===key))throw Error('Transferência inválida ou duplicada.')
 if(balances.get(from)<amount)throw Error('Saldo insuficiente na carteira de origem.')
 s.transfers.push({id:key,from,to,amount,date,note:String(note).slice(0,300)})
}
export function addBill(s,{name,amount,due,category='Outros',key=id()}){
 name=String(name).trim();if(!str(name)||!integer(amount,1)||!validDate(due)||!str(category)||s.bills.some(x=>x.id===key))throw Error('Conta inválida ou duplicada.')
 s.bills.push({id:key,name,amount,due,category,paid:false})
}
export function payBill(s,key,account='main',date=day()){
 const b=s.bills.find(x=>x.id===key);if(!b||b.paid)throw Error('Conta inexistente ou já paga.')
 addLedger(s,{kind:'expense',amount:b.amount,label:('Conta: '+b.name).slice(0,300),source:'bill:'+key,account,category:b.category,date});b.paid=true
}
export function financeReport(s,month=day().slice(0,7)){
 const entries=s.ledger.filter(x=>x.date.slice(0,7)===month);const income=entries.filter(x=>x.kind==='income').reduce((a,x)=>a+x.amount,0);const expense=entries.filter(x=>x.kind==='expense').reduce((a,x)=>a+x.amount,0)
 const categories=new Map();for(const x of entries.filter(x=>x.kind==='expense'))categories.set(x.category,(categories.get(x.category)||0)+x.amount)
 const pending=s.bills.filter(x=>!x.paid);return {income,expense,net:income-expense,categories:[...categories].sort((a,b)=>b[1]-a[1]),pending:pending.reduce((a,x)=>a+x.amount,0),overdue:pending.filter(x=>x.due<day()).reduce((a,x)=>a+x.amount,0)}
}

// Recycling: historical weights and estimated values are never recalculated.
export function saveMaterial(s,{key=id(),name,unitType,unitsPerKg=1,pricePerKg,date=day()}){
 name=String(name).trim();if(!str(name)||!['kg','units'].includes(unitType)||!integer(unitsPerKg,1)||!Number.isFinite(pricePerKg)||pricePerKg<0||pricePerKg>1e7||!validDate(date))throw Error('Material inválido.')
 const old=s.materials.find(x=>x.id===key),changed=!old||old.pricePerKg!==pricePerKg;const value={id:key,name,unitType,unitsPerKg:unitType==='kg'?1:unitsPerKg,pricePerKg};
 if(old){if(changed&&!s.priceHistory.some(x=>x.material===key))s.priceHistory.push({id:id(),material:key,pricePerKg:old.pricePerKg,date:null,previous:true});Object.assign(old,value)}else s.materials.push(value)
 if(changed)s.priceHistory.push({id:id(),material:key,pricePerKg,date,previous:false})
}
export function saveBuyer(s,{key=id(),name,location='',contact=''}){
 name=String(name).trim();location=String(location).trim();contact=String(contact).trim();if(!str(name)||location.length>300||contact.length>300)throw Error('Comprador inválido.')
 const old=s.buyers.find(x=>x.id===key),value={id:key,name,location,contact};if(old)Object.assign(old,value);else s.buyers.push(value)
}
export function saveRecyclingGoal(s,{key=id(),name,material,target,date=day()}){
 name=String(name).trim();if(!str(name)||!integer(target,1)||!validDate(date)||!s.materials.some(x=>x.id===material))throw Error('Meta inválida.')
 const old=s.recyclingGoals.find(x=>x.id===key);if(old&&old.material!==material&&s.sales.some(x=>x.goal===key))throw Error('Meta com vendas vinculadas não pode trocar de material.')
 const value={id:key,name,material,target,date:old?.date??date};if(old)Object.assign(old,value);else s.recyclingGoals.push(value)
}
export function goalStatus(s,goal){
 const earned=s.sales.filter(x=>x.goal===goal.id).reduce((a,x)=>a+x.received,0),remaining=Math.max(0,goal.target-earned),m=s.materials.find(x=>x.id===goal.material);
 return {earned,remaining,progress:Math.min(1,earned/goal.target),required:m?.pricePerKg>0?calculateRequiredQuantity(m,remaining/100):null}
}
export function recyclingReport(s,month=day().slice(0,7)){
 const sales=s.sales.filter(x=>x.date.startsWith(month+'-')),collections=s.collections.filter(x=>x.date.startsWith(month+'-'));
 const received=sales.reduce((a,x)=>a+x.received,0),sold=sales.reduce((a,x)=>a+x.grams,0),collected=collections.reduce((a,x)=>a+x.grams,0);
 const materials=s.materials.map(m=>{const rows=sales.filter(x=>x.material===m.id),grams=rows.reduce((a,x)=>a+x.grams,0),amount=rows.reduce((a,x)=>a+x.received,0);return {id:m.id,name:m.name,grams,amount,average:grams?amount/grams*1000:null}})
 return {received,sold,collected,estimatedStock:s.materials.reduce((a,m)=>a+Math.round(stock(s,m.id)*m.pricePerKg/10),0),materials}
}

// Trip estimates are independent of the financial ledger. Distances in meters, costs in cents.
const tripValid=x=>str(x.name)&&integer(x.daily)&&integer(x.pace,1)&&x.pace<=1000000&&(!x.start?x.start==='':validDate(x.start))&&optionalText(x.note)
const stageValid=x=>str(x.trip)&&str(x.from)&&str(x.to)&&integer(x.distance)&&x.distance<=10000000&&integer(x.days)&&x.days<=365&&integer(x.extra)&&optionalText(x.note)&&['planned','done'].includes(x.status)&&(x.status==='done'?validDate(x.completed):x.completed==='')&&(x.distance>0||x.days>0)
export function saveTrip(s,{key=id(),name,start='',pace,daily,note=''}){
 const row={id:key,name:String(name??'').trim(),start,pace,daily,note:String(note).trim()};if(!str(key)||!tripValid(row))throw Error('Viagem inválida. Confira o ritmo e o orçamento.');const i=s.trips.findIndex(x=>x.id===key);if(i<0)s.trips.push(row);else s.trips[i]=row
}
export function saveStage(s,{key=id(),trip,from,to,distance,days=0,extra=0,note=''}){
 const i=s.stages.findIndex(x=>x.id===key),old=s.stages[i];if(old?.status==='done')throw Error('Reabra a etapa concluída antes de editar.');if(old&&old.trip!==trip)throw Error('Não é possível mover a etapa para outra viagem.');const row={id:key,trip,from:String(from??'').trim(),to:String(to??'').trim(),distance,days,extra,note:String(note).trim(),status:'planned',completed:''};if(!str(key)||!s.trips.some(x=>x.id===trip)||!stageValid(row))throw Error('Etapa inválida. Informe distância ou dias de parada.');if(i<0)s.stages.push(row);else s.stages[i]=row
}
export function moveStage(s,key,delta){if(![-1,1].includes(delta))throw Error('Movimento inválido.');const i=s.stages.findIndex(x=>x.id===key);if(i<0)throw Error('Etapa inexistente.');const same=s.stages.map((x,j)=>({x,j})).filter(v=>v.x.trip===s.stages[i].trip);const next=same[same.findIndex(v=>v.j===i)+delta];if(next)[s.stages[i],s.stages[next.j]]=[s.stages[next.j],s.stages[i]]}
export function completeStage(s,key,done,date=day()){const x=s.stages.find(x=>x.id===key);if(!x||typeof done!=='boolean'||done&&!validDate(date))throw Error('Etapa ou data inválida.');x.status=done?'done':'planned';x.completed=done?date:''}
export function deleteTrip(s,key){if(s.tracks.some(t=>t.trip===key))throw Error('Viagem vinculada a trajetos GPS.');if(s.stages.some(x=>x.trip===key))throw Error('Exclua as etapas antes de excluir a viagem.');s.trips=s.trips.filter(x=>x.id!==key)}
export function tripReport(s,key){const trip=s.trips.find(x=>x.id===key);if(!trip)return null;let distance=0,days=0,cost=0,doneDistance=0,remainingCost=0,remainingDays=0,doneCount=0;const stages=s.stages.filter(x=>x.trip===key).map(x=>{const duration=x.days||Math.ceil(x.distance/trip.pace),estimate=duration*trip.daily+x.extra;distance+=x.distance;days+=duration;cost+=estimate;if(x.status==='done'){doneDistance+=x.distance;doneCount++}else{remainingCost+=estimate;remainingDays+=duration}return {...x,duration,estimate}});if(![distance,days,cost,remainingCost].every(Number.isSafeInteger))throw Error('Planejamento fora do limite.');let arrival=null;if(trip.start&&days){const d=new Date(trip.start+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days-1);if(Number.isFinite(+d)&&d.getUTCFullYear()<=9999)arrival=d.toISOString().slice(0,10)}return {distance,days,cost,doneDistance,remainingCost,remainingDays,doneCount,stages,arrival,gap:Math.max(0,remainingCost-Math.max(0,summary(s).balance))}}

// Bicycle: manually measured cumulative odometer, never inferred from planned routes.
const bikeReadingValid=x=>integer(x.meters)&&dated(x)&&optionalText(x.note)
const componentValid=x=>str(x.name)&&integer(x.installedMeters)&&validDate(x.installedDate)&&integer(x.intervalMeters)&&integer(x.intervalDays)&&x.intervalDays<=36500&&optionalText(x.note)
const serviceValid=x=>str(x.component)&&['review','replace'].includes(x.kind)&&integer(x.meters)&&dated(x)&&integer(x.amount)&&typeof x.charged==='boolean'&&(!x.charged||x.amount>0)&&optionalText(x.note)
const dateOrder=(a,b)=>a.date.localeCompare(b.date)||a.meters-b.meters
export function bikeOdometer(s){return Math.max(0,...s.bikeReadings.map(x=>x.meters))}
function checkBikeTimeline(s){const rows=[...s.bikeReadings,...s.bikeParts.map(x=>({date:x.installedDate,meters:x.installedMeters})),...s.bikeServices].sort(dateOrder);for(let i=1;i<rows.length;i++)if(rows[i].meters<rows[i-1].meters)throw Error('Quilometragem incompatível com a ordem das datas.');if(rows.some(x=>x.meters>bikeOdometer(s)))throw Error('Registre primeiro a leitura do hodômetro.')}
export function addBikeReading(s,{key=id(),meters,date=day(),note=''}){const row={id:key,meters,date,note:String(note).trim()};if(!str(key)||!bikeReadingValid(row)||s.bikeReadings.some(x=>x.id===key))throw Error('Leitura inválida ou duplicada.');checkBikeTimeline({...s,bikeReadings:[...s.bikeReadings,row]});s.bikeReadings.push(row)}
export function saveBikePart(s,{key=id(),name,installedMeters,installedDate=day(),intervalMeters=0,intervalDays=0,note=''}){const old=s.bikeParts.find(x=>x.id===key);const row={id:key,name:String(name??'').trim(),installedMeters,installedDate,intervalMeters,intervalDays,note:String(note).trim()};if(!str(key)||!componentValid(row)||row.installedMeters>bikeOdometer(s))throw Error('Componente inválido. Confira a leitura e os intervalos.');if(old&&s.bikeServices.some(x=>x.component===key)&&(old.installedMeters!==installedMeters||old.installedDate!==installedDate))throw Error('Instalação com histórico não pode ser alterada.');const parts=[...s.bikeParts.filter(x=>x.id!==key),row];checkBikeTimeline({...s,bikeParts:parts});if(old)Object.assign(old,row);else s.bikeParts.push(row)}
export function recordBikeService(s,{key=id(),component,kind='review',meters,date=day(),amount=0,charged=false,account='main',note=''}){const part=s.bikeParts.find(x=>x.id===component);const row={id:key,component,kind,meters,date,amount,charged,note:String(note).trim()};if(!str(key)||!part||!serviceValid(row)||date<part.installedDate||meters<part.installedMeters||meters>bikeOdometer(s)||s.bikeServices.some(x=>x.id===key))throw Error('Manutenção inválida. Confira componente, data e quilometragem.');checkBikeTimeline({...s,bikeServices:[...s.bikeServices,row]});if(charged)addLedger(s,{kind:'expense',amount,label:'Manutenção: '+part.name,source:'bike-service:'+key,account,date,category:'Manutenção'});s.bikeServices.push(row)}
export function deleteBikePart(s,key){if(s.bikeServices.some(x=>x.component===key))throw Error('Componente com histórico não pode ser excluído.');s.bikeParts=s.bikeParts.filter(x=>x.id!==key)}
export function bikeReport(s,date=day()){if(!validDate(date))throw Error('Data inválida.');const meters=bikeOdometer(s);const parts=s.bikeParts.map(p=>{const last=s.bikeServices.filter(x=>x.component===p.id).sort(dateOrder).at(-1);const since=last?.meters??p.installedMeters,baseDate=last?.date??p.installedDate;const elapsed=Math.max(0,Math.floor((Date.parse(date)-Date.parse(baseDate))/86400000));const remainingMeters=p.intervalMeters?p.intervalMeters-(meters-since):null,remainingDays=p.intervalDays?p.intervalDays-elapsed:null;const due=(remainingMeters!==null&&remainingMeters<=0)||(remainingDays!==null&&remainingDays<=0);return {...p,last,usedMeters:meters-since,remainingMeters,remainingDays,due}});return {meters,parts,due:parts.filter(x=>x.due).length,cost:s.bikeServices.reduce((a,x)=>a+x.amount,0),charged:s.bikeServices.filter(x=>x.charged).reduce((a,x)=>a+x.amount,0)}}

export const gearLocations={unassigned:'Sem local definido',front:'Cesta dianteira',rear:'Bagageiro traseiro',frame:'Quadro',backpack:'Mochila',other:'Outro'}
export const gearCategories=['Acampamento','Alimentação','Água','Ferramentas','Vestuário','Eletrônicos','Higiene','Segurança','Documentos','Outros']
const gearValid=x=>str(x.name)&&gearCategories.includes(x.category)&&Object.hasOwn(gearLocations,x.location)&&integer(x.qty,1)&&x.qty<=10000&&integer(x.packed)&&x.packed<=x.qty&&(x.grams===null||integer(x.grams)&&x.grams<=10000000)&&optionalText(x.note)&&dated(x)
export function saveGear(s,{key=id(),name,category='Outros',location='unassigned',qty=1,packed=0,grams=null,note='',date=day()}){
 const row={id:key,name:String(name??'').trim(),category,location,qty,packed,grams,note:String(note).trim(),date};if(!str(key)||!gearValid(row))throw Error('Equipamento inválido. Confira quantidades, peso e local.');const i=s.gearItems.findIndex(x=>x.id===key);if(i<0)s.gearItems.push(row);else s.gearItems[i]=row
}
export function setGearPacked(s,key,packed){const x=s.gearItems.find(x=>x.id===key);if(!x||!integer(packed)||packed>x.qty)throw Error('Quantidade embalada inválida.');x.packed=packed}
export function resetGearChecklist(s){for(const x of s.gearItems)x.packed=0}
export function setGearLimit(s,location,grams){if(!Object.hasOwn(gearLocations,location)||location==='unassigned'||!integer(grams)||grams>100000000)throw Error('Limite de carga inválido.');if(grams===0)delete s.settings.gearLimits[location];else s.settings.gearLimits[location]=grams}
export function gearReport(s){
 const groups=Object.keys(gearLocations).map(location=>{const rows=s.gearItems.filter(x=>x.location===location);const planned=rows.reduce((a,x)=>a+(x.grams??0)*x.qty,0),packed=rows.reduce((a,x)=>a+(x.grams??0)*x.packed,0),unknown=rows.reduce((a,x)=>a+(x.grams===null?x.qty:0),0),unknownPacked=rows.reduce((a,x)=>a+(x.grams===null?x.packed:0),0),limit=s.settings.gearLimits[location]??null;return {location,planned,packed,unknown,unknownPacked,limit,overPlanned:limit!==null&&planned>limit,overPacked:limit!==null&&packed>limit}});
 const sum=key=>groups.reduce((a,x)=>a+x[key],0);const units=s.gearItems.reduce((a,x)=>a+x.qty,0),packedUnits=s.gearItems.reduce((a,x)=>a+x.packed,0);return {groups,planned:sum('planned'),packed:sum('packed'),unknown:sum('unknown'),unknownPacked:sum('unknownPacked'),units,packedUnits,complete:s.gearItems.filter(x=>x.qty===x.packed).length,items:s.gearItems.length,unassigned:s.gearItems.filter(x=>x.location==='unassigned').length}
}

export function validate(s){
 s=migrate(s);
 if(!s||s.schema!==14||!s.settings||!integer(s.settings.daily)||typeof s.settings.dark!=='boolean'||!integer(s.settings.budgetReserve)||!integer(s.settings.budgetWorkDays)||s.settings.budgetWorkDays>31)throw Error('Backup incompatível.')
 for(const l of lists){if(!Array.isArray(s[l])||s[l].length>20000||s[l].some(x=>!x||!str(x.id))||new Set(s[l].map(x=>x.id)).size!==s[l].length)throw Error('Registros inválidos: '+l)}
 if(!s.accounts.some(x=>x.id==='main'&&!x.reserve)||s.accounts.some(x=>!str(x.name)||x.name.length>50||!Number.isSafeInteger(x.opening)||!integer(Math.abs(x.opening))||typeof x.reserve!=='boolean')||new Set(s.accounts.map(x=>x.name.toLocaleLowerCase('pt-BR'))).size!==s.accounts.length)throw Error('Carteiras inválidas.')
 const accounts=new Set(s.accounts.map(x=>x.id));
 if(s.transfers.some(x=>!accounts.has(x.from)||!accounts.has(x.to)||x.from===x.to||!integer(x.amount,1)||!dated(x)||typeof x.note!=='string'))throw Error('Transferências inválidas.')
 const sources=s.ledger.filter(x=>x.source).map(x=>x.source)
 if(new Set(sources).size!==sources.length||s.ledger.some(x=>!['income','expense'].includes(x.kind)||!integer(x.amount,1)||!str(x.label)||!dated(x)||typeof x.source!=='string'||!accounts.has(x.account)||!str(x.category)))throw Error('Financeiro inválido.')
 if(s.bills.some(x=>!str(x.name)||!integer(x.amount,1)||!validDate(x.due)||!str(x.category)||typeof x.paid!=='boolean'||(x.paid?!s.ledger.some(y=>y.source==='bill:'+x.id&&y.kind==='expense'&&y.amount===x.amount):s.ledger.some(y=>y.source==='bill:'+x.id)))||s.ledger.some(x=>x.source.startsWith('bill:')&&!s.bills.some(b=>b.paid&&x.source==='bill:'+b.id)))throw Error('Contas inválidas.')
 accountBalances(s)
 if(s.materials.some(x=>!str(x.name)||!['kg','units'].includes(x.unitType)||!Number.isFinite(x.pricePerKg)||x.pricePerKg<0||!integer(x.unitsPerKg,1)))throw Error('Materiais inválidos.')
 const materialIds=new Set(s.materials.map(x=>x.id)),buyerIds=new Set(s.buyers.map(x=>x.id)),goals=new Map(s.recyclingGoals.map(x=>[x.id,x]));
 if(s.buyers.some(x=>!str(x.name)||typeof x.location!=='string'||x.location.length>300||typeof x.contact!=='string'||x.contact.length>300))throw Error('Compradores inválidos.')
 if(s.priceHistory.some(x=>!materialIds.has(x.material)||!Number.isFinite(x.pricePerKg)||x.pricePerKg<0||typeof x.previous!=='boolean'||(x.previous?x.date!==null:!dated(x))))throw Error('Histórico de preços inválido.')
 if(s.recyclingGoals.some(x=>!str(x.name)||!materialIds.has(x.material)||!integer(x.target,1)||!dated(x)))throw Error('Metas inválidas.')
 if(s.sales.some(x=>typeof x.buyer!=='string'&&x.buyer!==undefined||x.buyer&&!buyerIds.has(x.buyer)||typeof x.goal!=='string'&&x.goal!==undefined||x.goal&&goals.get(x.goal)?.material!==x.material))throw Error('Vínculo de venda inválido.')
 if(s.collections.some(x=>!s.materials.some(m=>m.id===x.material)||!integer(x.grams,1)||!dated(x)||!integer(x.estimated)))throw Error('Coletas inválidas.')
 if(s.sales.some(x=>!s.materials.some(m=>m.id===x.material)||!integer(x.grams,1)||!integer(x.received,1)||!dated(x)||!s.ledger.some(y=>y.source===`sale:${x.id}`&&y.kind==='income'&&y.amount===x.received))||s.materials.some(x=>stock(s,x.id)<0)||s.ledger.some(x=>x.source.startsWith('sale:')&&!s.sales.some(y=>x.source==='sale:'+y.id)))throw Error('Vendas inválidas.')
 if(s.budget.some(x=>!validBudget(x)))throw Error('Orçamento inválido.');budgetReport(s)
 if(s.shoppingLists.some(x=>!str(x.name)||!integer(x.budget)||!optionalText(x.market)))throw Error('Listas inválidas.')
 if(s.catalog.some(x=>!str(x.name)||!str(x.category)||!shoppingUnits.includes(x.measure)||!integer(x.unit)||(x.target!==null&&!integer(x.target,1))||!optionalText(x.barcode)||typeof x.favorite!=='boolean'))throw Error('Catálogo inválido.')
 const catalog=new Map(s.catalog.map(x=>[x.id,x]));const purchaseIds=new Map(s.purchases.map(x=>[x.id,x]));const listNames=new Set(s.shoppingLists.map(x=>x.name));const purchasesBySource=new Map(s.ledger.filter(x=>x.source.startsWith('purchase:')).map(x=>[x.source.slice(9),x]));
 if(s.purchases.some(x=>!str(x.name)||!listNames.has(x.list)||!qtyOk(x.qty)||!integer(x.unit)||!integer(purchaseTotal(x))||!shoppingUnits.includes(x.measure)||!str(x.category)||typeof x.product!=='string'||x.product&&catalog.get(x.product)?.measure!==x.measure||!optionalText(x.market)||typeof x.done!=='boolean'||(x.done?(!integer(x.actual,1)||!dated(x)||x.actualQty!==null&&!qtyOk(x.actualQty)||purchasesBySource.get(x.id)?.kind!=='expense'||purchasesBySource.get(x.id)?.amount!==x.actual||purchasesBySource.get(x.id)?.date!==x.date):purchasesBySource.has(x.id)))||[...purchasesBySource.keys()].some(k=>!purchaseIds.get(k)?.done))throw Error('Compras inválidas.')
 if(s.shoppingPrices.some(x=>!catalog.has(x.product)||catalog.get(x.product).measure!==x.measure||!integer(x.unit,1)||!optionalText(x.market)||!dated(x)||typeof x.purchase!=='string'||x.purchase&&(!purchaseIds.get(x.purchase)?.done||purchaseIds.get(x.purchase).product!==x.product))||new Set(s.shoppingPrices.filter(x=>x.purchase).map(x=>x.purchase)).size!==s.shoppingPrices.filter(x=>x.purchase).length)throw Error('Histórico de compras inválido.')
 if(s.fuels.some(x=>!str(x.name)||!integer(x.amount,1)||!dated(x)||!s.ledger.some(y=>y.source===`fuel:${x.id}`&&y.kind==='expense'&&y.amount===x.amount))||s.ledger.some(x=>x.source.startsWith('fuel:')&&!s.fuels.some(y=>'fuel:'+y.id===x.source)))throw Error('Combustíveis inválidos.')
 if(!s.settings.campDaily||!Object.keys(campTypes).every(t=>integer(s.settings.campDaily[t]))||s.campFuel.some(x=>!validCampRow(x)||(x.kind==='purchase'?!s.fuels.some(y=>y.id===x.id&&y.amount===x.amount&&y.date===x.date)||!s.ledger.some(y=>y.source==='fuel:'+x.id&&y.date===x.date):s.fuels.some(y=>y.id===x.id))))throw Error('Estoque de combustível inválido.')
 for(const t of Object.keys(campTypes))campBalance(s.campFuel.filter(x=>x.type===t))
 if(s.trips.some(x=>!tripValid(x))||s.stages.some(x=>!stageValid(x)||!s.trips.some(t=>t.id===x.trip)))throw Error('Planejamento de viagem inválido.')
 for(const t of s.trips)tripReport(s,t.id)
 if(s.bikeReadings.some(x=>!bikeReadingValid(x))||s.bikeParts.some(x=>!componentValid(x))||s.bikeServices.some(x=>!serviceValid(x)))throw Error('Bicicleta: registros inválidos.')
 const bikeParts=new Map(s.bikeParts.map(x=>[x.id,x])),bikeServices=new Map(s.bikeServices.map(x=>[x.id,x])),bikeLedger=new Map(s.ledger.filter(x=>x.source.startsWith('bike-service:')).map(x=>[x.source.slice(13),x]));
 if(s.bikeServices.some(x=>{const p=bikeParts.get(x.component),l=bikeLedger.get(x.id);return !p||x.date<p.installedDate||x.meters<p.installedMeters||(x.charged?(!l||l.amount!==x.amount||l.date!==x.date||l.kind!=='expense'||l.category!=='Manutenção'):!!l)})||[...bikeLedger.keys()].some(k=>!bikeServices.get(k)?.charged))throw Error('Bicicleta: manutenção ou despesa vinculada inválida.')
 checkBikeTimeline(s);
 if(!s.settings.gearLimits||typeof s.settings.gearLimits!=='object'||Array.isArray(s.settings.gearLimits)||Object.entries(s.settings.gearLimits).some(([k,v])=>!Object.hasOwn(gearLocations,k)||k==='unassigned'||!integer(v,1)||v>100000000)||s.gearItems.some(x=>!gearValid(x)))throw Error('Bagagem inválida.');gearReport(s)
 for(const l of ['routes','bike','gear','energy'])if(s[l].some(x=>!str(x.name)||typeof x.note!=='string'||!Number.isFinite(x.value)||x.value<0||!dated(x)))throw Error('Registro inválido: '+l)
 validateResources(s)
 validateJournal(s)
 validatePurchaseLinks(s)
 validateCorrections(s)
 validateTracks(s)
 validateLegacyImports(s)
 if(JSON.stringify(s).length>8000000)throw Error('Base excede limite desta versão; exporte um backup.')
 return s
}

// One completed purchase may be assigned once. Reuse the original ledger, never post another expense.
export const linkTypes={gear:'Bagagem',fuel:'Combustível',supply:'Alimentação / água',service:'Manutenção'}
export function linkPurchase(s,{purchase,type,key=id(),qty,resource='',location='unassigned',meters,date=day()}){
 const p=s.purchases.find(x=>x.id===purchase&&x.done);if(!p||!Object.hasOwn(linkTypes,type)||!str(key)||s.purchaseLinks.some(x=>x.id===key||x.purchase===purchase))throw Error('Compra inexistente, pendente ou já integrada.');
 const note=('Compra vinculada: '+p.name).slice(0,300);const target=key;
 if(type==='gear'){if(s.gearItems.some(x=>x.id===target))throw Error('Registro duplicado.');saveGear(s,{key:target,name:p.name,qty,location,date:p.date,note});}
 else if(type==='fuel'){recordCampFuel(s,{key:target,type:resource,kind:'stock',qty,date:p.date,note});}
 else if(type==='supply'){recordSupply(s,{id:target,item:resource,kind:'stock',qty,amount:0,date:p.date,note},addLedger);}
 else {if(date<p.date)throw Error('A instalação não pode anteceder a compra.');recordBikeService(s,{key:target,component:resource,kind:'replace',meters,date,amount:p.actual,charged:false,note});}
 s.purchaseLinks.push({id:key,purchase,type,target});
}
export function linkedPurchaseAmount(s,type,target){const link=s.purchaseLinks.find(x=>x.type===type&&x.target===target);return link?s.purchases.find(x=>x.id===link.purchase)?.actual??0:0}
export function validatePurchaseLinks(s){const seen=new Set(),targets=new Set();for(const x of s.purchaseLinks){const p=s.purchases.find(y=>y.id===x.purchase&&y.done);const k=x.type+':'+x.target;if(!p||!Object.hasOwn(linkTypes,x.type)||!str(x.target)||seen.has(x.purchase)||targets.has(k))throw Error('Integração de compra duplicada ou inválida.');seen.add(x.purchase);targets.add(k);const row=({gear:s.gearItems,fuel:s.campFuel,supply:s.supplyMoves,service:s.bikeServices}[x.type]).find(y=>y.id===x.target);if(!row||(x.type==='fuel'||x.type==='supply')&&(row.kind!=='stock'||row.date!==p.date)||(x.type==='service'&&(row.charged||row.amount!==p.actual||row.date<p.date)))throw Error('Registro integrado não pode ser removido ou desvinculado isoladamente.');}}

// Historical correction of a mistaken record, not a new cash refund.
function validateCorrections(s){for(const x of s.corrections){if(!['edit','cancel'].includes(x.action)||!['ledger','transfers','accounts','bills'].includes(x.collection)||!str(x.target)||!str(x.reason)||!dated(x)||!x.before||x.before.id!==x.target||typeof x.before!=='object'||(x.action==='edit'?(!x.after||x.after.id!==x.target):x.after!==null))throw Error('Histórico de correções inválido.')}}
function corrected(s,collection,key,reason,action,change,{date=day(),auditId=id()}={}){
 reason=String(reason??'').trim();if(!str(reason)||!validDate(date)||!str(auditId)||s.corrections.some(x=>x.id===auditId))throw Error('Informe um motivo válido para a correção.');
 const draft=JSON.parse(JSON.stringify(s)),before=draft[collection].find(x=>x.id===key);if(!before)throw Error('Registro inexistente.');const snapshot=JSON.parse(JSON.stringify(before));const related=change(draft,before)??null;
 const after=action==='edit'?draft[collection].find(x=>x.id===key):null;draft.corrections.push({id:auditId,collection,target:key,reason,action,date,before:snapshot,after:after?JSON.parse(JSON.stringify(after)):null,related});Object.assign(s,validate(draft));
}
export function editLedger(s,key,fields,reason,options){corrected(s,'ledger',key,reason,'edit',(d,x)=>{if(x.source)throw Error('Edite registros integrados no módulo de origem.');const i=d.ledger.indexOf(x);d.ledger.splice(i,1);addLedger(d,{...fields,key,source:''});d.ledger.splice(i,0,d.ledger.pop())},options)}
export function cancelLedger(s,key,reason,options){corrected(s,'ledger',key,reason,'cancel',(d,x)=>{
 const [prefix,...rest]=x.source.split(':'),target=rest.join(':');let related=null;
 const take=(list,predicate)=>{const found=d[list].filter(predicate);d[list]=d[list].filter(y=>!predicate(y));return found};
 if(prefix==='bill'){const b=d.bills.find(y=>y.id===target);if(!b?.paid)throw Error('Conta sem pagamento.');related={bill:{...b}};b.paid=false}
 else if(prefix==='sale'){related={sales:take('sales',y=>y.id===target)};if(!related.sales.length)throw Error('Venda inexistente.')}
 else if(prefix==='purchase'){if(d.purchaseLinks.some(y=>y.purchase===target))throw Error('Compra já integrada: não é possível estornar isoladamente.');const p=d.purchases.find(y=>y.id===target&&y.done);if(!p)throw Error('Compra inexistente.');related={purchase:{...p},prices:take('shoppingPrices',y=>y.purchase===target)};p.done=false;delete p.actual;delete p.actualQty;delete p.date}
 else if(prefix==='fuel'){related={fuels:take('fuels',y=>y.id===target),campFuel:take('campFuel',y=>y.id===target)};if(!related.fuels.length)throw Error('Combustível inexistente.')}
 else if(prefix==='supply'){related={supplyMoves:take('supplyMoves',y=>y.id===target)};if(!related.supplyMoves.length)throw Error('Suprimento inexistente.')}
 else if(prefix==='bike-service'){related={bikeServices:take('bikeServices',y=>y.id===target)};if(!related.bikeServices.length)throw Error('Manutenção inexistente.')}
 else if(x.source)throw Error('Origem não suportada para estorno.');
 d.ledger=d.ledger.filter(y=>y.id!==key);return related;
 },options)}
export function cancelTransfer(s,key,reason,options){corrected(s,'transfers',key,reason,'cancel',(d,x)=>{d.transfers=d.transfers.filter(y=>y.id!==key)},options)}
export function editAccount(s,key,{name,opening,reserve},reason,options){corrected(s,'accounts',key,reason,'edit',(d,x)=>{Object.assign(x,{name:String(name).trim(),opening,reserve})},options)}
export function editBill(s,key,{name,amount,due,category},reason,options){corrected(s,'bills',key,reason,'edit',(d,x)=>{if(x.paid)throw Error('Estorne o pagamento incorreto antes de editar.');Object.assign(x,{name:String(name).trim(),amount,due,category})},options)}
export function duplicateShoppingList(s,source,name){const old=s.shoppingLists.find(x=>x.id===source);if(!old)throw Error('Lista inexistente.');const d=JSON.parse(JSON.stringify(s));saveShoppingList(d,{name,budget:old.budget,market:old.market});const newName=String(name).trim();for(const x of s.purchases.filter(x=>x.list===old.name))savePurchase(d,{name:x.name,list:newName,qty:x.qty,unit:x.unit,measure:x.measure,category:x.category,product:x.product,market:x.market});Object.assign(s,validate(d));}

export function closeGpsTrack(s,key,apply=false,date=day(),time=Date.now()){const t=s.tracks.find(x=>x.id===key&&!x.finished);if(!t)throw Error("Trajeto encerrado.");const m=trackMeters(t);if(apply&&m>0&&bikeOdometer(s)!==t.baseMeters)throw Error("Hodômetro alterado durante o trajeto. Finalize sem somar para evitar duplicação.");if(!Number.isSafeInteger(time)||time<t.time||time<(t.points.at(-1)?.time??0))throw Error("Encerramento inválido.");if(apply&&m>0){const reading="gps:"+key;addBikeReading(s,{key:reading,meters:t.baseMeters+m,date,note:"GPS: "+t.name});t.reading=reading;}finishTrack(s,key,time);return m}
