export const MAX_FILE_BYTES=32_000_000
export function assertFileSize(content,limit=MAX_FILE_BYTES){
 if(typeof content!=='string'||!content.length)throw Error('Arquivo vazio ou inválido.')
 if(new TextEncoder().encode(content).length>limit)throw Error('Arquivo excede o limite de exportação desta versão.')
 return content
}
