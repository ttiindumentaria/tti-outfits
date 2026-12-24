import {PRENDAS} from './outfit-modelos.js';
export const MODELO_UNICO={id:'base170',name:'Tu modelo',height:170,hair:'Corto clásico',hairColor:'Negro',beard:'Corta',body:'Media',image:'img/outfit/modelo-unico/base.png',watch:'Reloj de acero con malla metálica'};
export const ACCESORIOS={
 cap:[{id:'none',label:'Sin gorra'},{id:'blanca',label:'Blanca',color:'#eeece6'},{id:'oliva',label:'Oliva',color:'#596047'},{id:'negra',label:'Negra',color:'#252525'}],
 shoes:[{id:'none',label:'Sin calzado'},{id:'blancas',label:'Blancas',color:'#eeece6'},{id:'negras',label:'Negras',color:'#252525'},{id:'marrones',label:'Marrones',color:'#79543d'},{id:'gris claro',label:'Gris claro',color:'#b4b7b7'},{id:'celestes',label:'Celestes',color:'#9bb8c9'}]
};
export const esSuperior=p=>['clasica','oversize','larga'].includes(p.family);
export function rutaPrendaUnica(p){return (esSuperior(p)||p.family==='bermuda')?`img/outfit/modelo-unico/prendas/${p.id}.png`:`img/outfit/modelos/m01/bottoms/${p.id}.png`;}
export function rutaAccesorio(key,id){
 if(!ACCESORIOS[key]?.some(o=>o.id===id))throw Error('Accesorio inválido.');
 return id==='none'?null:`img/outfit/modelo-unico/accesorios/${key}-${id.replaceAll(' ','-')}.png`;
}
export function seleccionUnica(saved,products){
 const s={version:3,modelId:MODELO_UNICO.id,topId:PRENDAS.clasica.id,bottomId:PRENDAS.bermuda.id,cap:'none',shoes:'blancas',step:2};
 if(!saved||![1,2,3].includes(saved.version))return s;
 for(const group of ['top','bottom']){
  const id=saved.version===1?PRENDAS[saved[group]]?.id:saved[group+'Id'];
  if(products.some(p=>p.id===id&&esSuperior(p)===(group==='top')))s[group+'Id']=id;
 }
 for(const key of ['cap','shoes'])if(ACCESORIOS[key].some(o=>o.id===saved[key]))s[key]=saved[key];
 if(saved.version===3&&[1,2,3].includes(saved.step))s.step=Math.max(2,saved.step);
 return s;
}
export function elegirPrenda(s,group,id,products){
 if(!['top','bottom'].includes(group)||!products.some(p=>p.id===id&&esSuperior(p)===(group==='top')))return false;
 s[group+'Id']=id;return true;
}
export function elegirAccesorio(s,key,id){
 if(!ACCESORIOS[key]?.some(o=>o.id===id))return false;s[key]=id;return true;
}
// Las fotografías de accesorios conservan cámara, anatomía y pose de la base.
// Se usan a tamaño nativo, sin desplazar ni deformar la cabeza o los pies.
export function aplicarAccesorios(canvas,shoes,cap){
 const ctx=canvas.getContext('2d');
 function layer(image,from,to,fadeAtStart){
  if(!image)return;
  if(image.naturalWidth!==canvas.width||image.naturalHeight!==canvas.height)throw Error('Accesorio fuera de encuadre.');
  const mask=document.createElement('canvas');mask.width=canvas.width;mask.height=to-from;
  const c=mask.getContext('2d');c.drawImage(image,0,from,canvas.width,to-from,0,0,canvas.width,to-from);
  const gradient=c.createLinearGradient(0,0,0,mask.height);
  if(fadeAtStart){gradient.addColorStop(0,'#0000');gradient.addColorStop(14/mask.height,'#000');gradient.addColorStop(1,'#000');}
  else{gradient.addColorStop(0,'#000');gradient.addColorStop(1-12/mask.height,'#000');gradient.addColorStop(1,'#0000');}
  c.globalCompositeOperation='destination-in';c.fillStyle=gradient;c.fillRect(0,0,mask.width,mask.height);ctx.drawImage(mask,0,from);
 }
 layer(shoes,1360,canvas.height,true);layer(cap,0,265,false);return canvas;
}
