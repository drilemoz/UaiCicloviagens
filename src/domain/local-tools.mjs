import {validate,bikeReport,day,VERSION} from './core.mjs'
import {MAX_FILE_BYTES,assertFileSize} from './file-export.mjs'
export const MAX_BACKUP_BYTES=MAX_FILE_BYTES
const clone=x=>JSON.parse(JSON.stringify(x))
async function digest(text){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}
export async function createBackup(state){const data=JSON.stringify(validate(clone(state)));const envelope={format:'uai-cicloviagem-backup',version:1,createdAt:new Date().toISOString(),appVersion:VERSION,sha256:await digest(data),data};assertFileSize(JSON.stringify(envelope),MAX_BACKUP_BYTES);return envelope}
export async function readBackup(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw Error('Backup excede 32 MB.');const raw=JSON.parse(text);if(raw?.format==='uai-cicloviagem-backup'){if(raw.version!==1||typeof raw.data!=='string'||typeof raw.sha256!=='string'||await digest(raw.data)!==raw.sha256)throw Error('Backup inválido ou alterado.');return validate(JSON.parse(raw.data))}return validate(raw)}
export function assertRestorable(current,next){if([current,next].some(s=>s.tracks.some(t=>!t.finished)))throw Error('Finalize os trajetos GPS antes de substituir os dados. Backups com trajeto aberto não podem ser restaurados nesta versão.');return next}
export function localReminders(s,today=day()){const end=new Date(Date.parse(today)+7*86400000).toISOString().slice(0,10);return [...s.bills.filter(b=>!b.paid&&b.due<=end).map(b=>({key:'bill:'+b.id,title:b.name,detail:'Vencimento '+b.due,overdue:b.due<today})),...bikeReport(s,today).parts.filter(p=>p.due||p.remainingDays!==null&&p.remainingDays<=7||p.remainingMeters!==null&&p.remainingMeters<=500).map(p=>({key:'bike:'+p.id,title:p.name,detail:p.due?'Revisão vencida':'Revisão próxima',overdue:p.due}))]}
export const releasesUrl='https://github.com/drilemoz/UaiCicloviagens/releases'
// Compare numeric version components and prerelease stages; debug is a packaging variant.
export function parseVersion(v){
 const m=/^v?(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)\.(\d+))?(?:-debug)?$/.exec(typeof v==='string'?v:'');
 if(!m)return null;
 const parts=[Number(m[1]),Number(m[2]),Number(m[3]),m[4]?['alpha','beta','rc'].indexOf(m[4]):3,Number(m[5]??0)];
 return parts.every(Number.isSafeInteger)?parts:null;
}
export function compareVersions(a,b){const x=parseVersion(a),y=parseVersion(b);if(!x||!y)return null;for(let i=0;i<x.length;i++){if(x[i]!==y[i])return x[i]<y[i]?-1:1}return 0}
export function versionNumber(v){const p=parseVersion(v);return p?.[3]===0?p[4]:-1}
export function availableReleases(rows,current=VERSION){
 if(!Array.isArray(rows)||!parseVersion(current))throw Error('Resposta de versões inválida.');
 return rows.filter(r=>r&&!r.draft&&compareVersions(r.tag_name,current)===1&&Array.isArray(r.assets))
 .map(r=>({tag:r.tag_name,debug:r.tag_name.endsWith('-debug'),assets:r.assets.filter(a=>a&&typeof a.name==='string'&&/\.apk$/i.test(a.name)&&typeof a.browser_download_url==='string'&&a.browser_download_url.startsWith(releasesUrl+'/download/')&&['armeabi-v7a','arm64-v8a','universal'].some(abi=>a.name.includes(abi))).map(a=>({name:a.name,url:a.browser_download_url}))}))
 .filter(r=>r.assets.length).sort((a,b)=>compareVersions(b.tag,a.tag)||Number(a.debug)-Number(b.debug));
}
