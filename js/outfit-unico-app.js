import {PRENDAS,verificarCatalogo} from './outfit-modelos.js';
import {MODELO_UNICO,ACCESORIOS,seleccionUnica,esSuperior,elegirPrenda,elegirAccesorio} from './outfit-unico.js?v=2';
import {FAMILIAS,PALETA} from './outfit-estado.js';
import {crearVista} from './outfit-unico-vista.js?v=4';
import {crearBiblioteca} from './outfit-unico-biblioteca.js?v=3';

const root=document.getElementById('outfitScreen'),panel=root.querySelector('#outfitPanel');
const status=root.querySelector('#outfitEstado'),entry=document.getElementById('outfitEntrar');
const storageKey='tti-uno-modelo-unico-v3';
let products,state,view,biblioteca,returnFromCalculator=false,editorTab='top';
const NOMBRES={clasica:'Clásica',oversize:'Oversize',larga:'Manga larga',bermuda:'Bermuda',liso:'Jogger liso',cargo:'Cargo'};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const product=group=>products.find(p=>p.id===state[group+'Id']);
const seleccionInicial=()=>seleccionUnica(null,products);
const NOTAS={clasica:'Calce clásico, cómodo para todos los días.',oversize:'Hombros caídos y un calce más amplio y relajado.',larga:'Mangas largas y calce clásico.',bermuda:'Corte chino, largo a mitad de la rodilla y bolsillos laterales.',liso:'Pierna lisa, cintura elástica y puños en los tobillos.',cargo:'Bolsillos cargo laterales, cintura elástica y puños en los tobillos.'};
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{root.querySelector('#outfitGuardado').textContent='Tu navegador no permite guardar el look. Podés seguir probándolo durante esta visita.';}}
function accessories(key,title){return `<fieldset class="ou-fieldset"><legend>${title}</legend><div class="ou-color-options">${ACCESORIOS[key].map(o=>`<button type="button" class="ou-color-option ${state[key]===o.id?'is-selected':''}" data-accessory="${key}" data-value="${o.id}" aria-pressed="${state[key]===o.id}">${o.color?`<i class="ou-swatch" style="--swatch:${o.color}" aria-hidden="true"></i>`:''}${o.label}</button>`).join('')}</div></fieldset>`;}
function garments(group){
 const current=product(group),selected=current.family;
 return `<fieldset class="ou-fieldset"><legend>${group==='top'?'Elegí tu remera':'Elegí la prenda de abajo'}</legend><div class="ou-models">${Object.entries(PRENDAS).filter(([,p])=>p.group===group).map(([family])=>`<button type="button" class="ou-model ${selected===family?'is-selected':''}" data-family="${family}" data-group="${group}" aria-pressed="${selected===family}"><span>${NOMBRES[family]}<small>${products.filter(p=>p.family===family).length} colores</small></span></button>`).join('')}</div><div class="ou-color-title">Color <strong>${esc(current.color)}</strong></div><div class="ou-color-options" role="group" aria-label="Colores de ${FAMILIAS[selected].nombre}">${products.filter(p=>p.family===selected).map(p=>`<button type="button" class="ou-color-option ${p.id===current.id?'is-selected':''}" data-product="${p.id}" data-group="${group}" aria-pressed="${p.id===current.id}"><i class="ou-swatch" style="--swatch:${PALETA[group][p.color]||'#aaa'}" aria-hidden="true"></i>${esc(p.color)}</button>`).join('')}</div></fieldset>`;
}
function clothesPanel(){return `<div class="ou-panel-heading"><div class="ou-editor-heading"><div><span class="ou-eyebrow">A tu manera</span><h2>Armá tu look.</h2></div><button type="button" class="ou-link ou-open-library" data-all-products>Ver todo ↗</button></div><p>Combiná tus favoritos.</p></div><div class="ou-editor-tabs" role="tablist" aria-label="Qué querés cambiar">${[['top','Remeras'],['bottom','Joggers y bermudas'],['extras','Zapatillas y gorra']].map(([key,label])=>`<button type="button" role="tab" id="outfitTab-${key}" aria-controls="outfitControls" aria-selected="${editorTab===key}" data-editor-tab="${key}">${label}</button>`).join('')}</div><div id="outfitControls" role="tabpanel" aria-labelledby="outfitTab-${editorTab}">${editorTab==='extras'?accessories('shoes','Zapatillas')+accessories('cap','Gorra')+'<div class="ou-watch-note"><span aria-hidden="true">◷</span> Reloj metálico incluido</div>':garments(editorTab)}</div>`;}
function summary(){
  return `<div class="ou-summary-intro"><h2>Un paso más.</h2><p>Calculá el talle de tus prendas y seguí en la tienda.</p></div><aside class="ou-shipping-note"><strong>Tu look completo, con ENVÍO GRATIS.</strong><p>Armalo en la tienda sumando estas dos prendas.</p></aside>${['top','bottom'].map(group=>{const p=product(group);return `<article class="ou-product-card"><img src="${p.image}" alt="Referencia del catálogo: ${esc(p.name)}"><div><span class="ou-eyebrow">Prenda TTi · ${esc(p.color)}</span><h3>${FAMILIAS[p.family].nombre}</h3><p>Color: <strong>${esc(p.color)}</strong></p></div><div class="ou-product-actions"><button type="button" class="ou-primary" data-calculate="${group}">Calculá tu talle</button><a class="ou-secondary" href="${p.url}" target="_blank" rel="noopener noreferrer">Ver en la tienda ↗</a></div></article>`;}).join('')}<button type="button" class="ou-link" data-step="2">Seguir combinando</button><p class="ou-fineprint">Accesorios para visualizar el look.</p>`;
}
function render(){
  const labels=['','Combiná','Talle y compra'];
  root.querySelectorAll('.ou-steps [data-step]').forEach(b=>{b.hidden=Number(b.dataset.step)===1;b.textContent=labels[Number(b.dataset.step)-1];const active=Number(b.dataset.step)===state.step;b.classList.toggle('is-current',active);if(active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  panel.innerHTML=state.step===3?summary():clothesPanel();
  root.querySelector('#outfitPrev').hidden=state.step<=2;root.querySelector('#outfitNext').hidden=state.step===3;
  root.querySelector('#outfitNext').disabled=false;
  root.querySelector('#outfitNext').textContent='Calculá tu talle y armá tu look en la tienda →';
  root.querySelector('#outfitReiniciar').textContent='Reiniciar';
  root.querySelector('#outfitGuardado').textContent='Tu look se guarda automáticamente.';
}
function update(){
  const top=product('top'),bottom=product('bottom');
  root.querySelector('#outfitLookTitulo').textContent=NOMBRES[top.family]+' + '+NOMBRES[bottom.family];
  root.querySelector('#outfitLookColores').textContent=top.color+' / '+bottom.color;
  for(const [key,p]of [['Top',top],['Bottom',bottom]]){const img=root.querySelector('#outfitMini'+key);img.src=p.image;img.alt=p.name;}
  status.textContent='Actualizando tu look…';view.actualizar({...state},top,bottom);save();
}
function step(value){
  state.step=Math.max(2,Math.min(3,value));render();save();root.querySelector('.ou-editor').scrollTop=0;
}
function show(){if(!products)return;TTI.nav.ocultarTodas();root.style.display='grid';location.hash='outfit';render();update();window.scrollTo(0,0);}
function calculate(group){
  save();returnFromCalculator=true;
  const family=product(group).family,screens={clasica:'talleRemeraScreen',oversize:'talleOversizeScreen',larga:'talleRemeraScreen',bermuda:'talleBermudaScreen',liso:'talleJoggerScreen',cargo:'talleJoggerScreen'};
  window[FAMILIAS[family].calculadora]();
  const back=document.getElementById(screens[family]).querySelector('.btn-top-volver');back.textContent='Volver a mi outfit';back.dataset.fixedOutfitReturn='true';
  document.getElementById('outfitVolverCalculadora').hidden=false;
}
function returnToLook(){
  returnFromCalculator=false;document.getElementById('outfitVolverCalculadora').hidden=true;
  document.querySelectorAll('[data-fixed-outfit-return]').forEach(b=>{b.textContent='Volver';delete b.dataset.fixedOutfitReturn;});show();
}
document.addEventListener('click',e=>{if(returnFromCalculator&&e.target.closest('[data-fixed-outfit-return]')){e.preventDefault();e.stopPropagation();returnToLook();}},true);
document.getElementById('outfitVolverCalculadora').onclick=returnToLook;
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.editorTab){editorTab=b.dataset.editorTab;render();root.querySelector('.ou-editor').scrollTop=0;root.querySelector(`[data-editor-tab="${editorTab}"]`).focus({preventScroll:true});return;}
  if(b.hasAttribute('data-all-products')){biblioteca.abrir({...state});return;}
  if(b.dataset.step){step(Number(b.dataset.step));return;}
  if(b.dataset.family){const current=product(b.dataset.group),family=b.dataset.family;const p=products.find(p=>p.family===family&&p.color===current.color)||products.find(p=>p.id===PRENDAS[family]?.id);if(p&&elegirPrenda(state,b.dataset.group,p.id,products)){render();update();}return;}
  if(b.dataset.product&&elegirPrenda(state,b.dataset.group,b.dataset.product,products)){render();update();return;}
  if(b.dataset.accessory&&elegirAccesorio(state,b.dataset.accessory,b.dataset.value)){render();update();return;}
  if(b.dataset.calculate){calculate(b.dataset.calculate);return;}
});
root.querySelector('#outfitPrev').onclick=()=>step(state.step-1);root.querySelector('#outfitNext').onclick=()=>step(state.step+1);
root.querySelector('#outfitInicio').onclick=()=>{root.style.display='none';location.hash='';TTI.nav.mostrarBienvenida();};
root.querySelector('#outfitReiniciar').onclick=()=>{state=seleccionInicial();editorTab='top';render();update();window.scrollTo(0,0);};
const references=document.getElementById('outfitReferencias');
root.querySelector('#outfitFotos span').textContent='Fotos del producto';
root.querySelector('#outfitFotos').onclick=()=>{
  references.querySelector('#outfitRefContent').innerHTML=['top','bottom'].map(group=>{const p=product(group);return `<article><h3>${FAMILIAS[p.family].nombre} · ${esc(p.color)}</h3><img src="${p.image}" alt="Referencia del catálogo: ${esc(p.name)}"><p>${NOTAS[p.family]}</p><a href="${p.url}" target="_blank" rel="noopener noreferrer">Ver ficha original ↗</a></article>`;}).join('');references.showModal();
};
references.querySelector('button').onclick=()=>references.close();references.addEventListener('click',e=>{if(e.target===references)references.close();});
window.abrirOutfit=show;
try{
  const availabilityResponse=await fetch('data/outfit-unico-disponible.json',{cache:'no-cache'});
  if(!availabilityResponse.ok)throw Error('No se pudo verificar la biblioteca del modelo.');
  const availability=await availabilityResponse.json();
  if(availability.pendingCount!==0||availability.ready!==35)throw Error('Hay fotografías pendientes del modelo único.');
  const response=await fetch('data/outfit-catalogo.json');if(!response.ok)throw Error('No se pudo cargar el catálogo');
  products=(await response.json()).products;verificarCatalogo(products);
  let saved=null;try{saved=JSON.parse(localStorage.getItem(storageKey)||localStorage.getItem('tti-uno-modelos-v2')||localStorage.getItem('tti-uno-modelos-v1'));}catch{}
  state=seleccionUnica(saved,products);
  biblioteca=crearBiblioteca(root,products,p=>{elegirPrenda(state,esSuperior(p)?'top':'bottom',p.id,products);editorTab=esSuperior(p)?'top':'bottom';state.step=2;render();update();});
  render();view=crearVista(root.querySelector('#outfitCanvas'),text=>{status.textContent=text;});update();
  entry.disabled=false;entry.textContent='Armá tu outfit →';if(location.hash==='#outfit')show();
}catch(error){status.textContent='No pudimos cargar los modelos. Recargá la página para reintentar.';entry.textContent='No se pudo cargar Armá tu outfit';console.error(error);}
