import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Keyboard, Pressable, Share, Switch, Text, TextInput, View } from 'react-native';

import { CardArt } from '@/components/card-art';
import { benefits, byId, cardKeys, cards, groups, slugs, urls, type CardKey } from '@/lib/pilot/catalog';
import { matches, remember, sensitive, toggle } from '@/lib/pilot/wallet';
import { BenefitDetail, BenefitList } from './benefit';
import { useWallet } from './store';
import { Button, launch, Page, s, type IconName } from './ui';

const examples: [IconName, string, CardKey][] = [
  ['car-outline', 'Am I covered if I rent a car?', 'r'],
  ['construct-outline', 'Who do I call for a flat tire?', 'c'],
  ['calendar-outline', 'Can I finance $600 at Canadian Tire?', 't'],
  ['airplane-outline', 'My flight was delayed 5 hours. What can I claim?', 'r'],
  ['phone-portrait-outline', 'Which card protects my new phone?', 'r'],
  ['gift-outline', 'How much are 15,000 Adapta points worth?', 'c'],
  ['basket-outline', 'What do I earn on groceries?', 't'],
  ['medkit-outline', 'Does travel medical cover a 20-day trip?', 'r'],
];
const icons: IconName[] = ['airplane-outline', 'bag-handle-outline', 'car-outline', 'gift-outline'];
function Deck() {
  const { wallet } = useWallet();
  const keys = cardKeys.filter((k) => wallet.active.includes(k));
  return (
    <View style={s.deck} accessible accessibilityLabel={keys.map((k) => cards[k]).join(', ')}>
      {keys.map((k, i) => {
        const offset = i - (keys.length - 1) / 2;
        return (
          <View
            key={k}
            style={[
              s.layer,
              {
                zIndex: 4 - i,
                left: 50 + offset * 39,
                top: i === 0 ? 28 : 14 + offset * 7,
                transform: [{ rotate: offset * 14 + 'deg' }],
              },
            ]}
          >
            <CardArt slug={slugs[k]} width={140} />
          </View>
        );
      })}
    </View>
  );
}
function Summary({ q, ids }: { q: string; ids: string[] }) {
  const has = (...keys: string[]) => keys.every((k) => ids.includes(k));
  const advice = has('phone', 'rprotect')
    ? 'For the first 90 days, check purchase protection. RBC’s dedicated device insurance starts on day 91.'
    : has('grocery', 'adapt')
      ? /walmart|costco/i.test(q)
        ? 'Triangle’s higher grocery rate excludes Costco and Walmart. Check the regular earn rates.'
        : 'Triangle pays CT Money. Adapta depends on your three highest spending categories this statement.'
      : has('rwarranty', 'cwarranty')
        ? 'Both can add up to a year. CIBC allows split payments. RBC requires full Avion payment and caps the total warranty at five years.'
        : has('fuel', 'petro')
          ? 'Triangle earns CT Money. Linked cards can offer immediate fuel discounts at participating stations.'
          : has('rprotect', 'cprotect')
            ? 'Both offer 90 days. CIBC can cover the portion charged. RBC requires full Avion payment.'
            : '';
  return advice ? <Text style={s.text}>{advice}</Text> : null;
}
function Rating({ query }: { query: string }) {
  const { wallet, update } = useWallet();
  const item = wallet.log.find((x) => x.question === query);
  if (!item || !wallet.record) return null;
  return (
    <View style={s.body}>
      <Text style={s.title}>Was this answer useful?</Text>
      <View style={s.wrap}>
        {['Yes', 'No', 'Unsure'].map((rating) => (
          <Button
            title={rating}
            key={rating}
            active={rating === item.rating}
            action={() =>
              update((w) => ({
                ...w,
                log: w.log.map((x) => (x.question === query ? { ...x, rating } : x)),
              }))
            }
          />
        ))}
      </View>
    </View>
  );
}
function Results({ q, select }: { q: string; select: (id: string) => void }) {
  const { wallet } = useWallet();
  const router = useRouter();
  const { ids, other, scope, variant } = matches(q, wallet.active);
  return (
    <>
      <Text style={s.h2}>{q}</Text>
      {ids.length === 1 ? (
        <BenefitDetail key={q} benefit={byId[ids[0]]} q={q} />
      ) : ids.length > 1 ? (
        <>
          <Summary q={q} ids={ids} />
          <Text style={s.label}>{ids.length} RELATED BENEFITS</Text>
          <BenefitList ids={ids} select={select} />
        </>
      ) : (
        <>
          <View style={s.panel}>
            <Text style={s.h2}>{variant ? 'Different card version' : 'No verified match'}</Text>
            <Text style={s.text}>
              {variant
                ? 'This pilot covers the standard Triangle Mastercard, RBC Avion Visa Infinite and CIBC Adapta World Mastercard.'
                : 'I couldn’t confirm this benefit ' +
                  (scope.length ? 'on ' + scope.map((k) => cards[k]).join(' or ') : 'in your wallet') +
                  '. Check the issuer’s terms before relying on coverage.'}
            </Text>
            {(scope.length ? scope : wallet.active).map((k) => (
              <Button
                key={k}
                icon="open-outline"
                title={cards[k]}
                action={() => launch(urls[({ r: 'rp', c: 'cp', t: 't' } as const)[k]])}
              />
            ))}
            <Button
              title="Browse my benefits"
              action={() => router.navigate('/benefits-wallet')}
              active
            />
          </View>
          {other.length > 0 && (
            <>
              <Text style={s.h2}>On your other cards</Text>
              <BenefitList ids={other} select={select} />
            </>
          )}
        </>
      )}
      <Rating query={q} />
    </>
  );
}
export function PilotAsk() {
  const { wallet, update } = useWallet();
  const router = useRouter();
  const [draft, setDraft] = useState('');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState('');
  const [category, setCategory] = useState('');
  const [more, setMore] = useState(false);
  const active = wallet.active;
  function submit(value: string) {
    const question = value.trim();
    if (!question) return;
    if (sensitive(question)) {
      Alert.alert('Keep it private', 'Remove contact details, card numbers and passwords.');
      return;
    }
    Keyboard.dismiss();
    const at = new Date().toISOString();
    update((w) => remember(w, question, at));
    setDraft(question);
    setQ(question);
    setDetail('');
    setCategory('');
  }
  function clear() {
    Keyboard.dismiss();
    setDraft('');
    setQ('');
    setCategory('');
    setDetail('');
  }
  if (!active.length)
    return (
      <Page>
        <Text style={s.heading}>No active cards</Text>
        <Button title="Choose cards in My Wallet" primary action={() => router.navigate('/my-cards')} />
      </Page>
    );
  const input = (
    <View style={s.search}>
      <Ionicons name="search" color="#777" size={19} />
      <TextInput
        accessibilityLabel="Ask a question"
        value={draft}
        onChangeText={setDraft}
        clearButtonMode="while-editing"
        placeholder="Ask about a benefit…"
        placeholderTextColor="#68686E"
        autoComplete="off"
        maxLength={260}
        style={s.input}
        returnKeyType="search"
        onSubmitEditing={() => submit(draft)}
      />
      <Button
        primary
        title="Ask"
        action={() =>
          draft.trim()
            ? submit(draft)
            : Alert.alert('Enter a question', 'Try asking about travel insurance, financing or rewards.')
        }
      />
    </View>
  );
  const current = benefits.filter((b) => active.includes(b.card));
  if (detail && active.includes(byId[detail].card))
    return (
      <Page key={detail} back={() => setDetail('')}>
        <BenefitDetail benefit={byId[detail]} q={q} />
        {!!q && <Rating query={q} />}
      </Page>
    );
  if (category)
    return (
      <Page key={category} back={clear}>
        <Text style={s.heading}>{category}</Text>
        <BenefitList
          ids={current.filter((b) => b.group === category).map((b) => b.id)}
          select={setDetail}
        />
      </Page>
    );
  if (q)
    return (
      <Page key={q} back={clear}>
        {input}
        <Results q={q} select={setDetail} />
      </Page>
    );
  const available = examples.filter(([, , k]) => active.includes(k));
  const samples = more && available.length > 4 ? available.slice(4) : available.slice(0, 4);
  return (
    <Page key="ask">
      <View style={s.hero}>
        <Deck />
        <Text style={[s.heading, s.white, { textAlign: 'center' }]}>
          What’s covered<Text style={s.gold}>?</Text>
        </Text>
        <Text style={s.sub}>
          {current.length} benefits across {active.length} {active.length === 1 ? 'card' : 'cards'}
        </Text>
        {input}
      </View>
      <Text style={s.meta}>
        {wallet.record ? 'Questions are saved on this device. ' : ''}Leave out card numbers and personal
        information.
      </Text>
      <Text style={s.h2}>Explore benefits</Text>
      <View style={s.wrap}>
        {groups.map((g, i) => {
          const total = current.filter((b) => b.group === g).length;
          return total > 0 ? (
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [s.tile, pressed && s.dim]}
              key={g}
              onPress={() => setCategory(g)}
            >
              <Ionicons name={icons[i]} size={24} color="#97700C" />
              <View style={s.fill}>
                <Text style={s.title}>{g}</Text>
                <Text style={s.meta}>
                  {total} {total === 1 ? 'benefit' : 'benefits'}
                </Text>
              </View>
            </Pressable>
          ) : null;
        })}
      </View>
      <View style={s.bar}>
        <Text style={s.h2}>Try a question</Text>
        {available.length > 4 && <Button title="Show others" action={() => setMore(!more)} />}
      </View>
      <View style={s.list}>
        {samples.map(([icon, label], i) => (
          <Pressable
            accessibilityRole="button"
            key={label}
            style={({ pressed }) => [s.item, i > 0 && s.divider, pressed && s.dim]}
            onPress={() => submit(label)}
          >
            <View style={s.box}>
              <Ionicons name={icon} size={21} color="#805F13" />
            </View>
            <Text style={[s.title, s.fill]}>{label}</Text>
            <Ionicons name="chevron-forward" size={16} color="#717174" />
          </Pressable>
        ))}
      </View>
    </Page>
  );
}
export function PilotBenefits() {
  const { wallet } = useWallet();
  const [group, setGroup] = useState('All');
  const [id, select] = useState('');
  const [text, set] = useState('');
  const choices = benefits.filter((b) => wallet.active.includes(b.card));
  if (id && wallet.active.includes(byId[id].card))
    return (
      <Page key={id} back={() => select('')}>
        <BenefitDetail benefit={byId[id]} />
      </Page>
    );
  const ids = choices
    .filter(
      (b) =>
        (group === 'All' || group === b.group || (group === 'Saved' && wallet.saved.includes(b.id))) &&
        [cards[b.card], b.title, b.headline, ...b.details]
          .join(' ')
          .toLowerCase()
          .includes(text.trim().toLowerCase())
    )
    .map((b) => b.id);
  return (
    <Page key="browse">
      <Text style={s.heading}>Benefits</Text>
      <TextInput
        style={s.number}
        value={text}
        onChangeText={set}
        placeholder="Search benefits or issuers"
        placeholderTextColor="#6B6B72"
        accessibilityLabel="Search benefits"
        clearButtonMode="while-editing"
      />
      <View style={s.wrap}>
        {['All', 'Saved', ...groups].map((g) => (
          <Button
            key={g}
            title={g}
            icon={g === 'Saved' ? 'bookmark-outline' : undefined}
            active={group === g}
            action={() => setGroup(g)}
          />
        ))}
      </View>
      <Text style={s.meta}>
        {ids.length} of {choices.length} benefits
      </Text>
      {ids.length ? (
        <BenefitList ids={ids} select={select} />
      ) : (
        <Text style={s.text}>
          {group === 'Saved'
            ? 'Use the bookmark on a benefit to find it here.'
            : 'No matching benefits. Check your search and active cards.'}
        </Text>
      )}
    </Page>
  );
}
export function PilotCards() {
  const { wallet, update } = useWallet();
  const [card, set] = useState<CardKey>();
  const [id, select] = useState('');
  if (id)
    return (
      <Page key={id} back={() => select('')}>
        <BenefitDetail benefit={byId[id]} />
      </Page>
    );
  if (card)
    return (
      <Page key={card} back={() => set(undefined)}>
        <Text style={s.heading}>{cards[card]}</Text>
        <View style={{ alignSelf: 'center' }}>
          <CardArt slug={slugs[card]} width={238} />
        </View>
        <BenefitList ids={benefits.filter((b) => b.card === card).map((b) => b.id)} select={select} />
      </Page>
    );
  return (
    <Page key="cards">
      <Text style={s.heading}>My Wallet</Text>
      <Text style={s.text}>
        Choose which cards to include in Ask and Benefits. These choices stay on this phone.
      </Text>
      {cardKeys.map((k) => (
        <View style={s.panel} key={k}>
          <View style={s.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={'View ' + cards[k]}
              onPress={() => set(k)}
              style={[s.row, s.fill]}
            >
              <CardArt slug={slugs[k]} width={88} />
              <Text style={[s.title, s.fill]}>{cards[k]}</Text>
            </Pressable>
            <Switch
              accessibilityLabel={'Include ' + cards[k]}
              trackColor={{ true: '#977319' }}
              value={wallet.active.includes(k)}
              onValueChange={() => update((w) => ({ ...w, active: toggle(w.active, k) }))}
            />
          </View>
          <Button
            title={'View ' + benefits.filter((b) => b.card === k).length + ' benefits'}
            action={() => set(k)}
          />
        </View>
      ))}
      <Text style={s.meta}>
        Local pilot · Illustrative card artwork. Standard Adapta shares the listed Adapta World benefits.
      </Text>
    </Page>
  );
}
export function PilotHistory() {
  const { wallet, update } = useWallet();
  const [q, setQ] = useState('');
  const [id, select] = useState('');
  if (id && wallet.active.includes(byId[id].card))
    return (
      <Page key={id} back={() => select('')}>
        <BenefitDetail benefit={byId[id]} q={q} />
        <Rating query={q} />
      </Page>
    );
  if (q)
    return (
      <Page
        key={q}
        back={() => {
          setQ('');
          select('');
        }}
      >
        <Results q={q} select={select} />
      </Page>
    );
  return (
    <Page key="history">
      <Text style={s.heading}>History</Text>
      <Text style={s.text}>
        Your last 100 questions and ratings stay on this phone. Tap a question to check it against your
        current wallet.
      </Text>
      <View style={s.bar}>
        <Text style={s.title}>Save questions on this device</Text>
        <Switch
          value={wallet.record}
          accessibilityLabel="Save questions"
          onValueChange={(record) => update((w) => ({ ...w, record }))}
          trackColor={{ true: '#977319' }}
        />
      </View>
      {wallet.log.length ? (
        <>
          <View style={s.wrap}>
            <Button
              title="Share test log"
              icon="share-outline"
              action={() =>
                void Share.share({ message: JSON.stringify(wallet.log, null, 2) }).catch(() =>
                  Alert.alert('Unable to share log')
                )
              }
            />
            <Button
              title="Clear history"
              action={() =>
                Alert.alert('Clear history?', 'This deletes the questions and ratings on this device.', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Clear',
                    style: 'destructive',
                    onPress: () => update((w) => ({ ...w, log: [] })),
                  },
                ])
              }
            />
          </View>
          <View style={s.list}>
            {wallet.log.map((item, i) => (
              <Pressable
                accessibilityRole="button"
                key={item.question}
                onPress={() => setQ(item.question)}
                style={[s.item, i > 0 && s.divider]}
              >
                <View style={s.fill}>
                  <Text style={s.title}>{item.question}</Text>
                  <Text style={s.meta}>
                    {new Date(item.at).toLocaleDateString('en-CA')} ·{' '}
                    {item.rating ? 'Useful? ' + item.rating : 'Unrated'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={17} />
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <Text style={s.meta}>No questions saved yet.</Text>
      )}
    </Page>
  );
}
