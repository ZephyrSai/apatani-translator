# Apatani data on GitHub, Hugging Face, Zenodo, Kaggle and archives

Research date: 2026-12-14. Language: Apatani (ISO 639-3 `apt`, Glottocode `apat1240`; also Tanii, Tanw, Apa Tani).

**Scope.** This note is a sweep of code and data hosts: GitHub (`gh` repo and code search, plus the lexibank, cldf-datasets, concepticon and glottolog orgs), Hugging Face (Hub API, full-text search, datasets-server), Zenodo, Kaggle, OSF/SHARE, PARADISEC, ELAR, CIIL Sanchika and the Internet Archive.

**Not repeated here.** Things the translator already uses or has ruled out: Tanw Aguñ, DAL, WordNet, tade10/apatani-translator, m2mTani-MT, GlotCC, Tonja et al., the BSI New Testament and the Living Tongues dictionary.

**Sibling notes.** Two notes in this folder were written at the same time and cover some of the same finds in more depth:
- `lexical_databases.md` covers STEDT (larc-iu/stedt), PanLex, ASJP, Peiros, DiACL, Wiktionary, the numeral sets and Tanilogy.
- `texts_and_documents.md` covers Abraham 1985 and 1987, PARADISEC CCLD08, the CIIL Sanchika records, Jolly 1965 and the blogs.

Where a find is covered there, this note gives only the repository-level facts and points to that note.

**Handling downloads.** Everything I downloaded is under `(local scratch folder)/dl/<name>/`. That scratchpad is temporary, so copy anything you want to keep. Downloads were read only as data: `python3 -I`, `grep`, and a small pure-Python parquet reader that I wrote, kept outside the download folders at `(local scratch folder)/tools/pq.py`. No downloaded script, notebook or build file was run.

## Bottom line

- **There is no sizeable, openly licensed Apatani dataset on GitHub, Hugging Face, Zenodo, Kaggle or OSF** beyond the ones you already know. Every Hub dataset tagged `apt` is either a tiny web-crawl slice, a Bible-derived set, or a copy of one of those.
- **The biggest find is not on a code host. It is on the Internet Archive:** a scan of P. T. Abraham's 1987 *Apatani–English–Hindi Dictionary* (CIIL), with OCR text.
  - I can parse about 2,050 headwords from the OCR. About 27% match DAL or Tanw Aguñ by naive spelling.
  - Many of the non-matches are variant forms of words you already have. Examples: *aki atu* 'puppy' against DAL *aki-kichu*, and *aki tadrii* 'tapeworm' against DAL *aki tader*.
  - Licence: the archive.org page carries a CC BY-NC 4.0 tag added by the uploader (Public Resource). The book itself says "© Central Institute of Indian Languages, 1987".
  - The full treatment is in `texts_and_documents.md`.
- **Tanilogy/language-dataset (GitHub, Hage Yaapa, 2016)** is the only original Apatani data in a GitHub repo.
  - It has 141 Apatani (Hari) example sentences, 138 of them with English, many with word-by-word glosses and the suffix marked in brackets.
  - It has no licence.
- **FineWeb-2 has more Apatani than earlier notes said.** The kept `apt_Latn` subset is 35 documents (7,929 words). The rejected `apt_Latn_removed` subset holds 12 more real Apatani pages.
  - Among those 12 is ngunu-ziro.blogspot.in, which gives Apatani verses with English translations in brackets.
  - Licence: ODC-By, with the copyright of the original web pages still applying.
- **The new speech items are small or restricted:**
  - **MMS-ulab v2:** 1 Apatani clip, about 48 s, CC BY-NC-SA.
  - **PARADISEC CCLD08:** 5 ELAN files and 4 pairs of transcription and translation subtitle files. Download requires an account and agreeing to PARADISEC's terms.
  - **CIIL National Tape Archive:** three WAV recordings of about 1 h each from 1975, "Copyright CIIL", no transcripts.
- **News about items you already know:**
  - The `repleeka/m2mTani-MT` weights are now private: the Hub API returns 401.
  - A public demo Space, `repleeka/m2mTani-Translator` (updated 2026-10-14), offers 5 translations per IP address per day. Its card says CC BY-NC 4.0 and lists Apatani as `apt_Latn`.
  - The only fork of hacksparrow/language.apatani.org with changes, `hornbillexp/language.apatani`, adds no data: it renames sections (C→Ch, F→ly), adds a notice and adds an npm workflow.

## Finds, most useful first

### 1. Abraham 1987, *Apatani–English–Hindi Dictionary* (Internet Archive)

Covered in depth in `texts_and_documents.md` §2. The checks below are the ones I ran myself.

- **URL:** https://archive.org/details/dli.language.1585
  - The PDF is 40.3 MB.
  - The OCR file `dli.language.1585_djvu.txt` is 169 KB.
  - A catalogue record also exists on CIIL Sanchika, but it holds a cover PDF only.
- **Contents.**
  - Headwords appear twice, in Devanagari and in Roman spelling.
  - Each entry gives part of speech, the noun classifier, an English gloss and a Hindi gloss.
  - There are appendices on word formation.
  - The front matter names the informants: Hage Tatum, Hage Tatung and others.
- **Size.** A rough regex parse of the OCR finds 2,408 entry-like matches and 2,054 distinct headwords.
  - The OCR reads the Roman headword and the English gloss correctly in most entries. The Devanagari comes out as garbage.
  - Tone accents are mostly lost in the OCR.
- **Licence.** On archive.org: `licenseurl: http://creativecommons.org/licenses/by-nc/4.0/legalcode`, added by the uploader (carl@media.org, Public Resource). The book says "© Central Institute of Indian Languages, 1987". CIIL Sanchika's licence file reads "Copyright CIIL".
- **Provenance.** Original fieldwork by Abraham (CIIL, Mysore), checked by Apatani speakers.
- **Spelling.** Abraham's own Roman transcription with tone marks:
  - *ii* for /ɨ/, as in *akhii* 'stomach'.
  - *ny* and *ng* for the nasals, as in *taiang* 'brown dog' (OCR spelling).
- **Judgement.** Probably the largest pool of Apatani words you do not yet have, mostly as variants and older forms.
  - About 1,500 of the parsed headwords do not match DAL or Tanw Aguñ by naive spelling.
  - Much of that is OCR noise or compounds, so the true number of new words is unknown. A few hundred is plausible.
  - Use needs a manual OCR clean-up and speaker review.
  - CIIL copyright needs clearing before you redistribute it.
- **Sample entries** (Roman OCR, cleaned minimally):
  1. *aki atu* n. puppy (DAL: *aki-kichu*)
  2. *aki ami* n. dog's tail
  3. *aki tadrii* n. tapeworm (DAL: *aki tader*; Tanw Aguñ: *akì tadvr*)
  4. *aku* n. mother's brother, maternal uncle
  5. *ako kontu* adj. lonely (Tanw Aguñ: *kone koñtw* 'only one; lonely')
- **Local copy:** `(local scratch folder)/dl/ia_dli.language.1585_apatani_eng_hindi_dict/dli.language.1585_djvu.txt`

The companion *Apatani Grammar* (Abraham 1985) is at:
- https://archive.org/details/dli.language.1586, with the same uploader licence tag;
- https://archive.org/details/203-apatani, a community upload with no licence.

It has glossed examples and three folk tales. See `texts_and_documents.md` §1. My OCR copy is at `(local scratch folder)/dl/ia_dli.language.1586_apatani_grammar/`.

### 2. Tanilogy/language-dataset (GitHub)

- **URL:** https://github.com/Tanilogy/language-dataset
  - Commits are by Hage Yaapa (hacksparrow), 2015–2016: 24 commits.
  - Sister repos:
    - `Tanilogy/tani` (MIT) is a Node.js tool. It also contains spelling-conversion maps between ALDC and other spelling schemes.
    - `Tanilogy/translator` contains only a README.
- **Contents.** 220 "concept" text files: verbs, verb modifiers (suffixes), nouns, kinship, numbers, birds, pronouns, interrogatives and conjunctions.
  - Each file has example sentences tagged by dialect: `apatani/hari`, `galo/darka`, `galo/aalo`, `adi/general`.
  - The suffix being illustrated is marked in brackets.
  - Many examples carry a word-by-word gloss and a free translation.
- **Size.** 165 examples in all, of which 141 are Apatani (Hari) and 138 of those have an English translation. About 103 of the 220 concept files have examples. The sibling note counts about 150 with a different method.
- **Licence.** None in the data repo, so all rights are reserved by default. The tool repo is MIT, but that covers the code only.
- **Provenance.** Original, by Hage Yaapa, who is also behind the Tanw Aguñ web repo. There is no sign it was copied from DAL or the Bible.
- **Spelling.** Close to ALDC/MRS, with extra marks:
  - *w* for /ɨ/ and *ñ* for nasalisation, as in *dw* 'eat' and *apiñ* 'food'.
  - *Q* for /ŋ/, as in *Qo* 'I'.
  - *f* for /ʎ/, as in *[fa]dodo* 'licking'.
- **Judgement.** Small, but well suited to a translator. It has clean minimal pairs for tense, negation and imperative suffixes (*dw[to]*, *dw[ne]*, *dw[ma]*, *dw[ci]*, *dw[tehe]*) and everyday sentences. Ask Hage Yaapa for a licence before you ship any of it.
- **Sample entries:**
  1. *Qo apiñ dw[to]* = I had food (first-person past)
  2. *Mo apiñ dw[ne]* = He had food (second/third-person past)
  3. *Tara apiñ dw[ma]* = Tara is not having food
  4. *Qo more iñ[ci]* = I will go to the jungle
  5. *Qwi atañ [sw]neku* = The fish have died
- **Local copy:**
  - `(local scratch folder)/dl/gh_tanilogy_language-dataset/`, with the repo tarball unpacked under `x/`
  - `(local scratch folder)/dl/gh_tanilogy_language-dataset/apatani_examples_extracted.tsv` (141 rows)

### 3. FineWeb-2 `apt_Latn` and `apt_Latn_removed` (Hugging Face)

- **URL:** https://huggingface.co/datasets/HuggingFaceFW/fineweb-2, files:
  - `data/apt_Latn/train/000_00000.parquet` (30,101 B)
  - `data/apt_Latn_removed/train/000_00000.parquet` (991,271 B)
  - There is no test split. The datasets-server cannot serve this config, so I read the parquet files directly.
- **Contents and size.**
  - **`apt_Latn`:** 35 documents, 44,451 characters, 7,929 words. Sources:
    - abaziro.org/apt (Apatani Baptist Association): 27 pages
    - savetanii.blogspot.com: 2
    - tanw-agun.blogspot.com, apatani.in (the Tanw Supuñ Dukuñ circular), bible.com (Matthew 1), a karaoke lyrics page, and shaansepoetry.ucoz.com: 1 each
  - **`apt_Latn_removed`:** 744 documents (3.85 M characters), almost all of them wrongly classified non-Apatani text: Spanish lyrics, tumblr posts, rhyming dictionaries.
    - Only 12 are real Apatani: 5 savetanii pages, 2 speakapatani.blogspot.com posts, 1 ngunu-ziro.blogspot.in post, 3 abaziro.org pages and gospelgo.com (John 3:16).
- **Licence.** ODC-By 1.0 for the dataset. Common Crawl terms and the original copyright of each page also apply. None of the source sites carries an open licence that I saw.
- **Provenance.** Original web text. The church pages are religious. One document is Bible text.
- **Spelling.** Mixed:
  - Community spelling: *ii*, *ny*, *ng* and *ñ*, as on abaziro and savetanii.
  - ALDC spelling: *w*, *q*, *ñ*, *'* and *v*, as on tanw-agun.blogspot.com and apatani.in.
- **Judgement.** It is real running text, useful for testing spelling normalisation and word frequency. Only about 47 documents and some 60 K characters in all. The ngunu-ziro post is the one parallel item: Apatani lines with English in brackets.
- **Copies elsewhere, nothing new:** `Johin/havon-data-v1` (`data/apt_Latn`, 24,542 B, the same 35 documents) and `openbmb/DCAD-2000` (`apt_Latn/*.jsonl`, about 75 KB in three files).
- **Sample sentences:**
  1. "Ngunu ka Ziro ganda, ngunu Tanii miyu mika dri hullo bulyin giiko ganda." (savetanii, community spelling)
  2. "Shandi salyo mi ali liidu ke miilang ali sa, Ngunu Ziro mi jiji kiina habung bulung doke nendu pa." = "It is plantation season, let us plant trees and let our Ziro be covered with Green" (ngunu-ziro, the blog's own English)
  3. "Mo ngiimi stand daka board mi nyakinne." (speakapatani)
  4. "Swbi hw miyu mi alì-ala' ce pwbywyala da'finwñ." (tanw-agun.blogspot.com, ALDC spelling)
  5. "Pinii ka tanii ganda mika myomiñ miniñ hii Jisu Kristo ka apo mika kakiñ donii hiilyañ do." (abaziro.org)
- **Local copy:**
  - `(local scratch folder)/dl/hf_fineweb2_apt/apt_Latn_train.parquet` and `(local scratch folder)/dl/hf_fineweb2_apt/apt_Latn_removed_train.parquet`
  - The decoded JSON of both: `(local scratch folder)/dl/hf_fineweb2_apt/fw2_apt.json` and `(local scratch folder)/dl/hf_fineweb2_apt/fw2_apt_removed.json`
  - The 47 Apatani documents: `(local scratch folder)/dl/hf_fineweb2_apt/apatani_docs_extracted.jsonl`

Related: `HuggingFaceFW/finetranslations` `data/apt_Latn` has 34 rows of LLM English translations of the same pages (already in the earlier orthography note). `lgi2p/finefreq` `DATA/apt_Latn` holds only character frequencies (90 characters) computed from FineWeb-2, so it has no words.

### 4. PARADISEC CCLD08, "A documentation of an Indigenous salt 'tapyo' among the Apatani"

Covered in `texts_and_documents.md` §7. This is what the archive's API shows.

- **URL:** https://catalog.paradisec.org.au/collections/CCLD08 (DOI 10.26278/tqzf-a937).
  - Collector: Rimi Tadu. Mark Post is listed as collector on item 03.
- **Contents.** 8 items and 390 files: mkv and mp4 video, wav and mp3 audio, images.
  - **ELAN files (5):** CCLD08-01-A, CCLD08-02-A, CCLD08-03-B1, CCLD08-04-09 and CCLD08-07-07.
  - **Subtitle pairs (4):** items 02, 03, 04 and 07 each have a `_Transcription.srt` and a `_Translation.srt`.
  - Items 05 and 06 contain only video.
- **Size.** Not visible: the API gives no durations.
- **Licence.** Metadata is CC BY-NC-SA 4.0. Content falls under the PARADISEC terms (`contentLicenseId: https://admin-catalog.paradisec.org.au/terms`), with `accessControl: AgreeToTerms`, so you need a free account and must accept the terms.
- **Provenance.** Original natural speech, recorded in 2023.
- **Spelling.** Unknown until the files are opened.
- **Judgement.** The only source of naturally spoken Apatani with time-aligned English translations. It is probably a few hundred sentence pairs. Worth an account and a request to the depositors.
- **Samples:** none, because the content is not public.
- **Other PARADISEC hits.** A POST search to `admin-catalog.paradisec.org.au/api/v1/oni/search` for "apatani" returns 416 hits. Apart from CCLD08 they are Idu, Hruso and Tani (Adi/Galo) collections that only mention Apatani. Collection `TANI` (Post and Modi) is tagged Adi and Galo and is under an access-control list.

### 5. CIIL Sanchika, National Tape Archive recordings

Also listed in `texts_and_documents.md`.

- **URLs:**
  - https://sanchika.ciil.org/handle/20.500.14705/9312, "Words and sentences in Apatani": NTA_Apatani_01.wav, 643,659,496 B, about 1 h, recorded 24-10-1975 at "Bharamistad, Subansiri".
  - Two more items: "Number words in Apatani" (about 1 h) and "Words in Apatani" (about 1 h 3 min).
  - The API search is `https://sanchika.ciil.org/server/api/discover/search/objects?query=apatani`. It returns 5 items: these three recordings, plus the dictionary and the grammar, both as cover PDFs only.
- **Contents.** Elicited words and sentences: an English prompt, then the Apatani answer.
- **Licence.** The `license.txt` file reads "Copyright CIIL". The WAV file can be downloaded without logging in (HTTP 206 to a range request).
- **Provenance.** Original CIIL fieldwork, 1975.
- **Spelling.** Not applicable: audio with no transcripts.
- **Judgement.** About 3 h of old word and sentence elicitation. Useful for pronunciation only after transcription. Not usable as text.

### 6. Small CLDF and lexibank wordlists (GitHub)

Covered in `lexical_databases.md`.

- **lexibank/peirosst**, https://github.com/lexibank/peirosst
  - 108 Apatani forms (language "Apatari"), IPA.
  - The README says "This dataset is licensed under a CC-BY-NC-4.0 license". The GitHub API shows NOASSERTION.
  - Source: Peiros 2004, mostly Sun's Abraham-based forms.
  - Samples: *mɨlaŋrɨ* 'all', *múbu* 'ashes', *kàye* 'big', *pɨta* 'bird', *àsɨ* 'bite'.
- **lexibank/zhangst:** 82 rows, CC BY 4.0. The values are STEDT-style reconstructed roots such as *\*mey*, not Apatani surface words.
- **lexibank/diacl:** 19 colour terms, CC BY 4.0.
- **lexibank/asjp:** 35 forms in ASJPcode, CC BY 4.0.
- **cldf-datasets/imtvault:** 1 example, *aki atu* 'the small dog', from Dryer's WALS chapter, CC BY 4.0.
- **Not word data:** cldf-datasets/phoible (a phoneme inventory), wals, wacl, dryerorder and dplacetrees.
- **No Apatani variety:** lexibank/sagartst (its only Tani lect is Bokar), suntb, lsi, satterthwaitetb, abrahammonpa and marrisonnaga. Concepticon has no hit.
- **Judgement.** Basic vocabulary already covered by your dictionaries.
- **Local copies:** `(local scratch folder)/dl/gh_lexibank_wordlists/` (`peirosst_apt.csv`, `zhangst_apt.csv`, `diacl_apt.csv`, `asjp_apt.csv`) and `(local scratch folder)/dl/gh_imtvault/apt_examples.csv`.

STEDT (`larc-iu/stedt` on GitHub, about 5,289 Apatani records, no data licence) is the one large comparative source. It is covered in `lexical_databases.md`. `stedt-project/printutils` (GPL-3.0, LaTeX sources) holds only 4 Apatani forms in a sample chapter.

### 7. MMS-ulab v2 (Hugging Face)

- **URL:** https://huggingface.co/datasets/espnet/mms_ulab_v2. The README lists `apt`.
- **Contents and size.** Exactly 1 Apatani row (`apt_63466`, row 1430), found with the datasets-server filter `iso3='apt'`. The served mp3 is 814,740 B. Its Xing header gives about 48 s.
- **Licence.** CC BY-NC-SA 4.0.
- **Provenance.** Unlabelled speech gathered for MMS. Most of that collection is religious recordings, but this clip's source is not stated.
- **Judgement.** Negligible.
- **Local copy:** `(local scratch folder)/dl/hf_mms_ulab_v2_apt/apt_63466.mp3`

### 8. Bible-derived copies (excluded category; new locations only)

These are the same New Testament text you already excluded.

- **`cis-lmu/glotlid-corpus`:** `data/apt_Latn/apt_Latn_cbc.txt` (683,380 B) and `apt_Latn_pbc.txt` (1,069,610 B). Manual gating.
- **Taxi-1500 `apt_Latn`:** Bible verses with topic labels. They appear in MaLA-LM/GlotEval-HumanEval model outputs, for example `backend/static/data/outputs/Taxi-1500/Qwen2-7B/apt_Latn.jsonl`, which contains verses in community spelling. The raw Taxi-1500 data is distributed on request.
- **wassim-mezghanni/Evaluating-Multilingual-LLM-Performance-with-Cross-Lingual-Alignment:** Bible evaluation CSVs that include apt.

### 9. Other items found (minor)

- **Internet Archive, Grace Jolly 1965, *A phonology of the Apa Tani word*** (MA thesis, University of Alberta): https://archive.org/details/Jolly1965. 68 KB of OCR, no licence. It has phonology examples only. See `texts_and_documents.md`.
- **Internet Archive, Tage Kanno 2019, "Introductory Video on Apatani Language Tutorial":** https://archive.org/details/01introduction_202002, CC BY-NC-ND 4.0. It is a single video: no further lessons were uploaded under that creator.
- **Hugging Face, `HagePoya/Neural_Mchine_Translation_for_low_Resource_Apatani_Language`:** still README only (Apache-2.0). No new files.
- **Internet Archive, Wikipedia PDF snapshots** (`enwiki-Apatani_language-20200726.pdf` and others): only articles about the language.

## Checked and found nothing

| Host or dataset | What I checked | Result |
|---|---|---|
| GitHub repo search | apatani, tanii, "apa tani", tanw, ziro, apat1240, "tani language(s)", nyishi, galo, adi, tagin, mising, arunachal | No new data. Empty repos: joramkaku99/Indigenous-Polyglot-Dictionary and biswakim/An-Audio-First-…-Apatani… (both size 0). vaibhav666-glitch/Apatani_Interdisciplinary is a file-upload web app with no language data. henkakop/Tanw is unrelated. learntani/Learn-Tani is HTML pages only. The Nyishi repos (speed-tb/nyishi, akki2825/english-nyishi-dictionary, rachnashetty5/nyishi-english-translator) have no Apatani. |
| GitHub code search | apatani by extension (csv, tsv, json, md, tex, bib), apat1240, apt_Latn, "Tanw Agun", Abotanii, hojalo, "Danyi Piilo", gyoliñkoniiñ | Only ISO code lists, typology tables, travel CSVs, the FineWeb-2 and GlotLID language lists, and an empty commoncrawl/web-languages `living/apatani.md` template (CC0). The digitalbiblesociety `apt.md` page is metadata only. khiasu/LIKHIBI-Hackathon is Nagamese/Assamese, and TheYakEmperor/babel is a Glottolog stub. Part of the search hit the 10-requests-per-minute code-search limit and I retried. |
| HF `datasets?search=apatani` | | 0 |
| HF `datasets?filter=language:apt` | | 20 datasets: fineweb-2 and its mirrors, finetranslations(-edu), finepdfs (tagged `apt` but no `apt_Latn` folder exists), GlotCC and its mirror, panlex (48 expressions, CC0, no glosses in this mirror), DCAD-2000, finefreq, mms_ulab_v2 and its mirrors, wiktionary dumps (57 lemmas), language_tags, millid-dataset and OmniSurgical-1.0 (no apt files). |
| HF `models?search=apatani`, `models?filter=language:apt` | | Only HagePoya (README only) |
| HF full-text search | apatani, apt_Latn, "Apa Tani", Tanii, "Ziro valley" | Only repleeka/m2mTani-Translator, plus one image-classifier Space (Anuj7747/Attire) whose class labels include "Apatani" (tribal attire, not language). The rest were fuzzy matches. |
| Vaani (ARTPARK-IISc) | config list through the API: Vaani has 106 configs, Vaani-transcription-part 86, Vaani-Benchmark 15 | No Apatani config. The Arunachal languages present are Nyishi, Galo, Tagin, Idu Mishmi and Wancho. Licence CC BY 4.0, gated. abar-uwc's Vaani Arunachal mirrors are empty (0 rows). |
| IndicVoices, SMOL/GATITOS, MADLAD-400, Glot500, CulturaX, HPLT 2.0/3.0, MaLA corpora, FLORES+, Omnilingual-ASR corpus, Wikipedia, biblenlp-corpus, Taxi1500-RawData | config and file lists; HPLT download maps (404) | None has apt. GATITOS moved into google/smol, which has no apt config. |
| MWirelabs (NE India models and datasets) | language tags and file lists | No Apatani (Khasi, Garo, Mizo, Kokborok, Nagamese, Nyishi and others) |
| Wikimedia | Incubator `Wp/apt`, `Wt/apt`, `Wy/apt` | No pages |
| eBible | translations.csv | No apt |
| Zenodo | apatani, "apa tani", tanii, apat1240, "Tani language(s)", Proto-Tani, Tanw, Abotani, Nyishi, Tagin and more | Only papers (ethnobotany, culture, insect taxonomy). The Tani datasets I found have no Apatani: 5554780 (Wu, Bodt & Tresoldi 2022 wordlist: Galo, Tangam, Bokar only) and 7132110 (Modi 2022: Milang, Tawrã, Kera'a). CLICS⁴ only re-aggregates the lexibank data. |
| Kaggle | public API search for apatani, tani, nyishi, galo, arunachal, "tribal languages india" | 0 relevant |
| OSF, SHARE | node, preprint and SHARE search | 0 OSF projects. SHARE gives the DAL record on HAL (known), the Post & Kanno 2013 phonology and lexicon paper (in the earlier orthography note) and ethnography papers. |
| ELAR | elararchive.org search | **Blocked** by a "Checking your browser" challenge. I did not try to get around it. A web search found no ELAR Apatani deposit. |
| OLAC (language-archives.org/language/apt) | | **Blocked** by a bot wall. Not checked. |
| Bhashini | | No presence on Hugging Face. Not checked further. |

## Spelling systems seen

- **Community spelling** (*ii*, *ny*, *ng*, *ñ*): abaziro.org, savetanii and speakapatani blogs, BSI and Bible derivatives, DAL.
- **ALDC/MRS** (*w*, *v*, *q*, *f*, *z*/*ñ*, *'*): Tanw Aguñ, tanw-agun.blogspot.com, apatani.in, and Tanilogy with its own variants (*Q*, *f*).
- **Abraham's 1980s CIIL transcription** (*ii*, tone accents, Devanagari).
- **IPA or Sun-style transcription:** STEDT, Peiros and DiACL.
- **ASJPcode:** ASJP and PanLex.

## Summary table (most useful first)

| URL | Contents | Size | Licence | Local download |
|---|---|---|---|---|
| https://archive.org/details/dli.language.1585 | Abraham 1987 Apatani–English–Hindi dictionary (scan + OCR) | about 2,050 headwords parseable from OCR; about 27% naive overlap with DAL or Tanw Aguñ | archive.org tag CC BY-NC 4.0 (uploader); book © CIIL 1987 | `(local scratch folder)/dl/ia_dli.language.1585_apatani_eng_hindi_dict/` |
| https://github.com/Tanilogy/language-dataset | Original Hari-dialect example sentences with English and suffix glosses (Hage Yaapa) | 141 Apatani examples (138 with English) | none | `(local scratch folder)/dl/gh_tanilogy_language-dataset/` |
| https://catalog.paradisec.org.au/collections/CCLD08 | Natural speech video and audio; 5 ELAN files, 4 transcription and translation subtitle pairs | 8 items, 390 files; duration unknown | PARADISEC terms (account + agree); metadata CC BY-NC-SA | not downloadable without an account |
| https://huggingface.co/datasets/HuggingFaceFW/fineweb-2 (`apt_Latn`, `apt_Latn_removed`) | Web text: church pages, blogs, ALDC pages; 1 blog with English translations | 35 + 12 Apatani documents, about 60 K characters | ODC-By + page copyright | `(local scratch folder)/dl/hf_fineweb2_apt/` |
| https://archive.org/details/dli.language.1586 | Abraham 1985 grammar: glossed examples, 3 folk tales | 187 pp. (OCR 181 KB) | as for the 1987 dictionary | `(local scratch folder)/dl/ia_dli.language.1586_apatani_grammar/` |
| https://sanchika.ciil.org/handle/20.500.14705/9312 (+2 sibling items) | 1975 NTA elicitation audio, no transcripts | 3 × about 1 h WAV | "Copyright CIIL" | not downloaded (644 MB) |
| https://github.com/lexibank/peirosst (+ zhangst, diacl, asjp, imtvault) | Basic-vocabulary wordlists | 108 / 82 / 19 / 35 / 1 | CC BY-NC 4.0 / CC BY 4.0 | `(local scratch folder)/dl/gh_lexibank_wordlists/` |
| https://huggingface.co/datasets/espnet/mms_ulab_v2 | Unlabelled speech | 1 clip, about 48 s | CC BY-NC-SA 4.0 | `(local scratch folder)/dl/hf_mms_ulab_v2_apt/` |
| https://huggingface.co/spaces/repleeka/m2mTani-Translator | Public demo of m2mTani-MT; the model weights are now private | 5 translations per day | CC BY-NC 4.0 (Space card) | none |
