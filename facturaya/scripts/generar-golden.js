// Genera el "golden master": registra el comportamiento ACTUAL del módulo
// (sin juzgar si es correcto) para usarlo como red de seguridad al refactorizar.
// Uso: node scripts/generar-golden.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { casosAleatorios } = require('../tests/casos');
const fact = require('../src/facturacion.js');

const casos = casosAleatorios(250);
fact.reiniciar();
const salida = casos.map((caso) => {
  try {
    const r = fact.generarFactura(caso.cliente, caso.items, caso.medioPago, caso.esExportacion, caso.fecha);
    return { caso, resultado: r };
  } catch (e) {
    return { caso, error: e.message };
  }
});
const destino = path.join(__dirname, '..', 'tests', 'golden.json');
fs.writeFileSync(destino, JSON.stringify(salida, null, 1));
const errores = salida.filter((s) => s.error).length;
console.log(`Golden master generado: ${salida.length} casos (${salida.length - errores} facturas, ${errores} errores esperados)`);
console.log(`Archivo: tests/golden.json`);
