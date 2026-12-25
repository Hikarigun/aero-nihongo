// Curated Brazilian Portuguese Fundamentals & Reference Guides (Kana, Particles, Verbs, Counters, Keigo, Study Roadmap)

export interface KanaEntry {
  hira: string;
  kata: string;
  romaji: string;
  tip?: string;
}

export const KANA_ROWS: { label: string; items: (KanaEntry | null)[] }[] = [
  {
    label: 'Vogais (A)',
    items: [
      { hira: 'あ', kata: 'ア', romaji: 'a', tip: 'Sempre aberto como em "água"' },
      { hira: 'い', kata: 'イ', romaji: 'i', tip: 'Como "i" em "ilha"' },
      { hira: 'う', kata: 'ウ', romaji: 'u', tip: 'Lábios relaxados, menos arredondado que no PT' },
      { hira: 'え', kata: 'エ', romaji: 'e', tip: 'Como "é/ê" em "eco"' },
      { hira: 'お', kata: 'オ', romaji: 'o', tip: 'Como "ô" em "olho"' },
    ],
  },
  {
    label: 'K',
    items: [
      { hira: 'か', kata: 'カ', romaji: 'ka' },
      { hira: 'き', kata: 'キ', romaji: 'ki' },
      { hira: 'く', kata: 'ク', romaji: 'ku' },
      { hira: 'け', kata: 'ケ', romaji: 'ke' },
      { hira: 'こ', kata: 'コ', romaji: 'ko' },
    ],
  },
  {
    label: 'S',
    items: [
      { hira: 'さ', kata: 'サ', romaji: 'sa' },
      { hira: 'し', kata: 'シ', romaji: 'shi', tip: 'Som de "xi" (xícara)' },
      { hira: 'す', kata: 'ス', romaji: 'su', tip: 'Frequentemente o "u" fica quase mudo no fim (desu → dess)' },
      { hira: 'せ', kata: 'セ', romaji: 'se' },
      { hira: 'そ', kata: 'ソ', romaji: 'so' },
    ],
  },
  {
    label: 'T',
    items: [
      { hira: 'た', kata: 'タ', romaji: 'ta' },
      { hira: 'ち', kata: 'チ', romaji: 'chi', tip: 'Som de "tchi" (como "tia" no sul/sudeste)' },
      { hira: 'つ', kata: 'ツ', romaji: 'tsu', tip: 'Som de "ts" como em "tsunami"' },
      { hira: 'て', kata: 'テ', romaji: 'te' },
      { hira: 'と', kata: 'ト', romaji: 'to' },
    ],
  },
  {
    label: 'N',
    items: [
      { hira: 'な', kata: 'ナ', romaji: 'na' },
      { hira: 'に', kata: 'ニ', romaji: 'ni' },
      { hira: 'ぬ', kata: 'ヌ', romaji: 'nu' },
      { hira: 'ね', kata: 'ネ', romaji: 'ne' },
      { hira: 'の', kata: 'ノ', romaji: 'no' },
    ],
  },
  {
    label: 'H',
    items: [
      { hira: 'は', kata: 'ハ', romaji: 'ha', tip: 'Como partícula de tópico lê-se "wa"!' },
      { hira: 'ひ', kata: 'ヒ', romaji: 'hi' },
      { hira: 'ふ', kata: 'フ', romaji: 'fu', tip: 'Sopro suave entre os lábios (sem morder o lábio como o F)' },
      { hira: 'へ', kata: 'ヘ', romaji: 'he', tip: 'Como partícula de direção lê-se "e"!' },
      { hira: 'ほ', kata: 'ホ', romaji: 'ho' },
    ],
  },
  {
    label: 'M',
    items: [
      { hira: 'ま', kata: 'マ', romaji: 'ma' },
      { hira: 'み', kata: 'ミ', romaji: 'mi' },
      { hira: 'む', kata: 'ム', romaji: 'mu' },
      { hira: 'め', kata: 'メ', romaji: 'me' },
      { hira: 'も', kata: 'モ', romaji: 'mo' },
    ],
  },
  {
    label: 'Y',
    items: [
      { hira: 'や', kata: 'ヤ', romaji: 'ya' },
      null,
      { hira: 'ゆ', kata: 'ユ', romaji: 'yu' },
      null,
      { hira: 'よ', kata: 'ヨ', romaji: 'yo' },
    ],
  },
  {
    label: 'R',
    items: [
      { hira: 'ら', kata: 'ラ', romaji: 'ra', tip: 'R brando como em "caro" (nunca "carro")' },
      { hira: 'り', kata: 'リ', romaji: 'ri' },
      { hira: 'る', kata: 'ル', romaji: 'ru' },
      { hira: 'れ', kata: 'レ', romaji: 're' },
      { hira: 'ろ', kata: 'ロ', romaji: 'ro' },
    ],
  },
  {
    label: 'W / N',
    items: [
      { hira: 'わ', kata: 'ワ', romaji: 'wa' },
      null,
      null,
      null,
      { hira: 'を', kata: 'ヲ', romaji: 'wo (o)', tip: 'Usado apenas como partícula de objeto direto (som "o")' },
    ],
  },
  {
    label: 'N silábico',
    items: [
      { hira: 'ん', kata: 'ン', romaji: 'n', tip: 'Tem 1 batida (mora) inteira própria! Ex: にほん = ni-ho-n' },
      null,
      null,
      null,
      null,
    ],
  },
];

export const KANA_DAKUTEN_ROWS: { label: string; items: KanaEntry[] }[] = [
  {
    label: 'G (が)',
    items: [
      { hira: 'が', kata: 'ガ', romaji: 'ga' },
      { hira: 'ぎ', kata: 'ギ', romaji: 'gi' },
      { hira: 'ぐ', kata: 'グ', romaji: 'gu' },
      { hira: 'げ', kata: 'ゲ', romaji: 'ge' },
      { hira: 'ご', kata: 'ゴ', romaji: 'go' },
    ],
  },
  {
    label: 'Z (ざ)',
    items: [
      { hira: 'ざ', kata: 'ザ', romaji: 'za' },
      { hira: 'じ', kata: 'ジ', romaji: 'ji' },
      { hira: 'ず', kata: 'ズ', romaji: 'zu' },
      { hira: 'ぜ', kata: 'ゼ', romaji: 'ze' },
      { hira: 'ぞ', kata: 'ゾ', romaji: 'zo' },
    ],
  },
  {
    label: 'D (だ)',
    items: [
      { hira: 'だ', kata: 'ダ', romaji: 'da' },
      { hira: 'ぢ', kata: 'ヂ', romaji: 'ji (di)' },
      { hira: 'づ', kata: 'ヅ', romaji: 'zu (du)' },
      { hira: 'で', kata: 'デ', romaji: 'de' },
      { hira: 'ど', kata: 'ド', romaji: 'do' },
    ],
  },
  {
    label: 'B (ば)',
    items: [
      { hira: 'ば', kata: 'バ', romaji: 'ba' },
      { hira: 'び', kata: 'ビ', romaji: 'bi' },
      { hira: 'ぶ', kata: 'ブ', romaji: 'bu' },
      { hira: 'べ', kata: 'ベ', romaji: 'be' },
      { hira: 'ぼ', kata: 'ボ', romaji: 'bo' },
    ],
  },
  {
    label: 'P (ぱ)',
    items: [
      { hira: 'ぱ', kata: 'パ', romaji: 'pa' },
      { hira: 'ぴ', kata: 'ピ', romaji: 'pi' },
      { hira: 'ぷ', kata: 'プ', romaji: 'pu' },
      { hira: 'ぺ', kata: 'ペ', romaji: 'pe' },
      { hira: 'ぽ', kata: 'ポ', romaji: 'po' },
    ],
  },
];

export interface ParticleGuide {
  particle: string;
  reading: string;
  level: 'N5' | 'N4' | 'N3';
  role: string;
  explanation: string;
  watchOut: string;
  examples: { ja: string; fg: string; pt: string }[];
}

export const PARTICLE_GUIDES: ParticleGuide[] = [
  {
    particle: 'は',
    reading: 'wa',
    level: 'N5',
    role: 'Marcador de Tópico ("Quanto a...") e Contraste',
    explanation:
      'Escreve-se は mas pronuncia-se "wa". Define o ASSUNTO sobre o qual vamos falar — o foco informativo fica no que vem DEPOIS de は. Também cria contraste entre duas coisas.',
    watchOut:
      'Não confunda tópico com sujeito! Em 私はすしが好きです, 私 é o tópico ("quanto a mim") e すし é o sujeito gramatical de 好き (marcado por が).',
    examples: [
      { ja: '私はブラジル人です。', fg: '{私|わたし}はブラジル{人|じん}です。', pt: 'Eu sou brasileiro(a). ("Quanto a mim, sou brasileiro.")' },
      { ja: 'コーヒーは飲みますが、紅茶は飲みません。', fg: 'コーヒーは{飲|の}みますが、{紅茶|こうちゃ}は{飲|の}みません。', pt: 'Café eu bebo, mas chá preto não bebo. (contraste)' },
    ],
  },
  {
    particle: 'が',
    reading: 'ga',
    level: 'N5',
    role: 'Marcador de Sujeito / Informação Nova / "Mas"',
    explanation:
      'Aponta diretamente QUEM ou O QUÊ realiza/possui a ação, dando ênfase ao que vem ANTES de が. Obrigatório com palavras interrogativas como sujeito (だれが, 何が) e com adjetivos/verbos de habilidade, preferência e existência (ある, いる, わかる, 好き, 上手).',
    watchOut:
      'Comparação de ouro: 田中さんは先生です (Falando do Tanaka, ele é professor) vs 田中さんが先生です (É o TANAKA quem é o professor!).',
    examples: [
      { ja: '雨が降っています。', fg: '{雨|あめ}が{降|ふ}っています。', pt: 'Está chovendo. (fenômeno/fato novo)' },
      { ja: '日本語が少しわかります。', fg: '{日本語|にほんご}が{少|すこ}しわかります。', pt: 'Eu entendo um pouco de japonês.' },
    ],
  },
  {
    particle: 'を',
    reading: 'o (wo)',
    level: 'N5',
    role: 'Objeto Direto / Ponto de Passagem ou Saída',
    explanation:
      'Marca o alvo direto de um verbo transitivo (o que você come, lê, vê, compra). Também marca o espaço atravessado por verbos de movimento (andar pelo parque, sair de casa, descer do trem).',
    watchOut:
      'Quando o verbo é de deslocamento (歩く andar, 渡る atravessar, 出る sair), を significa "pelo / através de / saindo de"!',
    examples: [
      { ja: '毎日日本語を勉強します。', fg: '{毎日|まいにち}{日本語|にほんご}を{勉強|べんきょう}します。', pt: 'Estudo japonês todos os dias.' },
      { ja: '公園を散歩しました。', fg: '{公園|こうえん}を{散歩|さんぽ}しました。', pt: 'Caminhei pelo parque.' },
    ],
  },
  {
    particle: 'に',
    reading: 'ni',
    level: 'N5',
    role: 'Destino, Tempo Pontual, Local de Existência, Alvo Indireto',
    explanation:
      'É o "pino de localização" do japonês: marca horários/datas exatas (7時に), destino de movimento (日本に行く), onde algo/alguém EXISTE (いる/ある/住む), e o destinatário de uma ação ("para alguém").',
    watchOut:
      'に vs で: use に para EXISTIR/MORAR/CHEGAR (部屋にいます). Use で para AÇÕES dinâmicas acontecendo em um lugar (部屋で勉強します)! Não use に com 今日, 明日, 毎日.',
    examples: [
      { ja: '七時に起きます。', fg: '{七時|しちじ}に{起|お}きます。', pt: 'Acordo às sete horas.' },
      { ja: '友達にプレゼントをあげました。', fg: '{友達|ともだち}にプレゼントをあげました。', pt: 'Dei um presente para um amigo.' },
    ],
  },
  {
    particle: 'で',
    reading: 'de',
    level: 'N5',
    role: 'Local de Ação, Meio/Ferramenta, Causa, Limite',
    explanation:
      'Indica ONDE uma ação acontece ("na biblioteca"), COM QUAL ferramenta/transporte/idioma ("de trem", "de hashi", "em japonês"), e também causa/motivo ("por causa da chuva") ou totalidade ("com 500 ienes").',
    watchOut:
      'Se você está fazendo algo ativo no local (comendo, estudando, trabalhando, comprando), é SEMPRE で — nunca に!',
    examples: [
      { ja: '図書館で本を読みます。', fg: '{図書館|としょかん}で{本|ほん}を{読|よ}みます。', pt: 'Leio livros na biblioteca.' },
      { ja: '日本語で話しましょう。', fg: '{日本語|にほんご}で{話|はな}しましょう。', pt: 'Vamos conversar em japonês!' },
    ],
  },
  {
    particle: 'へ',
    reading: 'e',
    level: 'N5',
    role: 'Direção ("rumo a / em direção a")',
    explanation:
      'Escreve-se へ mas pronuncia-se "e". Indica a direção geral de movimento com 行く (ir), 来る (vir) e 帰る (voltar). É ligeiramente mais suave/poético que に.',
    watchOut:
      'Na escrita de cartas/mensagens, 田中さんへ significa "Para Tanaka-san".',
    examples: [
      { ja: '来年、日本へ行きたいです。', fg: '{来年|らいねん}、{日本|にほん}へ{行|い}きたいです。', pt: 'Ano que vem quero ir para o Japão.' },
    ],
  },
  {
    particle: 'の',
    reading: 'no',
    level: 'N5',
    role: 'Posse, Ligação de Substantivos ("de") e Nominalizador',
    explanation:
      'Conecta dois substantivos: A の B significa "B de A" (sempre de trás para frente em relação ao português!). Também transforma verbos em substantivos (食べるのが好き = gosto de comer).',
    watchOut:
      'Ordem invertida! "O livro do professor" = 先生の本 (professor の livro), nunca 本の先生!',
    examples: [
      { ja: 'これは私の辞書です。', fg: 'これは{私|わたし}の{辞書|じしょ}です。', pt: 'Este é o meu dicionário.' },
      { ja: 'アニメを見るのが好きです。', fg: 'アニメを{見|み}るのが{好|す}きです。', pt: 'Gosto de assistir anime.' },
    ],
  },
  {
    particle: 'と',
    reading: 'to',
    level: 'N5',
    role: '"E" (lista completa), "Com" (companhia) e Citação',
    explanation:
      'Liga substantivos numa lista FECHADA (A e B), indica companhia ("com um amigo"), e marca citações/pensamentos antes de 言う (dizer) ou 思う (achar).',
    watchOut:
      'と NUNCA liga duas frases ou adjetivos! Para ligar frases/verbos usa-se forma て ou そして.',
    examples: [
      { ja: '友達と映画を見ました。', fg: '{友達|ともだち}と{映画|えいが}を{見|み}ました。', pt: 'Assisti a um filme com um amigo.' },
      { ja: '明日は晴れると思います。', fg: '{明日|あした}は{晴|は}れると{思|おも}います。', pt: 'Acho que amanhã vai fazer sol.' },
    ],
  },
  {
    particle: 'も',
    reading: 'mo',
    level: 'N5',
    role: '"Também" / Ênfase ("nem sequer", "até mesmo")',
    explanation:
      'Substitui は, が e を quando significa "também". Com palavras interrogativas + verbo negativo (だれも〜ない, 何も〜ない), significa "ninguém / nada".',
    watchOut:
      'も substitui は/が/を completamente (nunca escreva はも ou をも!), mas pode se juntar a に/で/から (日本にも = "no Japão também").',
    examples: [
      { ja: '私も日本語を勉強しています。', fg: '{私|わたし}も{日本語|にほんご}を{勉強|べんきょう}しています。', pt: 'Eu também estou estudando japonês.' },
      { ja: '今日は何も食べませんでした。', fg: '{今日|きょう}は{何|なに}も{食|た}べませんでした。', pt: 'Hoje não comi nada.' },
    ],
  },
  {
    particle: 'から・まで',
    reading: 'kara / made',
    level: 'N5',
    role: '"De/Desde ... até" e "Porque" (から)',
    explanation:
      'Com tempo ou lugar: から = ponto de partida ("desde/de"), まで = ponto final ("até"). Após uma oração completa, から significa "porque / já que".',
    watchOut:
      'Diferença N4: まで ("até continuamente") vs までに ("até o prazo limite de"). Ex: 5時までに送ってください = envie até no máximo às 5h!',
    examples: [
      { ja: '九時から五時まで働きます。', fg: '{九時|くじ}から{五時|ごじ}まで{働|はたら}きます。', pt: 'Trabalho das 9h às 17h.' },
      { ja: '暑いから、窓を開けましょう。', fg: '{暑|あつ}いから、{窓|まど}を{開|あ}けましょう。', pt: 'Como está calor, vamos abrir a janela.' },
    ],
  },
  {
    particle: 'や・とか',
    reading: 'ya / toka',
    level: 'N5',
    role: '"E / coisas como..." (lista aberta)',
    explanation:
      'Ao contrário de と (lista fechada), や (geralmente combinado com など no final) lista apenas ALGUNS exemplos entre outros. とか é a versão coloquial muito usada na fala.',
    watchOut:
      'Use と quando mencionar TODOS os itens; use や〜など quando der exemplos ("como maçã, banana, etc.").',
    examples: [
      { ja: '机の上に本やペンなどがあります。', fg: '{机|つくえ}の{上|うえ}に{本|ほん}やペンなどがあります。', pt: 'Sobre a mesa há coisas como livros e canetas.' },
    ],
  },
  {
    particle: 'より・ほど',
    reading: 'yori / hodo',
    level: 'N4',
    role: 'Comparação ("mais que" / "não tanto quanto")',
    explanation:
      'A は B より [adj] = "A é mais [adj] do que B". Já A は B ほど [adj negativo] = "A não é tão [adj] quanto B". Em N3, ほど também expressa grau extremo ("a ponto de...").',
    watchOut:
      'Lembre que より se gruda no item de REFERÊNCIA ("do que B"): 昨日より暑い = "mais quente do que ontem".',
    examples: [
      { ja: '新幹線はバスより速いです。', fg: '{新幹線|しんかんせん}はバスより{速|はや}いです。', pt: 'O trem-bala é mais rápido do que o ônibus.' },
      { ja: '今日は昨日ほど寒くないです。', fg: '{今日|きょう}は{昨日|きのう}ほど{寒|さむ}くないです。', pt: 'Hoje não está tão frio quanto ontem.' },
    ],
  },
  {
    particle: 'だけ・しか',
    reading: 'dake / shika',
    level: 'N4',
    role: '"Apenas / Somente" (neutro vs ênfase restritiva)',
    explanation:
      'だけ significa "somente" (neutro, aceita verbo afirmativo ou negativo). しか exige SEMPRE verbo NEGATIVO e passa o sentimento de "só isso / nada além disso" (pouco!).',
    watchOut:
      '100円だけあります (Tenho apenas 100 ienes - neutro) vs 100円しかありません (Só tenho 100 ienes — que pouco!).',
    examples: [
      { ja: 'あと五分しかありません！', fg: 'あと{五分|ごふん}しかありません！', pt: 'Só restam 5 minutos!' },
      { ja: '漢字だけ勉強しました。', fg: '{漢字|かんじ}だけ{勉強|べんきょう}しました。', pt: 'Estudei somente kanji.' },
    ],
  },
  {
    particle: 'のに・ので',
    reading: 'noni / node',
    level: 'N4',
    role: '"Apesar de" (のに) vs "Já que / Por isso" (ので)',
    explanation:
      'ので indica causa/motivo de forma mais objetiva e polida do que から. Já のに expressa frustração ou resultado inesperado ("embora / mesmo tendo feito X, aconteceu Y!").',
    watchOut:
      'Substantivos e adjetivos-な precisam de な antes de のに e ので! Ex: 雨なのに (embora esteja chovendo), 静かなので (porque é silencioso).',
    examples: [
      { ja: 'たくさん勉強したのに、テストは難しかったです。', fg: 'たくさん{勉強|べんきょう}したのに、テストは{難|むずか}しかったです。', pt: 'Embora eu tenha estudado muito, a prova foi difícil.' },
      { ja: '電車が遅れたので、遅刻しました。', fg: '{電車|でんしゃ}が{遅|おく}れたので、{遅刻|ちこく}しました。', pt: 'Como o trem atrasou, cheguei atrasado.' },
    ],
  },
  {
    particle: 'ばかり・こそ・さえ',
    reading: 'bakari / koso / sae',
    level: 'N3',
    role: 'Nuances N3: "Só faz isso", "Justamente", "Até mesmo"',
    explanation:
      'ばかり = "nada além de / acabou de fazer" (V-たばかり = acabou de; V-てばかり = só fica fazendo). こそ = dá ênfase forte ("justamente isto!"). さえ = "até mesmo" (caso extremo).',
    watchOut:
      'Em N3 essas três partículas caem MUITO nas questões de Gramática (Bunpō) porque mudam totalmente a emoção da frase!',
    examples: [
      { ja: 'ゲームばかりしていないで、勉強しなさい。', fg: 'ゲームばかりしていないで、{勉強|べんきょう}しなさい。', pt: 'Pare de só jogar videogame e vá estudar.' },
      { ja: 'こちらこそよろしくお願いします。', fg: 'こちらこそよろしくお{願|ねが}いします。', pt: 'Eu é que agradeço / o prazer é todo meu.' },
      { ja: '子供でさえ知っている。', fg: '{子供|こども}でさえ{知|し}っている。', pt: 'Até mesmo uma criança sabe disso.' },
    ],
  },
];

export interface CounterGuide {
  counter: string;
  reading: string;
  useFor: string;
  level: 'N5' | 'N4' | 'N3';
  samples: { n: string; ja: string; r: string; irregular?: boolean }[];
}

export const COUNTER_GUIDES: CounterGuide[] = [
  {
    counter: '〜つ',
    reading: 'tsu',
    useFor: 'Objetos gerais (1 a 10) — salva-vidas no N5!',
    level: 'N5',
    samples: [
      { n: '1', ja: '一つ', r: 'ひとつ' },
      { n: '2', ja: '二つ', r: 'ふたつ' },
      { n: '3', ja: '三つ', r: 'みっつ' },
      { n: '4', ja: '四つ', r: 'よっつ' },
      { n: '5', ja: '五つ', r: 'いつつ' },
      { n: '6', ja: '六つ', r: 'むっつ' },
      { n: '7', ja: '七つ', r: 'ななつ' },
      { n: '8', ja: '八つ', r: 'やっつ' },
      { n: '9', ja: '九つ', r: 'ここのつ' },
      { n: '10', ja: '十', r: 'とお' },
    ],
  },
  {
    counter: '〜人',
    reading: 'nin / ri',
    useFor: 'Pessoas (atenção extrema para 1 e 2!)',
    level: 'N5',
    samples: [
      { n: '1', ja: '一人', r: 'ひとり', irregular: true },
      { n: '2', ja: '二人', r: 'ふたり', irregular: true },
      { n: '3', ja: '三人', r: 'さんにん' },
      { n: '4', ja: '四人', r: 'よにん', irregular: true },
      { n: '5', ja: '五人', r: 'ごにん' },
      { n: 'Quantos?', ja: '何人', r: 'なんにん' },
    ],
  },
  {
    counter: '〜本',
    reading: 'hon / pon / bon',
    useFor: 'Objetos longos e cilíndricos (canetas, garrafas, árvores, guarda-chuvas, filmes)',
    level: 'N5',
    samples: [
      { n: '1', ja: '一本', r: 'いっぽん', irregular: true },
      { n: '2', ja: '二本', r: 'にほん' },
      { n: '3', ja: '三本', r: 'さんぼん', irregular: true },
      { n: '6', ja: '六本', r: 'ろっぽん', irregular: true },
      { n: '8', ja: '八本', r: 'はっぽん', irregular: true },
      { n: '10', ja: '十本', r: 'じゅっぽん', irregular: true },
    ],
  },
  {
    counter: '〜枚',
    reading: 'mai',
    useFor: 'Objetos finos e planos (papel, camisetas, pratos, fotos, ingressos, fatias)',
    level: 'N5',
    samples: [
      { n: '1', ja: '一枚', r: 'いちまい' },
      { n: '2', ja: '二枚', r: 'にまい' },
      { n: '3', ja: '三枚', r: 'さんまい' },
      { n: '4', ja: '四枚', r: 'よんまい' },
      { n: '10', ja: '十枚', r: 'じゅうまい' },
    ],
  },
  {
    counter: '〜匹',
    reading: 'hiki / piki / biki',
    useFor: 'Animais pequenos (gatos, cachorros, peixes, insetos)',
    level: 'N5',
    samples: [
      { n: '1', ja: '一匹', r: 'いっぴき', irregular: true },
      { n: '2', ja: '二匹', r: 'にひき' },
      { n: '3', ja: '三匹', r: 'さんびき', irregular: true },
      { n: '6', ja: '六匹', r: 'ろっぴき', irregular: true },
      { n: '10', ja: '十匹', r: 'じゅっぴき', irregular: true },
    ],
  },
  {
    counter: '〜台',
    reading: 'dai',
    useFor: 'Máquinas, veículos e eletrônicos (carros, PCs, celulares, bicicletas)',
    level: 'N5',
    samples: [
      { n: '1', ja: '一台', r: 'いちだい' },
      { n: '2', ja: '二台', r: 'にだい' },
      { n: '3', ja: '三台', r: 'さんだい' },
      { n: '4', ja: '四台', r: 'よんだい' },
    ],
  },
  {
    counter: '〜冊',
    reading: 'satsu',
    useFor: 'Livros, cadernos, mangás, revistas',
    level: 'N5',
    samples: [
      { n: '1', ja: '一冊', r: 'いっさつ', irregular: true },
      { n: '2', ja: '二冊', r: 'にさつ' },
      { n: '8', ja: '八冊', r: 'はっさつ', irregular: true },
      { n: '10', ja: '十冊', r: 'じゅっさつ', irregular: true },
    ],
  },
  {
    counter: '〜杯',
    reading: 'hai / pai / bai',
    useFor: 'Copos, xícaras, tigelas de lámen/arroz',
    level: 'N4',
    samples: [
      { n: '1', ja: '一杯', r: 'いっぱい', irregular: true },
      { n: '2', ja: '二杯', r: 'にはい' },
      { n: '3', ja: '三杯', r: 'さんばい', irregular: true },
      { n: '6', ja: '六杯', r: 'ろっぱい', irregular: true },
    ],
  },
  {
    counter: '〜日 (Dias do mês)',
    reading: 'ka / nichi',
    useFor: 'Datas do calendário (1 a 10 e 14, 20, 24 têm leituras especiais!)',
    level: 'N5',
    samples: [
      { n: 'Dia 1', ja: '一日', r: 'ついたち', irregular: true },
      { n: 'Dia 2', ja: '二日', r: 'ふつか', irregular: true },
      { n: 'Dia 3', ja: '三日', r: 'みっか', irregular: true },
      { n: 'Dia 4', ja: '四日', r: 'よっか', irregular: true },
      { n: 'Dia 5', ja: '五日', r: 'いつか', irregular: true },
      { n: 'Dia 10', ja: '十日', r: 'とおか', irregular: true },
      { n: 'Dia 14', ja: '十四日', r: 'じゅうよっか', irregular: true },
      { n: 'Dia 20', ja: '二十日', r: 'はつか', irregular: true },
      { n: 'Dia 24', ja: '二十四日', r: 'にじゅうよっか', irregular: true },
    ],
  },
  {
    counter: '〜回・〜階',
    reading: 'kai / gai',
    useFor: '回 = vezes (repetições) | 階 = andares de prédio',
    level: 'N5',
    samples: [
      { n: '1 vez / 1º andar', ja: '一回 / 一階', r: 'いっかい', irregular: true },
      { n: '2x / 2º andar', ja: '二回 / 二階', r: 'にかい' },
      { n: '3º andar', ja: '三階', r: 'さんがい', irregular: true },
      { n: '6x / 6º andar', ja: '六回 / 六階', r: 'ろっかい', irregular: true },
    ],
  },
];

export const KEIGO_GUIDE = [
  {
    plain: '行く・来る・いる',
    meaning: 'ir / vir / estar',
    sonkeigo: 'いらっしゃる / おいでになる',
    kenjougo: '参る (まいる) / おる',
    tip: 'Sonkeigo eleva a ação do outro (cliente/chefe); Kenjōgo abaixa a sua própria ação.',
  },
  {
    plain: '食べる・飲む',
    meaning: 'comer / beber',
    sonkeigo: '召し上がる (めしあがる)',
    kenjougo: 'いただく',
    tip: 'Daqui vem "いただきます" antes das refeições!',
  },
  {
    plain: '言う',
    meaning: 'dizer / falar',
    sonkeigo: 'おっしゃる',
    kenjougo: '申す (もうす) / 申し上げる',
    tip: 'Para se apresentar formalmente: "〜と申します" (Chamo-me...).',
  },
  {
    plain: '見る',
    meaning: 'ver / olhar',
    sonkeigo: 'ご覧になる (ごらんになる)',
    kenjougo: '拝見する (はいけんする)',
    tip: 'Muito cobrado em diálogos de escritório e anúncios de N4 e N3.',
  },
  {
    plain: 'する',
    meaning: 'fazer',
    sonkeigo: 'なさる',
    kenjougo: 'いたす',
    tip: 'Ex: "よろしくお願いいたします" (versão super polida de お願いします).',
  },
  {
    plain: '知っている',
    meaning: 'saber / conhecer',
    sonkeigo: 'ご存じだ (ごぞんじだ)',
    kenjougo: '存じ上げている / 存じる',
    tip: 'Fórmula útil: "〜をご存じですか" (O senhor conhece...?).',
  },
];

export const GODAN_TRAPS = [
  { w: '帰る', r: 'かえる', pt: 'voltar para casa', masu: '帰ります', te: '帰って' },
  { w: '走る', r: 'はしる', pt: 'correr', masu: '走ります', te: '走って' },
  { w: '入る', r: 'はいる', pt: 'entrar', masu: '入ります', te: '入って' },
  { w: '知る', r: 'しる', pt: 'saber / conhecer', masu: '知ります', te: '知って' },
  { w: '切る', r: 'きる', pt: 'cortar', masu: '切ります', te: '切って' },
  { w: '要る', r: 'いる', pt: 'precisar', masu: '要ります', te: '要って' },
  { w: '喋る', r: 'しゃべる', pt: 'tagarelar / conversar', masu: '喋ります', te: '喋って' },
  { w: '滑る', r: 'すべる', pt: 'escorregar', masu: '滑ります', te: '滑って' },
];
