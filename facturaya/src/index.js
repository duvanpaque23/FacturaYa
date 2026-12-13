'use strict';
// API pública: se mantiene idéntica a la del módulo original para no romper a los consumidores.
const { crearEmisor } = require('./emisor');

module.exports = crearEmisor();
module.exports.crearEmisor = crearEmisor;
