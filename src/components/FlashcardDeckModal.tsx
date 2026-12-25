import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { KanjiItem, SrsItemKind, SrsRecord, VocabItem } from '../types';
import { playBubbleClick, playCorrectChime, playWrongTone, speakJapanese } from '../lib/audio';
import { FuriganaText } from '../lib/furigana';
import { translatePos } from '../lib/dataLoader';
import { LevelBadge, MasteryPips, MasteryTube } from './MasteryMeter';

interface FlashcardDeckModalProps {
  title: string;
  vocabItems?: VocabItem[];
  kanjiItems?: KanjiItem[];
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
  onGainXp: (correct: number, total: number, xp: number) => void;
  onClose: () => void;
}

export const FlashcardDeckModal: React.FC<FlashcardDeckModalProps> = ({
  title,
  vocabItems,
  kanjiItems,
  showFurigana,
  srsMap,
  onRecordSrs,
  onGainXp,
  onClose,
}) => {
  const isKanji = Boolean(kanjiItems && kanjiItems.length > 0);
  const total = isKanji ? kanjiItems!.length : vocabItems?.length || 0;
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [knewCount, setKnewCount] = useState(0);

  const curVocab = !isKanji && vocabItems ? vocabItems[idx] : null;
  const curKanji = isKanji && kanjiItems ? kanjiItems[idx] : null;

  const speakCurrent = () => {
    if (curVocab) speakJapanese(curVocab.r || curVocab.w);
    else if (curKanji) speakJapanese(curKanji.on[0] || curKanji.kun[0]?.replace(/[-.]/g, '') || curKanji.c);
  };

  const handleGrade = (known: boolean) => {
    if (curVocab) {
      const mean = (curVocab.pt.length ? curVocab.pt : curVocab.en).slice(0, 3).join('; ');
      onRecordSrs(
        { kind: 'vocab', id: curVocab.id, level: curVocab.lvl, label: curVocab.w, sublabel: curVocab.r, meaning: mean },
        known
      );
    } else if (curKanji) {
      const mean = (curKanji.pt.length ? curKanji.pt : curKanji.en).slice(0, 3).join(', ');
      onRecordSrs(
        {
          kind: 'kanji',
          id: curKanji.c,
          level: curKanji.lvl,
          label: curKanji.c,
          sublabel: curKanji.on[0] || curKanji.kun[0] || '',
          meaning: mean,
        },
        known
      );
    }
    if (known) {
      playCorrectChime();
      setKnewCount((k) => k + 1);
      onGainXp(1, 1, 10);
    } else {
      playWrongTone();
      onGainXp(0, 1, 3);
    }
    setReviewedCount((c) => c + 1);
    setFlipped(false);
    if (idx + 1 < total) setIdx((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === ' ') {
        e.preventDefault();
        playBubbleClick();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight' && idx + 1 < total) {
        setFlipped(false);
        setIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        setFlipped(false);
        setIdx((i) => i - 1);
      } else if (e.key.toLowerCase() === 'r') {
        speakCurrent();
      } else if (flipped && e.key === '1') {
        handleGrade(false);
      } else if (flipped && e.key === '2') {
        handleGrade(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [idx, total, flipped, curVocab, curKanji]);

  if (total === 0) return null;

  const srsKey = curVocab ? `vocab:${curVocab.id}` : curKanji ? `kanji:${curKanji.c}` : '';
  const rec = srsMap[srsKey];
  const progressPct = Math.round(((idx + 1) / total) * 100);

  return (
    <div className="aero-modal-overlay" onClick={onClose}>
      <div className="aero-window aero-modal" style={{ maxWidth: 660 }} onClick={(e) => e.stopPropagation()}>
        <div className="aero-window-header">
          <div className="aero-window-title">
            <RotateCw size={17} color="#0077cc" />
            Cartões Interativos — {title}
            <span className="aero-badge badge-soft">
              {idx + 1} / {total}
            </span>
          </div>
          <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={onClose}>
            <X size={15} /> Fechar
          </button>
        </div>

        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <MasteryTube pct={progressPct} variant="blue" height={10} />

          {/* Glossy Interactive Flip Card */}
          <div
            className="aero-card interactive"
            onClick={() => {
              playBubbleClick();
              setFlipped((f) => !f);
            }}
            style={{
              minHeight: 280,
              padding: '26px 22px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: 12,
              background: flipped
                ? 'linear-gradient(180deg, rgba(232,255,242,0.96), rgba(212,248,255,0.92))'
                : 'linear-gradient(180deg, rgba(255,255,255,0.96), rgba(226,246,255,0.92))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LevelBadge level={curVocab?.lvl || curKanji?.lvl} />
              <MasteryPips mastery={rec?.mastery || 0} showLabel />
            </div>

            {curVocab && (
              <>
                <div className="jp-text" style={{ fontSize: '3.2rem', fontWeight: 900, color: '#053563', lineHeight: 1.15 }}>
                  {curVocab.w}
                </div>
                {!flipped ? (
                  <div style={{ fontSize: '0.86rem', color: 'var(--aero-ink-muted)', fontWeight: 700 }}>
                    Clique no cartão ou pressione <kbd className="aero-kbd">Espaço</kbd> para revelar leitura e significado
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                    <div className="jp-text" style={{ fontSize: '1.3rem', fontWeight: 900, color: '#0077cc' }}>
                      {curVocab.r} <span style={{ color: 'var(--aero-ink-muted)', fontWeight: 700 }}>({curVocab.rm})</span>
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#0a4d22' }}>
                      {(curVocab.pt.length ? curVocab.pt : curVocab.en).join('; ')}
                    </div>
                    {curVocab.pos[0] && (
                      <div>
                        <span className="aero-badge badge-soft">{translatePos(curVocab.pos[0])}</span>
                      </div>
                    )}
                    {curVocab.ex[0] && (
                      <div
                        style={{
                          marginTop: 6,
                          padding: 10,
                          borderRadius: 10,
                          background: 'rgba(255,255,255,0.75)',
                          fontSize: '0.94rem',
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div style={{ lineHeight: 1.9, fontWeight: 700 }}>
                          <FuriganaText text={curVocab.ex[0].fg} showFurigana={showFurigana} />
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
                          {curVocab.ex[0].pt || curVocab.ex[0].en}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {curKanji && (
              <>
                <div className="jp-text" style={{ fontSize: '4.4rem', fontWeight: 900, color: '#053563', lineHeight: 1 }}>
                  {curKanji.c}
                </div>
                {!flipped ? (
                  <div style={{ fontSize: '0.86rem', color: 'var(--aero-ink-muted)', fontWeight: 700 }}>
                    {curKanji.s} traços • Clique ou aperte <kbd className="aero-kbd">Espaço</kbd> para revelar
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
                    <div style={{ fontSize: '1.28rem', fontWeight: 900, color: '#0a4d22' }}>
                      {(curKanji.pt.length ? curKanji.pt : curKanji.en).join(', ')}
                    </div>
                    <div className="jp-text" style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0077cc' }}>
                      On: {curKanji.on.join('・') || '—'} &nbsp;|&nbsp; Kun: {curKanji.kun.join('・') || '—'}
                    </div>
                    {curKanji.parts.length > 0 && (
                      <div style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)' }}>
                        Radicais: <span className="jp-text" style={{ fontWeight: 800 }}>{curKanji.parts.join(' + ')}</span>
                      </div>
                    )}
                    {curKanji.words.length > 0 && (
                      <div className="jp-text" style={{ fontSize: '0.88rem', color: '#074478', fontWeight: 700 }}>
                        Exemplos: {curKanji.words.slice(0, 5).join(' ・ ')}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            <button
              type="button"
              className="aero-btn aero-btn-glass aero-btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                speakCurrent();
              }}
            >
              <Volume2 size={14} /> Ouvir Pronúncia (<kbd className="aero-kbd">R</kbd>)
            </button>
          </div>

          {/* Action Buttons */}
          {flipped ? (
            <div className="grid-2" style={{ gap: 10 }}>
              <button type="button" className="aero-btn aero-btn-coral" onClick={() => handleGrade(false)}>
                <XCircle size={17} /> Revisar logo (<kbd className="aero-kbd">1</kbd>)
              </button>
              <button type="button" className="aero-btn aero-btn-green" onClick={() => handleGrade(true)}>
                <CheckCircle2 size={17} /> Já sei! +1 Maestria (<kbd className="aero-kbd">2</kbd>)
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="aero-btn aero-btn-glass aero-btn-sm"
                disabled={idx <= 0}
                onClick={() => {
                  setFlipped(false);
                  setIdx((i) => Math.max(0, i - 1));
                }}
              >
                <ChevronLeft size={15} /> Anterior
              </button>
              <button
                type="button"
                className="aero-btn aero-btn-blue"
                onClick={() => {
                  playBubbleClick();
                  setFlipped(true);
                }}
              >
                Virar Cartão (Espaço)
              </button>
              <button
                type="button"
                className="aero-btn aero-btn-glass aero-btn-sm"
                disabled={idx + 1 >= total}
                onClick={() => {
                  setFlipped(false);
                  setIdx((i) => Math.min(total - 1, i + 1));
                }}
              >
                Pular <ChevronRight size={15} />
              </button>
            </div>
          )}

          {reviewedCount > 0 && (
            <div style={{ textAlign: 'center', fontSize: '0.8rem', fontWeight: 800, color: '#0c528a' }}>
              Nesta sessão: {reviewedCount} avaliados • {knewCount} marcados como dominados
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
