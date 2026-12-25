import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  Download,
  Flame,
  GraduationCap,
  Headphones,
  Library,
  Play,
  Sparkles,
  Target,
  Trophy,
  Upload,
} from 'lucide-react';
import type { DatasetMeta, JlptLevel, NavSection, SrsRecord, StudySchedule, StudyStats } from '../types';
import { exportAllProgress, getDueItems, getMascotRank, importAllProgress } from '../lib/srs';
import { playBubbleClick } from '../lib/audio';
import { LevelBadge, MasteryTube } from '../components/MasteryMeter';

interface HomePageProps {
  meta: DatasetMeta | null;
  srsMap: Record<string, SrsRecord>;
  stats: StudyStats;
  schedules: StudySchedule[];
  onToggleSchedule: (id: string) => void;
  onNavigate: (section: NavSection, quizPreset?: { level?: JlptLevel; mode?: string }) => void;
  onReloadStorage: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  meta,
  srsMap,
  stats,
  schedules,
  onToggleSchedule,
  onNavigate,
  onReloadStorage,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMsg, setBackupMsg] = useState<string>('');

  const mascot = getMascotRank(stats.xp);
  const dueAll = getDueItems(srsMap);
  const allSrs = Object.values(srsMap);
  const masteredCount = allSrs.filter((r) => r.mastery >= 7).length;
  const accuracy =
    stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 100;
  const dailyPct = Math.min(100, Math.round((stats.todayCount / Math.max(1, stats.dailyGoal)) * 100));

  const levelMasteryPct = (lvl: JlptLevel) => {
    const studied = allSrs.filter((r) => r.level === lvl);
    if (!meta || studied.length === 0) return 0;
    const totalPool =
      lvl === 'N5'
        ? meta.counts.vocabN5 + meta.counts.kanjiN5 + meta.counts.grammarN5
        : lvl === 'N4'
          ? meta.counts.vocabN4 + meta.counts.kanjiN4 + meta.counts.grammarN4
          : meta.counts.vocabN3 + meta.counts.kanjiN3 + meta.counts.grammarN3;
    const avg = studied.reduce((acc, s) => acc + s.mastery / 10, 0);
    return Math.min(100, Math.round((avg / Math.max(1, totalPool)) * 100));
  };

  const handleExport = () => {
    playBubbleClick();
    const blob = new Blob([exportAllProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aeronihongo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Backup salvo em arquivo JSON!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importAllProgress(String(reader.result || ''));
      if (ok) {
        onReloadStorage();
        setBackupMsg('Progresso restaurado com sucesso!');
      } else {
        setBackupMsg('Arquivo de backup inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Hero Aero Glass Window with Mizuki Mascot */}
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <span className="aero-orb-dots">
              <span className="aero-orb-dot green" />
              <span className="aero-orb-dot cyan" />
              <span className="aero-orb-dot blue" />
            </span>
            Bem-vindo ao AeroNihongo — Estúdio Frutiger Aero de Japonês (N5 → N3)
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="aero-badge badge-n5">
              <Flame size={12} /> {stats.streak} {stats.streak === 1 ? 'dia' : 'dias'} de ofensiva
            </span>
            <span className="aero-badge badge-n4">
              <Trophy size={12} /> {stats.xp} XP
            </span>
          </div>
        </div>

        <div className="aero-window-body">
          <div style={{ display: 'flex', gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Mizuki Orb Companion */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                flex: '1 1 360px',
              }}
            >
              <div
                style={{
                  width: 108,
                  height: 108,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '3px solid rgba(255,255,255,0.98)',
                  boxShadow:
                    '0 10px 26px rgba(0, 140, 224, 0.35), inset 0 2px 6px rgba(255,255,255,0.9)',
                  flexShrink: 0,
                  background: 'radial-gradient(circle at 30% 25%, #e6fbff, #38bdf8)',
                }}
              >
                <img
                  src="./images/mizuki-mascot.jpg"
                  alt="Mizuki, mascote Frutiger Aero"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '1.35rem', fontWeight: 900, color: '#063563' }}>
                    Mizuki — Nv. {mascot.level}
                  </span>
                  <span className="aero-badge badge-n4">
                    {mascot.titlePt} (<span className="jp-text">{mascot.titleJa}</span>)
                  </span>
                </div>
                <p style={{ margin: '6px 0 10px', fontSize: '0.94rem', color: 'var(--aero-ink-soft)', fontWeight: 600 }}>
                  &ldquo;{mascot.messagePt}&rdquo;
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 800, color: 'var(--aero-ink-muted)', marginBottom: 4 }}>
                  <span>Evolução de Mizuki</span>
                  <span>{stats.xp} / {mascot.nextXp} XP</span>
                </div>
                <MasteryTube pct={mascot.progressPct} variant="blue" height={12} />
              </div>
            </div>

            {/* Daily Goal & Quick Start Actions */}
            <div
              className="aero-card"
              style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 900, fontSize: '0.92rem', color: '#073c6d', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Target size={16} color="#0095e8" /> Meta Diária de Exercícios
                </span>
                <span style={{ fontWeight: 900, color: '#15803d', fontSize: '0.9rem' }}>
                  {stats.todayCount} / {stats.dailyGoal}
                </span>
              </div>
              <MasteryTube pct={dailyPct} variant="green" height={14} />

              <div className="grid-3" style={{ gap: 8, marginTop: 2 }}>
                <div style={{ textAlign: 'center', padding: 6, borderRadius: 10, background: 'rgba(220,245,255,0.6)' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#006bb8' }}>{dueAll.length}</div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>Revisões SRS</div>
                </div>
                <div style={{ textAlign: 'center', padding: 6, borderRadius: 10, background: 'rgba(220,255,232,0.6)' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#15803d' }}>{masteredCount}</div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>Dominados</div>
                </div>
                <div style={{ textAlign: 'center', padding: 6, borderRadius: 10, background: 'rgba(255,248,220,0.7)' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#b45309' }}>{accuracy}%</div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--aero-ink-muted)' }}>Precisão</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                <button
                  type="button"
                  className="aero-btn aero-btn-green"
                  style={{ flex: 1 }}
                  onClick={() => {
                    playBubbleClick();
                    onNavigate('renshuu');
                  }}
                >
                  <Play size={16} /> Treinar Estilo Renshuu
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-aqua"
                  onClick={() => {
                    playBubbleClick();
                    onNavigate('audicao');
                  }}
                >
                  <Headphones size={16} /> Audição
                </button>
              </div>
            </div>
          </div>

          {/* Massive Dataset Highlight Strip */}
          {meta && (
            <div className="grid-4" style={{ marginTop: 18 }}>
              <div className="aero-card" style={{ textAlign: 'center', padding: 12 }}>
                <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0072c6' }}>
                  {meta.counts.vocabN5N3.toLocaleString('pt-BR')}
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-soft)' }}>
                  Vocabulários N5 → N3 (100% PT)
                </div>
              </div>
              <div className="aero-card" style={{ textAlign: 'center', padding: 12 }}>
                <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#15803d' }}>
                  {meta.counts.kanjiN5N3.toLocaleString('pt-BR')} / {meta.counts.kanjiTotal.toLocaleString('pt-BR')}
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-soft)' }}>
                  Kanjis N5–N3 (e 2.383 no Dicionário)
                </div>
              </div>
              <div className="aero-card" style={{ textAlign: 'center', padding: 12 }}>
                <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0284c7' }}>
                  {meta.counts.sentencesTotal.toLocaleString('pt-BR')}
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-soft)' }}>
                  Frases Reais (JP-PT &amp; Furigana)
                </div>
              </div>
              <div className="aero-card" style={{ textAlign: 'center', padding: 12 }}>
                <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#1d4ed8' }}>
                  {meta.counts.dictionaryTotal.toLocaleString('pt-BR')}
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-soft)' }}>
                  Palavras no Dicionário JP ↔ PT
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* JLPT Study Tracks N5 -> N3 */}
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <GraduationCap size={19} color="#0077cc" />
            Trilha Completa de Estudo — Do Básico ao JLPT N3
          </div>
          <button
            type="button"
            className="aero-btn aero-btn-glass aero-btn-sm"
            onClick={() => {
              playBubbleClick();
              onNavigate('fundamentos');
            }}
          >
            <Compass size={14} /> Comece Aqui: Guia de Kanas, Partículas &amp; Verbos
          </button>
        </div>

        <div className="aero-window-body">
          <div className="grid-3">
            {([
              {
                lvl: 'N5' as JlptLevel,
                sec: 'n5' as NavSection,
                title: 'JLPT N5 — Fundações Sólidas',
                desc: 'Ideal para seu momento atual! Domine o vocabulário diário, partículas essenciais, conjugação básica (ます / て / た / ない) e os primeiros 84 kanjis.',
                vocab: meta?.counts.vocabN5 ?? 674,
                kanji: meta?.counts.kanjiN5 ?? 84,
                grammar: meta?.counts.grammarN5 ?? 81,
                btnCls: 'aero-btn-green',
              },
              {
                lvl: 'N4' as JlptLevel,
                sec: 'n4' as NavSection,
                title: 'JLPT N4 — Conversação Fluida',
                desc: 'Amplie para conversas reais: potencial, passiva, causativa, dar/receber (あげる・くれる・もらう), condicionais, keigo introdutório e +169 kanjis.',
                vocab: meta?.counts.vocabN4 ?? 630,
                kanji: meta?.counts.kanjiN4 ?? 169,
                grammar: meta?.counts.grammarN4 ?? 98,
                btnCls: 'aero-btn-aqua',
              },
              {
                lvl: 'N3' as JlptLevel,
                sec: 'n3' as NavSection,
                title: 'JLPT N3 — Japonês Intermediário Real',
                desc: 'Ponte para ler mangás, notícias e assistir animes sem legenda: 1.658 palavras, 387 kanjis e 101 estruturas gramaticais avançadas de nuance!',
                vocab: meta?.counts.vocabN3 ?? 1658,
                kanji: meta?.counts.kanjiN3 ?? 387,
                grammar: meta?.counts.grammarN3 ?? 101,
                btnCls: 'aero-btn-blue',
              },
            ]).map((track) => {
              const pct = levelMasteryPct(track.lvl);
              return (
                <div
                  key={track.lvl}
                  className="aero-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <LevelBadge level={track.lvl} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 900, color: '#0b4a78' }}>
                      Maestria: {pct}%
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 900, color: '#053563' }}>
                    {track.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--aero-ink-soft)', lineHeight: 1.5, flex: 1 }}>
                    {track.desc}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="aero-badge badge-soft">{track.vocab} palavras</span>
                    <span className="aero-badge badge-soft">{track.kanji} kanjis</span>
                    <span className="aero-badge badge-soft">{track.grammar} gramáticas</span>
                  </div>
                  <MasteryTube pct={pct} variant={track.lvl === 'N5' ? 'green' : 'blue'} height={10} />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className={`aero-btn ${track.btnCls} aero-btn-sm`}
                      style={{ flex: 1 }}
                      onClick={() => {
                        playBubbleClick();
                        onNavigate(track.sec);
                      }}
                    >
                      <BookOpen size={14} /> Estudar {track.lvl}
                    </button>
                    <button
                      type="button"
                      className="aero-btn aero-btn-glass aero-btn-sm"
                      onClick={() => {
                        playBubbleClick();
                        onNavigate('renshuu', { level: track.lvl });
                      }}
                    >
                      Quiz {track.lvl}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Renshuu Study Schedules + Quick Modules */}
      <div className="grid-2">
        <section className="aero-window">
          <div className="aero-window-header">
            <div className="aero-window-title">
              <Sparkles size={18} color="#16a34a" />
              Agendas de Estudo (Estilo Renshuu)
            </div>
            <span className="aero-badge badge-soft">SRS Ativo</span>
          </div>
          <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--aero-ink-soft)' }}>
              Ative as agendas que deseja priorizar. Cada resposta certa ou errada nos quizzes atualiza automaticamente seu nível de maestria (0 a 10) e agenda a próxima revisão!
            </p>
            {schedules.map((sc) => {
              const itemsInSched = allSrs.filter((r) => r.kind === sc.kind && r.level === sc.level);
              const dueInSched = itemsInSched.filter((r) => r.nextReviewAt <= Date.now()).length;
              return (
                <div
                  key={sc.id}
                  className="aero-card"
                  style={{
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    opacity: sc.active ? 1 : 0.7,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <LevelBadge level={sc.level} />
                      <strong style={{ fontSize: '0.9rem' }}>{sc.title}</strong>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--aero-ink-muted)', marginTop: 3 }}>
                      {itemsInSched.length} no SRS • {dueInSched} pendentes agora
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className={`aero-btn aero-btn-sm ${sc.active ? 'aero-btn-green' : 'aero-btn-glass'}`}
                      onClick={() => {
                        playBubbleClick();
                        onToggleSchedule(sc.id);
                      }}
                    >
                      {sc.active ? 'Ativa' : 'Ativar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="aero-window">
          <div className="aero-window-header">
            <div className="aero-window-title">
              <Library size={18} color="#0077cc" />
              Estúdios Especiais &amp; Backup do Progresso
            </div>
          </div>
          <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="grid-2" style={{ gap: 10 }}>
              <div
                className="aero-card interactive"
                onClick={() => {
                  playBubbleClick();
                  onNavigate('fundamentos');
                }}
              >
                <strong style={{ color: '#05447a', display: 'block', marginBottom: 4 }}>
                  1. Fundamentos &amp; Conjugação
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
                  Revisão de Kanas falada, Mestre das Partículas, Contadores, Keigo e Conjugator ao vivo.
                </span>
              </div>
              <div
                className="aero-card interactive"
                onClick={() => {
                  playBubbleClick();
                  onNavigate('audicao');
                }}
              >
                <strong style={{ color: '#05447a', display: 'block', marginBottom: 4 }}>
                  2. Estúdio de Audição (Chōkai)
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
                  4 modos falados (palavras, frases, ditado em kana e player Aero de Shadowing!).
                </span>
              </div>
              <div
                className="aero-card interactive"
                onClick={() => {
                  playBubbleClick();
                  onNavigate('leituras');
                }}
              >
                <strong style={{ color: '#05447a', display: 'block', marginBottom: 4 }}>
                  3. Leituras Graduadas (Dokkai)
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
                  Textos originais N5–N3 com furigana alternável, áudio e questões estilo JLPT.
                </span>
              </div>
              <div
                className="aero-card interactive"
                onClick={() => {
                  playBubbleClick();
                  onNavigate('dicionario');
                }}
              >
                <strong style={{ color: '#05447a', display: 'block', marginBottom: 4 }}>
                  4. Dicionário 22k JP ↔ PT
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
                  Busca instantânea por português, romaji, kana, kanji e explorador por radicais.
                </span>
              </div>
            </div>

            <div className="aero-card" style={{ padding: 12 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 900, color: '#063d6e', marginBottom: 8 }}>
                SALVAR / RESTAURAR SEU PROGRESSO (100% LOCAL)
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={handleExport}>
                  <Download size={14} /> Exportar Progresso (.json)
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} /> Importar Backup
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImport}
                  style={{ display: 'none' }}
                />
              </div>
              {backupMsg && (
                <div style={{ marginTop: 6, fontSize: '0.78rem', fontWeight: 800, color: '#15803d' }}>
                  {backupMsg}
                </div>
              )}
            </div>

            {meta && (
              <div style={{ fontSize: '0.74rem', color: 'var(--aero-ink-muted)', lineHeight: 1.5 }}>
                <strong>Fontes abertas utilizadas:</strong> {meta.sources.join(' • ')}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
