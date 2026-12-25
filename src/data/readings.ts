import type { JlptLevel } from '../types';

export interface ReadingPassage {
  id: string;
  level: JlptLevel;
  titleJa: string;
  titleFg: string;
  titlePt: string;
  theme: string;
  readTimeMin: number;
  paragraphs: {
    ja: string;
    fg: string;
    pt: string;
  }[];
  keyVocab: { w: string; r: string; pt: string }[];
  questions: {
    qJa: string;
    qFg: string;
    qPt: string;
    options: string[];
    correctIndex: number;
    explanationPt: string;
  }[];
}

export const GRADED_READINGS: ReadingPassage[] = [
  {
    id: 'n5-morning',
    level: 'N5',
    titleJa: '私の朝',
    titleFg: '{私|わたし}の{朝|あさ}',
    titlePt: 'Minha Manhã',
    theme: 'Rotina Diária',
    readTimeMin: 2,
    paragraphs: [
      {
        ja: '私は毎日六時半に起きます。顔を洗ってから、コーヒーを飲みます。朝ごはんはいつもパンと卵です。',
        fg: '{私|わたし}は{毎日|まいにち}{六時半|ろくじはん}に{起|お}きます。{顔|かお}を{洗|あら}ってから、コーヒーを{飲|の}みます。{朝|あさ}ごはんはいつもパンと{卵|たまご}です。',
        pt: 'Eu acordo todos os dias às 6h30. Depois de lavar o rosto, tomo café. Meu café da manhã é sempre pão e ovo.',
      },
      {
        ja: '七時半に家を出て、駅まで十分歩きます。電車の中で日本の音楽を聴いたり、漢字を勉強したりします。',
        fg: '{七時半|しちじはん}に{家|いえ}を{出|で}て、{駅|えき}まで{十分|じゅっぷん}{歩|ある}きます。{電車|でんしゃ}の{中|なか}で{日本|にほん}の{音楽|おんがく}を{聴|き}いたり、{漢字|かんじ}を{勉強|べんきょう}したりします。',
        pt: 'Saio de casa às 7h30 e caminho 10 minutos até a estação. Dentro do trem, ouço música japonesa e estudo kanji.',
      },
      {
        ja: '学校は九時から始まります。日本語の授業はとても楽しいです。',
        fg: '{学校|がっこう}は{九時|くじ}から{始|はじ}まります。{日本語|にほんご}の{授業|じゅぎょう}はとても{楽|たの}しいです。',
        pt: 'A escola começa às 9h. A aula de japonês é muito divertida.',
      },
    ],
    keyVocab: [
      { w: '起きる', r: 'おきる', pt: 'acordar' },
      { w: '〜てから', r: 'てから', pt: 'depois de fazer ~' },
      { w: '電車', r: 'でんしゃ', pt: 'trem' },
      { w: '授業', r: 'じゅぎょう', pt: 'aula' },
    ],
    questions: [
      {
        qJa: 'この人は何時に家を出ますか。',
        qFg: 'この{人|ひと}は{何時|なんじ}に{家|いえ}を{出|で}ますか。',
        qPt: 'A que horas essa pessoa sai de casa?',
        options: ['六時半 (6:30)', '七時半 (7:30)', '八時 (8:00)', '九時 (9:00)'],
        correctIndex: 1,
        explanationPt: 'No segundo parágrafo: 七時半に家を出て (saio de casa às 7h30). 6h30 é a hora em que acorda.',
      },
      {
        qJa: '電車の中で何をしますか。',
        qFg: '{電車|でんしゃ}の{中|なか}で{何|なに}をしますか。',
        qPt: 'O que ela faz dentro do trem?',
        options: [
          'パンと卵を食べます',
          'コーヒーを飲みます',
          '音楽を聴いたり漢字を勉強したりします',
          '友達と電話で話します',
        ],
        correctIndex: 2,
        explanationPt: 'A estrutura 〜たり〜たりします lista ações como ouvir música (音楽を聴く) e estudar kanji (漢字を勉強する).',
      },
    ],
  },
  {
    id: 'n5-cafe',
    level: 'N5',
    titleJa: '駅前のカフェで',
    titleFg: '{駅前|えきまえ}のカフェで',
    titlePt: 'No Café em Frente à Estação',
    theme: 'Conversação & Pedidos',
    readTimeMin: 2,
    paragraphs: [
      {
        ja: '店員：「いらっしゃいませ！ご注文はお決まりですか。」',
        fg: '{店員|てんいん}：「いらっしゃいませ！ご{注文|ちゅうもん}はお{決|き}まりですか。」',
        pt: 'Atendente: "Bem-vindo! Já decidiu o seu pedido?"',
      },
      {
        ja: 'ルカス：「はい。冷たい抹茶ラテを一つと、チーズケーキを一つください。」',
        fg: 'ルカス：「はい。{冷|つめ}たい{抹茶|まっちゃ}ラテを{一|ひと}つと、チーズケーキを{一|ひと}つください。」',
        pt: 'Lucas: "Sim. Por favor, um matcha latte gelado e um cheesecake."',
      },
      {
        ja: '店員：「こちらでお召し上がりですか、お持ち帰りですか。」',
        fg: '{店員|てんいん}：「こちらでお{召|め}し{上|あ}がりですか、お{持|も}ち{帰|かえ}りですか。」',
        pt: 'Atendente: "Vai consumir aqui ou é para viagem?"',
      },
      {
        ja: 'ルカス：「ここで食べます。窓の近くの席は空いていますか。」店員：「はい、どうぞ。全部で八百五十円です。」',
        fg: 'ルカス：「ここで{食|た}べます。{窓|まど}の{近|ちか}くの{席|せき}は{空|あ}いていますか。」{店員|てんいん}：「はい、どうぞ。{全部|ぜんぶ}で{八百五十円|はっぴゃくごじゅうえん}です。」',
        pt: 'Lucas: "Vou comer aqui. O assento perto da janela está livre?" Atendente: "Sim, fique à vontade. No total são 850 ienes."',
      },
    ],
    keyVocab: [
      { w: '注文', r: 'ちゅうもん', pt: 'pedido' },
      { w: 'お持ち帰り', r: 'おもちかえり', pt: 'para viagem (takeout)' },
      { w: '席', r: 'せき', pt: 'assento' },
      { w: '全部で', r: 'ぜんぶで', pt: 'no total' },
    ],
    questions: [
      {
        qJa: 'ルカスさんはどこで食べますか。',
        qFg: 'ルカスさんはどこで{食|た}べますか。',
        qPt: 'Onde Lucas vai comer?',
        options: ['自分の家で', 'カフェの中で', '電車の中で', '公園で'],
        correctIndex: 1,
        explanationPt: 'Lucas responde ここで食べます ("vou comer aqui", ou seja, dentro do café).',
      },
      {
        qJa: '全部でいくらでしたか。',
        qFg: '{全部|ぜんぶ}でいくらでしたか。',
        qPt: 'Quanto custou no total?',
        options: ['580円', '750円', '850円', '950円'],
        correctIndex: 2,
        explanationPt: '八百五十円 (はっぴゃくごじゅうえん) = 800 + 50 = 850 ienes.',
      },
    ],
  },
  {
    id: 'n5-weekend',
    level: 'N5',
    titleJa: '週末の天気と予定',
    titleFg: '{週末|しゅうまつ}の{天気|てんき}と{予定|よてい}',
    titlePt: 'O Clima e Planos do Fim de Semana',
    theme: 'Clima & Lazer',
    readTimeMin: 2,
    paragraphs: [
      {
        ja: '今週の土曜日は晴れて、暖かくなるそうです。ですから、友達と海へ行く約束をしました。',
        fg: '{今週|こんしゅう}の{土曜日|どようび}は{晴|は}れて、{暖|あたた}かくなるそうです。ですから、{友達|ともだち}と{海|うみ}へ{行|い}く{約束|やくそく}をしました。',
        pt: 'Dizem que neste sábado vai fazer sol e esquentar. Por isso, combinei de ir à praia com amigos.',
      },
      {
        ja: '午前中は泳いだり、写真を撮ったりします。昼ごはんは海の近くのレストランでおいしい魚を食べたいです。',
        fg: '{午前中|ごぜんちゅう}は{泳|およ}いだり、{写真|しゃしん}を{撮|と}ったりします。{昼|ひる}ごはんは{海|うみ}の{近|ちか}くのレストランでおいしい{魚|さかな}を{食|た}べたいです。',
        pt: 'Durante a manhã vamos nadar e tirar fotos. No almoço quero comer um peixe delicioso num restaurante perto do mar.',
      },
      {
        ja: '日曜日は雨が降るかもしれません。家でゆっくり休んで、好きな映画を見るつもりです。',
        fg: '{日曜日|にちようび}は{雨|あめ}が{降|ふ}るかもしれません。{家|いえ}でゆっくり{休|やす}んで、{好|す}きな{映画|えいが}を{見|み}るつもりです。',
        pt: 'No domingo talvez chova. Pretendo descansar tranquilamente em casa e assistir aos meus filmes favoritos.',
      },
    ],
    keyVocab: [
      { w: '約束', r: 'やくそく', pt: 'promessa / combinado' },
      { w: '〜かもしれません', r: 'かもしれません', pt: 'talvez' },
      { w: '〜つもり', r: 'つもり', pt: 'pretender / ter intenção' },
      { w: 'ゆっくり', r: 'ゆっくり', pt: 'com calma / tranquilamente' },
    ],
    questions: [
      {
        qJa: '土曜日に友達とどこへ行きますか。',
        qFg: '{土曜日|どようび}に{友達|ともだち}とどこへ{行|い}きますか。',
        qPt: 'Onde ele vai com os amigos no sábado?',
        options: ['山', '海', '図書館', 'デパート'],
        correctIndex: 1,
        explanationPt: '友達と海へ行く約束をしました — combinou de ir ao mar/praia (海).',
      },
    ],
  },
  {
    id: 'n4-shinkansen',
    level: 'N4',
    titleJa: '初めての新幹線と京都旅行',
    titleFg: '{初|はじ}めての{新幹線|しんかんせん}と{京都|きょうと}{旅行|りょこう}',
    titlePt: 'Primeira Viagem de Trem-Bala e Quioto',
    theme: 'Viagem no Japão',
    readTimeMin: 3,
    paragraphs: [
      {
        ja: '先週の休みを利用して、東京から京都まで初めて新幹線に乗りました。東京駅のホームはとても広くて、少し迷ってしまいましたが、親切な駅員さんが乗り場を教えてくれました。',
        fg: '{先週|せんしゅう}の{休|やす}みを{利用|りよう}して、{東京|とうきょう}から{京都|きょうと}まで{初|はじ}めて{新幹線|しんかんせん}に{乗|の}りました。{東京駅|とうきょうえき}のホームはとても{広|ひろ}くて、{少|すこ}し{迷|まよ}ってしまいましたが、{親切|しんせつ}な{駅員|えきいん}さんが{乗|の}り{場|ば}を{教|おし}えてくれました。',
        pt: 'Aproveitando a folga da semana passada, peguei o shinkansen pela primeira vez de Tóquio até Quioto. A plataforma da estação de Tóquio era muito grande e acabei me perdendo um pouco, mas um funcionário gentil me mostrou o local de embarque.',
      },
      {
        ja: '新幹線は思っていた以上に静かで、ほとんど揺れませんでした。出発してから四十分ぐらいで、右側の窓から真っ白な富士山が見えて、本当に感動しました。',
        fg: '{新幹線|しんかんせん}は{思|おも}っていた{以上|いじょう}に{静|しず}かで、ほとんど{揺|ゆ}れませんでした。{出発|しゅっぱつ}してから{四十分|よんじゅっぷん}ぐらいで、{右側|みぎがわ}の{窓|まど}から{真|ま}っ{白|しろ}な{富士山|ふじさん}が{見|み}えて、{本当|ほんとう}に{感動|かんどう}しました。',
        pt: 'O trem-bala era mais silencioso do que eu imaginava e quase não balançava. Cerca de 40 minutos após a partida, pude ver o Monte Fuji branquinho pela janela direita e fiquei realmente emocionado.',
      },
      {
        ja: '京都に着いてからは、古いお寺を回ったり、宇治抹茶のアイスクリームを食べたりしました。次は紅葉がきれいな秋にもう一度行けたらいいなと思っています。',
        fg: '{京都|きょうと}に{着|つ}いてからは、{古|ふる}いお{寺|てら}を{回|まわ}ったり、{宇治抹茶|うじまっちゃ}のアイスクリームを{食|た}べたりしました。{次|つぎ}は{紅葉|こうよう}がきれいな{秋|あき}にもう{一度|いちど}{行|い}けたらいいなと{思|おも}っています。',
        pt: 'Depois de chegar a Quioto, visitei templos antigos e comi sorvete de chá verde de Uji. Estou pensando que seria ótimo poder ir mais uma vez no outono, quando as folhas vermelhas ficam lindas.',
      },
    ],
    keyVocab: [
      { w: '迷ってしまう', r: 'まよってしまう', pt: 'acabar se perdendo' },
      { w: '〜てくれる', r: 'てくれる', pt: 'fazer algo como favor para mim' },
      { w: '〜以上に', r: 'いじょうに', pt: 'mais do que ~' },
      { w: '紅葉', r: 'こうよう', pt: 'folhagem de outono' },
    ],
    questions: [
      {
        qJa: '東京駅で困ったとき、だれが助けてくれましたか。',
        qFg: '{東京駅|とうきょうえき}で{困|こま}ったとき、だれが{助|たす}けてくれましたか。',
        qPt: 'Quando teve dificuldades na estação de Tóquio, quem ajudou?',
        options: ['友達', '親切な駅員さん', 'バスの運転手', '京都の先生'],
        correctIndex: 1,
        explanationPt: '親切な駅員さんが乗り場を教えてくれました ("um funcionário gentil da estação me ensinou a plataforma").',
      },
      {
        qJa: '筆者は次の京都旅行についてどう思っていますか。',
        qFg: '{筆者|ひっしゃ}は{次|つぎ}の{京都|きょうと}{旅行|りょこう}についてどう{思|おも}っていますか。',
        qPt: 'O que o autor pensa sobre a próxima viagem a Quioto?',
        options: [
          'もう行きたくない',
          '冬の雪の時期に行きたい',
          '紅葉がきれいな秋にまた行きたい',
          '次はバスで行く予定だ',
        ],
        correctIndex: 2,
        explanationPt: '次は紅葉がきれいな秋にもう一度行けたらいいなと思っています — gostaria de voltar no outono das folhas vermelhas.',
      },
    ],
  },
  {
    id: 'n4-konbini',
    level: 'N4',
    titleJa: '日本のコンビニが便利な理由',
    titleFg: '{日本|にほん}のコンビニが{便利|べんり}な{理由|りゆう}',
    titlePt: 'Por que as Konbinis Japonesas são tão Convenientes',
    theme: 'Cultura Moderna',
    readTimeMin: 3,
    paragraphs: [
      {
        ja: '日本に住み始めてから、コンビニの便利さに驚きました。二十四時間開いているので、夜遅く帰ってきても、温かいお弁当やおにぎりを買うことができます。',
        fg: '{日本|にほん}に{住|す}み{始|はじ}めてから、コンビニの{便利|べんり}さに{驚|おどろ}きました。{二十四時間|にじゅうよじかん}{開|あ}いているので、{夜遅|よるおそ}く{帰|かえ}ってきても、{温|あたた}かいお{弁当|べんとう}やおにぎりを{買|か}うことができます。',
        pt: 'Depois que comecei a morar no Japão, fiquei surpreso com a praticidade das lojas de conveniência. Como ficam abertas 24 horas, mesmo voltando tarde da noite, dá para comprar marmitas quentes e onigiri.',
      },
      {
        ja: 'それに、食べ物だけではありません。電気代や水道代を払ったり、荷物を送ったり、コンサートのチケットを受け取ったりすることもできます。',
        fg: 'それに、{食|た}べ{物|もの}だけではありません。{電気代|でんきだい}や{水道代|すいどうだい}を{払|はら}ったり、{荷物|にもつ}を{送|おく}ったり、コンサートのチケットを{受|う}け{取|と}ったりすることもできます。',
        pt: 'Além disso, não é só comida. Também dá para pagar conta de luz e água, enviar encomendas e retirar ingressos de shows.',
      },
      {
        ja: '最近では、セルフレジが増えているため、日本語に自信がない人でも簡単に買い物が済ませられるようになりました。',
        fg: '{最近|さいきん}では、セルフレジが{増|ふ}えているため、{日本語|にほんご}に{自信|じしん}がない{人|ひと}でも{簡単|かんたん}に{買|か}い{物|もの}が{済|す}ませられるようになりました。',
        pt: 'Recentemente, como os caixas de autoatendimento têm aumentado, até quem não tem confiança no japonês passou a conseguir fazer compras facilmente.',
      },
    ],
    keyVocab: [
      { w: '〜始める', r: 'はじめる', pt: 'começar a fazer ~' },
      { w: '〜ても', r: 'ても', pt: 'mesmo que ~' },
      { w: '受け取る', r: 'うけとる', pt: 'receber / retirar' },
      { w: '〜ようになる', r: 'ようになる', pt: 'passar a conseguir / tornar-se capaz' },
    ],
    questions: [
      {
        qJa: '本文によると、コンビニでできることではないのはどれですか。',
        qFg: '{本文|ほんぶん}によると、コンビニでできることではないのはどれですか。',
        qPt: 'Segundo o texto, o que NÃO é mencionado como algo possível na konbini?',
        options: ['電気代を払う', '荷物を送る', '病院の予約をする', 'チケットを受け取る'],
        correctIndex: 2,
        explanationPt: 'O texto cita pagar luz/água, enviar encomendas e retirar ingressos, mas não menciona marcar consulta médica (病院の予約).',
      },
    ],
  },
  {
    id: 'n3-aero-design',
    level: 'N3',
    titleJa: '2000年代のデザインと「心地よさ」の再発見',
    titleFg: '2000{年代|ねんだい}のデザインと「{心地|ここち}よさ」の{再発見|さいはっけん}',
    titlePt: 'O Design dos Anos 2000 e a Redescoberta do Conforto Visual',
    theme: 'Cultura & Tecnologia (Frutiger Aero!)',
    readTimeMin: 4,
    paragraphs: [
      {
        ja: '近年、若い世代を中心に、2000年代半ばに流行した「フルティガー・エアロ」と呼ばれるデザイン様式が再び注目を集めている。透き通った水滴や青空、光沢のあるガラスのようなボタンが特徴で、当時はパソコンやゲーム機の画面によく使われていた。',
        fg: '{近年|きんねん}、{若|わか}い{世代|せだい}を{中心|ちゅうしん}に、2000{年代|ねんだい}{半|なか}ばに{流行|りゅうこう}した「フルティガー・エアロ」と{呼|よ}ばれるデザイン{様式|ようしき}が{再|ふたた}び{注目|ちゅうもく}を{集|あつ}めている。{透|す}き{通|とお}った{水滴|すいてき}や{青空|あおぞら}、{光沢|こうたく}のあるガラスのようなボタンが{特徴|とくちょう}で、{当時|とうじ}はパソコンやゲーム{機|き}の{画面|がめん}によく{使|つか}われていた。',
        pt: 'Nos últimos anos, especialmente entre as gerações mais jovens, o estilo de design popular em meados dos anos 2000 chamado "Frutiger Aero" voltou a chamar atenção. Caracterizado por gotas de água cristalinas, céu azul e botões brilhantes como vidro, era muito usado na época em telas de computadores e consoles.',
      },
      {
        ja: '現代のアプリは、情報を整理しやすい一方で、どれも似たような平面的な見た目になりがちだ。それに対して、自然の風景とデジタル技術が調和していたあの頃の表現には、どこか未来への希望が感じられると語る人も少なくない。',
        fg: '{現代|げんだい}のアプリは、{情報|じょうほう}を{整理|せいり}しやすい{一方|いっぽう}で、どれも{似|に}たような{平面的|へいめんてき}な{見|み}た{目|め}になりがちだ。それに{対|たい}して、{自然|しぜん}の{風景|ふうけい}とデジタル{技術|ぎじゅつ}が{調和|ちょうわ}していたあの{頃|ころ}の{表現|ひょうげん}には、どこか{未来|みらい}への{希望|きぼう}が{感|かん}じられると{語|かた}る{人|ひと}も{少|すく}なくない。',
        pt: 'Os aplicativos modernos, embora facilitem organizar informações, tendem a ter todos uma aparência plana parecida. Em contrapartida, não são poucas as pessoas que dizem sentir certa esperança no futuro naquela expressão em que a natureza e a tecnologia digital viviam em harmonia.',
      },
      {
        ja: '語学の学習においても、毎日開きたくなる画面であるかどうかは意外と重要である。たとえ少しずつであっても、心地よい環境で続けることこそが、上達への一番の近道なのかもしれない。',
        fg: '{語学|ごがく}の{学習|がくしゅう}においても、{毎日|まいにち}{開|ひら}きたくなる{画面|がめん}であるかどうかは{意外|いがい}と{重要|じゅうよう}である。たとえ{少|すこ}しずつであっても、{心地|ここち}よい{環境|かんきょう}で{続|つづ}けることこそが、{上達|じょうたつ}への{一番|いちばん}の{近道|ちかみち}なのかもしれない。',
        pt: 'Mesmo no aprendizado de idiomas, ter uma tela que dá vontade de abrir todos os dias é surpreendentemente importante. Mesmo que seja pouco a pouco, continuar em um ambiente agradável pode ser justamente o maior atalho para evoluir.',
      },
    ],
    keyVocab: [
      { w: '〜を中心に', r: 'をちゅうしんに', pt: 'centrado em / principalmente (N3)' },
      { w: '〜一方で', r: 'いっぽうで', pt: 'por outro lado / enquanto (N3)' },
      { w: '〜がち', r: 'がち', pt: 'tender a (algo negativo/repetitivo) (N3)' },
      { w: '〜に対して', r: 'にたいして', pt: 'em contraste com / em relação a (N3)' },
      { w: '〜において', r: 'において', pt: 'em / no âmbito de (N3)' },
      { w: 'たとえ〜ても', r: 'たとえ〜ても', pt: 'mesmo que / ainda que (N3)' },
    ],
    questions: [
      {
        qJa: '現代のアプリのデザインについて、筆者はどのように述べているか。',
        qFg: '{現代|げんだい}のアプリのデザインについて、{筆者|ひっしゃ}はどのように{述|の}べているか。',
        qPt: 'O que o autor afirma sobre o design dos aplicativos modernos?',
        options: [
          '自然の風景が多く使われている',
          '情報を整理しやすいが、似た平面的な見た目になりやすい',
          '2000年代よりも複雑で使いにくい',
          '若い世代にはまったく人気がない',
        ],
        correctIndex: 1,
        explanationPt: '情報を整理しやすい一方で、どれも似たような平面的な見た目になりがちだ ("embora facilite organizar informações, tende a ficar tudo parecido e plano"). Note o ponto gramatical N3 〜がち!',
      },
      {
        qJa: '語学の上達にとって大切だと書かれていることは何か。',
        qFg: '{語学|ごがく}の{上達|じょうたつ}にとって{大切|たいせつ}だと{書|か}かれていることは{何|なに}か。',
        qPt: 'O que o texto aponta como importante para melhorar em um idioma?',
        options: [
          '一日十時間以上勉強すること',
          '紙の辞書だけを使うこと',
          '心地よい環境で少しずつでも続けること',
          '難しい漢字から先に暗記すること',
        ],
        correctIndex: 2,
        explanationPt: 'No último parágrafo: たとえ少しずつであっても、心地よい環境で続けることこそが、上達への一番の近道 — continuar pouco a pouco num ambiente agradável!',
      },
    ],
  },
  {
    id: 'n3-learning-habits',
    level: 'N3',
    titleJa: '「忘れること」を味方にする記憶のしくみ',
    titleFg: '「{忘|わす}れること」を{味方|みかた}にする{記憶|きおく}のしくみ',
    titlePt: 'A Mecânica da Memória: Tornando o "Esquecer" seu Aliado',
    theme: 'Ciência da Aprendizagem (SRS)',
    readTimeMin: 4,
    paragraphs: [
      {
        ja: '新しい単語や漢字をせっかく覚えたのに、数日後にはすっかり忘れてしまい、落ち込んだ経験はだれにでもあるだろう。しかし、心理学の研究によると、「忘れかけた瞬間」に復習することこそが、記憶を定着させる最も効果的な方法だという。',
        fg: '{新|あたら}しい{単語|たんご}や{漢字|かんじ}をせっかく{覚|おぼ}えたのに、{数日後|すうじつご}にはすっかり{忘|わす}れてしまい、{落|お}ち{込|こ}んだ{経験|けいけん}はだれにでもあるだろう。しかし、{心理学|しんりがく}の{研究|けんきゅう}によると、「{忘|わす}れかけた{瞬間|しゅんかん}」に{復習|ふくしゅう}することこそが、{記憶|きおく}を{定着|ていちゃく}させる{最|もっと}も{効果的|こうかてき}な{方法|ほうほう}だという。',
        pt: 'Todo mundo já passou pela experiência de se desanimar ao esquecer completamente, poucos dias depois, palavras ou kanjis que deu tanto trabalho para decorar. Porém, segundo pesquisas de psicologia, revisar exatamente no "instante em que está quase esquecendo" é o método mais eficaz para fixar a memória.',
      },
      {
        ja: 'この仕組みを応用したのが、間隔反復学習（SRS）と呼ばれるシステムである。最初は短い間隔で復習し、正しく答えられるにつれて、三日後、一週間後、一か月後というように間隔を広げていく。',
        fg: 'この{仕組|しく}みを{応用|おうよう}したのが、{間隔反復学習|かんかくはんぷくがくしゅう}（SRS）と{呼|よ}ばれるシステムである。{最初|さいしょ}は{短|みじか}い{間隔|かんかく}で{復習|ふくしゅう}し、{正|ただ}しく{答|こた}えられるにつれて、{三日後|みっかご}、{一週間後|いっしゅうかんご}、{一|いっ}か{月後|げつご}というように{間隔|かんかく}を{広|ひろ}げていく。',
        pt: 'O sistema que aplica esse mecanismo chama-se Repetição Espaçada (SRS). No começo você revisa em intervalos curtos e, à medida que acerta, o intervalo vai se alargando para 3 dias, 1 semana, 1 mês.',
      },
      {
        ja: '間違えることを恐れる必要はない。むしろ、一度忘れて思い出す努力をするたびに、脳のつながりは以前よりずっと強くなるのである。',
        fg: '{間違|まちが}えることを{恐|おそ}れる{必要|ひつよう}はない。むしろ、{一度|いちど}{忘|わす}れて{思|おも}い{出|だ}す{努力|どりょく}をするたびに、{脳|のう}のつながりは{以前|いぜん}よりずっと{強|つよ}くなるのである。',
        pt: 'Não há necessidade de temer errar. Pelo contrário: toda vez que você esquece uma vez e faz o esforço de lembrar, as conexões do cérebro ficam muito mais fortes do que antes.',
      },
    ],
    keyVocab: [
      { w: 'せっかく〜のに', r: 'せっかく〜のに', pt: 'apesar de todo o esforço (N3)' },
      { w: '〜によると', r: 'によると', pt: 'de acordo com (N3)' },
      { w: '〜につれて', r: 'につれて', pt: 'à medida que (N3)' },
      { w: '〜たびに', r: 'たびに', pt: 'toda vez que (N3)' },
    ],
    questions: [
      {
        qJa: '記憶を定着させるために最も効果的だとされているのはいつか。',
        qFg: '{記憶|きおく}を{定着|ていちゃく}させるために{最|もっと}も{効果的|こうかてき}だとされているのはいつか。',
        qPt: 'Quando é considerado o momento mais eficaz para revisar e fixar a memória?',
        options: [
          '覚えた直後に百回書くとき',
          '忘れかけた瞬間に復習するとき',
          'まったく復習しないとき',
          'テストの前の夜だけ見るとき',
        ],
        correctIndex: 1,
        explanationPt: '「忘れかけた瞬間」に復習することこそが、記憶を定着させる最も効果的な方法 — revisar no instante em que está quase esquecendo!',
      },
    ],
  },
];
