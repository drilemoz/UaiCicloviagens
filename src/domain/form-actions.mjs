import {day,id,number,cents,positive,addLedger,collect,sell,buy,fuelCost,addAccount,transfer,addBill,payBill,saveMaterial,saveBuyer,saveRecyclingGoal,saveBudget,saveShoppingList,saveCatalog,savePurchase,recordShoppingPrice,recordCampFuel,setCampDaily,saveTrip,saveStage,addBikeReading,saveBikePart,recordBikeService,saveGear,setGearLimit,editLedger,cancelLedger,cancelTransfer,editAccount,editBill,duplicateShoppingList} from './core.mjs'
const text=v=>{const s=String(v??'').trim();if(!s||s.length>300)throw Error('Informe um nome válido.');return s}
const signedCents=v=>String(v).trim().startsWith('-')?-cents(String(v).trim().slice(1)):cents(v)
// Form dispatch is intentionally independent from Vue and persistence.
export function applyForm(s,m,f){
 switch(m.type){
  case 'income':
  case 'expense':{const data={kind:m.type,amount:positive(cents(f.amount)),label:text(f.name),account:f.account,category:f.category,date:f.date};if(m.key)editLedger(s,m.key,data,f.note);else addLedger(s,data);break}
  case 'account':{const data={name:text(f.name),opening:f.amount?signedCents(f.amount):0,reserve:f.reserve};if(m.key)editAccount(s,m.key,data,f.note);else addAccount(s,data);break}
  case 'transfer':transfer(s,{from:f.from,to:f.to,amount:positive(cents(f.amount)),date:f.date,note:f.note});break;
  case 'bill':{const data={name:text(f.name),amount:positive(cents(f.amount)),due:f.due,category:f.category};if(m.key)editBill(s,m.key,data,f.note);else addBill(s,data);break}
  case 'cancelLedger':cancelLedger(s,m.key,f.note);break;
  case 'cancelTransfer':cancelTransfer(s,m.key,f.note);break;
  case 'duplicateList':duplicateShoppingList(s,m.key,text(f.name));break;
  case 'payBill':payBill(s,m.key,f.account,f.date);break;
  case 'daily':s.settings.daily=cents(f.amount);break;
  case 'material':saveMaterial(s,{key:m.key,name:text(f.name),unitType:f.unitType,unitsPerKg:f.unitType==='units'?positive(number(f.units,1)):1,pricePerKg:number(f.amount),date:f.date});break;
  case 'buyer':saveBuyer(s,{key:m.key,name:text(f.name),location:f.location,contact:f.contact});break;
  case 'goal':saveRecyclingGoal(s,{key:m.key,name:text(f.name),material:f.material,target:positive(cents(f.amount)),date:f.date});break;
  case 'collect':collect(s,f.material,positive(number(f.qty,3)),id(),f.date);break;
  case 'sale':sell(s,f.material,Math.round(positive(number(f.qty,3))*1000),positive(cents(f.amount)),id(),f.account,{buyer:f.buyer,goal:f.goal,date:f.date});break;
  case 'budget':saveBudget(s,{key:m.key,name:text(f.name),amount:positive(cents(f.amount)),kind:f.kind,period:f.period,category:f.category,bucket:f.kind==='income'?'cash':f.bucket,deduction:f.kind==='income'&&f.deduction?cents(f.deduction):0,times:f.kind==='expense'&&['daily','workdays'].includes(f.period)?Number(f.times):1});break;
  case 'budgetSettings':{const d=Number(f.workDays);if(f.workDays===''||!Number.isInteger(d)||d<0||d>31)throw Error('Informe entre 0 e 31 dias.');s.settings.budgetWorkDays=d;s.settings.budgetReserve=cents(f.amount);break}
  case 'shoppingList':saveShoppingList(s,{key:m.key,name:text(f.name),budget:cents(f.amount),market:f.market});break;
  case 'catalog':saveCatalog(s,{key:m.key,name:text(f.name),category:f.category,measure:f.measure,unit:cents(f.amount),target:f.target?positive(cents(f.target)):null,barcode:f.barcode,favorite:f.favorite});break;
  case 'shoppingPrice':recordShoppingPrice(s,{product:f.product,unit:positive(cents(f.amount)),market:f.market,date:f.date});break;
  case 'purchase':savePurchase(s,{key:m.key,name:text(f.name),list:f.list,qty:positive(number(f.qty,3)),unit:cents(f.amount),measure:f.measure,category:f.category,product:f.product,market:f.market});break;
  case 'buy':buy(s,m.key,positive(cents(f.amount)),f.account,{qty:positive(number(f.qty,3)),date:f.date,market:f.market});break;
  case 'campDaily':setCampDaily(s,f.campType,number(f.campQty,1));break;
  case 'campMove':{const qty=f.campType==='gas'&&f.cartMode&&f.campKind!=='use'?positive(number(f.cartCount,1))*positive(number(f.cartGrams,1)):positive(number(f.campQty,1));if(f.campType==='gas'&&f.cartMode&&f.campKind!=='use'&&(!Number.isInteger(number(f.cartCount,1))||!Number.isInteger(number(f.cartGrams,1))))throw Error('Informe cartuchos e gramas inteiros.');recordCampFuel(s,{type:f.campType,kind:f.campKind,qty,amount:f.campKind==='purchase'?positive(cents(f.amount)):0,date:f.date,note:f.note,account:f.account});break}
  case 'fuel':{const amount=positive(cents(f.amount));fuelCost(s,{id:id(),name:text(f.name),amount,date:f.date},amount,f.account);break}
  case 'trip':saveTrip(s,{key:m.key,name:text(f.name),start:f.start,pace:Math.round(positive(number(f.pace,3))*1000),daily:cents(f.amount),note:f.note});break;
  case 'stage':saveStage(s,{key:m.key,trip:m.trip,from:text(f.from),to:text(f.to),distance:Math.round(number(f.distance,3)*1000),days:Number(f.days),extra:cents(f.amount),note:f.note});break;
  case 'bikeReading':addBikeReading(s,{meters:Math.round(number(f.distance,3)*1000),date:f.date,note:f.note});break;
  case 'bikePart':saveBikePart(s,{key:m.key,name:text(f.name),installedMeters:Math.round(number(f.distance,3)*1000),installedDate:f.date,intervalMeters:Math.round(number(f.intervalKm,3)*1000),intervalDays:Number(f.intervalDays),note:f.note});break;
  case 'bikeService':recordBikeService(s,{component:m.component,kind:f.kind,meters:Math.round(number(f.distance,3)*1000),date:f.date,amount:cents(f.amount),charged:f.charged,account:f.account,note:f.note});break;
  case 'gearItem':saveGear(s,{key:m.key,name:text(f.name),category:f.category,location:f.gearLocation,qty:Number(f.qty),packed:Number(f.packed),grams:f.gearWeight.trim()===''?null:Math.round(number(f.gearWeight,3)*1000),note:f.note,date:f.date});break;
  case 'gearLimit':setGearLimit(s,m.location,Math.round(number(f.gearWeight,3)*1000));break;
  case 'basic':s[m.collection].push({id:id(),name:text(f.name),value:f.value?number(f.value,3):0,note:String(f.note).slice(0,500),date:day()});break;
  default:throw Error('Operação inválida.')}
}
