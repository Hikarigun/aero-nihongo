export type JlptLevel = 'N5' | 'N4' | 'N3';
export type AnyJlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface VocabExample {
  ja: string;
  fg: string;
  en: string;
  pt?: string;
}

export interface VocabItem {
  id: string;
  w: string;       // word (kanji or kana)
  r: string;       // reading (kana)
  rm: string;      // romaji
  pt: string[];    // Portuguese meanings
  en: string[];    // English meanings
  lvl: JlptLevel;
  pos: string[];   // part of speech codes
  ex: VocabExample[];
}

export interface KanjiItem {
  c: string;       // kanji character
  lvl: AnyJlptLevel;
  s: number;       // stroke count
  g: number | null; // school grade
  f: number | null; // frequency rank
  rad: string;     // main radical
  rn: number | null;
  parts: string[]; // kradfile radical components
  on: string[];    // onyomi
  kun: string[];   // kunyomi
  pt: string[];    // Portuguese meanings
  en: string[];    // English meanings
  words: string[]; // example compound words
}

export interface GrammarExample {
  ja: string;
  fg: string;
  pt: string;
}

export interface GrammarItem {
  id: string;
  pattern: string;
  romaji: string;
  level: JlptLevel;
  meaning: string;
  formation: string;
  notes: string;
  tags: string[];
  examples: GrammarExample[];
}

export interface SentencePt {
  id: string;
  ja: string;
  pt: string;
  lvl: 'N5' | 'N4' | 'N3' | 'N2+';
}

export interface SentenceFurigana {
  id: string;
  ja: string;
  fg: string;
  en: string;
  lvl: JlptLevel;
  w: string;
}

/** Compact tuple: [word, reading, ptMeanings, enMeanings, jlptLevel, posShort] */
export type DictionaryTuple = [string, string, string, string, string, string];

export interface DatasetMeta {
  generatedAt: string;
  counts: {
    vocabN5: number;
    vocabN4: number;
    vocabN3: number;
    vocabN5N3: number;
    kanjiN5: number;
    kanjiN4: number;
    kanjiN3: number;
    kanjiN5N3: number;
    kanjiTotal: number;
    grammarN5: number;
    grammarN4: number;
    grammarN3: number;
    grammarTotal: number;
    sentencesPt: number;
    sentencesFurigana: number;
    sentencesTotal: number;
    dictionaryTotal: number;
  };
  sources: string[];
}

export type AeroTheme = 'vista-sky' | 'aqua-ocean' | 'aurora-glass';

export type NavSection =
  | 'home'
  | 'fundamentos'
  | 'n5'
  | 'n4'
  | 'n3'
  | 'renshuu'
  | 'audicao'
  | 'leituras'
  | 'dicionario';

export type SrsItemKind = 'vocab' | 'kanji' | 'grammar';

export interface SrsRecord {
  key: string;         // `${kind}:${id}`
  kind: SrsItemKind;
  level: string;
  label: string;
  sublabel: string;
  meaning: string;
  mastery: number;     // 0..10 Renshuu-style mastery bar
  ease: number;        // SM-2 ease factor
  intervalDays: number;
  reps: number;
  lapses: number;
  nextReviewAt: number; // epoch ms
  lastReviewedAt: number;
}

export interface StudyStats {
  xp: number;
  streak: number;
  lastStudyDate: string; // YYYY-MM-DD
  totalAnswered: number;
  totalCorrect: number;
  listeningMinutes: number;
  quizzesCompleted: number;
  dailyGoal: number;
  todayCount: number;
  todayDate: string;
}

export interface StudySchedule {
  id: string;
  title: string;
  kind: SrsItemKind;
  level: JlptLevel;
  active: boolean;
  dailyTarget: number;
}
