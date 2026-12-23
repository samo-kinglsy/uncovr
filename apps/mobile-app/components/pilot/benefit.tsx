import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';

import { CardArt } from '@/components/card-art';
import { assess, fields, prefill } from '@/lib/pilot/ask';
import { byId, cards, checked, slugs, sources, urls, type Benefit } from '@/lib/pilot/catalog';
import { toggle } from '@/lib/pilot/wallet';
import { useWallet } from './store';
import { Button, launch, s } from './ui';

export function BenefitList({ ids, select }: { ids: string[]; select: (id: string) => void }) {
  const { wallet } = useWallet();
  return (
    <View style={s.list}>
      {ids.map((id, i) => {
        const b = byId[id];
        return (
          <Pressable
            accessibilityRole="button"
            key={id}
            onPress={() => select(id)}
            style={({ pressed }) => [s.item, i > 0 && s.divider, pressed && s.dim]}
          >
            <CardArt slug={slugs[b.card]} width={56} />
            <View style={[s.fill, { gap: 3 }]}>
              <Text style={s.meta}>{cards[b.card]}</Text>
              <Text style={s.title}>{b.title}</Text>
              <Text style={s.text}>{b.headline}</Text>
            </View>
            <Ionicons
              name={wallet.saved.includes(id) ? 'bookmark' : 'chevron-forward'}
              color={wallet.saved.includes(id) ? '#966905' : '#84848B'}
              size={18}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function Checker({ id, q }: { id: string; q: string }) {
  const [v, set] = useState(() => prefill(id, q));
  const [show, setShow] = useState(() => Object.keys(v).length > 0);
  const [title, body, state] = assess(id, v);
  const estimate = [
    'earn',
    'expedia',
    'adapt',
    'credeem',
    'rredeem',
    'base',
    'store',
    'grocery',
    'fuel',
    'petro',
    'journie',
  ].includes(id);
  const verdict = (
    <View
      accessibilityLiveRegion="polite"
      style={[s.verdict, state === 'good' && s.good, state === 'warn' && s.warn]}
    >
      <Text style={s.title}>{title}</Text>
      <Text style={s.text}>{body}</Text>
    </View>
  );
  return (
    <View style={s.body}>
      <Button
        icon={show ? 'chevron-up' : 'chevron-down'}
        title={show ? 'Hide check' : estimate ? 'Estimate my rewards' : 'Check my situation'}
        primary
        action={() => {
          Keyboard.dismiss();
          setShow(!show);
        }}
      />
      {show && (
        <View style={s.check}>
          {verdict}
          {fields[id].map((f) => (
            <View style={{ gap: 8 }} key={f.code}>
              <Text style={s.title}>{f.label}</Text>
              {'options' in f ? (
                <View style={s.wrap}>
                  {f.options.map((option) => (
                    <Button
                      key={option}
                      title={option}
                      active={option === v[f.code]}
                      action={() => {
                        Keyboard.dismiss();
                        set({ ...v, [f.code]: v[f.code] === option ? '' : option });
                      }}
                    />
                  ))}
                </View>
              ) : (
                <TextInput
                  accessibilityLabel={f.label}
                  value={String(v[f.code] ?? '')}
                  style={s.number}
                  keyboardType={f.step === 1 ? 'number-pad' : 'decimal-pad'}
                  maxLength={14}
                  placeholder="Enter number"
                  placeholderTextColor="#737379"
                  onChangeText={(x) => set({ ...v, [f.code]: x })}
                />
              )}
            </View>
          ))}
          {fields[id].length >= 3 && verdict}
          <Text style={s.meta}>
            Only these fields are checked. Verify other conditions with the issuer.
          </Text>
          <Button
            title="Clear answers"
            action={() => {
              Keyboard.dismiss();
              set({});
            }}
          />
        </View>
      )}
    </View>
  );
}

function Source({ source, page }: { source: keyof typeof sources; page?: number }) {
  return (
    <Pressable
      style={[s.row, { minHeight: 42 }]}
      accessibilityRole="link"
      onPress={() => launch(urls[source] + (page ? '#page=' + page : ''))}
    >
      <Ionicons name="document-text-outline" size={19} color="#795912" />
      <Text style={s.link}>
        {sources[source]}
        {page ? ' · p. ' + page : ''}
      </Text>
    </Pressable>
  );
}
export function BenefitDetail({ benefit: b, q = '' }: { benefit: Benefit; q?: string }) {
  const { wallet, update } = useWallet(),
    saved = wallet.saved.includes(b.id);
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={s.panel}>
      <View style={s.row}>
        <CardArt slug={slugs[b.card]} width={62} />
        <View style={s.fill}>
          <Text style={s.meta}>{cards[b.card]}</Text>
          <Text style={s.title}>{b.title}</Text>
        </View>
        <Pressable
          accessibilityLabel={saved ? 'Remove bookmark' : 'Save benefit'}
          accessibilityRole="button"
          onPress={() => update((w) => ({ ...w, saved: toggle(w.saved, b.id) }))}
          style={s.tap}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={saved ? '#926609' : '#242429'}
          />
        </Pressable>
      </View>
      <Text style={s.headline}>{b.headline}</Text>
      <Text style={s.text}>{b.details[0]}</Text>
      {b.phone && (
        <Button
          title={(b.id === 'road' ? 'Auto Club' : 'Claims') + ' · ' + b.phone}
          icon="call-outline"
          action={() => launch('tel:+' + b.phone!.replace(/-/g, ''))}
        />
      )}
      {!!fields[b.id] && <Checker id={b.id} q={q} />}
      {b.details.length > 1 && (
        <>
          <Pressable
            style={s.bar}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            onPress={() => setExpanded(!expanded)}
          >
            <Text style={s.title}>Conditions and exclusions</Text>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={20} />
          </Pressable>
          {expanded &&
            b.details.slice(1).map((d) => (
              <Text key={d} style={s.text}>
                {d}
              </Text>
            ))}
        </>
      )}
      <View style={s.divider}>
        <Source source={b.src} page={b.page} />
        {b.id === 'journie' && <Source source="cp" />}
        {b.id === 'tredeem' && <Source source="ts" />}
        <Text style={s.meta}>Checked {checked} · CAD</Text>
      </View>
      <Text style={s.meta}>
        Selected terms only. Confirm coverage with the issuer or insurer before relying on it.
      </Text>
    </View>
  );
}
