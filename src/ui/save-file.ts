import {nativeGps,gpsBridge} from '../native-gps'
import {assertFileSize} from '../domain/file-export.mjs'
export async function saveFile(name:string,mime:string,content:string){
 assertFileSize(content)
 if(nativeGps){await gpsBridge.exportFile({name,mime,content});return 'Arquivo salvo no local selecionado.'}
 const url=URL.createObjectURL(new Blob([content],{type:mime}));
 const a=document.createElement('a');a.href=url;a.download=name;
 try{document.body.appendChild(a);a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 return 'Download solicitado. Confira se o arquivo foi salvo.'
}
