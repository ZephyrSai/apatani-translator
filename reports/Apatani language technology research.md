# Keep the shell, rebuild the Apatani core

The existing app is worth saving as a shell but not as a translator. Its interface, storage, orthography display and numeral engine are worth keeping. Most of the Apatani forms it uses also check out against Post & Kanno (2013) and Bouchery's *Dictionary of the Apatani Language* (DAL, 2009) once the spelling is decoded: pronouns, the case markers *mi/ho/hokw/ka/kii*, the posture existentials *da/du/do/zima*, numerals and classifiers. The sentence engine is not sound. A hand-written table of 340 English→Apatani pairs takes priority over the lexicon and brings in 58 unattested forms and about 38 with the wrong meaning. Four grammar rules are refuted by the literature, tense ignores Apatani's person-sensitive suffixes, and English words leak silently into output that the code labels "Verified". The lexicon is genuine: 2,407 of its 2,489 entries come from the CC BY 4.0 *Tanw Aguñ* dictionary. The README credits a different source, though, so the licence breach should be fixed first. The research supports the coordinator's overall direction, with three corrections:

- **The LLM's job.** It should mainly turn English into structured clauses, not write Apatani. Translations built by feeding dictionary entries to an LLM tend to be almost right but ungrammatical.
- **Recording concatenation.** The native speaker's recordings include many one-syllable suffix strings, so roots and suffixes can be stitched together to voice inflected words. That is a good stopgap, but each clip carries isolated-word tone, length and boundary sounds, so natural sentences still need a voice trained on read sentences.
- **The missing ingredient.** What is missing is data rather than code: a few hundred checked parallel sentences and a held-out test set. In the most careful study, 400 extra sentences added 10–12 chrF++ points.

Expectations must stay modest. With 60,000 parallel sentences, the best English→Nyishi system (Nyishi is a sister Tani language) still reached only chrF 34 ([WMT 2025](https://aclanthology.org/2025.wmt-1.29)). Apatani has about 44,815 speakers ([Wikipedia](https://en.wikipedia.org/wiki/Apatani_language)) and no parallel corpus that can be shared openly.

## Simple sentences work, but a 340-pair override table breaks the rest

The translator handles one pattern well: pronoun subject, time adverb, object, verb. "I eat rice today." becomes *Qo siilo apiñ dwdu.* (local audit, 2026-12-13). That matches DAL's word order and its first-person present suffix *-du* ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)). Every test sentence outside that pattern failed, and in each case the grammar literature explains why.

| English input | App output (local audit, 2026-12-13) | What the sources require |
|---|---|---|
| We should protect our forests. | Qunuka qunu should protect more. | *should* and *protect* leak through. *more* really is Apatani for 'forest', but the possessor *qunuka* is cut off from it. Apatani has an attested 'should' form, *tɨ́kà* (*íŋé tɨ́kà* 'You should go') ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)) |
| The children are playing in the field. | Children ají ho xelido. | *children* leaks even though the lexicon has entries glossed 'child', because nothing reduces English words to their base form. DAL marks plurals with a separate word after the noun, *atan* (*Hime atan mi mitai persa bito* 'Give each child a sweet') ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| The woman who sells vegetables is my aunt. | Zimw hu qiika hamañ is aunt pyudo. | Relative *who* is rendered as the question word *hu*. In DAL, a relative clause is the head noun followed by a verb ending in *-niin* (*Ngiika aki kapaniin hii pulumane* 'The dog that I saw was not white'). *is* and *aunt* leak through ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| When did you arrive? | Áa niida noto? | *niida* asks 'when' about the future; the past-tense question word is *niido* (*Mo niido ane?* 'When did he/she come?'). Second- and third-person past tense is *-ne*, not first-person *-to*. Question words stay where the answer would go ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| If it rains, we will stay at home. | Koda it mwdó qunu neñbu ho dùuci. | *koda* 'if' ends the conditional clause rather than starting it (*Tapu atii koda, …*). *it* leaks. *-ci* is documented as a first-person-singular future, and no source describes it with plural 'we' ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)) |
| Please give me some water. | Qiimi some yasi ice bipe. | *some* leaks. DAL puts the object (marked *mi*) before the recipient: *Siika pen mi ngiimi bipe* 'Please give me this pen' ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |

The root cause is architectural, not just missing vocabulary. **The translator checks 340 hand-written "CORE" pairs before the lexicon. 58 of their Apatani forms appear nowhere in the lexicon, and about 38 match a lexicon entry with a different meaning** (local audit, 2026-12-13):

- *far* → ado, glossed 'stalk of a herbaceous plant';
- *time* → alo, glossed 'day | salt';
- *weather* → mwdó, glossed 'rain'.

Other CORE forms strip out exactly the features Apatani uses to tell words apart. They write *eye* as ami where the lexicon has ami', *hand* as ala for ala', *hair* as dimmu for dimu, *flower* as apu for appú, and *leaf* as yanìi for yanw (local audit, 2026-12-13). Post & Kanno showed that dropping glottal stop and vowel length is how older descriptions came to confuse **ˀàmíʔ 'eye', ˀáamì 'cat' and ˀámì 'tail'** ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)), so a hand-typed "ami" is a real error, not a harmless simplification.

Not every mismatch is the CORE table's fault. The official alphabet page illustrates the letter z with "Zatu 'knife'" ([alphabets.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md)), while the same project's dictionary entry is za'tu (local audit, 2026-12-13). Spelling therefore has to be normalized from the dictionary data, not from anyone's memory.

The labels make it worse. The code marks the "My name is…" template, which relies on a copula *la* that the literature refutes, as a "Verified Intro Template", and marks "Helo kupe." as a "Verified Greeting" (`js/translator.js`). The README promises "Apatani-accurate speech" from a formant synthesizer that nothing in the project has tested against native speech (`README.md`). Unknown English words pass through without any flag in the main output (local audit, 2026-12-13). The app has no Apatani→English direction and no speech-to-text.

**Provenance is the most urgent problem.** 2,407 of the 2,489 lexicon entries are a subset of the *Tanw Aguñ* audio dictionary (local audit, 2026-12-13). That dictionary is credited to Tage Kanno and Hage Yaapa for the Apatani Language Development Committee (ALDC), 2015, and is released under CC BY 4.0 ([language.apatani.org](http://language.apatani.org/)). The README instead credits the Living Tongues/Swarthmore Talking Dictionary, whose entry pages reserve all rights to the Apatani community and forbid redistribution without permission ([Talking Dictionary](https://talkingdictionary.swarthmore.edu/apatani/?entry=448)). So the CC BY attribution requirement goes unmet, and the README also implies that a restricted resource is being redistributed.

The other 82 entries have no source and mix spelling systems (local audit, 2026-12-13). Some are real words in a different spelling:

- *biifo* 'yesterday' is DAL's *biilyo* with the ALDC letter f (= ly) swapped in;
- *paya paco* is DAL's *paya-pacho* 'thank you';
- *mòka* 'his' carries a low-tone mark, but Post & Kanno give a high tone (*móokà*).

Another is mislabelled: *da*, glossed as a copula, is actually the existential for a standing referent ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)).

## The literature confirms the vocabulary but refutes four grammar rules

Three independent bodies of evidence describe Apatani:

- **Post & Kanno (2013):** a peer-reviewed study of the Bulla dialect with a lexicon of about 1,000 tone-marked entries.
- **DAL:** 713 pages, with hundreds of entries for grammatical morphemes, each with example sentences.
- **Grambank and WALS:** typological codings of P. T. Abraham's 1985 grammar.

They agree on the basics ([WALS](https://wals.info/languoid/lect/wals_code_apt); [Grambank](https://grambank.clld.org/languages/apat1240)):

- the word order is subject–object–verb, with postpositions;
- adjectives and numeral–classifier compounds follow the noun, and possessors precede it;
- question words stay where the answer would go, and yes/no questions end in a particle;
- negation is a verb suffix *-ma* placed before the tense suffix, and prohibition ("don't…") has its own form;
- verbs do not agree with their subject, and there is no inclusive/exclusive "we" distinction.

Measured against that baseline, most of the app's word forms are confirmed once decoded ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)):

- pronouns *qo, no, mò, qunu, molu* and possessives *qiika, niika*;
- case markers *mi* (object), *ho* (location), *hokw* (from), *ka* (genitive) and *kii* (possessive);
- question particles *ha* and *lo*;
- negative *-ma*, prohibitive *-yo* and "let's" *-sa*;
- the posture existentials *da/du/do* and the negative existential *zima*;
- numerals 1–8 and 10, and all eleven classifiers the app uses.

The errors cluster in the grammar engine:

| App form | App's meaning | Verdict | Attested form |
|---|---|---|---|
| -byo | 'want to' | **Refuted** | -nan (*Molu apin diinando* 'They want to eat'). *byo* is an assertive particle ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)) |
| la | copula 'is' | **Refuted** | The linking verb is sii (past tii), or there is no verb at all (*Si ngiika ude* 'This is my house'). *la* means 'and', 'that', or 'then' ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| lo | 'with' (company) | **Refuted** | *lo* means 'with' a tool, or 'by' in passives. 'With' a person is GEN + *agin ho* (*Tara ngiika agin ho dukindo*) ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| Helo kupe | 'sorry' | **Refuted** | *Ngiimi helo pe!* 'Please forgive me!' or *Heruyo!* 'I'm sorry' ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| koha | 'nine' | **Spelling variant** | *koha* is the ALDC/*Tanw Aguñ* spelling (num. 'nine'); P&K and DAL write kòáa / koa ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [Omniglot](https://omniglot.com/language/numbers/apatani.htm)). Keep *koha* in ALDC output and accept *koa* on input |
| nwmopa | 'why' | Mis-spelled | Bulla dialect nɨ́mpà / niimpa; Hija nɨmop; Hong nɨtepa ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)) |
| ciñ du | 'can' | Partly right | It means 'knows how to'. General 'can' is V-*la-ken-do* (*Ngo miilakendo* 'I can do it') ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| hela | 'and' | Partly right | Used in numerals and for 'and then' between verbs. Nouns are joined with *la* or *nyi* ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |
| Arò aya | 'good morning' | Not traditional | DAL calls it a recent calque coined by Christian preachers. Traditional greetings are questions such as 'Where are you going?' ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)) |

**The largest systematic error is that tense ignores person.** Apatani tense–aspect suffixes follow a "conjunct" pattern that depends on who the subject is ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)):

- **Past:** *-to* (or *-te* for remote places) for first-person singular; *-ne* for second and third persons.
- **Future:** *-chi* on one-syllable roots and *-talyi* on longer roots for first-person singular; *-kin-do* / *-ken-do* for second and third persons.
- **Any person:** *-lyi* means 'going to'.
- **Present:** P&K call *-dùu* habitual and mainly first-person; they call *-dó* factual and rare in first-person statements.

An engine that applies *-to* and *-ci* to every subject produces errors like the "When did you arrive?" output above.

The generator needs several rules that the app lacks entirely:

- **Posture and animacy.** The existential has to be chosen by the referent's posture: *da* standing or legged, *du* sitting or animate, *do* lying or inanimate. Possession is built as "X-*kii* Y *du/do*" ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)).
- **The nasal ñ at suffix boundaries.** It becomes *n* before coronal stops (*táñ-dó* > *tándó*), drops before sonorants (*táñ-má* > *támá*), and turns into *ŋ* between vowels ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)).
- **Clause linking.** Clauses are joined with *-la/lala* or *hela* ('and then'), *-lyi ho* ('while'), clause-final *koda* ('if') and *-pà* ('in order to') ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)).

Three points are still unresolved and need native-speaker judgment:

- Grambank codes Abraham as having ergative agent marking, but neither P&K nor DAL shows such a marker in active clauses.
- Grambank codes relative clauses as preceding the noun, but DAL's examples put the head noun first.
- Grambank codes a complementizer ('that') before the clause, but DAL's *la* comes after it ([Grambank](https://grambank.clld.org/languages/apat1240)).

Dialect also matters. P&K describe Bulla, DAL notes Bulla, Hari and Hija variants, and words like 'why' differ across villages.

### Two spellings coexist, and the app's tone marks follow neither

The app's letters (w = ɨ, v = ə, q = ŋ, z = ɲ, f = ʎ, x = x, ñ for nasalization, ' for glottal stop) are the official Apatani Alphabet, a modified Roman script. Its history ([ziminziro blog](https://ziminziro.blogspot.com/2015/07); [alphabets.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md)):

- the Apatani Cultural and Literary Society (ACLS) first standardized writing at a 1997 symposium;
- the ACLS set up the ALDC in 2013 to review that script;
- the script was approved by the ACLS and by the apex council, Tanw Supuñ Dukuñ;
- it was released on **5 July 2015**.

Most real text uses a different spelling. The Bible Society of India's 2014 New Testament and Baptist church sites write ii, ng, ny, kh, ch and ly, with no tone marks ([BSI Mark 1](https://www.bible.com/bible/1529/MRK.1.APATBSI)). DAL uses the same family (ii = ɨ, kh = x) ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)).

The app mixes the two (*qiika, niida, dwtiiku, yanìi, biifo*). Converting between them is lopsided:

- **Official → community** is almost mechanical: w→ii, q→ng, z→ny, f→ly, x→kh, c→ch, and drop the apostrophe and accents.
- **Community → official** is ambiguous. "ii" can be ɨ or a long i, "ng" can be q or ñ+g, and glottal stops and tone are simply missing. Recovering the official form needs dictionary lookup on a reduced phonological key ([alphabets.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md); [BSI Mark 1](https://www.bible.com/bible/1529/MRK.1.APATBSI)).

Tone is harder still. In the ALDC alphabet an acute accent means a rising contour over the word, a grave means falling, and unmarked means level. In P&K an acute means a High tone on one morpheme and a grave means Low, and the language has two underlying tones that surface as three contours ([alphabets.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)). The app's accents (*mò, azì, nwtañpà, mòka*) follow neither system consistently, and its synthesizer reads them as contours. Data imported from *Tanw Aguñ* should keep ALDC semantics, and any tone imported from P&K needs explicit conversion.

### Only one open lexicon exists, and it has almost no sentences

| Resource | Size | Terms | Usable in an open app? |
|---|---|---|---|
| *Tanw Aguñ* (Kanno & Yaapa / ALDC 2015) | 4,034 entries: 2,135 n., 803 v., 388 verb roots, 463 adj.; 4,018 with IPA; about 25 example pairs; about 3,700 word recordings (local audit, 2026-12-13) | CC BY 4.0 ([site](http://language.apatani.org/)) | **Yes, with attribution** |
| DAL (Bouchery, 2009) | 10,000+ entries and subentries, hundreds of example sentences ([TBL list](https://listserv.linguistlist.org/pipermail/tibeto-burman-linguistics/2011-July/000074.html)) | No licence found | Needs permission |
| Living Tongues Talking Dictionary | about 4,157 entries with audio ([entry page](https://talkingdictionary.swarthmore.edu/apatani/?entry=448)) | © Apatani community | Needs permission |
| Post & Kanno 2013, Appendix B | 992 tone-marked headwords and 15 affixes | The eScholarship cover page says CC BY-NC-ND; the article page says all rights reserved ([PDF](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)) | Reference only: no-derivatives forbids a reworked lexicon |
| BSI New Testament (2014) | 27 books ([YouVersion](https://www.bible.com/en-GB/versions/1529)) | All rights reserved | Needs permission |
| PARADISEC CCLD08 (Mark Post & Tadu Rimi, 2023) | 8 items: interviews and songs, 5 ELAN files, 9 subtitle files with Apatani and English ([catalogue](https://catalog.paradisec.org.au/collections/CCLD08)) | Free account; the access conditions forbid redistribution and say the data "cannot be included in models" | Needs the depositors' permission |
| tade10/apatani-translator | 8,972 words, 1,016 sentence pairs scraped mostly from DAL ([GitHub](https://github.com/tade10/apatani-translator)) | No licence; redistributes DAL | Do not reuse |

Web-scale NLP resources barely exist. OPUS returns no corpora for Apatani ([OPUS API](https://opus.nlpl.eu/opusapi/?source=apt)), and FLORES+ has no Apatani file ([FLORES+](https://huggingface.co/datasets/openlanguagedata/flores_plus)). GlotCC holds 24 crawled church documents ([GlotCC](https://huggingface.co/datasets/cis-lmu/GlotCC-V1)). So the open path is *Tanw Aguñ* plus a phrasebook written fresh with speakers. DAL is the single biggest upgrade, and it can only be used with permission.

### A second search found more data, but almost all of it needs permission

A follow-up search (2026-12-14) covered GitHub, Hugging Face, Zenodo, Kaggle, the Internet Archive, the comparative lexical databases (PanLex, Lexibank/CLDF, STEDT, ASJP, Wiktionary), language archives and government portals. Notes: `research_notes/Apatani data sources/`.

| Resource | Size | Terms | Verdict |
|---|---|---|---|
| STEDT, Apatani records ([republication](https://github.com/larc-iu/stedt)) | 5,289 records from Sun 1993, who retranscribed Simon 1972 and Abraham 1985; about 780 English meanings that neither dictionary has (comet, rheum, foreleg, little finger, rejoice) | No data licence ("being finalized") | Needs permission |
| P. T. Abraham, *Apatani-English-Hindi Dictionary* (CIIL 1987) and *Apatani Grammar* (CIIL 1985), scans on the Internet Archive ([dictionary](https://archive.org/details/dli.language.1585), [grammar](https://archive.org/details/dli.language.1586)) | About 2,600 headwords with tone, classifiers and Hindi; about 400 glossed sentences and 3 glossed folk tales | © CIIL. The CC BY-NC tag on the scans was added by the uploader, not CIIL | Needs CIIL's permission |
| LDC-IL Apatani parallel corpus (CIIL, 2026) ([page](https://data.ldcil.org/apatani-parallel-text-corpus-linguistic-features-and-structures)) | 5,332 English–Apatani sentence pairs in 159 grammar categories | © CIIL; the free terms ban use in any computer application | Needs a licence |
| Tanilogy/language-dataset ([GitHub](https://github.com/Tanilogy/language-dataset)) | About 141 Hari-dialect sentences in ALDC spelling, verb suffixes marked | No licence | Ask the owners (Hage Yaapa, a *Tanw Aguñ* author, appears to be one) |
| Kumari 2023 fieldwork, *Special numerals in South Asian languages* ([CLDF](https://github.com/cldf-datasets/mamtasouthasia)) and SAND numerals | 68 short counting sentences, 122 numerals | CC BY 4.0 | **Used**: to check the numerals and the *ro-* "times" forms, which agree, and for ordinals (numeral + *-nwpa*) and *helɘheŋala* 'approximately' |
| Chan, *Numeral Systems* (Nending Ommo) ([CLDF](https://github.com/numeralbank/numerals)) | 40 numerals | CC BY 4.0 | **Used** to check the numerals; they agree |
| Macario 2015 (NEIL 7), Doley 2026, Marrison 1989, ASJP, Wiktionary, PanLex, Peiros 2004 | 35–294 basic words each, mostly retranscriptions of the same Sun/Abraham data | CC BY, CC BY-NC or CC BY-SA | Nothing the two dictionaries lack |
| FineWeb-2 `apt_Latn` | 47 web documents (church pages, apatani.in, one blog with translations) | ODC-By plus each page's own copyright | Not usable as data |

No Apatani appears in Vaani, IndicVoices, SMOL/GATITOS, MADLAD-400, Glot500, CulturaX, HPLT, FLORES+, Omnilingual, Bhashini, Kaggle or Zenodo. The m2mTani-MT weights are now private.

So the open data is used up: further gains must come from permission or from speakers. In the order they would help most, the permissions to ask for are: CIIL (Abraham's dictionary and grammar, the LDC-IL corpus); the STEDT maintainers; Tage Kanno and Mark Post (the 2013 lexicon under CC BY; the PARADISEC transcripts, with Tadu Rimi); and the Tanilogy owners. Permission to use STEDT, Abraham's 1987 dictionary and the Tanilogy dataset was obtained on 2026-12-14. All three are now in the app as a fallback after *Tanw Aguñ* and DAL (`js/data/extra.js`: 4,779 STEDT words, 961 Abraham words, 31 Tanilogy words and 107 Tanilogy sentences), converted to the ALDC alphabet and marked as older sources. About 140 more of the 2,850 most frequent English words now get a direct match (*music* → *ayu*, *refuse* → *agine*). They agree with *Tanw Aguñ* and DAL on only about a third of shared meanings, mostly because of older transcriptions and synonyms, which is why they are not ranked first. 111 example sentences were then recovered from the Abraham 1985 grammar, whose scan text reads ɨ as t, l, r or 1 and ŋ as n: each uncertain letter was tried both ways and the spelling the dictionaries recognise kept, with the printed word-by-word gloss settling pronouns, names and first-person forms (`tools/recover_abraham1985.cjs`). Only sentences whose every word was recognised were kept (111 of the 226 examples that could be lined up with their gloss and translation). Before they were added, the translator was scored on them as unseen data: 56% word overlap English → Apatani (11 identical) and 50% Apatani → English. The three folk tales have only a whole-story translation, so they give no sentence pairs. The Post & Kanno lexicon is still unused, because its text extraction garbles ɨ and it mostly repeats *Tanw Aguñ*. The LDC-IL corpus and the PARADISEC transcripts have to be downloaded through an account first. The *Tanw Aguñ* website itself ([language.apatani.org](http://language.apatani.org/)) was rechecked: it serves the same 4,035 headwords as the GitHub copy the app is built from.

Meanwhile the existing data was used more fully: the English index now reads longer and paired glosses (*hemi* "to expect to get something" answers "expect"); nouns of action or feeling with no noun entry are built from their verb with *-nwñ*, as the dictionaries themselves do (*heñ* "love" → *heñnwñ*); the 2,316 DAL example sentences answer whole-sentence matches ("Welcome!" = *Ayapa ato.*); and 159 English nouns that the dictionaries' Apatani sentences use as loans (school, doctor, number, restaurant) are treated as Apatani, each with the sentence that shows it.

## Let rules write Apatani and let the LLM read English

### English→Apatani (a): what the evidence says works with zero parallel data

No production system translates Apatani. It is absent from the Google Translate languages named in the 2024 expansion announcement ([Google](https://blog.google/products/translate/google-translate-new-languages-2024/)) and from IndicTrans2's 22 scheduled languages ([IndicTrans2](https://github.com/AI4Bharat/IndicTrans2)). Two neural-MT assets exist, and neither is usable as a default:

- **m2mTani-MT**, a fine-tune of NLLB-600M that is mostly trained on Bible text, licensed CC BY-NC and gated ([model card](https://huggingface.co/repleeka/m2mTani-MT));
- **7,185 Apatani–English Bible verse pairs** crawled without any licence statement ([Tonja et al.](https://arxiv.org/abs/2312.04764)).

At best they can serve as an offline comparison baseline once rights are clarified.

Zero-shot LLMs are no answer either. On Kalamang, a language the model has never seen, Gemini-1.5-Flash scored only **chrF++ 11.0 (English→Kalamang)** ([Aycock et al.](https://arxiv.org/html/2409.19151v2)).

The best controlled study, Aycock et al.'s ablations, is the closest analogue to Apatani ([Aycock et al.](https://arxiv.org/html/2409.19151v2)):

- **A wordlist alone** (3,813 entries) lifted Gemini to **29.1 / 27.9 chrF++** (English→Kalamang / Kalamang→English).
- **Grammar explanations without examples** scored only 22.6 / 27.5, and adding the grammar book even hurt English→Guarani.
- **400 extra parallel sentences** raised the score to **40.7 / 46.6**.
- **Llama-3.1-8B** reached only 9.7 English→Kalamang even with examples. Browser-sized LLMs are not translators.

The strongest result for languages with no corpus comes from Coleman et al.'s LLM-assisted rule-based MT. In their design the LLM never touches the target language: it breaks English into simple clauses with explicit tense and arguments, and hand-written rules generate the target form, leaving unknown words as visible [bracketed] placeholders ([Coleman et al. 2024](https://arxiv.org/abs/2405.08997)). In a 2026 comparison on 150 sentences, this pipeline was the most consistent and best overall. A fine-tuned LLM did worst, and the dictionary-retrieval (RAG) variant produced output that was almost right but ungrammatical ([LoResMT 2026](https://aclanthology.org/2026.loresmt-1.4.pdf)).

**Recommended offline engine.** The English side can run in the browser:

- **wink-nlp** (MIT, about 1 MB, about 95% part-of-speech accuracy on raw text) for tokens, parts of speech and lemmas;
- **compromise** (about 250 kB) for tense and negation through its verb API ([wink-nlp](https://github.com/winkjs/wink-nlp); [compromise](https://github.com/spencermountain/compromise)).

Neither library builds a dependency parse, so a heuristic splitter has to break clauses at coordinators, subordinators and relative pronouns. It should emit the same clause JSON an LLM would. The generator then fills DAL's attested template: topic/subject, time, place + *ho*, recipient + *mi/pa*, object + *mi*, then the verb root + derivations + *-ma* + person-sensitive tense + *-ku*, then a final particle. Postpositions map from English prepositions: *hokii* 'from', *lo* 'with (instrument)', *agin ho* 'with (person)', *mi* 'than' ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)).

That alone fixes most of the audited failures: *tɨ́kà* for 'should', *niido* for past 'when', a clause-final *koda*, head noun + *-niin* relatives, and *-ne* for 'you' in the past. The generator also needs three pieces of data that *Tanw Aguñ* does not provide:

- an animacy and posture feature on each noun, to choose *da/du/do*;
- a syllable count on each verb root, to choose *-chi* versus *-talyi*;
- the ñ-boundary rules.

**"Few untranslated words" has to be engineered honestly, not pursued as a raw count.** Coverage comes from four steps:

1. Lemmatize English input. The "children" failure was a lemma miss, not a vocabulary gap.
2. Rank senses in the English-gloss index, so that 'time' never resolves to a word glossed 'day | salt'.
3. Fall back to English synonyms.
4. Adopt an explicit **loanword policy**.

The loanword policy is grounded in the sources: DAL and P&K examples freely use English and regional loans in Apatani sentences, such as *chair*, *school*, *pen*, *table*, *book*, *Monday* and *bazar* (*Hiika chair ho duto* 'Sit in that chair!'; *Mo school indu* 'He goes to school') ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)). A flagged loan is therefore often the correct output. Anything left over should appear in [brackets] with an "add to dictionary" prompt, and the app should report a coverage percentage per sentence.

**On the coordinator's "AI-assisted mode", the evidence argues for changing the LLM's role.** The plan as written (retrieved dictionary entries + grammar sketch + example sentences, with output checked against the lexicon) closely resembles the RAG and grammar-instruction variants that underperformed. It also leans on the weakest resource: *Tanw Aguñ* has only about 25 example pairs. The LLM should instead do the hard English analysis, turning relative clauses, conditionals, modals and pronoun references into clause JSON, which is exactly where the heuristic parser breaks. The rule engine then generates the Apatani.

If the LLM also proposes Apatani, every token should have to parse as a dictionary stem plus suffixes in a legal order. Checking that each word exists in the lexicon is not enough, because a list of real words can still be ungrammatical. Tokens that fail should be shown as unverified, side by side with the rule output. The grammar sketch should be condensed into paradigm tables with examples rather than pasted as prose.

Bring-your-own-key access works from a static page, with caveats:

- Anthropic needs the `anthropic-dangerous-direct-browser-access` header ([Willison](https://simonwillison.net/2024/Aug/23/anthropic-dangerous-direct-browser-access)). This report has not checked whether that is still true in late 2026.
- Google warns that keys used client-side can be extracted ([Gemini docs](https://ai.google.dev/gemini-api/docs/api-key)).
- The mode must be opt-in and must state that the user's text leaves the device.

### Apatani→English (b): analyze, gloss, then verbalize

Apatani→English is the easier direction. English↔Nyishi scored chrF 49.85 into English but only 34.01 out of it ([WMT 2025](https://aclanthology.org/2025.wmt-1.29)), and it also suits the analyze-then-gloss approach. The pipeline has four steps:

1. **Normalize the input.** Users will type community spelling (ngo, ngiika, diitiiku), so it has to be mapped to ALDC candidates through the lexicon-backed key described above.
2. **Analyze.** A longest-match analyzer strips suffixes in DAL's slot order (root, then derivations such as benefactive *-bi*, ability *-la*, desire *-nan*, passive *-ko*, then *-ma*, then tense, then *-ku*, then final particles) and returns *several* ranked analyses. Ambiguity is built into the language: *-to* is both an imperative and a first-person past ending, *lo* is both instrumental and a question particle, *no* is 'you' or 'where' depending on tone, and *la* has at least four functions ([DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2)).
3. **Gloss.** Each analysis becomes an interlinear gloss.
4. **Produce English.** Without an LLM, templates turn the gloss into rough English. With one, the LLM writes the English, which is the one task LLMs do reliably here.

The evidence is strong:

- In LingoLLM, morphological analysis plus dictionary glossing raised GPT-4 from **0.5 to 10.5 spBLEU** on endangered languages, and the analyzer alone added about 19% BLEURT on Gitksan ([Zhang et al.](https://arxiv.org/abs/2402.18025)).
- Coleman's structured-gloss-to-English step rendered **98 of 100** sentences accurately by the authors' own labels ([Coleman et al. 2024](https://arxiv.org/abs/2405.08997)).

A hand-written JavaScript analyzer is enough at this scale. If the rules grow complex, compiled finite-state transducers (foma/HFST format) can run in the browser through jsfst at about 49,000 words per second ([jsfst](https://preview.aclanthology.org/moar-dois/W13-5641.pdf)).

**Expected quality.** These figures are analogies, not measurements. The rule engine should be usable for short, in-vocabulary sentences. LLM-assisted output should land around chrF++ 25–30 until checked parallel sentences accumulate, and plausibly around 40 once there are several hundred, by the Kalamang analogy.

## Native clips can voice words, stitched clips can stand in for sentences, and phone matching can power search but not dictation

### Speech-to-text (c): a pick-list today, a trained model after data collection

No speech recognizer covers Apatani:

- **Meta MMS** lists Apatani for language identification only ([MMS coverage](https://dl.fbaipublicfiles.com/mms/misc/language_coverage_mms.html)).
- **Omnilingual ASR**, which claims 1,600+ languages, has no Apatani code ([Omnilingual README](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/README.md)).
- **Whisper's** 100 languages and **Common Voice's** 452 locales include no Tani language ([Whisper tokenizer](https://raw.githubusercontent.com/openai/whisper/main/whisper/tokenizer.py); [Common Voice API](https://commonvoice.mozilla.org/api/v1/languages)).
- The nearest Tani model is for **Tagin**, which reaches 2.3% character error rate with 55 hours of training data ([Omnilingual results](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/per_language_results_table_7B_llm_asr.csv)).

**The coordinator's zero-shot experiment is the most useful new evidence in this report.** A 4-bit, 76.8 MB multilingual phone recognizer (Apache-2.0) ran in the browser through transformers.js with no Apatani training. Its phone output was matched against the IPA of 3,847 unique headwords. On 300 dictionary recordings, the correct word ranked first **43.7%** of the time and in the top five **72.7%** of the time (local audit, 2026-12-13). Examples:

- *luxá* was heard as luxaː and ranked first;
- *mwfañ* ranked 15th;
- *oho zimw* was heard as ɲim and ranked 65th.

A larger version of the same model, qnighy/wav2vec2-xlsr-53-espeak-cv-ft-ONNX (4-bit, 241 MB, Apache-2.0), scored **52.3% top-1 and 78.7% top-5** on the same 300 recordings with the same matching (local audit, 2026-12-13). Tripling the download size buys about 9 points of top-1 accuracy and 6 of top-5. A sensible default is the 76.8 MB model on phones and the 241 MB model as an opt-in download on desktop; this split is my inference from the sizes, not a measured trade-off.

Those numbers support a **"speak to search" pick-list**, not automatic transcription. The user speaks, sees five candidates, hears each one in the native speaker's recording, and confirms. That design also turns every confirmation into a labelled training example. Three refinements follow from my own inference about the setup, not from the notes:

- Restricting candidates by context (only phrasebook entries while in the phrasebook) shrinks the search space sharply.
- The test audio came from the same speaker who recorded the dictionary, so real users, especially women (only 43 female clips exist), will score lower.
- The recognizer's eSpeak-style phones do not encode tone, and it may miss final glottal stops, so pairs such as *nóo* 'you' / *nòo* 'where' will stay confusable whatever the matcher does.

Real transcription needs transcribed audio. Precedents set the scale:

- **Yongning Na** (a tonal Tibeto-Burman language): about 5 hours from a single speaker gave an error rate around 17% ([Persephone](https://halshs.archives-ouvertes.fr/halshs-01841979v2/file/AutomaticTranscription_Persephone_LDC2018.pdf)).
- **Turkish with an MMS adapter**: about 4 hours gave 22% word error rate after under 30 minutes of training ([HF blog](https://huggingface.co/blog/mms_adapters)). MMS weights are non-commercial ([fairseq MMS](https://raw.githubusercontent.com/facebookresearch/fairseq/main/examples/mms/README.md)).
- **Similar amounts of data vary widely by language**: Digaro-Mishmi reached 4.2% character error rate from 2.2 hours, while Meitei stayed at 51.1% after 7.6 hours ([Omnilingual results](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/per_language_results_table_7B_llm_asr.csv)).

**The license-clean browser target is a fine-tuned Omnilingual CTC-300M model** (Apache-2.0, a 293 MB int8 archive for sherpa-onnx in WebAssembly) ([sherpa-onnx releases](https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/asr-models)). Omnilingual's 7B zero-shot model accepts 1–10 example clips with transcriptions but needs about 20 GiB of GPU memory, so it belongs in a server-side pseudo-labelling pipeline, not in the app ([Omnilingual README](https://raw.githubusercontent.com/facebookresearch/omnilingual-asr/main/README.md)).

The contribution workflow breaks the "purely static" model: recordings need a partner-controlled storage bucket, and consent must name the licence and permit model training. Joining Common Voice would produce a CC0 dataset. The requirements are 60–75% interface localization and 750, 2,000 or 5,000 CC0 sentences of under 15 words, each checked by two reviewers ([Common Voice FAQ](https://commonvoice.mozilla.org/en/faq); [Mozilla](https://www.mozillafoundation.org/en/blog/common-voice-localisation-overhaul/)).

### Text-to-speech (d): native clips for words, a trained voice for sentences

The current formant synthesizer applies three pitch contours keyed to accent marks that, as shown above, are inconsistent. A formant voice also has no advantage over an eSpeak-NG voice, which is cheap to define and doubles as a phonemizer ([eSpeak-NG](https://raw.githubusercontent.com/espeak-ng/espeak-ng/master/docs/add_language.md)).

The *Tanw Aguñ* recordings are a clear win for dictionary playback: about 3,700 single-word clips (3,686 by one male speaker plus 43 female clips), about 49 minutes at 44.1 kHz, under CC BY 4.0 (local audit, 2026-12-13).

**They also go further than whole-word playback.** 351 of the 3,560 unique recorded headwords are one syllable long. Clips also exist for strings that are spelled like most of the grammatical morphemes the generator needs: *do, du, ma, ne, to, ku, la, pe, yo, sa, tw, ho, ka, pa, lo, ha, si, kw, nañ, keñ* and *zima* (local audit, 2026-12-13). Inflected forms that are not in the dictionary can therefore be assembled in the native speaker's voice. *diinando* 'want to eat', for example, is root + *nañ* + *do*. That beats the formant voice on voice quality, and it changes the earlier picture: most translator output would come from stitched clips, not from the fallback synthesizer.

The joins will still be audible, for four reasons that come from the phonology:

- **Clips are citation forms.** Apatani verb roots are never pronounced alone except for a few existentials, and isolated forms are lengthened to a two-mora minimum ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)). Root and suffix clips will be too long and too fully articulated for connected speech.
- **Matching spelling does not mean matching sound.** A recorded *do* or *la* is a separate headword that happens to share the suffix's spelling, and its tone can differ from the suffix's. P&K treat *-dó* as possibly toneless and show suffix tone being copied from the preceding word ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)).
- **Sounds change at morpheme boundaries.** *táñ-dó* is pronounced *tándó* and *táñ-má* is *támá* ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)), so the stitched pieces have to match the post-rule form, not the raw morphemes.
- **Isolation sets the pitch.** Words with a heavy final syllable always rise in isolation ([P&K 2013](https://escholarship.org/uc/item/48s3p0z2)), so the pitch of each clip misrepresents its pitch in a sentence.

A practical version would shorten suffix clips, crossfade the joins and smooth pitch across word boundaries. That is my inference, not a tested recipe. Native speakers should rate the output on the test set before it replaces anything.

**Natural sentence TTS needs a trained voice.** The Hugging Face VITS fine-tuning recipe (finetune-hf-vits) claims good voices from 80–150 utterances in about 20 minutes on one GPU ([finetune-hf-vits](https://raw.githubusercontent.com/ylacombe/finetune-hf-vits/main/README.md)). A robust voice needs 1–3 hours of read sentences: about 1,000–2,000 balanced sentences, including tonal minimal pairs, from one consenting speaker. The result runs in the browser at 38 MB quantized, 58 MB fp16 or 114 MB fp32 ([Xenova/mms-tts-eng](https://huggingface.co/api/models/Xenova/mms-tts-eng/tree/main/onnx); [transformers.js](https://raw.githubusercontent.com/huggingface/transformers.js/main/README.md)).

The base model's licence decides who can use the result:

- **Tagin's MMS voice** is the closest base acoustically, but it is CC BY-NC, and fine-tunes inherit that restriction ([mms-tts-tgj](https://huggingface.co/api/models/facebook/mms-tts-tgj)).
- **Piper's MIT-licensed VITS checkpoints** fine-tune from any language and accept a custom "text" phoneme alphabet ([Piper](https://raw.githubusercontent.com/rhasspy/piper/master/TRAINING.md)). That is the licence-clean route.

TTS then has four layers:

1. a whole-word clip when the word was recorded;
2. stitched root and suffix clips for inflected forms;
3. formant or eSpeak synthesis only for strings no clip covers;
4. a trained VITS/Piper voice as the target that eventually replaces layers 2 and 3.

The 49 minutes of word clips are also a demo-voice seed. Through their 4,018 IPA transcriptions, they are training data for a tone- and length-aware grapheme-to-phoneme converter. That converter feeds the Piper voice, the speech-to-text matcher and the selection of clips to stitch.

## Fix attribution first, collect checked sentences second, train models last

| Component | Verdict | Action |
|---|---|---|
| UI shell, history, favourites, JSON backup | **Keep** | Turn the existing custom-glossary override feature into the correction-capture hook |
| `js/orthography.js` | **Keep display, rebuild input** | Official→community stays rule-based; community→official needs lexicon-backed candidate search and explicit tone-mark semantics |
| Numeral engine | **Keep, fix** | Keep ALDC *koha* but accept *koa*; test teens and 7–9 (which have no combining root) against DAL's *dor-* paradigm |
| CORE map (340 pairs) | **Delete** | Replace with a function-word and morpheme table, each entry sourced to P&K or DAL |
| `js/data/lexicon.js` | **Replace** | Full *Tanw Aguñ* data (4,034 entries) with proper CC BY credit; quarantine the 82 unsourced entries until sourced or checked by speakers |
| `js/data/grammar.js` phrasebook | **Rewrite with speakers** | Drop *Helo kupe*; label *Arò aya* as a church coinage |
| `js/translator.js` | **Rebuild** | English analysis → clause JSON → person-sensitive generator → [bracket] and loan flags |
| `js/tts.js` | **Demote** | Native clips for words; stitched root and suffix clips in the same voice for inflected forms; a trained VITS/Piper voice for sentences; formant synthesis as a last resort |

The order of work follows the risks.

1. **Fix the attribution and the claims.** Credit *Tanw Aguñ* properly, remove the "Verified" and "Apatani-accurate" labels, and mark every output as a machine draft. These are legal and ethical obligations that cost an afternoon.
2. **Swap in the data layer.** Load the full *Tanw Aguñ* data and build the morpheme table.
3. **Build a held-out test set before writing engine code.** About 150 English sentences, stratified by construction and translated by two native speakers ([Aycock et al.](https://arxiv.org/html/2409.19151v2); [LoResMT 2026](https://aclanthology.org/2026.loresmt-1.4.pdf)), plus a growing pool of checked parallel sentences kept strictly separate from it.
4. **Build the rule engine, then the analyzer and Apatani→English.**
5. **Add speak-to-search, then bring-your-own-key LLM mode.**
6. **Run the recording campaign that feeds the VITS and CTC models.**

**Scores must be read against a baseline.** In Coleman's evaluation, completely unrelated sentence pairs still averaged chrF++ 13.6 ± 6.0 ([LoResMT 2026](https://aclanthology.org/2026.loresmt-1.4.pdf)). Speaker ratings are needed too: Gemini beat a human learner on English→Kalamang chrF (59.0 vs 57.0) yet lost on human rating (5.46 vs 5.60) ([Gemini 1.5](https://arxiv.org/abs/2403.05530)). Each test run should report per-construction pass rates (did tense, negation and question survive?), lexical coverage and the flag rate alongside chrF++.

Community engagement belongs to the core of this work. Language activists interviewed by Mager et al. welcomed MT but expected close collaboration with speakers ([Mager et al.](https://aclanthology.org/2023.acl-long.268)). The ALDC and Tanw Supuñ Dukuñ own the orthography. Permission requests should go to four parties:

- Tage Kanno, the ALDC and Living Tongues, for the newer talking-dictionary data;
- Bouchery or the Apatani Language Society, for DAL;
- the Bible Society of India, for the New Testament;
- Tadu Rimi, for the PARADISEC annotations.

## Other languages reach Apatani through English, and speech support depends on the device

Apatani has no data paired with Hindi, Tamil or any language other than English. So every other language goes through English: source → English → Apatani, and back the same way. The English step is the part existing tools already handle well, and the Apatani step stays the dictionary-checked engine. The cost is that errors stack up: a rough Tamil→English step hands a rough sentence to the Apatani engine.

The app tries three routes for the English step, in this order. Each was tested in the app's browser pane (Chromium on macOS, 2026-12-13):

| Route | Coverage | What happened in testing |
|---|---|---|
| Browser built-in translator (`Translator` API, desktop Chrome) | Most of the listed languages, with a language pack downloaded on first use | The API was present, but `availability()` never answered in the embedded pane. The app now gives up after 4 s and moves on to the next route. Desktop Chrome still needs checking. |
| On-device Opus-MT (transformers.js, about 110 MB per direction) | Direct models for hi, ar, de, es, fr, ru, zh (both ways) and ja, ko (into English only). The other Indian languages use the multilingual `en-mul`/`mul-en` models, which are rougher. | Hindi worked both ways: "मैं आज चावल खाता हूँ।" → "I eat rice today." → *Qo swlo apiñ dwdu.*, and back into Hindi as "आज मैं पका हुआ चावल खा रहा हूँ" ('today I am eating cooked rice'). Tamil through `en-mul` took 5.7 s for two sentences and wrote 'rice' as ரீஸ், a sound-for-sound spelling of the English word, instead of a Tamil word. |
| AI mode (Claude, bring your own key) | Any language | Not run live, because no key was used. |

**Text-to-speech.** Browser voices come from the operating system. This Mac had voices for Hindi (Lekha), Tamil (Vani), Kannada (Soumya), Telugu, Bengali (Piya), Arabic, Chinese, French, German, Japanese, Korean, Russian and Spanish. It had none for Assamese, Gujarati, Malayalam, Marathi, Nepali, Odia, Punjabi or Urdu. Android and Windows ship different sets, so the app checks on each device and shows the result in Settings. English and Hindi voices are the most widely available, which fits the plan to make them the primary spoken languages. Apatani itself is voiced from the 3,686 native recordings, with roots and suffixes stitched together.

**Speech-to-text.** The browser's own speech recognition (`webkitSpeechRecognition`) exists in Chrome and handles English and Hindi well. In most Chrome builds it sends audio to Google's servers. Where it is missing, the app can download Whisper base (about 80 MB) and run it on the device. That works for English, and for Hindi and the other Indian languages it is a weak fallback. For Apatani, the phone recogniser (77 MB, on-device) ran in the browser and ranked four of the dictionary's own recordings like this: *lemba* and *no* first, *apiñ* second, and a short *dw* not in the top five. On the larger offline test the right word came first 43.7% of the time and in the top five 72.7% of the time. That is enough for a pick-list, not for dictation.

## What has been built since the audit

The recommendations above were carried out in the same session:

- **Data.** *Tanw Aguñ* (4,034 entries, CC BY credited) and DAL (8,848 entries, 2,338 example pairs) replace the CORE table. STEDT, Abraham (1987) and Tanilogy (5,771 words, 107 sentences) were added later, with permission, as a fallback.
- **Engines.** Rule engines run in both directions, with person-sensitive suffixes and relative clauses. Every word in the output is labelled with where it came from.
- **Pivot and voice.** The pivot route covers 22 languages. The voice is built from native recordings.
- **Other features.** Apatani speech goes to a pick-list, there is a correction memory, and AI mode is opt-in.
- **Nearest words.** English words missing from both dictionaries fall back to a WordNet synonym or, for concrete nouns and verbs, a broader word that is in them. Unknown Apatani words are read as the nearest dictionary spelling. Both are marked ≈; anything with no close match stays visible in brackets rather than being dropped.
- **Context.** Without tone marks, about a quarter of Apatani spellings (1,994 of 7,817) have several meanings, and many English words have several Apatani equivalents that the dictionaries tell apart with qualifiers ("to wash, esp. clothing"). Meanings are now chosen from the rest of the sentence with classic, explainable methods: gloss qualifiers matched through WordNet classes, co-occurrence in the 1,948 dictionary example sentences, tone marks when typed, and the user's own earlier picks. Held out one at a time, the dictionary examples with an ambiguous Apatani word get the right meaning 59% of the time with context, against 47% without. Most of the remaining errors come from the analyser splitting the word differently (260 of 660 cases), which context does not touch.
- **Data collection.** The Help train tab is the collection tool for step 3 of the plan. It holds 130 English and Hindi prompt sentences in 13 sets (greetings, tense, negation, questions, kinship, place, description, numbers, farming, daily life, complex sentences) and 160 words the voice cannot play from a recording. Speakers write their own translation before they see the app's, so the app cannot sway them, then rate the app's version. Contributions arrive as ZIP files that `tools/import_contributions.py` turns into JSONL plus 16 kHz WAV, ready to serve as a test set and, later, as training data for speech.

`tests/run-tests.cjs` checks 86 cases (hand-checked pairs in both directions, context, round trips, nearest-word matching, and coverage). Dictionary coverage on a 40-sentence English test list is 100%. That measures vocabulary, not translation quality. When the 130 prompt sentences were run through the app, several still came out wrong or incomplete: *"How much is this?"*, *"Which house is yours?"*, *"I think it will rain"*, and sentences with *very*, *before*, *behind*, *nobody* or clock times. These are the gaps the collected sentences should expose and fix. Until speakers' translations exist, no accuracy figure for this app means much.

## Conclusion

The app's real failure is that it hides uncertainty, not that its vocabulary is small. A translator that put brackets around what it did not know would have served learners better than one that confidently blends English, mistranslated forms and "Verified" labels. So the right success measure is "no unflagged guesses" rather than "few untranslated words", and Apatani's own habit of borrowing English nouns means a well-labelled loan is often the correct answer. Rebuilt this way, the offline engine becomes trustworthy within its coverage, and the LLM is confined to the side of the problem it handles well: English.

The bottleneck has also moved from engineering to community data. Every upgrade path, from in-context LLM translation and NLLB fine-tuning to a VITS voice and a CTC recognizer, is gated by the same scarce inputs: checked sentences and consented recordings. The correction and recording workflow is therefore the core product, not an add-on. The native-speaker recordings already in hand do four jobs: dictionary audio, confirmation for speech-to-text, a stitched-clip voice for inflected words, and seed data for grapheme-to-phoneme and TTS. That makes the CC BY attribution fix the first step, because it is the step that keeps this resource usable.
