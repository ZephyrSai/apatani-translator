# Apatani in open comparative lexical databases

Research date: 2026-12-14. Language: Apatani, ISO 639-3 `apt`, Glottocode `apat1240`.

The question: do the open comparative databases hold Apatani words that could fill gaps in the translator's two dictionaries? The translator already uses Tanw Aguñ (ALDC, CC BY 4.0, Modified Roman Script, `js/data/lexicon.js`) and the Dictionary of the Apatani Language (Bouchery 2009, `js/data/dal.js`). This note also records the licence of each database.

Extracted CSVs (columns `form, english, source_db, original_source, notes`, plus extra columns) are in
`(local scratch folder)/dl/<db>/apt.csv`. The scratchpad is temporary, so copy anything you want to keep.
The parsing scripts are in `(local scratch folder)/scripts/`. All downloads were parsed with `python3 -I` and nothing from the downloads was executed.

## Bottom line

* **STEDT is the only database with a substantial amount of Apatani**: 5,289 records (about 4,300 distinct forms, 3,277 distinct English glosses). The data is Jackson Sun's 1993 retranscription of two older sources, Simon 1972 and Abraham 1985, plus 63 tone-marked forms from Weidert 1987.
  * Roughly 300 to 780 of its English glosses match nothing in either of your dictionaries. This is an approximate string match and the true gap count is lower. Examples: *comet* gjo-pu, *rheum* miʔ-ǰu, *foreleg* laʔ-pi, *little finger* là-či ha-ña, *rejoice* hém-pjo.
  * Three problems stand in the way of using it:
    1. **Licence unclear**: there is no open licence on the data.
    2. **Different transcription**: it uses Sun's IPA-style notation, not MRS.
    3. **Old material**: the sources date from the 1970s and 1980s.
* **Every other database is small** (1 to 150 Apatani items), mostly basic vocabulary or numerals that your dictionaries already cover. Most of it ultimately derives from the same Sun/STEDT data:
  * ASJP's list was recoded from Sun's Simon-based forms.
  * PanLex holds only ASJP plus 10 numerals and a few odd items.
  * Peiros 2004 mostly copies Sun's Abraham-based forms.
  * DiACL's 19 colour terms are a STEDT subset.
* **Genuinely independent small sets with an open licence (CC BY 4.0)**: Chan's numerals (40 items, contributor Nending Ommo) and Mamta Kumari's SAND numerals (122 items) plus her "special numerals" set (66 values and 68 short sentences). The sentences are useful because they show numeral and classifier fusion (*ŋɘkɘ ʧiɹu ɹuɲe do* 'I have three bags').
* **Wiktionary** (57 lemmas, CC BY-SA) adds no new meanings, and about 11 of its spellings match no headword in either dictionary.
* **Tanilogy/language-dataset** on GitHub has 150 Apatani example sentences (Hari village) in near-MRS spelling, but it has **no licence**.

## Results by database

### 1. PanLex (`apt-000`, `apt-001`)

* **Access.** The API at `api.panlex.org` is gone (NXDOMAIN), and so is `db.panlex.org`. `vocab.panlex.org/apt-000` now returns only the language index, and the PanLinx browser redirects to its start page. I used the Hugging Face mirror of the **2024-03-01 PanLex dump** (`cointegrated/panlex-meanings`, file `data/apt.tsv`). English was joined through the HF datasets-server filter on the `eng` config.
* **Count.** 49 rows, 48 expressions. 45 are lexical items, and 44 of those have English translations in PanLex. The remaining rows are 3 language names: *Apatani*, *tanii*, and *अप तानी*. Breakdown:
  * 33 rows from ASJP plus 2 ASJP-style pronouns (*No* 'I', *no* 'you').
  * 10 numerals.
  * 1 isolated item, *ruhi* 'earwax'.
  * 3 language names.
* **Original sources.** These cannot be confirmed because the API that exposes source per meaning is offline. The inferred attribution:
  * The ASJP block (meanings 20033915–20034004) is identical to ASJP's list, including ASJPcode.
  * The numerals block (meanings 37566315–37566324: kã, nĩ, hĩ, pe, ngo, xrjɯ, kan, pryɯʔ-nyi, kíwa, lya) matches Sun 1993 "Apatani S" (Simon-based) numerals in STEDT, presumably through a numerals compilation.
  * PanLex's source list *names* candidate Apatani sources that were **never imported**:
    * "An Introduction to Apatani" (Simon 2014), registered as `eng-apt:Simon`, `apt-eng:Simon` and `eng-apt:SimonD`, with estimated 12,000, 4,000 and 9,000 denotations.
    * The Apatani–English–Hindi dictionary (Abraham 1987, `apt-eng-hin:Abraham`).
* **Licence.** The terms are contradictory:
  * In March 2024 (Wayback), the licence page said PanLex "provides CSV and JSON snapshots of the PanLex Database … under the CC0 1.0 Universal License". The HF mirror says "CC0 1.0 Universal License, as explained in https://panlex.org/license".
  * The **live page now** (and the 2017 and Sept 2026 versions) says "under the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License".
  * In practice this does not matter: almost all of the content is ASJP, which you can take from ASJP under CC BY.
* **Transcription.** Mixed. ASJPcode for the ASJP block. Sun-style IPA for the numerals (x, ɯ, ʔ, tilde = nasal).
* **Samples:**

  | form | english |
  |---|---|
  | my~u | person |
  | ta* | drink |
  | ngo | five |
  | nĩ | two |
  | pe | four |
  | anu | leaf |
  | ami7 | eye |
  | xrjɯ | six |

* **Unreliable.**
  * *ayo* 'night' has no English in PanLex; I filled it from ASJP.
  * *ruhi* 'earwax' has no identifiable source.
  * ASJPcode is not usable as a spelling (see ASJP).
* **What it adds.** Nothing beyond ASJP and STEDT.

### 2. ASJP v21 (lexibank/asjp CLDF; asjp.clld.org)

* **Count.** 35 forms for 33 concepts. All have English glosses.
* **Licence.** "The ASJP Database edited by Wichmann, Søren & Brown, Cecil H. & Holman, Eric W. & Dryer, Matthew S. & Ran, Qibin is licensed under a Creative Commons Attribution 4.0 International License." The CLDF metadata says `"license": "CC-BY-4.0"`.
* **Original source.** "Compiled by André Müller", with no bibliographic source given on the ASJP page. The forms are clearly a recoding of Sun 1993's "Apatani S" (Simon 1972) forms as found in STEDT: ar-mrjã → *armry~a\**, ta-kɯr → *takur*, mju → *my~u*, len-da → *lenda*, sɯ → *su*.
* **Transcription.** ASJPcode, which is lossy:
  * `7` = ʔ, `N` = ŋ, `5` = ɲ, `y` = j.
  * `~` palatalises the preceding consonant.
  * `*` nasalises the preceding vowel.
  * ɯ is collapsed to `u`.
* **Samples:**

  | form | english |
  |---|---|
  | takur | star |
  | yasi | water |
  | armry~a* | name |
  | ayi | blood |
  | Nui | fish |
  | ta | hear |
  | ami7 | eye |
  | yaru | ear |

* **Unreliable.** The coding is lossy: ɯ becomes u (so *su* 'die' stands for sɯ) and tones are dropped. *aly~o* appears for both 'skin' and 'tongue', but that reflects Simon's a-ljo for both, not an ASJP error.
* **What it adds.** No new meanings (0 of 33 glosses missing from your dictionaries).

### 3. STEDT (Sino-Tibetan Etymological Dictionary and Thesaurus)

* **Access.** `stedt.berkeley.edu` now redirects to `stedt.johnblowe.com` and `stedtdb.johnblowe.com` (the legacy rootcanal search).
  * The data is republished as TSV at **github.com/larc-iu/stedt** (`data/languages.tsv`, `data/sources/<srcabbr>/wordlist.tsv`), with a preview site at larc-iu.github.io/stedt.
  * I extracted every `wordlist.tsv` row whose `lgid` is an Apatani lect (`iso = apt`).
* **Count.** 5,289 records:

  | lect | count | origin |
  |---|---|---|
  | Apatani A (lgid 285) | 2,488 | from `JS-Tani`; Sun's retranscription of Abraham 1985 |
  | Apatani S (lgid 286) | 2,422 | from `JS-Tani`; Sun's retranscription of Simon 1972 |
  | Apatani S (lgid 287) | 316 | from `JS-HCST`; same Simon data |
  | Ap (lgid 283) | 63 | from `AW-TBT`; Weidert 1987 |

  * That is 5,061 distinct form–gloss pairs and 3,277 distinct English glosses. 2,264 records are tagged to etyma.
  * The live legacy search for `lg=Apatani` reports **5,283 records** (JS-Tani 4,908, JS-HCST 315, AW-TBT 60), which agrees with the TSV to within 6 records.
* **Original sources:**
  * Sun, Jackson T.-S. 1993. *Tani synonym sets* (unpublished ms. contributed to STEDT; `JS-Tani`).
  * Sun 1993. *A historical-comparative study of the Tani (Mirish) branch in Tibeto-Burman*, PhD thesis, UC Berkeley (`JS-HCST`).
  * Underlying those: Simon, I. M. 1972. *An Introduction to Apatani* (Shillong). Abraham, P. T. 1985. *Apatani grammar* (Mysore: CIIL).
  * Weidert, A. 1987. *Tibeto-Burman tonology* (Benjamins).
  * STEDT's own `ABR1985` and `IMS-Apatani` folders are reference-only, with no wordlists. The Abraham and Simon data reach STEDT **only through Sun**.
* **Licence.** There is no open licence on the data:
  * The larc-iu "About" page says: "STEDT v1.0 was released for public use; the licensing terms for this republication are being finalized."
  * The repository has no LICENSE file (GitHub reports `license: null`).
  * The 2016 STEDT release note promised "*all* materials will be released for free download under a generous license", but I found no such licence.
  * Only the software (`stedt-project/sss`) is GPL-3.0.
  * The underlying sources are copyrighted publications.
  * **Treat the data as "public use, licence pending" and ask the maintainers before republishing it in an app.**
* **Transcription.** Sun's IPA-based Tani notation:
  * Vowels: ɯ (= MRS `w`); tilde = nasal vowel (MRS final `ñ`).
  * Consonants: ǰ = dʒ/ɟ (MRS `j`), č = tʃ (MRS `c`), ñ = ɲ, ŋ (MRS `q`/`ñ`), x, kʰ, ʔ.
  * Tone: acute and grave accents mark tone in the Abraham-based lect.
  * Hyphens mark syllable breaks, `|` is STEDT's morpheme cut, and `*` marks a probable loan.
  * Weidert's forms use superscript tone numbers (¹a◦²lo).
* **Samples:**

  | form | english | lect |
  |---|---|---|
  | (pɯ-ne) pɯ-so sa-di | seedling | S |
  | a-bú | unbroken bamboo | A |
  | lɯ-gru | side of foot | A |
  | kor-mo | seed | S |
  | sɯ-gàŋ | stream | A |
  | nɯm-pa | why | A |
  | à-ma | feed engaged laborer | A |
  | ¹a◦²lo (²) | bone | Weidert |

* **Unreliable or needs cleaning:**
  * 12 forms carry editorial words (*sɯ rhyme!*).
  * 3 contain derivations (*a-iʔ < \*a-hiʔ*, *mju < /mi-ju/*).
  * 7 contain question marks; 7 contain `~` alternations; 260 contain parentheses (mostly Weidert tone notes).
  * 28 are marked `*` as loans.
  * At least one gloss and form are swapped (form *report*, gloss *sor*, rn 159096).
  * 733 glosses appear in both lects A and S, which gives you dialect or recording variants rather than duplicates.
* **What it adds.** This is the only real gap-filler. With a lenient match against both dictionaries' English glosses, about 780 STEDT glosses have no match, and about 294 contain no content word found anywhere in either dictionary.
  * Spot checks show both real gaps (comet, rheum, foreleg, little finger, rejoice, wooden cage) and false gaps from wording or spelling (loin cloth = DAL *yari* "loin-belt"; chili vs chilli).
  * Lists: `(local scratch folder)/gaps/gaps_stedt.csv`.

### 4. Lexibank / CLDF datasets with `apat1240`

How the datasets were found: `gh search code apat1240`, then a scan of every `cldf/languages.csv` in the **lexibank** (184 repos), **cldf-datasets** (82), **numeralbank** (10) and **intercontinental-dictionary-series** (11) orgs.

**4a. lexibank/peirosst (Peiros 2004, StarLing "sintib", language "Apatari")**
* **Count.** 108 forms, 101 English concepts (Starostin 110-item list).
* **Licence.** "This dataset is licensed under a CC-BY-NC-4.0 license" (non-commercial).
* **Original source.** Peiros 2004, which gives no Apatani source. 64 of 108 forms match Sun's "Apatani A" (Abraham-based) in STEDT, 51 of them exactly including tone accents, so this is essentially Sun via StarLing.
* **Transcription.** StarLing IPA-like: accents = tone, ń = ɲ, ʒ, ɨ, `=` = morpheme boundary.
* **Samples:**

  | form | english |
  |---|---|
  | níti | new |
  | àlí | seed |
  | ahi, ayi | heavy |
  | yapiŋ | nose |
  | lenda | road |
  | táńó | small |
  | ʒántu | fat (n.) |
  | amì | eye |

* **What it adds.** Nothing new: only 1 gloss (*thou*) is missing from your dictionaries.

**4b. lexibank/zhangst (Zhang et al. 2019, Nature)**
* **Count.** 82 rows. **These are not Apatani words.** Each "form" is a Proto-Tibeto-Burman/STEDT root label naming the cognate set that the Apatani word falls into (e.g. \*mey 'ash', \*s-hywəy-t 'blood'). The same is true for every language in that dataset.
* **Licence.** CC BY 4.0.
* **Samples (labels only):**

  | form | english |
  |---|---|
  | \*doŋ | rain |
  | \*r-may ⪤ \*m-ray | tail |
  | \*kaŋ | see |
  | \*mi | woman |
  | \*r/s-mwəy | sleep |
  | \*si(ŋ/k) | tree |
  | \*s-nya-k ⪤ \*hyak | flesh |
  | \*mey | ash |

* **Use.** Do not import.

**4c. lexibank/diacl (DiACL, Carling ed. 2017)**
* **Count.** 19 colour-term rows (14 meanings).
* **Licence.** CC BY 4.0.
* **Original source.** DiACL source 3291 = STEDT; 18 of 19 forms are found verbatim in STEDT's Apatani data.
* **Transcription.** STEDT IPA.
* **Samples:**

  | form | english |
  |---|---|
  | la-čaŋ | red |
  | ǰi-ǰi | blue |
  | sà-lji | green |
  | pi-laŋ | yellow |
  | pu-lu | white |
  | ta-mu-ta-ju-nɯ | brown |
  | ma-laŋ | rust (filed under RED) |
  | ta-laŋ | rat (filed under RED) |

* **Unreliable.** *rust*, *soil*, *rat* and *light* are filed under colour concepts. Their STEDT glosses are things like "rat (species)" and "soil (red~)".
* **What it adds.** Nothing.

**4d. numeralbank/numerals (Chan, *Numeral Systems of the World's Languages*, curated)**
* **Count.** 40 numerals (1–20, decades, 100, 1000, 2000 …).
* **Licence.** CC BY 4.0.
* **Original source.** Chan's Apatani page, data from "Mr. Nending Ommo, Assistant Professor … Rang-Frah Government College", 2009 and 2013. This is independent of Sun.
* **Transcription.** IPA with geminates, ː for length, and tone accents.
* **Samples:**

  | form | english |
  |---|---|
  | koːŋ | 1 |
  | aɲɲè | 2 |
  | hiŋŋe | 3 |
  | pɯʎʎe | 4 |
  | jaŋŋo | 5 |
  | xɯːe | 6 |
  | aʎʎã́ | 10 |
  | d͡ʒarre | 1000 |

* **What it adds.** Higher and compound numerals, e.g. ɲixxã́ hellà koá '29'.

**4e. numeralbank/sand (Mamta Kumari, South Asian Numerals Database)**
* **Count.** 122 numerals (1–100 and thousands).
* **Licence.** CC BY 4.0.
* **Original source.** Mamta Kumari's unpublished fieldwork, 2023 (`FW2023`).
* **Transcription.** IPA (ɘ, ɪ, χ, ɹ).
* **Samples:**

  | form | english |
  |---|---|
  | aku | one |
  | ani | two |
  | hiŋɪ | three |
  | pɘlɪ | four |
  | aliaŋi | ten |
  | laŋɪ | hundred |
  | aliaŋhɘe | sixty |
  | ʤa-nɪ | two thousand |

* **What it adds.** Compound numerals (*aliaŋoi-la-piɲɪ* 'fifty-eight'). These are compositional, so they are a pattern check rather than new words.

**4f. cldf-datasets/mamtasouthasia (CrossGram, "Special numerals in South Asian languages")**
* **Count.** 66 values (cardinals, ordinals, fractions, multiplicatives) and 68 example phrases or sentences with English translations, 134 rows in all.
* **Licence.** CC BY 4.0.
* **Original source.** Mamta Kumari, the same fieldwork as SAND.
* **Transcription.** IPA-ish, without morpheme glosses.
* **Samples:**

  | form | english |
  |---|---|
  | milobo ako | one boy |
  | sɘbin doŋoi | five sheep |
  | ŋɘkɘ baɹo ako do | I have one brother. |
  | ŋɘkɘ ʧiɹu ɹuɲe do | I have three bags. |
  | kapioʤa-pa | first |
  | ŋo momi ɹo-nɪ kapato | I met him twice. |
  | muʤa ʤa-ni | two pairs of socks |
  | hime kone kontɘ | There is only one child. |

* **What it adds.** Numeral-classifier fusion, ordinals (-nɘpa), fractions and multiplicatives (ɹo-), useful for translating counted nouns. The forms disagree among themselves (aku/ako, ani/anɪ/aɲe), which probably reflects the classifier system and transcription noise.

**4g. cldf-datasets/imtvault (IMTVault)**
* **Count.** 1 interlinear example: *aki atu* 'dog small' = 'the small dog'.
* **Licence.** CC BY 4.0.
* **Original source.** A WALS Online example (Dryer & Haspelmath eds., v2020.4, CC BY 4.0), harvested into IMTVault.

**Datasets checked with no Apatani forms:**
* lexibank/sagartst: Tani is represented only by Bokar.
* lexibank/suntb: Bokar Lhoba only.
* lexibank/lexibank-analysed: no Apatani.
* IDS: no Apatani.
* lexibank/northeuralex: no Apatani.
* lexibank/wold: no Apatani.
* lexibank/marrisonnaga: no Apatani.
* WALS, PHOIBLE, Grambank, wacl, dryerorder, elcat, dplacetrees and glottolog-cldf list `apat1240` but hold structural or metadata values only, no words.
* **lexibank/suntani does not exist.** Sun 1993's Tani data is available only through STEDT (`JS-Tani`, `JS-HCST`).

### 5. Wiktionary (Category:Apatani lemmas)

* **Access.** I used the MediaWiki API (categorymembers, then page wikitext) and parsed the `==Apatani==` sections. kaikki.org has **no Apatani page**: its per-language index only lists languages with roughly 500 or more senses.
* **Count.** 57 lemmas, each with one English definition: 47 nouns, 9 numerals, 1 verb. Pages were edited between 2023-06-10 and 2026-12-13.
* **Licence.** Wiktionary text is CC BY-SA 4.0 (older contributions also GFDL), under the standard Wikimedia terms; I did not re-fetch these. Share-alike applies to anything derived from it.
* **Original sources.** 18 entries cite "P. T. Abraham, Apatani-English-Hindi Dictionary (1987)". *yasi* cites Simon 1973, Tasso Sai 1983, Abraham 1985 and Sun. **38 entries cite nothing.**
* **Transcription.** Editors' Roman spelling: ü = ɨ (MRS `w`), ng/ny for ŋ/ɲ, accents for tone. It is not consistently MRS.
* **Samples:**

  | form | english |
  |---|---|
  | müdó | rain |
  | àkì | dog |
  | pülyi | four |
  | yapung | sky |
  | nyácu | lip |
  | údè | house |
  | pahing | liver |
  | yasi | water |

* **Unreliable.**
  * About 11 forms match no headword in either dictionary even after simple respelling (ü→w, ng→ñ): *alyang* 'ten', *byeyung* 'tomato', *dànyi* 'sun', *hijing* 'blood', *hünü* 'cow', *kohahe* 'nine', *nyácu* 'lip', *nyángkü* 'bow', *nyímo* 'face', *pülyi* 'four', *yango* 'five'.
  * *tányo* 'two' is suspicious.
  * Treat these as variant spellings to verify.
* **What it adds.** 0 new meanings.

### 6. Tanilogy/language-dataset (GitHub, found while searching; not a comparative database)

* **Count.** 150 unique Apatani example sentences or phrases (146 with English), Hari village, collected in 2016.
* **Licence.** **None.** GitHub reports `license: null`, which means all rights reserved by default.
* **Transcription.** Very close to MRS (*Qo* = ŋo 'I', *w* = ɨ, *ñ*, *x*), with the target morpheme in [brackets].
* **Samples:**

  | form | english |
  |---|---|
  | [Qo] apiñ dwdu | I am eating food |
  | [No] nw mwdu? | What are you doing? |
  | Mw[to] | Do |
  | Ala ho nw [bww]du? | What are you holding in your hand? |
  | Qo more [iñ]ci | I will go to the jungle |
  | Aki yo-alaa [fa]dodo | Dog is licking the meat soup |
  | Swmi [atu]ya nyima ha? | Isn't there something smaller than this? |
  | Itanagar [ho] | At Itanagar |

* **What it adds.** These are good sentence-level test cases, but you need permission to use them.

### 7. Glottolog references for apat1240 (25 references)

None of them points to an open, machine-readable wordlist. Leads:

* **Post & Tage 2013**, "Apatani phonology and lexicon, with a special focus on tone", *Himalayan Linguistics* 12(1), doi:10.5070/H912123715. It is open access, and OpenAlex reports the licence as **CC BY-NC-ND**. It is a PDF with a lexicon, not a database, and I did not extract it.
* **Abraham 1987**, *Apatani–English–Hindi dictionary* (CIIL), was formerly on anukriti.net. The domain no longer resolves; Wayback has the pages, but they are **scanned GIF images**, not text, and CIIL copyright applies.
* **Simon 1972** and **Abraham 1985** are reachable only through STEDT, via Sun.

### 8. Concepticon "Tani" lists

There is no Tani-specific conceptlist. The closest are Sun-1991-1004, Sagart-2019-250 and Zhang-2019-308. Conceptlists hold glosses only, never Apatani forms, so this is a dead end.

## Dead ends

* PanLex: the API (`api.panlex.org`), the bulk-dump host (`db.panlex.org`), per-language vocab pages and PanLinx are all dead. The only route was the HF mirror of the 2024 dump, and source attribution per meaning could not be retrieved.
* PanLex lists Simon 2014 and Abraham 1987 as Apatani sources, but neither was ever imported.
* lexibank/suntani does not exist. lexibank/sagartst and lexibank/suntb have no Apatani.
* lexibank/zhangst contains cognate-set labels, not words.
* kaikki.org has no Apatani page.
* IDS, NorthEuraLex and WOLD have no Apatani. Concepticon has no forms.
* `gh search code apat1240` mostly finds typology files (WALS, PHOIBLE, Grambank copies). The CLDF wordlists were found by scanning the organisations' `languages.csv` files directly.

## Summary table

| database | Apatani forms (with English) | licence | original source | CSV |
|---|---|---|---|---|
| STEDT (larc-iu/stedt TSV) | 5,289 records (about 4,300 distinct forms, 3,277 glosses) | none stated ("licensing terms … being finalized"); software GPL-3.0 | Sun 1993 (retranscribing Simon 1972 and Abraham 1985); Weidert 1987 | dl/stedt/apt.csv |
| Wiktionary | 57 | CC BY-SA 4.0 | Abraham 1987 (18 entries); 38 unsourced | dl/wiktionary/apt.csv |
| PanLex (2024-03-01 dump via HF) | 48 expressions, 44 with English | CC0 for the 2024 snapshot; live page now CC BY-NC-SA 4.0 | ASJP; unidentified numerals source (Sun-like); language names | dl/panlex/apt.csv |
| ASJP v21 | 35 | CC BY 4.0 | André Müller, recoded from Sun/Simon forms | dl/asjp/apt.csv |
| lexibank/peirosst | 108 | CC BY-NC 4.0 | Peiros 2004, StarLing (≈ Sun's Abraham-based forms) | dl/peirosst/apt.csv |
| lexibank/zhangst | 82 (not words: PTB cognate labels) | CC BY 4.0 | Zhang et al. 2019 / STEDT | dl/zhangst/apt.csv |
| lexibank/diacl | 19 | CC BY 4.0 | STEDT | dl/diacl/apt.csv |
| numeralbank/numerals (Chan) | 40 | CC BY 4.0 | Nending Ommo 2009/2013 | dl/chan_numerals/apt.csv |
| numeralbank/sand | 122 | CC BY 4.0 | Mamta Kumari fieldwork 2023 | dl/sand/apt.csv |
| cldf-datasets/mamtasouthasia | 66 values + 68 sentences | CC BY 4.0 | Mamta Kumari fieldwork | dl/mamtasouthasia/apt.csv |
| IMTVault | 1 sentence | CC BY 4.0 | WALS Online example | dl/imtvault/apt.csv |
| Tanilogy/language-dataset | 150 sentences | none | unattributed, Hari village | dl/tanilogy/apt.csv |
| lexibank/suntani, sagartst, suntb, IDS, NorthEuraLex, WOLD, Concepticon, kaikki | 0 | — | — | — |

All CSV paths are relative to `(local scratch folder)/`. The gap lists, which are approximate, are in `(local scratch folder)/gaps/`.
