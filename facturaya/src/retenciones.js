'use strict';
const K = require('./constantes');

function calcularRetefuente(cliente, subtotal) {
  if (cliente.tipo !== 'J' || subtotal < K.RETEFUENTE_BASE_MINIMA) {
    return 0;
  }
  const tarifa = cliente.regimen === 'GC' ? K.RETEFUENTE_GRAN_CONTRIBUYENTE : K.RETEFUENTE_GENERAL;
  return Math.round(subtotal * tarifa);
}

function calcularReteica(cliente, subtotal) {
  if (cliente.tipo !== 'J' && cliente.tipo !== 'N') {
    return 0;
  }
  const tarifa = K.RETEICA_POR_CIUDAD.get(cliente.ciudad) ?? K.RETEICA_OTRAS;
  return Math.round(subtotal * tarifa);
}

module.exports = { calcularRetefuente, calcularReteica };
