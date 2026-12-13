'use strict';

function validarEntrada(cliente, items) {
  if (!cliente || !cliente.nombre) {
    throw new Error('Cliente invalido');
  }
  if (!items || items.length === 0) {
    throw new Error('Factura sin items');
  }
}

function validarItem(item) {
  if (item.cant <= 0 || item.precio < 0) {
    throw new Error('Item invalido: ' + item.codigo);
  }
}

module.exports = { validarEntrada, validarItem };
