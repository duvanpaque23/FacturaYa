'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { crearEmisor } = require('../src/index.js');

const cliente = { nombre: 'ACME SAS', nit: '900123456', tipo: 'E', vip: false };
const items = [{ codigo: 'A1', desc: 'Licencia', cant: 1, precio: 100000, tipoIva: 'E' }];

// Capacidad nueva (posible gracias a la refactorización): emisores independientes, sin estado global.
test('dos emisores llevan consecutivos independientes', () => {
  const a = crearEmisor();
  const b = crearEmisor();
  a.generarFactura(cliente, items, 'TR', false, '2026-03-01');
  a.generarFactura(cliente, items, 'TR', false, '2026-03-01');
  const primeraDeB = b.generarFactura(cliente, items, 'TR', false, '2026-03-01');
  assert.equal(primeraDeB.numero, 'FY-000001');
  assert.equal(a.obtenerEmitidas().length, 2);
  assert.equal(b.obtenerEmitidas().length, 1);
});

test('una factura rechazada no consume número de consecutivo', () => {
  const e = crearEmisor();
  assert.throws(() => e.generarFactura(cliente, items, 'XX', false, '2026-03-01'));
  assert.equal(e.generarFactura(cliente, items, 'TR', false, '2026-03-01').numero, 'FY-000001');
});
