import test from 'node:test';
import assert from 'node:assert/strict';
import { benefits, byId, cards, urls, sources } from './catalog.ts';
import { fields, assess, search, prefill } from './ask.ts';
test('unique wallet records and evidence', () => {
  assert.equal(benefits.length, 30);
  assert.equal(Object.keys(byId).length, benefits.length);
  assert.equal(Object.keys(cards).length, 3);
  for (const b of benefits) {
    assert.ok(cards[b.card] && sources[b.src] && b.details[0]);
    assert.match(
      urls[b.src],
      /^https:\/\/(www\.rbcroyalbank\.com|www\.cibc\.com|triangle\.canadiantire\.ca)\//
    );
  }
});
const queries = [
  ['car rental', 'rental'],
  ['Can I rent a car in Italy for 12 days?', 'rental'],
  ['Does my card cover a rental SUV?', 'rental'],
  ['Do I have travel medical insurance?', 'medical'],
  ['Are my kids covered outside Quebec?', 'medical'],
  ['flight delayed 3 hours', 'flight'],
  ['Hotel room burglary', 'hotel'],
  ['My airline lost my luggage', 'bags'],
  ['I have to cancel my trip', 'cancel'],
  ['Who do I call for a flat tire?', 'road'],
  ['towing near me', 'road'],
  ['I cracked my screen', 'phone'],
  ['Which card protects my new phone?', 'phone'],
  ['I need to finance $600 at Canadian Tire', 'finance'],
  ['Can I get 0% at Canadian Tire?', 'finance'],
  ['How much can I earn on groceries?', 'grocery'],
  ['Can I use CT Money to pay for fuel?', 'tredeem'],
  ['CIBC warranty', 'cwarranty'],
  ['CIBC Adapta gas', 'journie'],
  ['How do I use 30,000 Adapta points?', 'credeem'],
  ['RBC free checked bags', null],
  ['Does Triangle cover renting a car?', null],
  ['Does RBC have airport lounge access?', null],
  ['Do I have home insurance?', null],
  ['CIBC trip cancellation', null],
  ['RBC infinite privilege', null],
  ['Triangle World Elite financing', null],
  ['DashPass', 'dash'],
  ['Can I get a boost?', 'road'],
  ['Rexall', 'rexall'],
  ['How much are my Adapta points worth?', 'credeem'],
  ['how do I redeem Avion points?', 'rredeem'],
  ['RBC points for hotel', 'rredeem'],
  ['What are the benefits of my RBC Avion Visa Infinite?', 'medical'],
  ['What are my Triangle benefits?', 'finance'],
  ['CIBC Adapta benefits', 'cprotect'],
  ['CIBC by Expedia', 'expedia'],
];
for (const [q, expected] of queries) test(q, () => assert.equal(search(q).ids[0] ?? null, expected));
for (const id of Object.keys(fields))
  test('no inferred eligibility for ' + id, () => {
    assert.equal(assess(id, {})[0], 'More details needed');
    const inputs = Object.fromEntries(
      fields[id].map((f) => [f.code, f.options ? f.options[0] : Math.max(1, f.min)])
    );
    assert.doesNotMatch(assess(id, inputs).join(' '), /NaN|undefined|Infinity/);
  });
const conditions = [
  [
    'rental',
    { days: 48, msrp: 65000, type: 'Standard car or SUV', paid: 'Yes', driver: 'Yes', cdw: 'Declined' },
    'good',
  ],
  ['rental', { days: 49 }, 'warn'],
  ['rental', { msrp: 65001 }, 'warn'],
  ['rental', { type: 'Pickup or truck' }, 'warn'],
  ['rental', { type: 'Other' }, 'warn'],
  ['rental', { cdw: 'Included or accepted' }, 'warn'],
  ['rental', { days: -5 }, 'warn'],
  ['medical', { age: 65, days: 3, health: 'Yes', away: 'Yes' }, 'good'],
  ['medical', { age: 65, days: 4 }, 'warn'],
  ['medical', { age: 64, days: 15, health: 'Yes', away: 'Yes' }, 'good'],
  ['medical', { age: 30, days: 16 }, 'warn'],
  ['bags', { hours: 3.99 }, 'warn'],
  ['bags', { hours: 4, paid: 'Yes', checked: 'Yes', home: 'No' }, 'good'],
  ['flight', { hours: 4, paid: 'Yes', checkin: 'Yes', alt: 'No' }, 'good'],
  ['flight', { hours: 5, alt: 'Yes' }, 'warn'],
  ['rprotect', { elapsed: 90, paid: 'Yes' }, 'good'],
  ['rprotect', { elapsed: 91 }, 'warn'],
  ['phone', { elapsed: 90 }, 'warn'],
  ['phone', { elapsed: 91, new: 'Yes', device: 'Full Avion payment' }, 'good'],
  ['phone', { elapsed: 731 }, 'warn'],
  ['cprotect', { part: 'No' }, 'warn'],
  ['finance', { amount: 149.99 }, 'warn'],
  ['finance', { amount: 150, merchant: 'Yes', gift: 'No', request: 'Yes' }, 'good'],
  ['finance', { amount: 600, gift: 'Yes' }, 'warn'],
  ['road', { used: 3 }, 'warn'],
  ['road', { primary: 'No' }, 'warn'],
  ['tredeem', { same: 'Yes' }, 'warn'],
  ['rwarranty', { months: 60 }, 'warn'],
  ['credeem', { points: 1499 }, 'warn'],
  ['grocery', { store: 'Walmart or Costco' }, 'warn'],
  ['hotel', { force: 'No' }, 'warn'],
];
for (const [i, [id, v, color]] of conditions.entries())
  test(id + ' boundary ' + i, () => assert.equal(assess(id, v)[2], color));
test('scenario values and calculations', () => {
  assert.deepEqual(prefill('medical', 'I am 38 travelling for 16 days'), { age: 38, days: 16 });
  assert.deepEqual(prefill('rental', '7 or 14 days'), {});
  assert.equal(prefill('rental', 'the MSRP is $67,000').msrp, 67000);
  assert.equal(prefill('flight', '5-hour delay').hours, 5);
  assert.equal(prefill('finance', 'finance $1,100').amount, 1100);
  assert.equal(prefill('tredeem', 'Redeem CT money for gas').merchant, 'No');
  assert.ok(assess('finance', { amount: 600 })[1].includes('$25.00'));
  assert.ok(
    assess('grocery', { amount: 100, ytd: 11950, store: 'Qualifying grocery (5411)' })[1].includes(
      '$1.25'
    )
  );
  assert.ok(assess('fuel', { litres: 48.6 })[1].includes('$2.40'));
  assert.ok(assess('journie', { litres: 150 })[1].includes('$3.00'));
  assert.ok(assess('adapt', { amount: 21.99, top: 'Yes' })[1].includes('31.5'));
});
test('all 30 benefit titles are searchable', () => {
  for (const b of benefits) assert.ok(search(b.title).ids.includes(b.id), b.title);
});
