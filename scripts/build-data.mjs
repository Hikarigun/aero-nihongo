import fs from 'node:fs/promises';
import path from 'node:path';
import AdmZip from 'adm-zip';

const OUT_DIR = path.resolve('public', 'data');
const OPENJLPT_BASE = 'https://raw.githubusercontent.com/evanclan/OpenJLPT/main/data/json';
const JMDICT_PT_BASE = 'https://raw.githubusercontent.com/elementare/jmdict_portuguese/master';
const OPUS_TATOEBA_URL = 'https://object.pouta.csc.fi/OPUS-Tatoeba/v2023-04-12/moses/ja-pt.txt.zip';

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

function cleanGlosses(arr, limit = 6) {
  const seen = new Set();
  const out = [];
  for (const raw of arr) {
    if (!raw || typeof raw !== 'string') continue;
    const parts = raw.split(/[,;]\s*/).map((s) => s.trim()).filter(Boolean);
    for (const p of parts) {
      const key = p.toLowerCase();
      if (!seen.has(key) && p.length <= 90) {
        seen.add(key);
        out.push(p);
        if (out.length >= limit) return out;
      }
    }
  }
  return out;
}

function isKanjiChar(ch) {
  const code = ch.charCodeAt(0);
  return (code >= 0x4e00 && code <= 0x9fff) || (code >= 0x3400 && code <= 0x4dbf);
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  console.log('1/5 Baixando OpenJLPT (Vocab N5-N1, Kanji N5-N1, Grammar N5-N3)...');

  const levels = ['n5', 'n4', 'n3', 'n2', 'n1'];
  const [vocabByLvl, kanjiByLvl, grammarN5, grammarN4, grammarN3] = await Promise.all([
    Promise.all(levels.map((l) => fetchJson(`${OPENJLPT_BASE}/vocab/${l}.json`))),
    Promise.all(levels.map((l) => fetchJson(`${OPENJLPT_BASE}/kanji/${l}.json`))),
    fetchJson(`${OPENJLPT_BASE}/grammar/n5.json`),
    fetchJson(`${OPENJLPT_BASE}/grammar/n4.json`),
    fetchJson(`${OPENJLPT_BASE}/grammar/n3.json`),
  ]);

  console.log('2/5 Baixando KANJIDIC2-all (PT) e KRADFILE (radicais)...');
  const rel = await fetchJson('https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest');
  const kradAsset = rel.assets.find((a) => a.name.startsWith('kradfile-') && a.name.endsWith('.json.zip'));
  const kanjiAsset = rel.assets.find((a) => a.name.startsWith('kanjidic2-all-') && a.name.endsWith('.json.zip'));

  const [kradBuf, kanjidicBuf, opusBuf] = await Promise.all([
    fetchBuffer(kradAsset.browser_download_url),
    fetchBuffer(kanjiAsset.browser_download_url),
    fetchBuffer(OPUS_TATOEBA_URL),
  ]);

  const kradZip = new AdmZip(kradBuf);
  const kradData = JSON.parse(kradZip.getEntries()[0].getData().toString('utf8'));
  const kradMap = kradData.kanji || {};

  const kdZip = new AdmZip(kanjidicBuf);
  const kdData = JSON.parse(kdZip.getEntries()[0].getData().toString('utf8'));
  const kdPtMap = new Map();
  for (const ch of kdData.characters || []) {
    const ptMeanings = [];
    for (const grp of ch.readingMeaning?.groups || []) {
      for (const m of grp.meanings || []) {
        if (m.lang === 'pt' || m.lang === 'por') {
          ptMeanings.push(m.value);
        }
      }
    }
    if (ptMeanings.length > 0) {
      kdPtMap.set(ch.literal, cleanGlosses(ptMeanings, 6));
    }
  }
  console.log(`   -> KANJIDIC2 PT carregado: ${kdPtMap.size} kanjis com significados oficiais em Português!`);

  console.log('3/5 Baixando JMdict Português (29 bancos de termos)...');
  const ptById = new Map();
  const ptByWordRead = new Map();
  const ptByWord = new Map();
  const commonDictMap = new Map(); // key: word|reading -> { w, r, pt[], pos, score }

  const bankIndices = Array.from({ length: 29 }, (_, i) => i + 1);
  for (let i = 0; i < bankIndices.length; i += 6) {
    const batch = bankIndices.slice(i, i + 6);
    const banks = await Promise.all(
      batch.map((idx) => fetchJson(`${JMDICT_PT_BASE}/term_bank_${idx}.json`))
    );
    for (const bank of banks) {
      for (const entry of bank) {
        const [term, reading, pos, , score, glosses, seqId, tags] = entry;
        if (!Array.isArray(glosses) || glosses.length === 0) continue;

        if (seqId) {
          if (!ptById.has(seqId)) ptById.set(seqId, []);
          const arr = ptById.get(seqId);
          if (arr.length < 8) arr.push(...glosses);
        }
        const wrKey = `${term}|${reading || term}`;
        if (!ptByWordRead.has(wrKey)) ptByWordRead.set(wrKey, []);
        if (ptByWordRead.get(wrKey).length < 8) ptByWordRead.get(wrKey).push(...glosses);

        if (!ptByWord.has(term)) ptByWord.set(term, []);
        if (ptByWord.get(term).length < 8) ptByWord.get(term).push(...glosses);

        // Keep popular/common words for our JP-PT dictionary
        const isPriority = typeof tags === 'string' && (tags.includes('P') || tags.includes('ichi') || tags.includes('news') || score >= 100);
        if (isPriority && term.length <= 16) {
          const r = reading || term;
          const dk = `${term}|${r}`;
          if (!commonDictMap.has(dk)) {
            commonDictMap.set(dk, { w: term, r, pt: [...glosses], pos: (pos || '').split(' ')[0] || '', score: score || 0 });
          } else {
            const existing = commonDictMap.get(dk);
            if (existing.pt.length < 6) existing.pt.push(...glosses);
            if ((score || 0) > existing.score) existing.score = score || 0;
          }
        }
      }
    }
    process.stdout.write(`   -> Bancos ${batch[0]}..${batch[batch.length - 1]} processados\n`);
  }
  console.log(`   -> JMdict-PT indexado: ${ptById.size} jmdict_ids, ${commonDictMap.size} palavras comuns!`);

  // Helper to resolve Portuguese meanings for an OpenJLPT vocab item
  function lookupPt(item) {
    const raw = [];
    if (item.jmdict_id && ptById.has(item.jmdict_id)) raw.push(...ptById.get(item.jmdict_id));
    const wrKey = `${item.word}|${item.reading}`;
    if (ptByWordRead.has(wrKey)) raw.push(...ptByWordRead.get(wrKey));
    if (raw.length === 0 && ptByWord.has(item.word)) raw.push(...ptByWord.get(item.word));
    if (raw.length === 0 && ptByWord.has(item.reading)) raw.push(...ptByWord.get(item.reading));
    return cleanGlosses(raw, 5);
  }

  console.log('4/5 Compilando Kanjis, Vocabulários N5-N3, Frases JP-PT e Dicionário...');

  // --- KANJI ALL ---
  const kanjiLevelRank = new Map(); // char -> 5|4|3|2|1
  const allKanji = [];
  const levelNumMap = { N5: 5, N4: 4, N3: 3, N2: 2, N1: 1 };
  for (let i = 0; i < levels.length; i++) {
    const list = kanjiByLvl[i];
    for (const k of list) {
      kanjiLevelRank.set(k.character, levelNumMap[k.level] || 1);
      allKanji.push({
        c: k.character,
        lvl: k.level,
        s: k.strokes,
        g: k.grade ?? null,
        f: k.freq ?? null,
        rad: k.radical || '',
        rn: k.radical_number ?? null,
        parts: kradMap[k.character] || (k.radical ? [k.radical] : []),
        on: k.onyomi || [],
        kun: k.kunyomi || [],
        pt: kdPtMap.get(k.character) || [],
        en: (k.meanings || []).slice(0, 6),
        words: (k.words || []).slice(0, 8),
      });
    }
  }
  const n5n3Kanji = allKanji.filter((k) => ['N5', 'N4', 'N3'].includes(k.lvl));
  const n5n3KanjiWithPt = n5n3Kanji.filter((k) => k.pt.length > 0).length;
  console.log(`   -> Kanjis totais: ${allKanji.length} (N5-N3: ${n5n3Kanji.length}, com PT oficial: ${n5n3KanjiWithPt}/${n5n3Kanji.length})`);

  // --- OPUS TATOEBA JA-PT SENTENCES ---
  const opusZip = new AdmZip(opusBuf);
  const jaText = opusZip.getEntries().find((e) => e.entryName.endsWith('.ja')).getData().toString('utf8');
  const ptText = opusZip.getEntries().find((e) => e.entryName.endsWith('.pt')).getData().toString('utf8');
  const jaLines = jaText.split('\n');
  const ptLines = ptText.split('\n');

  const seenSentence = new Set();
  const sentencesPt = [];
  const sentencesPtByWord = new Map();

  for (let i = 0; i < Math.min(jaLines.length, ptLines.length); i++) {
    const ja = jaLines[i].trim();
    const pt = ptLines[i].trim();
    if (!ja || !pt || ja.length < 3 || ja.length > 90 || pt.length > 140) continue;
    if (seenSentence.has(ja)) continue;
    seenSentence.add(ja);

    // Estimate JLPT level from kanjis in the sentence
    let minRank = 5; // 5 = N5, 4 = N4, 3 = N3, 2 = N2, 1 = N1
    let kanjiCount = 0;
    for (const ch of ja) {
      if (isKanjiChar(ch)) {
        kanjiCount++;
        const r = kanjiLevelRank.get(ch) ?? 2;
        if (r < minRank) minRank = r;
      }
    }
    if (kanjiCount === 0 && ja.length <= 18) minRank = 5;
    else if (kanjiCount === 0 && ja.length <= 30) minRank = 4;
    const lvl = minRank === 5 ? 'N5' : minRank === 4 ? 'N4' : minRank === 3 ? 'N3' : 'N2+';

    sentencesPt.push({ id: `pt_${sentencesPt.length + 1}`, ja, pt, lvl });
  }
  console.log(`   -> Frases diretas JP-PT (Tatoeba/OPUS): ${sentencesPt.length}`);

  // --- VOCABULARY N5, N4, N3 + FURIGANA SENTENCES + DICTIONARY ---
  const jlptSentences = [];
  const seenJlptSent = new Set();
  const dictEntriesMap = new Map();
  const vocabStats = {};

  for (let i = 0; i < levels.length; i++) {
    const lvlKey = levels[i];
    const lvlUpper = lvlKey.toUpperCase();
    const rawList = vocabByLvl[i];
    const compiled = [];
    let ptMatched = 0;

    for (const item of rawList) {
      const pt = lookupPt(item);
      if (pt.length > 0) ptMatched++;
      const enGlosses = cleanGlosses(
        [...(item.meanings || []), ...((item.senses?.[0]?.glosses) || [])],
        5
      );

      // Find up to 1 matching Portuguese sentence from Tatoeba-PT for N5-N3 short words
      const exList = (item.examples || []).slice(0, 2).map((e) => ({
        ja: e.ja,
        fg: e.furigana || e.ja,
        en: e.en,
      }));

      // Collect furigana-annotated sentences for N5-N3 sentence bank
      if (i < 3) {
        for (const e of exList) {
          if (e.ja && !seenJlptSent.has(e.ja) && e.ja.length <= 85) {
            seenJlptSent.add(e.ja);
            jlptSentences.push({
              id: `jl_${jlptSentences.length + 1}`,
              ja: e.ja,
              fg: e.fg,
              en: e.en,
              lvl: lvlUpper,
              w: item.word,
            });
          }
        }
      }

      const obj = {
        id: item.id,
        w: item.word,
        r: item.reading,
        rm: item.romaji,
        pt,
        en: enGlosses,
        lvl: lvlUpper,
        pos: (item.pos || []).slice(0, 3),
        ex: exList,
      };
      compiled.push(obj);

      // Always add all 7,808 JLPT N5-N1 words to the Dictionary
      const dk = `${item.word}|${item.reading}`;
      if (!dictEntriesMap.has(dk)) {
        dictEntriesMap.set(dk, [
          item.word,
          item.reading,
          pt.slice(0, 3).join('; '),
          enGlosses.slice(0, 3).join('; '),
          lvlUpper,
          (item.pos || [])[0] || '',
        ]);
      }
    }

    vocabStats[lvlUpper] = { total: compiled.length, ptMatched };
    console.log(`   -> Vocab ${lvlUpper}: ${compiled.length} palavras (PT encontrado: ${ptMatched}/${compiled.length} = ${Math.round((ptMatched / compiled.length) * 100)}%)`);

    if (i < 3) {
      await fs.writeFile(path.join(OUT_DIR, `vocab-${lvlKey}.json`), JSON.stringify(compiled));
    }
  }

  // Enrich Dictionary with top ~14,500 additional common JP-PT words from JMdict Português
  const sortedCommon = Array.from(commonDictMap.values()).sort((a, b) => b.score - a.score);
  let extraAdded = 0;
  for (const item of sortedCommon) {
    if (extraAdded >= 14500) break;
    const dk = `${item.w}|${item.r}`;
    if (dictEntriesMap.has(dk)) continue;
    const ptClean = cleanGlosses(item.pt, 3);
    if (ptClean.length === 0) continue;
    dictEntriesMap.set(dk, [
      item.w,
      item.r,
      ptClean.join('; '),
      '',
      '',
      item.pos,
    ]);
    extraAdded++;
  }
  const dictionaryArray = Array.from(dictEntriesMap.values());
  console.log(`   -> Dicionário total compilado: ${dictionaryArray.length} entradas!`);

  // Combine raw grammar N5-N3
  const grammarRaw = [...grammarN5, ...grammarN4, ...grammarN3];

  console.log('5/5 Gravando arquivos otimizados em public/data/...');
  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, 'kanji-all.json'), JSON.stringify(allKanji)),
    fs.writeFile(path.join(OUT_DIR, 'sentences-pt.json'), JSON.stringify(sentencesPt)),
    fs.writeFile(path.join(OUT_DIR, 'sentences-jlpt.json'), JSON.stringify(jlptSentences)),
    fs.writeFile(path.join(OUT_DIR, 'dictionary.json'), JSON.stringify(dictionaryArray)),
    fs.writeFile(path.join(OUT_DIR, 'grammar-raw.json'), JSON.stringify(grammarRaw, null, 2)),
  ]);

  const meta = {
    generatedAt: new Date().toISOString(),
    counts: {
      vocabN5: vocabStats.N5.total,
      vocabN4: vocabStats.N4.total,
      vocabN3: vocabStats.N3.total,
      vocabN5N3: vocabStats.N5.total + vocabStats.N4.total + vocabStats.N3.total,
      vocabPtCoverage: {
        N5: vocabStats.N5.ptMatched,
        N4: vocabStats.N4.ptMatched,
        N3: vocabStats.N3.ptMatched,
      },
      kanjiN5: allKanji.filter((k) => k.lvl === 'N5').length,
      kanjiN4: allKanji.filter((k) => k.lvl === 'N4').length,
      kanjiN3: allKanji.filter((k) => k.lvl === 'N3').length,
      kanjiN5N3: n5n3Kanji.length,
      kanjiTotal: allKanji.length,
      grammarN5: grammarN5.length,
      grammarN4: grammarN4.length,
      grammarN3: grammarN3.length,
      grammarTotal: grammarRaw.length,
      sentencesPt: sentencesPt.length,
      sentencesFurigana: jlptSentences.length,
      sentencesTotal: sentencesPt.length + jlptSentences.length,
      dictionaryTotal: dictionaryArray.length,
    },
    sources: [
      'OpenJLPT (CC-BY-SA-4.0) — Vocabulário, Kanjis e Gramática JLPT',
      'JMdict / EDRDG & JMdict Português — Dicionário JP-PT/EN',
      'KANJIDIC2 & KRADFILE (EDRDG / jmdict-simplified) — Kanjis em Português e Radicais',
      'Tatoeba / OPUS (CC-BY 2.0 FR) — Frases reais Japonês-Português e Furigana',
    ],
  };

  await fs.writeFile(path.join(OUT_DIR, 'meta.json'), JSON.stringify(meta, null, 2));
  console.log('\n=== RESUMO FINAL ===');
  console.log(JSON.stringify(meta.counts, null, 2));
}

main().catch((err) => {
  console.error('Erro ao compilar dados:', err);
  process.exit(1);
});
