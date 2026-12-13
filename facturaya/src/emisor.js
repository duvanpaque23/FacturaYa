'use strict';
// Paso 4 - El estado (consecutivo, facturas emitidas, acumulado) deja de ser global:
// vive dentro de un emisor que se puede crear tantas veces como se necesite (p. ej. en pruebas).
const K = require('./constantes');
const { calcularFactura } = require('./calculo');
const { renderizarTexto } = require('./render');

function crearEmisor() {
  let consecutivo = 0;
  let emitidas = [];
  let acumulado = 0;

  function generarFactura(cliente, items, medioPago, esExportacion, fecha) {
    const calculada = calcularFactura({ cliente, items, medioPago, esExportacion, fecha });

    consecutivo = consecutivo + 1;
    const numero = K.PREFIJO_FACTURA + String(consecutivo).padStart(K.LONGITUD_CONSECUTIVO, '0');

    const factura = { numero, ...calculada };
    factura.texto = renderizarTexto(factura, cliente);

    emitidas.push({ numero, total: factura.total });
    acumulado = acumulado + factura.total;
    return factura;
  }

  return {
    generarFactura,
    reiniciar() {
      consecutivo = 0;
      emitidas = [];
      acumulado = 0;
    },
    obtenerEmitidas: () => emitidas,
    obtenerAcumulado: () => acumulado
  };
}

module.exports = { crearEmisor };
