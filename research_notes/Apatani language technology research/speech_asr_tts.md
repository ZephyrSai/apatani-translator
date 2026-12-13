# Speech technology (ASR + TTS) for Apatani (Tanii, ISO 639-3 "apt"): existing models and data, and a practical low-data build plan for a static GitHub Pages app

Research date: 2026-12-13. Verification method: where possible, facts were checked directly against primary machine-readable sources (the Hugging Face Hub API, Meta's MMS coverage table, the Omnilingual ASR GitHub repository, the Common Voice languages API, the Whisper tokenizer source, and GitHub release assets) instead of search snippets. Items marked "(snippet)" come from search-engine summaries and were not opened in full. Items marked "unverified" are background knowledge that was not re-checked this session.

---

## Q1. Coverage: does any existing model or dataset include Apatani speech?

### Takeaway
No production ASR or TTS model supports Apatani. That includes Meta MMS, Meta Omnilingual ASR, Whisper, Common Voice, Vaani (as far as the published lists show) and IndicVoices. MMS includes "apt" only in its language-identification (LID) model. The closest Tani language with ready-made models is Tagin ("tgj"): MMS ASR adapter, MMS-TTS VITS and Omnilingual ASR at 55 h training and 2.3% CER. A gated Nyishi ("njz") ASR dataset appeared on Hugging Face in 2026. Raw Apatani audio exists in several places (GRN, the Living Tongues talking dictionary, PARADISEC/ELAR-style documentation, the CIIL archive), but almost none of it is ready for ASR or TTS training.

### Cited Findings
**Meta MMS (May 2023; arXiv 2305.13516)**
- In Meta's official MMS coverage table, Apatani ("apt") has LID only: ASR = no, TTS = no, LID = yes. The same holds for Adi ("adi"), Galo ("adl"), Mising ("mrg") and Nyishi ("njz"). Tagin ("tgj") has all three (ASR, TTS and LID). — [MMS language coverage table](https://dl.fbaipublicfiles.com/mms/misc/language_coverage_mms.html)
- Other Arunachal and Northeast languages with MMS ASR and TTS: Digaro-Mishmi ("mhu"), Naga Tangshang/Tangsa ("nst"), Garo ("grt"), Jingpho ("kac"), Nagamese ("nag"), Thado Chin ("tcz"), Central Tibetan ("bod") and Dzongkha ("dzo"). The following are LID-only: Idu-Mishmi, Miju-Mishmi, Hruso, Miji, Nocte, Wancho, Tshangla, Meitei, Mizo, Khasi, Boro and Karbi. — [MMS language coverage table](https://dl.fbaipublicfiles.com/mms/misc/language_coverage_mms.html)
- MMS model sizes and scope: the ASR models are MMS-1B:L1107 (1,107 languages, MMS-lab data only) and MMS-1B-all (1,162 languages, MMS-lab + FLEURS + Common Voice + VoxPopuli + MLS). The LID model covers 4,017 languages (FLEURS + VL + MMS-lab-U + MMS-unlab). MMS-TTS covers 1,107 languages. — [fairseq MMS README](https://raw.githubusercontent.com/facebookresearch/fairseq/main/examples/mms/README.md)
- The MMS code and model weights are licensed CC-BY-NC 4.0 (non-commercial). — [fairseq MMS README](https://raw.githubusercontent.com/facebookresearch/fairseq/main/examples/mms/README.md)
- `facebook/mms-tts-apt` does not exist on Hugging Face. The Hub API returns its not-found/unauthorized response for it, and for `mms-tts-adi`, `mms-tts-njz`, `mms-tts-adl` and `mms-tts-mrg`. It is also absent from the full listing of `facebook/mms-tts-*` repos. `facebook/mms-tts-tgj` does exist: VITS, transformers library, license tag `cc-by-nc-4.0`, about 65 downloads. — [HF API: facebook/mms-tts-tgj](https://huggingface.co/api/models/facebook/mms-tts-tgj); [HF model search, author=facebook, "mms-tts"](https://huggingface.co/api/models?search=mms-tts&author=facebook&limit=2000)

**Meta Omnilingual ASR (first release Nov 2025; v2 checkpoints and assets dated Feb 2026)**
- Omnilingual ASR claims 1,600+ languages. Its language-ID list, `lang_ids.py`, contains about 1,668 entries of the form `xxx_Scrp`. No `apt_*` entry is present, and none for Adi, Galo, Mising or Nyishi either. Present entries relevant here: `tgj_Latn` (Tagin), `mhu_Latn`, `nst_Latn`, `asm_Beng`, `brx_Deva`, `grt_Beng`, `kac_Latn`, `kha_Latn`, `lus_Latn`, `mni_Beng`, `sip_Tibt`. — [omnilingual-asr lang_ids.py](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/src/omnilingual_asr/models/wav2vec2_llama/lang_ids.py)
- Per-language results for the 7B LLM-ASR model (training hours, CER): `tgj_Latn` 55.0 h, 2.3; `nst_Latn` 13.3 h, 1.6; `mhu_Latn` 2.2 h, 4.2; `asm_Beng` 48.4 h, 5.2; `kac_Latn` 23.7 h, 0.7; `grt_Beng` 20.1 h, 1.6; `lus_Latn` 6.6 h, 21.4; `kha_Latn` 7.7 h, 36.9; `brx_Deva` 6.9 h, 30.9; `mni_Beng` 7.6 h, 51.1. — [per_language_results_table_7B_llm_asr.csv](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/per_language_results_table_7B_llm_asr.csv)
- Omnilingual ASR code and models are Apache 2.0. The accompanying corpus, `facebook/omnilingual-asr-corpus`, is CC-BY-4.0. — [omnilingual-asr README](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/README.md)

**OpenAI Whisper**
- The Whisper tokenizer lists 100 languages. Apatani is not among them. Nearby languages that are included: Assamese ("as"), Bengali, Hindi, Nepali, Tibetan ("bo") and Myanmar. — [whisper/tokenizer.py](https://raw.githubusercontent.com/openai/whisper/main/whisper/tokenizer.py)

**Mozilla Common Voice**
- The live Common Voice languages API returns 452 locales. None is Apatani or "apt", and none is any Tani language (Nyishi, Adi, Galo, Mising, Tagin). The only matches for "adi" were substrings of other names, such as "Ladin" and "Wadiyara Koli". — [Common Voice API /api/v1/languages](https://commonvoice.mozilla.org/api/v1/languages)

**IISc–ARTPARK Project Vaani**
- The Vaani paper lists three Arunachal Pradesh districts: Longding, Lower Dibang Valley and Papum Pare. Lower Subansiri, Ziro and Apatani are not mentioned. Nyishi and Galo are named among the recorded languages, and 34 rare languages were collected from Northeast India. Totals: about 31,270 h of audio, about 2,067 h transcribed, 109 languages and dialects. Language labels are self-reported by speakers ("asserted language"), and each district contributed about 200 h with 5–10% transcribed. — [VAANI paper, arXiv 2603.28714v2](https://arxiv.org/html/2603.28714v2)
- The Hugging Face card describes Phase 1 (80 districts) plus Phase 2 (85 districts), about 31,255 h from 156K speakers across 165 districts. The dataset is gated (login required). (snippet) — [ARTPARK-IISc/Vaani on HF](https://huggingface.co/datasets/ARTPARK-IISc/Vaani). The NeurIPS 2026 slides state CC-BY-4.0. (snippet) — [NeurIPS 2026 VAANI slides](https://neurips.cc/media/neurips-2026/Slides/139409.pdf)

**AI4Bharat IndicVoices and IndicTTS, and Bhashini**
- IndicVoices: 7,348 h (9% read, 74% extempore, 17% conversational) from 16,237 speakers in 145 districts, covering 22 languages; 1,639 h transcribed. A later IndiaAI article gives 12,000 h, 208 districts and 3,200 h transcribed, which conflicts with the paper. IndicVoices-R (TTS) has 1,704 h from 10,496 speakers in 22 languages. — [IndicVoices, ACL Findings 2024](https://aclanthology.org/2024.findings-acl.639.pdf); [IndiaAI article](https://indiaai.gov.in/article/iit-madras-ai4bharat-and-sarvam-ai-launch-indicvoices-a-milestone-in-indian-speech-recognition); [IndicVoices-R](https://arxiv.org/html/2409.05356v2)
- Bhashini: a MeitY/PIB release describes 36 text languages and 23 voice languages. An older deck says 13 voice languages. No Apatani or Tani language was found in Bhashini materials. The Bhasha Daan crowdsourcing codebase is open source, so NGOs can run their own collection campaigns. (snippet) — [PIB release](https://pib.gov.in/PressReleasePage.aspx?PRID=2239132); [Analytics India Mag on Bhashini](https://analyticsindiamag.com/indias-project-bhashini-breaking-the-language-barrier-with-ai)

**Other Hugging Face resources (Hub API search, 2026-12-13)**
- The only Hub hit for "apatani" is `HagePoya/Neural_Mchine_Translation_for_low_Resource_Apatani_Language`, an Apache-2.0 model last modified 2026-04-27. It is machine translation, not speech. No Apatani datasets or Spaces exist. — [HF model search "apatani"](https://huggingface.co/api/models?search=apatani&limit=50); [HF dataset search "apatani"](https://huggingface.co/api/datasets?search=apatani&limit=50)
- The `speed-tb` organization ("SpeeD-TB") hosts gated ASR datasets for Tibeto-Burman languages of Northeast India, all CC-BY-NC-SA-4.0: `speed-tb/nyishi` (language "njz", 1K–10K rows, updated 2026-10-23), `speed-tb/bodo`, `speed-tb/kokborok`, `speed-tb/meetei` and `speed-tb/toto`. There is no Apatani set. A derived set, `TornadoLabs/speed-tb-nyishi-youtubephase1-audio`, holds 48 Nyishi YouTube audio tracks (0.5 GB) with YouTube subtitles and 8,506 annotations. — [HF datasets by speed-tb](https://huggingface.co/api/datasets?author=speed-tb&limit=100); [TornadoLabs Nyishi card](https://huggingface.co/datasets/TornadoLabs/speed-tb-nyishi-youtubephase1-audio/raw/main/README.md)
- `MWirelabs/nyishibert` (text) and `MWirelabs/nyishi-ocr` exist for Nyishi. — [HF model search "nyishi"](https://huggingface.co/api/models?search=nyishi&limit=20)

**Raw Apatani audio sources (not ASR-ready)**
- Global Recordings Network lists Apatani ("apt", GRN language 682) with downloadable MP3 programs, for example "Words of Life 2 – Apatani" (program 62788). These are short evangelistic Bible stories and messages. — [GRN Apatani](https://globalrecordings.net/en/language/682); [GRN program 62788](https://globalrecordings.net/sr/program/62788)
- A Living Tongues Institute Apatani talking dictionary (audio), listed at talkingdictionaries.app/apatani, is described as a community initiative. (snippet via ELP) — [Endangered Languages Project, Apatani](https://endangeredlanguages.com/lang/657/samples/11234)
- A documentation collection, "A documentation of Tanii (Apatani)", in the Australian research-data registry has several hours of audio and video interviews with community experts, many with time-aligned annotations. (snippet) — [researchdata.edu.au](https://researchdata.edu.au/a-documentation-an-tapyo-apatani/4009862)
- The CIIL Bhasha Sanchika / National Tape Archive holds Apatani word and sentence recordings. (snippet) — [CIIL Sanchika item](https://sanchika.ciil.org/items/63a7a463-a500-4289-ae5b-d5d0799094ca)
- No published Apatani ASR or TTS system was found. A search for Apatani or Tani speech recognition or synthesis returned only language-background pages. — [Wikipedia: Apatani language](https://en.wikipedia.org/wiki/Apatani_language); [Wikipedia: Tani languages](https://Www.Wikipedia.org/wiki/Tani_languages)

### Inferences
- MMS has "apt" in LID but not in ASR or TTS. That means Meta had some untranscribed or unaligned Apatani audio, but no aligned Bible text and audio for it. The GRN recordings are the most likely source, because MMS-unlab drew heavily on GRN-type recordings. This is plausible but not verified for apt specifically. In practice, `facebook/mms-lid-4017` can tell whether a clip is Apatani, but no Meta model can transcribe or synthesize it.
- The best ready-made transfer sources are Tagin (MMS ASR adapter, mms-tts-tgj VITS, and 55 h in Omnilingual) and Nyishi (SpeeD-TB, gated, NC-SA). Both are Tani languages and both use Latin script. Apatani is lexically divergent and may have a non-Tani substratum (per Wikipedia). Treat these as starting checkpoints for acoustic and orthographic transfer, not as usable stand-ins.
- Papum Pare (the Itanagar area) is in Vaani. Some Apatani speakers who live in Itanagar may have recorded under "asserted language = Apatani". This can only be checked by logging into the gated dataset and filtering on metadata.

### Gaps
- Google USM / Chirp (Cloud Speech-to-Text v2): the language list was not checked this session. It almost certainly lacks Apatani (unverified).
- The SPRING-INX (IIT Madras) language list was not checked this session (unverified). It is believed to cover about 10 major Indian languages and no Tani languages.
- Bible.is / Faith Comes By Hearing was not checked for an Apatani audio Bible. The absence of MMS ASR and TTS for apt suggests there is no aligned audio Bible, but that is an inference.
- The number of entries and audio clips in the Living Tongues dictionary, and its license, could not be confirmed. The app appears to be JavaScript-rendered.
- The access conditions (open vs. restricted) of the "Tanii documentation" archive collection were not confirmed.
- Vaani's per-language metadata, such as whether any clip has asserted language = Apatani, is behind a login and was not inspected.

---

## Q2. If a pretrained model is reused: licenses, sizes, and whether it runs in the browser

### Takeaway
VITS / MMS-TTS models run fully in the browser today. transformers.js lists VITS, and the `Xenova/mms-tts-eng` ONNX files are 114 MB fp32, 58 MB fp16 and 38 MB quantized. sherpa-onnx WASM also runs VITS and MMS voices. A fine-tuned Apatani VITS would be about 40–110 MB, which is fine for a GitHub Pages app.

Browser ASR is feasible at the 300M-parameter scale. The sherpa-onnx int8 Omnilingual CTC-300M archive is 293 MB and sherpa-onnx has a WebAssembly API. MMS-1B (about 1B parameters) and the Omnilingual LLM and zero-shot models (1.6B–7.8B, 6–30 GiB) are server-side only.

Licenses: MMS (and therefore anything fine-tuned from mms-tts-tgj or mms-1b-all) is CC-BY-NC 4.0. Omnilingual ASR is Apache 2.0, which is better for a public or community app.

### Cited Findings
- transformers.js supports VITS (Kakao), Wav2Vec2, Wav2Vec2-BERT, HuBERT, WavLM, Whisper, Moonshine, SpeechT5 and Supertonic. Inference can run on WebGPU via `device: 'webgpu'`, with dtypes `fp32`, `fp16` and `q8`. — [transformers.js README](https://raw.githubusercontent.com/huggingface/transformers.js/main/README.md)
- Sizes of the `Xenova/mms-tts-eng` ONNX files: `model.onnx` 114,258,806 B; `model_fp16.onnx` 58,126,933 B; `model_quantized.onnx` 38,361,643 B. The library tag is transformers.js and the base model is facebook/mms-tts-eng. — [HF API tree Xenova/mms-tts-eng](https://huggingface.co/api/models/Xenova/mms-tts-eng/tree/main/onnx)
- VITS and MMS TTS models are lightweight (83M parameters) and fine-tune on a single GPU. VITS checkpoints are MIT. MMS checkpoints are CC BY-NC 4.0, and fine-tuned derivatives inherit the base model's license. — [finetune-hf-vits README](https://raw.githubusercontent.com/ylacombe/finetune-hf-vits/main/README.md)
- sherpa-onnx ships MMS VITS voices as `vits-mms-<iso>.tar.bz2`, about 108 MB each (for example eng, spa, fra, tha, nan). — [sherpa-onnx tts-models release](https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/tts-models)
- sherpa-onnx packages Omnilingual ASR CTC models:
  - `...300M-ctc-int8-2025-11-12.tar.bz2`: 292.6 MB
  - `...300M-ctc-v2-int8-2026-02-05`: 292.3 MB
  - 300M fp32: about 1,236 MB
  - 1B int8: about 786 MB

  — [sherpa-onnx asr-models release](https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/asr-models)
- The sherpa-onnx documentation covers the Omnilingual ASR int8 300M model (`model.int8.onnx` + `tokens.txt`, 1600+ languages). The docs navigation lists a WebAssembly target and keyword spotting. — [sherpa-onnx Omnilingual ASR models page](https://k2-fsa.github.io/sherpa/onnx/omnilingual-asr/models.html); [sherpa-onnx docs index](https://k2-fsa.github.io/sherpa/onnx/)
- Omnilingual ASR model table (from the README):

  | Model | Parameters | Download (FP32) | VRAM |
  |---|---|---|---|
  | `omniASR_CTC_300M(_v2)` | 325M | 1.3 GiB | about 2 GiB (96x faster than real time) |
  | `omniASR_CTC_7B` | 6.5B | 25 GiB | about 15 GiB |
  | `omniASR_LLM_300M` | 1.63B | 6.1 GiB | about 5 GiB |
  | `omniASR_LLM_7B` | 7.8B | 30 GiB | about 17 GiB |
  | `omniASR_LLM_7B_ZS` (zero-shot) | 7.81B | 30 GiB | about 20 GiB |

  — [omnilingual-asr README](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/README.md)
- The Omnilingual CTC v2 models do not support language conditioning or context examples. `omniASR_LLM_7B_ZS` accepts 1–10 in-context audio/transcription pairs for unseen languages (more examples are better; each clip up to 30 s, 60 s maximum). — [omnilingual-asr inference README](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/src/omnilingual_asr/models/inference/README.md)
- MMS-1B-all language adapters are about 2.5M weights each. The base model is about 1B parameters, roughly 99% of the weights. — [HF blog: Fine-tuning MMS Adapter Models](https://huggingface.co/blog/mms_adapters)

### Inferences
- **TTS in the browser: yes.** A VITS model fine-tuned from `facebook/mms-tts-tgj` (Tagin, character-based tokenizer) or trained Piper-style can be exported to ONNX and run with transformers.js (`pipeline('text-to-speech', ...)`) or sherpa-onnx WASM. Expect about 35–60 MB quantized/fp16, or about 110 MB fp32. Lazy-load it from the Hugging Face Hub (transformers.js fetches from the Hub by default and the Hub serves CORS) rather than committing it to the Pages repo. GitHub's per-file and repo size limits, about 100 MB per file, are unverified here.
- **ASR in the browser: feasible at 300M parameters or below.** Candidates:
  - (a) an XLS-R-300M or MMS-300M CTC model fine-tuned on Apatani, exported to int8 ONNX (about 300 MB);
  - (b) an Omnilingual CTC-300M fine-tune via sherpa-onnx WASM (about 290 MB int8);
  - (c) a fine-tuned Whisper tiny or base (39M / 74M parameters, roughly 40–150 MB quantized) via transformers.js or whisper.cpp WASM;
  - (d) a tiny keyword-spotting model.

  Running mms-1b-all plus an apt adapter in the browser is impractical. About 1B parameters means roughly 1 GB even at int8, and transformers.js does not handle MMS adapter swapping.
- The Omnilingual 7B zero-shot model is the only "no training" route to Apatani transcription. It could be called from a static page only through an external GPU endpoint (HF Inference Endpoint, Modal, Replicate, or similar), which breaks the "pure static" constraint and costs money.
- The Omnilingual CTC models use one shared multilingual character vocabulary. The 300M CTC model can therefore be run on Apatani speech as-is to get a rough Latin-script pseudo-transcription, possibly useful for bootstrapping labels. Quality is unknown and probably poor on tone and Apatani-specific spellings.

### Gaps
- No published ONNX or transformers.js conversion of `facebook/mms-tts-tgj` was found. It would need converting with Optimum, the same recipe used for Xenova/mms-tts-*.
- The exact WASM memory and latency of the 290 MB Omnilingual int8 model in Chrome or Safari was not measured. No public in-browser demo of the Omnilingual model was confirmed.
- Whether transformers.js supports the MMS uroman preprocessing step in JS was not checked. It matters only for non-Latin scripts. Apatani uses a Latin orthography, so it is probably not needed.

---

## Q3. Low-resource ASR approaches for Apatani: data needs, tone, zero-shot, and in-browser options

### Takeaway
The most data-efficient supervised options are:
- an MMS-1B-all adapter (about 2.5M trainable parameters; Turkish reached 22% WER from about 4 h);
- a full CTC fine-tune of an Omnilingual or XLS-R 300M encoder, which is browser-deployable and Apache-2.0 in the Omnilingual case.

Plan for 3–10 h of transcribed, multi-speaker Apatani for usable WER. Field-linguistics evidence from Yongning Na, a tonal Tibeto-Burman language, shows 2–5 h of single-speaker data giving about 17% phoneme-level error with tones transcribed jointly.

The zero-shot options are:
- Omnilingual `LLM_7B_ZS` with 1–10 example pairs, which runs on a server only;
- a universal phone recognizer (ZIPA, POWSM, wav2vec2-espeak) plus an Apatani lexicon / FST, which is the most practical route to a limited-vocabulary or keyword-spotting browser demo before any corpus exists.

### Cited Findings
- **MMS adapter fine-tuning.** A per-language adapter is about 2.5M weights. On Common Voice 6.1 Turkish (about 4 h validated), WER was 0.280 at step 100 and 0.223 at step 400 (4 epochs, under 30 minutes on one GPU). The adapter beat a full XLS-R-300M fine-tune "by a large margin" after 100 steps. The author strongly recommends adapters for low-resource languages, and a new language uses its ISO 639-3 code as the vocabulary key, appended to the existing vocabulary. — [HF blog: Fine-tuning MMS Adapter Models](https://huggingface.co/blog/mms_adapters)
- **Omnilingual ASR.** The 7B LLM-ASR has CER below 10 for 78% of 1,600+ languages. Languages "can be added with just a few paired examples" via zero-shot in-context learning. The repo ships wav2vec2 recipes for fine-tuning. Tagin trained on 55 h reaches 2.3% CER. Digaro-Mishmi reaches 4.2% CER with only 2.2 h, but Mizo is at 21.4% with 6.6 h and Meitei at 51.1% with 7.6 h, so per-language results vary widely. — [omnilingual-asr README](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/README.md); [per-language CSV](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/per_language_results_table_7B_llm_asr.csv)
- **Tonal low-resource precedent (Persephone, Yongning Na).**
  - A single-speaker transcription tool trained on about 5 h of manually transcribed speech had an error rate around 17% (most likely phonemic). (snippet) — [Michaud et al. 2018, LDC/Persephone](https://halshs.archives-ouvertes.fr/halshs-01841979v2/file/AutomaticTranscription_Persephone_LDC2018.pdf)
  - A later paper puts the requirement at about 2–3 h of transcribed speech. (snippet) — [Persephone–Pangloss, SLTU 2020](https://halshs.archives-ouvertes.fr/hal-02513914v3/file/PersephonePangloss_SLTU_published.pdf)
  - Adams et al. (2017) scaled training from 10 to 150 minutes on Na and Eastern Chatino and compared predicting tones jointly with phonemes in one label set against separate prediction. (snippet) — [Adams et al. 2017, "Phonemic transcription of low-resource tonal languages"](https://halshs.archives-ouvertes.fr/halshs-01656683/)
- **Apatani tone structure (relevant to ASR label design).** Post and Kanno (2013) propose two lexical tone categories, H and L. Their interaction with syllable weight yields up to three surface contours on disyllables: level, falling and rising. Vowel length, nasality and glottal stop make syllables "contrastively weighted", and tone cannot be analysed without them. Earlier descriptions often omitted these features. The article includes tone diagnostics and a lexicon of about 1,000 entries. (snippet) — [Post & Kanno 2013, Himalayan Linguistics](https://escholarship.org/uc/item/48s3p0z2); [UNE record](https://researchers.une.edu.au/en/publications/apatani-phonology-and-lexicon-with-a-special-focus-on-tone-5/)
- **Universal phone recognizers.**
  - ZIPA (May 2025) is trained on IPAPack++ (17,132 h of normalized phone transcriptions). Its 64M-parameter models beat earlier 300M phone recognizers, and a noisy-student variant adds 11k h of pseudo-labelled speech in more than 4,000 languages. — [ZIPA, arXiv 2505.23170](https://arxiv.org/html/2505.23170v1)
  - POWSM (Oct 2025) is an open "phonetic Whisper-style" model covering phone recognition, ASR, G2P and P2G, with G2P/P2G for 70+ languages. It matches or beats Wav2Vec2Phoneme and ZIPA at similar size and is released via ESPnet on HF. — [POWSM, arXiv 2510.24992](https://arxiv.org/html/2510.24992v2)
  - A 2026 benchmark reports average PFER of 17.7 for PhoneticXEUS, 18.7 for POWSM-CTC and 19.0 for ZIPA-CTC-NS. (snippet; check the table) — [Empirical Recipe for Universal Phone Recognition, arXiv 2603.29042](https://arxiv.org/html/2603.29042v1)
- **Browser runtimes.**
  - transformers.js runs Wav2Vec2, Whisper and Moonshine with WebGPU and q8 options. — [transformers.js README](https://raw.githubusercontent.com/huggingface/transformers.js/main/README.md)
  - sherpa-onnx documents WebAssembly, keyword spotting and hotwords (contextual biasing), and ships Omnilingual CTC-300M int8 (about 293 MB). — [sherpa-onnx docs](https://k2-fsa.github.io/sherpa/onnx/); [sherpa-onnx asr-models release](https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/asr-models)

### Inferences
- **Recommended ASR ladder for Apatani:**
  1. **Day-0 demo, no Apatani corpus.** Run a phone recognizer in the browser and match it against a small Apatani lexicon of a few hundred phrases. Use the Post & Kanno lexicon and the talking dictionary for pronunciations, with weighted edit distance or a WFST. This gives limited-vocabulary command or word recognition, good for a dictionary "say a word to look it up" feature. A wav2vec2-xlsr-53-espeak-cv-ft-style CTC model is about 300M parameters (around 300 MB int8 ONNX). ZIPA's 64M model is a smaller candidate, but its ONNX export is unverified.
  2. **About 1–3 h transcribed.** Fine-tune a CTC head on an Omnilingual-CTC-300M or XLS-R-300M encoder, initialised from Tagin if possible. Expect a high but useful CER, perhaps in the 15–30% range, by analogy with the Na and Turkish numbers. Also train an MMS-1B-all "apt" adapter on a server for comparison and pseudo-labelling.
  3. **5–20 h multi-speaker.** Do a full fine-tune of a 300M CTC model, add an n-gram LM built from the Apatani text corpus (sherpa-onnx and pyctcdecode both support KenLM-style LMs), and export int8 ONNX for the browser.
  4. Whisper fine-tuning (small or base) is an option, but Whisper has no Apatani or Tani prior and its seq2seq decoder hallucinates on tiny datasets. CTC on an MMS or Omnilingual encoder is the safer choice at under 10 h.
- **Tone handling.** The practical orthography is likely to under-mark tone. Train ASR on orthographic text, so the model learns tone implicitly from lexical context, and keep tone out of the label set unless the community orthography marks it. For linguistic transcription, follow Persephone and use joint phoneme+tone labels, with vowel length, nasality and glottal stop explicit, because Apatani tone depends on syllable weight.
- **Bootstrapping labels.** Run Omnilingual `LLM_7B_ZS` on a rented GPU with about 10 gold Apatani example pairs to pseudo-label GRN or interview audio. Humans then correct the output in ELAN, which is far cheaper than transcribing from scratch.

### Gaps
- No published WER or CER exists for any Apatani or Tani ASR fine-tune. The Tagin numbers come from Meta's internal Bible-style data and may not transfer to conversational Apatani.
- ZIPA and POWSM licenses and ONNX or browser availability were not verified this session.
- Whether Omnilingual's fine-tuning recipe supports adding a brand-new language code (apt_Latn) to the LLM-ASR conditioning vocabulary was not checked. CTC fine-tuning needs no language code.
- Vosk-browser and whisper.cpp WASM were not re-verified this session (unverified background: both exist and run small models client-side).

---

## Q4. Low-resource TTS approaches: what gives intelligible tonal Apatani speech with the least data?

### Takeaway
Fine-tuning a VITS model is the most data-efficient route to natural Apatani TTS that runs in the browser. The `finetune-hf-vits` recipe claims good results from 80–150 utterances in about 20 minutes on one GPU. Two base models fit:
- `facebook/mms-tts-tgj` (Tagin: Tani acoustics, character input, but non-commercial CC-BY-NC);
- an MIT/Piper VITS checkpoint with a custom Apatani phoneme or "text" alphabet, which is license-clean.

Target 1–3 h of clean single-speaker read speech for robust quality. An eSpeak-NG Apatani definition is a cheap rule-based fallback that needs no audio, and it can double as the G2P front end for Piper. Its quality would be robotic but intelligible.

### Cited Findings
- `finetune-hf-vits`: "an excellent finetuned version of every VITS/MMS checkpoint in 20 minutes with as little as 80 to 150 samples". It needs only one GPU (83M parameters). Fine-tuning requires converting the original discriminator checkpoint per language code (for example `--language_code gri`). The MMS tokenizer is character-based, while the VITS tokenizer phonemizes English. Fine-tunes of MMS checkpoints inherit CC-BY-NC 4.0; VITS checkpoints are MIT. — [finetune-hf-vits README](https://raw.githubusercontent.com/ylacombe/finetune-hf-vits/main/README.md)
- `facebook/mms-tts-tgj` (Tagin VITS) exists and is tagged `cc-by-nc-4.0`. — [HF API mms-tts-tgj](https://huggingface.co/api/models/facebook/mms-tts-tgj)
- Piper training:
  - quality levels "low" (16 kHz) and "medium" (22.05 kHz);
  - recommended to fine-tune from an existing checkpoint, which "does not necessarily need to be in the same language" but must match audio quality and sample rate;
  - `phoneme_type` can be "espeak" (an espeak-ng voice) or "text" (a predefined alphabet), with `phoneme_id_map` and `phoneme_map` configurable;
  - training uses an espeak-ng voice for phonemization by default.

  — [Piper TRAINING.md](https://raw.githubusercontent.com/rhasspy/piper/master/TRAINING.md)
- Adding a language to eSpeak-NG means editing `phsource/phonemes`, optionally creating `phsource/ph_<lang>`, and creating `dictsource/<lang>_list` and `<lang>_rules`. Existing languages include tonal Cantonese ("yue"). — [eSpeak-NG add_language.md](https://raw.githubusercontent.com/espeak-ng/espeak-ng/master/docs/add_language.md)
- VITS runs in transformers.js, and an MMS-TTS model is about 38 MB quantized ONNX. — [transformers.js README](https://raw.githubusercontent.com/huggingface/transformers.js/main/README.md); [Xenova/mms-tts-eng files](https://huggingface.co/api/models/Xenova/mms-tts-eng/tree/main/onnx)
- Apatani tone is lexical H/L, with surface contours conditioned by syllable weight (vowel length, nasality, glottal stop). (snippet) — [Post & Kanno 2013](https://escholarship.org/uc/item/48s3p0z2)

### Inferences
- **Ranking by "intelligible tonal speech for least data":**
  1. **VITS fine-tune** from mms-tts-tgj, or from a Piper/MIT VITS checkpoint: about 150 utterances (around 15–20 min) for a demo voice and 1–3 h for a robust one. It runs in the browser at about 40–110 MB. VITS is end-to-end, so it learns tone from audio, but only if the input text distinguishes tonal minimal pairs. If the orthography under-marks tone, feed it a G2P output with tone and length marks (an IPA-like "text" alphabet in Piper).
  2. **eSpeak-NG Apatani voice:** zero audio needed, deterministic, and tiny (about a few MB in WASM; espeak-ng has emscripten builds, unverified). Tone has to be hand-coded as pitch targets per syllable. It is intelligible but robotic, and it is valuable mainly as the phonemizer for option 1.
  3. **Diphone or concatenative synthesis** from talking-dictionary word clips: good for single words (play the original clip), poor for sentences because of joins and tone sandhi. Best used for dictionary audio playback, not open TTS.
  4. **Klatt or formant synthesis:** intelligible but unnatural, with no advantage over eSpeak-NG, which already includes Klatt-style voices.
  5. **Zero-shot or cloning multilingual TTS** (XTTS-v2, F5-TTS, StyleTTS2, Kokoro, Indic Parler-TTS): none supports Apatani text. Feeding them approximated text or IPA yields accented, tone-wrong speech. Some of these models also carry non-commercial licenses (XTTS-v2 uses the Coqui Public Model License, unverified). Fine-tuning F5-TTS on a few hours is possible but produces a large, server-only model (about 300M+ parameters, unverified). Kokoro (82M, browser via kokoro-js, unverified) uses misaki/espeak phonemes and could in principle take an IPA sequence. Without fine-tuning, though, it has never seen Apatani tone patterns.
- **License consequence.** If the app should be free for any use, or redistributable under CC-BY, avoid MMS-derived voices (NC). Use a Piper/MIT VITS base with a custom Apatani alphabet, plus community-licensed recordings.
- **Voice talent.** One consenting native speaker with clear, ideally Ziro-valley speech reads 1,000–2,000 phonetically and tonally balanced sentences in a quiet room at 22.05 kHz or higher, which is about 1.5–3 h. Include tonal minimal pairs and long/short and nasal vowels.

### Gaps
- No Apatani G2P or phoneme inventory in machine-readable form was located this session. Post & Kanno's lexicon is the best starting point, but its license is unknown.
- Whether the community orthography (Tanw Aguñ / Latin or other proposals) marks tone and length was not checked here. Omniglot lists an "Apatani (Tanw Aguñ)" script page — [Omniglot](https://omniglot.com/writing/apatani.htm) — but its contents were not reviewed.
- No published evaluation exists of any TTS (VITS, eSpeak, or zero-shot) on Apatani or any other Tani language.
- Licenses for XTTS, F5, Kokoro and Indic Parler-TTS, and their in-browser sizes, were not verified this session.

---

## Q5. Data collection: tools, workflows, consent and licensing, and community partners

### Takeaway
Apatani is not in Common Voice. Getting it added requires localizing the Common Voice UI on Pontoon (75% per the docs; another Mozilla post says 60%) and collecting CC0 sentences (750, 2,000 or 5,000 depending on band, each under 15 words and reviewed by two people). The payoff is a CC0 dataset that anyone can use.

For faster, purpose-built TTS and ASR data, run a self-hosted campaign: Bhasha Daan's open-source code, or a simple static recording web app. Have partners transcribe in ELAN. Use explicit consent that names the license (CC-BY-4.0, or CC0 for Common Voice) and allows model training and redistribution.

### Cited Findings
- Common Voice new-language requirements:
  - localization of at least 75% (the contributor guide);
  - a Mozilla blog post gives a minimum of 60% (824 strings) on Pontoon, which conflicts with the 75% figure;
  - sentence bands: A = 750, B = 2,000, C = 5,000 sentences;
  - sentences must be CC0 or public domain and under 15 words, and each is accepted after review by two people;
  - new languages are requested via a GitHub issue.

  — [Common Voice FAQ](https://commonvoice.mozilla.org/en/faq); [Common Voice LANGUAGE.md](https://redirect.github.com/common-voice/common-voice/blob/main/docs/LANGUAGE.md); [Mozilla localisation overhaul post](https://www.mozillafoundation.org/en/blog/common-voice-localisation-overhaul/); [Discourse: How to see my language on Common Voice](https://discourse.mozilla.org/t/readme-how-to-see-my-language-on-common-voice/31530)
- The Common Voice API shows per-language `target_sentence_count` values of 750 or 2,000 for recently added languages such as Ladin and Wadiyara Koli. — [Common Voice API](https://commonvoice.mozilla.org/api/v1/languages)
- The Bhasha Daan crowdsourcing codebase is open-sourced so NGOs and startups can run their own data campaigns. (snippet) — [Analytics India Mag on Bhashini](https://analyticsindiamag.com/indias-project-bhashini-breaking-the-language-barrier-with-ai)
- Vaani collected data with signed speaker consent "enabling its open-source distribution without restrictions" and self-reported language labels, a useful precedent for consent wording. — [VAANI paper](https://arxiv.org/html/2603.28714v2)
- Community and institutional context:
  - The Apatani Cultural and Literary Society formed a committee to recommend a writing system.
  - A Tani Language Foundation was founded in 2023 for revival and preservation.
  - Living Tongues runs the Apatani talking dictionary.

  (snippet) — [Endangered Languages Project revitalization page](https://endangeredlanguages.com/node/37564/revitalization_programs); [ELP Apatani samples](https://endangeredlanguages.com/lang/657/samples/11234)
- Existing Tani speech datasets use restrictive licenses. SpeeD-TB Nyishi is CC-BY-NC-SA-4.0 and gated, which limits reuse in derived models and apps. — [HF datasets by speed-tb](https://huggingface.co/api/datasets?author=speed-tb&limit=100)

### Inferences
- **Recommended workflow.**
  1. Settle the orthography with the Apatani Cultural and Literary Society, especially how tone, length and nasality are written.
  2. Build a sentence list of 2,000–5,000 CC0 or CC-BY sentences (community-written plus a public-domain text corpus) and submit Apatani to Common Voice in parallel.
  3. Run a self-hosted browser recorder (MediaRecorder API, 16–48 kHz WAV/FLAC, uploaded to a partner-controlled bucket). Collect two streams:
     - a single-speaker TTS corpus (1–3 h, studio-quiet);
     - a multi-speaker ASR corpus (target 10+ h from 50+ speakers, balanced by gender, age and village).
  4. Transcribe and segment GRN programs and the documentation interviews in ELAN. Use Omnilingual zero-shot or a phone recognizer to pre-segment and pre-label.
  5. Release the data under CC-BY-4.0 or CC0, with community data-governance terms. Consider CARE principles and community review of sensitive cultural content.
- **Partners to approach** (inferred from findings plus background):
  - Living Tongues Institute (talking dictionary clips);
  - the Apatani Cultural and Literary Society and the Tani Language Foundation (orthography, speakers, legitimacy);
  - Rajiv Gandhi University, Doimukh (Arunachal Institute of Tribal Studies / linguistics; unverified);
  - IISc–ARTPARK Vaani (they already run Arunachal collection in Papum Pare);
  - the archive depositors of "A documentation of Tanii (Apatani)";
  - GRN (permission to reuse recordings for training).
- **Licensing hygiene.** GRN audio is copyrighted religious content and needs explicit permission. Talking-dictionary clips need Living Tongues' and the speakers' consent for ML use. Anything derived from MMS or SpeeD-TB stays non-commercial.
- Lig-Aikuma (Android field-recording app with respeaking and translation modes) and Karya (paid crowdsourcing platform used for Indian-language speech data) fit this use but were not verified this session.

### Gaps
- Actual contact details and current activity of Apatani cultural organizations and of Rajiv Gandhi University linguistics staff working on Apatani were not researched.
- GRN's terms for reusing its audio in ML training were not checked.
- Karya's and Lig-Aikuma's current (2026) availability was not verified.

---

## Q6. Most practical end-to-end architecture for a static GitHub Pages Apatani app

### Takeaway
Ship it in phases, all running client-side.
- **Phase 0 (no new data):** dictionary audio playback of recorded clips, plus phone-recognizer and lexicon-based "speak a word" lookup.
- **Phase 1 (about 150 utterances to 3 h from one speaker):** VITS TTS fine-tune exported to ONNX and run with transformers.js or sherpa-onnx WASM (about 40–110 MB).
- **Phase 2 (3–20 h multi-speaker):** a 300M CTC ASR model (Omnilingual-CTC-300M or XLS-R-300M fine-tune, int8 ONNX, about 300 MB, sherpa-onnx WASM or transformers.js WebGPU). A small Whisper fine-tune is the lighter alternative.

Server-only options (Omnilingual 7B zero-shot, MMS-1B adapters) belong in the offline data pipeline, not in the shipped app.

### Cited Findings
- Browser-capable runtimes and model sizes:

  | Model | Runtime | Size |
  |---|---|---|
  | VITS / MMS-TTS | transformers.js | 38 MB q8 / 58 MB fp16 / 114 MB fp32 |
  | MMS VITS voices | sherpa-onnx | about 108 MB archives |
  | Omnilingual CTC-300M | sherpa-onnx (int8) | 292.6 MB archive |
  | Omnilingual CTC-1B | sherpa-onnx (int8) | 786 MB |

  — [Xenova/mms-tts-eng files](https://huggingface.co/api/models/Xenova/mms-tts-eng/tree/main/onnx); [sherpa-onnx tts-models](https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/tts-models); [sherpa-onnx asr-models](https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/asr-models)
- transformers.js supports WebGPU acceleration and q8, fp16 and fp32 dtypes. — [transformers.js README](https://raw.githubusercontent.com/huggingface/transformers.js/main/README.md)
- Server-scale models: Omnilingual `LLM_7B_ZS` needs about 20 GiB VRAM. The MMS-1B base is about 1B parameters and is CC-BY-NC. — [omnilingual-asr README](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/README.md); [fairseq MMS README](https://raw.githubusercontent.com/facebookresearch/fairseq/main/examples/mms/README.md)
- MMS LID-4017 includes Apatani, so it can verify that crowdsourced clips are Apatani rather than Nyishi, Hindi or English. Note that it is CC-BY-NC. — [MMS coverage table](https://dl.fbaipublicfiles.com/mms/misc/language_coverage_mms.html); [fairseq MMS README](https://raw.githubusercontent.com/facebookresearch/fairseq/main/examples/mms/README.md)

### Inferences
- **Concrete stack:**
  - **Hosting:** GitHub Pages serves the app. Models are hosted as a Hugging Face model repo, a user-controlled org such as "apatani-speech", and lazy-loaded and cached in the browser Cache API or OPFS.
  - **TTS:** `pipeline('text-to-speech', 'org/apatani-vits-onnx', {dtype:'q8'})` in transformers.js inside a Web Worker. Text normalization and G2P (tone and length marking) run in plain JS before tokenization.
  - **ASR:** sherpa-onnx WASM with an int8 CTC model plus an optional small n-gram LM, or a keyword-spotter mode for limited vocabulary. Fall back to transformers.js Wav2Vec2 on WebGPU-capable browsers. Use 16 kHz mono capture via an AudioWorklet.
  - **Offline pipeline (Colab or rented GPU):**
    1. Omnilingual 7B ZS and MMS LID-4017 for pseudo-labelling and language filtering.
    2. Human correction in ELAN.
    3. Fine-tuning with `finetune-hf-vits` or Piper (TTS) and with omnilingual-asr or HF Wav2Vec2 recipes (ASR).
    4. ONNX export with Optimum or sherpa-onnx scripts.
- **Expected quality (rough, by analogy, not measured):**
  - VITS from 150 utterances: understandable but with prosody and tone errors.
  - VITS from 2–3 h: natural-sounding single voice.
  - CTC ASR from 3 h single speaker: about 15–25% character or phone error, based on the Na and Persephone precedent.
  - CTC ASR from 10+ h multi-speaker with an LM: CER under 10% is plausible, given Tagin at 2.3% CER from 55 h and Digaro-Mishmi at 4.2% from 2.2 h of Bible-style read speech. Spontaneous speech will be markedly worse.
- **License-clean path:** Omnilingual (Apache-2.0) or XLS-R (Apache-2.0, unverified) for ASR, a Piper or MIT VITS base for TTS, and community data under CC-BY or CC0. Using MMS-derived models (mms-tts-tgj, mms-1b-all adapters, LID-4017) restricts the app to non-commercial use.

### Gaps
- No end-to-end in-browser Apatani prototype exists to benchmark latency or memory on low-end Android phones, which are common in Arunachal.
- GitHub Pages and Hugging Face CDN bandwidth and caching behavior for 300 MB models on mobile networks in Arunachal Pradesh was not assessed.
