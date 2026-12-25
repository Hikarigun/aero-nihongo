import type {
  DatasetMeta,
  DictionaryTuple,
  GrammarItem,
  JlptLevel,
  KanjiItem,
  SentenceFurigana,
  SentencePt,
  VocabItem,
} from '../types';

const cache = new Map<string, Promise<unknown>>();

function fetchCached<T>(path: string): Promise<T> {
  if (!cache.has(path)) {
    const p = fetch(path).then((res) => {
      if (!res.ok) throw new Error(`Falha ao carregar ${path} (${res.status})`);
      return res.json() as Promise<T>;
    });
    cache.set(path, p);
  }
  return cache.get(path) as Promise<T>;
}

const BASE = './data';

export const loadMeta = () => fetchCached<DatasetMeta>(`${BASE}/meta.json`);
export const loadVocab = (level: JlptLevel) =>
  fetchCached<VocabItem[]>(`${BASE}/vocab-${level.toLowerCase()}.json`);

export async function loadAllN5N3Vocab(): Promise<VocabItem[]> {
  const [n5, n4, n3] = await Promise.all([loadVocab('N5'), loadVocab('N4'), loadVocab('N3')]);
  return [...n5, ...n4, ...n3];
}

export const loadKanjiAll = () => fetchCached<KanjiItem[]>(`${BASE}/kanji-all.json`);
export const loadGrammarAll = () => fetchCached<GrammarItem[]>(`${BASE}/grammar-n5-n3.json`);
export const loadSentencesPt = () => fetchCached<SentencePt[]>(`${BASE}/sentences-pt.json`);
export const loadSentencesFurigana = () =>
  fetchCached<SentenceFurigana[]>(`${BASE}/sentences-jlpt.json`);
export const loadDictionary = () => fetchCached<DictionaryTuple[]>(`${BASE}/dictionary.json`);

/** Maps JMdict part-of-speech codes to friendly Brazilian Portuguese badges */
export const POS_PT: Record<string, string> = {
  n: 'Substantivo',
  'n-adv': 'Subst. Adverbial',
  'n-t': 'Tempo',
  'n-suf': 'Sufixo',
  'n-pref': 'Prefixo',
  'adj-i': 'Adjetivo-い',
  'adj-ix': 'Adjetivo-い (いい)',
  'adj-na': 'Adjetivo-な',
  'adj-no': 'Modificador の',
  'adj-pn': 'Pré-nominal',
  v1: 'Verbo Ichidan (Grupo 2)',
  'v1-s': 'Verbo Ichidan',
  v5u: 'Verbo Godan (う)',
  v5k: 'Verbo Godan (く)',
  'v5k-s': 'Verbo Godan (行く)',
  v5g: 'Verbo Godan (ぐ)',
  v5s: 'Verbo Godan (す)',
  v5t: 'Verbo Godan (つ)',
  v5n: 'Verbo Godan (ぬ)',
  v5b: 'Verbo Godan (ぶ)',
  v5m: 'Verbo Godan (む)',
  v5r: 'Verbo Godan (る)',
  'v5r-i': 'Verbo Godan (ある)',
  'v5u-s': 'Verbo Godan',
  vs: 'Verbo + する',
  'vs-i': 'Verbo する',
  'vs-s': 'Verbo する',
  vk: 'Verbo Irregular 来る',
  vi: 'Intransitivo',
  vt: 'Transitivo',
  adv: 'Advérbio',
  'adv-to': 'Advérbio (と)',
  prt: 'Partícula',
  conj: 'Conjunção',
  exp: 'Expressão',
  int: 'Interjeição',
  pn: 'Pronome',
  ctr: 'Contador',
  num: 'Numeral',
  pref: 'Prefixo',
  suf: 'Sufixo',
  aux: 'Auxiliar',
  'aux-v': 'Verbo Auxiliar',
};

export function translatePos(posCode: string): string {
  return POS_PT[posCode] || posCode;
}
