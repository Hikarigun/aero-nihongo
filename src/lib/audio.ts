// Web Speech API (ja-JP TTS) + Authentic 2000s Frutiger Aero Web Audio UI Chimes

let audioCtx: AudioContext | null = null;
let soundEffectsEnabled = true;
let preferredVoiceURI: string | null = null;
let speechRate = 0.92;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundEffectsEnabled(enabled: boolean) {
  soundEffectsEnabled = enabled;
}

export function getSoundEffectsEnabled(): boolean {
  return soundEffectsEnabled;
}

export function setSpeechRate(rate: number) {
  speechRate = Math.max(0.5, Math.min(1.4, rate));
}

export function getSpeechRate(): number {
  return speechRate;
}

export function setPreferredVoiceURI(uri: string | null) {
  preferredVoiceURI = uri;
}

export function getJapaneseVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices();
  return all.filter((v) => v.lang.toLowerCase().startsWith('ja'));
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakJapanese(
  text: string,
  options?: { rate?: number; onEnd?: () => void; onStart?: () => void }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    options?.onEnd?.();
    return false;
  }
  const clean = text
    .replace(/\{([^|{}]+)\|[^|{}]+\}/g, '$1')
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/〜/g, '')
    .trim();
  if (!clean) {
    options?.onEnd?.();
    return false;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = 'ja-JP';
  utter.rate = options?.rate ?? speechRate;
  utter.pitch = 1.02;

  const voices = getJapaneseVoices();
  if (voices.length > 0) {
    const chosen =
      (preferredVoiceURI && voices.find((v) => v.voiceURI === preferredVoiceURI)) ||
      voices.find((v) => /nanami|haruka|kyoko|o-ren|google/i.test(v.name)) ||
      voices[0];
    if (chosen) utter.voice = chosen;
  }

  if (options?.onStart) utter.onstart = options.onStart;
  if (options?.onEnd) {
    utter.onend = options.onEnd;
    utter.onerror = options.onEnd;
  }

  window.speechSynthesis.speak(utter);
  return true;
}

/** Glossy Aero water-bubble click sound */
export function playBubbleClick() {
  if (!soundEffectsEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(580, now);
  osc.frequency.exponentialRampToValueAtTime(980, now + 0.065);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.085);
}

/** Wii / Vista Aero harmonic crystal chime on correct answer */
export function playCorrectChime() {
  if (!soundEffectsEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [659.25, 880.0, 1174.66]; // E5, A5, D6 bright aero triad
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + idx * 0.055;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.34);
  });
}

/** Soft glass bump on wrong answer */
export function playWrongTone() {
  if (!soundEffectsEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(195, now + 0.18);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

/** Sparkling Frutiger Aero arpeggio for quiz completion / level up */
export function playLevelUpChord() {
  if (!soundEffectsEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5 E5 G5 C6 E6
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + idx * 0.07;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.58);
  });
}
