export type JlptLevel = 'N5' | 'N4' | 'N3';
export type AnyJlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export interface VocabExample {
  ja: string;
  fg: string;
  pt: string;
}

export interface VocabItem {
  id: string;
  w: string;       // palavra (kanji ou kana)
  r: string;       // leitura (kana)
  rm: string;      // romaji
  pt: string[];    // significados em português
  lvl: JlptLevel;
  pos: string[];   // classe gramatical
  ex: VocabExample[];
}

export interface KanjiItem {
  c: string;
  lvl: AnyJlptLevel;
  s: number;
  g: number | null;
  f: number | null;
  rad: string;
  rn: number | null;
  parts: string[];
  on: string[];
  kun: string[];
  pt: string[];
  words: string[];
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
  fg?: string;
  pt: string;
  lvl: 'N5' | 'N4' | 'N3' | 'N2+';
}

/** Tupla compacta: [palavra, leitura, portugues, reservado, nivelJlpt, classe] */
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

export type NavSection = 'home' | 'aprender' | 'praticar' | 'dicionario';
export type LearnTrack = 'base' | JlptLevel;
export type PracticeSubTab = 'renshuu' | 'audicao' | 'leituras';

export type SrsItemKind = 'vocab' | 'kanji' | 'grammar';

export interface SrsRecord {
  key: string;
  kind: SrsItemKind;
  level: string;
  label: string;
  sublabel: string;
  meaning: string;
  mastery: number;
  ease: number;
  intervalDays: number;
  reps: number;
  lapses: number;
  nextReviewAt: number;
  lastReviewedAt: number;
}

export interface StudyStats {
  xp: number;
  streak: number;
  lastStudyDate: string;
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
