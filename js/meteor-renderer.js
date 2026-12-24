// Video gráfico original, sin audio ni servicios externos.
export function dibujarMeteoros(canvas,seconds){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(0,0,w,h);
 const period=12;
 const shots=[
  {at:0,d:2.8,y:.08,drop:.25,reverse:false,seed:1},
  {at:2.2,d:3.1,y:.34,drop:.18,reverse:true,seed:2},
  {at:4.5,d:2.7,y:.6,drop:.17,reverse:false,seed:3},
  {at:6.6,d:3.2,y:.17,drop:.23,reverse:false,seed:4},
  {at:9,d:2.9,y:.69,drop:.16,reverse:true,seed:5},
  {at:10.8,d:3,y:.37,drop:.22,reverse:false,seed:6}
 ];
 const random=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);};
 function glow(x,y,r,alpha){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,`rgba(190,115,0,${alpha})`);g.addColorStop(.18,`rgba(232,163,12,${alpha*.8})`);g.addColorStop(.55,`rgba(248,199,51,${alpha*.25})`);g.addColorStop(1,'rgba(255,219,90,0)');
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 for(const s of shots){
  let age=((seconds-s.at)%period+period)%period;
  if(age>s.d+.65)continue;
  const t=age/s.d,dir=s.reverse?-1:1;
  const point=p=>({x:s.reverse?w+100-(w+200)*p:-100+(w+200)*p,y:h*(s.y+s.drop*p)+12*p*p});
  const fade=Math.min(1,age/.15)*Math.max(0,Math.min(1,(s.d+.4-age)/.5));
  const head=point(t),tail=.15;
  c.lineCap='round';
  // Estela de partículas que se estrecha y desaparece, sin puntas de flecha.
  for(let k=44;k>=1;k--){
   const f=k/44,p=t-tail*f;if(p<-.05)continue;
   const a=point(p),b=point(p+tail/44),strength=(1-f)**1.7*fade;
   c.strokeStyle=`rgba(220,158,20,${strength*.65})`;c.lineWidth=(1-f)*3+.2;
   c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
   if(k%3===0)glow(a.x,a.y,(1-f)*6+2,strength*.2);
  }
  // Polvo dorado con vida propia detrás del núcleo luminoso.
  for(let j=0;j<38;j++){
   const lag=random(j+s.seed*70)*.22,p=t-lag;
   if(p<0||p>1.05)continue;
   const q=point(p),spread=lag*80;
   const x=q.x-dir*random(j+33)*spread,y=q.y+(random(j+93)-.5)*spread;
   const flicker=.65+.35*Math.sin(age*17+j);
   const a=(1-lag/.22)*fade*flicker*.75;
   c.fillStyle=`rgba(199,132,0,${a})`;c.beginPath();c.arc(x,y,.3+random(j+41)*1.2,0,Math.PI*2);c.fill();
  }
  if(t<=1.1){
   glow(head.x,head.y,13,fade*.7);
   glow(head.x,head.y,5,fade);
   c.fillStyle=`rgba(255,242,183,${fade})`;c.beginPath();c.arc(head.x,head.y,1.8,0,Math.PI*2);c.fill();
  }
 }
}
