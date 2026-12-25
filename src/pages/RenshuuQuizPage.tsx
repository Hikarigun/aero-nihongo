import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Keyboard,
  Play,
  RefreshCw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import * as wanakana from 'wanakana';
import type {
  GrammarItem,
  JlptLevel,
  KanjiItem,
  SentencePt,
  SrsItemKind,
  SrsRecord,
  VocabItem,
} from '../types';
import {
  loadAllN5N3Vocab,
  loadGrammarAll,
  loadKanjiAll,
  loadSentencesPt,
} from '../lib/dataLoader';
import { conjugateWord, detectWordClass } from '../lib/conjugator';
import {
  playBubbleClick,
  playCorrectChime,
  playLevelUpChord,
  playWrongTone,
  speakJapanese,
} from '../lib/audio';
import { FuriganaText } from '../lib/furigana';
import { LevelBadge, MasteryPips, MasteryTube } from '../components/MasteryMeter';

export type QuizMode =
  | 'srs'
  | 'vocab-meaning'
  | 'vocab-reading'
  | 'meaning-vocab'
  | 'kanji'
  | 'particles'
  | 'grammar'
  | 'conjugation'
  | 'scramble'
  | 'jlpt-mock';

interface QuizQuestion {
  id: string;
  modeTag: string;
  level: string;
  promptMain: string;
  promptSub?: string;
  promptFurigana?: string;
  audioText?: string;
  isListeningOnly?: boolean;
  answerType: 'mcq' | 'type' | 'scramble';
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  scrambleTokens?: string[];
  explanationPt: string;
  srsTarget?: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  };
}

interface RenshuuQuizPageProps {
  initialLevel?: JlptLevel;
  initialMode?: string;
  showFurigana: boolean;
  srsMap: Record<string, SrsRecord>;
  onRecordSrs: (
    item: {
      kind: SrsItemKind;
      id: string;
      level: string;
      label: string;
      sublabel: string;
      meaning: string;
    },
    isCorrect: boolean
  ) => void;
  onFinishSession: (correct: number, total: number, xp: number, completed: boolean) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors<T>(pool: T[], excludeValue: string, getValue: (x: T) => string, count = 3): string[] {
  const chosen: string[] = [];
  const seen = new Set<string>([excludeValue.trim().toLowerCase()]);
  const shuffled = shuffle(pool);
  for (const item of shuffled) {
    const val = getValue(item).trim();
    const k = val.toLowerCase();
    if (!val || seen.has(k)) continue;
    seen.add(k);
    chosen.push(val);
    if (chosen.length >= count) break;
  }
  return chosen;
}

const TARGET_PARTICLES = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'の', 'も', 'から', 'まで'];
const PARTICLE_EXPLAIN: Record<string, string> = {
  は: 'は (wa) marca o tópico da frase ("quanto a...") ou contraste.',
  が: 'が (ga) marca o sujeito, informação nova ou objeto de 好き/わかる/ある/いる.',
  を: 'を (o) marca o objeto direto da ação (ou local atravessado em verbos de movimento).',
  に: 'に (ni) marca destino, horário pontual, local de existência ou destinatário.',
  で: 'で (de) marca o local onde uma ação ativa ocorre, ou meio/ferramenta/idioma.',
  へ: 'へ (e) marca direção de deslocamento ("rumo a").',
  と: 'と (to) indica companhia ("com"), lista completa ("e") ou citação.',
  の: 'の (no) indica posse/relação ("de") ou nominaliza uma expressão.',
  も: 'も (mo) significa "também" (substituindo は/が/を).',
  から: 'から (kara) indica origem ("de/desde") ou motivo ("porque").',
  まで: 'まで (made) indica limite final de tempo ou espaço ("até").',
};

function segmentJapaneseChunks(ja: string): string[] {
  // Split sentence cleanly at common particle / punctuation boundaries into 4..7 study chunks
  const clean = ja.replace(/[。．！？?!「」『』]/g, '').trim();
  const rawParts = clean
    .split(/(?<=は|が|を|に|で|へ|と|の|も|から|まで|、)/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (rawParts.length >= 3 && rawParts.length <= 7) return rawParts;
  // Fallback split into chunks of 3-4 chars
  const out: string[] = [];
  for (let i = 0; i < clean.length; i += 3) {
    out.push(clean.slice(i, i + 3));
  }
  return out;
}

export const RenshuuQuizPage: React.FC<RenshuuQuizPageProps> = ({
  initialLevel,
  initialMode,
  showFurigana,
  srsMap,
  onRecordSrs,
  onFinishSession,
}) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | JlptLevel>(initialLevel || 'N5');
  const [mode, setMode] = useState<QuizMode>((initialMode as QuizMode) || 'vocab-meaning');
  const [sessionSize, setSessionSize] = useState<number>(15);
  const [useTyping, setUseTyping] = useState<boolean>(false);

  const [dataReady, setDataReady] = useState(false);
  const [allVocab, setAllVocab] = useState<VocabItem[]>([]);
  const [allKanji, setAllKanji] = useState<KanjiItem[]>([]);
  const [allGrammar, setAllGrammar] = useState<GrammarItem[]>([]);
  const [allSentPt, setAllSentPt] = useState<SentencePt[]>([]);

  // Active Quiz Session state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<string>('');
  const [typedInput, setTypedInput] = useState('');
  const [scrambleBuilt, setScrambleBuilt] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState<QuizQuestion[]>([]);
  const [finished, setFinished] = useState(false);
  const [mockSecondsLeft, setMockSecondsLeft] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    Promise.all([loadAllN5N3Vocab(), loadKanjiAll(), loadGrammarAll(), loadSentencesPt()])
      .then(([v, k, g, s]) => {
        setAllVocab(v);
        setAllKanji(k.filter((x) => ['N5', 'N4', 'N3'].includes(x.lvl)));
        setAllGrammar(g);
        setAllSentPt(s);
        setDataReady(true);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialLevel) setLevelFilter(initialLevel);
  }, [initialLevel]);

  useEffect(() => {
    if (initialMode) setMode(initialMode as QuizMode);
  }, [initialMode]);

  // Countdown timer for JLPT Mock Exam
  useEffect(() => {
    if (mockSecondsLeft === null || finished || questions.length === 0) return;
    if (mockSecondsLeft <= 0) {
      setFinished(true);
      return;
    }
    const id = window.setInterval(() => {
      setMockSecondsLeft((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [mockSecondsLeft, finished, questions.length]);

  const dueSrsCount = useMemo(
    () =>
      Object.values(srsMap).filter(
        (r) =>
          r.nextReviewAt <= Date.now() &&
          (levelFilter === 'ALL' || r.level === levelFilter)
      ).length,
    [srsMap, levelFilter]
  );

  const buildQuestions = (customMode: QuizMode, count: number): QuizQuestion[] => {
    const vPool = allVocab.filter((v) => levelFilter === 'ALL' || v.lvl === levelFilter);
    const kPool = allKanji.filter((k) => levelFilter === 'ALL' || k.lvl === levelFilter);
    const gPool = allGrammar.filter((g) => levelFilter === 'ALL' || g.level === levelFilter);
    const sPool = allSentPt.filter(
      (s) => levelFilter === 'ALL' || s.lvl === levelFilter
    );

    const makeVocabMeaningQ = (v: VocabItem): QuizQuestion => {
      const correct = (v.pt[0] || v.en[0] || '').trim();
      const distractors = pickDistractors(vPool, correct, (x) => x.pt[0] || x.en[0] || '');
      return {
        id: `vm-${v.id}-${Math.random().toString(36).slice(2, 6)}`,
        modeTag: 'Vocabulário → Significado',
        level: v.lvl,
        promptMain: v.w,
        promptSub: v.w !== v.r ? `${v.r} (${v.rm})` : v.rm,
        audioText: v.r || v.w,
        answerType: 'mcq',
        options: shuffle([correct, ...distractors]),
        correctAnswer: correct,
        explanationPt: `${v.w} (${v.r}): ${(v.pt.length ? v.pt : v.en).join('; ')}`,
        srsTarget: { kind: 'vocab', id: v.id, level: v.lvl, label: v.w, sublabel: v.r, meaning: correct },
      };
    };

    const makeVocabReadingQ = (v: VocabItem, forceMcq = false): QuizQuestion => {
      const correct = v.r;
      const distractors = pickDistractors(vPool, correct, (x) => x.r);
      const mean = (v.pt[0] || v.en[0] || '').trim();
      return {
        id: `vr-${v.id}-${Math.random().toString(36).slice(2, 6)}`,
        modeTag: 'Kanji → Leitura (Kana)',
        level: v.lvl,
        promptMain: v.w,
        promptSub: `Significado: ${mean}`,
        audioText: v.r,
        answerType: useTyping && !forceMcq ? 'type' : 'mcq',
        options: shuffle([correct, ...distractors]),
        correctAnswer: correct,
        acceptedAnswers: [v.r, v.rm.toLowerCase()],
        explanationPt: `${v.w} lê-se 「${v.r}」 (${v.rm}) — ${mean}.`,
        srsTarget: { kind: 'vocab', id: v.id, level: v.lvl, label: v.w, sublabel: v.r, meaning: mean },
      };
    };

    const makeMeaningVocabQ = (v: VocabItem): QuizQuestion => {
      const mean = (v.pt.slice(0, 2).join('; ') || v.en[0] || '').trim();
      const correct = v.w !== v.r ? `${v.w} (${v.r})` : v.w;
      const distractors = pickDistractors(vPool, correct, (x) => (x.w !== x.r ? `${x.w} (${x.r})` : x.w));
      return {
        id: `mv-${v.id}-${Math.random().toString(36).slice(2, 6)}`,
        modeTag: 'Português → Japonês',
        level: v.lvl,
        promptMain: mean,
        promptSub: 'Escolha a palavra japonesa correspondente:',
        audioText: v.r || v.w,
        answerType: 'mcq',
        options: shuffle([correct, ...distractors]),
        correctAnswer: correct,
        explanationPt: `「${mean}」 em japonês é ${v.w} (${v.r} — ${v.rm}).`,
        srsTarget: { kind: 'vocab', id: v.id, level: v.lvl, label: v.w, sublabel: v.r, meaning: mean },
      };
    };

    const makeKanjiQ = (k: KanjiItem): QuizQuestion => {
      const ptMeaning = (k.pt[0] || k.en[0] || '').trim();
      const askReading = Math.random() < 0.45 && (k.on.length > 0 || k.kun.length > 0);
      if (askReading) {
        const reading = k.on[0] || k.kun[0].replace(/[-.]/g, '');
        const distractors = pickDistractors(
          kPool,
          reading,
          (x) => x.on[0] || (x.kun[0] ? x.kun[0].replace(/[-.]/g, '') : '')
        );
        return {
          id: `kr-${k.c}-${Math.random().toString(36).slice(2, 6)}`,
          modeTag: 'Kanji → Leitura',
          level: k.lvl,
          promptMain: k.c,
          promptSub: `Significado: ${(k.pt.length ? k.pt : k.en).slice(0, 3).join(', ')}`,
          audioText: reading,
          answerType: 'mcq',
          options: shuffle([reading, ...distractors]),
          correctAnswer: reading,
          explanationPt: `Kanji ${k.c} (${ptMeaning}) — On: ${k.on.join(', ') || '—'} | Kun: ${k.kun.join(', ') || '—'}.`,
          srsTarget: { kind: 'kanji', id: k.c, level: k.lvl, label: k.c, sublabel: reading, meaning: ptMeaning },
        };
      }
      const distractors = pickDistractors(kPool, ptMeaning, (x) => x.pt[0] || x.en[0] || '');
      return {
        id: `km-${k.c}-${Math.random().toString(36).slice(2, 6)}`,
        modeTag: 'Kanji → Significado',
        level: k.lvl,
        promptMain: k.c,
        promptSub: `Traços: ${k.s} • Radical: ${k.rad || '—'}`,
        audioText: k.on[0] || k.kun[0]?.replace(/[-.]/g, '') || k.c,
        answerType: 'mcq',
        options: shuffle([ptMeaning, ...distractors]),
        correctAnswer: ptMeaning,
        explanationPt: `${k.c}: ${(k.pt.length ? k.pt : k.en).join(', ')} | Palavras: ${k.words.slice(0, 4).join('・')}`,
        srsTarget: { kind: 'kanji', id: k.c, level: k.lvl, label: k.c, sublabel: k.on[0] || k.kun[0] || '', meaning: ptMeaning },
      };
    };

    const makeParticleQ = (s: SentencePt): QuizQuestion | null => {
      // Find a clean particle occurrence in the middle of the sentence
      const candidates: { p: string; idx: number }[] = [];
      for (const p of TARGET_PARTICLES) {
        const idx = s.ja.indexOf(p, 1);
        if (idx > 0 && idx < s.ja.length - p.length - 1) {
          candidates.push({ p, idx });
        }
      }
      if (candidates.length === 0) return null;
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      const masked = `${s.ja.slice(0, picked.idx)} [ ＿＿ ] ${s.ja.slice(picked.idx + picked.p.length)}`;
      const distractors = shuffle(TARGET_PARTICLES.filter((x) => x !== picked.p)).slice(0, 3);
      return {
        id: `pt-${s.id}-${Math.random().toString(36).slice(2, 6)}`,
        modeTag: 'Partícula na Frase',
        level: s.lvl,
        promptMain: masked,
        promptSub: `Tradução: "${s.pt}"`,
        audioText: s.ja,
        answerType: 'mcq',
        options: shuffle([picked.p, ...distractors]),
        correctAnswer: picked.p,
        explanationPt: `Frase completa: ${s.ja} — ${PARTICLE_EXPLAIN[picked.p] || ''}`,
      };
    };

    const makeGrammarQ = (g: GrammarItem): QuizQuestion => {
      const correct = g.meaning;
      const distractors = pickDistractors(gPool, correct, (x) => x.meaning);
      const ex = g.examples[0];
      return {
        id: `gr-${g.id}-${Math.random().toString(36).slice(2, 6)}`,
        modeTag: 'Gramática JLPT',
        level: g.level,
        promptMain: g.pattern,
        promptSub: ex ? `Exemplo: ${ex.ja}` : `Formação: ${g.formation}`,
        promptFurigana: ex?.fg,
        audioText: ex?.ja || g.pattern,
        answerType: 'mcq',
        options: shuffle([correct, ...distractors]),
        correctAnswer: correct,
        explanationPt: `${g.pattern} (${g.formation}): ${g.notes}`,
        srsTarget: { kind: 'grammar', id: g.id, level: g.level, label: g.pattern, sublabel: g.formation, meaning: g.meaning },
      };
    };

    const makeConjugationQ = (forceMcq = false): QuizQuestion | null => {
      const conjPool = vPool.filter((v) => detectWordClass(v.pos, v.w, v.r) !== null);
      if (conjPool.length === 0) return null;
      const item = conjPool[Math.floor(Math.random() * conjPool.length)];
      const cls = detectWordClass(item.pos, item.w, item.r)!;
      const forms = conjugateWord(item.w, item.r, cls).filter(
        (f) => f.id !== 'dict' && f.id !== 'present' && (levelFilter !== 'N5' || f.level === 'N5')
      );
      if (forms.length === 0) return null;
      const target = forms[Math.floor(Math.random() * forms.length)];
      const otherForms = shuffle(forms.filter((f) => f.id !== target.id)).slice(0, 3).map((f) => f.japanese);
      while (otherForms.length < 3) {
        otherForms.push(`${item.w}だ`);
      }
      const mean = item.pt[0] || item.en[0] || '';
      return {
        id: `cj-${item.id}-${target.id}-${Math.random().toString(36).slice(2, 5)}`,
        modeTag: `Conjugação: ${target.namePt}`,
        level: item.lvl,
        promptMain: `${item.w} (${item.r})`,
        promptSub: `Passe "${mean}" para → ${target.namePt}`,
        audioText: target.reading,
        answerType: useTyping && !forceMcq ? 'type' : 'mcq',
        options: shuffle([target.japanese, ...otherForms]),
        correctAnswer: target.japanese,
        acceptedAnswers: [target.japanese, target.reading],
        explanationPt: `${item.w} → ${target.japanese} (${target.reading}). ${target.explanationPt}`,
      };
    };

    const makeScrambleQ = (s: SentencePt): QuizQuestion | null => {
      const tokens = segmentJapaneseChunks(s.ja);
      if (tokens.length < 3) return null;
      return {
        id: `sc-${s.id}-${Math.random().toString(36).slice(2, 5)}`,
        modeTag: 'Montar Frase (Renshuu Builder)',
        level: s.lvl,
        promptMain: s.pt,
        promptSub: 'Clique nos blocos japoneses na ordem correta:',
        audioText: s.ja,
        answerType: 'scramble',
        scrambleTokens: shuffle(tokens),
        correctAnswer: tokens.join(''),
        explanationPt: `Frase correta: ${s.ja}`,
      };
    };

    const out: QuizQuestion[] = [];

    if (customMode === 'srs') {
      const due = Object.values(srsMap)
        .filter((r) => levelFilter === 'ALL' || r.level === levelFilter)
        .sort((a, b) => a.nextReviewAt - b.nextReviewAt)
        .slice(0, count);
      for (const rec of due) {
        if (rec.kind === 'vocab') {
          const found = allVocab.find((v) => v.id === rec.key.replace('vocab:', ''));
          if (found) out.push(Math.random() < 0.5 ? makeVocabMeaningQ(found) : makeVocabReadingQ(found));
        } else if (rec.kind === 'kanji') {
          const found = allKanji.find((k) => k.c === rec.key.replace('kanji:', ''));
          if (found) out.push(makeKanjiQ(found));
        } else {
          const found = allGrammar.find((g) => g.id === rec.key.replace('grammar:', ''));
          if (found) out.push(makeGrammarQ(found));
        }
      }
      // Top up with fresh vocab if SRS deck is still small
      const extraVocab = shuffle(vPool);
      let idx = 0;
      while (out.length < count && idx < extraVocab.length) {
        out.push(makeVocabMeaningQ(extraVocab[idx++]));
      }
      return out;
    }

    if (customMode === 'jlpt-mock') {
      // Official JLPT-style 25-question exam: 8 Vocab/Reading + 5 Kanji + 7 Grammar/Particles + 5 Listening!
      const vShuf = shuffle(vPool);
      const kShuf = shuffle(kPool);
      const gShuf = shuffle(gPool);
      const sShuf = shuffle(sPool.length ? sPool : allSentPt);

      for (let i = 0; i < 4 && i < vShuf.length; i++) out.push(makeVocabMeaningQ(vShuf[i]));
      for (let i = 4; i < 8 && i < vShuf.length; i++) out.push(makeVocabReadingQ(vShuf[i], true));
      for (let i = 0; i < 5 && i < kShuf.length; i++) out.push(makeKanjiQ(kShuf[i]));
      for (let i = 0; i < 4 && i < gShuf.length; i++) out.push(makeGrammarQ(gShuf[i]));
      let pAdded = 0;
      for (const s of sShuf) {
        if (pAdded >= 3) break;
        const pq = makeParticleQ(s);
        if (pq) {
          out.push(pq);
          pAdded++;
        }
      }
      // 5 Listening Chokai questions inside the mock exam!
      for (let i = 10; i < 15 && i < sShuf.length; i++) {
        const s = sShuf[i];
        const distractors = pickDistractors(sShuf, s.pt, (x) => x.pt);
        out.push({
          id: `mock-listen-${s.id}`,
          modeTag: 'Simulado Chōkai (Audição)',
          level: s.lvl,
          promptMain: 'Ouça o áudio em japonês e escolha o significado correto',
          audioText: s.ja,
          isListeningOnly: true,
          answerType: 'mcq',
          options: shuffle([s.pt, ...distractors]),
          correctAnswer: s.pt,
          explanationPt: `Transcrição: ${s.ja} — "${s.pt}"`,
        });
      }
      return out;
    }

    if (customMode === 'vocab-meaning') {
      return shuffle(vPool).slice(0, count).map(makeVocabMeaningQ);
    }
    if (customMode === 'vocab-reading') {
      const withKanji = vPool.filter((v) => v.w !== v.r);
      return shuffle(withKanji.length ? withKanji : vPool).slice(0, count).map((v) => makeVocabReadingQ(v));
    }
    if (customMode === 'meaning-vocab') {
      return shuffle(vPool).slice(0, count).map(makeMeaningVocabQ);
    }
    if (customMode === 'kanji') {
      return shuffle(kPool).slice(0, count).map(makeKanjiQ);
    }
    if (customMode === 'grammar') {
      return shuffle(gPool).slice(0, count).map(makeGrammarQ);
    }
    if (customMode === 'particles') {
      for (const s of shuffle(sPool.length ? sPool : allSentPt)) {
        const q = makeParticleQ(s);
        if (q) out.push(q);
        if (out.length >= count) break;
      }
      return out;
    }
    if (customMode === 'conjugation') {
      let guard = 0;
      while (out.length < count && guard < count * 4) {
        guard++;
        const q = makeConjugationQ();
        if (q) out.push(q);
      }
      return out;
    }
    if (customMode === 'scramble') {
      for (const s of shuffle(sPool.length ? sPool : allSentPt)) {
        const q = makeScrambleQ(s);
        if (q) out.push(q);
        if (out.length >= count) break;
      }
      return out;
    }

    return out;
  };

  const startSession = (overrideList?: QuizQuestion[]) => {
    playBubbleClick();
    const list = overrideList || buildQuestions(mode, mode === 'jlpt-mock' ? 25 : sessionSize);
    setQuestions(list);
    setQIndex(0);
    setScore(0);
    setCombo(0);
    setWrongQuestions([]);
    setAnswered(false);
    setSelectedOpt('');
    setTypedInput('');
    setScrambleBuilt([]);
    setFinished(false);
    setMockSecondsLeft(mode === 'jlpt-mock' && !overrideList ? 20 * 60 : null);
    if (list[0]?.isListeningOnly && list[0].audioText) {
      setTimeout(() => speakJapanese(list[0].audioText!), 250);
    }
  };

  const currentQ = questions[qIndex];

  const evaluateAnswer = (userAns: string) => {
    if (!currentQ || answered) return;
    const normUser = userAns.trim().toLowerCase();
    const accepted = (currentQ.acceptedAnswers || [currentQ.correctAnswer]).map((a) =>
      a.trim().toLowerCase()
    );
    const ok =
      accepted.includes(normUser) ||
      accepted.includes(wanakana.toHiragana(normUser)) ||
      wanakana.toRomaji(normUser) === wanakana.toRomaji(currentQ.correctAnswer);

    setAnswered(true);
    setIsCurrentCorrect(ok);
    setSelectedOpt(userAns);

    if (ok) {
      playCorrectChime();
      setScore((s) => s + 1);
      setCombo((c) => c + 1);
    } else {
      playWrongTone();
      setCombo(0);
      setWrongQuestions((w) => [...w, currentQ]);
    }

    if (currentQ.srsTarget) {
      onRecordSrs(currentQ.srsTarget, ok);
    }
    if (currentQ.audioText && !currentQ.isListeningOnly) {
      speakJapanese(currentQ.audioText);
    }
  };

  const goNext = () => {
    playBubbleClick();
    if (qIndex + 1 >= questions.length) {
      playLevelUpChord();
      const xpEarned = score * 12 + (questions.length - score) * 3 + (mode === 'jlpt-mock' ? 60 : 20);
      onFinishSession(score, questions.length, xpEarned, true);
      setFinished(true);
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setAnswered(false);
    setSelectedOpt('');
    setTypedInput('');
    setScrambleBuilt([]);
    const nextQ = questions[nextIdx];
    if (nextQ?.isListeningOnly && nextQ.audioText) {
      setTimeout(() => speakJapanese(nextQ.audioText!), 220);
    }
    if (nextQ?.answerType === 'type') {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  };

  // Format timer
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // --- VIEW 1: SESSION CONFIGURATOR ---
  if (questions.length === 0) {
    const modeCards: { id: QuizMode; title: string; desc: string; tag: string }[] = [
      { id: 'srs', title: 'Revisão SRS Renshuu', desc: `Revise os itens da sua agenda (${dueSrsCount} pendentes agora) para subir maestria 0→10.`, tag: 'SRS' },
      { id: 'vocab-meaning', title: 'Vocabulário → Português', desc: 'Veja a palavra em japonês e escolha o significado (2.962 palavras N5–N3).', tag: 'Vocab' },
      { id: 'vocab-reading', title: 'Kanji → Leitura (Kana)', desc: 'Treine a leitura real dos kanjis com múltipla escolha ou digitando em hiragana!', tag: 'Leitura' },
      { id: 'meaning-vocab', title: 'Português → Japonês', desc: 'Lembre ativamente qual palavra japonesa corresponde ao significado em PT.', tag: 'Ativo' },
      { id: 'kanji', title: 'Desafio de Kanjis', desc: 'Significados, On\'yomi e Kun\'yomi de todos os 640 kanjis N5–N3.', tag: 'Kanji' },
      { id: 'particles', title: 'Partículas em Frases Reais', desc: 'Complete lacunas de は/が/を/に/で/へ/と/の/も/から/まで em milhares de frases!', tag: 'Partículas' },
      { id: 'grammar', title: 'Gramática JLPT (280 Pontos)', desc: 'Reconheça padrões e estruturas gramaticais oficiais N5, N4 e N3.', tag: 'Gramática' },
      { id: 'conjugation', title: 'Treino de Conjugação', desc: 'Verbos Godan/Ichidan/Irregulares e adjetivos em todas as formas (ます, て, ない, た, potencial...).', tag: 'Verbos' },
      { id: 'scramble', title: 'Montar Frases (Builder)', desc: 'Ordene os blocos japoneses a partir da tradução PT igual ao Renshuu!', tag: 'Frases' },
      { id: 'jlpt-mock', title: 'Simulado Oficial JLPT (25q)', desc: 'Prova cronometrada estilo JLPT (Vocab + Kanji + Gramática + Audição) com nota 0–180!', tag: 'Exame' },
    ];

    return (
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Sparkles size={19} color="#16a34a" />
            Arena de Testes Estilo Renshuu &amp; Simulado JLPT
          </div>
          <span className="aero-badge badge-n5">Milhares de Exercícios Dinâmicos</span>
        </div>

        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Level + Size + Typing Controls */}
          <div className="aero-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 6 }}>
                1. ESCOLHA O NÍVEL JLPT
              </div>
              <div className="aero-tabs">
                {(['N5', 'N4', 'N3', 'ALL'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`aero-tab ${levelFilter === lvl ? 'active' : ''}`}
                    onClick={() => {
                      playBubbleClick();
                      setLevelFilter(lvl);
                    }}
                  >
                    {lvl === 'ALL' ? 'N5–N3 Misturado' : `JLPT ${lvl}`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 6 }}>
                2. QUANTIDADE DE QUESTÕES
              </div>
              <div className="aero-tabs">
                {[10, 15, 25, 50].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`aero-tab ${sessionSize === sz ? 'active' : ''}`}
                    onClick={() => setSessionSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 6 }}>
                3. MODO DE RESPOSTA (LEITURA/VERBOS)
              </div>
              <button
                type="button"
                className={`aero-btn aero-btn-sm ${useTyping ? 'aero-btn-blue' : 'aero-btn-glass'}`}
                onClick={() => setUseTyping((t) => !t)}
              >
                <Keyboard size={15} />
                {useTyping ? 'Digitação em Kana (Romaji→Hiragana)' : 'Múltipla Escolha (4 opções)'}
              </button>
            </div>
          </div>

          {/* 10 Quiz Vector Cards */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 900, color: '#053969', marginBottom: 8 }}>
              4. ESCOLHA O TIPO DE TREINO RENSHUU:
            </div>
            <div className="grid-3">
              {modeCards.map((mc) => (
                <div
                  key={mc.id}
                  className="aero-card interactive"
                  onClick={() => {
                    playBubbleClick();
                    setMode(mc.id);
                  }}
                  style={
                    mode === mc.id
                      ? {
                          borderColor: '#0095e8',
                          background: 'linear-gradient(180deg, rgba(220,248,255,0.96), rgba(196,238,255,0.9))',
                          boxShadow: '0 8px 20px rgba(0, 140, 224, 0.25), 0 0 0 2px #0095e8',
                        }
                      : undefined
                  }
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ color: '#053563', fontSize: '0.96rem' }}>{mc.title}</strong>
                    <span className="aero-badge badge-soft">{mc.tag}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--aero-ink-soft)', lineHeight: 1.45 }}>
                    {mc.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>
            <button
              type="button"
              disabled={!dataReady}
              className="aero-btn aero-btn-green"
              style={{ fontSize: '1.08rem', padding: '13px 34px' }}
              onClick={() => startSession()}
            >
              <Play size={19} />
              {dataReady
                ? `Iniciar ${mode === 'jlpt-mock' ? 'Simulado JLPT (25 questões)' : `Sessão Renshuu (${sessionSize} questões)`}`
                : 'Carregando banco de questões...'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- VIEW 2: SUMMARY / RESULTS ---
  if (finished) {
    const pct = Math.round((score / Math.max(1, questions.length)) * 100);
    const jlptScore180 = Math.round((score / Math.max(1, questions.length)) * 180);
    const passedMock = jlptScore180 >= 95;

    return (
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Trophy size={19} color="#d97706" />
            Sessão Concluída!
          </div>
          <button
            type="button"
            className="aero-btn aero-btn-glass aero-btn-sm"
            onClick={() => setQuestions([])}
          >
            Trocar Modo
          </button>
        </div>
        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: 900, color: pct >= 70 ? '#15803d' : '#0072c6' }}>
              {score} / {questions.length} ({pct}%)
            </div>
            {mode === 'jlpt-mock' && (
              <div style={{ marginTop: 6 }}>
                <span className={`aero-badge ${passedMock ? 'badge-n5' : 'badge-n3'}`} style={{ fontSize: '0.9rem', padding: '6px 14px' }}>
                  <Award size={15} /> Nota Estimada JLPT: {jlptScore180} / 180 — {passedMock ? 'APROVADO!' : 'CONTINUE TREINANDO!'}
                </span>
              </div>
            )}
            <p style={{ color: 'var(--aero-ink-soft)', fontWeight: 700, marginTop: 8 }}>
              Sua Maestria Renshuu e o XP da Mizuki foram atualizados automaticamente!
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="aero-btn aero-btn-green" onClick={() => startSession()}>
              <RefreshCw size={16} /> Nova Sessão ({levelFilter})
            </button>
            {wrongQuestions.length > 0 && (
              <button
                type="button"
                className="aero-btn aero-btn-amber"
                onClick={() => startSession(shuffle(wrongQuestions))}
              >
                Refazer Apenas os {wrongQuestions.length} Erros
              </button>
            )}
            <button type="button" className="aero-btn aero-btn-glass" onClick={() => setQuestions([])}>
              Voltar às Configurações
            </button>
          </div>

          {wrongQuestions.length > 0 && (
            <div className="aero-card" style={{ width: '100%' }}>
              <h3 style={{ margin: '0 0 10px', color: '#9f1239' }}>Revisão dos Erros desta Sessão</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {wrongQuestions.map((wq, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      background: 'rgba(255, 228, 230, 0.55)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <strong className="jp-text">{wq.promptMain}</strong> →{' '}
                      <strong className="jp-text" style={{ color: '#15803d' }}>{wq.correctAnswer}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>{wq.explanationPt}</div>
                    </div>
                    {wq.audioText && (
                      <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={() => speakJapanese(wq.audioText!)}>
                        <Volume2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // --- VIEW 3: ACTIVE QUESTION ---
  const progressPct = Math.round(((qIndex + (answered ? 1 : 0)) / questions.length) * 100);
  const currentSrsRec = currentQ?.srsTarget
    ? srsMap[`${currentQ.srsTarget.kind}:${currentQ.srsTarget.id}`]
    : undefined;

  return (
    <section className="aero-window">
      <div className="aero-window-header">
        <div className="aero-window-title">
          <LevelBadge level={currentQ.level} />
          <span>{currentQ.modeTag}</span>
          <span className="aero-badge badge-soft">
            Questão {qIndex + 1} / {questions.length}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {combo >= 2 && <span className="aero-badge badge-n5">Combo ×{combo}!</span>}
          {mockSecondsLeft !== null && (
            <span className="aero-badge badge-n3">
              <Clock size={12} /> {formatTime(mockSecondsLeft)}
            </span>
          )}
          <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={() => setQuestions([])}>
            Encerrar
          </button>
        </div>
      </div>

      <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 820, margin: '0 auto' }}>
        <MasteryTube pct={progressPct} variant="blue" height={11} />

        {/* Question Prompt Card */}
        <div className="aero-card" style={{ textAlign: 'center', padding: '24px 20px' }}>
          {currentQ.isListeningOnly ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div style={{ fontWeight: 800, color: '#074478' }}>{currentQ.promptMain}</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="aero-btn aero-btn-blue"
                  onClick={() => currentQ.audioText && speakJapanese(currentQ.audioText)}
                >
                  <Volume2 size={18} /> Ouvir Áudio
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-glass"
                  onClick={() => currentQ.audioText && speakJapanese(currentQ.audioText, { rate: 0.65 })}
                >
                  0.65× Lento
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="jp-text" style={{ fontSize: '2.2rem', fontWeight: 900, color: '#053563', lineHeight: 1.35 }}>
                {currentQ.promptMain}
              </div>
              {currentQ.promptFurigana ? (
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#006bb8', marginTop: 8, lineHeight: 1.9 }}>
                  <FuriganaText text={currentQ.promptFurigana} showFurigana={showFurigana} />
                </div>
              ) : (
                currentQ.promptSub && (
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--aero-ink-soft)', marginTop: 6 }}>
                    {currentQ.promptSub}
                  </div>
                )
              )}
              {currentQ.audioText && !currentQ.modeTag.includes('Leitura') && (
                <button
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() => speakJapanese(currentQ.audioText!)}
                >
                  <Volume2 size={14} /> Ouvir Pronúncia
                </button>
              )}
            </>
          )}

          {currentQ.srsTarget && (
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                Maestria Renshuu:
              </span>
              <MasteryPips mastery={currentSrsRec?.mastery || 0} showLabel />
            </div>
          )}
        </div>

        {/* Answer Input Area: MCQ vs Typing vs Scramble */}
        {currentQ.answerType === 'mcq' && currentQ.options && (
          <div className="grid-2" style={{ gap: 10 }}>
            {currentQ.options.map((opt, idx) => {
              const cls = !answered
                ? ''
                : opt === currentQ.correctAnswer
                  ? 'correct'
                  : opt === selectedOpt
                    ? 'wrong'
                    : '';
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  className={`quiz-option jp-text ${cls}`}
                  onClick={() => evaluateAnswer(opt)}
                >
                  <span
                    className="aero-badge badge-soft"
                    style={{ width: 26, height: 26, justifyContent: 'center', flexShrink: 0 }}
                  >
                    {idx + 1}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {currentQ.answerType === 'type' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!answered && typedInput.trim()) evaluateAnswer(typedInput);
              else if (answered) goNext();
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <input
              ref={inputRef}
              className="aero-input jp-text"
              style={{ fontSize: '1.3rem', textAlign: 'center', padding: 14 }}
              placeholder="Digite em romaji (converte automaticamente para ひらがな)..."
              value={typedInput}
              disabled={answered}
              onChange={(e) => setTypedInput(wanakana.toHiragana(e.target.value, { IMEMode: true }))}
            />
            {!answered && (
              <button type="submit" className="aero-btn aero-btn-blue" disabled={!typedInput.trim()}>
                Verificar Resposta
              </button>
            )}
          </form>
        )}

        {currentQ.answerType === 'scramble' && currentQ.scrambleTokens && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Assembled sentence zone */}
            <div
              className="aero-card"
              style={{
                minHeight: 62,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(224, 246, 255, 0.72)',
              }}
            >
              {scrambleBuilt.length === 0 ? (
                <span style={{ fontSize: '0.86rem', color: 'var(--aero-ink-muted)', fontWeight: 700 }}>
                  Clique nos blocos abaixo para montar a frase japonesa...
                </span>
              ) : (
                scrambleBuilt.map((tokIdx, pos) => (
                  <button
                    key={pos}
                    type="button"
                    disabled={answered}
                    className="aero-btn aero-btn-blue aero-btn-sm jp-text"
                    style={{ fontSize: '1.05rem' }}
                    onClick={() => setScrambleBuilt((prev) => prev.filter((_, i) => i !== pos))}
                  >
                    {currentQ.scrambleTokens![tokIdx]}
                  </button>
                ))
              )}
            </div>

            {/* Available blocks */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {currentQ.scrambleTokens.map((tok, idx) => {
                const used = scrambleBuilt.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={used || answered}
                    className="aero-btn aero-btn-glass jp-text"
                    style={{ fontSize: '1.05rem', opacity: used ? 0.35 : 1 }}
                    onClick={() => {
                      playBubbleClick();
                      setScrambleBuilt((prev) => [...prev, idx]);
                    }}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            {!answered && (
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  onClick={() => setScrambleBuilt([])}
                >
                  Limpar Blocos
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-green"
                  disabled={scrambleBuilt.length !== currentQ.scrambleTokens.length}
                  onClick={() => {
                    const assembled = scrambleBuilt.map((i) => currentQ.scrambleTokens![i]).join('');
                    evaluateAnswer(assembled);
                  }}
                >
                  Confirmar Frase
                </button>
              </div>
            )}
          </div>
        )}

        {/* Immediate Feedback Panel */}
        {answered && (
          <div
            className="aero-card"
            style={{
              background: isCurrentCorrect
                ? 'linear-gradient(180deg, #dcfce7, #bbf7d0)'
                : 'linear-gradient(180deg, #ffe4e6, #fecdd3)',
              borderColor: isCurrentCorrect ? '#22c55e' : '#f43f5e',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1 }}>
              {isCurrentCorrect ? (
                <CheckCircle2 size={24} color="#15803d" style={{ flexShrink: 0 }} />
              ) : (
                <XCircle size={24} color="#be123c" style={{ flexShrink: 0 }} />
              )}
              <div>
                <div style={{ fontWeight: 900, fontSize: '1rem', color: isCurrentCorrect ? '#14532d' : '#881337' }}>
                  {isCurrentCorrect ? 'Correto! (+12 XP)' : `Resposta correta: ${currentQ.correctAnswer}`}
                </div>
                <div style={{ fontSize: '0.86rem', color: '#0f2942', fontWeight: 600, marginTop: 3 }}>
                  {currentQ.explanationPt}
                </div>
              </div>
            </div>
            <button type="button" className="aero-btn aero-btn-blue" onClick={goNext}>
              {qIndex + 1 >= questions.length ? 'Ver Resultado' : 'Próxima →'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
