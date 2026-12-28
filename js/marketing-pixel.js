/* TTi Uno: medición de marketing opcional. Nunca lee campos de talle ni de perfil. */
(function () {
  'use strict';
  var PIXEL = '4032497260325234';
  var KEY = 'tti-marketing-consent-v1';
  var consent = null;
  var initialized = false;
  var pageSent = false;
  var sent = new Set();

  try { consent = localStorage.getItem(KEY); } catch (_) {}
  function saveChoice(choice) {
    consent = choice;
    try { localStorage.setItem(KEY, choice); } catch (_) {}
  }
  function startPixel() {
    if (consent !== 'yes') return;
    try {
      if (!initialized) {
        if (!window.fbq) {
          var n = window.fbq = function () {
            if (n.callMethod) n.callMethod.apply(n, arguments);
            else n.queue.push(arguments);
          };
          if (!window._fbq) window._fbq = n;
          n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
          var script = document.createElement('script');
          script.src = 'https://connect.facebook.net/en_US/fbevents.js';
          script.async = true;
          document.head.appendChild(script);
        }
        window.fbq('consent', 'grant');
        window.fbq('set', 'autoConfig', false, PIXEL);
        window.fbq('init', PIXEL);
        initialized = true;
      } else {
        window.fbq('consent', 'grant');
      }
      if (!pageSent) {
        window.fbq('track', 'PageView');
        pageSent = true;
      }
    } catch (_) { /* nunca bloquear la aplicación */ }
  }
  function track(name) {
    if (consent !== 'yes' || !initialized || sent.has(name)) return;
    try {
      window.fbq('trackCustom', name);
      sent.add(name);
    } catch (_) {}
  }

  // Solo eventos de uso general: ninguna medida, talle, color, dato de perfil
  // ni contenido de formularios viaja como parámetro a Meta.
  document.addEventListener('tti:resultado-talle', function () {
    track('TTiUnoSizeRecommended');
  });
  document.addEventListener('tti:outfit-iniciado', function () {
    track('TTiUnoOutfitStarted');
  });
  document.addEventListener('tti:outfit-listo', function () {
    track('TTiUnoOutfitCompleted');
  });
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    try {
      var url = new URL(link.href);
      if (url.protocol === 'https:' && ['www.tetelestai.com.ar','tetelestai.com.ar'].includes(url.hostname)) {
        track('TTiUnoStoreClick');
      }
    } catch (_) {}
  }, true);

  // Aviso en el flujo de la página, no flotante: no cubre botones.
  var panel = document.createElement('section');
  panel.className = 'tti-privacy';
  panel.setAttribute('aria-label', 'Preferencias de privacidad');
  panel.innerHTML =
    '<div class="tti-privacy-inner">' +
    '<div id="tti-privacy-options" hidden>' +
    '<p><strong>Cookies de marketing</strong> · Si aceptás, usamos Meta Pixel para medir visitas y acciones generales, y mostrar publicidad relevante. Meta recibe información técnica y cookies; no enviamos tus medidas ni el talle sugerido. Podés seguir usando TTi Uno sin aceptar. <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">Privacidad de Meta</a>.</p>' +
    '<div class="tti-privacy-actions"><button type="button" data-choice="no">Rechazar</button><button type="button" data-choice="yes">Aceptar marketing</button></div></div>' +
    '<button type="button" class="tti-privacy-settings" aria-expanded="false" aria-controls="tti-privacy-options">Preferencias de cookies</button></div>';
  document.body.insertBefore(panel, document.body.firstChild);
  var options = panel.querySelector('#tti-privacy-options');
  var settings = panel.querySelector('.tti-privacy-settings');
  function openOptions(open) {
    options.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
    // En primera visita no hay elección preseleccionada.
    settings.hidden = consent === null && open;
  }
  panel.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    if (button === settings) { openOptions(options.hidden); return; }
    var choice = button.dataset.choice;
    if (choice !== 'yes' && choice !== 'no') return;
    saveChoice(choice);
    if (choice === 'yes') startPixel();
    else if (initialized) {
      try { window.fbq('consent', 'revoke'); } catch (_) {}
    }
    openOptions(false);
  });
  openOptions(consent !== 'yes' && consent !== 'no');
  if (consent === 'yes') startPixel();
}());
