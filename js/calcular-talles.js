/* =============================================
   CALCULAR TALLES - Lógica central de reparación
   ============================================= */

var TTI = TTI || {};
TTI.talles = TTI.talles || {};

// Auxiliar para validación y limpieza de inputs
TTI.talles.validarInput = function(valor) {
  if (!valor) return null;
  var num = parseFloat(valor.toString().replace(",", "."));
  if (isNaN(num) || num <= 0) return null;
  return num;
};

// El enlace conserva las medidas usadas para obtener el resultado visible.
TTI.talles.actualizarWhatsApp = function(resultado, prenda, medida, valor, talle) {
  var enlace = document.querySelector('#' + resultado + ' .btn-whatsapp');
  if (!enlace) return;
  var mensaje = '¡Hola! Vengo de usar TTi Uno para calcular mi talle de ' + prenda +
    '. Ingresé ' + valor.toString().replace('.', ',') + ' cm de ' + medida +
    ' en plano.';
  var resumen = document.querySelector('#' + resultado + ' .result-premium-measure');
  if (resumen) mensaje = '¡Hola! Vengo de usar TTi Uno para calcular mi talle de ' + prenda + '. ' + resumen.textContent.replace('Ingresaste', 'Ingresé').replace('También ingresaste', 'También ingresé');
  mensaje += ' La app me sugirió talle ' + talle + '. Quería consultarles algo.';
  enlace.href = 'https://wa.me/5491157365177?text=' + encodeURIComponent(mensaje);
};

// Resumir únicamente las medidas que ingresó la persona.
TTI.talles.mostrarMedidas = function(destino, principal, esCintura, opcionales) {
  var formato = function(valor) { return valor.toString().replace('.', ','); };
  var texto = esCintura
    ? 'Ingresaste ' + formato(principal) + ' cm en plano, que equivalen a ' + formato(principal * 2) + ' cm de contorno.'
    : 'Ingresaste ' + formato(principal) + ' cm de ancho.';
  var adicionales = [];
  opcionales.forEach(function(campo) {
    var input = document.getElementById(campo.id);
    var valor = TTI.talles.validarInput(input.value);
    if (valor !== null && isFinite(valor)) adicionales.push(formato(valor) + ' cm de ' + campo.nombre);
  });
  if (adicionales.length) texto += ' También ingresaste ' + adicionales.join(' y ') + '.';
  document.getElementById(destino).textContent = texto;
};

// ---- REMERA ----
TTI.talles.remera = {
  sugerir: function(ancho) {
    var rangos = TTI.constantes.talles.remera.rangos;
    if (ancho < rangos.min || ancho > rangos.max) return "OUT";
    if (ancho <= rangos.M) return "M";
    if (ancho <= rangos.L) return "L";
    if (ancho <= rangos.XL) return "XL";
    return "XXL";
  },

  iniciar: function() {
    var self = this;
    var btn = document.getElementById('btnCalcularTalle');
    if (!btn) return;

    // Eliminar listeners previos para evitar duplicados
    var newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener('click', function(e) {
      e.preventDefault();
      var anchoRaw = document.getElementById('anchoInput').value;
      var ancho = TTI.talles.validarInput(anchoRaw);
      
      var errorBox = document.getElementById('talleError');
      var resBox = document.getElementById('talleResultado');

      if (ancho === null) {
        alert('Por favor, ingresá un ancho válido (ej: 54).');
        return;
      }

      var t = self.sugerir(ancho);
      if (t === "OUT") {
        resBox.style.display = 'none';
        errorBox.style.display = 'block';
        return;
      }

      errorBox.style.display = 'none';
      document.getElementById('talleSugerido').innerText = t;
      TTI.talles.mostrarMedidas('talleRemeraMedidas', ancho, false, [{id: 'largoInput', nombre: 'largo'}]);
      TTI.talles.actualizarWhatsApp('talleResultado', 'remera clásica', 'ancho', ancho, t);
      
      // Lógica de talle alternativo (más al cuerpo)
      var orden = TTI.constantes.talles.remera.orden;
      var i = orden.indexOf(t);
      var altCont = document.getElementById('talleAlternativoCont');
      var altVal = document.getElementById('talleSugeridoMenor');
      
      if (i > 0) {
        altVal.innerText = orden[i-1];
        altCont.style.display = 'block';
      } else {
        altCont.style.display = 'none';
      }

      resBox.style.display = 'block';
      document.dispatchEvent(new Event('tti:resultado-talle'));
      resBox.focus({ preventScroll: true });
      resBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Botón borrar datos remera
    var btnClear = document.getElementById('btnLimpiarTalleRemera');
    if (btnClear) {
      btnClear.addEventListener('click', function() {
        document.getElementById('anchoInput').value = '';
        document.getElementById('largoInput').value = '';
        document.getElementById('talleError').style.display = 'none';
        document.getElementById('talleResultado').style.display = 'none';
      });
    }
  }
};

// ---- JOGGER ----
TTI.talles.jogger = {
  iniciar: function() {
    var btn = document.getElementById("btnCalcularTalleJogger");
    if (!btn) return;

    var newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener("click", function(e) {
      e.preventDefault();
      var tabla = TTI.constantes.talles.jogger;
      var cPlano = TTI.talles.validarInput(document.getElementById("cinturaJoggerInput").value);
      var errorBox = document.getElementById("talleJoggerError");
      var resBox = document.getElementById("talleJoggerResultado");

      if (cPlano === null) {
        alert("Ingresá la medida de cintura en plano.");
        return;
      }

      var cinturaTotal = cPlano * 2;
      var min = tabla[0].cinturaMin;
      var max = tabla[tabla.length - 1].cinturaMax;

      if (cinturaTotal < min || cinturaTotal > max) {
        resBox.style.display = "none";
        errorBox.style.display = "block";
        errorBox.textContent = "Medidas fuera de rango. Escribinos y te asesoramos.";
        return;
      }

      errorBox.style.display = "none";
      var talleBase = tabla[0];
      var idx = 0;
      for (var i = 0; i < tabla.length; i++) {
        if (cinturaTotal >= tabla[i].cinturaMin && cinturaTotal <= tabla[i].cinturaMax) {
          talleBase = tabla[i];
          idx = i;
          break;
        }
      }

      document.getElementById("talleJoggerSugerido").textContent = talleBase.talle;
      TTI.talles.mostrarMedidas('talleJoggerMedidas', cPlano, true, [{id: 'tiroJoggerInput', nombre: 'tiro'}, {id: 'largoJoggerInput', nombre: 'largo'}]);
      TTI.talles.actualizarWhatsApp("talleJoggerResultado", "jogger", "cintura", cPlano, talleBase.talle);
      
      var altCont = document.getElementById("talleJoggerAlternativoCont");
      var altVal = document.getElementById("talleJoggerSugeridoMayor");
      
      if (idx < tabla.length - 1) {
        altVal.textContent = "talle " + tabla[idx + 1].talle;
        altCont.style.display = "block";
      } else {
        altCont.style.display = "none";
      }

      resBox.style.display = "block";
      document.dispatchEvent(new Event('tti:resultado-talle'));
      resBox.focus({ preventScroll: true });
      resBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Botón borrar datos jogger
    var btnClear = document.getElementById("btnLimpiarTalleJogger");
    if (btnClear) {
      btnClear.addEventListener("click", function() {
        document.getElementById("cinturaJoggerInput").value = "";
        document.getElementById("tiroJoggerInput").value = "";
        document.getElementById("largoJoggerInput").value = "";
        document.getElementById("talleJoggerError").style.display = "none";
        document.getElementById("talleJoggerResultado").style.display = "none";
      });
    }
  }
};

// ---- BERMUDA ----
TTI.talles.bermuda = {
  iniciar: function() {
    var btn = document.getElementById("btnCalcularTalleBermuda");
    if (!btn) return;

    var newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener("click", function(e) {
      e.preventDefault();
      var tabla = TTI.constantes.talles.bermuda;
      var cPlano = TTI.talles.validarInput(document.getElementById("cinturaBermudaInput").value);
      var errorBox = document.getElementById("talleBermudaError");
      var resBox = document.getElementById("talleBermudaResultadoPremium");

      if (cPlano === null) {
        resBox.style.display = "none";
        errorBox.textContent = "Ingresá una medida válida de cintura en plano (ej: 44 cm).";
        errorBox.style.display = "block";
        document.getElementById("cinturaBermudaInput").focus();
        return;
      }

      var cinturaTotal = cPlano * 2;
      var globalMin = tabla[0].cintura - 3;
      var globalMax = tabla[tabla.length - 1].cintura + 3;

      if (cinturaTotal < globalMin || cinturaTotal > globalMax) {
        errorBox.textContent = "Medidas fuera de curva. Escribinos para asesorarte.";
        errorBox.style.display = "block";
        resBox.style.display = "none";
        return;
      }

      errorBox.style.display = "none";
      var mejor = tabla[0];
      var idx = 0;
      var mejorDiff = Math.abs(cinturaTotal - mejor.cintura);
      for (var i = 0; i < tabla.length; i++) {
        var diff = Math.abs(cinturaTotal - tabla[i].cintura);
        if (diff < mejorDiff) {
          mejor = tabla[i];
          mejorDiff = diff;
          idx = i;
        }
      }

      document.getElementById("talleBermudaSugerido").textContent = mejor.talle;
      TTI.talles.mostrarMedidas('talleBermudaInfoMedida', cPlano, true, [{id: 'tiroBermudaInput', nombre: 'tiro'}, {id: 'largoBermudaInput', nombre: 'largo'}]);
      TTI.talles.actualizarWhatsApp("talleBermudaResultadoPremium", "bermuda", "cintura", cPlano, mejor.talle);

      var altCont = document.getElementById("talleBermudaAlternativoCont");
      var altVal = document.getElementById("talleBermudaSugeridoMayor");
      
      if (idx < tabla.length - 1) {
        altVal.textContent = "talle " + tabla[idx + 1].talle;
        altCont.style.display = "block";
      } else {
        altCont.style.display = "none";
      }

      resBox.style.display = "block";
      document.dispatchEvent(new Event('tti:resultado-talle'));
      resBox.focus({ preventScroll: true });
      resBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Botón borrar datos bermuda
    var btnClear = document.getElementById("btnLimpiarTalleBermuda");
    if (btnClear) {
      btnClear.addEventListener("click", function() {
        document.getElementById("cinturaBermudaInput").value = "";
        document.getElementById("tiroBermudaInput").value = "";
        document.getElementById("largoBermudaInput").value = "";
        document.getElementById("talleBermudaError").style.display = "none";
        document.getElementById("talleBermudaResultadoPremium").style.display = "none";
      });
    }
  }
};

// ---- REMERA OVERSIZE ----
TTI.talles.oversize = {
  sugerir: function(ancho) {
    var rangos = TTI.constantes.talles.oversize.rangos;
    if (ancho < rangos.min || ancho > rangos.max) return "OUT";
    if (ancho <= rangos.M) return "M";
    if (ancho <= rangos.L) return "L";
    if (ancho <= rangos.XL) return "XL";
    return "XXL";
  },

  iniciar: function() {
    var self = this;
    var btn = document.getElementById('btnCalcularTalleOversize');
    if (!btn) return;

    var newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);

    newBtn.addEventListener('click', function(e) {
      e.preventDefault();
      var anchoRaw = document.getElementById('anchoOversizeInput').value;
      var ancho = TTI.talles.validarInput(anchoRaw);
      
      var errorBox = document.getElementById('talleOversizeError');
      var resBox = document.getElementById('talleOversizeResultado');

      if (ancho === null) {
        alert('Por favor, ingresá un ancho válido (ej: 63).');
        return;
      }

      var t = self.sugerir(ancho);
      if (t === "OUT") {
        resBox.style.display = 'none';
        errorBox.style.display = 'block';
        return;
      }

      errorBox.style.display = 'none';
      document.getElementById('talleOversizeSugerido').innerText = t;
      TTI.talles.mostrarMedidas('talleOversizeMedidas', ancho, false, [{id: 'largoOversizeInput', nombre: 'largo'}, {id: 'cinturaOversizeInput', nombre: 'cintura en plano'}]);
      TTI.talles.actualizarWhatsApp('talleOversizeResultado', 'remera oversize', 'ancho', ancho, t);
      
      var orden = TTI.constantes.talles.oversize.orden;
      var i = orden.indexOf(t);
      var altCont = document.getElementById('talleOversizeAlternativoCont');
      var altVal = document.getElementById('talleOversizeSugeridoMenor');
      
      if (i > 0) {
        altVal.innerText = orden[i-1];
        altCont.style.display = 'block';
      } else {
        altCont.style.display = 'none';
      }

      resBox.style.display = 'block';
      document.dispatchEvent(new Event('tti:resultado-talle'));
      resBox.focus({ preventScroll: true });
      resBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    var btnClear = document.getElementById('btnLimpiarTalleOversize');
    if (btnClear) {
      btnClear.addEventListener('click', function() {
        document.getElementById('anchoOversizeInput').value = '';
        document.getElementById('largoOversizeInput').value = '';
        document.getElementById('cinturaOversizeInput').value = '';
        document.getElementById('talleOversizeError').style.display = 'none';
        document.getElementById('talleOversizeResultado').style.display = 'none';
      });
    }
  }
};

TTI.talles.iniciar = function() {
  TTI.talles.remera.iniciar();
  TTI.talles.jogger.iniciar();
  TTI.talles.bermuda.iniciar();
  TTI.talles.oversize.iniciar();
};
