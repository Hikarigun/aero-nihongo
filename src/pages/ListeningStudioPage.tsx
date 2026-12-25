import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Headphones,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  XCircle,
} from 'lucide-react';
import * as wanakana from 'wanakana';
import type { JlptLevel, SentencePt, SrsItemKind, SrsRecord, VocabItem } from '../types';
import { loadAllN5N3Vocab, loadSentencesPt } from '../lib/dataLoader';
import {
  getJapaneseVoices,
  getSpeechRate,
  playBubbleClick,
  playCorrectChime,
  playWrongTone,
  setPreferredVoiceURI,
  setSpeechRate,
  speakJapanese,
  stopSpeech,
} from '../lib/audio';
import { LevelBadge } from '../components/MasteryMeter';

interface ListeningStudioPageProps {
  initialLevel?: JlptLevel;
  srsMap: Record<string, SrsRecord>;
  onAddSrs: (item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }) => void;
  onGainXp: (correct: number, total: number, xp: number) => void;
}

type ListenMode = 'sentence-quiz' | 'vocab-quiz' | 'dictation' | 'shadowing';

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function vocabMean(v: VocabItem): string {
  const s = (v.pt.length ? v.pt : v.en).slice(0, 2).join('; ');
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

export const ListeningStudioPage: React.FC<ListeningStudioPageProps> = ({
  initialLevel,
  srsMap,
  onAddSrs,
  onGainXp,
}) => {
  const [level, setLevel] = useState<'ALL' | JlptLevel>(initialLevel || 'N5');
  const [mode, setMode] = useState<ListenMode>('sentence-quiz');
  const [rate, setRate] = useState(getSpeechRate());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [sentences, setSentences] = useState<SentencePt[]>([]);
  const [ready, setReady] = useState(false);

  // Quiz state
  const [currentVocab, setCurrentVocab] = useState<VocabItem | null>(null);
  const [currentSent, setCurrentSent] = useState<SentencePt | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [dictInput, setDictInput] = useState('');
  const [dictChecked, setDictChecked] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);

  // Shadowing Aero Media Player state
  const [shadowIdx, setShadowIdx] = useState(0);
  const [shadowPlaying, setShadowPlaying] = useState(false);
  const [shadowPauseSec, setShadowPauseSec] = useState(3);
  const [shadowHideText, setShadowHideText] = useState(false);
  const shadowTimerRef = useRef<number | null>(null);

  const playClip = (text: string, customRate?: number) => {
    if (!text) return;
    setIsSpeaking(true);
    speakJapanese(text, {
      rate: customRate ?? rate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  useEffect(() => {
    const loadVoices = () => {
      const ja = getJapaneseVoices();
      setVoices(ja);
      if (ja.length > 0 && !selectedVoice) setSelectedVoice(ja[0].voiceURI);
    };
    loadVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    Promise.all([loadAllN5N3Vocab(), loadSentencesPt()]).then(([v, s]) => {
      setVocab(v);
      setSentences(s);
      setReady(true);
    });
    return () => {
      stopSpeech();
      if (shadowTimerRef.current) clearTimeout(shadowTimerRef.current);
    };
  }, []);

  const vocabPool = useMemo(
    () => vocab.filter((v) => level === 'ALL' || v.lvl === level),
    [vocab, level]
  );
  const sentPool = useMemo(
    () => sentences.filter((s) => level === 'ALL' || s.lvl === level),
    [sentences, level]
  );

  const nextExercise = (targetMode = mode) => {
    setPicked(null);
    setDictInput('');
    setDictChecked(null);

    if (targetMode === 'sentence-quiz' && sentPool.length >= 4) {
      const target = pickRandom(sentPool);
      const others = shuffle(sentPool.filter((s) => s.id !== target.id && s.pt !== target.pt))
        .slice(0, 3)
        .map((s) => s.pt);
      setCurrentSent(target);
      setOptions(shuffle([target.pt, ...others]));
      setTimeout(() => playClip(target.ja), 120);
    } else if ((targetMode === 'vocab-quiz' || targetMode === 'dictation') && vocabPool.length >= 4) {
      const target = pickRandom(vocabPool);
      const correctPt = vocabMean(target);
      const others = shuffle(
        vocabPool.filter((v) => v.id !== target.id && vocabMean(v) !== correctPt)
      )
        .slice(0, 3)
        .map(vocabMean);
      setCurrentVocab(target);
      setOptions(shuffle([correctPt, ...others]));
      setTimeout(() => playClip(target.r || target.w), 120);
    }
  };

  useEffect(() => {
    if (!ready) return;
    if (mode !== 'shadowing') {
      setShadowPlaying(false);
      nextExercise(mode);
    }
  }, [ready, mode, level]);

  // Shadowing playback loop
  useEffect(() => {
    if (!shadowPlaying || sentPool.length === 0) return;
    const item = sentPool[shadowIdx % sentPool.length];
    if (!item) return;

    setIsSpeaking(true);
    speakJapanese(item.ja, {
      rate,
      onEnd: () => {
        setIsSpeaking(false);
        shadowTimerRef.current = window.setTimeout(() => {
          setShadowIdx((i) => (i + 1) % sentPool.length);
        }, shadowPauseSec * 1000);
      },
    });
    return () => {
      if (shadowTimerRef.current) clearTimeout(shadowTimerRef.current);
    };
  }, [shadowPlaying, shadowIdx, sentPool, rate, shadowPauseSec]);

  // Keyboard shortcuts for listening modes (1-4 answer, R replay, S slow, Enter next)
  useEffect(() => {
    if (mode === 'shadowing' || mode === 'dictation') return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT')) return;
      const clip = mode === 'sentence-quiz' ? currentSent?.ja || '' : currentVocab?.r || currentVocab?.w || '';
      if (e.key.toLowerCase() === 'r') playClip(clip);
      else if (e.key.toLowerCase() === 's') playClip(clip, 0.62);
      else if (picked === null && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = options[Number(e.key) - 1];
        if (opt) answerMcq(opt);
      } else if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextExercise();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, picked, options, currentSent, currentVocab, rate]);

  const handleSpeedChange = (newRate: number) => {
    setRate(newRate);
    setSpeechRate(newRate);
  };

  const handleVoiceChange = (uri: string) => {
    setSelectedVoice(uri);
    setPreferredVoiceURI(uri);
    playClip('こんにちは！エアロ日本語へようこそ。');
  };

  const answerMcq = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    const correct =
      mode === 'sentence-quiz'
        ? currentSent?.pt || ''
        : currentVocab
          ? vocabMean(currentVocab)
          : '';
    if (opt === correct) {
      playCorrectChime();
      setStreak((s) => s + 1);
      onGainXp(1, 1, 15);
    } else {
      playWrongTone();
      setStreak(0);
      onGainXp(0, 1, 3);
    }
  };

  const checkDictation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVocab || dictChecked !== null) return;
    const norm = dictInput.trim();
    const ok =
      norm === currentVocab.r ||
      norm === currentVocab.w ||
      wanakana.toHiragana(norm) === wanakana.toHiragana(currentVocab.r);
    setDictChecked(ok);
    if (ok) {
      playCorrectChime();
      setStreak((s) => s + 1);
      onGainXp(1, 1, 18);
    } else {
      playWrongTone();
      setStreak(0);
      onGainXp(0, 1, 4);
    }
  };

  const activeShadow = sentPool[shadowIdx % Math.max(1, sentPool.length)];
  const curVocabInSrs = currentVocab ? Boolean(srsMap[`vocab:${currentVocab.id}`]) : false;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="aero-window">
        <div className="aero-window-header">
          <div className="aero-window-title">
            <Headphones size={19} color="#008ca8" />
            Estúdio de Audição (Chōkai) &amp; Shadowing Frutiger Aero
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {streak >= 2 && <span className="aero-badge badge-n5">Sequência ×{streak}!</span>}
            <span className="aero-badge badge-n4">
              {sentPool.length + vocabPool.length} áudios disponíveis
            </span>
          </div>
        </div>

        <div className="aero-window-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {voices.length === 0 && ready && (
            <div
              className="aero-card"
              style={{
                background: 'rgba(255, 247, 214, 0.92)',
                borderColor: '#f59e0b',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                fontSize: '0.84rem',
                color: '#78350f',
                fontWeight: 700,
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>
                Nenhuma voz japonesa nativa foi listada ainda pelo navegador. No Windows, ative o pacote de fala Japonês (日本語) em Configurações → Hora e idioma → Fala, ou use o Microsoft Edge / Chrome para vozes neurais `ja-JP`.
              </span>
            </div>
          )}

          {/* Controls bar */}
          <div className="aero-card" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="aero-tabs">
              {(
                [
                  ['sentence-quiz', '1. Ouvir Frase'],
                  ['vocab-quiz', '2. Ouvir Palavra'],
                  ['dictation', '3. Ditado em Kana'],
                  ['shadowing', '4. Player Shadowing'],
                ] as [ListenMode, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`aero-tab ${mode === id ? 'active' : ''}`}
                  onClick={() => {
                    playBubbleClick();
                    stopSpeech();
                    setIsSpeaking(false);
                    setShadowPlaying(false);
                    setMode(id);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                className="aero-select"
                style={{ width: 'auto' }}
                value={level}
                onChange={(e) => setLevel(e.target.value as 'ALL' | JlptLevel)}
              >
                <option value="N5">Nível N5</option>
                <option value="N4">Nível N4</option>
                <option value="N3">Nível N3</option>
                <option value="ALL">N5–N3 Todos</option>
              </select>

              <select
                className="aero-select"
                style={{ width: 'auto' }}
                value={rate}
                onChange={(e) => handleSpeedChange(Number(e.target.value))}
              >
                <option value={0.65}>0.65× Muito Lento</option>
                <option value={0.82}>0.82× Estudo</option>
                <option value={0.95}>0.95× Natural</option>
                <option value={1.12}>1.12× Rápido</option>
              </select>

              {voices.length > 0 && (
                <select
                  className="aero-select"
                  style={{ width: 'auto', maxWidth: 210 }}
                  value={selectedVoice}
                  onChange={(e) => handleVoiceChange(e.target.value)}
                >
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      Voz: {v.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* MODE 1 & 2: LISTENING QUIZ */}
          {(mode === 'sentence-quiz' || mode === 'vocab-quiz') && (
            <div style={{ maxWidth: 780, margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="aero-player-deck" style={{ textAlign: 'center' }}>
                <div className="aero-lcd-screen" style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', opacity: 0.85 }}>
                    <span>AERO CHŌKAI DECK • {mode === 'sentence-quiz' ? 'COMPREENSÃO DE FRASE' : 'COMPREENSÃO DE PALAVRA'}</span>
                    {isSpeaking && <span className="aero-speaking-pulse">♪ Reproduzindo...</span>}
                  </div>
                  <div className="jp-text" style={{ fontSize: '1.5rem', fontWeight: 900, marginTop: 10, minHeight: 42 }}>
                    {picked !== null
                      ? mode === 'sentence-quiz'
                        ? currentSent?.ja
                        : `${currentVocab?.w} (${currentVocab?.r} — ${currentVocab?.rm})`
                      : '● ● ●  Ouça atentamente e escolha a resposta abaixo  ● ● ●'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="aero-btn aero-btn-blue"
                    onClick={() =>
                      playClip(
                        mode === 'sentence-quiz'
                          ? currentSent?.ja || ''
                          : currentVocab?.r || currentVocab?.w || ''
                      )
                    }
                  >
                    <Volume2 size={18} /> Ouvir Novamente (<kbd className="aero-kbd">R</kbd>)
                  </button>
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass"
                    onClick={() =>
                      playClip(
                        mode === 'sentence-quiz'
                          ? currentSent?.ja || ''
                          : currentVocab?.r || currentVocab?.w || '',
                        0.62
                      )
                    }
                  >
                    <RotateCcw size={15} /> Bem Devagar 0.62× (<kbd className="aero-kbd">S</kbd>)
                  </button>
                </div>
              </div>

              <div className="grid-2" style={{ gap: 10 }}>
                {options.map((opt, idx) => {
                  const correct =
                    mode === 'sentence-quiz'
                      ? currentSent?.pt
                      : currentVocab
                        ? vocabMean(currentVocab)
                        : '';
                  const cls =
                    picked === null
                      ? ''
                      : opt === correct
                        ? 'correct'
                        : opt === picked
                          ? 'wrong'
                          : '';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={picked !== null}
                      className={`quiz-option ${cls}`}
                      onClick={() => answerMcq(opt)}
                    >
                      <span className="aero-badge badge-soft">{idx + 1}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {mode === 'vocab-quiz' && currentVocab && (
                    <button
                      type="button"
                      className={`aero-btn ${curVocabInSrs ? 'aero-btn-aqua' : 'aero-btn-glass'}`}
                      onClick={() => {
                        playBubbleClick();
                        onAddSrs({
                          kind: 'vocab',
                          id: currentVocab.id,
                          level: currentVocab.lvl,
                          label: currentVocab.w,
                          sublabel: currentVocab.r,
                          meaning: vocabMean(currentVocab),
                        });
                      }}
                    >
                      {curVocabInSrs ? <Check size={15} /> : <Plus size={15} />}
                      {curVocabInSrs ? 'Na Agenda SRS' : 'Salvar no SRS'}
                    </button>
                  )}
                  <button type="button" className="aero-btn aero-btn-green" onClick={() => nextExercise()}>
                    Próximo Áudio → (Enter)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* MODE 3: JAPANESE DICTATION */}
          {mode === 'dictation' && currentVocab && (
            <div style={{ maxWidth: 720, margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="aero-player-deck" style={{ textAlign: 'center' }}>
                <div className="aero-lcd-screen" style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: '0.76rem', opacity: 0.85 }}>
                    DITADO EM KANA — TREINE SEU OUVIDO PARA SONS LONGOS E っ!
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: 6 }}>
                    Dica de significado: {vocabMean(currentVocab)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="aero-btn aero-btn-blue"
                    onClick={() => playClip(currentVocab.r)}
                  >
                    <Volume2 size={18} /> Tocar Palavra
                  </button>
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass"
                    onClick={() => playClip(currentVocab.r, 0.6)}
                  >
                    0.6× Lento
                  </button>
                </div>
              </div>

              <form onSubmit={checkDictation} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input
                  className="aero-input jp-text"
                  style={{ fontSize: '1.45rem', textAlign: 'center', padding: 14 }}
                  placeholder="Digite o que você ouviu (romaji vira ひらがな automaticamente)..."
                  value={dictInput}
                  disabled={dictChecked !== null}
                  onChange={(e) => setDictInput(wanakana.toHiragana(e.target.value, { IMEMode: true }))}
                />
                {dictChecked === null ? (
                  <button type="submit" className="aero-btn aero-btn-green" disabled={!dictInput.trim()}>
                    Conferir Ditado
                  </button>
                ) : (
                  <div
                    className="aero-card"
                    style={{
                      background: dictChecked ? '#dcfce7' : '#ffe4e6',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {dictChecked ? <CheckCircle2 size={22} color="#15803d" /> : <XCircle size={22} color="#be123c" />}
                      <div>
                        <strong className="jp-text" style={{ fontSize: '1.15rem' }}>
                          {currentVocab.w} ({currentVocab.r} — {currentVocab.rm})
                        </strong>
                        <div style={{ fontSize: '0.84rem' }}>{currentVocab.pt.join('; ')}</div>
                      </div>
                    </div>
                    <button type="button" className="aero-btn aero-btn-blue" onClick={() => nextExercise('dictation')}>
                      Próxima Palavra →
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* MODE 4: SHADOWING MEDIA PLAYER */}
          {mode === 'shadowing' && activeShadow && (
            <div style={{ maxWidth: 800, margin: '0 auto', width: '100%' }}>
              <div className="aero-player-deck" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <LevelBadge level={activeShadow.lvl} />
                    <strong style={{ color: '#053969' }}>
                      Aero Shadowing Player — Faixa {(shadowIdx % sentPool.length) + 1} de {sentPool.length}
                    </strong>
                    {isSpeaking && <span className="aero-badge badge-n4">♪ Falando</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <label style={{ fontSize: '0.78rem', fontWeight: 800, color: '#074478' }}>
                      Pausa para repetir:
                    </label>
                    <select
                      className="aero-select"
                      style={{ width: 'auto', padding: '5px 10px' }}
                      value={shadowPauseSec}
                      onChange={(e) => setShadowPauseSec(Number(e.target.value))}
                    >
                      <option value={2}>2 seg</option>
                      <option value={3}>3 seg</option>
                      <option value={5}>5 seg</option>
                      <option value={7}>7 seg</option>
                    </select>
                  </div>
                </div>

                <div className="aero-lcd-screen" style={{ textAlign: 'center', padding: '26px 20px' }}>
                  <div className="jp-text" style={{ fontSize: '1.65rem', fontWeight: 900, lineHeight: 1.5 }}>
                    {shadowHideText ? '♪ Modo Escuta Pura (Texto Oculto) ♪' : activeShadow.ja}
                  </div>
                  <div style={{ fontSize: '0.98rem', color: '#99f6e4', marginTop: 10, fontWeight: 700 }}>
                    {shadowHideText ? 'Repita em voz alta acompanhando o ritmo do áudio!' : activeShadow.pt}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass"
                    onClick={() => setShadowIdx((i) => (i - 1 + sentPool.length) % sentPool.length)}
                  >
                    <SkipBack size={16} /> Anterior
                  </button>
                  <button
                    type="button"
                    className={`aero-btn ${shadowPlaying ? 'aero-btn-coral' : 'aero-btn-green'}`}
                    style={{ padding: '12px 28px', fontSize: '1rem' }}
                    onClick={() => {
                      playBubbleClick();
                      if (shadowPlaying) {
                        stopSpeech();
                        setIsSpeaking(false);
                        if (shadowTimerRef.current) clearTimeout(shadowTimerRef.current);
                        setShadowPlaying(false);
                      } else {
                        setShadowPlaying(true);
                      }
                    }}
                  >
                    {shadowPlaying ? <Pause size={18} /> : <Play size={18} />}
                    {shadowPlaying ? 'Pausar Shadowing' : 'Iniciar Playlist Contínua'}
                  </button>
                  <button
                    type="button"
                    className="aero-btn aero-btn-glass"
                    onClick={() => setShadowIdx((i) => (i + 1) % sentPool.length)}
                  >
                    Próxima <SkipForward size={16} />
                  </button>
                  <button
                    type="button"
                    className="aero-btn aero-btn-aqua aero-btn-sm"
                    onClick={() => setShadowHideText((h) => !h)}
                  >
                    {shadowHideText ? 'Mostrar Texto' : 'Ocultar Texto'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
