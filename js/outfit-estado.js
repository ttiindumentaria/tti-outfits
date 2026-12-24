import {validarPerfil,perfilInicial} from './outfit-perfil.js';
export var FAMILIAS={
  clasica:{nombre:'Remera clásica manga corta',grupo:'top',calculadora:'irATalleRemera',nota:'Corte semientallado, algodón peinado. Silueta de prueba.'},
  oversize:{nombre:'Remera oversize',grupo:'top',calculadora:'irATalleOversize',nota:'Más volumen y hombro caído. Silueta de prueba.'},
  larga:{nombre:'Remera clásica manga larga',grupo:'top',calculadora:'irATalleRemera',nota:'Terminación con dobladillo, sin puño ni elástico. Silueta de prueba.'},
  bermuda:{nombre:'Bermuda corte chino',grupo:'bottom',calculadora:'irATalleBermuda',nota:'Cintura sin elástico, pasacintos, botón y cierre. Construcción de prueba.'},
  liso:{nombre:'Jogger liso',grupo:'bottom',calculadora:'irATalleJogger',nota:'Gabardina rígida; cintura y puños elastizados. Construcción de prueba.'},
  cargo:{nombre:'Jogger cargo',grupo:'bottom',calculadora:'irATalleJogger',nota:'Gabardina elastizada. Solapa lateral en punta, botón y ojal. Falta foto de detalle para aprobarla.'}
};
export var PALETA={
  top:{Negra:'#252525',Blanca:'#f7f6ef',Manteca:'#e9dfc9',Arena:'#b2a18b','Gris melange':'#999996','Gris topo':'#5f5d59',Verde:'#5f6650',Azul:'#253c57',Borravino:'#65343e','Gris plomo':'#666868'},
  bottom:{Negra:'#252525',Negro:'#252525',Beige:'#b7a487','Beige claro':'#d1c3a8',Verde:'#61674d',Gris:'#737572'},
  skin:['#e4b494','#c08b67','#97603d','#67432f'],
  cap:{blanca:'#eae9e3',oliva:'#596047',negra:'#252525'},
  shoes:{blancas:'#eeece6',negras:'#252525',marrones:'#79543d','gris claro':'#b4b7b7',celestes:'#9bb8c9'}
};
export function inicial(productos){return {version:1,...perfilInicial(),pose:0,hairColor:'castano',step:1,body:1,height:178,face:0,skin:1,hair:1,beard:0,cap:'none',shoes:'none',topId:(productos.find(p=>p.family==='clasica'&&p.color==='Manteca')||productos.find(p=>p.family==='clasica')).id,bottomId:(productos.find(p=>p.family==='bermuda'&&p.color==='Negra')||productos.find(p=>p.family==='bermuda')).id};}
export function validar(guardado,productos){
  var s=inicial(productos);if(!guardado||guardado.version!==1)return s;
  Object.assign(s,validarPerfil(guardado));
  if(Number.isInteger(guardado.pose)&&guardado.pose>=0&&guardado.pose<3)s.pose=guardado.pose;
  if(['negro','castano','rubio','canoso'].includes(guardado.hairColor))s.hairColor=guardado.hairColor;
  ['body','face','skin','hair'].forEach(k=>{if(Number.isInteger(guardado[k])&&guardado[k]>=0&&guardado[k]<4)s[k]=guardado[k];});
  if(Number.isInteger(guardado.beard)&&guardado.beard>=0&&guardado.beard<=4)s.beard=guardado.beard;
  if(Number.isFinite(guardado.height))s.height=Math.max(155,Math.min(200,Math.round(guardado.height)));
  if([1,2,3].includes(guardado.step))s.step=guardado.step;
  ['top','bottom'].forEach(grupo=>{var key=grupo+'Id';if(productos.some(p=>p.id===guardado[key]&&FAMILIAS[p.family].grupo===grupo))s[key]=guardado[key];});
  ['cap','shoes'].forEach(k=>{if(guardado[k]==='none'||Object.hasOwn(PALETA[k],guardado[k]))s[k]=guardado[k];});
  return s;
}
export function cambiarFamilia(s,grupo,familia,productos){
  if(!FAMILIAS[familia]||FAMILIAS[familia].grupo!==grupo)return;
  var anterior=productos.find(p=>p.id===s[grupo+'Id']);
  var siguiente=productos.find(p=>p.family===familia&&p.color===anterior.color)||productos.find(p=>p.family===familia);
  if(siguiente)s[grupo+'Id']=siguiente.id;
}
