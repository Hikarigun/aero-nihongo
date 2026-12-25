// Accurate Japanese Verb & Adjective Conjugation Engine (N5 → N3)
// Supports Godan (v5*), Ichidan (v1), Irregular (する / 来る), i-adjectives (adj-i), na-adjectives (adj-na)

export type WordClass = 'v1' | 'v5' | 'vs' | 'vk' | 'adj-i' | 'adj-na';

export interface ConjugationForm {
  id: string;
  namePt: string;
  level: 'N5' | 'N4' | 'N3';
  japanese: string;
  reading: string;
  explanationPt: string;
}

const GODAN_TABLE: Record<string, { a: string; i: string; e: string; o: string; te: string; ta: string }> = {
  う: { a: 'わ', i: 'い', e: 'え', o: 'お', te: 'って', ta: 'った' },
  く: { a: 'か', i: 'き', e: 'け', o: 'こ', te: 'いて', ta: 'いた' },
  ぐ: { a: 'が', i: 'ぎ', e: 'げ', o: 'ご', te: 'いで', ta: 'いだ' },
  す: { a: 'さ', i: 'し', e: 'せ', o: 'そ', te: 'して', ta: 'した' },
  つ: { a: 'た', i: 'ち', e: 'て', o: 'と', te: 'って', ta: 'った' },
  ぬ: { a: 'な', i: 'に', e: 'ね', o: 'の', te: 'んで', ta: 'んだ' },
  ぶ: { a: 'ば', i: 'び', e: 'べ', o: 'ぼ', te: 'んで', ta: 'んだ' },
  む: { a: 'ま', i: 'み', e: 'め', o: 'も', te: 'んで', ta: 'んだ' },
  る: { a: 'ら', i: 'り', e: 'れ', o: 'ろ', te: 'って', ta: 'った' },
};

export function detectWordClass(pos: string[], word: string, reading: string): WordClass | null {
  if (pos.some((p) => p === 'vk') || word === '来る' || word === 'くる') return 'vk';
  if (pos.some((p) => p === 'vs-i' || p === 'vs-s') || word.endsWith('する')) return 'vs';
  if (pos.some((p) => p === 'v1' || p === 'v1-s')) return 'v1';
  if (pos.some((p) => p.startsWith('v5'))) return 'v5';
  if (pos.some((p) => p === 'adj-i' || p === 'adj-ix')) return 'adj-i';
  if (pos.some((p) => p === 'adj-na')) return 'adj-na';
  // Fallback heuristics for custom input
  if (reading.endsWith('する')) return 'vs';
  return null;
}

export function conjugateWord(
  word: string,
  reading: string,
  wordClass: WordClass
): ConjugationForm[] {
  const r = reading || word;

  if (wordClass === 'vk') {
    const wStem = word.slice(0, -1);
    const rStem = r.slice(0, -2);
    const isKanjiKuru = word.endsWith('来る');
    const preW = isKanjiKuru ? word.slice(0, -2) : word.slice(0, -2);
    const k = isKanjiKuru ? '来' : '';
    const mk = (wTail: string, rTail: string) => ({
      japanese: isKanjiKuru ? `${preW}${k}${wTail}` : `${rStem}${rTail}`,
      reading: `${rStem}${rTail}`,
    });
    return [
      { id: 'dict', namePt: 'Forma Dicionário (Presente Casual)', level: 'N5', japanese: word, reading: r, explanationPt: 'Forma base irregular (kuru — vir).' },
      { id: 'masu', namePt: 'Forma Polida (〜ます)', level: 'N5', ...mk('ます', 'きます'), explanationPt: 'Irregular: 来る vira 来ます (kimasu).' },
      { id: 'nai', namePt: 'Negativa Casual (〜ない)', level: 'N5', ...mk('ない', 'こない'), explanationPt: 'Irregular: a leitura muda para こ (konai)!' },
      { id: 'te', namePt: 'Forma て (Conexão / Pedido)', level: 'N5', ...mk('て', 'きて'), explanationPt: 'Irregular: 来て (kite) — usada em 来てください.' },
      { id: 'ta', namePt: 'Passado Casual (〜た)', level: 'N5', ...mk('た', 'きた'), explanationPt: 'Passado informal: 来た (kita — veio).' },
      { id: 'nakatta', namePt: 'Passado Negativo Casual', level: 'N5', ...mk('なかった', 'こなかった'), explanationPt: 'Troca ない por なかった (konakatta).' },
      { id: 'potential', namePt: 'Forma Potencial ("poder vir")', level: 'N4', ...mk('られる', 'こられる'), explanationPt: 'Irregular: 来られる (korareru).' },
      { id: 'volitional', namePt: 'Forma Volicional ("vamos vir")', level: 'N4', ...mk('よう', 'こよう'), explanationPt: 'Irregular: 来よう (koyō).' },
      { id: 'ba', namePt: 'Condicional ば ("se vier")', level: 'N4', ...mk('れば', 'くれば'), explanationPt: 'Irregular: 来れば (kureba).' },
      { id: 'passive', namePt: 'Forma Passiva', level: 'N4', ...mk('られる', 'こられる'), explanationPt: 'Igual à potencial em 来る (korareru).' },
      { id: 'causative', namePt: 'Forma Causativa ("fazer vir")', level: 'N4', ...mk('させる', 'こさせる'), explanationPt: 'Irregular: 来させる (kosaseru).' },
      { id: 'imperative', namePt: 'Forma Imperativa', level: 'N3', ...mk('い', 'こい'), explanationPt: 'Ordem direta/forte: 来い (koi!).' },
    ];
  }

  if (wordClass === 'vs') {
    const wBase = word.endsWith('する') ? word.slice(0, -2) : word;
    const rBase = r.endsWith('する') ? r.slice(0, -2) : r;
    const mk = (tail: string) => ({ japanese: `${wBase}${tail}`, reading: `${rBase}${tail}` });
    return [
      { id: 'dict', namePt: 'Forma Dicionário (Presente Casual)', level: 'N5', ...mk('する'), explanationPt: 'Verbo irregular する (fazer) ou substantivo + する.' },
      { id: 'masu', namePt: 'Forma Polida (〜ます)', level: 'N5', ...mk('します'), explanationPt: 'する transforma-se em します.' },
      { id: 'nai', namePt: 'Negativa Casual (〜ない)', level: 'N5', ...mk('しない'), explanationPt: 'する transforma-se em しない.' },
      { id: 'te', namePt: 'Forma て (Conexão / Pedido)', level: 'N5', ...mk('して'), explanationPt: 'する transforma-se em して (usada em 〜してください).' },
      { id: 'ta', namePt: 'Passado Casual (〜た)', level: 'N5', ...mk('した'), explanationPt: 'Passado informal: した.' },
      { id: 'nakatta', namePt: 'Passado Negativo Casual', level: 'N5', ...mk('しなかった'), explanationPt: 'Negativa no passado: しなかった.' },
      { id: 'potential', namePt: 'Forma Potencial ("conseguir fazer")', level: 'N4', ...mk('できる'), explanationPt: 'Irregular especial: する vira できる (conseguir/poder)!' },
      { id: 'volitional', namePt: 'Forma Volicional ("vamos...")', level: 'N4', ...mk('しよう'), explanationPt: 'Intenção/convite informal: しよう.' },
      { id: 'ba', namePt: 'Condicional ば ("se fizer")', level: 'N4', ...mk('すれば'), explanationPt: 'Condicional: すれば.' },
      { id: 'passive', namePt: 'Forma Passiva ("ser feito")', level: 'N4', ...mk('される'), explanationPt: 'Voz passiva de する: される.' },
      { id: 'causative', namePt: 'Forma Causativa ("fazer alguém...")', level: 'N4', ...mk('させる'), explanationPt: 'Fazer ou deixar alguém fazer: させる.' },
      { id: 'imperative', namePt: 'Forma Imperativa', level: 'N3', ...mk('しろ'), explanationPt: 'Ordem direta informal: しろ (ou せよ escrito).' },
    ];
  }

  if (wordClass === 'v1') {
    const wStem = word.endsWith('る') ? word.slice(0, -1) : word;
    const rStem = r.endsWith('る') ? r.slice(0, -1) : r;
    const mk = (tail: string) => ({ japanese: `${wStem}${tail}`, reading: `${rStem}${tail}` });
    return [
      { id: 'dict', namePt: 'Forma Dicionário (Presente Casual)', level: 'N5', japanese: word, reading: r, explanationPt: 'Verbo Ichidan (Grupo 2): basta remover o る final para conjugar!' },
      { id: 'masu', namePt: 'Forma Polida (〜ます)', level: 'N5', ...mk('ます'), explanationPt: 'Remove る e adiciona ます.' },
      { id: 'nai', namePt: 'Negativa Casual (〜ない)', level: 'N5', ...mk('ない'), explanationPt: 'Remove る e adiciona ない.' },
      { id: 'te', namePt: 'Forma て (Conexão / Pedido)', level: 'N5', ...mk('て'), explanationPt: 'Remove る e adiciona て.' },
      { id: 'ta', namePt: 'Passado Casual (〜た)', level: 'N5', ...mk('た'), explanationPt: 'Remove る e adiciona た.' },
      { id: 'nakatta', namePt: 'Passado Negativo Casual', level: 'N5', ...mk('なかった'), explanationPt: 'Remove る e adiciona なかった.' },
      { id: 'potential', namePt: 'Forma Potencial ("poder/conseguir")', level: 'N4', ...mk('られる'), explanationPt: 'Remove る e adiciona られる (na fala informal também se ouve れる).' },
      { id: 'volitional', namePt: 'Forma Volicional ("vamos...")', level: 'N4', ...mk('よう'), explanationPt: 'Remove る e adiciona よう.' },
      { id: 'ba', namePt: 'Condicional ば ("se...")', level: 'N4', ...mk('れば'), explanationPt: 'Remove る e adiciona れば.' },
      { id: 'passive', namePt: 'Forma Passiva', level: 'N4', ...mk('られる'), explanationPt: 'Remove る e adiciona られる.' },
      { id: 'causative', namePt: 'Forma Causativa', level: 'N4', ...mk('させる'), explanationPt: 'Remove る e adiciona させる.' },
      { id: 'imperative', namePt: 'Forma Imperativa', level: 'N3', ...mk('ろ'), explanationPt: 'Remove る e adiciona ろ (ordem direta).' },
    ];
  }

  if (wordClass === 'v5') {
    const lastChar = r.slice(-1);
    const row = GODAN_TABLE[lastChar];
    if (!row) return [];
    const wStem = word.slice(0, -1);
    const rStem = r.slice(0, -1);
    const isIku = word === '行く' || r === 'いく' || word.endsWith('行く');
    const isAru = word === 'ある' || word === '有る' || word === '在る';
    const teSuffix = isIku ? 'って' : row.te;
    const taSuffix = isIku ? 'った' : row.ta;
    const naiW = isAru ? 'ない' : `${wStem}${row.a}ない`;
    const naiR = isAru ? 'ない' : `${rStem}${row.a}ない`;
    const nakattaW = isAru ? 'なかった' : `${wStem}${row.a}なかった`;
    const nakattaR = isAru ? 'なかった' : `${rStem}${row.a}なかった`;

    const mk = (tail: string) => ({ japanese: `${wStem}${tail}`, reading: `${rStem}${tail}` });
    return [
      { id: 'dict', namePt: 'Forma Dicionário (Presente Casual)', level: 'N5', japanese: word, reading: r, explanationPt: `Verbo Godan (Grupo 1) terminado em 「${lastChar}」.` },
      { id: 'masu', namePt: 'Forma Polida (〜ます)', level: 'N5', ...mk(`${row.i}ます`), explanationPt: `Muda ${lastChar} para coluna I (${row.i}) + ます.` },
      { id: 'nai', namePt: 'Negativa Casual (〜ない)', level: 'N5', japanese: naiW, reading: naiR, explanationPt: isAru ? 'Exceção importante: a negativa de ある é simplesmente ない!' : `Muda ${lastChar} para coluna A (${row.a}) + ない.` },
      { id: 'te', namePt: 'Forma て (Conexão / Pedido)', level: 'N5', ...mk(teSuffix), explanationPt: isIku ? 'Exceção clássica: 行く vira 行って (itte)!' : `Regra eufônica do Godan: ${lastChar} → ${teSuffix}.` },
      { id: 'ta', namePt: 'Passado Casual (〜た)', level: 'N5', ...mk(taSuffix), explanationPt: `Mesma regra da forma て trocando て/で por た/だ (${taSuffix}).` },
      { id: 'nakatta', namePt: 'Passado Negativo Casual', level: 'N5', japanese: nakattaW, reading: nakattaR, explanationPt: 'Base negativa + なかった.' },
      { id: 'potential', namePt: 'Forma Potencial ("poder/conseguir")', level: 'N4', ...mk(`${row.e}る`), explanationPt: `Muda ${lastChar} para coluna E (${row.e}) + る.` },
      { id: 'volitional', namePt: 'Forma Volicional ("vamos...")', level: 'N4', ...mk(`${row.o}う`), explanationPt: `Muda ${lastChar} para coluna O (${row.o}) + う.` },
      { id: 'ba', namePt: 'Condicional ば ("se...")', level: 'N4', ...mk(`${row.e}ば`), explanationPt: `Muda ${lastChar} para coluna E (${row.e}) + ば.` },
      { id: 'passive', namePt: 'Forma Passiva', level: 'N4', ...mk(`${row.a}れる`), explanationPt: `Muda ${lastChar} para coluna A (${row.a}) + れる.` },
      { id: 'causative', namePt: 'Forma Causativa', level: 'N4', ...mk(`${row.a}せる`), explanationPt: `Muda ${lastChar} para coluna A (${row.a}) + せる.` },
      { id: 'imperative', namePt: 'Forma Imperativa', level: 'N3', ...mk(row.e), explanationPt: `Muda ${lastChar} diretamente para coluna E (${row.e}).` },
    ];
  }

  if (wordClass === 'adj-i') {
    const isIi = word === 'いい' || word === '良い' || r === 'いい';
    const wStem = isIi ? 'よ' : word.slice(0, -1);
    const rStem = isIi ? 'よ' : r.slice(0, -1);
    const mk = (tail: string) => ({ japanese: `${wStem}${tail}`, reading: `${rStem}${tail}` });
    return [
      { id: 'present', namePt: 'Presente Afirmativo', level: 'N5', japanese: word, reading: r, explanationPt: isIi ? 'Adjetivo-い especial: いい vem de よい e usa よ nas conjugações!' : 'Adjetivo-い: conjugado trocando o い final.' },
      { id: 'polite', namePt: 'Presente Polido', level: 'N5', japanese: `${word}です`, reading: `${r}です`, explanationPt: 'Adiciona です diretamente ao adjetivo-い.' },
      { id: 'neg', namePt: 'Negativo Casual (〜くない)', level: 'N5', ...mk('くない'), explanationPt: 'Troca い por くない.' },
      { id: 'past', namePt: 'Passado Afirmativo (〜かった)', level: 'N5', ...mk('かった'), explanationPt: 'Troca い por かった.' },
      { id: 'past_neg', namePt: 'Passado Negativo (〜くなかった)', level: 'N5', ...mk('くなかった'), explanationPt: 'Troca い por くなかった.' },
      { id: 'te', namePt: 'Forma て (〜くて)', level: 'N5', ...mk('くて'), explanationPt: 'Para ligar adjetivos ou indicar causa: troca い por くて.' },
      { id: 'adv', namePt: 'Forma Adverbial (〜く)', level: 'N5', ...mk('く'), explanationPt: 'Modifica verbos (ex: 速く走る — correr rápido): troca い por く.' },
      { id: 'ba', namePt: 'Condicional ば (〜ければ)', level: 'N4', ...mk('ければ'), explanationPt: 'Condicional: troca い por ければ.' },
      { id: 'noun', namePt: 'Substantivação (〜さ)', level: 'N3', ...mk('さ'), explanationPt: 'Transforma em substantivo de grau/qualidade (ex: 高い → 高さ altura).' },
    ];
  }

  // adj-na
  const mk = (tail: string) => ({ japanese: `${word}${tail}`, reading: `${r}${tail}` });
  return [
    { id: 'present', namePt: 'Presente Casual (〜だ)', level: 'N5', ...mk('だ'), explanationPt: 'Adjetivo-な comporta-se como substantivo no fim da frase.' },
    { id: 'mod', namePt: 'Modificando Substantivo (〜な)', level: 'N5', ...mk('な'), explanationPt: 'Antes de um substantivo, exige な (ex: 静かな部屋).' },
    { id: 'polite', namePt: 'Presente Polido (〜です)', level: 'N5', ...mk('です'), explanationPt: 'Polido afirmativo com です.' },
    { id: 'neg', namePt: 'Negativo Casual (〜じゃない)', level: 'N5', ...mk('じゃない'), explanationPt: 'Negativo informal com じゃない (ou ではない).' },
    { id: 'past', namePt: 'Passado Afirmativo (〜だった)', level: 'N5', ...mk('だった'), explanationPt: 'Passado informal com だった.' },
    { id: 'past_neg', namePt: 'Passado Negativo (〜じゃなかった)', level: 'N5', ...mk('じゃなかった'), explanationPt: 'Passado negativo com じゃなかった.' },
    { id: 'te', namePt: 'Forma て (〜で)', level: 'N5', ...mk('で'), explanationPt: 'Conecta com outros adjetivos/orações usando で.' },
    { id: 'adv', namePt: 'Forma Adverbial (〜に)', level: 'N5', ...mk('に'), explanationPt: 'Para modificar verbos (ex: 静かに話す — falar silenciosamente): adiciona に.' },
    { id: 'ba', namePt: 'Condicional ば (〜なら)', level: 'N4', ...mk('なら'), explanationPt: 'Condicional natural para adjetivos-な: adiciona なら.' },
  ];
}
