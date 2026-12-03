import { Capacitor } from '@capacitor/core'
const primary='https://cicloviajante.iguatama.online'
const alternate='https://cicloviajante.vercel.app'
export const endpoints=[primary,alternate]
export function defaultEndpoint(){return !Capacitor.isNativePlatform()&&endpoints.includes(location.origin)?location.origin:primary}
export async function request(endpoint:string,token:string,method='GET',data?:any){if(!endpoints.includes(endpoint))throw Error('Domínio não autorizado.');if(!token.trim())throw Error('Informe a chave privada.');const res=await fetch(endpoint+'/api/sync',{method,headers:{Authorization:'Bearer '+token.trim(),'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,cache:'no-store',signal:AbortSignal.timeout(15000)});if(!res.ok)throw Error(res.status===409?'Conflito: há uma versão mais recente no servidor. Exporte seu backup e confira antes de baixar.':`Servidor respondeu ${res.status}.`);return res.json()}
