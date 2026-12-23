# Tanw Aguñ Studio: an Apatani translator

A static web app that translates between **Apatani** (*Tanw Aguñ*, a Tani language of the Ziro valley, Arunachal Pradesh) and English, Hindi and 20 other languages. It also offers dictionary search, Apatani audio, and speech input and output. It runs in the browser and needs no server, so GitHub Pages can host it as it is.

> **For educational, non-commercial use only.** This is a free learning tool, not an official translation service. It is not affiliated with the Apatani Language Development Committee (ALDC), the Apatani Language Society or the dictionaries' authors. The dictionary data belongs to its authors and is used under their terms or with their permission (see [Sources and credits](#sources-and-credits)). Please do not use the app or its data commercially. If you hold rights to any of the data and want it changed or removed, open an issue.

> **Machine translation of Apatani is experimental.** No openly shareable parallel corpus exists, so the engine is built from dictionaries and published grammar, not trained on translations. Compared with 107 sentences from Abraham's 1985 grammar, 55% of the words match from English to Apatani and 55% back; with Hindi it is 57% and 63% (see [Accuracy](#accuracy)). Check anything important with a fluent speaker. Every output shows, word by word, where each Apatani form came from, and it flags guesses and English loans instead of hiding them.

## What it does

- **Both directions.** It translates English → Apatani and Apatani → English, including relative clauses ("The woman who sells vegetables is my aunt"), questions, negation, the person-sensitive tense suffixes (*-du/-do*, *-to/-ne*, *-ci/-kiñdo*), possession, posture existentials, numerals with classifiers, and imperatives.
- **Hindi, directly.** Hindi → Apatani and Apatani → Hindi do not go through English and need no download, network or key. Hindi has its own parser (verb groups like *जाना चाहता हूँ*, *कर रहा था*; postpositions; *ने*; compound verbs) that feeds the same Apatani generator, and its own sentence builder with gender, number and *ने* agreement.
- **Hindi words for the gaps.** In Hindi mode, a word with no Apatani equivalent stays in Hindi, in Devanagari and in its dictionary form, the way speakers mix the two: *सरकार ने नया अस्पताल बनाया* → *सरकार haspatvr niti mwne*. Verbs are borrowed with *mw-* "do", as in the dictionaries' own examples (*चार्ज कर दो* → *चार्ज mwto*). Kept words are coloured, listed under the translation, read aloud by the device's Hindi voice, and understood when translating back. Type Hindi in Devanagari; Hindi in Roman letters is not supported yet.
- **Other languages through English.** 12 Indian languages (Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Nepali, Odia, Punjabi, Tamil, Telugu, Urdu), and Arabic, Chinese, French, German, Japanese, Korean, Russian and Spanish. For each language the app uses, in this order:
  1. the browser's built-in translator (Chrome on a desktop);
  2. on-device Opus-MT models, once you allow them in Settings;
  3. AI mode, if you turned it on.
- **Nearest word when there is no exact match.** An English word the dictionaries lack is replaced by a close dictionary word from WordNet: a synonym, or for concrete nouns and verbs a broader word (*automobile → car → gari*, *tale → narration*). An Apatani word that is not in the dictionaries is read as the closest dictionary spelling (*yasu → yasi*, "water"). Both are marked **≈** in the output and listed in the notes. A word with nothing related nearby is kept as it is, in ⟨brackets⟩.
- **Loans and derived nouns, with evidence.** English nouns that the dictionaries' own Apatani sentences use as loans (*school*, *doctor*, *number*, *restaurant* and 155 more) are kept as they are and cited with that sentence. A noun of action or feeling with no entry of its own is built from its verb with *-nwñ*, the way the dictionaries do (*hope* → *hemi* + *-nwñ* = *heminwñ*). The 2,316 DAL example sentences answer whole-sentence matches (*Welcome!* = *Ayapa ato.*).
- **Context.** About a quarter of Apatani spellings have more than one meaning once tone marks are dropped (*ami*: cat, elder sister, tail, eye), and many English words have several Apatani equivalents (*wash*: *ase* for clothes, *yasw'* for hands, *árè* for the inside of a pot). The translator chooses from the rest of the sentence, without AI or a network:
  1. qualifiers in the dictionary glosses ("to wash, esp. clothing", "(of a non-living thing) old"), matched directly or through WordNet word classes (*shirt* is clothing, *goat* is an animal);
  2. the 1,948 dictionary example sentences: words that appear together there;
  3. tone and glottal marks, when you type them (*milo* 'male' is not *milò* 'husband');
  4. the meanings you picked before. Tap a word to see its other meanings; your pick is remembered with the words around it.

  Tap a word on the English page to read why its meaning was chosen. On 503 held-out dictionary examples with an ambiguous Apatani word, the right meaning goes from 55% without context to 63% with it (`node tests/context-eval.cjs`). Context can be switched off in Settings.
- **Older sources as a fallback.** When neither dictionary has a word, the translators look in STEDT (Sun's 1993 transcription of Abraham 1985 and Simon 1972), P. T. Abraham's 1987 *Apatani–English–Hindi Dictionary* and the Tanilogy dataset, converted to the ALDC alphabet (*music* → *ayu*, *refuse* → *agine*, *accept* → *ladu*). These are older transcriptions without tone marks, so the word's card names the source. 111 example sentences from Abraham's 1985 *Apatani Grammar* (*The dog caught the hen* = *Aki hw paro sw mi cibine*) and Tanilogy's 107 are also used as whole-sentence matches.
- **A word-by-word breakdown.** Each word is shown over its meaning. Tap one to hear it, see which source it comes from, choose another meaning or look it up. Only words that need care are marked: nearest word (≈), built by rule (+), not found (?), and Hindi words that were kept.
- **Translation as you type** for Hindi, English and Apatani. The app also follows a change of script: Devanagari switches it to Hindi, and English switches it back.
- **Hinglish.** Hindi typed in English letters (*mujhe thoda paani chahiye*, *kl hm bazar jaenge*) is read as Hindi on the device. The app shows how it read the text (मुझे थोड़ा पानी चाहिए), and a tap on a word offers its other readings; the choice is remembered. English words used in Hindi (*phone*, *friend*, *help karo*) are understood. In a first run on 110 sentences not used to build it, 96.7% of words were read correctly; those sentences have since been used to improve it. They were written for this project, not collected from users.
- **Apatani voice.** Words are played from **3,686 native-speaker recordings**. An inflected word is stitched together from the recordings of its root and suffix. A formant synthesiser is used only for pieces that have no recording, and the app tells you how much of each sentence is recorded, joined or synthetic. You can download the result as a WAV file.
- **Apatani speech input.** An on-device phone recogniser turns your speech into sounds and offers the closest dictionary words and phrasebook sentences to pick from. It is not free dictation: there is no Apatani speech corpus to train one on.
- **Speech for the other languages.** Voices and speech recognition come from the browser where it supports them. Otherwise an on-device Whisper model handles speech input. English and Hindi work in most desktop browsers. Voices for the other languages depend on the operating system, and **Settings → What works in this browser** lists them for your device.
- **Optional AI mode (bring your own key).** With an Anthropic API key, Claude (`claude-opus-5-6`) checks each sentence against the dictionary entries, example sentences and the rule engine's draft. Every Apatani word it returns is checked against the dictionaries. The key is stored only in your browser and is sent only to `api.anthropic.com`.
- **Dictionary, phrasebook and grammar tables.** 18,653 entries, with everyday words grouped by topic (family, food, animals…), searchable in English, Hindi or Apatani, with Hindi meanings shown in Hindi mode: 12,882 from the two dictionaries and 5,771 from the older sources. Spelling can be shown in ALDC script, everyday spelling, or both.
- **Help train.** A guided tab for Apatani speakers (direct link: `…/#train`). Speakers translate sets of English and Hindi sentences into Apatani, record themselves reading them, and record words the voice has no recording for. Only after a speaker has written their own version does the app show its translation, for them to rate. Nothing leaves the device until the speaker sends it as one ZIP file, by the phone's share menu (email, WhatsApp), as a download plus an email draft, or, if configured, directly through FormSubmit. See [Collecting contributions](#collecting-contributions).
- **Hindi page (हिंदी).** A switch in the header shows the page in English or Hindi, for speakers who read Hindi but not English. The whole page is translated, including settings, grammar tables, phrase notes, sources and Help train with its consent text. A test fails if a text has no Hindi. In Hindi, each sentence to translate is shown in Hindi first, and the translator defaults to Hindi ⇄ Apatani. The dictionary shows its meanings in Hindi as well. A link with `?ui=hi` opens the page in Hindi. The Hindi text is in `js/i18n/hi.js`.
- **Your corrections.** Fix a translation once and the app reuses your version from then on. History, saved phrases and corrections stay in `localStorage`, and you can export or import them as JSON.

## Run it locally

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open <http://localhost:8765>. Speech input needs `localhost` or HTTPS.

## Tests

```bash
node tests/run-tests.cjs
```

The tests run the engines in Node against hand-checked sentence pairs, context cases, round trips, and the dictionary coverage of `tests/sentences_en.txt`.

```bash
node tests/context-eval.cjs --verbose
```

measures what context adds, leaving each dictionary example out of the context data while it is tested.

## Collecting contributions

1. Put the address that should receive contributions in `js/train/config.js` (`email`). For one-click sending without the share menu, also set `formsubmit` to `https://formsubmit.co/<address>`. FormSubmit emails a confirmation link on the first submission, then a random-string address to use in place of the plain one. It keeps reCAPTCHA on and accepts files up to 10 MB.
2. Share the link `https://zephyrsai.github.io/apatani-translator/#train`, or `https://zephyrsai.github.io/apatani-translator/?ui=hi#train` for speakers who read Hindi.
3. Import what arrives:

   ```bash
   python3 -I tools/import_contributions.py ~/Downloads/apatani-contribution-*.zip
   ```

   This checks consent, extracts each file to `collected/` (not tracked by git), converts recordings to 16 kHz mono WAV with ffmpeg, merges everything into `collected/sentences.jsonl`, `words.jsonl` and `own.jsonl`, and reports how often helpers rated the app's translation right.
4. Let the sentences teach the context model, then publish `js/data/context.js`:

   ```bash
   node tools/build_context.cjs --contrib collected
   ```

   Each speaker's sentence is reduced to the words it contains and attached to the dictionary meanings its English translation points to. Only these word lists are published, not the sentences or recordings.

The sentence sets are in `js/train/prompts.js`. The word list (`js/train/words.js`) is generated by `node tools/build_train_words.cjs` from the forms the voice has to stitch or synthesise. Each ZIP holds `contribution.json` (format `tanw-agun-contribution`, version 1) and the recordings under `audio/`.

## Layout

| Path | What it is |
|---|---|
| `js/core/en2ap.js` | English → Apatani: compromise parse → clause structure → SOV generator with person-sensitive suffixes |
| `js/core/ap2en.js` | Apatani → English: morphological analyser (root + suffix chains) → phrases → English generator |
| `js/core/hindi.js` | Hindi word forms: nouns, adjectives, verbs, spelling variants, Devanagari ↔ Roman |
| `js/core/hi2ap.js` | Hindi → Apatani: Hindi parse → the same clause structure and generator as English |
| `js/core/ap2hi.js` | Apatani → Hindi: the same analyser as English → Hindi sentence with agreement |
| `js/core/hinglish.js` | Hindi in English letters → Devanagari: spellings of every Hindi word form, chosen by the words around them; also tells Hinglish from English |
| `js/core/hindi_load.js` | Loads the Hindi files (about 1.3 MB) the first time Hindi is used |
| `js/core/lexindex.js` | Lookups and ranking over both dictionaries |
| `js/core/context.js` | Choosing between meanings by context (qualifiers, examples, word classes, tone marks, your picks) |
| `js/core/numbers.js` | Numerals and classifiers |
| `js/core/pivot.js` | Other languages ↔ English (built-in translator → Opus-MT → AI mode) |
| `js/core/ai.js` | Optional AI mode (Anthropic SDK, structured output, dictionary check) |
| `js/speech/apatani_tts.js` | Apatani voice from native recordings |
| `js/speech/apatani_stt.js` | Apatani phone recogniser + dictionary matching |
| `js/speech/browser_speech.js` | Browser voices, speech recognition, Whisper fallback |
| `js/data/` | `lexicon.js` (*Tanw Aguñ*), `dal.js` (DAL), `grammar.js` (function words, suffixes, phrasebook), `topics.js` (everyday words by topic), `approx.js` (nearest dictionary words, built from WordNet by `tools/build_approx.py`), `loans.js` (English loans attested in the dictionaries' Apatani sentences, `tools/build_loans.cjs`), `extra.js` (STEDT, Abraham 1987 and 1985, and Tanilogy, `tools/build_extra.cjs`, `tools/recover_abraham1985.cjs`), `context.js` (example sentences reduced to the words around each entry, `tools/build_context.cjs`), `semclass.js` (WordNet word classes, `tools/build_semclass.py`), `attest.js`, `ap_attest.js` and `hi_attest.js` (which word speakers use for a meaning, counted in the example sentences, `tools/build_attest.cjs`), `hi_vocab.js` (everyday Hindi words), `hi_gloss.js` (Hindi meanings of the entries) and `hi_examples.js` (Hindi versions of the example sentences), checked by `tools/build_hindi.cjs` |
| `js/train/` | The Help train tab: sentence sets, word list, recorder, ZIP packaging, sending |
| `js/i18n/ui.js`, `js/i18n/hi.js` | The English / हिंदी switch and the Hindi text of the page |
| `tools/` | Scripts that regenerate the data files |
| `reports/` | Research report on Apatani and on the approach taken here |

## Accuracy

`node tests/corpus-eval.cjs --cv` compares the engine's output with all 2,466 example sentences in the sources, with whole-sentence matches switched off and the word counts rebuilt without the sentences being tested (`--hi` for Hindi, `--rev` for the way back, `--src ABR85` for Abraham's sentences only). "Words" is the share of words in common.

| | All 2,466 sentences | Abraham's 107 sentences |
|---|---|---|
| English → Apatani | 38% | 55% |
| Apatani → English | 39% | 55% |
| Hindi → Apatani | 38% | 57% |
| Apatani → Hindi | 47% | 63% |

Before this version, English → Apatani scored 33% on all sentences and Apatani → English 37%, measured the same way.

Two cautions. The grammar rules were written with these sentences in view, so the figures are not a blind test. And the Hindi side of the pairs was written for this project from the English (see [ATTRIBUTION.md](ATTRIBUTION.md)), so it is not an independent reference. A sentence can often be said in more than one way, so a word that does not match is not always wrong.

## Sources and credits

This app exists because of the people who recorded and documented Apatani. Thank you to:

- **The Apatani Language Development Committee (ALDC)**, and Tage Kanno, Hage Yaapa and the other compilers of ***Tanw Aguñ: An Audio Dictionary of the Apatani Language*** (2015, [language.apatani.org](http://language.apatani.org/)), for the main dictionary and the 3,686 native-speaker recordings. Licence: CC BY 4.0.
- **The Apatani Language Project** and Pascal Bouchery, with the Apatani contributors to the ***Dictionary of the Apatani Language*** (2009), for 8,848 entries and 2,338 example sentences. Used for private and educational, non-commercial purposes, as its notice allows.
- **STEDT**, the *Sino-Tibetan Etymological Dictionary and Thesaurus* (James A. Matisoff, ed., University of California, Berkeley), and Sun (1993), whose Apatani records transcribe P. T. Abraham (1985) and Simon (1972): 4,779 words. **Used with permission.**
- **P. T. Abraham** and the **Central Institute of Indian Languages (CIIL)**, Mysore, for the ***Apatani–English–Hindi Dictionary*** (1987): 961 words, and the ***Apatani Grammar*** (1985): 111 example sentences. **Used with permission.**
- **Tanilogy**, for the [language dataset](https://github.com/Tanilogy/language-dataset): 107 example sentences and 31 words in the Hari dialect. **Used with permission.**
- **Mark W. Post and Tage Kanno**, "Apatani phonology and lexicon, with a special focus on tone", *Himalayan Linguistics* 12(1), 2013, which the grammar rules and tone notes follow.
- **Mamta Kumari** (fieldwork 2023), the South Asian Numerals Database and Nending Ommo's numerals in Chan's *Numeral Systems of the World's Languages*, for checking numerals, ordinals and "approximately" (CC BY 4.0).
- **WordNet 3.0**, Princeton University (2006), for nearest words and word classes.
- The speakers who send translations and recordings through **Help train**.

Permission to use STEDT, Abraham (1987, 1985) and Tanilogy was given for this educational, non-commercial project. It does not pass to other projects: anyone reusing this repository should ask the rights holders, and should remove `js/data/dal.js` or ask the Apatani Language Society before any use beyond private and educational, non-commercial use. Licences, file by file, and the code and model licences are in [ATTRIBUTION.md](ATTRIBUTION.md).

## Deploying to GitHub Pages

Push this folder to a repository, then go to **Settings → Pages → Deploy from a branch** and pick `main` / root.
