const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseLocal, price, computeBooking } = require('../src/lib/time');

test('tarifas oficiales', () => {
  assert.equal(price('desk', 10), 75);
  assert.equal(price('meeting', 3), 360);
  assert.equal(price('training', 4), 500);
});

test('fecha imposible se rechaza', () => {
  assert.throws(() => parseLocal('2026-02-30T10:00'));
});

test('sala de capacitación debe durar cuatro horas y tener motivo', () => {
  const s = {
    kind: 'training',
    open_time: '08:00:00',
    close_time: '18:00:00'
  };

  assert.throws(
    () => computeBooking(s, null, '2031-12-12T10:00', '2031-12-12T13:00', 'Taller')
  );
  assert.equal(
    computeBooking(s, null, '2031-12-12T10:00', '2031-12-12T14:00', 'Taller').amount,
    500
  );
});

test('reunión rechaza fracciones de hora', () => {
  const s = {
    kind: 'meeting',
    open_time: '08:00:00',
    close_time: '18:00:00'
  };

  assert.throws(
    () => computeBooking(s, null, '2031-12-12T10:00', '2031-12-12T10:30', '')
  );
});
