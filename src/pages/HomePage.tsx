import React from 'react';
import {
  ArrowRight,
  BookA,
  BookOpen,
  BookOpenCheck,
  Compass,
  Flame,
  Headphones,
  Play,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import type {
  DatasetMeta,
  JlptLevel,
  LearnTrack,
  PracticeSubTab,
  SrsRecord,
  StudyStats,
} from '../types';
import { getDueItems, getMascotRank } from '../lib/srs';
import { playBubbleClick } from '../lib/audio';
import { LevelBadge, MasteryTube } from '../components/MasteryMeter';

interface HomePageProps {
  meta: DatasetMeta | null;
  srsMap: Record<string, SrsRecord>;
  stats: StudyStats;
  completedStages: Set<string>;
  onGoLearn: (track: LearnTrack) => void;
  onGoPractice: (sub: PracticeSubTab, preset?: { level?: JlptLevel; mode?: string }) => void;
  onGoDictionary: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  meta,
  srsMap,
  stats,
  completedStages,
  onGoLearn,
  onGoPractice,
  onGoDictionary,
}) => {
  const mascot = getMascotRank(stats.xp);
  const dueAll = getDueItems(srsMap);
  const allSrs = Object.values(srsMap);
  const masteredCount = allSrs.filter((r) => r.mastery >= 7).length;
  const dailyPct = Math.min(100, Math.round((stats.todayCount / Math.max(1, stats.dailyGoal)) * 100));

  const n5Done = Array.from(completedStages).filter((id) => id.startsWith('N5-')).length;
  const n4Done = Array.from(completedStages).filter((id) => id.startsWith('N4-')).length;
  const n3Done = Array.from(completedStages).filter((id) => id.startsWith('N3-')).length;

  const activeLevel: JlptLevel = n5Done < 68 ? 'N5' : n4Done < 63 ? 'N4' : 'N3';
  const nextStageNum = activeLevel === 'N5' ? n5Done + 1 : activeLevel === 'N4' ? n4Done + 1 : n3Done + 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* CALM FOCUSED HERO: Mizuki + 1 Clear Next Action */}
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <span className="aero-orb-dots">
              <span className="aero-orb-dot green" />
              <span className="aero-orb-dot cyan" />
              <span className="aero-orb-dot blue" />
            </span>
            Seu Estudo de Hoje — AeroNihongo
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="aero-badge badge-n5">
              <Flame size={12} /> {stats.streak} {stats.streak === 1 ? 'dia seguido' : 'dias seguidos'}
            </span>
            <span className="aero-badge badge-n4">
              <Trophy size={12} /> {stats.xp} XP
            </span>
          </div>
        </div>

        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', gap: 20, alignItems: 'stretch', flexWrap: 'wrap' }}>
            {/* Primary Focus Action Card */}
            <div
              className="aero-card"
              style={{
                flex: '1.35 1 400px',
                background: 'linear-gradient(145deg, rgba(226,252,240,0.94), rgba(214,244,255,0.92))',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
                padding: 20,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <LevelBadge level={activeLevel} />
                  <span style={{ fontSize: '0.76rem', fontWeight: 900, color: '#15803d', letterSpacing: '0.04em' }}>
                    ESTUDO PROGRESSIVO • SEM SOBRECARGA
                  </span>
                </div>
                <h1 style={{ margin: '0 0 8px', fontSize: '1.48rem', color: '#053563', lineHeight: 1.25 }}>
                  {dueAll.length >= 5
                    ? `Hora de revisar ${dueAll.length} itens prontos na sua memória!`
                    : `Continuar sua trilha: ${activeLevel} — Etapa ${nextStageNum}`}
                </h1>
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--aero-ink-soft)', lineHeight: 1.55, fontWeight: 600 }}>
                  {dueAll.length >= 5
                    ? 'A revisão espaçada reforça o que você está quase esquecendo em poucos minutos. Depois, avance mais uma etapa!'
                    : 'Cada etapa apresenta apenas ~10 palavras, 2 kanjis e 1–2 gramáticas — 1 item por vez, com áudio e mini-fixação no final (~5 min).'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="aero-btn aero-btn-green"
                  style={{ padding: '12px 24px', fontSize: '0.98rem' }}
                  onClick={() => {
                    playBubbleClick();
                    if (dueAll.length >= 5) {
                      onGoPractice('renshuu', { mode: 'srs', level: activeLevel });
                    } else {
                      onGoLearn(activeLevel);
                    }
                  }}
                >
                  <Play size={17} />
                  {dueAll.length >= 5
                    ? `Revisar ${dueAll.length} Itens Agora`
                    : `Abrir Trilha ${activeLevel} (Etapa ${nextStageNum})`}
                </button>

                <button
                  type="button"
                  className="aero-btn aero-btn-glass"
                  onClick={() => {
                    playBubbleClick();
                    onGoLearn('base');
                  }}
                >
                  <Compass size={16} /> Revisar Partículas &amp; Verbos
                </button>
              </div>
            </div>

            {/* Compact Mizuki Companion & Daily Goal */}
            <div className="aero-card" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '3px solid rgba(255,255,255,0.98)',
                    boxShadow: '0 6px 18px rgba(0, 140, 224, 0.3)',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src="./images/mizuki-mascot.jpg"
                    alt="Mizuki"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div>
                  <div style={{ fontWeight: 900, fontSize: '1.08rem', color: '#053563' }}>
                    Mizuki • Nv. {mascot.level}
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0077cc' }}>
                    {mascot.titlePt} (<span className="jp-text">{mascot.titleJa}</span>)
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--aero-ink-muted)', marginTop: 2 }}>
                    {allSrs.length} itens na memória • {masteredCount} dominados
                  </div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 900, color: '#073c6d', marginBottom: 4 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Target size={14} color="#0095e8" /> Meta de Hoje
                  </span>
                  <span style={{ color: '#15803d' }}>
                    {stats.todayCount} / {stats.dailyGoal} respostas
                  </span>
                </div>
                <MasteryTube pct={dailyPct} variant="green" height={11} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 800, color: 'var(--aero-ink-soft)' }}>
                <span>Revisões pendentes: <strong style={{ color: '#0072c6' }}>{dueAll.length}</strong></span>
                <span>Etapas feitas: <strong style={{ color: '#15803d' }}>{completedStages.size}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN 3-LEVEL ROADMAP */}
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <BookOpen size={18} color="#0077cc" />
            Sua Jornada Completa: N5 → N4 → N3
          </div>
          {meta && (
            <span className="aero-badge badge-soft">
              {meta.counts.vocabN5N3.toLocaleString('pt-BR')} palavras • {meta.counts.kanjiN5N3} kanjis • {meta.counts.grammarTotal} gramáticas
            </span>
          )}
        </div>

        <div className="aero-window-body">
          <div className="grid-3">
            {([
              {
                lvl: 'N5' as JlptLevel,
                title: 'N5 — Fundações',
                desc: '68 etapas curtas com todo o vocabulário diário, 84 kanjis e 81 pontos de gramática.',
                done: n5Done,
                total: 68,
              },
              {
                lvl: 'N4' as JlptLevel,
                title: 'N4 — Conversação',
                desc: '63 etapas curtas com +630 palavras, 169 kanjis, condicionais, passiva, causativa e keigo.',
                done: n4Done,
                total: 63,
              },
              {
                lvl: 'N3' as JlptLevel,
                title: 'N3 — Intermediário',
                desc: '111 etapas com +1.658 palavras, 387 kanjis e 101 expressões para ler mangás e notícias.',
                done: n3Done,
                total: 111,
              },
            ]).map((t) => {
              const pct = Math.min(100, Math.round((t.done / t.total) * 100));
              return (
                <button
                  key={t.lvl}
                  type="button"
                  className="aero-card interactive"
                  style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10 }}
                  onClick={() => {
                    playBubbleClick();
                    onGoLearn(t.lvl);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <LevelBadge level={t.lvl} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 900, color: '#074478' }}>
                      {t.done}/{t.total} etapas
                    </span>
                  </div>
                  <strong style={{ fontSize: '1.05rem', color: '#053563' }}>{t.title}</strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--aero-ink-soft)', lineHeight: 1.45, flex: 1 }}>
                    {t.desc}
                  </span>
                  <MasteryTube pct={pct} variant={t.lvl === 'N5' ? 'green' : 'blue'} height={9} />
                  <span style={{ fontSize: '0.82rem', fontWeight: 900, color: '#0072c6', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Abrir Trilha {t.lvl} <ArrowRight size={14} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUICK PRACTICE & DICTIONARY STRIP (4 CALM CARDS) */}
      <div className="grid-4">
        <button
          type="button"
          className="aero-card interactive"
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}
          onClick={() => {
            playBubbleClick();
            onGoPractice('renshuu');
          }}
        >
          <Sparkles size={20} color="#16a34a" />
          <strong style={{ color: '#053563' }}>Treinos Estilo Renshuu</strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
            10 modos de exercício, revisão espaçada e Simulado JLPT.
          </span>
        </button>

        <button
          type="button"
          className="aero-card interactive"
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}
          onClick={() => {
            playBubbleClick();
            onGoPractice('audicao');
          }}
        >
          <Headphones size={20} color="#008ca8" />
          <strong style={{ color: '#053563' }}>Estúdio de Audição</strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
            Ouvir frases, ditado em kana e repetição guiada contínua.
          </span>
        </button>

        <button
          type="button"
          className="aero-card interactive"
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}
          onClick={() => {
            playBubbleClick();
            onGoPractice('leituras');
          }}
        >
          <BookOpenCheck size={20} color="#0077cc" />
          <strong style={{ color: '#053563' }}>Leituras Graduadas</strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
            Textos N5–N3 com furigana, áudio e perguntas de compreensão.
          </span>
        </button>

        <button
          type="button"
          className="aero-card interactive"
          style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}
          onClick={() => {
            playBubbleClick();
            onGoDictionary();
          }}
        >
          <BookA size={20} color="#2563eb" />
          <strong style={{ color: '#053563' }}>Dicionário 22k JP↔PT</strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--aero-ink-soft)' }}>
            Busca em português/romaji/kana, conjugação e radicais.
          </span>
        </button>
      </div>
    </div>
  );
};
