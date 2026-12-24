// Une fotografías alineadas de una misma persona. La toma superior conserva
// juntos rostro, cuello, torso y brazos; no hay un recorte de cabeza ni tintes.
// El contorno del ruedo se registra expresamente para cada modelo y corte.
export function dibujarLook(canvas,top,bottom,hem,backgroundBounds){
  if(!hem||hem.length<4)throw Error('Falta el contorno revisado de esta prenda.');
  if(top.naturalWidth!==bottom.naturalWidth||top.naturalHeight!==bottom.naturalHeight)throw Error('Las fotografías no tienen el mismo encuadre.');
  canvas.width=top.naturalWidth;canvas.height=top.naturalHeight;
  const ctx=canvas.getContext('2d');ctx.drawImage(bottom,0,0);
  ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(canvas.width,0);
  for(let i=hem.length-1;i>=0;i--)ctx.lineTo(hem[i][0],hem[i][1]);
  ctx.closePath();ctx.clip();ctx.drawImage(top,0,0);ctx.restore();
  // Las tomas pueden tener pequeñas diferencias de exposición en el fondo.
  // Suavizar solo sus márgenes, fuera de la silueta, evita una línea horizontal.
  // La persona y las prendas conservan sus píxeles y proporciones originales.
  if(backgroundBounds){
    const [left,right]=backgroundBounds,y=620,h=380;
    const strip=document.createElement('canvas');strip.width=canvas.width;strip.height=h;
    const blend=strip.getContext('2d');blend.drawImage(top,0,y,canvas.width,h,0,0,canvas.width,h);
    const fade=blend.createLinearGradient(0,0,0,h);fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
    blend.globalCompositeOperation='destination-in';blend.fillStyle=fade;blend.fillRect(0,0,canvas.width,h);
    ctx.save();ctx.beginPath();ctx.rect(0,y,left,h);ctx.rect(right,y,canvas.width-right,h);ctx.clip();
    ctx.drawImage(bottom,0,0);ctx.drawImage(strip,0,y);ctx.restore();
  }
  return canvas;
}
