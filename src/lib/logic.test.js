import test from 'node:test';
import assert from 'node:assert/strict';
import { qtyFromAmount, amountFromQty, newAverageCost, summarize, whatsappNumber, isLow } from './calc.js';
import { reducer } from './reducer.js';
import { seed } from './seed.js';

test('pollo por pesos y por kilos', () => {
  assert.equal(qtyFromAmount(2500, 5000), 0.5);
  assert.equal(amountFromQty(1.25, 5000), 6250);
  assert.equal(qtyFromAmount(100, 0), 0);
});

test('costo promedio ponderado', () => {
  assert.equal(newAverageCost(0, 0, 10, 3500), 3500);
  assert.equal(newAverageCost(10, 3000, 10, 4000), 3500);
  assert.equal(newAverageCost(-5, 3000, 10, 4000), 4000);
});

test('venta descuenta stock y borrarla lo restituye', () => {
  let s = seed();
  const pollo = s.products.find((p) => p.name === 'Pollo trozado');
  const vid = pollo.variants[0].id;
  s = reducer(s, {
    type: 'purchase/add',
    purchase: { id: 'p1', productId: pollo.id, variantId: vid, qty: 10, unitCost: 3500, total: 35000, date: new Date().toISOString() },
  });
  const sale = {
    id: 's1', date: new Date().toISOString(), total: 2500,
    items: [{ productId: pollo.id, variantId: vid, qty: 0.5, price: 5000, cost: 3500, total: 2500 }],
  };
  s = reducer(s, { type: 'sale/add', sale });
  assert.equal(s.products.find((p) => p.id === pollo.id).variants[0].stock, 9.5);
  s = reducer(s, { type: 'sale/delete', id: 's1' });
  assert.equal(s.products.find((p) => p.id === pollo.id).variants[0].stock, 10);
});

test('resumen de ganancia', () => {
  const sales = [{ total: 2500, items: [{ qty: 0.5, cost: 3500 }] }];
  const r = summarize(sales, [{ amount: 300 }]);
  assert.deepEqual(r, { revenue: 2500, cogs: 1750, gross: 750, expenses: 300, net: 450 });
});

test('alerta de stock bajo y whatsapp', () => {
  assert.equal(isLow({ stock: 2 }, { minStock: 2 }), true);
  assert.equal(isLow({ stock: 3 }, { minStock: 2 }), false);
  assert.equal(whatsappNumber('0381 15-555-1234'), '549381155551234');
  assert.equal(whatsappNumber('5493815551234'), '5493815551234');
});
