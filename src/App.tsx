import React, { useEffect, useRef, useState } from 'react';
import {
  BookA,
  Compass,
  Download,
  Home,
  Search,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AeroTheme,
  DatasetMeta,
  JlptLevel,
  KanjiItem,
  LearnTrack,
  NavSection,
  PracticeSubTab,
  SrsItemKind,
  SrsRecord,
  StudyStats,
  VocabItem,
} from './types';
import { loadKanjiAll, loadMeta } from './lib/dataLoader';
import {
  addToSrsDeck,
  exportAllProgress,
  importAllProgress,
  loadSrsMap,
  loadStats,
  recordSrsAnswer,
  recordStudyProgress,
} from './lib/srs';
import { loadCompletedStages, markStageCompleted } from './lib/curriculum';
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
import { LearnHubPage } from './pages/LearnHubPage';
import { PracticeHubPage } from './pages/PracticeHubPage';
import { DictionaryPage } from './pages/DictionaryPage';

const THEMES: { id: AeroTheme; label: string; swatch: string }[] = [
  { id: 'vista-sky', label: 'Céu Vista', swatch: 'linear-gradient(135deg, #38bdf8, #4ade80)' },
  { id: 'aqua-ocean', label: 'Oceano Aqua', swatch: 'linear-gradient(135deg, #0077c8, #2ec4b6)' },
  { id: 'aurora-glass', label: 'Aurora 2007', swatch: 'linear-gradient(135deg, #0ea5d6, #34d399)' },
];

export const App: React.FC = () => {
  const [section, setSection] = useState<NavSection>('home');
  const [learnTrack, setLearnTrack] = useState<LearnTrack>('N5');
  const [practiceSub, setPracticeSub] = useState<PracticeSubTab>('renshuu');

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
  const [backupMsg, setBackupMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [meta, setMeta] = useState<DatasetMeta | null>(null);
  const [allKanjiLookup, setAllKanjiLookup] = useState<Map<string, KanjiItem>>(new Map());
  const [srsMap, setSrsMap] = useState<Record<string, SrsRecord>>(() => loadSrsMap());
  const [stats, setStats] = useState<StudyStats>(() => loadStats());
  const [completedStages, setCompletedStages] = useState<Set<string>>(() => loadCompletedStages());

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
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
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

  const goSection = (next: NavSection) => {
    stopSpeech();
    setSection(next);
    setSettingsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoLearn = (track: LearnTrack) => {
    setLearnTrack(track);
    goSection('aprender');
  };

  const handleGoPractice = (sub: PracticeSubTab, preset?: { level?: JlptLevel; mode?: string }) => {
    setPracticeSub(sub);
    if (preset) setQuizPreset(preset);
    setCustomQuizPool(null);
    goSection('praticar');
  };

  const handleStartLessonQuiz = (title: string, items: VocabItem[], level: JlptLevel) => {
    setPracticeSub('renshuu');
    setQuizPreset({ level, mode: 'vocab-meaning' });
    setCustomQuizPool({ title, items });
    goSection('praticar');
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

  const handleCompleteStage = (stageId: string) => {
    setCompletedStages(markStageCompleted(stageId));
  };

  const handleExport = () => {
    playBubbleClick();
    const blob = new Blob([exportAllProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aeronihongo-progresso-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Progresso salvo em arquivo JSON!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importAllProgress(String(reader.result || ''));
      if (ok) {
        setSrsMap(loadSrsMap());
        setStats(loadStats());
        setCompletedStages(loadCompletedStages());
        setBackupMsg('Progresso restaurado com sucesso!');
      } else {
        setBackupMsg('Arquivo inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <>
      <AeroBackdrop theme={theme} bubblesEnabled={bubblesOn} />

      <div className="aero-app-shell">
        {/* Clean 4-Destination Frutiger Aero Topbar */}
        <header className="aero-topbar">
          <div
            className="aero-brand"
            onClick={() => {
              playBubbleClick();
              goSection('home');
            }}
          >
            <div className="aero-brand-orb">
              <img src="./images/mizuki-mascot.jpg" alt="AeroNihongo" />
            </div>
            <div>
              <div className="aero-brand-title">AeroNihongo</div>
              <div className="aero-brand-sub">Japonês Progressivo • N5 → N3</div>
            </div>
          </div>

          <nav className="aero-nav" aria-label="Navegação principal">
            <button
              type="button"
              className={`aero-nav-btn ${section === 'home' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                goSection('home');
              }}
            >
              <Home size={15} /> Hoje
            </button>
            <button
              type="button"
              className={`aero-nav-btn level-n5 ${section === 'aprender' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                goSection('aprender');
              }}
            >
              <Compass size={15} /> Aprender
            </button>
            <button
              type="button"
              className={`aero-nav-btn ${section === 'praticar' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                goSection('praticar');
              }}
            >
              <Sparkles size={15} /> Praticar
            </button>
            <button
              type="button"
              className={`aero-nav-btn ${section === 'dicionario' ? 'active' : ''}`}
              onClick={() => {
                playBubbleClick();
                goSection('dicionario');
              }}
            >
              <BookA size={15} /> Dicionário
            </button>
          </nav>

          <div className="aero-controls">
            <button
              type="button"
              className="aero-icon-pill"
              onClick={() => {
                playBubbleClick();
                setQuickSearchOpen(true);
              }}
              title="Busca rápida no dicionário (Ctrl+K)"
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
              title="Mostrar ou ocultar leitura (furigana) acima dos kanjis"
            >
              Furigana: {showFurigana ? 'Sim' : 'Não'}
            </button>

            <button
              type="button"
              className={`aero-icon-pill ${settingsOpen ? 'on' : ''}`}
              onClick={() => {
                playBubbleClick();
                setBackupMsg('');
                setSettingsOpen((o) => !o);
              }}
              title="Ajustes de tema, som, voz e progresso"
            >
              <SlidersHorizontal size={13} /> Ajustes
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
              completedStages={completedStages}
              onGoLearn={handleGoLearn}
              onGoPractice={handleGoPractice}
              onGoDictionary={() => goSection('dicionario')}
            />
          )}

          {section === 'aprender' && (
            <LearnHubPage
              track={learnTrack}
              onChangeTrack={setLearnTrack}
              completedStages={completedStages}
              onCompleteStage={handleCompleteStage}
              showFurigana={showFurigana}
              srsMap={srsMap}
              onAddSrs={handleAddSrs}
              onRecordSrs={handleRecordSrs}
              onGainXp={handleGainXp}
              onInspectVocab={(v) => {
                setInspectKanji(null);
                setInspectVocab(v);
              }}
              onInspectKanji={(k) => {
                setInspectVocab(null);
                setInspectKanji(k);
              }}
              onStartLessonQuiz={handleStartLessonQuiz}
              onGoPractice={handleGoPractice}
            />
          )}

          {section === 'praticar' && (
            <PracticeHubPage
              subTab={practiceSub}
              onChangeSubTab={setPracticeSub}
              preset={quizPreset}
              customQuizPool={customQuizPool}
              onClearCustomPool={() => setCustomQuizPool(null)}
              showFurigana={showFurigana}
              srsMap={srsMap}
              onAddSrs={handleAddSrs}
              onRecordSrs={handleRecordSrs}
              onGainXp={handleGainXp}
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
          AeroNihongo — Estúdio Frutiger Aero de Japonês (N5 → N3) • 100% Português e Japonês • Dados abertos: OpenJLPT, JMdict / KANJIDIC2 / KRADFILE e Tatoeba
        </footer>
      </div>

      {/* Settings Modal (cleanly outside sticky header) */}
      {settingsOpen && (
        <div className="aero-modal-overlay" onClick={() => setSettingsOpen(false)}>
          <div
            className="aero-popover"
            style={{ position: 'relative', right: 'auto', top: 'auto', width: 'min(400px, 94vw)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 900, fontSize: '1.02rem', color: '#053969' }}>
                Ajustes do AeroNihongo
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
                VELOCIDADE DA VOZ JAPONESA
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

            <div style={{ borderTop: '1px dashed rgba(0, 128, 200, 0.25)', paddingTop: 10 }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 900, color: 'var(--aero-ink-muted)', marginBottom: 6 }}>
                SALVAR / RESTAURAR SEU PROGRESSO
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" className="aero-btn aero-btn-glass aero-btn-sm" onClick={handleExport}>
                  <Download size={13} /> Exportar (.json)
                </button>
                <button
                  type="button"
                  className="aero-btn aero-btn-glass aero-btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={13} /> Importar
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
              <kbd className="aero-kbd">1–4</kbd> Responder • <kbd className="aero-kbd">R</kbd> Repetir áudio •{' '}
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
