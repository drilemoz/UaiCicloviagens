import { timingSafeEqual,createHash } from 'node:crypto'
import { MongoClient } from 'mongodb'
import {validate} from '../src/domain/core.mjs'
const origins=new Set(['https://cicloviajante.iguatama.online','https://cicloviajante.vercel.app','https://localhost','http://localhost'])
const hash=s=>createHash('sha256').update(s).digest()
let connection
async function collection(){if(!process.env.MONGODB_URI)throw Error('Configuração ausente');if(!connection){connection=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000}).connect().catch(e=>{connection=undefined;throw e})}return (await connection).db(process.env.MONGODB_DB||'uaicicloviagem').collection('personal_snapshots')}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Vary','Origin');const origin=req.headers.origin;if(origin&&!origins.has(origin))return res.status(403).json({error:'Origem não autorizada'});if(origin)res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');res.setHeader('Access-Control-Allow-Methods','GET, PUT, OPTIONS');if(req.method==='OPTIONS')return res.status(204).end();
 const token=process.env.SYNC_TOKEN;if(!token||token.length<32)return res.status(503).json({error:'Sincronização não configurada'});const auth=req.headers.authorization||'';if(!timingSafeEqual(hash(auth),hash('Bearer '+token)))return res.status(401).json({error:'Não autorizado'});
 if(!['GET','PUT'].includes(req.method))return res.status(405).json({error:'Método não suportado'});
 let input; if(req.method==='PUT'){try{input=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!input||!Number.isSafeInteger(input.revision)||input.revision<0||input.revision>=Number.MAX_SAFE_INTEGER-1)throw Error();input.state=validate(input.state)}catch{return res.status(400).json({error:'Dados inválidos'})}}
 try{const c=await collection();if(req.method==='GET'){const doc=await c.findOne({_id:'personal'});return res.status(200).json({revision:doc?.revision??0,state:doc?.state?validate(doc.state):null})}const r=input.revision;try{const result=await c.updateOne({_id:'personal',revision:r},{$set:{state:input.state,updatedAt:new Date()},$inc:{revision:1}},{upsert:r===0});if(!result.matchedCount&&!result.upsertedCount)return res.status(409).json({error:'Conflito de revisão'});return res.status(200).json({revision:r+1})}catch(e){if(e.code===11000)return res.status(409).json({error:'Conflito de revisão'});throw e}}catch{return res.status(503).json({error:'Banco temporariamente indisponível'})}
}
