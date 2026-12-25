import React, { useEffect, useMemo, useState } from 'react';
import { BookA, Check, ChevronDown, ChevronUp, Plus, Search, Sparkles, Volume2, X } from 'lucide-react';
import * as wanakana from 'wanakana';
import type { DictionaryTuple, KanjiItem, SrsItemKind, SrsRecord } from '../types';
import { loadDictionary, loadKanjiAll, translatePos } from '../lib/dataLoader';
import { conjugateWord, detectWordClass } from '../lib/conjugator';
import { playBubbleClick, speakJapanese } from '../lib/audio';
import { LevelBadge, MasteryPips } from '../components/MasteryMeter';

interface DictionaryPageProps {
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

const SAMPLE_SEARCHES = ['água', 'comer', 'taberu', 'gakkou', 'obrigado', '時間', '猫'];

const POPULAR_RADICALS = [
  { r: '氵', name: 'Água' },
  { r: '木', name: 'Árvore' },
  { r: '日', name: 'Sol/Dia' },
  { r: '月', name: 'Lua/Carne' },
  { r: '口', name: 'Boca' },
  { r: '亻', name: 'Pessoa' },
  { r: '女', name: 'Mulher' },
  { r: '言', name: 'Fala' },
  { r: '心', name: 'Coração' },
  { r: '忄', name: 'Emoção' },
  { r: '扌', name: 'Mão' },
  { r: '火', name: 'Fogo' },
  { r: '土', name: 'Terra' },
  { r: '金', name: 'Metal' },
  { r: '糸', name: 'Fio' },
  { r: '艹', name: 'Planta' },
  { r: '⻌', name: 'Caminho' },
  { r: '宀', name: 'Teto' },
  { r: '門', name: 'Portão' },
  { r: '目', name: 'Olho' },
  { r: '食', name: 'Comida' },
  { r: '雨', name: 'Chuva' },
];

export const DictionaryPage: React.FC<DictionaryPageProps> = ({
  srsMap,
  onAddSrs,
  onInspectKanji,
}) => {
  const [tab, setTab] = useState<'words' | 'kanji'>('words');
  const [dict, setDict] = useState<DictionaryTuple[]>([]);
  const [kanjis, setKanjis] = useState<KanjiItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [lvlFilter, setLvlFilter] = useState<string>('ALL');
  const [selectedRadicals, setSelectedRadicals] = useState<string[]>([]);
  const [strokeFilter, setStrokeFilter] = useState<string>('');
  const [expandedConjKey, setExpandedConjKey] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([loadDictionary(), loadKanjiAll()])
      .then(([d, k]) => {
        setDict(d);
        setKanjis(k);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const wordResults = useMemo(() => {
    const raw = query.trim();
    const qLower = raw.toLowerCase();
    const asHira = /^[a-zA-Z\s'-]+$/.test(raw) ? wanakana.toHiragana(qLower) : '';
    const asKata = /^[a-zA-Z\s'-]+$/.test(raw) ? wanakana.toKatakana(qLower) : '';

    const exact: DictionaryTuple[] = [];
    const partial: DictionaryTuple[] = [];

    for (const entry of dict) {
      const [w, r, pt, en, lvl] = entry;
      if (lvlFilter !== 'ALL') {
        if (lvlFilter === 'COMMON' && lvl !== '') continue;
        if (lvlFilter !== 'COMMON' && lvl !== lvlFilter) continue;
      }

      if (!raw) {
        partial.push(entry);
        if (partial.length >= 60) break;
        continue;
      }

      const ptL = pt.toLowerCase();
      const enL = en.toLowerCase();
      const isExact =
        w === raw ||
        r === raw ||
        (asHira && (r === asHira || w === asHira)) ||
        (asKata && (w === asKata || r === asKata)) ||
        ptL === qLower;

      if (isExact) {
        exact.push(entry);
      } else if (
        w.includes(raw) ||
        r.includes(raw) ||
        (asHira && (r.includes(asHira) || w.includes(asHira))) ||
        (asKata && (w.includes(asKata) || r.includes(asKata))) ||
        ptL.includes(qLower) ||
        enL.includes(qLower)
      ) {
        if (partial.length < 80) partial.push(entry);
      }
      if (exact.length + partial.length >= 120) break;
    }

    return [...exact, ...partial].slice(0, 80);
  }, [dict, query, lvlFilter]);

  const kanjiResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const strokesNum = strokeFilter ? Number(strokeFilter) : null;
    return kanjis
      .filter((k) => {
        if (lvlFilter !== 'ALL' && lvlFilter !== 'COMMON' && k.lvl !== lvlFilter) return false;
        if (strokesNum && k.s !== strokesNum) return false;
        if (selectedRadicals.length > 0) {
          for (const rad of selectedRadicals) {
            const matchPart =
              k.parts.includes(rad) ||
              k.rad === rad ||
              (rad === '⻌' && (k.parts.includes('込') || k.parts.includes('⻌') || k.parts.includes('辶'))) ||
              (rad === '氵' && (k.parts.includes('汁') || k.parts.includes('氵'))) ||
              (rad === '亻' && (k.parts.includes('化') || k.parts.includes('亻'))) ||
              (rad === '扌' && (k.parts.includes('扎') || k.parts.includes('扌'))) ||
              (rad === '忄' && (k.parts.includes('忙') || k.parts.includes('忄'))) ||
              (rad === '艹' && (k.parts.includes('艾') || k.parts.includes('艹')));
            if (!matchPart) return false;
          }
        }
        if (!q) return true;
        return (
          k.c.includes(q) ||
          k.pt.some((p) => p.toLowerCase().includes(q)) ||
          k.en.some((e) => e.toLowerCase().includes(q)) ||
          k.on.some((o) => o.toLowerCase().includes(q)) ||
          k.kun.some((ku) => ku.toLowerCase().includes(q))
        );
      })
      .slice(0, 120);
  }, [kanjis, query, lvlFilter, selectedRadicals, strokeFilter]);

  const toggleRadical = (r: string) => {
    playBubbleClick();
    setSelectedRadicals((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
    );
  };

  const kanjiMap = useMemo(() => {
    const m = new Map<string, KanjiItem>();
    for (const k of kanjis) m.set(k.c, k);
    return m;
  }, [kanjis]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <BookA size={19} color="#0077cc" />
            Dicionário Japonês Completo (22.308 Palavras JP↔PT + 2.383 Kanjis)
          </div>
          <div className="aero-tabs">
            <button
              type="button"
              className={`aero-tab ${tab === 'words' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                setTab('words');
              }}
            >
              Palavras ({dict.length.toLocaleString('pt-BR')})
            </button>
            <button
              type="button"
              className={`aero-tab ${tab === 'kanji' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                setTab('kanji');
              }}
            >
              <Sparkles size={14} /> Kanjis &amp; Radicais ({kanjis.length.toLocaleString('pt-BR')})
            </button>
          </div>
        </div>

        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 320px' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#4b7091' }}
              />
              <input
                className="aero-input"
                style={{ paddingLeft: 38, fontSize: '1rem' }}
                placeholder={
                  tab === 'words'
                    ? 'Pesquise em Português ("água", "escola"), Romaji ("taberu", "neko"), Kana ou Kanji...'
                    : 'Pesquise Kanji por significado PT ("fogo", "tempo"), leitura ou escolha radicais abaixo...'
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    color: '#4b7091',
                  }}
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <select
              className="aero-select"
              style={{ width: 'auto' }}
              value={lvlFilter}
              onChange={(e) => setLvlFilter(e.target.value)}
            >
              <option value="ALL">Todos os níveis</option>
              <option value="N5">JLPT N5</option>
              <option value="N4">JLPT N4</option>
              <option value="N3">JLPT N3</option>
              <option value="N2">JLPT N2</option>
              <option value="N1">JLPT N1</option>
              {tab === 'words' && <option value="COMMON">Comuns (JMdict PT)</option>}
            </select>

            {tab === 'kanji' && (
              <input
                type="number"
                min={1}
                max={30}
                className="aero-input"
                style={{ width: 120 }}
                placeholder="Traços"
                value={strokeFilter}
                onChange={(e) => setStrokeFilter(e.target.value)}
              />
            )}
          </div>

          {/* Quick Clickable Search Suggestions */}
          {tab === 'words' && !query && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                Sugestões rápidas:
              </span>
              {SAMPLE_SEARCHES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  onClick={() => {
                    playBubbleClick();
                    setQuery(s);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Radical Picker for Kanji tab */}
          {tab === 'kanji' && (
            <div className="aero-card" style={{ padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 900, color: '#074478' }}>
                  BUSCA VISUAL POR RADICAIS / COMPONENTES (COMBINE VÁRIOS!):
                </span>
                {selectedRadicals.length > 0 && (
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass aero-btn-sm"
                    onClick={() => setSelectedRadicals([])}
                  >
                    Limpar Radicais ({selectedRadicals.length})
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {POPULAR_RADICALS.map((item) => {
                  const active = selectedRadicals.includes(item.r);
                  return (
                    <button
                      key={item.r}
                      type="button"
                      className={`aero-btn aero-btn-sm ${active ? 'aero-btn-blue' : 'aero-btn-glass'}`}
                      onClick={() => toggleRadical(item.r)}
                    >
                      <span className="jp-text" style={{ fontSize: '1.05rem' }}>{item.r}</span>
                      <span style={{ fontSize: '0.72rem' }}>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Results Area */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: 36, fontWeight: 800, color: '#05447a' }}>
              Indexando 22.308 palavras JP-PT e 2.383 kanjis...
            </div>
          ) : tab === 'words' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                Mostrando {wordResults.length} {wordResults.length === 1 ? 'resultado' : 'resultados'}{' '}
                {query ? `para "${query}"` : '(exemplos iniciais — digite para buscar entre 22.308 palavras!)'}
              </div>
              {wordResults.map((entry, idx) => {
                const [w, r, pt, en, lvl, pos] = entry;
                const rowKey = `${w}-${r}-${idx}`;
                const srsId = `dict-${w}-${r}`;
                const rec = srsMap[`vocab:${srsId}`];
                const charsInWord = Array.from(new Set([...w].filter((ch) => kanjiMap.has(ch))));
                const wordCls = detectWordClass(pos ? [pos] : [], w, r);
                const conjOpen = expandedConjKey === rowKey;
                const conjForms = conjOpen && wordCls ? conjugateWord(w, r, wordCls).slice(0, 6) : [];

                return (
                  <div key={rowKey} className="aero-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                      <div style={{ flex: '1 1 320px' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                          <span className="jp-text" style={{ fontSize: '1.5rem', fontWeight: 900, color: '#053563' }}>
                            {w}
                          </span>
                          <span className="jp-text" style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0077cc' }}>
                            {r}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: 'var(--aero-ink-muted)', fontWeight: 700 }}>
                            ({wanakana.toRomaji(r)})
                          </span>
                          {lvl && <LevelBadge level={lvl} />}
                          {pos && <span className="aero-badge badge-soft">{translatePos(pos)}</span>}
                        </div>
                        <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#092c4d', marginTop: 4 }}>
                          {pt || en}
                        </div>
                        {pt && en && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--aero-ink-muted)' }}>EN: {en}</div>
                        )}
                        {charsInWord.length > 0 && (
                          <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                            {charsInWord.map((ch) => (
                              <button
                                key={ch}
                                type="button"
                                className="aero-btn aero-btn-glass aero-btn-sm jp-text"
                                style={{ padding: '2px 8px' }}
                                onClick={() => {
                                  const k = kanjiMap.get(ch);
                                  if (k) onInspectKanji(k);
                                }}
                                title={`Inspecionar kanji ${ch}`}
                              >
                                {ch}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {wordCls && (
                          <button
                            type="button"
                            className="aero-btn aero-btn-glass aero-btn-sm"
                            onClick={() => {
                              playBubbleClick();
                              setExpandedConjKey(conjOpen ? null : rowKey);
                            }}
                          >
                            Conjugar {conjOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </button>
                        )}
                        <button
                          type="button"
                          className="aero-btn aero-btn-blue aero-btn-sm"
                          onClick={() => speakJapanese(r || w)}
                        >
                          <Volume2 size={14} /> Ouvir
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
                          {rec ? <Check size={14} /> : <Plus size={14} />} SRS
                        </button>
                      </div>
                    </div>

                    {conjOpen && conjForms.length > 0 && (
                      <div className="grid-3" style={{ gap: 8, paddingTop: 8, borderTop: '1px dashed rgba(0, 130, 200, 0.25)' }}>
                        {conjForms.map((cf) => (
                          <div
                            key={cf.id}
                            style={{
                              padding: '7px 10px',
                              borderRadius: 10,
                              background: 'rgba(224, 246, 255, 0.65)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <div>
                              <div style={{ fontSize: '0.7rem', fontWeight: 900, color: '#074478' }}>{cf.namePt}</div>
                              <div className="jp-text" style={{ fontSize: '0.96rem', fontWeight: 900 }}>{cf.japanese}</div>
                              <div className="jp-text" style={{ fontSize: '0.74rem', color: '#0077cc' }}>{cf.reading}</div>
                            </div>
                            <button
                              type="button"
                              className="aero-btn aero-btn-glass aero-btn-sm"
                              onClick={() => speakJapanese(cf.reading)}
                            >
                              <Volume2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-muted)', marginBottom: 10 }}>
                {kanjiResults.length} kanjis encontrados (clique para abrir radicais, leituras e Pad de Escrita!)
              </div>
              <div className="grid-kanji">
                {kanjiResults.map((k) => {
                  const rec = srsMap[`kanji:${k.c}`];
                  return (
                    <div
                      key={k.c}
                      className="aero-card interactive"
                      onClick={() => onInspectKanji(k)}
                      style={{ padding: 12, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
                    >
                      <LevelBadge level={k.lvl} />
                      <div className="jp-text" style={{ fontSize: '2.4rem', fontWeight: 900, lineHeight: 1.05, color: '#053563' }}>
                        {k.c}
                      </div>
                      <div style={{ fontSize: '0.76rem', fontWeight: 900, color: '#0c4a7a' }}>
                        {(k.pt[0] || k.en[0] || '').slice(0, 20)}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--aero-ink-muted)' }}>{k.s} traços</div>
                      <MasteryPips mastery={rec?.mastery || 0} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
