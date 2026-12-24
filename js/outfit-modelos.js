// Biblioteca de personajes de referencia. Las alturas/edades son atributos del
// personaje ficticio; no son medidas obtenidas de una fotografía o del usuario.
export const MODELOS=[
  {id:'m01',name:'Modelo 1',age:35,height:178,body:'Media',skin:'Medio',hair:'Medio texturado',hairColor:'Castaño',beard:'Corta',ready:true,image:'img/outfit/modelos/m01/clasica-bermuda.png'},
  {id:'m02',name:'Modelo 2',age:24,height:188,body:'Delgada',skin:'Moreno',hair:'Corto clásico',hairColor:'Negro',beard:'Sin barba',ready:false},
  {id:'m03',name:'Modelo 3',age:47,height:170,body:'Robusta',skin:'Claro',hair:'Degradado',hairColor:'Canoso',beard:'Completa',ready:false},
  {id:'m04',name:'Modelo 4',age:58,height:182,body:'Media',skin:'Oscuro',hair:'Rapado',hairColor:'Negro',beard:'Corta',ready:false},
  {id:'m05',name:'Modelo 5',age:68,height:164,body:'Delgada',skin:'Medio',hair:'Corto clásico',hairColor:'Canoso',beard:'Media',ready:false},
  {id:'m06',name:'Modelo 6',age:32,height:194,body:'Atlética',skin:'Claro',hair:'Degradado',hairColor:'Rubio',beard:'Sombra',ready:false},
  {id:'m07',name:'Modelo 7',age:79,height:174,body:'Robusta',skin:'Moreno',hair:'Rapado',hairColor:'Canoso',beard:'Sin barba',ready:false},
  {id:'m08',name:'Modelo 8',age:26,height:158,body:'Atlética',skin:'Oscuro',hair:'Medio texturado',hairColor:'Castaño',beard:'Completa',ready:false}
];
export const PRENDAS={
  clasica:{id:'365087853',group:'top',color:'Manteca'},
  oversize:{id:'371179114',group:'top',color:'Arena'},
  larga:{id:'345236366',group:'top',color:'Negra'},
  bermuda:{id:'382914406',group:'bottom',color:'Negra'},
  liso:{id:'295682745',group:'bottom',color:'Beige'},
  cargo:{id:'296619391',group:'bottom',color:'Verde'}
};
export const EDADES=[[20,30],[31,45],[46,60],[61,80]];
export const ALTURAS=[[150,164],[165,174],[175,184],[185,200]];
export const rangoEdad=m=>EDADES.findIndex(([a,b])=>m.age>=a&&m.age<=b);
export const rangoAltura=m=>ALTURAS.findIndex(([a,b])=>m.height>=a&&m.height<=b);
export const alturaTexto=m=>(m.height/100).toFixed(2).replace('.',',')+' m';
export function filtrarModelos(filters={}){
  return MODELOS.filter(m=>Object.entries(filters).every(([key,value])=>{
    if(value==='')return true;
    if(key==='age')return String(rangoEdad(m))===String(value);
    if(key==='height')return String(rangoAltura(m))===String(value);
    return m[key]===value;
  }));
}
export function seleccionInicial(){return {version:1,modelId:'m01',top:'clasica',bottom:'bermuda',step:1};}
export function validarSeleccion(saved){
  const s=seleccionInicial();if(!saved||saved.version!==1)return s;
  if(MODELOS.some(m=>m.id===saved.modelId&&m.ready))s.modelId=saved.modelId;
  for(const key of ['top','bottom'])if(PRENDAS[saved[key]]?.group===key)s[key]=saved[key];
  if([1,2,3].includes(saved.step))s.step=saved.step;
  return s;
}
export function elegirFamilia(s,group,family){
  if(PRENDAS[family]?.group!==group)return false;
  s[group]=family;return true;
}
export function imagenLook(s){
  if(!MODELOS.some(m=>m.id===s.modelId&&m.ready)||PRENDAS[s.top]?.group!=='top'||PRENDAS[s.bottom]?.group!=='bottom')throw Error('Esta combinación todavía no está preparada.');
  return 'img/outfit/modelos/'+s.modelId+'/'+s.top+'-'+s.bottom+'.png';
}
export function verificarCatalogo(products){
  for(const [family,config]of Object.entries(PRENDAS)){
    const p=products.find(p=>p.id===config.id);
    if(!p||p.family!==family||p.color!==config.color||!p.pageVerified||!p.url.startsWith('https://www.tetelestai.com.ar/productos/'))throw Error('Falta la ficha verificada de '+family+'.');
  }
}
