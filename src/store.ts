import Dexie from 'dexie'
import { fresh,validate } from './domain/core.mjs'
const db=new Dexie('uai-cicloviagem')
db.version(1).stores({snapshots:'key'})
const table=db.table('snapshots')
export async function load(){const saved=await table.get('main');return saved?{...saved,state:validate(saved.state)}:{key:'main',state:fresh(),revision:0,dirty:false,localVersion:0}}
export async function save(state:any,expected:number,options:any={}){state=validate(state);return db.transaction('rw',table,async()=>{const previous=await load();if(previous.localVersion!==expected)throw Error('Dados alterados em outra aba. Reabra o aplicativo.');const next={...previous,state:JSON.parse(JSON.stringify(state)),dirty:true,...options,localVersion:previous.localVersion+1};await table.put(next);return next})}
