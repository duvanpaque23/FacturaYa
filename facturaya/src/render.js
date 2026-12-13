'use strict';
// Presentacion: convierte una factura calculada en texto. No calcula nada.

const ANCHO_CODIGO = 6;
const ANCHO_DESCRIPCION = 20;
const ANCHO_CANTIDAD = 5;
const ANCHO_VALOR = 14;
const ANCHO_ETIQUETA = 30;
const ANCHO_FACTURA = 60;
const SEPARADOR = '-'.repeat(ANCHO_FACTURA);

function formatearMiles(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function valor(n) {
  return formatearMiles(n).padStart(ANCHO_VALOR).slice(-ANCHO_VALOR);
}

function filaLinea(l) {
  return [
    String(l.codigo).padEnd(ANCHO_CODIGO).substring(0, ANCHO_CODIGO),
    String(l.desc).padEnd(ANCHO_DESCRIPCION).substring(0, ANCHO_DESCRIPCION),
    String(l.cant).padStart(ANCHO_CANTIDAD).slice(-ANCHO_CANTIDAD),
    valor(l.base)
  ].join(' ');
}

function filaTotal(etiqueta, n) {
  return etiqueta.padEnd(ANCHO_ETIQUETA) + valor(n);
}

function renderizarTexto(factura, cliente) {
  return [
    'FACTURA ' + factura.numero,
    'Fecha: ' + factura.fecha + '   Vence: ' + factura.vence,
    'Cliente: ' + cliente.nombre + ' (NIT ' + cliente.nit + ')',
    SEPARADOR,
    ...factura.lineas.map(filaLinea),
    SEPARADOR,
    filaTotal('Subtotal:', factura.subtotal),
    filaTotal('Descuentos:', factura.descuento),
    filaTotal('IVA:', factura.iva),
    filaTotal('ReteFuente:', factura.retefuente),
    filaTotal('ReteICA:', factura.reteica),
    filaTotal('Recargo medio de pago:', factura.recargo),
    filaTotal('TOTAL A PAGAR:', factura.total)
  ].join('\n') + '\n';
}

module.exports = { renderizarTexto };
