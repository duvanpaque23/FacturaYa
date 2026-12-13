'use strict';
// Calculo puro de una factura: no tiene estado global ni produce texto.
const { validarEntrada } = require('./validacion');
const { calcularLinea } = require('./lineas');
const { calcularRetefuente, calcularReteica } = require('./retenciones');
const { condicionesDePago } = require('./pago');

function calcularFactura({ cliente, items, medioPago, esExportacion, fecha }) {
  validarEntrada(cliente, items);

  let subtotal = 0;
  let iva = 0;
  let descuento = 0;
  const lineas = [];
  for (const item of items) {
    const r = calcularLinea(item, cliente, esExportacion);
    subtotal = subtotal + r.linea.base;
    iva = iva + r.linea.iva;
    descuento = descuento + r.descuento;
    lineas.push(r.linea);
  }

  const retefuente = calcularRetefuente(cliente, subtotal);
  const reteica = calcularReteica(cliente, subtotal);
  const totalSinRecargo = subtotal + iva - retefuente - reteica;
  const { recargo, vence } = condicionesDePago(medioPago, cliente, totalSinRecargo, fecha);

  return { fecha, vence, subtotal, descuento, iva, retefuente, reteica, recargo, total: totalSinRecargo + recargo, lineas };
}

module.exports = { calcularFactura };
