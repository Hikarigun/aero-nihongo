import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, Search, Volume2, X } from 'lucide-react';
import * as wanakana from 'wanakana';
import type { DictionaryTuple, KanjiItem, SrsItemKind, SrsRecord } from '../types';
import { loadDictionary, loadKanjiAll, translatePos } from '../lib/dataLoader';
import { playBubbleClick, speakJapanese } from '../lib/audio';
import { LevelBadge } from './MasteryMeter';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  srsMap: Record<string, SrsRecord>;
  onAddSrs: (item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }) => void;
  onInspectKanji: (k: KanjiItem) => void;
}

const QUICK_HINTS = ['água', 'comer', 'taberu', 'gakkou', 'ありがとう', '時間'];

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  open,
  onClose,
  srsMap,
  onAddSrs,
  onInspectKanji,
}) => {
  const [query, setQuery] = useState('');
  const [dict, setDict] = useState<DictionaryTuple[]>([]);
  const [kanjis, setKanjis] = useState<KanjiItem[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    if (dict.length === 0) {
      Promise.all([loadDictionary(), loadKanjiAll()])
        .then(([d, k]) => {
          setDict(d);
          setKanjis(k);
        })
        .catch(() => {});
    }
  }, [open, dict.length]);

  const wordMatches = useMemo(() => {
    const raw = query.trim();
    if (!raw) return [];
    const qL = raw.toLowerCase();
    const asHira = /^[a-zA-Z\s'-]+$/.test(raw) ? wanakana.toHiragana(qL) : '';
    const asKata = /^[a-zA-Z\s'-]+$/.test(raw) ? wanakana.toKatakana(qL) : '';
    const exact: DictionaryTuple[] = [];
    const partial: DictionaryTuple[] = [];

    for (const entry of dict) {
      const [w, r, pt, en] = entry;
      const ptL = pt.toLowerCase();
      const enL = en.toLowerCase();
      if (
        w === raw ||
        r === raw ||
        (asHira && (r === asHira || w === asHira)) ||
        (asKata && (w === asKata || r === asKata)) ||
        ptL === qL
      ) {
        exact.push(entry);
      } else if (
        w.includes(raw) ||
        r.includes(raw) ||
        (asHira && (r.includes(asHira) || w.includes(asHira))) ||
        ptL.includes(qL) ||
        enL.includes(qL)
      ) {
        if (partial.length < 18) partial.push(entry);
      }
      if (exact.length + partial.length >= 24) break;
    }
    return [...exact, ...partial].slice(0, 14);
  }, [dict, query]);

  const kanjiMatches = useMemo(() => {
    const raw = query.trim();
    if (!raw) return [];
    const qL = raw.toLowerCase();
    return kanjis
      .filter(
        (k) =>
          k.c === raw ||
          raw.includes(k.c) ||
          k.pt.some((p) => p.toLowerCase().includes(qL)) ||
          k.on.some((o) => o.toLowerCase() === qL) ||
          k.kun.some((ku) => ku.replace(/[-.]/g, '') === qL)
      )
      .slice(0, 8);
  }, [kanjis, query]);

  if (!open) return null;

  return (
    <div className="aero-modal-overlay" onClick={onClose}>
      <div className="aero-window aero-modal" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Search size={17} color="#0077cc" />
            Busca Rápida Universal (Dicionário 22k + Kanjis)
          </div>
          <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={onClose}>
            <X size={14} /> Esc
          </button>
        </div>

        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#4b7091' }}
            />
            <input
              ref={inputRef}
              className="aero-input"
              style={{ paddingLeft: 38, fontSize: '1.02rem' }}
              placeholder="Digite em Português, Romaji (taberu), Kana ou Kanji..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {!query.trim() ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                Experimente pesquisar rapidamente:
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {QUICK_HINTS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    className="aero-btn aero-btn-glass aero-btn-sm"
                    onClick={() => setQuery(h)}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {kanjiMatches.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 900, color: '#074478', marginBottom: 6 }}>
                    KANJIS RELACIONADOS (CLIQUE PARA ABRIR FICHA &amp; ESCRITA)
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {kanjiMatches.map((k) => (
                      <button
                        key={k.c}
                        type="button"
                        className="aero-btn aero-btn-glass aero-btn-sm"
                        onClick={() => {
                          playBubbleClick();
                          onClose();
                          onInspectKanji(k);
                        }}
                      >
                        <strong className="jp-text" style={{ fontSize: '1.2rem' }}>{k.c}</strong>
                        <span>{k.pt[0] || k.en[0]}</span>
                        <LevelBadge level={k.lvl} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {wordMatches.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 20, color: 'var(--aero-ink-muted)', fontWeight: 700 }}>
                    Nenhum resultado encontrado para &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  wordMatches.map((entry, idx) => {
                    const [w, r, pt, en, lvl, pos] = entry;
                    const srsId = `dict-${w}-${r}`;
                    const rec = srsMap[`vocab:${srsId}`];
                    return (
                      <div
                        key={`${w}-${r}-${idx}`}
                        className="aero-card"
                        style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                            <strong className="jp-text" style={{ fontSize: '1.22rem', color: '#053563' }}>{w}</strong>
                            <span className="jp-text" style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0077cc' }}>
                              {r}
                            </span>
                            {lvl && <LevelBadge level={lvl} />}
                            {pos && <span className="aero-badge badge-soft">{translatePos(pos)}</span>}
                          </div>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#092c4d' }}>
                            {pt || en}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                          <button
                            type="button"
                            className="aero-btn aero-btn-blue aero-btn-sm"
                            onClick={() => speakJapanese(r || w)}
                          >
                            <Volume2 size={13} />
                          </button>
                          <button
                            type="button"
                            className={`aero-btn aero-btn-sm ${rec ? 'aero-btn-aqua' : 'aero-btn-green'}`}
                            onClick={() => {
                              playBubbleClick();
                              onAddSrs({
                                kind: 'vocab',
                                id: srsId,
                                level: lvl || 'N3',
                                label: w,
                                sublabel: r,
                                meaning: pt || en,
                              });
                            }}
                          >
                            {rec ? <Check size={13} /> : <Plus size={13} />} SRS
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
