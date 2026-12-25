import React from 'react';
import { Plus, Volume2, X, Check } from 'lucide-react';
import type { KanjiItem, SrsRecord, VocabItem } from '../types';
import { speakJapanese, playBubbleClick } from '../lib/audio';
import { FuriganaText } from '../lib/furigana';
import { translatePos } from '../lib/dataLoader';
import { LevelBadge, MasteryPips } from './MasteryMeter';
import { KanjiDrawPad } from './KanjiDrawPad';

interface QuickModalProps {
  kanji?: KanjiItem | null;
  vocab?: VocabItem | null;
  showFurigana: boolean;
  srsMap: Record<string, SrsRecord>;
  onAddSrs: (item: {
    kind: 'vocab' | 'kanji';
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }) => void;
  onSelectKanjiChar?: (ch: string) => void;
  onClose: () => void;
}

export const QuickDetailModal: React.FC<QuickModalProps> = ({
  kanji,
  vocab,
  showFurigana,
  srsMap,
  onAddSrs,
  onSelectKanjiChar,
  onClose,
}) => {
  if (!kanji && !vocab) return null;

  if (kanji) {
    const srsKey = `kanji:${kanji.c}`;
    const rec = srsMap[srsKey];
    const meaningStr = (kanji.pt.length ? kanji.pt : kanji.en).join(', ');
    return (
      <div className="aero-modal-overlay" onClick={onClose}>
        <div className="aero-window aero-modal" onClick={(e) => e.stopPropagation()}>
          <div className="aero-window-header">
            <div className="aero-window-title">
              <span className="aero-orb-dots">
                <span className="aero-orb-dot green" />
                <span className="aero-orb-dot cyan" />
                <span className="aero-orb-dot blue" />
              </span>
              Ficha Completa do Kanji — <span className="jp-text">{kanji.c}</span>
              <LevelBadge level={kanji.lvl} />
            </div>
            <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={onClose}>
              <X size={15} /> Fechar
            </button>
          </div>
          <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                  <span className="jp-text" style={{ fontSize: '4.4rem', fontWeight: 900, lineHeight: 1, color: '#053969' }}>
                    {kanji.c}
                  </span>
                  <div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#073560' }}>
                      {meaningStr}
                    </div>
                    {kanji.pt.length > 0 && kanji.en.length > 0 && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--aero-ink-muted)' }}>
                        EN: {kanji.en.join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className="aero-badge badge-soft">{kanji.s} traços</span>
                  {kanji.g && <span className="aero-badge badge-soft">Escola Ano {kanji.g}</span>}
                  {kanji.f && <span className="aero-badge badge-soft">Freq. #{kanji.f}</span>}
                  {kanji.rad && <span className="aero-badge badge-soft">Radical: {kanji.rad}</span>}
                </div>

                {kanji.parts.length > 0 && (
                  <div className="aero-card" style={{ padding: 10 }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--aero-ink-muted)', marginBottom: 4 }}>
                      PARTES / COMPONENTES VISUAIS (MNEMÔNICO)
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {kanji.parts.map((p, i) => (
                        <span
                          key={i}
                          className="jp-text aero-badge badge-soft"
                          style={{ fontSize: '1rem', padding: '4px 10px' }}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="aero-card" style={{ padding: 10 }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 900, color: '#0273b5' }}>
                      ON&apos;YOMI (Leitura Chinesa — compostos)
                    </div>
                    <div className="jp-text" style={{ fontSize: '1rem', fontWeight: 800, marginTop: 4 }}>
                      {kanji.on.length ? kanji.on.join(' ・ ') : '—'}
                    </div>
                    {kanji.on.length > 0 && (
                      <button
                        type="button"
                        className="aero-btn aero-btn-glass aero-btn-sm"
                        style={{ marginTop: 6 }}
                        onClick={() => speakJapanese(kanji.on[0])}
                      >
                        <Volume2 size={13} /> Ouvir On
                      </button>
                    )}
                  </div>
                  <div className="aero-card" style={{ padding: 10 }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 900, color: '#15803d' }}>
                      KUN&apos;YOMI (Leitura Japonesa — isolado)
                    </div>
                    <div className="jp-text" style={{ fontSize: '1rem', fontWeight: 800, marginTop: 4 }}>
                      {kanji.kun.length ? kanji.kun.join(' ・ ') : '—'}
                    </div>
                    {kanji.kun.length > 0 && (
                      <button
                        type="button"
                        className="aero-btn aero-btn-glass aero-btn-sm"
                        style={{ marginTop: 6 }}
                        onClick={() => speakJapanese(kanji.kun[0].replace(/[-.]/g, ''))}
                      >
                        <Volume2 size={13} /> Ouvir Kun
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <MasteryPips mastery={rec?.mastery || 0} showLabel />
                  <button
                    type="button"
                    className={`aero-btn aero-btn-sm ${rec ? 'aero-btn-aqua' : 'aero-btn-green'}`}
                    onClick={() => {
                      playBubbleClick();
                      onAddSrs({
                        kind: 'kanji',
                        id: kanji.c,
                        level: kanji.lvl,
                        label: kanji.c,
                        sublabel: [...kanji.on.slice(0, 2), ...kanji.kun.slice(0, 2)].join(' / '),
                        meaning: meaningStr,
                      });
                    }}
                  >
                    {rec ? <Check size={14} /> : <Plus size={14} />}
                    {rec ? 'Na sua Agenda SRS' : 'Adicionar ao SRS Renshuu'}
                  </button>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 900, color: '#074478', textAlign: 'center', marginBottom: 6 }}>
                  PRÁTICA DE ESCRITA (DESENHE AQUI)
                </div>
                <KanjiDrawPad character={kanji.c} />
              </div>
            </div>

            {kanji.words.length > 0 && (
              <div className="aero-card" style={{ padding: 12 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 8 }}>
                  PALAVRAS QUE USAM 「{kanji.c}」 (CLIQUE PARA OUVIR)
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {kanji.words.map((w, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="aero-btn aero-btn-glass aero-btn-sm jp-text"
                      onClick={() => speakJapanese(w)}
                    >
                      <Volume2 size={13} /> {w}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Vocab modal
  const v = vocab!;
  const rec = srsMap[`vocab:${v.id}`];
  const ptStr = (v.pt.length ? v.pt : v.en).join('; ');
  const kanjiChars = Array.from(new Set([...v.w].filter((ch) => {
    const code = ch.charCodeAt(0);
    return code >= 0x4e00 && code <= 0x9fff;
  })));

  return (
    <div className="aero-modal-overlay" onClick={onClose}>
      <div className="aero-window aero-modal" onClick={(e) => e.stopPropagation()}>
        <div className="aero-window-header">
          <div className="aero-window-title">
            <span className="aero-orb-dots">
              <span className="aero-orb-dot green" />
              <span className="aero-orb-dot cyan" />
              <span className="aero-orb-dot blue" />
            </span>
            Detalhes do Vocabulário
            <LevelBadge level={v.lvl} />
          </div>
          <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={onClose}>
            <X size={15} /> Fechar
          </button>
        </div>
        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div className="jp-text" style={{ fontSize: '2.4rem', fontWeight: 900, color: '#053563', lineHeight: 1.15 }}>
                {v.w}
              </div>
              <div className="jp-text" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0077cc' }}>
                {v.r} <span style={{ color: 'var(--aero-ink-muted)', fontWeight: 700 }}>({v.rm})</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="aero-btn aero-btn-blue aero-btn-sm"
                onClick={() => speakJapanese(v.r || v.w)}
              >
                <Volume2 size={15} /> Ouvir (Normal)
              </button>
              <button
                type="button"
                className="aero-btn aero-btn-glass aero-btn-sm"
                onClick={() => speakJapanese(v.r || v.w, { rate: 0.65 })}
              >
                <Volume2 size={14} /> Lento
              </button>
            </div>
          </div>

          <div className="aero-card">
            <div style={{ fontSize: '0.75rem', fontWeight: 900, color: '#15803d', marginBottom: 4 }}>
              SIGNIFICADO EM PORTUGUÊS
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#08243d' }}>{ptStr}</div>
            {v.en.length > 0 && (
              <div style={{ fontSize: '0.84rem', color: 'var(--aero-ink-muted)', marginTop: 4 }}>
                Inglês (JMdict): {v.en.join('; ')}
              </div>
            )}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
              {v.pos.map((p, i) => (
                <span key={i} className="aero-badge badge-soft">{translatePos(p)}</span>
              ))}
            </div>
          </div>

          {kanjiChars.length > 0 && (
            <div className="aero-card" style={{ padding: 12 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 6 }}>
                KANJIS NESTA PALAVRA (CLIQUE PARA INSPECIONAR)
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {kanjiChars.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    className="aero-btn aero-btn-glass jp-text"
                    style={{ fontSize: '1.35rem', padding: '6px 14px' }}
                    onClick={() => onSelectKanjiChar?.(ch)}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          )}

          {v.ex.length > 0 && (
            <div className="aero-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 900, color: '#0273b5' }}>
                FRASES DE EXEMPLO REAIS (TATOEBA)
              </div>
              {v.ex.map((ex, i) => (
                <div
                  key={i}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: 'rgba(226, 246, 255, 0.55)',
                    border: '1px solid rgba(125, 206, 245, 0.45)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.9 }}>
                      <FuriganaText text={ex.fg} showFurigana={showFurigana} />
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)' }}>
                      {ex.pt || ex.en}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass aero-btn-sm"
                    onClick={() => speakJapanese(ex.ja)}
                    title="Ouvir frase"
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <MasteryPips mastery={rec?.mastery || 0} showLabel />
            <button
              type="button"
              className={`aero-btn ${rec ? 'aero-btn-aqua' : 'aero-btn-green'}`}
              onClick={() => {
                playBubbleClick();
                onAddSrs({
                  kind: 'vocab',
                  id: v.id,
                  level: v.lvl,
                  label: v.w,
                  sublabel: v.r,
                  meaning: ptStr,
                });
              }}
            >
              {rec ? <Check size={16} /> : <Plus size={16} />}
              {rec ? 'Já está na sua Agenda SRS' : 'Adicionar à Agenda SRS Renshuu'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
