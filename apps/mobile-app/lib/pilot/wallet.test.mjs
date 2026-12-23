import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newWallet, parseWallet, matches, remember, sensitive, toggle } from './wallet.ts';
import { benefits } from './catalog.ts';

test('wallet begins with three cards and counts real entries', () => {
  const { active } = newWallet();
  assert.equal(active.length, 3);
  assert.deepEqual(
    active.map((k) => benefits.filter((b) => b.card === k).length),
    [17, 6, 7]
  );
});
test('deactivated card removed from direct answers and alternatives', () => {
  const active = toggle(newWallet().active, 'r');
  assert.deepEqual(matches('rental car insurance', active).ids, []);
  assert.deepEqual(matches('CIBC rental insurance', active).other, []);
  assert.deepEqual(matches('extended warranty', active).ids, ['cwarranty']);
  assert.deepEqual(matches('roadside', []).ids, []);
});
test('question history persists and keeps the latest 100 unique entries', () => {
  let w = newWallet();
  for (let i = 0; i < 105; i++) w = remember(w, 'question ' + i, String(i));
  w = remember(w, 'question 80', 'last');
  assert.equal(w.log.length, 100);
  assert.equal(w.log[0].at, 'last');
  w.saved = ['road', 'phone'];
  assert.deepEqual(
    JSON.parse(JSON.stringify(parseWallet(JSON.stringify(w)))),
    JSON.parse(JSON.stringify(w))
  );
});
test('pausing history and missing storage', () => {
  const w = parseWallet(null);
  w.record = false;
  assert.equal(remember(w, 'Can I finance $800?', 'today').log.length, 0);
  assert.deepEqual(parseWallet('{}'), newWallet());
});
test('flags identifiers without rejecting dollar amounts', () => {
  for (const q of ['1234-5678-9012-1234', 'a@b.com', 'CVV 123', 'PIN: 3271'])
    assert.equal(sensitive(q), true);
  assert.equal(sensitive('MSRP of $65,000, covered for 20 days?'), false);
});
