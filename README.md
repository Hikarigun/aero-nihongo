# AeroNihongo — Estúdio Frutiger Aero de Japonês (N5 → N3)

Uma plataforma completa inspirada na estética **Frutiger Aero anos 2000 (Windows Vista Aero Glass × Mac OS X Aqua × Nintendo Wii)** para estudar japonês do básico ao **JLPT N3**, totalmente em português brasileiro.

## Conteúdo e Recursos

- **Estética Frutiger Aero Autêntica (3 Temas)**: *Vista Sky*, *Aqua Ocean* e *Aurora 2007*, janelas translúcidas de vidro fosco, botões gel brilhantes, bolhas animadas, efeitos sonoros cristalinos (Web Audio API) e mascote evoluível **Mizuki**.
- **Guia de Fundamentos Completo ("Comece Aqui")**:
  - Tabelas interativas e faladas de **Hiragana e Katakana** (básico, Dakuten, Handakuten, Sokuon `っ`, vogais longas e Yōon).
  - **Mestre das Partículas** (15 blocos profundos de N5 a N3 com comparações `は vs が`, `に vs で`, `だけ vs しか`, `のに vs ので`, `ばかり/こそ/さえ`).
  - **Conjugator Interativo ao Vivo** para centenas de verbos Godan, Ichidan, irregulares (`する`, `来る`) e adjetivos (`い` / `な`), além das pegadinhas clássicas.
  - **Contadores Japoneses** (com leituras irregulares destacadas) e **Guia de Keigo** (*Sonkeigo* e *Kenjōgo*).
- **Páginas Completas de Estudo JLPT N5, N4 e N3**:
  - **2.962 vocabulários JLPT N5–N3** (674 N5 + 630 N4 + 1.658 N3) com 100% de traduções em Português, leitura kana, romaji, classe gramatical, áudio TTS e frases de exemplo.
  - **640 kanjis JLPT N5–N3** (84 N5 + 169 N4 + 387 N3) — e **2.383 kanjis totais** — com significados em Português, leituras On'yomi/Kun'yomi, decomposição visual em radicais (`KRADFILE`), palavras compostas e **Pad Interativo de Prática de Escrita**.
  - **280 pontos gramaticais completos** (81 N5 + 98 N4 + 101 N3) com formação, explicação didática em Português e **837 frases de exemplo com Furigana** e tradução PT-BR.
  - **8.575 frases reais** (3.032 pares diretos Japonês ↔ Português do Tatoeba/OPUS + 5.543 frases com Furigana por nível).
- **Arena de Testes Estilo Renshuu + SRS (Repetição Espaçada)**:
  - Sistema de **Maestria 0 → 10** com agendamento SM-2 local (`localStorage`), Agendas de Estudo personalizáveis e backup/restauração em JSON.
  - **10 vetores de treino**: Revisão SRS, Vocab → PT, Kanji → Leitura (com digitação em Hiragana via Romaji→Kana!), PT → Japonês, Kanjis, Partículas em Frases Reais, Gramática N5–N3, Conjugação Verbal/Adjetival, Montar Frases (*Sentence Builder*) e **Simulado Oficial Cronometrado estilo JLPT** com pontuação 0–180!
- **Estúdio de Audição (Chōkai) & Player Aero de Shadowing**:
  - 4 modos de audição (Compreensão de Frases, Compreensão de Palavras, Ditado em Kana e **Player Contínuo de Shadowing** com pausa ajustável para repetir em voz alta) usando vozes japonesas `ja-JP` da Web Speech API com controle de velocidade.
- **Leituras Graduadas (Dokkai N5–N3)**: Textos e diálogos graduados com Furigana e tradução alternáveis, áudio por parágrafo e questões de compreensão estilo JLPT.
- **Dicionário Integrado JP ↔ PT/EN (22.308 palavras + 2.383 kanjis)**: Busca por Português, Romaji, Hiragana, Katakana, Kanji e **busca combinada por radicais**.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

Para recompilar os dados abertos (caso queira atualizar as bases):

```bash
npm run build:data
```

## Créditos e Licenças dos Dados Abertos

- **OpenJLPT** (`evanclan/OpenJLPT`) — Licenciado sob [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **JMdict, KANJIDIC2 & KRADFILE** — Propriedade do [EDRDG (Electronic Dictionary Research and Development Group)](https://www.edrdg.org/), licenciado sob CC-BY-SA-4.0, processado via `scriptin/jmdict-simplified`
- **JMdict Português** (`elementare/jmdict_portuguese`) — Traduções JP-PT da comunidade
- **Tatoeba / OPUS (`ja-pt`)** — Frases paralelas licenciadas sob [CC-BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/)
