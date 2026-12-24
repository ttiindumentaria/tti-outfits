/* Frases de fiestas, solo en portada. Pausa al salir y al ocultar la pestaña. */
(function() {
  var frases = [
    'En estas fiestas, enfocate en lo esencial.',
    'Que lo pases de 10, con los tuyos.',
    'Lo importante es quiénes tenés al lado.',
    'Celebremos un nacimiento que cambió la historia.',
    'Que cierres bien el año y arranques un gran 2027.',
    'Desde TTi, te deseamos unas hermosas fiestas.'
  ];
  var portada = document.getElementById('welcomeScreen');
  var texto = document.getElementById('fiestasFrase');
  var boton = document.getElementById('fiestasPausa');
  var movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pausado = false;
  var indice = 0;
  var espera;
  var transicion;
  var grupoLuces = 0;

  function disponible() {
    return document.documentElement.dataset.ambiente === 'navidad' && !pausado && !document.hidden && portada.style.display !== 'none';
  }
  function detener() {
    clearTimeout(espera);
    clearTimeout(transicion);
    texto.classList.remove('is-saliendo');
  }
  function programar() {
    detener();
    if (!disponible()) return;
    espera = setTimeout(function() {
      texto.classList.add('is-saliendo');
      transicion = setTimeout(function() {
        if (!disponible()) { detener(); return; }
        indice = (indice + 1) % frases.length;
        texto.textContent = frases[indice];
        texto.classList.remove('is-saliendo');
        programar();
      }, 300);
    }, 1700);
  }
  function actualizarBoton() {
    boton.textContent = pausado ? '▶' : 'Ⅱ';
    boton.setAttribute('aria-label', pausado ? 'Reanudar frases de fiestas' : 'Pausar frases de fiestas');
    boton.setAttribute('aria-pressed', pausado ? 'true' : 'false');
  }
  boton.addEventListener('click', function() {
    pausado = !pausado;
    actualizarBoton();
    programar();
  });
  movimientoReducido.addEventListener('change', function() {
    programar();
  });
  new MutationObserver(programar).observe(portada, { attributes: true, attributeFilter: ['style'] });
  document.addEventListener('visibilitychange', programar);
  // Un recorrido continuo baja y vuelve a subir alrededor de cada grupo.
  function decorarBotones(acciones) {
  var idHalo = 'fiestasHalo' + grupoLuces;
  var idMascara = 'fiestasProfundidad' + grupoLuces++;
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'fiestas-tira');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  acciones.appendChild(svg);
  function dibujarLuces() {
    var ancho = acciones.clientWidth;
    if (!ancho) return;
    var alto = acciones.clientHeight;
    var leds = '';
    var camino = '';
    var vueltas = 1.85;
    // El cable baja en espiral por un borde y vuelve por el otro.
    function punto(t, regreso) {
      var fase = t * Math.PI * 2 * vueltas;
      return {
        x: regreso ? ancho + 24 + Math.sin(fase * .86 + 1.1) * (13 + 3 * Math.cos(t * 5)) : 20 + Math.sin(fase) * (12 + 5 * Math.sin(t * 4)) + 2 * Math.sin(t * 9),
        y: 14 + t * (alto + 4)
      };
    }
    function luz(x, y, giro, indice) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + giro + ')">' +
        '<circle r="13" fill="url(#' + idHalo + ')"/>' +
        '<path d="M0 -7V-3" stroke="#7b7257" stroke-width="1.1"/>' +
        '<rect x="-2" y="-4" width="4" height="3" rx="1" fill="#8f815c"/>' +
        '<ellipse rx="3.5" ry="5.1" fill="' + (indice % 3 ? '#ffdc91' : '#fff0c4') + '"/>' +
        '<ellipse cx="-.65" cy="-.8" rx="1.1" ry="2.3" fill="#fffbe6"/>' +
        '</g>';
    }
    for (var paso = 0; paso <= 180; paso++) {
      var p = punto(paso / 180, false);
      camino += (paso ? ' L' : 'M') + p.x + ' ' + p.y;
    }
    // Una caída redondeada, por debajo del último botón, une ambos recorridos.
    var fin = punto(1, false);
    var retorno = punto(1, true);
    camino += ' C' + (fin.x + 38) + ' ' + (alto + 46) + ' ' + (retorno.x - 38) + ' ' + (alto + 46) + ' ' + retorno.x + ' ' + retorno.y;
    for (var vuelta = 179; vuelta >= 0; vuelta--) {
      var q = punto(vuelta / 180, true);
      camino += ' L' + q.x + ' ' + q.y;
    }
    for (var lado = 0; lado < 2; lado++) {
      for (var j = 0; j < 11; j++) {
        var t = (j + .35 + .13 * Math.sin(j * 2.3)) / 11;
        var pos = punto(t, lado === 1);
        var siguiente = punto(t + .002, lado === 1);
        var giro = Math.atan2(siguiente.y - pos.y, siguiente.x - pos.x) * 180 / Math.PI - 90;
        leds += luz(pos.x, pos.y, giro, j);
      }
    }
    for (var k = 1; k < 4; k++) {
      var b = k / 4;
      var inv = 1 - b;
      var bx = inv * inv * inv * fin.x + 3 * inv * inv * b * (fin.x + 38) + 3 * inv * b * b * (retorno.x - 38) + b * b * b * retorno.x;
      var by = inv * inv * inv * fin.y + 3 * inv * inv * b * (alto + 46) + 3 * inv * b * b * (alto + 46) + b * b * b * retorno.y;
      leds += luz(bx, by, 0, k);
    }
    svg.setAttribute('viewBox', '0 0 ' + (ancho + 44) + ' ' + (alto + 52));
    var masque = '<rect width="100%" height="100%" fill="white"/>';
    var botones = acciones.querySelectorAll('.welcome-cta, a.btn-premium-primary, .btn-ver-promos, .btn-whatsapp');
    Array.prototype.forEach.call(botones, function(elemento, indiceBoton) {
      if (indiceBoton % 2 === 0) {
        masque += '<rect x="22" y="' + (elemento.offsetTop + 20) + '" width="' + ancho + '" height="' + elemento.offsetHeight + '" rx="12" fill="black"/>';
      }
    });
    svg.innerHTML = '<defs><radialGradient id="' + idHalo + '"><stop stop-color="#ffce71" stop-opacity=".75"/><stop offset=".35" stop-color="#ffc55e" stop-opacity=".22"/><stop offset="1" stop-color="#ffce71" stop-opacity="0"/></radialGradient><mask id="' + idMascara + '">' + masque + '</mask></defs><g mask="url(#' + idMascara + ')"><path d="' + camino + '" fill="none" stroke="#918469" stroke-width=".9" stroke-opacity=".55" stroke-linecap="round" stroke-linejoin="round"/>' + leds + '</g>';
  }
  new ResizeObserver(dibujarLuces).observe(acciones);
  document.fonts.ready.then(dibujarLuces);
  dibujarLuces();
  }
  if(!document.documentElement.dataset.ambiente)Array.prototype.forEach.call(document.querySelectorAll('.welcome-actions, .result-premium-actions'), decorarBotones);
  // Destellos continuos y suaves, detrás del contenido y sin sonido.
  var pantallas = document.querySelectorAll('.welcome, .talle-screen');
  Array.prototype.forEach.call(pantallas, function(pantalla) {
    var fondo = document.createElement('div');
    fondo.className = 'fiestas-fuegos';
    fondo.setAttribute('aria-hidden', 'true');
    pantalla.insertBefore(fondo, pantalla.firstChild);
  });
  var proximoDestello;
  var ladoDestello = false;
  var coloresDestello = ['dorado', 'plateado', 'rojo', 'verde', 'azul'];
  var colorDestello = 0;
  var zonaDestello = 0;
  function lanzarDestello() {
    clearTimeout(proximoDestello);
    if(document.documentElement.dataset.ambiente && document.documentElement.dataset.ambiente!=='navidad')return;
    if (!document.hidden) {
      Array.prototype.some.call(pantallas, function(pantalla) {
        if (getComputedStyle(pantalla).display === 'none') return false;
        var fondo = pantalla.querySelector('.fiestas-fuegos');
        var fuego = document.createElement('img');
        fuego.src = 'img/navidad-fuego-real.png';
        fuego.alt = '';
        fuego.decoding = 'async';
        fuego.setAttribute('class', 'fiestas-fuego fiestas-fuego--' + coloresDestello[colorDestello]);
        colorDestello = (colorDestello + 1) % coloresDestello.length;
        fuego.addEventListener('load', function() { fuego.classList.add('is-cargado'); });
        fuego.addEventListener('error', function() { fuego.remove(); });
        fuego.style.left = (ladoDestello ? 84 : 12) + '%';
        // En cada diez destellos, siete arriba y tres en el resto.
        var arriba = zonaDestello !== 2 && zonaDestello !== 5 && zonaDestello !== 8;
        fuego.style.top = (arriba ? 8 + Math.random() * 24 : 38 + Math.random() * 48) + '%';
        zonaDestello = (zonaDestello + 1) % 10;
        ladoDestello = !ladoDestello;
        fondo.appendChild(fuego);
        fuego.addEventListener('animationend', function(evento) {
          if (evento.target === fuego) fuego.remove();
        });
        return true;
      });
    }
    proximoDestello = setTimeout(lanzarDestello, 1600);
  }
  document.addEventListener('visibilitychange', function() {
    clearTimeout(proximoDestello);
    document.querySelectorAll('.fiestas-fuego').forEach(function(fuego) { fuego.remove(); });
    if (!document.hidden) proximoDestello = setTimeout(lanzarDestello, 700);
  });
  proximoDestello = setTimeout(lanzarDestello, 700);
  actualizarBoton();
  programar();
})();
