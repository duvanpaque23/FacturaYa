'use strict';

// Generador pseudoaleatorio con semilla fija (mulberry32): mismos casos en cada ejecución.
function crearAzar(semilla) {
  let a = semilla;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function casosAleatorios(n) {
  const azar = crearAzar(20261213);
  const elegir = (lista) => lista[Math.floor(azar() * lista.length)];
  const tipos = ['N', 'J', 'E'];
  const regimenes = ['GC', 'RS', 'RC'];
  const ciudades = ['BOGOTA', 'MEDELLIN', 'CALI', 'PASTO', 'TUNJA'];
  const ivas = ['G', 'G', 'G', 'R', 'E', 'X'];
  const cantidades = [1, 3, 5, 9, 10, 25, 49, 50, 75, 99, 100, 250, 1000];
  const pagos = ['EF', 'TC', 'TR', 'CR', 'CR', 'TR'];
  const casos = [];
  for (let i = 0; i < n; i++) {
    const nItems = 1 + Math.floor(azar() * 5);
    const items = [];
    for (let k = 0; k < nItems; k++) {
      items.push({
        codigo: 'P' + (100 + Math.floor(azar() * 900)),
        desc: elegir(['Licencia anual', 'Soporte nivel 3', 'Modulo nomina', 'Capacitacion', 'Reporte a la medida']),
        cant: elegir(cantidades),
        precio: Math.floor(azar() * 400000) + 1000,
        tipoIva: elegir(ivas)
      });
    }
    const caso = {
      cliente: {
        nombre: 'Cliente ' + (i + 1),
        nit: String(900000000 + Math.floor(azar() * 99999999)),
        tipo: elegir(tipos),
        regimen: elegir(regimenes),
        ciudad: elegir(ciudades),
        vip: azar() < 0.3
      },
      items,
      medioPago: elegir(pagos),
      esExportacion: azar() < 0.15,
      fecha: '2026-' + String(1 + Math.floor(azar() * 12)).padStart(2, '0') + '-' + String(1 + Math.floor(azar() * 28)).padStart(2, '0')
    };
    // Casos límite: entradas inválidas que el sistema original rechaza.
    if (i % 50 === 7) caso.items[0].tipoIva = 'Z';
    if (i % 50 === 19) caso.medioPago = 'XX';
    if (i % 50 === 31) caso.items[0].cant = 0;
    if (i % 50 === 43) caso.cliente.nombre = '';
    casos.push(caso);
  }
  return casos;
}

module.exports = { casosAleatorios };
