import React, { useEffect, useRef, useState } from 'react';
import {
  BookA,
  BookOpenCheck,
  Compass,
  Headphones,
  Home,
  Search,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AeroTheme,
  DatasetMeta,
  JlptLevel,
  KanjiItem,
  NavSection,
  SrsItemKind,
  SrsRecord,
  StudySchedule,
  StudyStats,
  VocabItem,
} from './types';
import { loadKanjiAll, loadMeta } from './lib/dataLoader';
import {
  addToSrsDeck,
  loadSchedules,
  loadSrsMap,
  loadStats,
  recordSrsAnswer,
  recordStudyProgress,
  saveSchedules,
} from './lib/srs';
import {
  getSpeechRate,
  playBubbleClick,
  setSoundEffectsEnabled,
  setSpeechRate,
  stopSpeech,
} from './lib/audio';
import { AeroBackdrop } from './components/AeroBackdrop';
import { QuickDetailModal } from './components/QuickDictModal';
import { QuickSearchModal } from './components/QuickSearchModal';
import { HomePage } from './pages/HomePage';
import { FundamentalsPage } from './pages/FundamentalsPage';
import { LevelStudyPage } from './pages/LevelStudyPage';
import { RenshuuQuizPage } from './pages/RenshuuQuizPage';
import { ListeningStudioPage } from './pages/ListeningStudioPage';
import { ReadingsPage } from './pages/ReadingsPage';
import { DictionaryPage } from './pages/DictionaryPage';

const THEMES: { id: AeroTheme; label: string; swatch: string }[] = [
  { id: 'vista-sky', label: 'Vista Sky', swatch: 'linear-gradient(135deg, #38bdf8, #4ade80)' },
  { id: 'aqua-ocean', label: 'Aqua Ocean', swatch: 'linear-gradient(135deg, #0077c8, #2ec4b6)' },
  { id: 'aurora-glass', label: 'Aurora 2007', swatch: 'linear-gradient(135deg, #0ea5d6, #34d399)' },
];

export const App: React.FC = () => {
  const [section, setSection] = useState<NavSection>('home');
  const [theme, setTheme] = useState<AeroTheme>(() => {
    const saved = localStorage.getItem('aeronihongo_theme') as AeroTheme | null;
    return saved && THEMES.some((t) => t.id === saved) ? saved : 'vista-sky';
  });
  const [showFurigana, setShowFurigana] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [bubblesOn, setBubblesOn] = useState(true);
  const [voiceSpeed, setVoiceSpeed] = useState(getSpeechRate());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement | null>(null);

  const [meta, setMeta] = useState<DatasetMeta | null>(null);
  const [allKanjiLookup, setAllKanjiLookup] = useState<Map<string, KanjiItem>>(new Map());
  const [srsMap, setSrsMap] = useState<Record<string, SrsRecord>>(() => loadSrsMap());
  const [stats, setStats] = useState<StudyStats>(() => loadStats());
  const [schedules, setSchedules] = useState<StudySchedule[]>(() => loadSchedules());

  const [quizPreset, setQuizPreset] = useState<{ level?: JlptLevel; mode?: string }>({});
  const [customQuizPool, setCustomQuizPool] = useState<{ title: string; items: VocabItem[] } | null>(null);
  const [inspectVocab, setInspectVocab] = useState<VocabItem | null>(null);
  const [inspectKanji, setInspectKanji] = useState<KanjiItem | null>(null);

  useEffect(() => {
    loadMeta().then(setMeta).catch(() => {});
    loadKanjiAll()
      .then((list) => {
        const m = new Map<string, KanjiItem>();
        for (const k of list) m.set(k.c, k);
        setAllKanjiLookup(m);
      })
      .catch(() => {});
  }, []);

  // Global Ctrl+K shortcut for Quick Search & click-outside to close settings popover
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setQuickSearchOpen(false);
        setSettingsOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const chooseTheme = (next: AeroTheme) => {
    playBubbleClick();
    setTheme(next);
    localStorage.setItem('aeronihongo_theme', next);
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    setSoundEffectsEnabled(next);
    if (next) playBubbleClick();
  };

  const handleNavigate = (next: NavSection, preset?: { level?: JlptLevel; mode?: string }) => {
    stopSpeech();
    if (preset) setQuizPreset(preset);
    if (next !== 'renshuu') setCustomQuizPool(null);
    setSection(next);
    setSettingsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartLessonQuiz = (title: string, items: VocabItem[], level: JlptLevel) => {
    stopSpeech();
    setQuizPreset({ level, mode: 'vocab-meaning' });
    setCustomQuizPool({ title, items });
    setSection('renshuu');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSrs = (item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }) => {
    setSrsMap((prev) => addToSrsDeck(prev, item));
  };

  const handleRecordSrs = (
    item: {
      kind: SrsItemKind;
      id: string;
      level: string;
      label: string;
      sublabel: string;
      meaning: string;
    },
    isCorrect: boolean
  ) => {
    setSrsMap((prev) => recordSrsAnswer(prev, item, isCorrect));
  };

  const handleGainXp = (correct: number, total: number, xp: number, completed = false) => {
    setStats((prev) => recordStudyProgress(prev, correct, total, xp, completed));
  };

  const handleToggleSchedule = (id: string) => {
    setSchedules((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s));
      saveSchedules(next);
      return next;
    });
  };

  const handleReloadStorage = () => {
    setSrsMap(loadSrsMap());
    setStats(loadStats());
    setSchedules(loadSchedules());
  };

  return (
    <>
      <AeroBackdrop theme={theme} bubblesEnabled={bubblesOn} />

      <div className="aero-app-shell">
        {/* Frutiger Aero 2000s Sticky Glass Topbar */}
        <header className="aero-topbar">
          <div
            className="aero-brand"
            onClick={() => {
              playBubbleClick();
              handleNavigate('home');
            }}
          >
            <div className="aero-brand-orb">
              <img src="./images/mizuki-mascot.jpg" alt="AeroNihongo" />
            </div>
            <div>
              <div className="aero-brand-title">AeroNihongo</div>
              <div className="aero-brand-sub">Estúdio Japonês N5 → N3</div>
            </div>
          </div>

          <nav className="aero-nav" aria-label="Navegação principal">
            <button
              type="button"
              className={`aero-nav-btn ${section === 'home' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('home');
              }}
            >
              <Home size={14} /> Início
            </button>
            <button
              type="button"
              className={`aero-nav-btn ${section === 'fundamentos' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('fundamentos');
              }}
            >
              <Compass size={14} /> Fundamentos
            </button>

            <span className="aero-nav-divider" aria-hidden="true" />

            <button
              type="button"
              className={`aero-nav-btn level-n5 ${section === 'n5' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('n5');
              }}
            >
              N5
            </button>
            <button
              type="button"
              className={`aero-nav-btn level-n4 ${section === 'n4' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('n4');
              }}
            >
              N4
            </button>
            <button
              type="button"
              className={`aero-nav-btn level-n3 ${section === 'n3' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('n3');
              }}
            >
              N3
            </button>

            <span className="aero-nav-divider" aria-hidden="true" />

            <button
              type="button"
              className={`aero-nav-btn ${section === 'renshuu' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('renshuu');
              }}
            >
              <Sparkles size={14} /> Testes Renshuu
            </button>
            <button
              type="button"
              className={`aero-nav-btn ${section === 'audicao' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('audicao');
              }}
            >
              <Headphones size={14} /> Audição
            </button>
            <button
              type="button"
              className={`aero-nav-btn ${section === 'leituras' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('leituras');
              }}
            >
              <BookOpenCheck size={14} /> Leituras
            </button>
            <button
              type="button"
              className={`aero-nav-btn ${section === 'dicionario' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                handleNavigate('dicionario');
              }}
            >
              <BookA size={14} /> Dicionário
            </button>
          </nav>

          {/* Clean, Labeled Utility Controls */}
          <div className="aero-controls">
            <button
              type="button"
              className="aero-icon-pill"
              onClick={() => {
                playBubbleClick();
                setQuickSearchOpen(true);
              }}
              title="Busca rápida universal no dicionário (Ctrl+K)"
            >
              <Search size={13} /> Buscar <kbd className="aero-kbd">Ctrl+K</kbd>
            </button>

            <button
              type="button"
              className={`aero-icon-pill ${showFurigana ? 'on' : ''}`}
              onClick={() => {
                playBubbleClick();
                setShowFurigana((f) => !f);
              }}
              title="Exibir ou ocultar furigana (leitura em hiragana sobre os kanjis)"
            >
              Furigana {showFurigana ? 'ON' : 'OFF'}
            </button>

            <div className="aero-settings-wrap">
              <button
                type="button"
                className={`aero-icon-pill ${settingsOpen ? 'on' : ''}`}
                onClick={() => {
                  playBubbleClick();
                  setSettingsOpen((o) => !o);
                }}
                title="Ajustes de tema, som, bolhas e voz"
              >
                <SlidersHorizontal size={13} /> Ajustes
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="aero-main">
          {section === 'home' && (
            <HomePage
              meta={meta}
              srsMap={srsMap}
              stats={stats}
              schedules={schedules}
              onToggleSchedule={handleToggleSchedule}
              onNavigate={handleNavigate}
              onReloadStorage={handleReloadStorage}
            />
          )}

          {section === 'fundamentos' && (
            <FundamentalsPage showFurigana={showFurigana} onNavigate={handleNavigate} />
          )}

          {(section === 'n5' || section === 'n4' || section === 'n3') && (
            <LevelStudyPage
              level={section.toUpperCase() as JlptLevel}
              showFurigana={showFurigana}
              srsMap={srsMap}
              onAddSrs={handleAddSrs}
              onRecordSrs={handleRecordSrs}
              onGainXp={(c, t, xp) => handleGainXp(c, t, xp, false)}
              onInspectVocab={(v) => {
                setInspectKanji(null);
                setInspectVocab(v);
              }}
              onInspectKanji={(k) => {
                setInspectVocab(null);
                setInspectKanji(k);
              }}
              onStartLessonQuiz={handleStartLessonQuiz}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'renshuu' && (
            <RenshuuQuizPage
              initialLevel={quizPreset.level}
              initialMode={quizPreset.mode}
              customVocabPool={customQuizPool}
              onClearCustomPool={() => setCustomQuizPool(null)}
              showFurigana={showFurigana}
              srsMap={srsMap}
              onRecordSrs={handleRecordSrs}
              onFinishSession={handleGainXp}
            />
          )}

          {section === 'audicao' && (
            <ListeningStudioPage
              initialLevel={quizPreset.level}
              srsMap={srsMap}
              onAddSrs={handleAddSrs}
              onGainXp={(c, t, xp) => handleGainXp(c, t, xp, false)}
            />
          )}

          {section === 'leituras' && (
            <ReadingsPage
              showFurigana={showFurigana}
              onGainXp={(c, t, xp) => handleGainXp(c, t, xp, false)}
            />
          )}

          {section === 'dicionario' && (
            <DictionaryPage
              srsMap={srsMap}
              onAddSrs={handleAddSrs}
              onInspectKanji={(k) => {
                setInspectVocab(null);
                setInspectKanji(k);
              }}
            />
          )}
        </main>

        <footer className="aero-footer">
          AeroNihongo — Estúdio Frutiger Aero de Japonês (N5 → N3) • Dados abertos: OpenJLPT (CC-BY-SA-4.0), JMdict / KANJIDIC2 / KRADFILE (EDRDG) e Tatoeba/OPUS (CC-BY 2.0 FR)
        </footer>
      </div>

      {/* Global Settings Modal/Drawer outside sticky header so backdrop-filter never clips it */}
      {settingsOpen && (
        <div className="aero-modal-overlay" onClick={() => setSettingsOpen(false)}>
          <div
            ref={settingsRef}
            className="aero-popover"
            style={{ position: 'relative', right: 'auto', top: 'auto', width: 'min(380px, 94vw)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 900, fontSize: '1rem', color: '#053969' }}>
                Preferências AeroNihongo
              </span>
              <button
                type="button"
                className="aero-btn aero-btn-glass aero-btn-sm"
                onClick={() => setSettingsOpen(false)}
              >
                Fechar
              </button>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 6 }}>
                TEMA FRUTIGER AERO
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`aero-btn aero-btn-sm ${theme === t.id ? 'aero-btn-blue' : 'aero-btn-glass'}`}
                    style={{ justifyContent: 'flex-start' }}
                    onClick={() => chooseTheme(t.id)}
                  >
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: t.swatch,
                        border: '1px solid rgba(255,255,255,0.9)',
                        display: 'inline-block',
                      }}
                    />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 800 }}>Efeitos Sonoros Aero</span>
              <button
                type="button"
                className={`aero-btn aero-btn-sm ${sfxOn ? 'aero-btn-green' : 'aero-btn-glass'}`}
                onClick={toggleSfx}
              >
                {sfxOn ? <Volume2 size={13} /> : <VolumeX size={13} />} {sfxOn ? 'Ligado' : 'Mudo'}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 800 }}>Bolhas Animadas</span>
              <button
                type="button"
                className={`aero-btn aero-btn-sm ${bubblesOn ? 'aero-btn-green' : 'aero-btn-glass'}`}
                onClick={() => setBubblesOn((b) => !b)}
              >
                {bubblesOn ? 'Ligadas' : 'Desligadas'}
              </button>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 4 }}>
                VELOCIDADE PADRÃO DA VOZ JAPONESA
              </div>
              <select
                className="aero-select"
                style={{ padding: '7px 10px', fontSize: '0.84rem' }}
                value={voiceSpeed}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVoiceSpeed(v);
                  setSpeechRate(v);
                }}
              >
                <option value={0.65}>0.65× Bem Lento (Iniciante)</option>
                <option value={0.82}>0.82× Estudo Claro</option>
                <option value={0.92}>0.92× Natural</option>
                <option value={1.1}>1.10× Rápido</option>
              </select>
            </div>

            <div
              style={{
                padding: 10,
                borderRadius: 10,
                background: 'rgba(220, 244, 255, 0.72)',
                fontSize: '0.76rem',
                color: 'var(--aero-ink-soft)',
                lineHeight: 1.55,
              }}
            >
              <strong>Atalhos úteis:</strong> <kbd className="aero-kbd">Ctrl+K</kbd> Busca rápida •{' '}
              <kbd className="aero-kbd">1–4</kbd> Responder quiz • <kbd className="aero-kbd">R</kbd> Repetir áudio •{' '}
              <kbd className="aero-kbd">H</kbd> Dica • <kbd className="aero-kbd">Espaço</kbd> Virar cartão •{' '}
              <kbd className="aero-kbd">Enter</kbd> Avançar
            </div>
          </div>
        </div>
      )}

      {/* Global Quick Search Modal (Ctrl+K) */}
      <QuickSearchModal
        open={quickSearchOpen}
        onClose={() => setQuickSearchOpen(false)}
        srsMap={srsMap}
        onAddSrs={handleAddSrs}
        onInspectKanji={(k) => {
          setInspectVocab(null);
          setInspectKanji(k);
        }}
      />

      {/* Global Quick Kanji / Vocab Detail Modal */}
      <QuickDetailModal
        kanji={inspectKanji}
        vocab={inspectVocab}
        showFurigana={showFurigana}
        srsMap={srsMap}
        onAddSrs={handleAddSrs}
        onSelectKanjiChar={(ch) => {
          const found = allKanjiLookup.get(ch);
          if (found) {
            setInspectVocab(null);
            setInspectKanji(found);
          }
        }}
        onClose={() => {
          setInspectKanji(null);
          setInspectVocab(null);
        }}
      />
    </>
  );
};

export default App;
