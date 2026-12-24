export function ambienteParaFecha(fecha,modo='auto') {
  const opciones=['navidad','verano','otono','invierno','primavera'];
  if(opciones.includes(modo))return modo;
  const dia=(fecha.getMonth()+1)*100+fecha.getDate();
  if(dia>=1201||dia<=106)return 'navidad';
  if(dia>=1221||dia<321)return 'verano';
  if(dia<621)return 'otono';
  if(dia<921)return 'invierno';
  return 'primavera';
}
if(typeof document!=='undefined') {
  let modo='navidad';
  const aplicar=()=>{document.documentElement.dataset.ambiente=ambienteParaFecha(new Date(),modo);};
  fetch('data/ambiente.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Ambiente no disponible');return r.json();}).then(config=>{modo=config.modo;aplicar();}).catch(()=>aplicar());
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)aplicar();});
  setInterval(aplicar,60*60*1000);
  aplicar();
}
