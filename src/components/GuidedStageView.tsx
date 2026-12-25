import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  PenTool,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { GrammarItem, KanjiItem, SrsItemKind, VocabItem } from '../types';
import type { StudyStage } from '../lib/curriculum';
import { translatePos } from '../lib/dataLoader';
import {
  playBubbleClick,
  playCorrectChime,
  playLevelUpChord,
  playWrongTone,
  speakJapanese,
} from '../lib/audio';
import { FuriganaText } from '../lib/furigana';
import { LevelBadge, MasteryTube } from './MasteryMeter';
import { KanjiDrawPad } from './KanjiDrawPad';

type TeachSlide =
  | { kind: 'kanji'; data: KanjiItem }
  | { kind: 'vocab'; data: VocabItem }
  | { kind: 'grammar'; data: GrammarItem };

interface MiniQuestion {
  prompt: string;
  sub?: string;
  audio?: string;
  options: string[];
  correct: string;
  explain: string;
  srs: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  };
}

interface GuidedStageViewProps {
  stage: StudyStage;
  levelVocabPool: VocabItem[];
  showFurigana: boolean;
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
  onAddSrs: (item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }) => void;
  onGainXp: (correct: number, total: number, xp: number, completed?: boolean) => void;
  onCompleteStage: (stageId: string) => void;
  onNextStage?: () => void;
  onExit: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function cap(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export const GuidedStageView: React.FC<GuidedStageViewProps> = ({
  stage,
  levelVocabPool,
  showFurigana,
  onRecordSrs,
  onAddSrs,
  onGainXp,
  onCompleteStage,
  onNextStage,
  onExit,
}) => {
  const [phase, setPhase] = useState<'teach' | 'practice' | 'done'>('teach');
  const [slideIdx, setSlideIdx] = useState(0);
  const [showWritePad, setShowWritePad] = useState(false);

  // Mini practice state
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  // Order slides progressively: Kanjis first -> Vocab -> Grammar
  const slides = useMemo<TeachSlide[]>(() => {
    return [
      ...stage.kanji.map((data): TeachSlide => ({ kind: 'kanji', data })),
      ...stage.vocab.map((data): TeachSlide => ({ kind: 'vocab', data })),
      ...stage.grammar.map((data): TeachSlide => ({ kind: 'grammar', data })),
    ];
  }, [stage]);

  // Reset when stage changes
  useEffect(() => {
    setPhase('teach');
    setSlideIdx(0);
    setShowWritePad(false);
    setQIdx(0);
    setPicked(null);
    setCorrectCount(0);
  }, [stage.id]);

  // Build focused mini-practice questions strictly from this stage's items!
  const questions = useMemo<MiniQuestion[]>(() => {
    const out: MiniQuestion[] = [];
    const fallbackPool = levelVocabPool.length >= 12 ? levelVocabPool : stage.vocab;

    for (const k of stage.kanji) {
      const ans = cap(k.pt.slice(0, 2).join(', '));
      const distractors = shuffle(
        fallbackPool.map((v) => cap(v.pt.slice(0, 2).join('; '))).filter((m) => m && m !== ans)
      ).slice(0, 3);
      out.push({
        prompt: k.c,
        sub: 'Qual o significado deste Kanji?',
        audio: k.on[0] || k.kun[0]?.replace(/[-.]/g, '') || k.c,
        options: shuffle([ans, ...distractors]),
        correct: ans,
        explain: `${k.c}: ${k.pt.join(', ')} — On: ${k.on.join('・') || '—'} | Kun: ${k.kun.join('・') || '—'}`,
        srs: { kind: 'kanji', id: k.c, level: k.lvl, label: k.c, sublabel: k.on[0] || k.kun[0] || '', meaning: ans },
      });
    }

    for (const v of stage.vocab) {
      const ans = cap(v.pt.slice(0, 2).join('; '));
      const samePool = [...stage.vocab, ...fallbackPool].filter((x) => x.id !== v.id);
      const distractors: string[] = [];
      const seen = new Set([ans.toLowerCase()]);
      for (const cand of shuffle(samePool)) {
        const m = cap(cand.pt.slice(0, 2).join('; '));
        if (!m || seen.has(m.toLowerCase())) continue;
        seen.add(m.toLowerCase());
        distractors.push(m);
        if (distractors.length >= 3) break;
      }
      out.push({
        prompt: v.w,
        sub: v.w !== v.r ? `${v.r} (${v.rm})` : v.rm,
        audio: v.r || v.w,
        options: shuffle([ans, ...distractors]),
        correct: ans,
        explain: `${v.w} (${v.r}): ${v.pt.join('; ')}`,
        srs: { kind: 'vocab', id: v.id, level: v.lvl, label: v.w, sublabel: v.r, meaning: ans },
      });
    }

    for (const g of stage.grammar) {
      const ans = cap(g.meaning);
      const distractors = shuffle(
        fallbackPool.map((v) => cap(v.pt.slice(0, 2).join('; '))).filter((m) => m && m !== ans)
      ).slice(0, 3);
      out.push({
        prompt: g.pattern,
        sub: `Formação: ${g.formation}`,
        audio: g.examples[0]?.ja,
        options: shuffle([ans, ...distractors]),
        correct: ans,
        explain: `${g.pattern}: ${g.notes}`,
        srs: { kind: 'grammar', id: g.id, level: g.level, label: g.pattern, sublabel: g.formation, meaning: ans },
      });
    }

    return shuffle(out).slice(0, 12);
  }, [stage, levelVocabPool]);

  const currentSlide = slides[slideIdx];

  const handleAdvanceTeach = () => {
    playBubbleClick();
    // Register current item in SRS automatically so the learner builds their deck effortlessly!
    if (currentSlide?.kind === 'vocab') {
      const v = currentSlide.data;
      onAddSrs({ kind: 'vocab', id: v.id, level: v.lvl, label: v.w, sublabel: v.r, meaning: v.pt.join('; ') });
    } else if (currentSlide?.kind === 'kanji') {
      const k = currentSlide.data;
      onAddSrs({ kind: 'kanji', id: k.c, level: k.lvl, label: k.c, sublabel: k.on[0] || k.kun[0] || '', meaning: k.pt.join(', ') });
    } else if (currentSlide?.kind === 'grammar') {
      const g = currentSlide.data;
      onAddSrs({ kind: 'grammar', id: g.id, level: g.level, label: g.pattern, sublabel: g.formation, meaning: g.meaning });
    }

    setShowWritePad(false);
    if (slideIdx + 1 < slides.length) {
      setSlideIdx((i) => i + 1);
    } else {
      setPhase('practice');
      setQIdx(0);
      setPicked(null);
    }
  };

  const currentQ = questions[qIdx];

  const handlePickOption = (opt: string) => {
    if (!currentQ || picked !== null) return;
    setPicked(opt);
    const ok = opt === currentQ.correct;
    onRecordSrs(currentQ.srs, ok);
    if (ok) {
      playCorrectChime();
      setCorrectCount((c) => c + 1);
    } else {
      playWrongTone();
    }
    if (currentQ.audio) speakJapanese(currentQ.audio);
  };

  const handleNextQuestion = () => {
    playBubbleClick();
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      setPicked(null);
    } else {
      playLevelUpChord();
      onGainXp(correctCount, questions.length, correctCount * 12 + 30, true);
      onCompleteStage(stage.id);
      setPhase('done');
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'teach') {
        if (e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleAdvanceTeach();
        } else if (e.key === 'ArrowLeft' && slideIdx > 0) {
          setSlideIdx((i) => i - 1);
        } else if (e.key.toLowerCase() === 'r' && currentSlide) {
          const txt =
            currentSlide.kind === 'vocab'
              ? currentSlide.data.r || currentSlide.data.w
              : currentSlide.kind === 'kanji'
                ? currentSlide.data.on[0] || currentSlide.data.kun[0]?.replace(/[-.]/g, '') || currentSlide.data.c
                : currentSlide.data.examples[0]?.ja || '';
          if (txt) speakJapanese(txt);
        }
      } else if (phase === 'practice' && currentQ) {
        if (picked === null && ['1', '2', '3', '4'].includes(e.key)) {
          const opt = currentQ.options[Number(e.key) - 1];
          if (opt) handlePickOption(opt);
        } else if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleNextQuestion();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, slideIdx, currentSlide, qIdx, picked, currentQ, correctCount]);

  // --- PHASE 1: CALM 1-BY-1 LEARNING ---
  if (phase === 'teach' && currentSlide) {
    const pct = Math.round(((slideIdx + 1) / slides.length) * 100);
    return (
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={onExit}>
              <ArrowLeft size={14} /> Trilha
            </button>
            <LevelBadge level={stage.level} />
            <span>Etapa {stage.stageNumber} — Passo 1: Conhecer</span>
            <span className="aero-badge badge-soft">
              {slideIdx + 1} de {slides.length}
            </span>
          </div>
          <button
            type="button"
            className="aero-btn aero-btn-glass aero-btn-sm"
            onClick={() => {
              playBubbleClick();
              setPhase('practice');
            }}
          >
            Pular para Prática →
          </button>
        </div>

        <div className="aero-window-body" style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <MasteryTube pct={pct} variant="green" height={10} />

          {/* KANJI SLIDE */}
          {currentSlide.kind === 'kanji' && (
            <div className="aero-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', textAlign: 'center' }}>
              <span className="aero-badge badge-n4">Novo Kanji ({currentSlide.data.s} traços)</span>
              <div className="jp-text" style={{ fontSize: '5rem', fontWeight: 900, lineHeight: 1, color: '#053563' }}>
                {currentSlide.data.c}
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0a4d22' }}>
                {currentSlide.data.pt.join(', ')}
              </div>

              <div className="grid-2" style={{ width: '100%', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 12, background: 'rgba(220,244,255,0.65)' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#0273b5' }}>ON&apos;YOMI (compostos)</div>
                  <div className="jp-text" style={{ fontWeight: 800, marginTop: 3 }}>
                    {currentSlide.data.on.join('・') || '—'}
                  </div>
                </div>
                <div style={{ padding: 10, borderRadius: 12, background: 'rgba(220,255,232,0.65)' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 900, color: '#15803d' }}>KUN&apos;YOMI (isolado)</div>
                  <div className="jp-text" style={{ fontWeight: 800, marginTop: 3 }}>
                    {currentSlide.data.kun.join('・') || '—'}
                  </div>
                </div>
              </div>

              {currentSlide.data.parts.length > 0 && (
                <div style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)' }}>
                  Partes visuais: <strong className="jp-text">{currentSlide.data.parts.join(' + ')}</strong>
                </div>
              )}

              {currentSlide.data.words.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                  {currentSlide.data.words.slice(0, 5).map((w, i) => (
                    <button key={i} type="button" className="aero-btn aero-btn-glass aero-btn-sm jp-text" onClick={() => speakJapanese(w)}>
                      <Volume2 size={12} /> {w}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="aero-btn aero-btn-blue aero-btn-sm"
                  onClick={() => speakJapanese(currentSlide.data.on[0] || currentSlide.data.kun[0]?.replace(/[-.]/g, '') || currentSlide.data.c)}
                >
                  <Volume2 size={15} /> Ouvir Leitura (<kbd className="aero-kbd">R</kbd>)
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  onClick={() => setShowWritePad((p) => !p)}
                >
                  <PenTool size={14} /> {showWritePad ? 'Ocultar Prática de Escrita' : 'Praticar Traço Agora'}
                </button>
              </div>

              {showWritePad && <KanjiDrawPad character={currentSlide.data.c} />}
            </div>
          )}

          {/* VOCAB SLIDE */}
          {currentSlide.kind === 'vocab' && (
            <div className="aero-card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', textAlign: 'center' }}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className="aero-badge badge-n5">Nova Palavra</span>
                {currentSlide.data.pos[0] && (
                  <span className="aero-badge badge-soft">{translatePos(currentSlide.data.pos[0])}</span>
                )}
              </div>

              <div className="jp-text" style={{ fontSize: '3.2rem', fontWeight: 900, color: '#053563', lineHeight: 1.15 }}>
                {currentSlide.data.w}
              </div>

              <div className="jp-text" style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0077cc' }}>
                {currentSlide.data.r}{' '}
                <span style={{ color: 'var(--aero-ink-muted)', fontWeight: 700 }}>({currentSlide.data.rm})</span>
              </div>

              <div style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0a4d22' }}>
                {currentSlide.data.pt.join('; ')}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="aero-btn aero-btn-blue aero-btn-sm"
                  onClick={() => speakJapanese(currentSlide.data.r || currentSlide.data.w)}
                >
                  <Volume2 size={15} /> Ouvir (<kbd className="aero-kbd">R</kbd>)
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  onClick={() => speakJapanese(currentSlide.data.r || currentSlide.data.w, { rate: 0.65 })}
                >
                  0.65× Devagar
                </button>
              </div>

              {currentSlide.data.ex[0] && (
                <div
                  style={{
                    width: '100%',
                    marginTop: 6,
                    padding: 12,
                    borderRadius: 12,
                    background: 'rgba(224, 246, 255, 0.72)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    textAlign: 'left',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.9 }}>
                      <FuriganaText text={currentSlide.data.ex[0].fg} showFurigana={showFurigana} />
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--aero-ink-soft)', fontWeight: 600 }}>
                      {currentSlide.data.ex[0].pt}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass aero-btn-sm"
                    onClick={() => speakJapanese(currentSlide.data.ex[0].ja)}
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* GRAMMAR SLIDE */}
          {currentSlide.kind === 'grammar' && (
            <div className="aero-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="aero-badge badge-n3">Ponto de Gramática</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                  {currentSlide.data.romaji}
                </span>
              </div>
              <div className="jp-text" style={{ fontSize: '1.85rem', fontWeight: 900, color: '#005fa8' }}>
                {currentSlide.data.pattern}
              </div>
              <div style={{ fontSize: '1.12rem', fontWeight: 900, color: '#053563' }}>
                {currentSlide.data.meaning}
              </div>
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'rgba(218, 250, 232, 0.78)',
                  border: '1px solid rgba(34, 197, 94, 0.35)',
                  fontSize: '0.88rem',
                  fontWeight: 800,
                  color: '#14532d',
                }}
              >
                Formação: <span className="jp-text">{currentSlide.data.formation}</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--aero-ink-soft)', lineHeight: 1.6 }}>
                {currentSlide.data.notes}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {currentSlide.data.examples.slice(0, 2).map((ex, i) => (
                  <div
                    key={i}
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      background: 'rgba(224, 246, 255, 0.7)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, lineHeight: 1.9 }}>
                        <FuriganaText text={ex.fg} showFurigana={showFurigana} />
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)' }}>{ex.pt}</div>
                    </div>
                    <button
                      type="button"
                      className="aero-btn aero-btn-glass aero-btn-sm"
                      onClick={() => speakJapanese(ex.ja)}
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Calm Step Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="aero-btn aero-btn-glass"
              disabled={slideIdx <= 0}
              onClick={() => {
                playBubbleClick();
                setSlideIdx((i) => Math.max(0, i - 1));
              }}
            >
              <ArrowLeft size={16} /> Anterior
            </button>
            <button type="button" className="aero-btn aero-btn-green" style={{ padding: '11px 28px' }} onClick={handleAdvanceTeach}>
              {slideIdx + 1 >= slides.length ? 'Praticar o que Aprendi →' : 'Entendi, próximo →'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- PHASE 2: FOCUSED MINI-PRACTICE FOR THIS STAGE ---
  if (phase === 'practice' && currentQ) {
    const pct = Math.round(((qIdx + (picked !== null ? 1 : 0)) / questions.length) * 100);
    return (
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Sparkles size={18} color="#16a34a" />
            Etapa {stage.stageNumber} — Passo 2: Fixação Rápida
            <span className="aero-badge badge-soft">
              {qIdx + 1} / {questions.length}
            </span>
          </div>
          <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={onExit}>
            Sair
          </button>
        </div>

        <div className="aero-window-body" style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <MasteryTube pct={pct} variant="blue" height={10} />

          <div className="aero-card" style={{ textAlign: 'center', padding: '24px 18px' }}>
            <div className="jp-text" style={{ fontSize: '2.4rem', fontWeight: 900, color: '#053563' }}>
              {currentQ.prompt}
            </div>
            {currentQ.sub && (
              <div style={{ fontSize: '0.94rem', color: 'var(--aero-ink-soft)', fontWeight: 700, marginTop: 6 }}>
                {currentQ.sub}
              </div>
            )}
            {currentQ.audio && (
              <button
                type="button"
                className="aero-btn aero-btn-glass aero-btn-sm"
                style={{ marginTop: 10 }}
                onClick={() => speakJapanese(currentQ.audio!)}
              >
                <Volume2 size={14} /> Ouvir
              </button>
            )}
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            {currentQ.options.map((opt, i) => {
              const cls =
                picked === null ? '' : opt === currentQ.correct ? 'correct' : opt === picked ? 'wrong' : '';
              return (
                <button
                  key={i}
                  type="button"
                  disabled={picked !== null}
                  className={`quiz-option ${cls}`}
                  onClick={() => handlePickOption(opt)}
                >
                  <span className="aero-badge badge-soft">{i + 1}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div
              className="aero-card"
              style={{
                background: picked === currentQ.correct ? '#dcfce7' : '#ffe4e6',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                {picked === currentQ.correct ? <CheckCircle2 size={22} color="#15803d" /> : <XCircle size={22} color="#be123c" />}
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f2942' }}>{currentQ.explain}</div>
              </div>
              <button type="button" className="aero-btn aero-btn-blue" onClick={handleNextQuestion}>
                {qIdx + 1 >= questions.length ? 'Concluir Etapa →' : 'Próxima →'}
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // --- PHASE 3: STAGE COMPLETE ---
  const pctScore = Math.round((correctCount / Math.max(1, questions.length)) * 100);
  return (
    <section className="aero-window">
      <div className="aero-window-body" style={{ textAlign: 'center', padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <Trophy size={48} color="#f59e0b" />
        <h2 style={{ margin: 0, color: '#053563', fontSize: '1.65rem' }}>
          Etapa {stage.stageNumber} ({stage.level}) Concluída!
        </h2>
        <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#15803d' }}>
          Acertos na fixação: {correctCount} / {questions.length} ({pctScore}%)
        </div>
        <p style={{ margin: 0, maxWidth: 520, color: 'var(--aero-ink-soft)', fontWeight: 600 }}>
          Todos os itens desta etapa foram salvos na sua Revisão Espaçada (SRS). O app vai te lembrar de revisar exatamente antes de esquecer!
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
          {onNextStage && (
            <button type="button" className="aero-btn aero-btn-green" onClick={onNextStage}>
              Avançar para Etapa {stage.stageNumber + 1} <ArrowRight size={16} />
            </button>
          )}
          <button type="button" className="aero-btn aero-btn-glass" onClick={onExit}>
            <BookOpen size={15} /> Voltar para a Trilha
          </button>
        </div>
      </div>
    </section>
  );
};
