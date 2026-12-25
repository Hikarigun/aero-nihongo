import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Library,
  Play,
  Sparkles,
} from 'lucide-react';
import type {
  GrammarItem,
  JlptLevel,
  KanjiItem,
  LearnTrack,
  SrsItemKind,
  SrsRecord,
  VocabItem,
} from '../types';
import { loadGrammarAll, loadKanjiAll, loadVocab } from '../lib/dataLoader';
import {
  buildLevelCurriculum,
  type StudyModule,
  type StudyStage,
} from '../lib/curriculum';
import { playBubbleClick } from '../lib/audio';
import { LevelBadge, MasteryTube } from '../components/MasteryMeter';
import { GuidedStageView } from '../components/GuidedStageView';
import { FundamentalsPage } from './FundamentalsPage';
import { LevelStudyPage } from './LevelStudyPage';

interface LearnHubPageProps {
  track: LearnTrack;
  onChangeTrack: (t: LearnTrack) => void;
  completedStages: Set<string>;
  onCompleteStage: (stageId: string) => void;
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
  onGainXp: (correct: number, total: number, xp: number, completed?: boolean) => void;
  onInspectVocab: (v: VocabItem) => void;
  onInspectKanji: (k: KanjiItem) => void;
  onStartLessonQuiz: (title: string, items: VocabItem[], level: JlptLevel) => void;
  onGoPractice: (sub: 'renshuu' | 'audicao' | 'leituras', preset?: { level?: JlptLevel; mode?: string }) => void;
}

export const LearnHubPage: React.FC<LearnHubPageProps> = ({
  track,
  onChangeTrack,
  completedStages,
  onCompleteStage,
  showFurigana,
  srsMap,
  onAddSrs,
  onRecordSrs,
  onGainXp,
  onInspectVocab,
  onInspectKanji,
  onStartLessonQuiz,
  onGoPractice,
}) => {
  const [viewMode, setViewMode] = useState<'trail' | 'catalog'>('trail');
  const [loading, setLoading] = useState(false);
  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [kanji, setKanji] = useState<KanjiItem[]>([]);
  const [grammar, setGrammar] = useState<GrammarItem[]>([]);
  const [activeStage, setActiveStage] = useState<StudyStage | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveStage(null);
    setViewMode('trail');
    if (track === 'base') return;
    let alive = true;
    setLoading(true);
    Promise.all([loadVocab(track), loadKanjiAll(), loadGrammarAll()])
      .then(([v, kAll, gAll]) => {
        if (!alive) return;
        setVocab(v);
        setKanji(kAll.filter((k) => k.lvl === track));
        setGrammar(gAll.filter((g) => g.level === track));
        setLoading(false);
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [track]);

  const modules = useMemo<StudyModule[]>(() => {
    if (track === 'base' || vocab.length === 0) return [];
    return buildLevelCurriculum(track, vocab, kanji, grammar);
  }, [track, vocab, kanji, grammar]);

  const allStages = useMemo(() => modules.flatMap((m) => m.stages), [modules]);

  // First uncompleted stage = recommended next step!
  const nextRecommendedStage = useMemo(() => {
    return allStages.find((s) => !completedStages.has(s.id)) || allStages[0] || null;
  }, [allStages, completedStages]);

  // Expand ONLY the module containing the user's current stage by default (zero overwhelm!)
  useEffect(() => {
    if (!nextRecommendedStage || modules.length === 0) return;
    const mod = modules[nextRecommendedStage.moduleIndex] || modules[0];
    if (mod) {
      setExpandedModules({ [mod.id]: true });
    }
  }, [track, modules.length]);

  const completedInTrack = allStages.filter((s) => completedStages.has(s.id)).length;
  const trackPct = allStages.length > 0 ? Math.round((completedInTrack / allStages.length) * 100) : 0;

  // If user is currently inside a focused Guided Stage, render ONLY that calm stage!
  if (activeStage) {
    const idx = allStages.findIndex((s) => s.id === activeStage.id);
    const nextSt = idx >= 0 && idx + 1 < allStages.length ? allStages[idx + 1] : undefined;
    return (
      <GuidedStageView
        stage={activeStage}
        levelVocabPool={vocab}
        showFurigana={showFurigana}
        onAddSrs={onAddSrs}
        onRecordSrs={onRecordSrs}
        onGainXp={onGainXp}
        onCompleteStage={onCompleteStage}
        onNextStage={nextSt ? () => setActiveStage(nextSt) : undefined}
        onExit={() => setActiveStage(null)}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Track Switcher Header */}
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Compass size={19} color="#0077cc" />
            Trilha Progressiva de Estudos
          </div>
          <div className="aero-tabs">
            {(
              [
                ['base', 'Base & Partículas'],
                ['N5', 'JLPT N5'],
                ['N4', 'JLPT N4'],
                ['N3', 'JLPT N3'],
              ] as [LearnTrack, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`aero-tab ${track === id ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  onChangeTrack(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {track !== 'base' && (
          <div className="aero-window-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, padding: '14px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 320px' }}>
              <LevelBadge level={track} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 900, color: '#053969', marginBottom: 4 }}>
                  <span>
                    {completedInTrack} de {allStages.length} etapas concluídas ({trackPct}%)
                  </span>
                  <span style={{ color: 'var(--aero-ink-muted)' }}>
                    {vocab.length} palavras • {kanji.length} kanjis • {grammar.length} gramáticas
                  </span>
                </div>
                <MasteryTube pct={trackPct} variant={track === 'N5' ? 'green' : 'blue'} height={10} />
              </div>
            </div>

            <div className="aero-tabs">
              <button
                type="button"
                className={`aero-tab ${viewMode === 'trail' ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setViewMode('trail');
                }}
              >
                <Sparkles size={14} /> Trilha Passo a Passo
              </button>
              <button
                type="button"
                className={`aero-tab ${viewMode === 'catalog' ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setViewMode('catalog');
                }}
              >
                <Library size={14} /> Catálogo Completo
              </button>
            </div>
          </div>
        )}
      </section>

      {/* BASE / FUNDAMENTOS */}
      {track === 'base' && (
        <FundamentalsPage
          showFurigana={showFurigana}
          onGoPractice={(mode) => onGoPractice('renshuu', { mode, level: 'N5' })}
        />
      )}

      {/* FULL CATALOG MODE (ON DEMAND — ZERO OVERWHELM BY DEFAULT!) */}
      {track !== 'base' && viewMode === 'catalog' && (
        <LevelStudyPage
          level={track}
          showFurigana={showFurigana}
          srsMap={srsMap}
          onAddSrs={onAddSrs}
          onRecordSrs={onRecordSrs}
          onGainXp={(c, t, xp) => onGainXp(c, t, xp, false)}
          onInspectVocab={onInspectVocab}
          onInspectKanji={onInspectKanji}
          onStartLessonQuiz={onStartLessonQuiz}
          onGoPractice={onGoPractice}
        />
      )}

      {/* PROGRESSIVE TRAIL MODE (DEFAULT — CALM, STRUCTURED, DURABLE!) */}
      {track !== 'base' && viewMode === 'trail' && (
        <>
          {loading ? (
            <section className="aero-window">
              <div className="aero-window-body" style={{ textAlign: 'center', padding: 36, fontWeight: 800, color: '#05447a' }}>
                Preparando sua trilha progressiva {track}...
              </div>
            </section>
          ) : (
            <>
              {/* Big Calm Spotlight Card: Next Recommended Stage */}
              {nextRecommendedStage && (
                <section className="aero-window">
                  <div
                    className="aero-window-body"
                    style={{
                      background: 'linear-gradient(135deg, rgba(224,252,238,0.92), rgba(214,244,255,0.92))',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 16,
                    }}
                  >
                    <div style={{ flex: '1 1 360px' }}>
                      <div style={{ fontSize: '0.74rem', fontWeight: 900, color: '#15803d', letterSpacing: '0.05em' }}>
                        SUA PRÓXIMA ETAPA RECOMENDADA (~4 A 6 MINUTOS)
                      </div>
                      <h2 style={{ margin: '4px 0 6px', fontSize: '1.35rem', color: '#053563' }}>
                        <span className="jp-text">{nextRecommendedStage.title}</span>
                      </h2>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="aero-badge badge-n5">{nextRecommendedStage.vocab.length} palavras novas</span>
                        {nextRecommendedStage.kanji.length > 0 && (
                          <span className="aero-badge badge-n4">{nextRecommendedStage.kanji.length} kanjis</span>
                        )}
                        {nextRecommendedStage.grammar.length > 0 && (
                          <span className="aero-badge badge-n3">{nextRecommendedStage.grammar.length} gramáticas</span>
                        )}
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--aero-ink-soft)' }}>
                          1 item por vez + mini-prática de fixação no final
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="aero-btn aero-btn-green"
                      style={{ padding: '13px 28px', fontSize: '1rem' }}
                      onClick={() => {
                        playBubbleClick();
                        setActiveStage(nextRecommendedStage);
                      }}
                    >
                      <Play size={18} /> Começar Etapa {nextRecommendedStage.stageNumber}
                    </button>
                  </div>
                </section>
              )}

              {/* Accordion Modules: Only the current module starts open so the screen stays calm & clean! */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {modules.map((mod) => {
                  const isOpen = Boolean(expandedModules[mod.id]);
                  const modDone = mod.stages.filter((s) => completedStages.has(s.id)).length;
                  const modPct = Math.round((modDone / Math.max(1, mod.stages.length)) * 100);
                  return (
                    <section key={mod.id} className="aero-window">
                      <button
                        type="button"
                        className="aero-window-header"
                        style={{ width: '100%', border: 'none', cursor: 'pointer', textAlign: 'left' }}
                        onClick={() => {
                          playBubbleClick();
                          setExpandedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }));
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <div className="aero-window-title" style={{ fontSize: '1rem' }}>
                            {modDone === mod.stages.length ? (
                              <CheckCircle2 size={18} color="#16a34a" />
                            ) : (
                              <BookOpen size={18} color="#0077cc" />
                            )}
                            {mod.title}
                          </div>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--aero-ink-muted)', paddingLeft: 28 }}>
                            {mod.subtitle}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className={`aero-badge ${modDone === mod.stages.length ? 'badge-n5' : 'badge-soft'}`}>
                            {modDone}/{mod.stages.length} etapas ({modPct}%)
                          </span>
                          {isOpen ? <ChevronUp size={18} color="#053969" /> : <ChevronDown size={18} color="#053969" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="aero-window-body">
                          <div className="grid-3" style={{ gap: 12 }}>
                            {mod.stages.map((st) => {
                              const done = completedStages.has(st.id);
                              const isCurrent = nextRecommendedStage?.id === st.id;
                              return (
                                <button
                                  key={st.id}
                                  type="button"
                                  className="aero-card interactive"
                                  onClick={() => {
                                    playBubbleClick();
                                    setActiveStage(st);
                                  }}
                                  style={{
                                    textAlign: 'left',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 8,
                                    borderColor: isCurrent ? '#0095e8' : done ? '#22c55e' : undefined,
                                    background: isCurrent
                                      ? 'linear-gradient(180deg, rgba(224,248,255,0.96), rgba(198,238,255,0.9))'
                                      : done
                                        ? 'linear-gradient(180deg, rgba(232,255,238,0.94), rgba(214,248,224,0.88))'
                                        : undefined,
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 900, fontSize: '0.9rem', color: '#053563' }}>
                                      Etapa {st.stageNumber}
                                    </span>
                                    {done ? (
                                      <span className="aero-badge badge-n5">✓ Concluída</span>
                                    ) : isCurrent ? (
                                      <span className="aero-badge badge-n4">★ Próxima</span>
                                    ) : (
                                      <span className="aero-badge badge-soft">Disponível</span>
                                    )}
                                  </div>

                                  <div className="jp-text" style={{ fontSize: '1.05rem', fontWeight: 900, color: '#0062ad' }}>
                                    {st.vocab.slice(0, 3).map((v) => v.w).join(' ・ ')}
                                  </div>

                                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--aero-ink-soft)' }}>
                                    {st.vocab.length} palavras
                                    {st.kanji.length > 0 ? ` • ${st.kanji.length} kanjis (${st.kanji.map((k) => k.c).join('')})` : ''}
                                    {st.grammar.length > 0 ? ` • ${st.grammar.length} gramática${st.grammar.length > 1 ? 's' : ''}` : ''}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};
