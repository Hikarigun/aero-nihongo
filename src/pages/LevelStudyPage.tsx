import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Layers,
  MessageSquareText,
  Play,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  GrammarItem,
  JlptLevel,
  KanjiItem,
  NavSection,
  SentenceFurigana,
  SentencePt,
  SrsItemKind,
  SrsRecord,
  VocabItem,
} from '../types';
import {
  loadGrammarAll,
  loadKanjiAll,
  loadSentencesFurigana,
  loadSentencesPt,
  loadVocab,
  translatePos,
} from '../lib/dataLoader';
import { playBubbleClick, speakJapanese } from '../lib/audio';
import { FuriganaText } from '../lib/furigana';
import { LevelBadge, MasteryPips, MasteryTube } from '../components/MasteryMeter';
import { FlashcardDeckModal } from '../components/FlashcardDeckModal';

interface LevelStudyPageProps {
  level: JlptLevel;
  showFurigana: boolean;
  srsMap: Record<string, SrsRecord>;
  onAddSrs: (item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }) => void;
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
  onGainXp: (correct: number, total: number, xp: number) => void;
  onInspectVocab: (v: VocabItem) => void;
  onInspectKanji: (k: KanjiItem) => void;
  onStartLessonQuiz: (title: string, items: VocabItem[], level: JlptLevel) => void;
  onNavigate: (section: NavSection, quizPreset?: { level?: JlptLevel; mode?: string }) => void;
}

type StudySubTab = 'vocab' | 'kanji' | 'grammar' | 'sentences';

const LEVEL_INTRO: Record<JlptLevel, { subtitle: string; goal: string }> = {
  N5: {
    subtitle: 'JLPT N5 — Base Essencial do Japonês',
    goal: 'Escolha uma Lição de 25 palavras, estude nos Cartões Interativos (Flashcards) e faça o Quiz da própria lição!',
  },
  N4: {
    subtitle: 'JLPT N4 — Conversação e Gramática Dinâmica',
    goal: 'Domine 630 novos vocabulários em lições guiadas, 169 kanjis, 98 estruturas gramaticais e diálogos reais.',
  },
  N3: {
    subtitle: 'JLPT N3 — Japonês Intermediário de Leitura e Mídia',
    goal: '1.658 vocabulários organizados em lições, 387 kanjis intermediários e 101 expressões gramaticais essenciais.',
  },
};

const LESSON_SIZE = 25;

export const LevelStudyPage: React.FC<LevelStudyPageProps> = ({
  level,
  showFurigana,
  srsMap,
  onAddSrs,
  onRecordSrs,
  onGainXp,
  onInspectVocab,
  onInspectKanji,
  onStartLessonQuiz,
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<StudySubTab>('vocab');
  const [loading, setLoading] = useState(true);
  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [kanjis, setKanjis] = useState<KanjiItem[]>([]);
  const [grammar, setGrammar] = useState<GrammarItem[]>([]);
  const [sentencesPt, setSentencesPt] = useState<SentencePt[]>([]);
  const [sentencesFg, setSentencesFg] = useState<SentenceFurigana[]>([]);

  const [query, setQuery] = useState('');
  const [lessonIdx, setLessonIdx] = useState<number>(1); // 0 = All, 1..N = Lição 1..N (25 items each!)
  const [posFilter, setPosFilter] = useState<string>('all');
  const [srsFilter, setSrsFilter] = useState<'all' | 'new' | 'learning' | 'mastered'>('all');
  const [kanjiSort, setKanjiSort] = useState<'freq' | 'strokes' | 'grade'>('freq');
  const [sentSource, setSentSource] = useState<'pt' | 'furigana'>('pt');
  const [hideTranslation, setHideTranslation] = useState(false);
  const [page, setPage] = useState(1);
  const [flashcardOpen, setFlashcardOpen] = useState(false);
  const PAGE_SIZE = 36;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setPage(1);
    setLessonIdx(1);
    setQuery('');
    Promise.all([
      loadVocab(level),
      loadKanjiAll(),
      loadGrammarAll(),
      loadSentencesPt(),
      loadSentencesFurigana(),
    ])
      .then(([v, kAll, gAll, sPt, sFg]) => {
        if (!active) return;
        setVocab(v);
        setKanjis(kAll.filter((k) => k.lvl === level));
        setGrammar(gAll.filter((g) => g.level === level));
        setSentencesPt(sPt.filter((s) => s.lvl === level));
        setSentencesFg(sFg.filter((s) => s.lvl === level));
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [level]);

  useEffect(() => {
    setPage(1);
  }, [subTab, query, lessonIdx, posFilter, srsFilter, kanjiSort, sentSource]);

  const totalLessons = Math.max(1, Math.ceil(vocab.length / LESSON_SIZE));

  const filteredVocab = useMemo(() => {
    const q = query.trim().toLowerCase();
    // If user searches or uses filters, search across entire level; otherwise respect selected lesson
    const base =
      !q && posFilter === 'all' && srsFilter === 'all' && lessonIdx > 0
        ? vocab.slice((lessonIdx - 1) * LESSON_SIZE, lessonIdx * LESSON_SIZE)
        : vocab;

    return base.filter((v) => {
      if (posFilter !== 'all') {
        if (posFilter === 'verb' && !v.pos.some((p) => p.startsWith('v'))) return false;
        if (posFilter === 'adj' && !v.pos.some((p) => p.startsWith('adj'))) return false;
        if (posFilter === 'noun' && !v.pos.some((p) => p === 'n' || p.startsWith('n-'))) return false;
        if (posFilter === 'adv' && !v.pos.some((p) => p.startsWith('adv'))) return false;
      }
      const rec = srsMap[`vocab:${v.id}`];
      const m = rec?.mastery || 0;
      if (srsFilter === 'new' && m > 0) return false;
      if (srsFilter === 'learning' && (m === 0 || m >= 7)) return false;
      if (srsFilter === 'mastered' && m < 7) return false;
      if (!q) return true;
      return (
        v.w.includes(q) ||
        v.r.includes(q) ||
        v.rm.toLowerCase().includes(q) ||
        v.pt.some((p) => p.toLowerCase().includes(q)) ||
        v.en.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [vocab, query, lessonIdx, posFilter, srsFilter, srsMap]);

  const filteredKanjis = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = kanjis.filter((k) => {
      if (!q) return true;
      return (
        k.c.includes(q) ||
        k.rad.includes(q) ||
        k.parts.some((p) => p.includes(q)) ||
        k.on.some((o) => o.toLowerCase().includes(q)) ||
        k.kun.some((ku) => ku.toLowerCase().includes(q)) ||
        k.pt.some((p) => p.toLowerCase().includes(q)) ||
        k.en.some((e) => e.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) => {
      if (kanjiSort === 'strokes') return a.s - b.s;
      if (kanjiSort === 'grade') return (a.g ?? 99) - (b.g ?? 99);
      return (a.f ?? 9999) - (b.f ?? 9999);
    });
  }, [kanjis, query, kanjiSort]);

  const filteredGrammar = useMemo(() => {
    const q = query.trim().toLowerCase();
    return grammar.filter((g) => {
      if (!q) return true;
      return (
        g.pattern.toLowerCase().includes(q) ||
        g.romaji.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        g.notes.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [grammar, query]);

  const filteredSentences = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (sentSource === 'pt') {
      return sentencesPt.filter(
        (s) => !q || s.ja.includes(q) || s.pt.toLowerCase().includes(q)
      );
    }
    return sentencesFg.filter(
      (s) => !q || s.ja.includes(q) || s.en.toLowerCase().includes(q) || s.w.includes(q)
    );
  }, [sentSource, sentencesPt, sentencesFg, query]);

  const activeTotal =
    subTab === 'vocab'
      ? filteredVocab.length
      : subTab === 'kanji'
        ? filteredKanjis.length
        : subTab === 'grammar'
          ? filteredGrammar.length
          : filteredSentences.length;

  const totalPages = Math.max(1, Math.ceil(activeTotal / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const levelMastery = useMemo(() => {
    const totalItems = vocab.length + kanjis.length + grammar.length;
    if (totalItems === 0) return 0;
    const score = Object.values(srsMap)
      .filter((r) => r.level === level)
      .reduce((sum, r) => sum + r.mastery / 10, 0);
    return Math.min(100, Math.round((score / totalItems) * 100));
  }, [vocab.length, kanjis.length, grammar.length, srsMap, level]);

  const intro = LEVEL_INTRO[level];
  const currentLessonLabel =
    lessonIdx > 0 && !query && posFilter === 'all' && srsFilter === 'all'
      ? `${level} • Lição ${lessonIdx}`
      : `${level} • Seleção (${filteredVocab.length})`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Level Hero Header */}
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <LevelBadge level={level} />
            {intro.subtitle}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="aero-btn aero-btn-green aero-btn-sm"
              onClick={() => {
                playBubbleClick();
                onNavigate('renshuu', { level });
              }}
            >
              <Play size={14} /> Quiz Geral {level}
            </button>
            <button
              type="button"
              className="aero-btn aero-btn-aqua aero-btn-sm"
              onClick={() => {
                playBubbleClick();
                onNavigate('audicao', { level });
              }}
            >
              <Headphones size={14} /> Audição {level}
            </button>
          </div>
        </div>

        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <p style={{ margin: 0, flex: '1 1 380px', fontSize: '0.9rem', color: 'var(--aero-ink-soft)', fontWeight: 600 }}>
              {intro.goal}
            </p>
            <div style={{ minWidth: 220 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 900, color: '#074478', marginBottom: 4 }}>
                <span>Progresso de Maestria {level}</span>
                <span>{levelMastery}%</span>
              </div>
              <MasteryTube pct={levelMastery} variant={level === 'N5' ? 'green' : 'blue'} height={11} />
            </div>
          </div>

          {/* Sub-tab bar + Search */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div className="aero-tabs">
              <button
                type="button"
                className={`aero-tab ${subTab === 'vocab' ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setSubTab('vocab');
                }}
              >
                <BookOpen size={15} /> Vocabulário ({vocab.length})
              </button>
              <button
                type="button"
                className={`aero-tab ${subTab === 'kanji' ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setSubTab('kanji');
                }}
              >
                <Sparkles size={15} /> Kanjis ({kanjis.length})
              </button>
              <button
                type="button"
                className={`aero-tab ${subTab === 'grammar' ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setSubTab('grammar');
                }}
              >
                Gramática ({grammar.length})
              </button>
              <button
                type="button"
                className={`aero-tab ${subTab === 'sentences' ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setSubTab('sentences');
                }}
              >
                <MessageSquareText size={15} /> Frases ({sentencesPt.length + sentencesFg.length})
              </button>
            </div>

            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 380 }}>
              <Search
                size={15}
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4b7091' }}
              />
              <input
                className="aero-input"
                style={{ paddingLeft: 34 }}
                placeholder={`Filtrar ${
                  subTab === 'vocab'
                    ? 'vocabulário'
                    : subTab === 'kanji'
                      ? 'kanjis'
                      : subTab === 'grammar'
                        ? 'gramática'
                        : 'frases'
                } em PT, Kana, Kanji ou Romaji...`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Guided Lesson Selector + Study Action Bar for Vocab */}
          {subTab === 'vocab' && !loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.76rem', fontWeight: 900, color: '#074478', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Layers size={14} /> LIÇÕES GUIADAS (25 PALAVRAS):
                  </span>
                  <select
                    className="aero-select"
                    style={{ width: 'auto', padding: '6px 12px', fontSize: '0.84rem' }}
                    value={lessonIdx}
                    onChange={(e) => setLessonIdx(Number(e.target.value))}
                  >
                    <option value={0}>Ver Todas ({vocab.length} palavras)</option>
                    {Array.from({ length: totalLessons }, (_, i) => {
                      const n = i + 1;
                      const start = i * LESSON_SIZE + 1;
                      const end = Math.min(vocab.length, n * LESSON_SIZE);
                      const slice = vocab.slice(start - 1, end);
                      const studied = slice.filter((v) => (srsMap[`vocab:${v.id}`]?.mastery || 0) > 0).length;
                      return (
                        <option key={n} value={n}>
                          Lição {n} ({start}–{end}) — {studied}/{slice.length} estudadas
                        </option>
                      );
                    })}
                  </select>

                  <select
                    className="aero-select"
                    style={{ width: 'auto', padding: '6px 12px', fontSize: '0.84rem' }}
                    value={posFilter}
                    onChange={(e) => setPosFilter(e.target.value)}
                  >
                    <option value="all">Todas as classes</option>
                    <option value="verb">Verbos</option>
                    <option value="adj">Adjetivos</option>
                    <option value="noun">Substantivos</option>
                    <option value="adv">Advérbios</option>
                  </select>

                  <select
                    className="aero-select"
                    style={{ width: 'auto', padding: '6px 12px', fontSize: '0.84rem' }}
                    value={srsFilter}
                    onChange={(e) => setSrsFilter(e.target.value as 'all' | 'new' | 'learning' | 'mastered')}
                  >
                    <option value="all">Status SRS: Todos</option>
                    <option value="new">Ainda não estudados</option>
                    <option value="learning">Em estudo (1–6)</option>
                    <option value="mastered">Dominados (7–10)</option>
                  </select>
                </div>

                {/* Direct Study-Then-Quiz Actions! */}
                {filteredVocab.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="aero-btn aero-btn-blue aero-btn-sm"
                      onClick={() => {
                        playBubbleClick();
                        setFlashcardOpen(true);
                      }}
                    >
                      <RotateCw size={14} /> Estudar em Cartões ({Math.min(25, filteredVocab.length)})
                    </button>
                    <button
                      type="button"
                      className="aero-btn aero-btn-green aero-btn-sm"
                      disabled={filteredVocab.length < 4}
                      onClick={() => {
                        playBubbleClick();
                        onStartLessonQuiz(currentLessonLabel, filteredVocab.slice(0, 30), level);
                      }}
                    >
                      <Play size={14} /> Quiz desta Lição
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {subTab === 'kanji' && !loading && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <select
                  className="aero-select"
                  style={{ width: 'auto' }}
                  value={kanjiSort}
                  onChange={(e) => setKanjiSort(e.target.value as 'freq' | 'strokes' | 'grade')}
                >
                  <option value="freq">Ordenar por Frequência de Uso</option>
                  <option value="strokes">Ordenar por Nº de Traços</option>
                  <option value="grade">Ordenar por Série Escolar</option>
                </select>
                <span className="aero-badge badge-soft">
                  Clique em qualquer kanji para abrir radicais e Pad de Escrita!
                </span>
              </div>
              {filteredKanjis.length > 0 && (
                <button
                  type="button"
                  className="aero-btn aero-btn-blue aero-btn-sm"
                  onClick={() => {
                    playBubbleClick();
                    setFlashcardOpen(true);
                  }}
                >
                  <RotateCw size={14} /> Flashcards de Kanjis ({Math.min(30, filteredKanjis.length)})
                </button>
              )}
            </div>
          )}

          {subTab === 'sentences' && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <div className="aero-tabs">
                <button
                  type="button"
                  className={`aero-tab ${sentSource === 'pt' ? 'active' : ''}`}
                  onClick={() => setSentSource('pt')}
                >
                  Frases Diretas JP ↔ PT ({sentencesPt.length})
                </button>
                <button
                  type="button"
                  className={`aero-tab ${sentSource === 'furigana' ? 'active' : ''}`}
                  onClick={() => setSentSource('furigana')}
                >
                  Frases com Furigana ({sentencesFg.length})
                </button>
              </div>
              <button
                type="button"
                className={`aero-btn aero-btn-sm ${hideTranslation ? 'aero-btn-blue' : 'aero-btn-glass'}`}
                onClick={() => setHideTranslation((h) => !h)}
              >
                {hideTranslation ? 'Mostrar Traduções' : 'Ocultar Traduções (Treino)'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Content Grid */}
      <section className="aero-window">
        <div className="aero-window-body">
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40, fontWeight: 800, color: '#05447a' }}>
              Carregando banco completo de dados JLPT {level}...
            </div>
          ) : (
            <>
              {/* VOCABULARY GRID */}
              {subTab === 'vocab' && (
                <div className="grid-3">
                  {filteredVocab.slice(startIdx, startIdx + PAGE_SIZE).map((v) => {
                    const rec = srsMap[`vocab:${v.id}`];
                    const meaning = (v.pt.length ? v.pt : v.en).slice(0, 3).join('; ');
                    return (
                      <div
                        key={v.id}
                        className="aero-card interactive"
                        onClick={() => onInspectVocab(v)}
                        style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <div>
                            <div className="jp-text" style={{ fontSize: '1.45rem', fontWeight: 900, color: '#053563', lineHeight: 1.2 }}>
                              {v.w}
                            </div>
                            <div className="jp-text" style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0077cc' }}>
                              {v.r} <span style={{ color: 'var(--aero-ink-muted)', fontWeight: 600 }}>({v.rm})</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="aero-btn aero-btn-glass aero-btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakJapanese(v.r || v.w);
                            }}
                            title="Ouvir pronúncia"
                          >
                            <Volume2 size={14} />
                          </button>
                        </div>

                        <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#092c4d', flex: 1 }}>
                          {meaning}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 4 }}>
                          <span className="aero-badge badge-soft">
                            {v.pos[0] ? translatePos(v.pos[0]) : 'Vocab'}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MasteryPips mastery={rec?.mastery || 0} />
                            <button
                              type="button"
                              className={`aero-btn aero-btn-sm ${rec ? 'aero-btn-aqua' : 'aero-btn-glass'}`}
                              style={{ padding: '3px 8px' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                playBubbleClick();
                                onAddSrs({
                                  kind: 'vocab',
                                  id: v.id,
                                  level: v.lvl,
                                  label: v.w,
                                  sublabel: v.r,
                                  meaning,
                                });
                              }}
                              title="Adicionar à agenda SRS"
                            >
                              {rec ? <Check size={12} /> : <Plus size={12} />}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* KANJI GRID */}
              {subTab === 'kanji' && (
                <div className="grid-kanji">
                  {filteredKanjis.slice(startIdx, startIdx + PAGE_SIZE * 2).map((k) => {
                    const rec = srsMap[`kanji:${k.c}`];
                    const mainPt = (k.pt[0] || k.en[0] || '').slice(0, 22);
                    return (
                      <div
                        key={k.c}
                        className="aero-card interactive"
                        onClick={() => onInspectKanji(k)}
                        style={{ padding: 12, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
                      >
                        <div className="jp-text" style={{ fontSize: '2.5rem', fontWeight: 900, lineHeight: 1.05, color: '#053563' }}>
                          {k.c}
                        </div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 900, color: '#0c4a7a', lineHeight: 1.2 }}>
                          {mainPt}
                        </div>
                        <div className="jp-text" style={{ fontSize: '0.7rem', color: '#0077cc', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {k.on[0] || k.kun[0] || ''}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--aero-ink-muted)' }}>{k.s} traços</div>
                        <MasteryPips mastery={rec?.mastery || 0} />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* GRAMMAR LIST */}
              {subTab === 'grammar' && (
                <div className="grid-2">
                  {filteredGrammar.slice(startIdx, startIdx + PAGE_SIZE).map((g) => {
                    const rec = srsMap[`grammar:${g.id}`];
                    return (
                      <div key={g.id} className="aero-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                          <div>
                            <div className="jp-text" style={{ fontSize: '1.35rem', fontWeight: 900, color: '#005fa8' }}>
                              {g.pattern}
                            </div>
                            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                              {g.romaji}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MasteryPips mastery={rec?.mastery || 0} />
                            <button
                              type="button"
                              className={`aero-btn aero-btn-sm ${rec ? 'aero-btn-aqua' : 'aero-btn-green'}`}
                              onClick={() => {
                                playBubbleClick();
                                onAddSrs({
                                  kind: 'grammar',
                                  id: g.id,
                                  level: g.level,
                                  label: g.pattern,
                                  sublabel: g.formation,
                                  meaning: g.meaning,
                                });
                              }}
                            >
                              {rec ? <Check size={13} /> : <Plus size={13} />} SRS
                            </button>
                          </div>
                        </div>

                        <div style={{ fontSize: '0.98rem', fontWeight: 900, color: '#073560' }}>
                          {g.meaning}
                        </div>

                        <div
                          style={{
                            padding: '6px 10px',
                            borderRadius: 10,
                            background: 'rgba(218, 250, 232, 0.72)',
                            border: '1px solid rgba(34, 197, 94, 0.35)',
                            fontSize: '0.82rem',
                            fontWeight: 800,
                            color: '#14532d',
                          }}
                        >
                          Formação: <span className="jp-text">{g.formation}</span>
                        </div>

                        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--aero-ink-soft)', lineHeight: 1.55 }}>
                          {g.notes}
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {g.examples.map((ex, i) => (
                            <div
                              key={i}
                              style={{
                                padding: '8px 10px',
                                borderRadius: 10,
                                background: 'rgba(224, 246, 255, 0.65)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 8,
                              }}
                            >
                              <div>
                                <div style={{ fontSize: '0.96rem', fontWeight: 700, lineHeight: 1.85 }}>
                                  <FuriganaText text={ex.fg} showFurigana={showFurigana} />
                                </div>
                                <div style={{ fontSize: '0.82rem', color: 'var(--aero-ink-soft)' }}>{ex.pt}</div>
                              </div>
                              <button
                                type="button"
                                className="aero-btn aero-btn-glass aero-btn-sm"
                                onClick={() => speakJapanese(ex.ja)}
                              >
                                <Volume2 size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SENTENCES LIST */}
              {subTab === 'sentences' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {filteredSentences.slice(startIdx, startIdx + PAGE_SIZE).map((s) => {
                    const isPt = 'pt' in s;
                    return (
                      <div
                        key={s.id}
                        className="aero-card"
                        style={{
                          padding: '12px 16px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#053563', lineHeight: 1.9 }}>
                            {isPt ? (
                              <span className="jp-text">{s.ja}</span>
                            ) : (
                              <FuriganaText text={(s as SentenceFurigana).fg} showFurigana={showFurigana} />
                            )}
                          </div>
                          {!hideTranslation && (
                            <div style={{ fontSize: '0.88rem', color: 'var(--aero-ink-soft)', marginTop: 2 }}>
                              {isPt ? (s as SentencePt).pt : (s as SentenceFurigana).en}
                            </div>
                          )}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button
                            type="button"
                            className="aero-btn aero-btn-blue aero-btn-sm"
                            onClick={() => speakJapanese(s.ja)}
                            title="Ouvir normal"
                          >
                            <Volume2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="aero-btn aero-btn-glass aero-btn-sm"
                            onClick={() => speakJapanese(s.ja, { rate: 0.65 })}
                            title="Ouvir devagar"
                          >
                            0.65×
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination Bar */}
              {totalPages > 1 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 10,
                    marginTop: 18,
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass aero-btn-sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={15} /> Anterior
                  </button>
                  <span style={{ fontWeight: 900, fontSize: '0.86rem', color: '#053969' }}>
                    Página {safePage} de {totalPages} ({activeTotal} itens)
                  </span>
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass aero-btn-sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Próxima <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Interactive Flashcard Flip Modal */}
      {flashcardOpen && (
        <FlashcardDeckModal
          title={subTab === 'kanji' ? `Kanjis ${level}` : currentLessonLabel}
          vocabItems={subTab === 'vocab' ? filteredVocab.slice(0, 25) : undefined}
          kanjiItems={subTab === 'kanji' ? filteredKanjis.slice(startIdx, startIdx + 30) : undefined}
          showFurigana={showFurigana}
          srsMap={srsMap}
          onRecordSrs={onRecordSrs}
          onGainXp={onGainXp}
          onClose={() => setFlashcardOpen(false)}
        />
      )}
    </div>
  );
};
