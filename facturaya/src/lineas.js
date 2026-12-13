'use strict';
const K = require('./constantes');
const { validarItem } = require('./validacion');

function porcentajeDescuento(cantidad, esVip) {
  const escala = K.ESCALAS_DESCUENTO.find((e) => cantidad >= e.desde);
  const porcentaje = escala ? escala.porcentaje : 0;
  return esVip ? porcentaje + K.DESCUENTO_VIP : porcentaje;
}

function tarifaIva(tipoIva, esExportacion) {
  if (esExportacion) {
    return 0;
  }
  if (!K.TARIFAS_IVA.has(tipoIva)) {
    throw new Error('Tipo de IVA desconocido: ' + tipoIva);
  }
  return K.TARIFAS_IVA.get(tipoIva);
}

function calcularLinea(item, cliente, esExportacion) {
  validarItem(item);
  const bruto = item.cant * item.precio;
  const descuento = Math.round(bruto * porcentajeDescuento(item.cant, cliente.vip === true));
  const base = bruto - descuento;
  const iva = Math.round(base * tarifaIva(item.tipoIva, esExportacion));
  return {
    descuento,
    linea: { codigo: item.codigo, desc: item.desc, cant: item.cant, base, iva }
  };
}

module.exports = { calcularLinea };
