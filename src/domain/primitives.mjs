export const VERSION='0.1.0-beta.1'
const currencyFormat=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})
export const money=n=>currencyFormat.format(n/100)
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
export const integer=(x,min=0)=>Number.isSafeInteger(x)&&x>=min&&x<=1e12
export const str=x=>typeof x==='string'&&x.length>0&&x.length<=300
export const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
export const dated=x=>validDate(x.date)
// Values intended for editable fields must not have thousands separators.
export const editableNumber=(n,max=3)=>n.toLocaleString('pt-BR',{useGrouping:false,maximumFractionDigits:max})

