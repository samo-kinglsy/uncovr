import { byId, cardKeys, type CardKey } from './catalog.ts';
import { search } from './ask.ts';

export type Entry = { question: string; at: string; rating?: string; ids: string[] };
export type Wallet = { active: CardKey[]; saved: string[]; log: Entry[]; record: boolean };
export function newWallet(): Wallet {
  return { active: [...cardKeys], saved: [], log: [], record: true };
}
export function parseWallet(json: string | null): Wallet {
  if (!json) return newWallet();
  const w = JSON.parse(json);
  if (!w || !Array.isArray(w.saved) || !Array.isArray(w.active) || !Array.isArray(w.log))
    return newWallet();
  return {
    active: cardKeys.filter((k) => w.active.includes(k)),
    saved: w.saved.filter((id: string) => Object.hasOwn(byId, id)),
    record: w.record !== false,
    log: w.log
      .filter(
        (x: Entry) =>
          x && typeof x.question === 'string' && typeof x.at === 'string' && Array.isArray(x.ids)
      )
      .slice(0, 100),
  };
}
export function matches(q: string, active: CardKey[]) {
  const result = search(q);
  const eligible = (id: string) => active.includes(byId[id].card);
  return { ...result, ids: result.ids.filter(eligible), other: (result.other || []).filter(eligible) };
}
export function remember(w: Wallet, question: string, at: string): Wallet {
  if (!w.record) return w;
  const ids = matches(question, w.active).ids;
  const prev = w.log.find((x) => x.question === question);
  return {
    ...w,
    log: [
      { question, at, ids, rating: prev?.ids.join() === ids.join() ? prev.rating : undefined },
      ...w.log.filter((x) => x.question !== question),
    ].slice(0, 100),
  };
}
export function sensitive(question: string) {
  return /(?:\d[ -]?){12,}|@|\b(?:cvv|cvc|pin|password)\b/i.test(question);
}
export function toggle<T>(list: T[], k: T) {
  return list.includes(k) ? list.filter((x) => x !== k) : [...list, k];
}
