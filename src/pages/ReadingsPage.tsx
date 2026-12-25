import React, { useState } from 'react';
import { BookOpenCheck, CheckCircle2, Eye, EyeOff, Volume2, XCircle } from 'lucide-react';
import { GRADED_READINGS, type ReadingPassage } from '../data/readings';
import { FuriganaText } from '../lib/furigana';
import { playBubbleClick, playCorrectChime, playWrongTone, speakJapanese, stopSpeech } from '../lib/audio';
import { LevelBadge } from '../components/MasteryMeter';
import type { JlptLevel } from '../types';

interface ReadingsPageProps {
  showFurigana: boolean;
  onGainXp: (correct: number, total: number, xp: number) => void;
}

export const ReadingsPage: React.FC<ReadingsPageProps> = ({ showFurigana, onGainXp }) => {
  const [filterLvl, setFilterLvl] = useState<'ALL' | JlptLevel>('ALL');
  const [selected, setSelected] = useState<ReadingPassage>(GRADED_READINGS[0]);
  const [localFurigana, setLocalFurigana] = useState(showFurigana);
  const [showPt, setShowPt] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const list = GRADED_READINGS.filter((r) => filterLvl === 'ALL' || r.level === filterLvl);

  const selectPassage = (p: ReadingPassage) => {
    playBubbleClick();
    stopSpeech();
    setSelected(p);
    setShowPt(false);
    setAnswers({});
  };

  const handleAnswer = (qIdx: number, optIdx: number, correctIdx: number) => {
    const key = `${selected.id}-${qIdx}`;
    if (answers[key] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [key]: optIdx }));
    if (optIdx === correctIdx) {
      playCorrectChime();
      onGainXp(1, 1, 20);
    } else {
      playWrongTone();
      onGainXp(0, 1, 4);
    }
  };

  const readWholePassage = () => {
    const full = selected.paragraphs.map((p) => p.ja).join(' ');
    speakJapanese(full, { rate: 0.88 });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <BookOpenCheck size={19} color="#0077cc" />
            Leituras Graduadas &amp; Compreensão (Dokkai — N5 a N3)
          </div>
          <div className="aero-tabs">
            {(['ALL', 'N5', 'N4', 'N3'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`aero-tab ${filterLvl === lvl ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setFilterLvl(lvl);
                }}
              >
                {lvl === 'ALL' ? 'Todos' : lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="aero-window-body">
          <div className="grid-3" style={{ marginBottom: 16 }}>
            {list.map((p) => (
              <div
                key={p.id}
                className="aero-card interactive"
                onClick={() => selectPassage(p)}
                style={
                  selected.id === p.id
                    ? {
                        borderColor: '#0095e8',
                        background: 'linear-gradient(180deg, rgba(224,248,255,0.96), rgba(202,240,255,0.9))',
                      }
                    : undefined
                }
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <LevelBadge level={p.level} />
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                    {p.theme} • {p.readTimeMin} min
                  </span>
                </div>
                <div className="jp-text" style={{ fontSize: '1.05rem', fontWeight: 900, color: '#053563' }}>
                  {p.titleJa}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--aero-ink-soft)' }}>
                  {p.titlePt}
                </div>
              </div>
            ))}
          </div>

          {/* Active Reading Pane */}
          <div className="aero-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LevelBadge level={selected.level} />
                  <span className="aero-badge badge-soft">{selected.theme}</span>
                </div>
                <h2 style={{ margin: '6px 0 2px', fontSize: '1.5rem', color: '#053563' }}>
                  <FuriganaText text={selected.titleFg} showFurigana={localFurigana} />
                </h2>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--aero-ink-muted)' }}>
                  {selected.titlePt}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="aero-btn aero-btn-blue aero-btn-sm" onClick={readWholePassage}>
                  <Volume2 size={15} /> Ouvir Texto Inteiro
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  onClick={() => setLocalFurigana((f) => !f)}
                >
                  {localFurigana ? <EyeOff size={14} /> : <Eye size={14} />}
                  {localFurigana ? 'Ocultar Furigana' : 'Mostrar Furigana'}
                </button>
                <button
                  type="button"
                  className={`aero-btn aero-btn-sm ${showPt ? 'aero-btn-green' : 'aero-btn-glass'}`}
                  onClick={() => setShowPt((s) => !s)}
                >
                  {showPt ? 'Ocultar Tradução PT' : 'Revelar Tradução PT'}
                </button>
              </div>
            </div>

            {/* Paragraphs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {selected.paragraphs.map((para, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: 'rgba(232, 248, 255, 0.65)',
                    border: '1px solid rgba(125, 206, 245, 0.45)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ fontSize: '1.14rem', fontWeight: 700, lineHeight: 2.15, color: '#062b4d' }}>
                      <FuriganaText text={para.fg} showFurigana={localFurigana} />
                    </div>
                    <button
                      type="button"
                      className="aero-btn aero-btn-glass aero-btn-sm"
                      style={{ flexShrink: 0 }}
                      onClick={() => speakJapanese(para.ja)}
                      title="Ouvir este parágrafo"
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                  {showPt && (
                    <div
                      style={{
                        marginTop: 8,
                        paddingTop: 8,
                        borderTop: '1px dashed rgba(0, 128, 200, 0.3)',
                        fontSize: '0.88rem',
                        color: 'var(--aero-ink-soft)',
                        fontWeight: 600,
                      }}
                    >
                      {para.pt}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Key Vocab */}
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 900, color: '#074478', marginBottom: 8 }}>
                VOCABULÁRIO &amp; EXPRESSÕES-CHAVE DESTE TEXTO
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selected.keyVocab.map((kv, i) => (
                  <button
                    key={i}
                    type="button"
                    className="aero-btn aero-btn-glass aero-btn-sm"
                    onClick={() => speakJapanese(kv.r)}
                  >
                    <Volume2 size={12} /> <strong className="jp-text">{kv.w}</strong> ({kv.r}) = {kv.pt}
                  </button>
                ))}
              </div>
            </div>

            {/* Comprehension Questions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 900, color: '#15803d' }}>
                QUESTÕES DE COMPREENSÃO (ESTILO JLPT DOKKAI)
              </div>
              {selected.questions.map((q, qIdx) => {
                const key = `${selected.id}-${qIdx}`;
                const picked = answers[key];
                const answered = picked !== undefined;
                return (
                  <div key={qIdx} className="aero-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: '1.05rem', fontWeight: 800, lineHeight: 1.9 }}>
                        {qIdx + 1}. <FuriganaText text={q.qFg} showFurigana={localFurigana} />
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--aero-ink-muted)', fontWeight: 700 }}>
                        {q.qPt}
                      </div>
                    </div>
                    <div className="grid-2" style={{ gap: 8 }}>
                      {q.options.map((opt, oIdx) => {
                        const cls = !answered
                          ? ''
                          : oIdx === q.correctIndex
                            ? 'correct'
                            : oIdx === picked
                              ? 'wrong'
                              : '';
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={answered}
                            className={`quiz-option jp-text ${cls}`}
                            onClick={() => handleAnswer(qIdx, oIdx, q.correctIndex)}
                          >
                            <strong>{oIdx + 1}.</strong> {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: 10,
                          borderRadius: 10,
                          background: picked === q.correctIndex ? '#dcfce7' : '#ffe4e6',
                          color: picked === q.correctIndex ? '#14532d' : '#881337',
                          fontSize: '0.85rem',
                          fontWeight: 700,
                        }}
                      >
                        {picked === q.correctIndex ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                        {q.explanationPt}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
