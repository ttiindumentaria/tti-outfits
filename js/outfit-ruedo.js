// Interpola el contorno fotográfico registrado, sin modificar la imagen.
export function alturaRuedo(points,x){
  if(!Array.isArray(points)||points.length<2)throw Error('Falta el ruedo completo.');
  for(let i=1;i<points.length;i++){
    const [xa,ya]=points[i-1],[xb,yb]=points[i];
    if(x>=xa&&x<=xb&&xb>xa)return ya+(yb-ya)*(x-xa)/(xb-xa);
  }
  throw Error('El contorno no cubre el frente de la prenda.');
}
export function verificarRemeraPorFuera(points,maxDrawstringY){
  if(!Number.isFinite(maxDrawstringY))throw Error('Falta la referencia de cintura.');
  for(const x of [480,520,560])if(alturaRuedo(points,x)<maxDrawstringY+5)throw Error('La remera debe cubrir la cintura y el cordón por fuera.');
  return true;
}
