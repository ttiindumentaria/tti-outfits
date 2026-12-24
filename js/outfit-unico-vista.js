import {MODELO_UNICO,rutaPrendaUnica,rutaAccesorio,aplicarAccesorios} from './outfit-unico.js?v=2';
import {dibujarLook} from './outfit-fotomontaje.js';
import {verificarRemeraPorFuera} from './outfit-ruedo.js';

const images=new Map();
function cargar(src){
  if(!images.has(src))images.set(src,new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{images.delete(src);reject(Error('No se pudo cargar '+src));};img.src=src+'?v=unico170-bermuda2';
  }));
  const promise=images.get(src);images.delete(src);images.set(src,promise);
  while(images.size>10)images.delete(images.keys().next().value);
  return promise;
}
let profilePromise;
export async function prepararFotografia(s,top,bottom){
  profilePromise??=fetch('data/outfit-unico-contornos.json',{cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error('No se pudieron cargar los contornos');return r.json();});
  const shoeSrc=rutaAccesorio('shoes',s.shoes),capSrc=rutaAccesorio('cap',s.cap);
  const [upper,lower,profile,shoes,cap]=await Promise.all([cargar(rutaPrendaUnica(top)),cargar(rutaPrendaUnica(bottom)),profilePromise,shoeSrc?cargar(shoeSrc):null,capSrc?cargar(capSrc):null]);
  const hem=profile.products?.[top.id]||profile[top.family];
  verificarRemeraPorFuera(hem,profile.maxDrawstringY);
  const canvas=document.createElement('canvas');dibujarLook(canvas,upper,lower,hem,profile.backgroundBounds);aplicarAccesorios(canvas,shoes,cap);
  return canvas;
}
// No se transforma ningún cuerpo ni se tiñen prendas. Las dos fotografías
// comparten encuadre y personaje. El contorno revisado del ruedo conserva la
// remera completa por delante de la cintura de la prenda inferior.
export function crearVista(host,onCommit){
  host.innerHTML='<img class="ou-proof-image" alt="Tu look TTi"><button type="button" class="ou-proof-expand" disabled>Ampliar imagen</button><span class="ou-photo-loading" role="status">Actualizando…</span><dialog class="ou-proof-dialog" aria-label="Outfit en detalle"><header><h3></h3><button type="button" aria-label="Cerrar outfit ampliado">×</button></header><img alt=""><p>Imagen orientativa generada con IA.</p><a target="_blank" rel="noopener noreferrer">Abrir imagen ↗</a></dialog>';
  const photo=host.querySelector('.ou-proof-image'),button=host.querySelector('.ou-proof-expand'),loading=host.querySelector('.ou-photo-loading'),dialog=host.querySelector('dialog');
  const detailButton=document.createElement('button'),detailPhoto=document.createElement('img');
  detailButton.type='button';detailButton.className='ou-bermuda-detail';detailButton.textContent='Ver detalles de la bermuda';detailButton.setAttribute('aria-pressed','false');
  detailPhoto.className='ou-bermuda-closeup';detailPhoto.alt='Detalle de los bolsillos, costuras, textura y ruedo de la bermuda';detailPhoto.hidden=true;
  dialog.querySelector('img').after(detailPhoto,detailButton);
  detailButton.onclick=()=>{const open=detailPhoto.hidden;detailPhoto.hidden=!open;dialog.querySelector('img').hidden=open;detailButton.setAttribute('aria-pressed',String(open));detailButton.textContent=open?'Ver cuerpo completo':'Ver detalles de la bermuda';};
  button.onclick=()=>dialog.showModal();dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  let revision=0,objectUrl;
  return {async actualizar(s,top,bottom){
    const turn=++revision,model=MODELO_UNICO;
    loading.textContent='Actualizando…';loading.hidden=false;photo.hidden=true;button.disabled=true;host.setAttribute('aria-busy','true');
    try{
      const canvas=await prepararFotografia(s,top,bottom);
      if(turn!==revision)return;
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(turn!==revision)return;if(!blob)throw Error('No se pudo preparar la imagen');
      const nextUrl=URL.createObjectURL(blob),previous=objectUrl;objectUrl=nextUrl;
      const title=model.name+' · '+top.name+' + '+bottom.name;
      photo.src=nextUrl;photo.hidden=false;photo.alt=title+'. Modelo de 1,70 m de referencia, pelo morocho de corte clásico, barba, reloj de malla metálica y remera por fuera.';
      photo.dataset.model=s.modelId;photo.dataset.top=top.id;photo.dataset.bottom=bottom.id;photo.dataset.cap=s.cap;photo.dataset.shoes=s.shoes;
      dialog.querySelector('h3').textContent=model.name+' · tu outfit';
      dialog.querySelector('img').src=nextUrl;dialog.querySelector('img').alt=photo.alt;
      dialog.querySelector('img').hidden=false;detailPhoto.hidden=true;detailButton.hidden=bottom.family!=='bermuda';detailButton.setAttribute('aria-pressed','false');detailButton.textContent='Ver detalles de la bermuda';
      if(bottom.family==='bermuda'){
        const detail=document.createElement('canvas');detail.width=380;detail.height=350;
        detail.getContext('2d').drawImage(canvas,300,760,380,350,0,0,380,350);detailPhoto.src=detail.toDataURL('image/png');
      }
      dialog.querySelector('a').href=nextUrl;button.disabled=false;
      if(previous)URL.revokeObjectURL(previous);
      document.querySelector('.ou-provisional').textContent='Imagen orientativa · Modelo de 1,70 m.';
      onCommit?.('Outfit actualizado');
    }catch(error){if(turn===revision){onCommit?.('No pudimos cargar esa combinación. Tu selección está guardada; volvé a intentarlo.');console.error(error);}}
    finally{if(turn===revision){loading.hidden=true;host.setAttribute('aria-busy','false');}}
  }};
}
