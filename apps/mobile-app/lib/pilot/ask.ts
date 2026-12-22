import { classifyAskIntent, extractSafeScenarioInputs } from '../ask-uncovr/intent.ts';
import { evaluateOperator } from '../ask-uncovr/operators.ts';
import type { AskEvaluationInputDefinition, RuleOperator } from '../ask-uncovr/types.ts';
import { byId, benefits, cardKeys, urls, type CardKey } from './catalog.ts';

const map: Record<string, string> = {
  travel_emergency_medical: 'medical',
  travel_accident: 'accident',
  rental_car_collision_damage: 'rental',
  trip_cancellation: 'cancel',
  trip_interruption: 'interrupt',
  baggage_delay: 'bags',
  flight_delay: 'flight',
  hotel_motel_burglary: 'hotel',
  purchase_protection: 'rprotect cprotect',
  extended_warranty: 'rwarranty cwarranty',
  mobile_device_insurance: 'phone',
  installment_financing: 'finance',
  points_redemption: 'tredeem',
};
const extras: [RegExp, string][] = [
  [
    /roadside|towing|tow\b|dead battery|boost|flat tire|jump start|breakdown|broke down|lock.?out|locked out|locked.*keys|auto club|stuck in snow|winch|fuel delivery|battery died/,
    'road',
  ],
  [
    /rent(?:al|ing|ed)?\b.*(?:car\b|suv|vehicle|truck|van\b|pickup|auto|driv)|(?:car|auto|vehicle|suv|truck|van) rental|\b[cl]dw\b|collision waiver|rental insurance/,
    'rental',
  ],
  [
    /baggage|luggage|suitcase|checked bag|bags?\b.*(?:late|delay|lost|miss)|lost bags?|delayed bags?/,
    'bags',
  ],
  [
    /flight.*(?:late|delay|miss)|(?:late|delay\w*|missed).*flight|missed.*connection|denied boarding|overbook/,
    'flight',
  ],
  [
    /medical|hospital|doctor|illness abroad|sick.*(?:trip|abroad)|out of province|outside (?:of )?(?:quebec|ontario|canada|my province)|(?:travel|trip).*?(?:kids|children|babies|spouse|family)|travel health|health insurance|ramq|abroad.*sick/,
    'medical',
  ],
  [
    /trip.*cancel|cancel.*(?:trip|flight|travel|vacation|booking|hotel)|cancellation|flight.*cancel/,
    'cancel',
  ],
  [/interrupt|cut.*(?:trip|vacation).*short|come home early/, 'interrupt'],
  [/travel accident|common carrier|accidental death/, 'accident'],
  [
    /hotel.*(?:stolen|theft|steal|break|burg|rob)|(?:theft|stolen|rob|burgl|broke into).*(?:hotel|room|motel|cruise)|burglary/,
    'hotel',
  ],
  [/warrant/, 'rwarranty cwarranty'],
  [
    /iphone|cellphone|\bphone\b|mobile device|smartphone|ipad|tablet|crack.*screen|shatter.*screen|broken screen|screen repair/,
    'phone',
  ],
  [/purchase (?:insurance|security|protection)|protect.*purchase/, 'rprotect cprotect'],
  [
    /financ(?:e|ing)|instal+ments?|monthly payments?|equal payments?|pay over time|interest free|no interest|0%|pay later|split.*payments/,
    'finance',
  ],
  [/expedia/, 'expedia'],
  [/dashpass|doordash/, 'dash'],
  [/rexall|be well/, 'rexall'],
  [/journie|ultramar|fas gas|pioneer|chevron/, 'journie'],
  [/link.*triangle|triangle.*link/, 'linked'],
];
const all = benefits.map((b) => b.id);
function unique(a: string[]) {
  return [...new Set(a)].filter((id) => byId[id]);
}
export function search(raw: string): {
  ids: string[];
  scope: CardKey[];
  other?: string[];
  variant?: boolean;
} {
  const q = classifyAskIntent(raw),
    s = q.normalizedQuestion;
  const scope = cardKeys.filter((k) =>
    ({
      r: /\brbc\b|avion|visa infinite|royal bank/,
      c: /cibc|adapta/,
      t: /triangle|canadian tire (?:mastercard|credit card)|ctfs/,
    })[k].test(s)
  );
  if (
    /free (?:checked |carry on )?(?:bags?|baggage|luggage)|baggage allowance|bag(?:gage)? fees?|free flights?|airport lounge|lounge access|car rental discount|rental discounts?/.test(
      s
    )
  )
    return { ids: [], scope };
  const hits: string[] = [];
  if (/everyday ct money|earn.*ct money|collect.*ct money/.test(s)) hits.push('base');
  if (/linked triangle rewards/.test(s)) scope.splice(0, scope.length, 'r');
  if (/\b0\s*%/.test(raw)) hits.push('finance');
  const add = (x: string) => hits.push(...x.split(' '));
  const redeem =
    /redeem|redemption|points?.*worth|points? (?:for|towards) (?:a )?(?:hotel|car rental|flight)|worth.*points?|use.*points|spend.*points|convert.*points|points? value|pay.*with.*points/.test(
      s
    );
  for (const code of q.candidateFeatureTypeCodes)
    if (code !== 'points_redemption' && map[code]) add(map[code]);
  for (const [re, ids] of extras) if (re.test(s)) add(ids);
  if (
    !hits.includes('base') &&
    /(?:ct|canadian tire) money/.test(s) &&
    !/earn|collect|cash ?back/.test(s)
  )
    add('tredeem');
  if (redeem) add(/(?:ct|canadian tire) money/.test(s) ? 'tredeem' : 'rredeem credeem tredeem');
  const shopping = /groc|supermarket|costco|walmart|superstore|\biga\b|provigo|super c/.test(s);
  const fuel = /petro|gas(?:oline)?\b|diesel|fuel|fill up|litres?/.test(s);
  const retail = /canadian tire|sport ?chek|marks\b|equipeur|sports experts|atmosphere/.test(s);
  const points =
    /earn|points?|rewards?|cash ?back|collect|categories|best card|which card.*(?:use|pay)|spend|per dollar/.test(
      s
    );
  if (
    !hits.length &&
    /stolen|dropped|bought|damaged|broken|theft|broke\b|laptop|new (?:tv|camera|watch)|lost my/.test(
      s
    ) &&
    !shopping &&
    !fuel &&
    !retail &&
    !points
  )
    add('rprotect cprotect');
  if (
    !hits.length &&
    /lounge|visa privilege|world elite|price match|price protection|foreign exchange|foreign transaction|cash advance|balance transfer|credit score|annual fee|airport parking|free checked|free bag|bag fee|flight upgrade|priority boarding|air ?bnb|hotel upgrade|concierge|resort fee|free breakfast|free night|life insurance|home insurance|pet insurance|dental insurance|rental apartment/.test(
      s
    )
  )
    return { scope, ids: [] };
  if (!redeem && (!hits.length || points) && !hits.includes('road')) {
    if (shopping) add('grocery adapt earn');
    if (fuel) add('fuel petro journie adapt');
    if (retail && !hits.includes('finance')) add('store linked');
    if (
      /restaurants?|dining|netflix|subscription|transit|pharmacy|drug store|electronics|parking|top (?:three|3)|adapta bonus/.test(
        s
      )
    )
      add('adapt earn base');
    if (points && !hits.length)
      add('earn adapt base grocery store fuel expedia rredeem credeem tredeem');
  }
  if (!hits.length && /(?:travel insurance|trip insurance)/.test(s))
    add('medical cancel interrupt bags flight accident hotel rental');
  if (!hits.length) {
    if (/hotel|motel|cruise cabin/.test(s)) add('hotel rredeem earn adapt');
    else if (/travel|trip|abroad|vacation|overseas|out of country|flying|flights?/.test(s))
      add('medical cancel interrupt bags flight accident hotel rental');
    else if (
      /insurance|covered|coverage|protection/.test(s) &&
      /^(?:(?:which|of|card|cards|what|insurance|do|does|have|has|my|i|am|is|covered|for|coverage|protection|offer|on|the|me|rbc|avion|triangle|mastercard|cibc|adapta|visa|infinite|and|with|included|get|can|world|provide|a|are|available)\s*)+$/.test(
        s
      )
    )
      add(
        'medical rental phone rprotect cprotect cancel interrupt hotel bags flight accident rwarranty cwarranty'
      );
    else if (
      /^(?:(?:rbc|cibc|avion|triangle|adapta|mastercard|world|visa|infinite|what|my|all|cards?|perks|show|me|benefits|are|the|of|does|offer|do|i|have|on|for|with|get|list|compare|include|offers|and|available|tell|about|can)\s*)+$/.test(
        s
      ) &&
      (/benefits|perks|list|compare/.test(s) || scope.length)
    )
      add(all.join(' '));
  }
  let ids = unique(hits);
  if (/phone|iphone|ipad|tablet/.test(s) && !/warranty/.test(s))
    ids = unique([...ids, 'rprotect', 'cprotect']);
  const matches = ids.filter((id) => !scope.length || scope.includes(byId[id].card));
  const variant = /world elite|infinite privilege|triangle world/.test(s);
  return {
    scope,
    ids: variant ? [] : matches,
    other: variant ? [] : ids.filter((i) => !matches.includes(i)),
    variant,
  };
}

const known = <T extends string>(value: T) => ({ known: true as const, value, raw: value });
function definition(code: string, type: 'number' | 'string'): AskEvaluationInputDefinition {
  return { name: code, code, id: code, questionText: null, description: null, dataType: known(type) };
}
type Field = { code: string; label: string } & (
  { options: string[] } | { min: number; max: number; step: number }
);
const num = (code: string, label: string, min = 0, max = 10000000, step = 1) => ({
  code,
  label,
  min,
  max,
  step,
});
const choice = (code: string, label: string, options = ['Yes', 'No']) => ({ code, label, options });
const paid = choice('paid', 'Paid in full with Avion and/or Avion points?');
const part = choice('part', 'At least partly paid with Adapta?');
const delay = num('hours', 'Delay in hours', 0, 10000, 0.01);
const cost = num('amount', 'Eligible amount ($)', 0.01, 10000000, 0.01);
const days = num('days', 'Consecutive days', 1, 9999);
const age = num('age', 'Age at departure', 0, 120);
const merchant = choice('merchant', 'Participating retailer?');
const purchase = num('elapsed', 'Days from purchase to loss', 0, 99999);
const warranty = num('months', 'Original warranty in months', 1, 1200);
const reason = choice('listed', 'Is the reason listed in the certificate?');
const common = [paid, reason];
export const fields: Record<string, Field[]> = {
  medical: [
    age,
    days,
    choice('health', 'Canadian resident with a valid government health plan?'),
    choice('away', 'Outside your home province or territory?'),
  ],
  rental: [
    days,
    num('msrp', 'Original MSRP before tax (CAD)', 1, 5000000, 0.01),
    choice('type', 'Vehicle type', [
      'Standard car or SUV',
      'Pickup or truck',
      'Exotic car',
      'Cargo van or RV',
      'Other',
    ]),
    paid,
    choice('driver', 'Licensed and authorized driver?'),
    choice('cdw', 'Agency collision waiver', ['Declined', 'Included or accepted']),
  ],
  flight: [
    delay,
    paid,
    choice('checkin', 'Checked in?'),
    choice('alt', 'Alternative transportation offered?'),
  ],
  bags: [
    delay,
    paid,
    choice('checked', 'Checked with the airline?'),
    choice('home', 'At final return destination?'),
  ],
  hotel: [paid, choice('force', 'Visible forced entry?'), choice('guest', 'Registered guest?')],
  cancel: common,
  interrupt: common,
  accident: [paid, choice('carrier', 'Licensed passenger carrier?')],
  phone: [
    purchase,
    choice('new', 'New personal phone or tablet?'),
    choice('device', 'Payment method', ['Full Avion payment', 'All plan bills on Avion', 'Other']),
  ],
  rprotect: [purchase, paid],
  cprotect: [purchase, part],
  rwarranty: [warranty, paid, choice('canada', 'Warranty valid in Canada?')],
  cwarranty: [warranty, part, choice('valid', 'Valid in Canada or the US?')],
  finance: [
    { ...cost, label: 'Pre-tax amount ($)' },
    merchant,
    choice('gift', 'Buying a gift card?'),
    choice('request', 'Plan requested on Triangle and approved?'),
  ],
  tredeem: [
    merchant,
    choice('active', 'Rewards membership or activated Triangle card?'),
    choice('same', 'Earned on this transaction?'),
    choice('allowed', 'Eligible item and accepted redemption method?'),
  ],
  road: [
    num('used', 'Calls in previous 12 months', 0, 100),
    choice('primary', 'Primary cardholder driving?'),
    choice('area', 'Canada or continental US?'),
    choice('active', 'Auto Club activated?'),
  ],
  grocery: [
    cost,
    num('ytd', 'Previous grocery spend this year ($)', 0, 1000000, 0.01),
    choice('store', 'Grocery store', ['Qualifying grocery (5411)', 'Walmart or Costco', 'Other']),
  ],
  journie: [num('litres', 'Litres purchased', 0.01, 5000, 0.01)],
  fuel: [num('litres', 'Litres purchased', 0.01, 5000, 0.01)],
  petro: [num('litres', 'Litres purchased', 0.01, 5000, 0.01)],
  adapt: [cost, choice('top', 'Top 3 category within annual bonus limit?')],
  earn: [cost, choice('travel', 'Qualifying travel purchase?')],
  base: [cost],
  store: [{ ...cost, label: 'Eligible pre-tax amount ($)' }],
  expedia: [{ ...cost, label: 'Eligible amount before taxes and fees ($)' }],
  credeem: [num('points', 'Available points')],
  rredeem: [num('points', 'Available points')],
};
export function prefill(id: string, raw = ''): Record<string, string | number> {
  const def = Object.keys({
    rental_duration_days: 0,
    trip_duration_days: 0,
    traveller_age: 0,
    delay_duration_hours: 0,
    purchase_amount: 0,
  }).map((code) => definition(code, 'number'));
  const q = raw
    .toLowerCase()
    .replaceAll('’', "'")
    .replaceAll("i'm", 'i am')
    .replace(/(\d)-(?=day|hour|year)/g, '$1 ')
    .replace(/(\d),(?=\d{3}\b)/g, '$1');
  const result: Record<string, string | number> = {};
  if (!/\d\s*(?:-|–|to|or|and)\s*\$?\d/.test(q)) {
    const found = extractSafeScenarioInputs(q, Object.keys(map).find((k) => map[k] === id) ?? '', def);
    const names: Record<string, string> = {
      rental_duration_days: 'days',
      trip_duration_days: 'days',
      traveller_age: 'age',
      delay_duration_hours: 'hours',
      purchase_amount: 'amount',
    };
    for (const x of found) if (typeof x.value === 'number') result[names[x.code]] = x.value;
    const scan = (key: string, regex: RegExp) => {
      const m = [...q.matchAll(regex)];
      if (m.length === 1) result[key] = Number(m[0][1]);
    };
    scan('litres', /\b(\d+(?:\.\d+)?)\s*(?:litres?|liters?|l)\b/g);
    scan('points', /\b(\d+)\s*(?:avion |adapta )?points\b/g);
    scan('elapsed', /\b(\d+)\s*days? (?:ago|old|after purchase)\b/g);
    scan('amount', /\$\s*(\d+(?:\.\d+)?)\b/g);
    scan('hours', /\b(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b/g);
  }
  if (/pickup|pick.up|truck/.test(q)) result.type = 'Pickup or truck';
  if (/costco|walmart/.test(q)) result.store = 'Walmart or Costco';
  if (/gift card/.test(q)) result.gift = 'Yes';
  if (id === 'tredeem' && /gift card|alcohol|tobacco/.test(q)) result.allowed = 'No';
  if (id === 'tredeem' && /\bgas\b|fuel|petro.canada|essence[+]/.test(q)) result.merchant = 'No';
  if (id === 'rental' && /porsche|ferrari|lamborghini|bentley|maserati/.test(q))
    result.type = 'Exotic car';
  if (id === 'rental' && /cargo van|camper|\brv\b/.test(q)) result.type = 'Cargo van or RV';
  if (id === 'medical' || id === 'rental') {
    const week = q.match(/\b(\d+)[ -]weeks?\b/);
    if (week && !/days?|\d+ (?:or|to) \d+/.test(q)) result.days = +week[1] * 7;
  }
  if (id === 'rental') {
    const m = q.match(/msrp(?: of| is|:)? *\$?([\d.]+) *(k)?\b/i);
    if (m) result.msrp = Number(m[1]) * (m[2] ? 1000 : 1);
  }
  if (
    /(?:didn.t|did not|never) (?:pay|use)|paid (?:only )?(?:part|half)|paid (?:with|on|using) (?:my )?(?:cibc|triangle|adapta)/.test(
      q
    )
  )
    result.paid = 'No';
  return Object.fromEntries(
    (fields[id] || []).filter((f) => result[f.code] != null).map((f) => [f.code, result[f.code]])
  );
}
const money = (v: number) => v.toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
export function assess(
  id: string,
  raw: Record<string, string | number>
): [string, string, 'warn' | 'good' | ''] {
  const f = fields[id] || [];
  if (!f.length || !urls[byId[id]?.src])
    return ['Check the source', 'This benefit has no automated check.', 'warn'];
  const numeric: Record<string, number> = {},
    selections: Record<string, string> = {},
    failures: string[] = [];
  for (const item of f) {
    const x = raw[item.code];
    if (x == null || String(x).trim() === '') continue;
    if ('options' in item) {
      if (typeof x !== 'string' || !item.options.includes(x))
        return ['Check your selection', 'Choose a listed option.', 'warn'];
      selections[item.code] = x;
    } else {
      const n = Number(String(x).replace(/,/g, ''));
      if (
        !/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(String(x)) ||
        n < item.min ||
        n > item.max ||
        (item.step === 1 && !Number.isInteger(n))
      )
        return [
          'Check the number',
          item.label +
            ' must be ' +
            (item.step === 1 ? 'a whole number ' : '') +
            'between ' +
            item.min +
            ' and ' +
            item.max +
            '.',
          'warn',
        ];
      numeric[item.code] = n;
    }
  }
  // Use the same strict comparison operators as the Supabase-backed rules. Unknowns never pass.
  const test = (key: string, op: RuleOperator, value: string | number, msg: string) => {
    const actual = numeric[key] ?? selections[key];
    if (actual == null) return;
    const result = evaluateOperator(
      known(op),
      actual,
      value,
      definition(key, typeof value === 'number' ? 'number' : 'string'),
      new Date().toISOString().slice(0, 10)
    );
    if (result.status !== 'MATCH')
      failures.push(result.status === 'NO_MATCH' ? msg : 'Check this condition with the issuer.');
  };
  const yes = (key: string, msg: string) => test(key, 'EQ', 'Yes', msg);
  const no = (key: string, msg: string) => test(key, 'EQ', 'No', msg);
  if (f.includes(paid)) yes('paid', 'Full Avion payment is required.');
  if (f.includes(part)) yes('part', 'At least part must be charged to Adapta.');
  if (f.includes(merchant))
    yes(
      'merchant',
      id === 'tredeem'
        ? 'Redeem at participating stores. Fuel stations are excluded.'
        : 'Use a participating retailer.'
    );
  if (f.includes(reason)) yes('listed', 'A listed reason is required.');
  let summary =
    'The conditions you entered match. Check the remaining terms and exclusions before relying on this benefit.';
  const amount = numeric.amount,
    n = Math.floor(amount);
  let calc = '';
  switch (id) {
    case 'medical': {
      const limit = numeric.age >= 65 ? 3 : 15;
      yes('health', 'Check residency and government health coverage before departure.');
      yes('away', 'This benefit is for travel outside your province or territory.');
      if (
        selections.health !== 'No' &&
        selections.away !== 'No' &&
        numeric.days > limit &&
        (numeric.age != null || numeric.days > 15)
      )
        return [
          'Extra days need coverage',
          numeric.age == null
            ? 'Even the longer window ends after day 15.'
            : 'The standard window ends after day ' +
              limit +
              '. Arrange additional insurance for the remaining ' +
              (numeric.days - limit) +
              ' day(s).',
          'warn',
        ];
      summary =
        'Within the ' +
        limit +
        '-day window. Review the ' +
        (numeric.age >= 75 ? 180 : 90) +
        '-day stability rule and other exclusions.';
      break;
    }
    case 'rental':
      test('days', 'LTE', 48, 'A rental over 48 consecutive days can invalidate the entire rental.');
      test('msrp', 'LTE', 65000, 'MSRP exceeds $65,000 CAD.');
      if (selections.type !== 'Other')
        test('type', 'EQ', 'Standard car or SUV', 'That vehicle class is excluded.');
      yes('driver', 'Drivers must be licensed and authorized.');
      test(
        'cdw',
        'EQ',
        'Declined',
        'If the waiver is included or accepted, only the deductible may qualify.'
      );
      break;
    case 'flight':
    case 'bags':
      test('hours', 'GTE', 4, 'The four-hour waiting period has not been met.');
      if (id === 'flight') {
        yes('checkin', 'Airline check-in is required.');
        no('alt', 'Alternative transportation can disqualify this delay.');
      } else {
        yes('checked', 'Checked baggage only.');
        no('home', 'The benefit ends at final return arrival.');
      }
      break;
    case 'hotel':
      yes('force', 'Visible evidence of forced entry is required.');
      yes('guest', 'You must be a registered guest.');
      break;
    case 'accident':
      yes('carrier', 'This requires a licensed common carrier.');
      break;
    case 'phone':
      test('elapsed', 'GTE', 91, 'Before day 91, check purchase protection instead.');
      test('elapsed', 'LTE', 730, 'The device is past the two-year limit.');

      yes('new', 'Only new personal phones and tablets qualify.');
      if (selections.device === 'Other')
        return [
          'Payment needs review',
          'Confirm full payment or uninterrupted qualifying plan payments.',
          'warn',
        ];
      break;
    case 'rprotect':
    case 'cprotect':
      test('elapsed', 'LTE', 90, 'Outside the 90-day purchase window.');
      break;
    case 'rwarranty':
    case 'cwarranty':
      if (id === 'rwarranty') {
        yes('canada', 'The warranty must be valid in Canada.');
        test('months', 'LT', 60, 'There is no room for an extension under the five-year total cap.');
      } else yes('valid', 'The warranty must be valid in Canada or the US.');
      summary =
        'Potential extension of ' +
        Math.min(numeric.months, 12, id === 'rwarranty' ? 60 - numeric.months : 12) +
        ' months.' +
        (numeric.months > 60 ? ' Registration in year one is required.' : ' Check the original terms.');
      break;
    case 'finance':
      test('amount', 'GTE', 150, 'Below the usual $150 pre-tax threshold. Check for a special offer.');
      no('gift', 'Gift cards are excluded.');
      yes('request', 'Request the plan and obtain approval at checkout.');
      if (amount >= 150)
        summary =
          'About ' +
          money(amount / 24) +
          ' per month before tax over 24 months. Confirm the total and term at checkout.';
      break;
    case 'tredeem':
      yes('active', 'Activate or enrol before redeeming.');
      no('same', 'Use newly earned CT Money on a later purchase.');
      yes('allowed', 'Check merchandise exclusions and redemption method.');
      break;
    case 'road':
      test('used', 'LT', 3, 'The rolling limit of three calls has been reached.');
      yes('primary', 'The primary cardholder must be driving.');
      yes('area', 'Outside the service area.');
      yes('active', 'Confirm activation with Auto Club.');
      summary =
        3 - numeric.used + ' service call(s) remaining based on your entries. Confirm with Auto Club.';
      break;
    case 'grocery': {
      test(
        'store',
        'EQ',
        'Qualifying grocery (5411)',
        'The special grocery rate does not apply here. Check the regular purchase rate.'
      );
      const first = Math.max(0, Math.min(amount, 12000 - numeric.ytd));
      calc = money(first * 0.015 + (amount - first) * 0.01) + ' CT Money';
      break;
    }
    case 'base':
    case 'store':
      calc = money(amount * (id === 'base' ? 0.005 : 0.04)) + ' CT Money';
      break;
    case 'fuel':
      calc = money(Math.floor(numeric.litres) * 0.05) + ' CT Money';
      break;
    case 'journie':
      calc = money(Math.min(numeric.litres, 100) * 0.03) + ' off with a linked card';
      break;
    case 'petro':
      calc = money(numeric.litres * 0.03) + ' off with a linked card';
      break;
    case 'adapt':
      calc = n * (selections.top === 'Yes' ? 1.5 : 1) + ' Adapta points';
      break;
    case 'earn':
      calc = +(amount * (selections.travel === 'Yes' ? 1.25 : 1)).toFixed(2) + ' Avion points';
      break;
    case 'expedia':
      calc = n * 2 + ' Adapta points';
      break;
    case 'credeem':
      test('points', 'GTE', 1500, 'You need at least 1,500 points.');
      calc = money(numeric.points / 150) + ' at the balance payment rate';
      break;
    case 'rredeem':
      calc = money(numeric.points / 100) + ' toward a hotel or rental car';
      break;
  }
  if (failures.length) return ['Condition not met', failures.join(' '), 'warn'];
  if (selections.type === 'Other')
    return ['Confirm with RBC', 'Check the actual vehicle class with the insurer.', 'warn'];
  if (numeric.elapsed === 730 && id === 'phone')
    return [
      'Confirm the anniversary',
      'Insurance ends at two years. Check the exact purchase and loss dates.',
      'warn',
    ];
  const missing = f.filter((x) => (numeric[x.code] ?? selections[x.code]) == null);
  if (missing.length) {
    const hint =
      id === 'finance' && amount >= 150
        ? summary
        : id === 'medical' && numeric.age != null && numeric.days
          ? summary
          : id === 'rental' && numeric.days
            ? 'Within the rental duration limit.'
            : (id === 'flight' || id === 'bags') && numeric.hours >= 4
              ? 'The four-hour wait is met.'
              : '';
    return [
      'More details needed',
      (hint ? hint + ' ' : '') +
        'Complete the remaining ' +
        missing.length +
        ' field' +
        (missing.length > 1 ? 's' : '') +
        ' to check these conditions.',
      '',
    ];
  }
  return calc
    ? ['Estimated benefit', calc + '. Assumes eligible spending at the listed rate.', 'good']
    : ['Initial checks passed', summary, 'good'];
}
