'use strict';

const DIGITOS_FECHA = 2;

function dosDigitos(n) {
  return String(n).padStart(DIGITOS_FECHA, '0');
}

function sumarDias(fecha, dias) {
  const d = new Date(fecha + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + dias);
  return `${d.getUTCFullYear()}-${dosDigitos(d.getUTCMonth() + 1)}-${dosDigitos(d.getUTCDate())}`;
}

module.exports = { sumarDias };
