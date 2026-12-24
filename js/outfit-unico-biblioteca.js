import {esSuperior} from './outfit-unico.js?v=2';
import {FAMILIAS} from './outfit-estado.js';
import {prepararFotografia} from './outfit-unico-vista.js?v=5';

export function crearBiblioteca(root,products,onChoose){
 const dialog=document.createElement('dialog');dialog.className='ou-library-dialog';dialog.setAttribute('aria-label','Todas las prendas');
 dialog.innerHTML='<header><div><h2>Todas las prendas</h2><p>Tocá una y probala.</p><span role="status" aria-live="polite"></span></div><button type="button" aria-label="Cerrar todas las prendas">×</button></header><div class="ou-library-content"></div>';
 root.append(dialog);const content=dialog.querySelector('.ou-library-content'),status=dialog.querySelector('[role="status"]');let revision=0;
 dialog.querySelector('header button').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{revision++;});
 return {async abrir(state){
  const turn=++revision;content.replaceChildren();status.textContent='Cargando prendas…';
  const slots=[];
  for(const family of ['clasica','oversize','larga','liso','cargo','bermuda']){
   const variants=products.filter(p=>p.family===family),section=document.createElement('section'),heading=document.createElement('h3'),grid=document.createElement('div');grid.className='ou-library-grid';heading.textContent=FAMILIAS[family].nombre+' · '+variants.length+' colores';section.append(heading,grid);content.append(section);
   for(const p of variants){
    const button=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span');
    button.type='button';button.className='ou-library-option';button.dataset.libraryProduct=p.id;button.setAttribute('aria-label',FAMILIAS[family].nombre+' · '+p.color);button.setAttribute('aria-pressed',String(state[(esSuperior(p)?'top':'bottom')+'Id']===p.id));
    img.alt='';img.hidden=true;label.textContent=p.color;button.append(img,label);grid.append(button);
    button.onclick=()=>{dialog.close();onChoose(p);};slots.push({p,button,img});
   }
  }
  dialog.showModal();let done=0,errors=0;
  for(const {p,button,img}of slots){
   if(turn!==revision)return;
   try{
    const top=esSuperior(p)?p:products.find(p=>p.id===state.topId),bottom=esSuperior(p)?products.find(p=>p.id===state.bottomId):p;
    const canvas=await prepararFotografia(state,top,bottom);
    if(turn!==revision){canvas.width=0;return;}
    const small=document.createElement('canvas');small.width=240;small.height=360;small.getContext('2d').drawImage(canvas,0,0,240,360);canvas.width=0;canvas.height=0;
    img.src=small.toDataURL('image/jpeg',.85);img.hidden=false;button.dataset.previewReady='true';small.width=0;done++;
   }catch(error){button.dataset.previewError='true';errors++;console.error(error);}
   status.textContent=errors?`${done} vistas listas; ${errors} no se pudieron cargar.`:done===27?'':`${done}/27`;
   await new Promise(requestAnimationFrame);
  }
 }};
}
