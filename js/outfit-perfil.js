// Rangos sin solapamientos. Solo se usan para elegir referencias visuales locales.
export const RANGOS = {
  age: [[20,30],[31,40],[41,50],[51,60],[61,70],[71,80],[81,90],[91,100]],
  weight: [[50,60],[61,70],[71,80],[81,90],[91,100],[101,110],[111,120]],
  stature: [[150,160],[161,170],[171,180],[181,190],[191,200]]
};
export function perfilInicial(){return {age:1,weight:2,stature:2};}
export function validarPerfil(value){
  const safe=perfilInicial();
  for(const key of Object.keys(RANGOS)) {
    if(Number.isInteger(value?.[key])&&value[key]>=0&&value[key]<RANGOS[key].length) safe[key]=value[key];
  }
  return safe;
}
export function etiquetaRango(key,index){
  const [min,max]=RANGOS[key][index];
  if(key==='stature') return (min/100).toFixed(2).replace('.',',')+' a '+(max/100).toFixed(2).replace('.',',')+' m';
  return min+' a '+max+(key==='age'?' años':' kg');
}
export function muestraFotografica(s){
  // Cuatro contexturas fotográficas independientes: nunca se estira una imagen.
  return {file:'img/outfit/personas-'+Math.floor(s.age/2)+'.png',column:s.body,row:s.age%2};
}
export function contexturaOrientativa(weight,stature){
  const w=RANGOS.weight[weight],h=RANGOS.stature[stature];
  const masaReferencia=((w[0]+w[1])/2)/(((h[0]+h[1])/350)**2);
  return masaReferencia<65?0:masaReferencia<85?1:masaReferencia<100?2:3;
}
