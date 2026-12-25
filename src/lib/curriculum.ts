import type { GrammarItem, JlptLevel, KanjiItem, VocabItem } from '../types';

export interface StudyStage {
  id: string;        // e.g. "N5-S1"
  level: JlptLevel;
  stageNumber: number;
  moduleIndex: number;
  title: string;
  vocab: VocabItem[];
  kanji: KanjiItem[];
  grammar: GrammarItem[];
}

export interface StudyModule {
  id: string;
  level: JlptLevel;
  index: number;
  title: string;
  subtitle: string;
  stages: StudyStage[];
}

const COMPLETED_STAGES_KEY = 'aeronihongo_completed_stages_v1';

export function loadCompletedStages(): Set<string> {
  try {
    const raw = localStorage.getItem(COMPLETED_STAGES_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function markStageCompleted(stageId: string): Set<string> {
  const next = loadCompletedStages();
  next.add(stageId);
  try {
    localStorage.setItem(COMPLETED_STAGES_KEY, JSON.stringify(Array.from(next)));
  } catch {
    // ignore
  }
  return next;
}

const MODULE_TITLES: Record<JlptLevel, { title: string; subtitle: string }[]> = {
  N5: [
    { title: 'Módulo 1 — Primeiros Passos', subtitle: 'Cumprimentos, pessoas, partículas essenciais e primeiros kanjis' },
    { title: 'Módulo 2 — Rotina e Cotidiano', subtitle: 'Verbos diários, horários, dias e ações em casa' },
    { title: 'Módulo 3 — Cidade e Deslocamento', subtitle: 'Lugares, transporte, direções e pedidos educados' },
    { title: 'Módulo 4 — Comida, Compras e Números', subtitle: 'Restaurantes, preços, adjetivos e preferências' },
    { title: 'Módulo 5 — Tempo, Clima e Estações', subtitle: 'Passado, planos futuros e conversas naturais' },
    { title: 'Módulo 6 — Convívio e Descrições', subtitle: 'Família, amigos, comparações e permissões' },
    { title: 'Módulo 7 — Consolidação N5', subtitle: 'Fechamento de todo o vocabulário, kanjis e gramática N5' },
  ],
  N4: [
    { title: 'Módulo 1 — Conversação Fluida', subtitle: 'Potencial, planos, intenções e novos kanjis intermediários' },
    { title: 'Módulo 2 — Relações e Favores', subtitle: 'Dar e receber ações (あげる・くれる・もらう) e cortesia' },
    { title: 'Módulo 3 — Condições e Causas', subtitle: 'Condicionais (たら・ば・なら・と) e explicações naturais' },
    { title: 'Módulo 4 — Voz Passiva e Causativa', subtitle: 'Expressar experiências, permissões e mudanças de estado' },
    { title: 'Módulo 5 — Aparência, Relatos e Nuances', subtitle: 'そうだ・ようだ・らしい e comunicação no trabalho' },
    { title: 'Módulo 6 — Consolidação N4', subtitle: 'Keigo introdutório e revisão completa do N4' },
  ],
  N3: [
    { title: 'Módulo 1 — Salto para o Intermediário', subtitle: 'Vocabulário de leitura, opinião e nuances cotidianas' },
    { title: 'Módulo 2 — Argumentação e Contraste', subtitle: 'Conectores de texto, causas formais e comparações N3' },
    { title: 'Módulo 3 — Sociedade e Trabalho', subtitle: 'Termos profissionais, notícias e expressões de registro' },
    { title: 'Módulo 4 — Emoções e Comportamento', subtitle: 'Nuances subjetivas, ênfase e linguagem natural' },
    { title: 'Módulo 5 — Cultura, Mídia e Tecnologia', subtitle: 'Vocabulário de livros, mangás, internet e atualidades' },
    { title: 'Módulo 6 — Processos e Mudanças', subtitle: 'Descrever tendências, resultados e consequências' },
    { title: 'Módulo 7 — Leitura Fluente I', subtitle: 'Expansão forte de kanjis compostos e verbos compostos' },
    { title: 'Módulo 8 — Leitura Fluente II', subtitle: 'Expressões idiomáticas e estruturas de exame N3' },
    { title: 'Módulo 9 — Domínio Avançado N3', subtitle: 'Vocabulário abstrato, ciência, cotidiano e precisão' },
    { title: 'Módulo 10 — Consolidação N3', subtitle: 'Fechamento total de todas as 1.658 palavras e 387 kanjis N3' },
  ],
};

/**
 * Organizes an entire JLPT level's vocabulary, kanjis, and grammar into calm,
 * bite-sized progressive stages grouped into digestible modules (~8-12 stages per module).
 * Every single item in N5/N4/N3 belongs to a stage — zero content lost, zero overwhelm!
 */
export function buildLevelCurriculum(
  level: JlptLevel,
  vocab: VocabItem[],
  kanji: KanjiItem[],
  grammar: GrammarItem[]
): StudyModule[] {
  const vocabPerStage = level === 'N5' ? 10 : level === 'N4' ? 10 : 15;
  const totalStages = Math.max(1, Math.ceil(vocab.length / vocabPerStage));

  // Sort kanjis by frequency/grade so easiest & most frequent kanjis come first!
  const sortedKanji = [...kanji].sort((a, b) => (a.g ?? 99) - (b.g ?? 99) || (a.f ?? 9999) - (b.f ?? 9999));

  const stages: StudyStage[] = [];
  for (let i = 0; i < totalStages; i++) {
    const vStart = i * vocabPerStage;
    const vSlice = vocab.slice(vStart, vStart + vocabPerStage);

    // Distribute kanjis proportionally across stages
    const kStart = Math.floor((i * sortedKanji.length) / totalStages);
    const kEnd = Math.floor(((i + 1) * sortedKanji.length) / totalStages);
    const kSlice = sortedKanji.slice(kStart, kEnd);

    // Distribute grammar points proportionally across stages
    const gStart = Math.floor((i * grammar.length) / totalStages);
    const gEnd = Math.floor(((i + 1) * grammar.length) / totalStages);
    const gSlice = grammar.slice(gStart, gEnd);

    const previewWords = vSlice.slice(0, 3).map((v) => v.w).join('・');
    stages.push({
      id: `${level}-S${i + 1}`,
      level,
      stageNumber: i + 1,
      moduleIndex: 0,
      title: `Etapa ${i + 1} — ${previewWords}`,
      vocab: vSlice,
      kanji: kSlice,
      grammar: gSlice,
    });
  }

  const modDefs = MODULE_TITLES[level];
  const modules: StudyModule[] = [];
  for (let m = 0; m < modDefs.length; m++) {
    const sStart = Math.floor((m * stages.length) / modDefs.length);
    const sEnd = Math.floor(((m + 1) * stages.length) / modDefs.length);
    const modStages = stages.slice(sStart, sEnd).map((s) => ({ ...s, moduleIndex: m }));
    if (modStages.length === 0) continue;
    modules.push({
      id: `${level}-M${m + 1}`,
      level,
      index: m,
      title: modDefs[m].title,
      subtitle: modDefs[m].subtitle,
      stages: modStages,
    });
  }

  return modules;
}
