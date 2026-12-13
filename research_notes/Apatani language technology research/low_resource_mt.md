# Practical machine translation for Apatani (Tanii, ISO 639-3 "apt"): approaches, evidence and recommended architecture for a static web app

Scope: English→Apatani and Apatani→English for a GitHub Pages site that may optionally call an LLM API. The available resources are a bilingual dictionary of about 2,500 entries and a short grammar sketch, with essentially no parallel corpus (but see Q1 for parallel Bible text that does exist). Notes follow the per-question format. The last section pulls them together into an architecture recommendation.

Evidence labels: **[established]** means peer-reviewed or primary-source numbers. **[preprint/model card]** means unreviewed. **[inference]** means my reasoning and is not sourced.

---

## Q1. Does any existing MT system support Apatani? If not, which related Tani or Northeast Indian languages are supported?

### Takeaway
No mainstream MT product or large open multilingual model supports Apatani or any other Tani language. That covers Google Translate (including the 2024 expansion to 110 more languages), Google Cloud NMT and IndicTrans2/Bhashini's 22 scheduled languages. The nearest things are research artefacts:
- an NLLB-600M fine-tune called **m2mTani-MT**, which covers Adi, Apatani, Galo, Nyishi and Tagin, is mostly trained on Bible text, is licensed CC BY-NC and has a paper still under review;
- a 2023 Bible-verse corpus with about **7,185 Apatani–English verse pairs**;
- **Nyishi**, a Tani sister language, which was a WMT 2025 shared-task language. Even with 60k parallel sentences, the best English→Nyishi system reached only **chrF 34.0**.

### Cited Findings
- Google's June 2024 expansion added "110 new languages", attributed to the PaLM 2 model. The blog names only a subset, such as Cantonese, Manx, NKo, Punjabi (Shahmukhi), Tamazight, Tok Pisin, Afar, Fon, Kikongo, Luo, Ga, Swati, Venda, Wolof, Q'eqchi', Romani, Awadhi and Marwadi. None of Apatani, Adi, Nyishi, Galo or Mising appear. The post also admits variety problems: its Romani output is "closest to Southern Vlax Romani" and mixes in other varieties. — [Google blog, 2024](https://blog.google/products/translate/google-translate-new-languages-2024/)
- The Google Cloud Translation NMT language table has **no Tani language**. Its Tibeto-Burman and Northeast-adjacent entries are Meiteilon/Manipuri (`mni-Mtei`), Mizo (`lus`), Dzongkha (`dz`), Hakha Chin (`cnh`), Nepalbhasa/Newari (`new`) and Burmese (`my`), plus Assamese (`as`). Bodo, Khasi, Kokborok, Garo, Santali and Tibetan were not in the NMT table when I fetched it. — [Google Cloud Translation languages](https://docs.cloud.google.com/translate/docs/languages)
  - Caveat: the consumer Google Translate app and the Cloud NMT table can differ. I could not get the full consumer list of 243+ languages: the "about/languages" page only listed about 109 UI languages. So treat the Cloud list as a lower bound. — [translate.google.com/about/languages](https://translate.google.com/about/languages/)
- IndicTrans2 (AI4Bharat, which also feeds Bhashini) covers only the 22 scheduled languages plus English. Its Northeast entries are Assamese (`asm_Beng`), Bodo (`brx_Deva`), Manipuri (`mni_Beng`, `mni_Mtei`), Nepali (`npi_Deva`) and Santali (`sat_Olck`), with **no Tani/Arunachal language**. Checkpoints are MIT-licensed: 1B models plus distilled 200M/320M models. — [IndicTrans2 GitHub](https://github.com/AI4Bharat/IndicTrans2)
- Tonja et al. (2023) built "first-ever" parallel corpora for 13 very low-resource Northeast Indian languages, including three Tani languages:
  - corpus sizes: **Apatani 7,185 sentence pairs**, Adi 29,301 and Mising 7,825;
  - all data was crawled from **bible.com**, and the authors found no other public text;
  - split 70/10/20 into train/dev/test;
  - models: a Transformer trained from scratch and a fine-tuned **M2M100 (48M)**, reported in spBLEU only (no chrF);
  - **no licence or copyright statement for the Bible text**. — [Tonja et al., arXiv:2312.04764](https://arxiv.org/abs/2312.04764)
  - The HTML tables have no column headers, so I could not reliably assign the Apatani column. Two separate reads of the same table put the values "2 / 15.49" (en→X, Transformer / M2M100) and "5.29 / 14.11" (X→en) under Adi in one read and Apatani in the other.
  - What is unambiguous: the Transformer en→X row ranges from **0.66 to 10.23 spBLEU** across all 13 languages (average 4.30). The M2M100 X→en row ranges from **14.11 to 31.03** (average 22.67). The test sets are in-domain Bible verses. — [same](https://arxiv.org/html/2312.04764v1)
- **m2mTani-MT** (Hugging Face `repleeka/m2mTani-MT`) is described as follows. — [model card via search snippet](https://huggingface.co/repleeka/m2mTani-MT)
  - It is NLLB-200-distilled-600M fine-tuned for many-to-many translation among Adi, **Apatani**, Galo, Nyishi, Tagin, Hindi and English (42 directions), over 32,000 steps.
  - Licence: **CC BY-NC 4.0**.
  - Data: "Adi and Nyishi have the full Old and New Testament; Galo, Apatani and Tagin have the New Testament plus smaller everyday and dictionary data."
  - The card warns that quality "differs a lot between languages and directions".
  - The companion paper ("m2m-Tani-MT: Finetuning Multilingual Machine Translation Model for 5 Tani languages of Arunachal Pradesh") was listed as under peer review.
  - The page returned HTTP 401 when fetched directly, which suggests it is gated, so I could not read per-direction scores. These details come from search-result excerpts of the card.
- **WMT 2025 Low-resource Indic shared task** (Pakray et al.). — [Findings, WMT 2025](https://aclanthology.org/2025.wmt-1.29)
  - Included **English↔Nyishi (`njz`)** as a "moderate data" pair with **60,000 parallel train+validation sentences** (337,887 English tokens). The test set had 2,000 sentences per pair over five domains (entertainment, sports, healthcare, travel, political).
  - Best primary results for **en→Nyishi: BLEU 6.21 / chrF 34.01** (team ANVITA, which fine-tuned byt5-base and nllb-200-distilled-600M).
  - Best for **Nyishi→en: BLEU 11.59 / chrF 49.85**, with cosine similarity 0.786.
  - NIT Arunachal Pradesh's team (NLPTng-NITAP) scored chrF 24.58 (en→njz) and 41.37 (njz→en).
  - The task describes Nyishi as tonal, SOV with occasional SVO, mixing isolating and agglutinative morphology, with negation via the particle *ma*. All of these features are shared across Tani.
- Related Tani speech resources exist for Tagin (NIT Arunachal) and Nyishi (SpeeD-TB) on Hugging Face. An Apatani documentation collection was deposited in PARADISEC in October 2025, but it is archival rather than an NLP corpus. — [Tagin speech corpus](https://huggingface.co/datasets/repleeka/Tagin-Speech-Corpus); [Nyishi SpeeD-TB](https://huggingface.co/datasets/speed-tb/nyishi); [PARADISEC Apatani collection](https://researchdata.edu.au/a-documentation-an-tapyo-apatani/4009862)
- Apatani background: about 44,815 speakers (2011 census), mainly in the Ziro valley. It is written in a Roman-based "English-inspired" orthography recommended by the Apatani Language Development Committee. Community bodies include Tanw Supuñ Dukuñ, the ALDC, the Apatani Cultural and Literary Society and the Popi Sarmin Society. Dictionaries include Abraham (1987), Bouchery, a Living Tongues talking dictionary and a Popi Sarmin Society Apatani–English dictionary. — [Wikipedia: Apatani language](https://en.wikipedia.org/wiki/Apatani_language)
- Generic LLMs: in a 204-language evaluation, ChatGPT **underperformed NLLB-MOE on 84.1% of languages**. A language's resource level was the most important predictor of ChatGPT's translation quality, and low-resource and African languages were especially disadvantaged. Scores were sacreBLEU chrF++. — [Robinson et al., WMT 2023](https://aclanthology.org/2023.wmt-1.40)
- For an *unseen* language with no context, frontier LLMs score near floor. Gemini-1.5-Flash on Kalamang zero-shot reached **chrF++ 11.0 (eng→kgv) and 12.7 (kgv→eng)**. — [Aycock et al., ICLR 2025](https://arxiv.org/html/2409.19151v2)

### Inferences
- [inference] Apatani should be treated as "unseen" by every production MT system. Zero-shot GPT, Claude or Gemini output in Apatani will be at best dictionary-word salad and at worst fluent-looking invention (chrF++ around 11–13 is the Kalamang zero-shot reference point). Any web app must not present raw zero-shot LLM output as Apatani.
- [inference] The 7,185 Apatani Bible verse pairs (Tonja et al.) and the m2mTani-MT model are the only known Apatani parallel or neural assets. Both carry **domain bias** (biblical register and vocabulary) and **rights uncertainty**: the Bible translation copyright is probably held by a Bible society, and the model is non-commercial and gated. Use them for offline experiments or retrieval examples only after clarifying permissions, not as a hidden default engine.
- [inference] The Nyishi WMT 2025 numbers are a sobering ceiling. With **60k** parallel sentences, en→Tani reached only chrF about 34. With zero parallel data and a 2.5k dictionary, expect Apatani output to be gist-level and to need human post-editing.

### Gaps
- I could not verify the language lists for NLLB-200/FLORES-200, MADLAD-400 (419 languages; its full list is in Table 8 of the NeurIPS supplement), SeamlessM4T or Microsoft Translator. The absence of Tani languages there is inferred from the "first-ever corpora" claim (Tonja et al.) and the existence of the dedicated m2mTani fine-tune, not confirmed by reading their language tables.
- I could not get per-direction BLEU/chrF for m2mTani-MT's Apatani directions (gated page, paper not public).
- I found no published evaluation of GPT, Claude or Gemini zero-shot or few-shot on Apatani specifically.
- I found no evidence that Bhashini runs any Arunachal tribal-language MT beyond IndicTrans2's 22 languages; I did not search Bhashini's own catalogue.

---

## Q2. How well does LLM translation with reference materials (grammar, dictionary, examples) work? What context helps most, and what chrF is typical?

### Takeaway
LLMs can translate a never-seen language from in-context reference materials to roughly "rough draft" quality. On Kalamang, Gemini 1.5 Pro reached **chrF 48 (kgv→en) and 59 (en→kgv)** with a full grammar book, dictionary and about 400 parallel sentences, close to a human who learned from the same book. The best controlled study (Aycock et al.) shows that **parallel example sentences and the wordlist drive nearly all of the gain, not the grammar explanations**. Retrieval of relevant examples plus dictionary entries is the cheapest, strongest recipe.

For a setup like Apatani's (a wordlist with no parallel data), the most comparable published number is **about chrF++ 28–29** (Gemini-1.5-Flash, Kalamang wordlist only). Adding even a few hundred parallel sentences moves it to **about 40–47**.

### Cited Findings
- **MTOB** (Tanzer et al., ICLR 2024) is a benchmark for translating English↔Kalamang (fewer than 200 speakers) from "several hundred pages" of field-linguistics materials. — [Tanzer et al., arXiv:2309.16575](https://arxiv.org/abs/2309.16575)
  - Best LLM baselines at the time: **chrF 44.7 (kgv→en) and 45.8 (en→kgv)**.
  - A human who learned from the same materials scored **51.6 and 57.0**.
- **Gemini 1.5 technical report** (via search excerpt of Tables 55–56). — [Gemini 1.5 report, arXiv:2403.05530](https://arxiv.org/abs/2403.05530)
  - Gemini 1.5 Pro with the full book scored **kgv→en chrF 48.0** (human rating 4.00 on a 0–6 scale); the human learner scored chrF 51.6 with a rating of 5.52.
  - It scored **en→kgv chrF 59.0** (rating 5.46) against the human learner's 57.0 (5.60).
  - The model beat the human on chrF in one direction but not on human rating. **chrF and human judgments diverge.**
- **Aycock et al. (ICLR 2025 Spotlight)** ran ablations with Gemini-1.5-Flash, chrF++, eng→kgv / kgv→eng. — [Aycock et al., arXiv:2409.19151](https://arxiv.org/html/2409.19151v2)

  | Setting | eng→kgv | kgv→eng |
  |---|---|---|
  | 0-shot | 11.0 | 12.7 |
  | **Wordlist only (3,813 entries)** | **29.1** | **27.9** |
  | Book's parallel sentences only (about 1.2k) | 26.6 | 33.1 |
  | Parallel + 5-shot retrieval | 38.9 | 33.4 |
  | Full book | 34.4 | 34.4 |
  | **Grammar explanations only (no examples)** | **22.6** | **27.5** |
  | Book parallel portion | 30.8 | 34.7 |
  | Parallel + Paratrain (400 extra sentences) | **40.7** | **46.6** |
  | Full book + Paratrain | 43.7 | 46.1 |

  - Conclusions: "almost all" gains come from parallel examples. There was no evidence that LLMs use grammar explanations effectively for translation. The same pattern held for Nepali and Guarani, where adding the grammar book even *hurt* eng→Guarani (26.6 at 0-shot vs 22.2 with the full book).
  - A **typological-feature prompt** helped linguistic tasks (gloss prediction morpheme accuracy 46.1 with Typ + parallel book vs 40.1 with the full book) but not translation.
  - The parallel portion of the book is only about 18% of its tokens (17,858 vs 81,268 explanatory tokens). Most of a grammar's bulk is low-value for MT prompting.
  - **Small open models do badly.** Llama-3.1-8B-Instruct with the book's parallel examples scored only **9.7 (eng→kgv)** and 22.1 (kgv→eng). A LoRA-fine-tuned Llama-8B scored 19.0 / 28.8.
  - **Fine-tuning NLLB-1.3B** on the same 1.2k book sentences gave 34.2 / 28.6, comparable to Gemini in-context.
- **LingoLLM / "Hire a Linguist!"** (Zhang et al., 2024) is a training-free pipeline: a finite-state morphological analyzer splits words into morphemes, a dictionary glosses the stems, and a grammar book (or GPT-4 summary) goes in the prompt. It was tested on 8 endangered or low-resource languages, among them Manchu, Gitksan, Arapaho, Uspanteko, Natugu, Tsez and Wolof. — [Zhang et al., arXiv:2402.18025](https://arxiv.org/abs/2402.18025)
  - Translation spBLEU, GPT-4: **zero-shot 0.5 → few-shot 3.2 → dictionary-only 8.2 → full LingoLLM 10.5**. Mixtral-8x7B reached 5.9.
  - On 35 Manchu sentences: few-shot 0.82, LingoLLM 9.12, **human 20.32**.
  - The morphological analyzer raised Gitksan BLEURT by about 19% (0.457 → 0.545).
  - Failure modes: low dictionary coverage (smallest gain for Bribri), polysemy, incoherent sentences without grammar, script mismatches between dictionary and input, and analyzers built on a different dictionary.
- **DiPMT++ / "Teaching LLMs an unseen language on the fly"** (Zhang, Liu, Lin, Feng, ACL 2024) uses a dictionary plus about **5k parallel sentences** in-context for Zhuang (ZhuangBench). — [arXiv:2402.19167](https://arxiv.org/abs/2402.19167)
  - GPT-4 Chinese→Zhuang went from **0 to 16 BLEU**; Zhuang→Chinese reached **32 BLEU**.
  - The method was also validated on Kalamang, and the authors report it helps *humans* translate an unseen language.
- **Chain-of-Dictionary** (Lu et al., 2023/24) prepends chained multilingual dictionary hints, such as "'limit' means 'Grenze' means 'çäk'". — [arXiv:2305.06575](https://arxiv.org/abs/2305.06575)
  - ChatGPT gains reached up to **13x chrF++** (en→Serbian Cyrillic 3.08 → 42.63, FLORES-200).
  - The authors report it beats few-shot demonstrations for low-resource languages, where relevant demonstrations are hard to retrieve.
  - This was tested on FLORES languages the model had partially seen, not truly unseen ones.
- **Hus & Anastasopoulos (2024)**, "Back to School: Translation Using Grammar Books", tested GPT-4 with grammar books and dictionaries on 16 typologically diverse low-resource languages and concluded performance "can be improved using this method". I did not get per-resource ablations or numbers. — [arXiv:2410.15263](https://arxiv.org/abs/2410.15263)
- Benchmark tooling: a Groq MTOB re-implementation (July 2025) uses 50+50 test sentences and NLTK sentence-level chrF. Its maintainers note it still needs checking against the original scorer, so scores are not directly comparable across implementations. Meta uses MTOB as a long-context eval for Llama 4. — [Groq MTOB README](https://huggingface.co/datasets/Groq/mtob/blob/main/README.md)

### Inferences
- [inference] For Apatani, the closest analogue is Aycock's **wordlist-only** row: a 3.8k-entry wordlist giving chrF++ about 28–29 with Gemini-1.5-Flash, versus 11–13 at zero-shot. A 2.5k-entry dictionary is smaller, but full-dictionary retrieval of only the relevant entries is easy at this size. The whole dictionary (about 2,500 entries, roughly 50–100k tokens) even fits in one long-context prompt with prompt caching. Expect quality in that band from 2024-era models. Newer models, from late 2025 to 2026, may do better, but I found no published numbers for them on MTOB-style tasks.
- [inference] The single highest-leverage data investment is **a few hundred to a few thousand vetted parallel sentences**, not a longer grammar. In Aycock's results, adding 400 sentences took Gemini from 30.8 to 40.7 (en→kgv) and from 34.7 to 46.6 (kgv→en). The grammar sketch should be distilled into short, rule-like notes and example-rich paradigms, such as verb-suffix tables with example sentences, rather than pasted as prose.
- [inference] Prompt design that follows the evidence:
  1. Morphologically segment Apatani input and gloss it (LingoLLM).
  2. Retrieve dictionary entries for every content lemma (DiPMT / CoD style).
  3. Retrieve the k most similar parallel examples (Aycock's "5*-shot retrieval" gave +12 chrF++ en→kgv over the parallel set alone).
  4. Include the compact grammar notes.
  5. Ask for structured output.
- [inference] Small browser-run LLMs (around 1–8B) should not be expected to do this task. Llama-3.1-8B-Instruct got 9.7 chrF++ en→kgv even with in-context parallel data.

### Gaps
- I found no MTOB or Kalamang results for 2025–2026 frontier models (Gemini 2.5/3, GPT-5, Claude 4.x), so I cannot quantify how much newer models improve on the 2024 numbers.
- I did not obtain the Hus & Anastasopoulos per-language chrF or their findings on which resource helps most.
- I found no study on a Tibeto-Burman/Tani unseen language with LLM-plus-dictionary prompting, so tone and Tani morphology effects are unknown.

---

## Q3. What rule-based and hybrid approaches exist, such as Apertium/HFST/foma, morphological generators, and LLM+rules combinations?

### Takeaway
The best-evidenced hybrid for a language with **no corpus** is Coleman et al.'s **LLM-Assisted Rule-Based MT (LLM-RBMT)**. The LLM only converts *English ↔ structured English*: it splits English into simple clauses with explicit tense and arguments, or turns structured gloss data back into fluent English. A hand-written rule engine produces target-language surface forms, which are **grammatical by construction**. Unknown words are left as visible **[bracketed] placeholders**. In a 2026 comparison on 150 sentences, this "Pipeline" design beat instruction-only (MTOB-style), RAG-over-dictionary and fine-tuned-LLM translators on semantic fidelity. RAG over the dictionary produced "nearly correct but ungrammatical" output.

Finite-state morphology (foma) can run in the browser through WebAssembly or a JavaScript FST runtime, but for a 2.5k-word lexicon a hand-written JavaScript suffix analyzer and generator is probably enough.

### Cited Findings
- **LLM-RBMT** (Coleman, Krishnamachari, Rosales, Iskarous; AmericasNLP 2024) targets Owens Valley Paiute, a language with "virtually no publicly available data". — [Coleman et al., 2024](https://arxiv.org/abs/2405.08997); [ACL Anthology](https://aclanthology.org/2024.americasnlp-1.9)
  - Core rule: "the LLM never interacts directly with the target language".
  - **English→OVP:** gpt-3.5-turbo or gpt-4, using few-shot prompts and function calling, splits arbitrary English into SV/SVO clauses with tense. Adjectives, adverbs, prepositions and indirect objects are dropped. A rule-based sentence builder then generates OVP.
  - **OVP→English:** rules encode the selected morphemes into English-only structured data (tense, aspect, proximity), and an LLM verbalises it. **98 of 100** random valid sentences were rendered accurately, per the authors' own labels.
  - **Unknown words** are shown as placeholders such as "[migrate]-wei".
  - Vocabulary: only about 35 nouns, 14 transitive and 22 intransitive verbs.
  - Evaluation used cosine similarity (all-MiniLM-L6-v2) between the input and the back-translation, against a baseline of about 0.574 for unrelated pairs. Subject–verb sentences scored about 0.94; complex sentences about 0.83.
  - Cost to translate the whole test set: about $0.09 (gpt-3.5) or $5.48 (gpt-4).
  - Limitations: only simple clauses are supported, segmentation loses meaning (e.g. "hiked" → "went"), pronoun gender is lost, and building the rules needs an expert.
- **LoResMT 2026 follow-up** (Coleman et al., "Comparing LLM-Based Translation Approaches for Extremely Low-Resource Languages"). — [LoResMT 2026, pp. 49–68](https://aclanthology.org/2026.loresmt-1.4.pdf)
  - Compared five English→OVP translators with gpt-4o and gpt-4o-mini on 150 sentences across six types (SV, SVO, two-verb, two-clause, complex, nominalization):
    - **Pipeline:** a re-engineered LLM-RBMT using structured outputs and a pydantic schema for person, plurality, inclusivity, proximity and reflexivity;
    - **Builder:** the LLM picks words one step at a time from a constrained vocabulary;
    - **Instructions:** an MTOB-style "small grammar book" in the prompt;
    - **Fine-tuned:** gpt-4o fine-tuned on 393 synthetic pairs;
    - **RAG:** dictionary semantic search with usage examples.
  - Findings: Pipeline was **most consistent and best overall**. Instructions did "relatively well" for its low effort but had high variance and no grammaticality guarantee. **Fine-tuned performed worst**.
  - **RAG performed poorly** even though it had more vocabulary: its outputs were "nearly correct" but ungrammatical, e.g. misusing a subject suffix on a pronoun.
  - Evaluation method: intermediate-level speakers verified grammaticality and produced back-translations; ungrammatical outputs scored 0. Metrics were "contextualised" by computing their distribution over 11,175 unrelated sentence pairs (semantic similarity mean 0.569, SD 0.059; chrF++ mean 13.57, SD 6.0). A score above mean + 3 SD (about 0.746) is "very unlikely unrelated".
  - Two scores are used: a "backwards" score (back-translation vs input) and a "comparator" score (back-translation with out-of-vocabulary words replaced by [VERB]/[OBJECT] placeholders). Together they separate "correct but missing vocabulary" from "wrong".
- **Foma and finite-state transducers in the browser.**
  - The foma README documents an Emscripten/WebAssembly build with a browser demo page for foma regexes. — [foma README](https://raw.githubusercontent.com/mhulden/foma/master/README.md)
  - **jsfst** (Hulden, Silfverberg & Francom, 2013) is a JavaScript API for applying foma- or HFST-compiled transducers in the browser: lookup, transduction and least-cost paths. It ran at about 49,000 words/s in JavaScript vs about 1.4M words/s in C. — [W13-5641](https://preview.aclanthology.org/moar-dois/W13-5641.pdf)
  - A February 2026 pyfoma.js port allows PyFoma regex compilation and testing in the browser. — [pyfoma on PyPI](https://pypi.org/project/pyfoma/)
  - I found no maintained official HFST-in-WASM runtime.

### Inferences
- [inference] An LLM-RBMT shape maps well onto Apatani, which is agglutinative and SOV, with case and postpositional markers on nouns and tense/aspect/mood/negation suffixes on verbs. These typological claims come from the task brief and the Nyishi description in WMT 2025; I did not verify Apatani-specific morphemes.
  - **English→Apatani:**
    1. The LLM, or a heuristic parser in offline mode, turns English into a JSON list of clauses, each with subject, object, obliques, verb lemma, tense/aspect, polarity, mood (declarative/question/imperative) and clause linkage (and/because/when/relative).
    2. A JavaScript generator looks up lemmas in the dictionary, orders constituents SOV, attaches case markers and verb suffixes from a hand-coded table taken from the grammar sketch, and joins clauses with the appropriate converbs or connectives.
    3. Anything not in the dictionary is emitted as a **[bracketed English]** token and flagged.
  - **Apatani→English:**
    1. A longest-match suffix-stripping analyzer, hand-written in JavaScript or compiled from a foma lexc/regex grammar, produces stem + morpheme analyses.
    2. Each analysis gets a gloss from the dictionary and suffix table (an interlinear gloss).
    3. An LLM, or template rules offline, composes fluent English from the gloss, as in LLM-RBMT's 98/100 direction.
- [inference] Because RAG/"just prompt the LLM" outputs are often "nearly correct but ungrammatical", the best use of the LLM in the Apatani direction is as a *proposer* whose output is **validated by the rule engine**. Every output token must parse as dictionary stem + known suffixes, or it is shown as "unverified".
- [inference] Apertium itself, a full transfer pipeline with bidix, lexc/twol and transfer rules, is heavier than needed and server-oriented. Its *design* (monolingual morphological dictionary + bilingual dictionary + structural transfer rules) is the right mental model, implemented in plain JSON and JavaScript.

### Gaps
- I found no existing morphological analyzer, lexc file or Apertium pair for any Tani language.
- I could not confirm how much of Apatani's morphophonology (tone sandhi, vowel harmony or assimilation at morpheme boundaries) a simple concatenative generator will miss. This needs the grammar sketch or a linguist.

---

## Q4. What English-side NLP can run in the browser for a rule-based English→Apatani engine?

### Takeaway
Two mature MIT-licensed JavaScript libraries cover tokenization, sentence splitting, POS tagging, lemmatization, negation and question detection with small footprints:
- **wink-nlp**: about 1 MB gzipped model, about 95% POS accuracy on raw WSJ text;
- **compromise**: about 250 kB minified, with built-in verb tense, conjugation and negation APIs.

**Neither does dependency parsing**, so relative clauses and complex clause structure need heuristics or an LLM.

### Cited Findings
- **wink-nlp** (MIT). — [winkNLP GitHub](https://github.com/winkjs/wink-nlp)
  - POS tags a WSJ subset at "~95%" accuracy *including* tokenization of raw text; the README notes state of the art is about 97% on pre-tokenized text.
  - Tokenizer runs at about 4M tokens/s and the full pipeline at about 650k tokens/s (M1 browser).
  - Models start at "~1MB (minified & gzipped)"; `wink-eng-lite-web-model` is recommended for browsers.
  - Features: sentence boundary detection, lemmatization/stemming, NER and custom entities, negation handling. **Dependency parsing is not mentioned.**
- **compromise** (MIT, about 250 kB minified). — [compromise GitHub](https://github.com/spencermountain/compromise)
  - Its tagger is "competitive, and greedy" and "not as smart as you'd think"; the README gives no accuracy figure.
  - Verb API: `.verbs().toPastTense()`, `toPresentTense()`, `toFutureTense()`, `toInfinitive()`, `toGerund()`, `conjugate()`, `toNegative()`, `isNegative()`.
  - Sentence API: `.sentences().isQuestion()` (based on "?"), `isExclamation()`, `isStatement()`. Plugins include `compromise-dates`.
  - It explicitly does **not** do dependency parsing ("we don't currently do" it), and the authors say "proper sentence transformation requires" it.

### Inferences
- [inference] Practical offline English analysis stack:
  1. wink-nlp for tokens, sentences, POS and lemmas (the lemma maps to the dictionary's English glosses).
  2. compromise for tense, aspect and negation detection, by checking the verb phrase's tense through its conjugation API, plus auxiliary and modal patterns (will, have + VBN, be + VBG, did not, can).
  3. Question detection from "?", wh-word fronting and auxiliary inversion.
  4. Simple chunk-based clause splitting on coordinators, subordinators (because, when, if, after) and relativizers (who, which, that), using POS patterns.

  This will handle simple and compound sentences reasonably. Relative clauses, embedded complements and long-distance dependencies are where it breaks, which is exactly where the optional LLM "clause segmenter" (LLM-RBMT step 1) adds most value.
- [inference] Unknown-word handling should key off lemma lookup. If the lemma is not in the dictionary, try a synonym list such as a small WordNet-derived JSON, then emit [word] with a flag. Never silently drop or pass through English.
- [inference] Bundle budget: wink-nlp plus model (about 1 MB gzipped) and compromise (about 250 kB minified) are fine for GitHub Pages. A 2,500-entry dictionary JSON is likely well under 1 MB.

### Gaps
- I did not verify spaCy-in-Pyodide feasibility or size. Pyodide itself is large, and spaCy models with compiled dependencies may not be available as Pyodide wheels, so this is unconfirmed.
- I found no published accuracy figure for compromise's tagger, and no browser-JavaScript dependency parser with a documented accuracy.

---

## Q5. How should quality be evaluated: test sets, metrics, confidence flags, and community correction loops?

### Takeaway
Use a small, construction-stratified test set (about 100–200 sentences) translated by at least two native speakers. Report **chrF++** (sacreBLEU), and contextualise it against an "unrelated sentences" baseline because small-set scores are noisy. Pair it with **native-speaker human ratings** (e.g. the 0–6 scale used in Gemini 1.5's MTOB eval) and back-translation semantic similarity. Show users token-level provenance (verified dictionary / rule-derived / LLM-proposed / untranslated), and collect corrections as the parallel corpus that the evidence says matters most.

### Cited Findings
- **Robinson et al.** used sacreBLEU's chrF++ as the main low-resource metric across 204 languages. — [Robinson et al., WMT 2023](https://aclanthology.org/2023.wmt-1.40)
- **Gemini 1.5's MTOB evaluation** paired chrF and BLEURT with **0–6 human ratings**. chrF and human rankings disagreed: the model beat the human on en→kgv chrF (59.0 vs 57.0) but not on rating (5.46 vs 5.60). — [Gemini 1.5 report](https://arxiv.org/abs/2403.05530)
- **Coleman et al. 2026** contextualised every metric against 11,175 unrelated pairs (chrF++ mean 13.6 ± 6.0; semantic similarity 0.569 ± 0.059). — [LoResMT 2026](https://aclanthology.org/2026.loresmt-1.4.pdf)
  - They used **backwards** (round-trip) and **comparator** (round-trip with out-of-vocabulary words replaced by placeholders) similarity, so that missing vocabulary is separated from wrong translation.
  - Speakers checked grammaticality, and ungrammatical output was scored 0.
  - They argue lexical metrics penalise "semantically faithful but lexically divergent" translations, and that for endangered languages "mistranslations risk propagating through educational materials".
- **WMT 2025 Indic** reported BLEU, TER, ROUGE-L, chrF, METEOR and cosine similarity (all-mpnet-base-v2) for the →English direction. Test sets had 2,000 sentences per pair across five domains. — [WMT 2025 Findings](https://aclanthology.org/2025.wmt-1.29)
- **LingoLLM's human comparison** used only 35 Manchu sentences, which shows that very small test sets are common but fragile. — [Zhang et al., 2024](https://arxiv.org/abs/2402.18025)
- **Aycock et al.** held out 400 "Paratrain" sentences and a 500-sentence dev set sampled from the Dictionaria dictionary, i.e. **dictionary example sentences reused as evaluation data**. — [Aycock et al.](https://arxiv.org/html/2409.19151v2)

### Inferences
- [inference] Test-set recipe for Apatani:
  1. Write about 150 English sentences stratified by construction: SV, SVO, ditransitive, negation, yes/no question, wh-question, imperative, past/future/progressive/perfect, possessive, locative/postpositional phrase, coordination, adverbial clause (because/when/if), relative clause, reported speech, numbers and dates.
  2. Have two or more native speakers translate them, keeping multiple references and dialect labels.
  3. Do the same in reverse with about 100 naturally occurring Apatani sentences (from community text, not the Bible) for Apatani→English.
  4. **Hard-exclude test sentences from the retrieval pool**, to avoid contamination when corrected sentences are later fed back as examples.
- [inference] Metrics:
  - chrF++ against multiple references, with bootstrap confidence intervals;
  - per-construction accuracy (did negation, tense and question survive?);
  - a 0–6 or 1–5 adequacy/fluency rating by speakers;
  - for Apatani→English, embedding similarity against the reference English.
  - Track **coverage**: the percentage of input content lemmas found in the dictionary. In LingoLLM, low coverage was the main failure mode.
- [inference] UI confidence signals:
  - colour or underline each output token by provenance: dictionary-verified stem+suffix / rule-generated / LLM-proposed-but-unverified / [untranslated English];
  - an overall "draft quality" badge driven by coverage, validator pass rate and round-trip similarity;
  - always show the interlinear gloss for Apatani output, so a speaker can see *why* the output looks as it does.
  - Treat round-trip similarity as a weak signal, since an LLM can round-trip its own invented words consistently. Only the rule validator and human review are strong signals.
- [inference] Community loop:
  - each translation gets "Suggest a correction" and "This is right" actions;
  - corrections are stored as (source, MT output, corrected output, contributor consent, dialect, timestamp). On a static site this could go to GitHub Issues or a PR, or a form or backend the community controls (implementation choice, unsourced);
  - after review, corrected pairs feed (a) the retrieval example pool and (b) later NLLB fine-tuning. Aycock found that fine-tuning NLLB on about 1.2k pairs matched in-context Gemini, and NepTam found fine-tuned NLLB-200 best for the Tibeto-Burman language Tamang with 20k pairs. — [Aycock et al.](https://arxiv.org/html/2409.19151v2); [NepTam, LREC 2026](https://arxiv.org/abs/2603.14053)

### Gaps
- I did not find a JavaScript chrF++ implementation. Evaluation is easiest offline in Python with sacreBLEU. A client-side metric would need a small custom implementation (chrF++ is simple character and word n-gram F-score), which I have not verified.
- I found no study on how end users interpret MT confidence displays in endangered-language tools.

---

## Q6. What ethics and community considerations apply to endangered-language MT?

### Takeaway
Community members generally *want* MT for their languages but expect close collaboration. Key risks: presenting machine guesses as authoritative (which can corrupt learner and educational materials), using data without consent (e.g. scraped Bible text), and choosing a "standard" variety without the community.

### Cited Findings
- **Mager, Mager, Kann & Vu (ACL 2023)** ran an interview study with **22 language activists, teachers and community leaders**. Most participants view MT for their languages positively but believe research "should be done in close collaboration with community members"; including native speakers "is vital to performing better and more ethical research". The study also discussed topics that may be off-limits for translation or data collection without explicit permission. — [Mager et al., ACL 2023](https://aclanthology.org/2023.acl-long.268)
- **Coleman et al.** argue that with few fluent speakers to catch errors, "mistranslations risk propagating through educational materials and learner communities". This motivated their grammatical-by-construction design and placeholder output. — [LoResMT 2026](https://aclanthology.org/2026.loresmt-1.4.pdf)
- **Variety and standardisation:** Google acknowledges "many languages have no one standard form, so it's impossible to pick a 'right' variety". — [Google blog](https://blog.google/products/translate/google-translate-new-languages-2024/)
  - For Apatani, the ALDC recommended the Roman orthography, and Tanw Supuñ Dukuñ recommended setting up the ALDC. These are natural stakeholders. — [Wikipedia: Apatani](https://en.wikipedia.org/wiki/Apatani_language)
- **Data provenance:** the only Apatani parallel corpus is crawled from bible.com, with no licence stated. — [Tonja et al.](https://arxiv.org/abs/2312.04764)
  - m2mTani-MT is **CC BY-NC**. — [model card](https://huggingface.co/repleeka/m2mTani-MT)
  - The NLLB-600M ONNX conversion is also **CC BY-NC 4.0**. — [Xenova/nllb-200-distilled-600M](https://huggingface.co/Xenova/nllb-200-distilled-600M)

### Inferences
- [inference] Practical commitments for the app:
  1. Label output as "machine draft, verify with a speaker" everywhere, with no copy-to-clipboard without the label for Apatani output, and never call it "the translation".
  2. Credit and link the dictionary and grammar sources, and get permission from their authors or publishers (Abraham, Bouchery, Popi Sarmin Society, Living Tongues, as applicable) before bundling them in a public repo.
  3. Do not ship scraped Bible text or the non-commercial model without clarifying rights.
  4. Get explicit, revocable consent for contributed corrections, store contributor-chosen licence and attribution, and consider keeping the community corpus under community control rather than in a public repo by default. This follows the principle of community data sovereignty; I did not fetch a specific CARE-principles source.
  5. Consult the ALDC or Tanw Supuñ Dukuñ on orthography and variety, and let users mark dialect.
  6. Avoid sensitive and ritual domains if the community asks.
- [inference] Sending user text to third-party LLM APIs means Apatani text, including community-contributed examples in prompts, leaves the device and may be retained under the provider's policies. Disclose this explicitly and make the LLM mode opt-in.

### Gaps
- I did not fetch CARE/FAIR Indigenous data-governance sources, nor any Apatani-community statement on language technology. Community positions are unknown and must be asked directly.

---

## Q7. What privacy and cost issues arise from calling LLM APIs from a static site, and are fully offline options (WebLLM, transformers.js) any good?

### Takeaway
Bring-your-own-key (BYOK) from the browser is workable:
- **Anthropic** supports CORS if the request sets `anthropic-dangerous-direct-browser-access: true`.
- **OpenAI and Gemini** native endpoints are reported to allow browser calls. Gemini's *OpenAI-compatible* endpoint has reported CORS failures.
- Keys must be user-supplied and kept in localStorage, never shipped in the site's code.

Fully offline LLMs are **not** credible translators for an unseen language (an 8B model scores about 10 chrF++ en→Kalamang even with examples). Offline mode should be the rule engine. A ~600M NLLB fine-tune via transformers.js is technically possible, but it is about 900 MB quantized and licence-restricted.

### Cited Findings
- **Anthropic:** CORS support was added in August 2024. Browser requests must send `anthropic-dangerous-direct-browser-access: true`; the "dangerous" naming is a warning that keys in the page are visible. — [Simon Willison, Aug 2024](https://simonwillison.net/2024/Aug/23/anthropic-dangerous-direct-browser-access)
  - I did not confirm with Anthropic's current docs whether the header is still required in late 2026. One unverified note claims a proxy workaround is "no longer necessary".
- **OpenAI and Gemini:** Willison reports that OpenAI and Google Gemini also support browser CORS (without a special header). His pattern is to ask the user for their key, store it in `localStorage`, and never embed a key tied to the developer's billing account. Requiring personal keys limits the audience to people comfortable with API accounts. — [Simon Willison weeknotes, Sep 2024](https://simonwillison.net/2024/Sep/6/weeknotes/)
- **Google's guidance:** client-side keys can be extracted. Do not use API keys directly in production web or mobile apps; use a backend proxy or Firebase AI Logic. Direct browser calls are recommended only for prototyping. — [Gemini API keys doc](https://ai.google.dev/gemini-api/docs/api-key); [Gemini web pathway](https://developers.google.com/learn/pathways/solution-ai-gemini-getting-started-web)
  - A developer forum thread reports that the OpenAI JavaScript SDK pointed at Gemini's **OpenAI-compatible endpoint fails CORS** (no Access-Control-Allow-Origin header), and that `dangerouslyAllowBrowser: true` is needed in the OpenAI SDK for BYOK browser use. That flag only bypasses the SDK's own guard, not server CORS. — [Google AI forum](https://discuss.ai.google.dev/t/gemini-api-cors-error-with-openai-compatability/58619)
- **Cost reference:** LLM-RBMT translated its full test set for about $0.09 with gpt-3.5-turbo vs $5.48 with gpt-4, using multiple LLM calls per sentence. — [Coleman et al. 2024](https://arxiv.org/html/2405.08997v2)
- **Small open-model quality:** Llama-3.1-8B-Instruct scored 9.7 chrF++ eng→kgv and 22.1 kgv→eng given the book's parallel sentences, against Gemini-1.5-Flash's 30.8 / 34.7 with the same data. — [Aycock et al.](https://arxiv.org/html/2409.19151v2)
- **In-browser NLLB:** `Xenova/nllb-200-distilled-600M` provides ONNX weights for transformers.js (`pipeline('translation', ...)`), with NLLB language codes. — [Xenova/nllb-200-distilled-600M](https://huggingface.co/Xenova/nllb-200-distilled-600M)
  - Quantized files: encoder about 419 MB, merged decoder about 476 MB (an older commit listing), so roughly 900 MB in total.
  - Licence: **CC BY-NC 4.0**. Community demos select WebGPU when available, else WASM.

### Inferences
- [inference] Recommended LLM integration:
  - BYOK with provider choice: Anthropic (with the header), OpenAI, or Gemini via its native endpoint rather than the OpenAI-compatible one.
  - Key stored in localStorage (or sessionStorage for "don't remember"), a clear privacy notice, and a "test key" button.
  - Strict structured-output prompts. Cache the static prompt prefix (grammar notes plus dictionary) where the provider supports prompt caching, to cut cost when the whole dictionary is sent.
  - Optionally offer a tiny community-run proxy later, so non-technical users can try it without their own keys.
- [inference] Offline:
  - the rule engine (dictionary + JavaScript morphology + wink-nlp/compromise) is the realistic offline path;
  - WebLLM-class models (roughly 1–8B) would mostly add fluent-looking errors in Apatani;
  - a fine-tuned NLLB-600M (e.g. future community-licensed retraining on collected pairs) via transformers.js is the only plausible offline *neural* option, and only after a few thousand clean pairs exist. The download is about 900 MB, so make it an opt-in "download offline model" feature.

### Gaps
- I did not verify current (late 2026) Anthropic, OpenAI or Gemini CORS documentation directly, or their data-retention terms for API traffic.
- I found no evaluation of WebLLM or transformers.js-sized LLMs on unseen-language translation beyond the Llama-8B data point.
- I could not confirm whether m2mTani-MT could legally be converted to ONNX and redistributed (CC BY-NC permits non-commercial adaptation with attribution, but the repo is gated).

---

## Q8 (synthesis). Which architecture meets the four requirements: full sentences, no silently untranslated English, Apatani→English support, and honest uncertainty?

### Takeaway
Build a **hybrid "LLM proposes, rules generate/verify" system**, modelled on LLM-RBMT and LingoLLM and backed by a growing community parallel corpus:
- **English→Apatani:** clause segmentation (heuristics offline, LLM when available) → rule-based SOV generator with dictionary lookup and a suffix table. An optional LLM draft is accepted only where every token validates morphologically; everything else is flagged.
- **Apatani→English:** JavaScript morphological analyzer → interlinear gloss → English composition, by LLM with retrieved examples, or by templates offline.
- Every output token carries provenance, and out-of-vocabulary items appear as [brackets].

Evidence suggests this is the most reliable design under zero parallel data, and that the biggest quality gain will come from collecting a few hundred to a few thousand vetted parallel sentences.

### Cited Findings
- Rule-anchored LLM pipelines beat instruction-only, dictionary-RAG and fine-tuned-LLM approaches for a no-corpus endangered language, and guarantee grammaticality with placeholder flagging. — [Coleman et al., LoResMT 2026](https://aclanthology.org/2026.loresmt-1.4.pdf); [Coleman et al., 2024](https://arxiv.org/abs/2405.08997)
- Morphological analysis plus dictionary glossing is the key ingredient for LLM translation *from* an unseen agglutinative language (LingoLLM: GPT-4 spBLEU 0.5 → 10.5; the analyzer added +19% BLEURT on Gitksan). — [Zhang et al., 2024](https://arxiv.org/abs/2402.18025)
- Parallel examples and the wordlist, not grammar prose, drive LLM gains. 400 extra parallel sentences added about 10–12 chrF++ points. — [Aycock et al., ICLR 2025](https://arxiv.org/html/2409.19151v2)
- Even with 60k parallel sentences, English→Nyishi (Tani) peaked at chrF 34.0. Expectations for Apatani must be modest. — [WMT 2025 Indic Findings](https://aclanthology.org/2025.wmt-1.29)

### Inferences
- [inference] **Concrete architecture (static site, about 4–6 weeks solo):**
  1. **Data layer (week 1):**
     - Convert the dictionary into JSON with lemma, POS, English glosses (lemmatized with wink-nlp), example sentences, dialect notes, and source/permission fields.
     - Build an English→Apatani reverse index.
     - Encode the grammar sketch as a **suffix/particle table** (form, function, slot, allomorph conditions, example) plus about 20–40 short rule notes with examples.
     - Extract every example sentence from the dictionary and grammar as the seed parallel pool. It may be a few hundred pairs, which is exactly what helps LLMs most.
  2. **Apatani morphology (week 2):**
     - A hand-written JavaScript longest-match analyzer (stem lexicon + ordered suffix slots), with a generator as its inverse.
     - Move to foma (WASM) or jsfst only if morphophonology gets complex.
     - Unit-test it against grammar-sketch paradigms.
  3. **English analysis (week 2):**
     - wink-nlp (tokens, sentences, POS, lemma, negation) plus compromise (tense/aspect via its verb API, questions).
     - Heuristic clause splitter on coordinators, subordinators and relativizers.
     - Output the same clause JSON schema the LLM would produce.
  4. **Generators (week 3):**
     - **EN→APT:** clause JSON → SOV ordering → noun case/postposition → verb + TAM/negation/question suffixes → clause linking. Out-of-vocabulary lemmas become `[english]` tokens with a flag.
     - **APT→EN:** analyses → gloss line → template English offline (rough), or LLM English (fluent).
  5. **LLM mode, BYOK (week 4):**
     - Prompt = compact grammar notes + retrieved dictionary entries for the input's lemmas (or the whole dictionary, cached) + top-k similar parallel examples + the analyzer's gloss (for APT→EN) + the rule engine's draft (for EN→APT).
     - Require JSON output: clauses, per-token {surface, stem, suffixes, gloss, source: dictionary|rule|llm-guess}, unknown_words[], alternatives[], confidence notes.
     - **Validate** every Apatani token with the analyzer. Unparseable tokens are marked "unverified (AI guess)".
     - Show the rule-engine and LLM outputs side by side when they disagree.
  6. **Honesty UI (week 4–5):**
     - Token provenance colouring, coverage percentage, draft badge, interlinear gloss toggle, a [bracketed] English list with "add to dictionary" suggestions.
     - A persistent "machine draft, verify with a speaker" banner.
  7. **Evaluation and community loop (week 5–6+):**
     - A 150-sentence stratified test set (two speakers, held out from retrieval), chrF++ (offline sacreBLEU), per-construction checks and speaker ratings.
     - A correction capture flow with consent, where corrected pairs grow the retrieval pool.
     - Revisit NLLB fine-tuning (and possibly a transformers.js offline model) once there are 1–5k clean, rights-cleared pairs.
- [inference] **Expected quality (speculative):**
  - Offline rule engine: usable for short, simple, in-vocabulary sentences; weak on complex clauses and idioms.
  - LLM-assisted with dictionary retrieval: in the Kalamang wordlist-only ballpark (chrF++ about 25–30) until parallel examples accumulate; possibly about 40+ with several hundred vetted pairs, judging by the Kalamang analogue. Apatani→English will likely be better than English→Apatani, as in Nyishi (49.9 vs 34.0) and Kalamang.
- [inference] **What not to do:**
  - don't rely on zero-shot LLM output;
  - don't paste the whole grammar prose expecting gains;
  - don't use pure dictionary RAG without morphological validation (it yields "nearly correct but ungrammatical" output);
  - don't use word-by-word lookup without clause structure;
  - don't use a browser-sized LLM as the translator.

### Gaps
- Real Apatani morphology details (suffix inventory, allomorphy, tone marking in orthography) were not researched here. They determine how far the rule generator can go.
- No Apatani-specific LLM evaluation exists. The first task for the project should be a small pilot comparing (a) rule engine only, (b) LLM + dictionary retrieval, (c) LLM + dictionary + examples + rule validation, and (d) m2mTani-MT if access and rights allow, on the stratified test set.
