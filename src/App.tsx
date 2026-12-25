import React, { useEffect, useState } from 'react';
import {
  BookA,
  BookOpenCheck,
  Compass,
  Headphones,
  Home,
  Palette,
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
import { playBubbleClick, setSoundEffectsEnabled, stopSpeech } from './lib/audio';
import { AeroBackdrop } from './components/AeroBackdrop';
import { QuickDetailModal } from './components/QuickDictModal';
import { HomePage } from './pages/HomePage';
import { FundamentalsPage } from './pages/FundamentalsPage';
import { LevelStudyPage } from './pages/LevelStudyPage';
import { RenshuuQuizPage } from './pages/RenshuuQuizPage';
import { ListeningStudioPage } from './pages/ListeningStudioPage';
import { ReadingsPage } from './pages/ReadingsPage';
import { DictionaryPage } from './pages/DictionaryPage';

const THEMES: { id: AeroTheme; label: string }[] = [
  { id: 'vista-sky', label: 'Vista Sky' },
  { id: 'aqua-ocean', label: 'Aqua Ocean' },
  { id: 'aurora-glass', label: 'Aurora 2007' },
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

  const [meta, setMeta] = useState<DatasetMeta | null>(null);
  const [allKanjiLookup, setAllKanjiLookup] = useState<Map<string, KanjiItem>>(new Map());
  const [srsMap, setSrsMap] = useState<Record<string, SrsRecord>>(() => loadSrsMap());
  const [stats, setStats] = useState<StudyStats>(() => loadStats());
  const [schedules, setSchedules] = useState<StudySchedule[]>(() => loadSchedules());

  const [quizPreset, setQuizPreset] = useState<{ level?: JlptLevel; mode?: string }>({});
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

  const cycleTheme = () => {
    playBubbleClick();
    const idx = THEMES.findIndex((t) => t.id === theme);
    const next = THEMES[(idx + 1) % THEMES.length].id;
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
    setSection(next);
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

  const activeThemeLabel = THEMES.find((t) => t.id === theme)?.label || 'Vista Sky';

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
              <div className="aero-brand-sub">Estúdio Japonês N5 → N3 • 2007</div>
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

          <div className="aero-controls">
            <button
              type="button"
              className={`aero-icon-pill ${showFurigana ? 'on' : ''}`}
              onClick={() => {
                playBubbleClick();
                setShowFurigana((f) => !f);
              }}
              title="Mostrar/ocultar furigana (leitura sobre os kanjis)"
            >
              <span className="jp-text">ふり</span> {showFurigana ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              className={`aero-icon-pill ${sfxOn ? 'on' : ''}`}
              onClick={toggleSfx}
              title="Efeitos sonoros Frutiger Aero"
            >
              {sfxOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            <button
              type="button"
              className="aero-icon-pill"
              onClick={cycleTheme}
              title="Alternar tema Frutiger Aero"
            >
              <Palette size={14} /> {activeThemeLabel}
            </button>
            <button
              type="button"
              className={`aero-icon-pill ${bubblesOn ? 'on' : ''}`}
              onClick={() => setBubblesOn((b) => !b)}
              title="Ativar/desativar bolhas animadas"
            >
              ○
            </button>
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
              onInspectVocab={(v) => {
                setInspectKanji(null);
                setInspectVocab(v);
              }}
              onInspectKanji={(k) => {
                setInspectVocab(null);
                setInspectKanji(k);
              }}
              onNavigate={handleNavigate}
            />
          )}

          {section === 'renshuu' && (
            <RenshuuQuizPage
              initialLevel={quizPreset.level}
              initialMode={quizPreset.mode}
              showFurigana={showFurigana}
              srsMap={srsMap}
              onRecordSrs={handleRecordSrs}
              onFinishSession={handleGainXp}
            />
          )}

          {section === 'audicao' && (
            <ListeningStudioPage
              initialLevel={quizPreset.level}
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
          AeroNihongo — Estúdio Frutiger Aero de Japonês (N5 → N3) • Dados abertos: OpenJLPT (CC-BY-SA-4.0), JMdict / KANJIDIC2 / KRADFILE (EDRDG), JMdict Português e Tatoeba/OPUS (CC-BY 2.0 FR)
        </footer>
      </div>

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
