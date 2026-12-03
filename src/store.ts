import Dexie from 'dexie'
import {fresh,validate} from './domain/core.mjs'
const db=new Dexie('uai-cicloviagem')
db.version(1).stores({snapshots:'key'})
const table=db.table('snapshots')
const empty=()=>({key:'main',state:fresh(),revision:0,dirty:false,localVersion:0})
export async function load(){
 const saved=await table.get('main');
 return saved?{...saved,state:validate(saved.state)}:empty();
}
export async function save(state:any,expected:number,options:any={}){
 const candidate=validate(state);
 return db.transaction('rw',table,async()=>{
  const previous=await table.get('main')??empty();
  if(previous.localVersion!==expected)throw Error('Dados alterados em outra aba. Reabra o aplicativo.');
  if(options.checkpoint)await table.put({...previous,state:validate(previous.state),key:'recovery',savedAt:new Date().toISOString()});
  const {checkpoint,...metadata}=options;
  const next={...previous,state:JSON.parse(JSON.stringify(candidate)),dirty:true,...metadata,localVersion:previous.localVersion+1};
  await table.put(next);return next;
 });
}
export async function recovery(){const r=await table.get('recovery');return r?{...r,state:validate(r.state)}:null}
