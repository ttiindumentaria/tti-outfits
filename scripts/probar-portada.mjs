import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
const html=await read('index.html'),app=await read('tti-uno/index.html');
const code=await read('js/portada.js');
for(const orientation of ['horizontal','vertical']){
 const video=await readFile(new URL(`img/estrellas-doradas-${orientation}.webm`,root));
 assert.equal(video.subarray(0,4).toString('hex'),'1a45dfa3');
 assert(video.length>10000&&video.length<2000000);
}
assert.match(html,/<video[^>]*autoplay[^>]*muted[^>]*loop[^>]*playsinline/);
function navigate(search='',hash=''){
 const links={tiendaLink:{href:'https://www.tetelestai.com.ar/?utm_source=instagram&utm_medium=bio&utm_campaign=tti_bio'},ttiUnoLink:{href:'/tti-uno'}};
 let redirect;
 vm.runInNewContext(code,{URL,URLSearchParams,location:{origin:'https://outfits.tetelestai.com.ar',search,hash,replace:url=>{redirect=url;}},document:{getElementById:id=>links[id]}});
 return {links,redirect};
}
assert.equal(navigate().links.ttiUnoLink.href,'/tti-uno');
assert.equal(new URL(navigate().links.tiendaLink.href).searchParams.get('utm_source'),'instagram');
const incoming=navigate('?utm_source=tiktok&utm_source=instagram&utm_medium=bio&utm_content=perfil&producto=bermuda');
const store=new URL(incoming.links.tiendaLink.href);
assert.deepEqual(store.searchParams.getAll('utm_source'),['tiktok']);
assert.equal(store.searchParams.get('utm_content'),'perfil');
assert.equal(store.searchParams.get('utm_campaign'),'tti_bio');
assert.equal(store.searchParams.has('producto'),false);
assert.equal(incoming.links.ttiUnoLink.href,'/tti-uno?utm_source=tiktok&utm_medium=bio&utm_content=perfil');
assert.equal(navigate('?utm_source=instagram&producto=bermuda','#outfit').redirect,'/tti-uno?utm_source=instagram&producto=bermuda#outfit');
assert.equal(navigate('?producto=bermuda').links.ttiUnoLink.href,'/tti-uno');
assert.match(app,/<base href="\/">/);
assert.match(app,/id="welcomeScreen"/);assert.match(app,/id="outfitScreen"/);
assert(!html.includes('js/calcular-talles.js'));assert(!html.includes('chatgpt.site'));
const labels=[...html.matchAll(/<span class="title">([^<]+)<\/span>/g)].map(m=>m[1]);
assert.deepEqual(labels,['Tienda online','WhatsApp','Instagram','TikTok']);
assert.match(html,/alt="TTi Uno"/);
assert.match(html,/https:\/\/wa.me\/5491157365177/);
assert.match(html,/https:\/\/www.instagram.com\/tetelestai.indumentaria\//);
assert.match(html,/https:\/\/www.tiktok.com\/@tetelestai.indumentaria/);
const config=JSON.parse(await read('vercel.json'));
assert.equal(config.rewrites.find(r=>r.source==='/tti-uno').destination,'/tti-uno/index.html');
assert(config.headers.some(h=>h.source==='/service-worker.js'));

// Verificar los recursos estáticos de ambas entradas, CSS y módulos importados.
const queue=['index.html','tti-uno/index.html'];const checked=new Set();
while(queue.length){
 const path=queue.shift();if(checked.has(path))continue;checked.add(path);
 await access(new URL(path,root));
 if(!/\.(html|css|js)$/.test(path))continue;
 const text=await read(path),refs=[];
 if(path.endsWith('.html'))for(const m of text.matchAll(/(?:src|href)="([^"]+)"/g))refs.push([m[1],true]);
 if(path.endsWith('.css'))for(const m of text.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g))refs.push([m[1],false]);
 if(path.endsWith('.js'))for(const m of text.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g))refs.push([m[1],false]);
 for(const [ref,htmlRef] of refs){
  if(!ref||ref==='/'||ref.startsWith('#')||/^(https?:|data:|blob:)/.test(ref))continue;
  const base=htmlRef?'https://local/':new URL(path,'https://local/');
  const local=new URL(ref,base).pathname.slice(1);
  if(local==='tti-uno')continue;
  queue.push(local);
 }
}
console.log(`OK: rutas, 5 destinos, UTM sin duplicados, anclas antiguas y ${checked.size} recursos locales.`);
