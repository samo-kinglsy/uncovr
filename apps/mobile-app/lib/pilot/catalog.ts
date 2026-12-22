// Canadian consumer cards. Page numbers count from the first PDF page.
export const checked = '22 Dec 2026';
export const urls = {
  rd: 'https://www.rbcroyalbank.com/doordash/',
  rx: 'https://www.rbcroyalbank.com/rexall/index.html',
  cj: 'https://www.cibc.com/content/dam/personal_banking/credit_cards/PDF/cibc-journie-rewards-program-en.pdf',
  ts: 'https://triangle.canadiantire.ca/en/support/collecting-and-redeeming.html',
  r: 'https://www.rbcroyalbank.com/credit-cards/travel/rbc-visa-infinite-avion/rbc-visa-infinite-avion-certificate-of-insurance.pdf',
  rq: 'https://www.rbcroyalbank.com/credit-cards/cardholders/additional-documents/rbc-avion-visa-infinite-quebecforms.pdf',
  rp: 'https://www.rbcroyalbank.com/credit-cards/travel/rbc-avion-visa-infinite.html',
  t: 'https://triangle.canadiantire.ca/en/credit-cards/triangle-mastercard.html',
  tl: 'https://triangle.canadiantire.ca/en/legal-information.html',
  c: 'https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/all-credit-cards/adapta/documents/cibc-adapta-ins-cert-en.pdf',
  ca: 'https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/all-credit-cards/adapta/documents/cibc-auto-club-handbook-en.pdf',
  cr: 'https://www.cibc.com/content/dam/cibc-public-assets/personal-banking/credit-cards/all-credit-cards/adapta/documents/cibc-adapta-reward-terms-en.pdf',
  tf: 'https://triangle.canadiantire.ca/en/financing.html',
  tr: 'https://triangle.canadiantire.ca/en/support/legal-and-privacy/program-rules.html',
  cp: 'https://www.cibc.com/en/personal-banking/credit-cards/all-credit-cards/adapta-mastercard.html',
};
export const sources = {
  rd: 'RBC DashPass terms',
  rx: 'RBC Be Well terms',
  cj: 'Journie program terms',
  cp: 'CIBC Adapta benefits',
  ts: 'Triangle redemption FAQ',
  r: 'RBC insurance certificate',
  rp: 'RBC card benefits',
  c: 'CIBC insurance certificate',
  ca: 'Auto Club handbook',
  cr: 'Adapta rewards terms',
  t: 'Triangle card terms',
  tr: 'Triangle redemption guide',
  tf: 'Triangle financing terms',
};
export const cards = {
  r: 'RBC Avion Visa Infinite',
  t: 'Triangle Mastercard',
  c: 'CIBC Adapta World Mastercard',
};
export const groups = ['Travel', 'Shopping', 'Driving', 'Rewards'];
export type CardKey = keyof typeof cards;
export const slugs = {
  r: 'rbc-avion-visa-infinite',
  t: 'triangle-mastercard',
  c: 'cibc-adapta-world-mastercard',
} as const;
export const cardKeys = Object.keys(cards) as CardKey[];
export type Benefit = {
  id: string;
  group: string;
  icon: string;
  title: string;
  headline: string;
  details: string[];
  src: keyof typeof sources;
  page?: number;
  card: CardKey;
  phone?: string;
};
export const benefits: Benefit[] = [];
const contact = {
  r: '1-800-533-2778',
  rental: '1-855-603-5568',
  c: '1-866-363-3338',
  ca: '1-855-203-1841',
};
function add(
  id: string,
  group: number,
  icon: string,
  title: string,
  headline: string,
  details: string,
  src: keyof typeof sources,
  page?: number,
  phone?: keyof typeof contact
) {
  benefits.push({
    id,
    group: groups[group],
    icon,
    title,
    headline,
    details: details.split('|'),
    src,
    page,
    card: src[0] as CardKey,
    phone: phone ? contact[phone] : undefined,
  });
}
const paid = 'Pay in full with this card, Avion points or a combination of the two. ';
const ticket = paid + 'This applies to the entire airline ticket.';
const claims =
  'Keep receipts and call the insurer promptly. For these RBC claims, give notice within 30 days and submit documents within 90 days.';
const purchase =
  'Only the amount charged to Adapta counts, even on a split purchase. The combined limit is $60,000 per cardholder across CIBC cards.';
const cclaim =
  'Keep the receipt and statement. Report a loss within 45 days and return the completed report within 90 days.';
add(
  'medical',
  0,
  'medical',
  'Emergency medical',
  'First 15 days under 65, or 3 days at 65+',
  'Count departure as day one. Eligible emergencies outside your home province or territory have no overall dollar cap, after other insurance. Individual limits still apply. No trip charge is required.|Canadian residency and valid government health coverage are required. The applicant, their spouse, dependent children travelling with or joining either, and additional cardholders can qualify. Check each traveller separately.|Check pre-existing conditions for stability over 90 days before departure, or 180 days at 75+. Other exclusions include certain travel advisories. Arrange a top-up for longer trips.|Call RBC before treatment if medically possible, otherwise as soon as possible. Outside Canada or the US, call collect at +1 905 816 2581.',
  'r',
  2,
  'r'
);
add(
  'cancel',
  0,
  'calendar',
  'Trip cancellation',
  'Up to $1,500 per person and $5,000 per trip',
  paid +
    'Prepaid arrangements using vouchers or gift certificates are excluded.|For eligible non-refundable costs before departure. The cause must be listed, such as a qualifying unexpected illness. A change of mind alone is insufficient. Check the 90-day stability rule.|Cancel immediately with the provider, at latest the next business day after the cause arises. Notify RBC at the same time.',
  'r',
  26,
  'r'
);
add(
  'interrupt',
  0,
  'plane',
  'Trip interruption',
  'Up to $5,000 per person and $25,000 per trip',
  paid +
    'Prepaid arrangements using vouchers or gift certificates are excluded.|A listed event during the trip must cause a qualifying disruption. Eligible costs can include unused non-refundable arrangements or economy transport home. Check medical exclusions.|Call before changing arrangements. Keep proof of the reason, itinerary and costs.',
  'r',
  26,
  'r'
);
add(
  'flight',
  0,
  'clock',
  'Flight delay',
  'After 4 hours, up to $250 per person per day',
  ticket +
    ' Check in and document the delay, missed connection or denial of boarding due to overbooking.|No alternative transportation can be available. Necessary meals, lodging and transport share a $500 limit per event for everyone combined. The window ends by 48 hours from scheduled departure or final return arrival, whichever is earlier.|' +
    claims,
  'r',
  33,
  'r'
);
add(
  'bags',
  0,
  'bag',
  'Delayed or lost baggage',
  'After 4 hours, up to $500 for essentials per person',
  ticket +
    ' Check the bag with that airline. Save its written report.|Only necessary clothing and toiletries qualify, up to $2,500 combined per event. This does not replace suitcase contents. The window ends at bag return, four days after arrival or final arrival home, whichever comes first.|' +
    claims,
  'r',
  32,
  'r'
);
add(
  'hotel',
  0,
  'bed',
  'Hotel room burglary',
  'Up to $2,500 shared per break-in',
  paid +
    'You must be a registered guest in a hotel, motel or cruise cabin between check-in and checkout.|Visible evidence of forced entry is required. Cash, rental properties and unsecured rooms are excluded. Document the damage and report it immediately.|' +
    claims,
  'r',
  36,
  'r'
);
add(
  'accident',
  0,
  'shield',
  'Travel accident',
  'Up to $500,000 for specified losses',
  paid +
    'Applies to eligible licensed passenger transport. Only specified accidental losses, such as loss of life or a limb, qualify.|The amount depends on the loss and who was injured. Check the benefit schedule. For hospital expenses, see Emergency medical.',
  'r',
  12,
  'r'
);
add(
  'phone',
  1,
  'phone',
  'Mobile device insurance',
  'Up to $1,500 from day 91 until the two-year mark',
  'For new personal phones and tablets. ' +
    paid +
    'Activate cellular devices with a Canadian provider. For a carrier plan, charge every monthly wireless bill to the card and confirm eligibility.|Accidental loss, damage or mechanical failure may qualify. Used devices, accessories and cosmetic damage are excluded. A 2% monthly depreciation and 10% deductible apply. Limit of one claim in 12 months and two in 48 months.|For loss or theft, suspend service within 48 hours. For theft also notify police that day. Get approval before repair or replacement and pay with RBC.',
  'r',
  44,
  'r'
);
add(
  'rprotect',
  1,
  'shield',
  'Purchase protection',
  '90 days for accidental damage or loss',
  paid +
    'Receive the item in good condition. The limit is $50,000 per account per calendar year.|Excludes unexplained disappearance, wear, consumables, motor vehicles and commercial property. Other insurance pays first.|' +
    claims,
  'r',
  40,
  'r'
);
add(
  'cprotect',
  1,
  'shield',
  'Purchase protection',
  '90 days for eligible damage, theft or loss',
  purchase +
    '|Exclusions include unexplained disappearance, normal wear, used items, business purchases and damage while using sports gear.|' +
    cclaim,
  'c',
  4,
  'c'
);
add(
  'rwarranty',
  1,
  'warranty',
  'Extended warranty',
  'Up to 1 extra year, 5 years total',
  paid +
    'Doubles the original manufacturer warranty within those limits. It must be valid in Canada.|Only failures covered by the original terms qualify. Lifetime warranties, business items and vehicles are excluded. Keep the original warranty.|' +
    claims,
  'r',
  40,
  'r'
);
add(
  'cwarranty',
  1,
  'warranty',
  'Extended warranty',
  'Up to 1 extra year, including split purchases',
  'Doubles an eligible manufacturer warranty honoured in Canada or the US, adding at most 12 months. For warranties longer than five years, register with the insurer in year one.|' +
    purchase +
    ' Keep the written warranty. Original terms and exclusions apply.|' +
    cclaim,
  'c',
  4,
  'c'
);
add(
  'finance',
  1,
  'calendar',
  'Equal payment financing',
  'Usually 24 months at 0% on $150 or more',
  'Request the plan at checkout on an eligible Triangle purchase, subject to approval. Participating stores include Canadian Tire, Sport Chek, Mark’s and L’Équipeur. Gift cards are excluded.|No setup fee. Check the actual term and threshold before paying. Pay each instalment by its due date. Missed payments can trigger regular interest and end payment plans.',
  'tf'
);
add(
  'rental',
  2,
  'car',
  'Rental car damage',
  'Up to 48 consecutive days and $65,000 MSRP',
  'Reserve and authorize with Avion. ' +
    paid +
    'Include all rental fees and taxes. Check original model-year Canadian MSRP before tax. A longer rental can invalidate the whole period.|Eligible personal rentals only. Pickups, most vans except minivans, exotic cars and certain other vehicles are excluded. Check the actual vehicle and all drivers before accepting.|For eligible damage or theft, the full benefit generally requires declining the agency collision waiver. If included or purchased, only the deductible may qualify. Confirm terms before declining anything. Liability, injuries and other vehicles are excluded.|Report loss within 48 hours. Keep the agreement, damage report and photos.',
  'r',
  19,
  'rental'
);
add(
  'road',
  2,
  'tool',
  'Roadside assistance',
  '3 calls per rolling 12 months',
  'Primary cardholder driving an eligible personal vehicle in Canada or the continental US. Activation takes up to three business days after the first purchase. Call Auto Club first, 24/7.|Breakdown towing goes to a repair shop within 5 km, or up to 15 km if none is within 5 km. Extra distance may cost more. No towing home.|Other services have a $100 limit each. Battery boost, lockout, fuel delivery, limited winching and flat tire changes with a usable spare are included. Fuel and replacement keys cost extra.',
  'ca',
  1,
  'ca'
);
add(
  'fuel',
  2,
  'gas',
  'Fuel rewards',
  '5¢ in CT Money per whole litre',
  'Pay with Triangle at participating Gas+ and Petro-Canada locations. Gasoline and diesel count. Litres round down and rates can vary by station.|For example, 48.6 litres at the standard rate earns $2.40 in CT Money. Check participation at the pump.',
  't'
);
add(
  'petro',
  2,
  'gas',
  'Petro-Canada savings',
  'Save 3¢ per litre with a linked card',
  'Link your eligible RBC card to Petro-Points before paying at participating Petro-Canada locations. RBC also lists 20% extra Petro-Points and Avion points on qualifying purchases.|Check the linked account and current partner terms before fuelling.',
  'rp'
);
add(
  'grocery',
  3,
  'basket',
  'Grocery rewards',
  '1.5% in CT Money on the first $12,000',
  'Applies per calendar year at qualifying stores with Mastercard code 5411. The rate drops to 1% above the threshold.|Costco, Walmart and Walmart Superstore are excluded from this grocery rate. Check the merchant code if unsure.',
  't'
);
add(
  'store',
  3,
  'bag',
  'Canadian Tire & partners',
  '4% in CT Money on eligible purchases',
  'Use Triangle at participating retailers including Canadian Tire, Sport Chek, Mark’s and L’Équipeur. The standard Canadian Tire calculation uses the pre-tax purchase amount.|Only qualifying items count. Bonus multipliers use the 0.4% base rate. Check the individual offer before buying.',
  't'
);
add(
  'base',
  3,
  'coins',
  'Everyday CT Money',
  '0.5% on other eligible purchases',
  'Applies to qualifying everyday spending outside special earn rates. Rewards are CT Money for use at participating retailers. Check the specific rules for groceries, partner stores and fuel.',
  't'
);
add(
  'tredeem',
  3,
  'gift',
  'Redeem CT Money',
  'Use CT Money at participating checkouts',
  'In store, scan your Triangle Rewards card or app and choose how much to redeem. Online, sign in with your Triangle ID at a supported retailer.|Activate your card or enrol first. You cannot redeem newly earned rewards on the same purchase or spend CT Money at Gas+, Essence+ or Petro-Canada. Gift cards, alcohol, tobacco and credit card payments are excluded.',
  'tr'
);
add(
  'earn',
  3,
  'coins',
  'Earn Avion points',
  '1.25 points per $1 on eligible travel',
  'Other eligible purchases earn 1 Avion point per Canadian dollar. Check the travel merchant classification and program terms before counting on the extra 25%.',
  'rp'
);
add(
  'rredeem',
  3,
  'gift',
  'Redeem Avion points',
  '100 points per $1 for hotels or car rentals',
  'This travel rate also applies to eligible taxes and fees. Compare fixed-point flight bookings separately. Transfers and statement credits can have different values.',
  'rp'
);
add(
  'adapt',
  3,
  'coins',
  'Top spending categories',
  '1.5 points per $1 in your top 3 categories',
  'Each statement, CIBC ranks eligible net spend by merchant code. Earn 1 point per whole dollar per purchase, plus 0.5 in the top three. The bonus covers the first $40,000 of annual net purchases across the account and resets after the December statement.|Categories include grocery and pharmacy, pets, dining, gas and EV, transit and parking, entertainment, e-games and subscriptions, home improvement, electronics, clothing, health and beauty, and hotels.',
  'cr',
  2
);
add(
  'expedia',
  3,
  'plane',
  'CIBC by Expedia',
  '2 points per eligible whole dollar',
  'Book through CIBC by Expedia. The extra point excludes taxes, insurance and service fees. These bookings do not count toward your top three categories.',
  'cr',
  3
);
add(
  'credeem',
  3,
  'gift',
  'Redeem Adapta points',
  '1,500 points for a $10 balance payment',
  'You need at least 1,500 points. You can also apply points toward an authorized purchase before it posts. Check the amount before confirming because redemptions are final.',
  'cr',
  4
);
add(
  'dash',
  3,
  'gift',
  'DoorDash DashPass',
  '12 months with eligible activation',
  'Add the card in DoorDash and activate the complimentary offer if available. Pay with the eligible card for $0 delivery and reduced service fees on qualifying orders.|The offer is limited to one 12-month activation during the offer period. It converts to a paid monthly subscription unless cancelled. Check your renewal date in DoorDash.',
  'rd'
);
add(
  'rexall',
  3,
  'coins',
  'Rexall Be Well',
  '50 Be Well points per eligible dollar',
  'Link Be Well to your RBC card, scan your Be Well membership and pay with the linked card at participating Rexall stores. Check item exclusions.',
  'rx'
);
add(
  'linked',
  3,
  'coins',
  'Linked Triangle Rewards',
  '3× the base CT Money rate',
  'Link your RBC card with Triangle Rewards. Scan your rewards membership and pay with the linked RBC card at Canadian Tire or a designated partner.|Three times the 0.4% base is 1.2% on qualifying pre-tax spend. This is separate from the rate when you pay with Triangle Mastercard.',
  'rp'
);
add(
  'journie',
  2,
  'gas',
  'Journie fuel savings',
  '3¢ off per litre on up to 100 litres',
  'Link Adapta with Journie Rewards in CIBC banking. Present the Journie app or membership card and pay with the linked card at a participating station such as Ultramar.|The discount limit is per transaction. Confirm linking and station participation first.',
  'cj',
  1
);
export const byId = Object.fromEntries(benefits.map((b) => [b.id, b]));
