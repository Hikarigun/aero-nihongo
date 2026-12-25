import type { JlptLevel, SrsItemKind, SrsRecord, StudySchedule, StudyStats } from '../types';

const SRS_STORAGE_KEY = 'aeronihongo_srs_v1';
const STATS_STORAGE_KEY = 'aeronihongo_stats_v1';
const SCHEDULES_STORAGE_KEY = 'aeronihongo_schedules_v1';

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDefaultStats(): StudyStats {
  return {
    xp: 0,
    streak: 1,
    lastStudyDate: todayStr(),
    totalAnswered: 0,
    totalCorrect: 0,
    listeningMinutes: 0,
    quizzesCompleted: 0,
    dailyGoal: 25,
    todayCount: 0,
    todayDate: todayStr(),
  };
}

export function getDefaultSchedules(): StudySchedule[] {
  return [
    { id: 'sched-n5-vocab', title: 'Vocabulário JLPT N5', kind: 'vocab', level: 'N5', active: true, dailyTarget: 15 },
    { id: 'sched-n5-kanji', title: 'Kanjis Essenciais N5', kind: 'kanji', level: 'N5', active: true, dailyTarget: 8 },
    { id: 'sched-n5-grammar', title: 'Gramática & Partículas N5', kind: 'grammar', level: 'N5', active: true, dailyTarget: 5 },
    { id: 'sched-n4-vocab', title: 'Vocabulário JLPT N4', kind: 'vocab', level: 'N4', active: false, dailyTarget: 15 },
    { id: 'sched-n4-kanji', title: 'Kanjis Intermediários N4', kind: 'kanji', level: 'N4', active: false, dailyTarget: 8 },
    { id: 'sched-n3-vocab', title: 'Vocabulário JLPT N3', kind: 'vocab', level: 'N3', active: false, dailyTarget: 20 },
    { id: 'sched-n3-kanji', title: 'Kanjis Avançados N3', kind: 'kanji', level: 'N3', active: false, dailyTarget: 10 },
  ];
}

export function loadSrsMap(): Record<string, SrsRecord> {
  try {
    const raw = localStorage.getItem(SRS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveSrsMap(map: Record<string, SrsRecord>) {
  try {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function loadStats(): StudyStats {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return getDefaultStats();
    const parsed = { ...getDefaultStats(), ...JSON.parse(raw) } as StudyStats;
    const today = todayStr();
    if (parsed.todayDate !== today) {
      // Check streak continuity
      const prev = new Date(parsed.lastStudyDate + 'T00:00:00');
      const now = new Date(today + 'T00:00:00');
      const diffDays = Math.round((now.getTime() - prev.getTime()) / 86400000);
      if (diffDays > 1) parsed.streak = 0;
      parsed.todayCount = 0;
      parsed.todayDate = today;
    }
    return parsed;
  } catch {
    return getDefaultStats();
  }
}

export function saveStats(stats: StudyStats) {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadSchedules(): StudySchedule[] {
  try {
    const raw = localStorage.getItem(SCHEDULES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : getDefaultSchedules();
  } catch {
    return getDefaultSchedules();
  }
}

export function saveSchedules(schedules: StudySchedule[]) {
  try {
    localStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(schedules));
  } catch {
    // ignore
  }
}

/** Renshuu-inspired SM-2 Mastery update (Mastery 0..10) */
export function recordSrsAnswer(
  map: Record<string, SrsRecord>,
  item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  },
  isCorrect: boolean
): Record<string, SrsRecord> {
  const key = `${item.kind}:${item.id}`;
  const now = Date.now();
  const prev: SrsRecord = map[key] || {
    key,
    kind: item.kind,
    level: item.level,
    label: item.label,
    sublabel: item.sublabel,
    meaning: item.meaning,
    mastery: 0,
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    lapses: 0,
    nextReviewAt: now,
    lastReviewedAt: now,
  };

  let mastery = prev.mastery;
  let ease = prev.ease;
  let intervalDays = prev.intervalDays;
  let reps = prev.reps;
  let lapses = prev.lapses;

  if (isCorrect) {
    mastery = Math.min(10, mastery + 1);
    reps += 1;
    if (reps === 1) intervalDays = 0.25; // 6 hours
    else if (reps === 2) intervalDays = 1;
    else if (reps === 3) intervalDays = 3;
    else intervalDays = Math.min(120, Math.round(intervalDays * ease * 10) / 10);
    ease = Math.min(3.0, +(ease + 0.08).toFixed(2));
  } else {
    mastery = Math.max(1, mastery - 2);
    reps = 0;
    lapses += 1;
    intervalDays = 0.04; // ~1 hour
    ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
  }

  const next: SrsRecord = {
    ...prev,
    label: item.label,
    sublabel: item.sublabel,
    meaning: item.meaning,
    mastery,
    ease,
    intervalDays,
    reps,
    lapses,
    lastReviewedAt: now,
    nextReviewAt: now + intervalDays * 86400000,
  };

  const updated = { ...map, [key]: next };
  saveSrsMap(updated);
  return updated;
}

export function addToSrsDeck(
  map: Record<string, SrsRecord>,
  item: {
    kind: SrsItemKind;
    id: string;
    level: string;
    label: string;
    sublabel: string;
    meaning: string;
  }
): Record<string, SrsRecord> {
  const key = `${item.kind}:${item.id}`;
  if (map[key]) return map;
  const now = Date.now();
  const updated: Record<string, SrsRecord> = {
    ...map,
    [key]: {
      key,
      kind: item.kind,
      level: item.level,
      label: item.label,
      sublabel: item.sublabel,
      meaning: item.meaning,
      mastery: 1,
      ease: 2.5,
      intervalDays: 0,
      reps: 0,
      lapses: 0,
      nextReviewAt: now,
      lastReviewedAt: now,
    },
  };
  saveSrsMap(updated);
  return updated;
}

export function recordStudyProgress(
  stats: StudyStats,
  correctDelta: number,
  totalDelta: number,
  xpDelta: number,
  completedQuiz = false
): StudyStats {
  const today = todayStr();
  let streak = stats.streak;
  if (stats.lastStudyDate !== today) {
    const prev = new Date(stats.lastStudyDate + 'T00:00:00');
    const now = new Date(today + 'T00:00:00');
    const diffDays = Math.round((now.getTime() - prev.getTime()) / 86400000);
    streak = diffDays === 1 ? Math.max(1, streak + 1) : 1;
  } else if (streak === 0) {
    streak = 1;
  }

  const next: StudyStats = {
    ...stats,
    xp: stats.xp + xpDelta,
    streak,
    lastStudyDate: today,
    totalAnswered: stats.totalAnswered + totalDelta,
    totalCorrect: stats.totalCorrect + correctDelta,
    quizzesCompleted: stats.quizzesCompleted + (completedQuiz ? 1 : 0),
    todayCount: (stats.todayDate === today ? stats.todayCount : 0) + totalDelta,
    todayDate: today,
  };
  saveStats(next);
  return next;
}

/** Mizuki mascot evolution tiers (inspired by Renshuu's Kao-chan!) */
export function getMascotRank(xp: number): {
  level: number;
  titlePt: string;
  titleJa: string;
  nextXp: number;
  progressPct: number;
  messagePt: string;
} {
  const level = Math.floor(Math.sqrt(xp / 60)) + 1;
  const curBase = (level - 1) * (level - 1) * 60;
  const nextXp = level * level * 60;
  const progressPct = Math.min(100, Math.round(((xp - curBase) / Math.max(1, nextXp - curBase)) * 100));

  const tiers = [
    { min: 1, pt: 'Gota Curiosa', ja: 'しずく', msg: 'Que bom te ver! Vamos revisar algumas palavras N5 hoje?' },
    { min: 3, pt: 'Bolha Cristalina', ja: 'みずたま', msg: 'Seu ritmo está brilhando! Que tal testar sua audição?' },
    { min: 6, pt: 'Brisa de Esmeralda', ja: 'みどりかぜ', msg: 'Você já domina várias partículas e kanjis. Rumo ao N4!' },
    { min: 10, pt: 'Espírito da Aurora', ja: 'オーロラ', msg: 'Incrível constância! O JLPT N3 já está no horizonte!' },
    { min: 15, pt: 'Guardião Frutiger Aero', ja: 'みずきの達人', msg: 'Maestria cristalina! Seu japonês flui como água pura!' },
  ];
  let chosen = tiers[0];
  for (const t of tiers) {
    if (level >= t.min) chosen = t;
  }
  return {
    level,
    titlePt: chosen.pt,
    titleJa: chosen.ja,
    nextXp,
    progressPct,
    messagePt: chosen.msg,
  };
}

export function getDueItems(map: Record<string, SrsRecord>, level?: JlptLevel): SrsRecord[] {
  const now = Date.now();
  return Object.values(map)
    .filter((r) => r.nextReviewAt <= now && (!level || r.level === level))
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

export function exportAllProgress(): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      srs: loadSrsMap(),
      stats: loadStats(),
      schedules: loadSchedules(),
    },
    null,
    2
  );
}

export function importAllProgress(jsonText: string): boolean {
  try {
    const parsed = JSON.parse(jsonText);
    if (parsed.srs) saveSrsMap(parsed.srs);
    if (parsed.stats) saveStats(parsed.stats);
    if (parsed.schedules) saveSchedules(parsed.schedules);
    return true;
  } catch {
    return false;
  }
}
