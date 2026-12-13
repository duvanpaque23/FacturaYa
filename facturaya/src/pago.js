'use strict';
const K = require('./constantes');
const { sumarDias } = require('./fechas');

// Cada medio de pago define su recargo y su fecha de vencimiento.
const MEDIOS_DE_PAGO = new Map([
  ['TC', (total, cliente, fecha) => ({ recargo: Math.round(total * K.RECARGO_TARJETA), vence: fecha })],
  ['EF', (total, cliente, fecha) => {
    if (total > K.LIMITE_EFECTIVO) {
      throw new Error('Pago en efectivo excede el limite');
    }
    return { recargo: 0, vence: fecha };
  }],
  ['CR', (total, cliente, fecha) => {
    const plazo = cliente.vip === true ? K.PLAZO_CREDITO_VIP_DIAS : K.PLAZO_CREDITO_DIAS;
    return { recargo: 0, vence: sumarDias(fecha, plazo) };
  }],
  ['TR', (total, cliente, fecha) => ({ recargo: 0, vence: fecha })]
]);

function condicionesDePago(medioPago, cliente, total, fecha) {
  const estrategia = MEDIOS_DE_PAGO.get(medioPago);
  if (!estrategia) {
    throw new Error('Medio de pago desconocido: ' + medioPago);
  }
  return estrategia(total, cliente, fecha);
}

module.exports = { condicionesDePago };
