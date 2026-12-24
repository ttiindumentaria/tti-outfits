import {readFile,writeFile} from 'node:fs/promises';
import {MODELO_UNICO,ACCESORIOS,rutaPrendaUnica,rutaAccesorio} from '../js/outfit-unico.js';
const products=JSON.parse(await readFile(new URL('../data/outfit-catalogo.json',import.meta.url))).products;
const assets=products.map(p=>({key:p.id,label:p.name,file:rutaPrendaUnica(p)}));
for(const [key,options]of Object.entries(ACCESORIOS))for(const o of options){const file=rutaAccesorio(key,o.id);if(file)assets.push({key:key+'-'+o.id,label:o.label,file});}
const ready=[],pending=[];
for(const item of assets){
 try{const png=await readFile(new URL('../'+item.file,import.meta.url));if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||png.readUInt32BE(16)!==1024||png.readUInt32BE(20)!==1536)throw Error('Formato incorrecto');ready.push(item);}catch{pending.push(item);}
}
await writeFile(new URL('../data/outfit-unico-disponible.json',import.meta.url),JSON.stringify({model:MODELO_UNICO,total:assets.length,ready:ready.length,pendingCount:pending.length,pending,assets:ready},null,2)+'\n');
console.log(`${ready.length}/${assets.length} fuentes disponibles; ${pending.length} pendientes.`);
