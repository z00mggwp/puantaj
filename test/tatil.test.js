'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { tatilUyarla } = require('../src/puantaj.js');

test('tatil işaretlenince X günü RT olur, kaldırılınca geri döner', () => {
  const x = { 5: { kod: 'X', mesai: 0 } };
  const rt = tatilUyarla(2027, 1, 5, true, x);
  assert.equal(rt[5].kod, 'RT');
  assert.equal(tatilUyarla(2027, 1, 5, false, rt)[5].kod, 'X');
  assert.equal(tatilUyarla(2027, 1, 3, false, { 3: { kod: 'RT', mesai: 0 } })[3].kod, 'HT');
});

test('izin, mesaili ve boş hücrelere dokunulmaz', () => {
  for (const gunler of [{ 5: { kod: 'Yİ', mesai: 0 } }, { 5: { kod: 'X', mesai: 2 } }, {}]) {
    assert.equal(tatilUyarla(2027, 1, 5, true, gunler), gunler);
  }
});
