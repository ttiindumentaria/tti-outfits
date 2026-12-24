import {dibujarMeteoros} from './meteor-renderer.js?v=2';
const video=document.getElementById('estrellasVideo');
const canvas=document.getElementById('estrellasAlternativa');
const mobile=matchMedia('(max-width:599px)');
let frame=0,start=0,alternative=false;
let lastTime=0,loops=0,monitorTime=-1,lastProgress=performance.now();
function active(){return !document.hidden&&document.documentElement.dataset.ambiente==='navidad';}
function resizeCanvas(){
 const scale=Math.min(devicePixelRatio||1,1.5);
 canvas.width=Math.round(innerWidth*scale);canvas.height=Math.round(innerHeight*scale);
}
function animate(now){
 frame=0;if(!active()||!alternative)return;
 if(!start)start=now;
 dibujarMeteoros(canvas,(now-start)/1000);
 frame=requestAnimationFrame(animate);
}
function fallback(){
 alternative=true;video.pause();video.hidden=true;canvas.hidden=false;
 resizeCanvas();if(!frame&&active())frame=requestAnimationFrame(animate);
 video.dataset.renderer='canvas';
}
async function play(){
 if(!active()){video.pause();cancelAnimationFrame(frame);frame=0;return;}
 if(alternative){if(!frame)frame=requestAnimationFrame(animate);return;}
 try{await video.play();video.dataset.renderer='video';}catch(error){if(error.name!=='AbortError')fallback();}
}
function source(){
 alternative=false;canvas.hidden=true;video.hidden=false;cancelAnimationFrame(frame);frame=0;
 lastTime=0;loops=0;monitorTime=-1;lastProgress=performance.now();video.dataset.loops='0';
 video.muted=true;video.loop=true;video.src=mobile.matches?'/img/estrellas-doradas-vertical.webm?v=2':'/img/estrellas-doradas-horizontal.webm?v=2';
 video.load();play();
}
video.addEventListener('error',fallback);
video.addEventListener('canplay',play);
video.addEventListener('timeupdate',()=>{
 if(video.currentTime+.5<lastTime)video.dataset.loops=String(++loops);
 lastTime=video.currentTime;
});
video.addEventListener('ended',()=>{if(active()&&!alternative){video.currentTime=0;play();}});
// Si un navegador deja de avanzar al repetir el WebM, continuar el mismo
// movimiento en tiempo real en lugar de mostrar un cuadro detenido.
setInterval(()=>{
 const now=performance.now();
 if(!active()||alternative){lastProgress=now;return;}
 if(Math.abs(video.currentTime-monitorTime)>.01){monitorTime=video.currentTime;lastProgress=now;}
 else if(now-lastProgress>3500){fallback();return;}
 if(video.paused)play();
},1000);
mobile.addEventListener('change',source);
document.addEventListener('visibilitychange',play);
new MutationObserver(play).observe(document.documentElement,{attributes:true,attributeFilter:['data-ambiente']});
window.addEventListener('resize',()=>{if(alternative)resizeCanvas();});
source();
