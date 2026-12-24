'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('../src/puantaj.js');

test('hücre yazımı okunur', () => {
  assert.deepEqual(P.hucreOku('x'), { kod: 'X', mesai: 0 });
  assert.deepEqual(P.hucreOku('2,5'), { kod: 'X', mesai: 2.5 });
  assert.deepEqual(P.hucreOku('X+3'), { kod: 'X', mesai: 3 });
  assert.deepEqual(P.hucreOku('Yİ'), { kod: 'Yİ', mesai: 0 });
  assert.deepEqual(P.hucreOku('YI'), { kod: 'Yİ', mesai: 0 });
  assert.deepEqual(P.hucreOku('üi'), { kod: 'Üİ', mesai: 0 });
  assert.deepEqual(P.hucreOku('MI'), { kod: 'Mİ', mesai: 0 });
  assert.equal(P.hucreOku('  '), null);
  assert.equal(P.hucreYaz({ kod: 'X', mesai: 2.5 }), 'X+2,5');
  for (const k of P.KODLAR) assert.equal(P.hucreOku(k.kod).kod, k.kod);
});

test('hatalı hücre reddedilir', () => {
  assert.throws(() => P.hucreOku('z'), /bilinen/);
  assert.throws(() => P.hucreOku('r+2'), /mesai yazılamaz/);
  assert.throws(() => P.hucreOku('30'), /24/);
  assert.throws(() => P.hucreOku('x+2+1'), /anlaşılmadı/);
});

test('ay doldurulur: pazar HT, resmi tatil RT, elle yazılan korunur', () => {
  const g = P.doldur(2027, 1, [1], { 4: { kod: 'R', mesai: 0 } });
  assert.equal(Object.keys(g).length, 31);
  assert.equal(g[1].kod, 'RT');
  assert.equal(g[3].kod, 'HT');
  assert.equal(g[4].kod, 'R');
  assert.equal(g[2].kod, 'X'); // cumartesi iş günü
});

test('toplamlar', () => {
  const gunler = P.doldur(2027, 1, [1], {
    1: { kod: 'X', mesai: 0 }, 3: { kod: 'X', mesai: 4 }, 4: { kod: 'R', mesai: 0 }, 5: { kod: 'Yİ', mesai: 0 }, 6: { kod: 'X', mesai: 1.5 }, 7: { kod: '-', mesai: 0 },
  });
  const t = P.topla(2027, 1, [1], gunler);
  assert.deepEqual([t.calisilan, t.ht, t.rt, t.rapor, t.yillik, t.mesai, t.tatildeCalisma, t.bos], [24, 4, 0, 1, 1, 5.5, 2, 0]);
  assert.equal(P.topla(2027, 2, [], {}).bos, 28);
});
