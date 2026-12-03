/* global TrelloPowerUp, FESTIVOS */
// Aviso de festivos al registrar una fórmula en Trello - Farmacia Sendino
var DIAS_AVISO = 5;               // días posteriores a la fecha de registro que se revisan
var MINUTOS_TARJETA_NUEVA = 30;   // el aviso emergente solo sale en tarjetas recién creadas

var DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function clave(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
// La fecha de creación de una tarjeta va dentro de su id (primeros 8 caracteres = segundos)
function fechaCreacion(id) { return new Date(parseInt(id.substring(0, 8), 16) * 1000); }
function corta(d) { return d.getDate() + '/' + (d.getMonth() + 1); }

function festivosProximos(desde) {
  var res = [];
  for (var i = 1; i <= DIAS_AVISO; i++) {
    var d = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + i);
    var nombre = FESTIVOS[clave(d)];
    if (nombre) res.push({ fecha: d, nombre: nombre });
  }
  return res;
}

// Se guarda en el navegador (no en Trello) qué tarjetas ya han avisado, para no repetir
function yaAvisado(id) { try { return localStorage.getItem('aviso-festivo-' + id) === '1'; } catch (e) { return false; } }
function marcarAvisado(id) { try { localStorage.setItem('aviso-festivo-' + id, '1'); } catch (e) {} }

function analizar(t) {
  return t.card('id').then(function (card) {
    var creada = fechaCreacion(card.id);
    var lista = festivosProximos(creada);
    if (!lista.length) return [];

    var reciente = (Date.now() - creada.getTime()) < MINUTOS_TARJETA_NUEVA * 60000;
    if (reciente && !yaAvisado(card.id)) {
      marcarAvisado(card.id);
      var detalle = lista.map(function (f) {
        return DIAS_SEMANA[f.fecha.getDay()] + ' ' + corta(f.fecha) + ' (' + f.nombre + ')';
      }).join(' y ');
      t.alert({
        message: '⚠️ ¡Cuidado! En los próximos ' + DIAS_AVISO + ' días hay festivo: ' + detalle + '. Revisa plazos de la fórmula.',
        duration: 20,
        display: 'warning'
      });
    }

    return []; // sin etiqueta en la tarjeta, solo el aviso
  });
}

TrelloPowerUp.initialize({
  'card-badges': function (t) { return analizar(t); },
  'card-detail-badges': function (t) { return analizar(t); }
});
