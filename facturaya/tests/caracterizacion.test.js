'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const fact = require('../src/index.js');

const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'golden.json'), 'utf8'));

const clienteJ = { nombre: 'ACME SAS', nit: '900123456', tipo: 'J', regimen: 'RS', ciudad: 'BOGOTA', vip: false };

test.beforeEach(() => fact.reiniciar());

test('golden master: 250 casos reproducen exactamente el comportamiento original', () => {
  fact.reiniciar();
  golden.forEach((g, i) => {
    const { cliente, items, medioPago, esExportacion, fecha } = g.caso;
    if (g.error) {
      assert.throws(() => fact.generarFactura(cliente, items, medioPago, esExportacion, fecha),
        { message: g.error }, `caso ${i}`);
    } else {
      const r = fact.generarFactura(cliente, items, medioPago, esExportacion, fecha);
      assert.deepEqual(r, g.resultado, `caso ${i}`);
    }
  });
});

test('descuento por volumen: 120 unidades aplican 10 %', () => {
  const r = fact.generarFactura(clienteJ, [{ codigo: 'A1', desc: 'Licencia', cant: 120, precio: 10000, tipoIva: 'G' }], 'TR', false, '2026-03-01');
  assert.equal(r.descuento, 120000);
  assert.equal(r.subtotal, 1080000);
});

test('IVA general 19 % y exportación sin IVA', () => {
  const item = [{ codigo: 'A1', desc: 'Licencia', cant: 1, precio: 100000, tipoIva: 'G' }];
  assert.equal(fact.generarFactura(clienteJ, item, 'TR', false, '2026-03-01').iva, 19000);
  assert.equal(fact.generarFactura(clienteJ, item, 'TR', true, '2026-03-01').iva, 0);
});

test('pago a crédito vence a 30 días (45 para clientes VIP)', () => {
  const item = [{ codigo: 'A1', desc: 'Licencia', cant: 1, precio: 100000, tipoIva: 'G' }];
  assert.equal(fact.generarFactura(clienteJ, item, 'CR', false, '2026-03-01').vence, '2026-03-31');
  assert.equal(fact.generarFactura({ ...clienteJ, vip: true }, item, 'CR', false, '2026-03-01').vence, '2026-04-15');
});

test('el efectivo por encima del límite se rechaza', () => {
  const item = [{ codigo: 'A1', desc: 'Servidor', cant: 1, precio: 6000000, tipoIva: 'E' }];
  assert.throws(() => fact.generarFactura({ ...clienteJ, tipo: 'E' }, item, 'EF', false, '2026-03-01'),
    { message: 'Pago en efectivo excede el limite' });
});

test('el consecutivo y el acumulado se llevan en el estado del módulo', () => {
  const item = [{ codigo: 'A1', desc: 'Licencia', cant: 1, precio: 100000, tipoIva: 'E' }];
  const a = fact.generarFactura({ ...clienteJ, tipo: 'E' }, item, 'TR', false, '2026-03-01');
  const b = fact.generarFactura({ ...clienteJ, tipo: 'E' }, item, 'TR', false, '2026-03-01');
  assert.deepEqual([a.numero, b.numero], ['FY-000001', 'FY-000002']);
  assert.equal(fact.obtenerEmitidas().length, 2);
  assert.equal(fact.obtenerAcumulado(), 200000);
});
