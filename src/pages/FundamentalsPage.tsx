import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, Compass, Hash, Layers, Sparkles, Volume2 } from 'lucide-react';
import {
  COUNTER_GUIDES,
  GODAN_TRAPS,
  KANA_DAKUTEN_ROWS,
  KANA_ROWS,
  KEIGO_GUIDE,
  PARTICLE_GUIDES,
} from '../data/fundamentals';
import { conjugateWord, detectWordClass, type WordClass } from '../lib/conjugator';
import { loadAllN5N3Vocab } from '../lib/dataLoader';
import { playBubbleClick, speakJapanese } from '../lib/audio';
import { FuriganaText } from '../lib/furigana';
import { LevelBadge } from '../components/MasteryMeter';
import type { NavSection, VocabItem } from '../types';

interface FundamentalsPageProps {
  showFurigana: boolean;
  onNavigate: (section: NavSection, quizPreset?: { mode?: string }) => void;
}

type FundTab = 'roteiro' | 'kanas' | 'particulas' | 'conjugador' | 'contadores';

const SAMPLE_VERBS: { w: string; r: string; pt: string; cls: WordClass }[] = [
  { w: '食べる', r: 'たべる', pt: 'comer', cls: 'v1' },
  { w: '見る', r: 'みる', pt: 'ver / assistir', cls: 'v1' },
  { w: '飲む', r: 'のむ', pt: 'beber', cls: 'v5' },
  { w: '行く', r: 'いく', pt: 'ir (exceção て!)', cls: 'v5' },
  { w: '書く', r: 'かく', pt: 'escrever', cls: 'v5' },
  { w: '話す', r: 'はなす', pt: 'falar', cls: 'v5' },
  { w: '帰る', r: 'かえる', pt: 'voltar (Godan!)', cls: 'v5' },
  { w: '勉強する', r: 'べんきょうする', pt: 'estudar', cls: 'vs' },
  { w: '来る', r: 'くる', pt: 'vir (irregular)', cls: 'vk' },
  { w: '高い', r: 'たかい', pt: 'alto / caro', cls: 'adj-i' },
  { w: 'いい', r: 'いい', pt: 'bom (irregular)', cls: 'adj-i' },
  { w: '静か', r: 'しずか', pt: 'silencioso', cls: 'adj-na' },
];

export const FundamentalsPage: React.FC<FundamentalsPageProps> = ({ showFurigana, onNavigate }) => {
  const [tab, setTab] = useState<FundTab>('roteiro');
  const [kanaMode, setKanaMode] = useState<'both' | 'hira' | 'kata'>('both');
  const [selectedWord, setSelectedWord] = useState<{ w: string; r: string; pt: string; cls: WordClass }>(
    SAMPLE_VERBS[0]
  );
  const [vocabPool, setVocabPool] = useState<VocabItem[]>([]);
  const [conjSearch, setConjSearch] = useState('');

  useEffect(() => {
    if (tab === 'conjugador' && vocabPool.length === 0) {
      loadAllN5N3Vocab().then(setVocabPool).catch(() => {});
    }
  }, [tab, vocabPool.length]);

  const conjugatableMatches = useMemo(() => {
    const q = conjSearch.trim().toLowerCase();
    if (!q) return [];
    const results: { w: string; r: string; pt: string; cls: WordClass; lvl: string }[] = [];
    for (const v of vocabPool) {
      const cls = detectWordClass(v.pos, v.w, v.r);
      if (!cls) continue;
      if (
        v.w.includes(q) ||
        v.r.includes(q) ||
        v.rm.toLowerCase().includes(q) ||
        v.pt.some((p) => p.toLowerCase().includes(q))
      ) {
        results.push({
          w: v.w,
          r: v.r,
          pt: (v.pt[0] || v.en[0] || '').slice(0, 40),
          cls,
          lvl: v.lvl,
        });
        if (results.length >= 16) break;
      }
    }
    return results;
  }, [conjSearch, vocabPool]);

  const forms = useMemo(
    () => conjugateWord(selectedWord.w, selectedWord.r, selectedWord.cls),
    [selectedWord]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Compass size={19} color="#0077cc" />
            Fundamentos do Japonês — Explicado Passo a Passo em Português
          </div>
          <div className="aero-tabs">
            {(
              [
                ['roteiro', 'Estrutura & Roteiro'],
                ['kanas', 'Kanas Falados'],
                ['particulas', 'Mestre das Partículas'],
                ['conjugador', 'Verbos & Conjugator'],
                ['contadores', 'Contadores & Keigo'],
              ] as [FundTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`aero-tab ${tab === id ? 'active' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setTab(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="aero-window-body">
          {/* TAB 1: ROTEIRO & ESTRUTURA */}
          {tab === 'roteiro' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="aero-card" style={{ background: 'linear-gradient(135deg, rgba(224,247,255,0.92), rgba(226,255,235,0.88))' }}>
                <h2 style={{ margin: '0 0 8px', color: '#053969', fontSize: '1.22rem' }}>
                  Já sabe Kanas, alguns Kanjis e Partículas? Veja exatamente como evoluir até o N3!
                </h2>
                <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--aero-ink-soft)' }}>
                  Você já passou da primeira grande barreira do japonês! Agora o segredo para sair do básico e alcançar o <strong>JLPT N3</strong> (onde você consegue ler mangás, jogar em japonês e entender diálogos cotidianos) é entender a <strong>lógica modular da frase japonesa</strong> e acumular vocabulário + kanjis em contexto com repetição espaçada (SRS).
                </p>
              </div>

              <div className="grid-2">
                <div className="aero-card">
                  <h3 style={{ margin: '0 0 8px', color: '#0066b3', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Layers size={17} /> 1. A Regra de Ouro da Frase: S-O-V + Partículas
                  </h3>
                  <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--aero-ink-soft)' }}>
                    No português dizemos <em>&ldquo;Eu <strong>como</strong> sushi no restaurante&rdquo;</em> (o verbo fica no meio). No japonês, o <strong>VERBO fica SEMPRE NO FINAL</strong>, e cada bloco carrega sua etiqueta (a partícula) logo <strong>depois</strong> da palavra:
                  </p>
                  <div
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: 'rgba(218, 244, 255, 0.72)',
                      border: '1px solid rgba(0, 148, 224, 0.3)',
                      marginBottom: 10,
                    }}
                  >
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, lineHeight: 2 }}>
                      <FuriganaText
                        text="{私|わたし}は [tópico] ・ レストランで [local] ・ すしを [objeto] ・ {食|た}べます [verbo]。"
                        showFurigana={showFurigana}
                      />
                    </div>
                    <button
                      type="button"
                      className="aero-btn aero-btn-glass aero-btn-sm"
                      style={{ marginTop: 6 }}
                      onClick={() => speakJapanese('私はレストランですしを食べます。')}
                    >
                      <Volume2 size={14} /> Ouvir frase natural
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--aero-ink-muted)' }}>
                    <strong>Dica vital:</strong> porque a partícula já diz a função da palavra, o sujeito (私は) é frequentemente omitido quando óbvio pelo contexto!
                  </p>
                </div>

                <div className="aero-card">
                  <h3 style={{ margin: '0 0 8px', color: '#15803d', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <BookMarked size={17} /> 2. Os 3 Sistemas de Escrita Trabalhando Juntos
                  </h3>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', lineHeight: 1.7, color: 'var(--aero-ink-soft)' }}>
                    <li>
                      <strong>Hiragana (ひらがな):</strong> a &ldquo;cola gramatical&rdquo; — partículas (は, を, に), terminações de verbos (<em>okurigana</em>: 食<strong>べる</strong>, 食<strong>べた</strong>) e palavras nativas.
                    </li>
                    <li>
                      <strong>Katakana (カタカナ):</strong> palavras estrangeiras (コーヒー, パソコン), onomatopeias, nomes estrangeiros e ênfase visual.
                    </li>
                    <li>
                      <strong>Kanji (漢字):</strong> carrega o <em>significado</em> central! Como japonês não usa espaços entre palavras, os kanjis deixam a leitura MUITO mais rápida. Aprenda kanjis junto com <strong>palavras reais</strong> (ex: 学 + 生 = 学生 estudante), não só leituras isoladas!
                    </li>
                  </ul>
                </div>
              </div>

              <div className="aero-card">
                <h3 style={{ margin: '0 0 10px', color: '#053c6e', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={17} color="#0095e8" /> 3. Rotina Recomendada Neste App (20–30 min/dia)
                </h3>
                <div className="grid-4">
                  <div style={{ padding: 12, borderRadius: 12, background: 'rgba(224,255,232,0.7)' }}>
                    <strong>Passo 1 (5 min)</strong>
                    <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--aero-ink-soft)' }}>
                      Faça suas revisões pendentes na aba <strong>Testes Renshuu</strong> (mantém sua memória fresca!).
                    </p>
                  </div>
                  <div style={{ padding: 12, borderRadius: 12, background: 'rgba(218,244,255,0.7)' }}>
                    <strong>Passo 2 (10 min)</strong>
                    <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--aero-ink-soft)' }}>
                      Abra <strong>N5 → N4 → N3</strong>: aprenda 5–10 palavras novas, 2–3 kanjis (desenhando no pad!) e 1 ponto gramatical.
                    </p>
                  </div>
                  <div style={{ padding: 12, borderRadius: 12, background: 'rgba(232,240,255,0.7)' }}>
                    <strong>Passo 3 (5 min)</strong>
                    <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--aero-ink-soft)' }}>
                      Vá ao <strong>Estúdio de Audição</strong>: faça 10 questões de ouvido ou 5 min de Shadowing repetindo em voz alta!
                    </p>
                  </div>
                  <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255,248,220,0.75)' }}>
                    <strong>Passo 4 (5 min)</strong>
                    <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--aero-ink-soft)' }}>
                      Leia um texto em <strong>Leituras</strong> primeiro <em>sem</em> tradução e depois ligue o furigana para conferir!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KANAS FALADOS */}
          {tab === 'kanas' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--aero-ink-soft)', fontWeight: 700 }}>
                  Clique em qualquer caractere para ouvir a pronúncia nativa e ver dicas especiais!
                </p>
                <div className="aero-tabs">
                  <button type="button" className={`aero-tab ${kanaMode === 'both' ? 'active' : ''}`} onClick={() => setKanaMode('both')}>
                    Ambos (あ / ア)
                  </button>
                  <button type="button" className={`aero-tab ${kanaMode === 'hira' ? 'active' : ''}`} onClick={() => setKanaMode('hira')}>
                    Só Hiragana
                  </button>
                  <button type="button" className={`aero-tab ${kanaMode === 'kata' ? 'active' : ''}`} onClick={() => setKanaMode('kata')}>
                    Só Katakana
                  </button>
                </div>
              </div>

              <div className="aero-card" style={{ overflowX: 'auto' }}>
                <h3 style={{ margin: '0 0 10px', color: '#053969' }}>46 Kanas Básicos (Gojūon)</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 480 }}>
                  {KANA_ROWS.map((row) => (
                    <div key={row.label} style={{ display: 'grid', gridTemplateColumns: '92px repeat(5, 1fr)', gap: 6, alignItems: 'center' }}>
                      <div style={{ fontSize: '0.76rem', fontWeight: 900, color: 'var(--aero-ink-muted)' }}>{row.label}</div>
                      {row.items.map((item, idx) =>
                        item ? (
                          <button
                            key={idx}
                            type="button"
                            className="aero-card interactive"
                            style={{ padding: '8px 6px', textAlign: 'center' }}
                            title={item.tip || `Ouvir ${item.romaji}`}
                            onClick={() => speakJapanese(item.hira)}
                          >
                            <div className="jp-text" style={{ fontSize: '1.35rem', fontWeight: 900, color: '#053869' }}>
                              {kanaMode === 'both'
                                ? `${item.hira} / ${item.kata}`
                                : kanaMode === 'hira'
                                  ? item.hira
                                  : item.kata}
                            </div>
                            <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#0077cc' }}>{item.romaji}</div>
                            {item.tip && (
                              <div style={{ fontSize: '0.65rem', color: '#15803d', marginTop: 2, lineHeight: 1.2 }}>
                                {item.tip}
                              </div>
                            )}
                          </button>
                        ) : (
                          <div key={idx} />
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="aero-card" style={{ overflowX: 'auto' }}>
                <h3 style={{ margin: '0 0 10px', color: '#053969' }}>Dakuten (゛) &amp; Handakuten (゜) — Sons Sonoros</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 480 }}>
                  {KANA_DAKUTEN_ROWS.map((row) => (
                    <div key={row.label} style={{ display: 'grid', gridTemplateColumns: '92px repeat(5, 1fr)', gap: 6, alignItems: 'center' }}>
                      <div style={{ fontSize: '0.76rem', fontWeight: 900, color: 'var(--aero-ink-muted)' }}>{row.label}</div>
                      {row.items.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="aero-card interactive"
                          style={{ padding: '8px 6px', textAlign: 'center' }}
                          onClick={() => speakJapanese(item.hira)}
                        >
                          <div className="jp-text" style={{ fontSize: '1.3rem', fontWeight: 900, color: '#053869' }}>
                            {kanaMode === 'both' ? `${item.hira} / ${item.kata}` : kanaMode === 'hira' ? item.hira : item.kata}
                          </div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0077cc' }}>{item.romaji}</div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid-3">
                <div className="aero-card">
                  <strong style={{ color: '#0066b3' }}>Pequeno っ / ッ (Sokuon — Pausa Dupla)</strong>
                  <p style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)', marginTop: 6 }}>
                    Dobra a consoante seguinte criando uma pequena pausa rítmica! Muda totalmente o sentido: <strong>きて</strong> (kite = venha) vs <strong>きって</strong> (kitte = selo postal).
                  </p>
                  <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={() => speakJapanese('きて。きって。')}>
                    <Volume2 size={13} /> Comparar きて vs きって
                  </button>
                </div>
                <div className="aero-card">
                  <strong style={{ color: '#15803d' }}>Vogais Longas (ー / おう / えい)</strong>
                  <p style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)', marginTop: 6 }}>
                    Estender a vogal por 2 tempos muda o significado: <strong>おばさん</strong> (tia) vs <strong>おばあさん</strong> (avó); <strong>おじさん</strong> (tio) vs <strong>おじいさん</strong> (avô).
                  </p>
                  <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={() => speakJapanese('おばさん。おばあさん。')}>
                    <Volume2 size={13} /> Comparar おばさん vs おばあさん
                  </button>
                </div>
                <div className="aero-card">
                  <strong style={{ color: '#b45309' }}>Combinações Yōon (ゃ / ゅ / ょ)</strong>
                  <p style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)', marginTop: 6 }}>
                    Quando pequeno após coluna I, funde em 1 única sílaba: き + ょ = <strong>きょ (kyo)</strong>, し + ゃ = <strong>しゃ (sha)</strong>, ち + ゅ = <strong>ちゅ (chu)</strong>.
                  </p>
                  <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={() => speakJapanese('とうきょう。しゃしん。じゅぎょう。')}>
                    <Volume2 size={13} /> Ouvir 東京・写真・授業
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MESTRE DAS PARTÍCULAS */}
          {tab === 'particulas' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--aero-ink-soft)', fontWeight: 700 }}>
                  Todas as partículas essenciais de N5 a N3 explicadas com comparações diretas e exemplos falados!
                </p>
                <button
                  type="button"
                  className="aero-btn aero-btn-green aero-btn-sm"
                  onClick={() => {
                    playBubbleClick();
                    onNavigate('renshuu', { mode: 'particles' });
                  }}
                >
                  Praticar Quiz de Partículas Agora
                </button>
              </div>

              <div className="grid-2">
                {PARTICLE_GUIDES.map((p) => (
                  <div key={p.particle} className="aero-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                        <span className="jp-text" style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0062ad' }}>
                          {p.particle}
                        </span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                          ({p.reading})
                        </span>
                      </div>
                      <LevelBadge level={p.level} />
                    </div>
                    <div style={{ fontWeight: 900, fontSize: '0.96rem', color: '#073560' }}>{p.role}</div>
                    <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--aero-ink-soft)', lineHeight: 1.55 }}>
                      {p.explanation}
                    </p>
                    <div
                      style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: 'rgba(255, 247, 214, 0.85)',
                        border: '1px solid rgba(245, 158, 11, 0.45)',
                        fontSize: '0.8rem',
                        color: '#78350f',
                        fontWeight: 700,
                      }}
                    >
                      Atenção: {p.watchOut}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {p.examples.map((ex, i) => (
                        <div
                          key={i}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 10,
                            background: 'rgba(222, 245, 255, 0.6)',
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
                            <div style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>{ex.pt}</div>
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
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: VERBOS, ADJETIVOS & CONJUGADOR INTERATIVO */}
          {tab === 'conjugador' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-3">
                <div className="aero-card">
                  <strong style={{ color: '#0066b3' }}>Grupo 1: Godan (Verbos -u)</strong>
                  <p style={{ fontSize: '0.83rem', color: 'var(--aero-ink-soft)', margin: '6px 0 0', lineHeight: 1.5 }}>
                    Terminam em う, く, ぐ, す, つ, ぬ, ぶ, む ou る (quando a vogal anterior é a/u/o). Mudam a última sílaba entre as 5 vogais (a-i-u-e-o)!
                  </p>
                </div>
                <div className="aero-card">
                  <strong style={{ color: '#15803d' }}>Grupo 2: Ichidan (Verbos -ru)</strong>
                  <p style={{ fontSize: '0.83rem', color: 'var(--aero-ink-soft)', margin: '6px 0 0', lineHeight: 1.5 }}>
                    Terminam em <strong>-iru</strong> ou <strong>-eru</strong> (ex: 食べる, 見る, 起きる). Super fáceis: basta cortar o る final e colar ます, ない, て, た, られる!
                  </p>
                </div>
                <div className="aero-card">
                  <strong style={{ color: '#b45309' }}>Grupo 3: Apenas 2 Irregulares!</strong>
                  <p style={{ fontSize: '0.83rem', color: 'var(--aero-ink-soft)', margin: '6px 0 0', lineHeight: 1.5 }}>
                    Ótima notícia para quem fala português: o japonês só tem <strong>する</strong> (fazer) e <strong>来る</strong> (vir) como verbos realmente irregulares!
                  </p>
                </div>
              </div>

              {/* Interactive Conjugator Studio */}
              <div className="aero-card" style={{ background: 'rgba(235, 250, 255, 0.9)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                  <div>
                    <h3 style={{ margin: 0, color: '#053969' }}>
                      Conjugator Interativo ao Vivo (Qualquer Verbo ou Adjetivo N5–N3!)
                    </h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--aero-ink-muted)' }}>
                      Clique em um exemplo abaixo ou pesquise entre centenas de verbos e adjetivos reais do banco de dados:
                    </div>
                  </div>
                  <button
                    type="button"
                    className="aero-btn aero-btn-green aero-btn-sm"
                    onClick={() => onNavigate('renshuu', { mode: 'conjugation' })}
                  >
                    Treinar Conjugação no Quiz
                  </button>
                </div>

                <div style={{ marginBottom: 10 }}>
                  <input
                    className="aero-input"
                    placeholder="Buscar verbo ou adjetivo em PT, Romaji, Kana ou Kanji (ex: beber, taberu, 走る, 暑い)..."
                    value={conjSearch}
                    onChange={(e) => setConjSearch(e.target.value)}
                  />
                  {conjugatableMatches.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      {conjugatableMatches.map((m, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="aero-btn aero-btn-glass aero-btn-sm"
                          onClick={() => {
                            playBubbleClick();
                            setSelectedWord(m);
                            setConjSearch('');
                          }}
                        >
                          <span className="jp-text">{m.w}</span> ({m.pt})
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                  {SAMPLE_VERBS.map((sv) => (
                    <button
                      key={sv.w}
                      type="button"
                      className={`aero-btn aero-btn-sm ${selectedWord.w === sv.w ? 'aero-btn-blue' : 'aero-btn-glass'}`}
                      onClick={() => {
                        playBubbleClick();
                        setSelectedWord(sv);
                      }}
                    >
                      <span className="jp-text">{sv.w}</span> — {sv.pt}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
                  <span className="jp-text" style={{ fontSize: '2rem', fontWeight: 900, color: '#053563' }}>
                    {selectedWord.w}
                  </span>
                  <span className="jp-text" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0077cc' }}>
                    ({selectedWord.r})
                  </span>
                  <span style={{ fontWeight: 800, color: '#15803d' }}>— {selectedWord.pt}</span>
                  <button
                    type="button"
                    className="aero-btn aero-btn-aqua aero-btn-sm"
                    onClick={() => speakJapanese(selectedWord.r)}
                  >
                    <Volume2 size={14} /> Ouvir Base
                  </button>
                </div>

                <div className="grid-3">
                  {forms.map((f) => (
                    <div key={f.id} className="aero-card" style={{ padding: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontSize: '0.76rem', fontWeight: 900, color: '#074478' }}>{f.namePt}</span>
                        <LevelBadge level={f.level} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <div>
                          <div className="jp-text" style={{ fontSize: '1.25rem', fontWeight: 900, color: '#053563' }}>
                            {f.japanese}
                          </div>
                          <div className="jp-text" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0077cc' }}>
                            {f.reading}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="aero-btn aero-btn-glass aero-btn-sm"
                          onClick={() => speakJapanese(f.reading)}
                        >
                          <Volume2 size={13} />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--aero-ink-muted)', marginTop: 6, lineHeight: 1.4 }}>
                        {f.explanationPt}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Godan Traps */}
              <div className="aero-card">
                <h3 style={{ margin: '0 0 8px', color: '#b45309' }}>
                  Pegadinhas Clássicas: Parecem Ichidan (-eru/-iru), mas são GODAN!
                </h3>
                <div className="grid-4">
                  {GODAN_TRAPS.map((t) => (
                    <div key={t.w} className="aero-card" style={{ padding: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong className="jp-text" style={{ fontSize: '1.15rem' }}>{t.w}</strong>
                        <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={() => speakJapanese(t.r)}>
                          <Volume2 size={12} />
                        </button>
                      </div>
                      <div className="jp-text" style={{ fontSize: '0.8rem', color: '#0077cc' }}>{t.r} — {t.pt}</div>
                      <div className="jp-text" style={{ fontSize: '0.78rem', fontWeight: 800, color: '#15803d', marginTop: 4 }}>
                        {t.masu} / {t.te}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CONTADORES & KEIGO */}
          {tab === 'contadores' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h3 style={{ margin: 0, color: '#053969', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Hash size={18} color="#0077cc" /> Contadores Japoneses Essenciais (Dourado = Leitura Irregular!)
              </h3>
              <div className="grid-2">
                {COUNTER_GUIDES.map((c) => (
                  <div key={c.counter} className="aero-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div>
                        <span className="jp-text" style={{ fontSize: '1.3rem', fontWeight: 900, color: '#053969' }}>
                          {c.counter}
                        </span>{' '}
                        <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>
                          ({c.reading})
                        </span>
                      </div>
                      <LevelBadge level={c.level} />
                    </div>
                    <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--aero-ink-soft)' }}>
                      {c.useFor}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {c.samples.map((s, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className="aero-btn aero-btn-glass aero-btn-sm"
                          style={
                            s.irregular
                              ? { background: 'linear-gradient(180deg, #fef9c3, #fde68a)', borderColor: '#f59e0b' }
                              : undefined
                          }
                          onClick={() => speakJapanese(s.r)}
                        >
                          <strong>{s.n}:</strong> <span className="jp-text">{s.ja}</span> ({s.r})
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="aero-card">
                <h3 style={{ margin: '0 0 10px', color: '#053969' }}>
                  Guia Rápido de Keigo (Linguagem Honorífica — N4 &amp; N3)
                </h3>
                <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--aero-ink-soft)' }}>
                  <strong>Sonkeigo (尊敬語)</strong> eleva as ações de outra pessoa (clientes, professores, chefes).{' '}
                  <strong>Kenjōgo (謙譲語)</strong> humildemente abaixa as suas próprias ações em sinal de respeito.
                </p>
                <div className="grid-2">
                  {KEIGO_GUIDE.map((k) => (
                    <div key={k.plain} className="aero-card" style={{ padding: 12 }}>
                      <div style={{ fontWeight: 900, color: '#053563', marginBottom: 4 }}>
                        <span className="jp-text">{k.plain}</span> — {k.meaning}
                      </div>
                      <div style={{ fontSize: '0.84rem', marginBottom: 3 }}>
                        <span className="aero-badge badge-n4">Sonkeigo</span>{' '}
                        <span className="jp-text" style={{ fontWeight: 800 }}>{k.sonkeigo}</span>
                      </div>
                      <div style={{ fontSize: '0.84rem', marginBottom: 6 }}>
                        <span className="aero-badge badge-n5">Kenjōgo</span>{' '}
                        <span className="jp-text" style={{ fontWeight: 800 }}>{k.kenjougo}</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--aero-ink-muted)' }}>{k.tip}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
