import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {MODELO_UNICO,ACCESORIOS,seleccionUnica,elegirPrenda,elegirAccesorio,esSuperior,rutaPrendaUnica,rutaAccesorio} from '../js/outfit-unico.js';
import {verificarRemeraPorFuera} from '../js/outfit-ruedo.js';
const products=JSON.parse(await readFile(new URL('../data/outfit-catalogo.json',import.meta.url))).products;
const tops=products.filter(esSuperior),bottoms=products.filter(p=>!esSuperior(p));
assert.equal(MODELO_UNICO.height,170);assert.equal(MODELO_UNICO.hair,'Corto clásico');assert.equal(MODELO_UNICO.hairColor,'Negro');assert.match(MODELO_UNICO.watch,/malla metálica/);
const s=seleccionUnica(null,products);assert.equal(s.modelId,MODELO_UNICO.id);assert.equal(s.cap,'none');assert.equal(s.shoes,'blancas');
const old=seleccionUnica({version:2,modelId:'m08',topId:'371179114',bottomId:'296619391',step:3},products);
assert.equal(old.modelId,MODELO_UNICO.id);assert.equal(old.topId,'371179114');assert.equal(old.bottomId,'296619391');assert.equal(old.step,2);
const invalid=seleccionUnica({version:3,modelId:'m08',shoes:'fake',cap:'fake',watch:false,topId:'missing',bottomId:'365087853',step:8},products);assert.deepEqual(invalid,s);
assert(!elegirAccesorio(s,'watch','none'));assert(!elegirAccesorio(s,'cap','fake'));assert(!elegirPrenda(s,'top',bottoms[0].id,products));
assert(elegirAccesorio(s,'cap','oliva'));assert(elegirAccesorio(s,'shoes','celestes'));const copy={...s};assert(elegirPrenda(s,'top','371179114',products));assert.equal(s.bottomId,copy.bottomId);assert.equal(s.cap,'oliva');assert.equal(s.shoes,'celestes');
assert.deepEqual(seleccionUnica(JSON.parse(JSON.stringify(s)),products),s);
const masks=JSON.parse(await readFile(new URL('../data/outfit-unico-contornos.json',import.meta.url)));
assert.equal(masks.wearingStyle,'untucked');for(const family of ['clasica','larga','oversize'])assert(verificarRemeraPorFuera(masks[family],masks.maxDrawstringY));
assert.equal(Object.keys(masks.products).length,16);
for(const p of tops){const hem=masks.products[p.id];assert(hem,p.id);assert(verificarRemeraPorFuera(hem,masks.maxDrawstringY));assert.equal(hem[0][0],0);assert.equal(hem.at(-1)[0],1024);for(let i=1;i<hem.length;i++)assert(hem[i][0]>hem[i-1][0]);}
const looks=new Set(),assets=new Set(products.map(rutaPrendaUnica));
for(const top of tops)for(const bottom of bottoms)for(const shoes of ACCESORIOS.shoes)for(const cap of ACCESORIOS.cap){
 looks.add([rutaPrendaUnica(top),rutaPrendaUnica(bottom),rutaAccesorio('shoes',shoes.id),rutaAccesorio('cap',cap.id)].join('|'));
}
for(const [key,options]of Object.entries(ACCESORIOS))for(const option of options){const path=rutaAccesorio(key,option.id);if(path)assets.add(path);}
assert.equal(looks.size,4224);assert.equal(assets.size,35);
if(process.argv.includes('--assets'))for(const path of assets){const png=await readFile(new URL('../'+path,import.meta.url));assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a',path);assert.equal(png.readUInt32BE(16),1024,path);assert.equal(png.readUInt32BE(20),1536,path);}
console.log('OK: modelo único de 1,70 m, 176 outfits y 4224 combinaciones con accesorios; reloj fijo, migración y selección independiente.');
