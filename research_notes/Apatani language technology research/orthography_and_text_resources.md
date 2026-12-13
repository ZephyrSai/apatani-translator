# Apatani (Tanii / Tanw; ISO 639-3 apt; Glottolog apat1240): orthography and text, lexical and parallel resources

Research date: 13 Dec 2026. "Verified" means I opened the resource, downloaded it, or queried its API during this session. "Reported" means a secondary source mentions it and I could not open it myself.

## Q1. Which spelling conventions exist for Apatani, and how do they map onto each other?

### Takeaway
The convention in the brief is real. Writing /ɨ/ as w, /ə/ as v, /ŋ/ as q, /ɲ/ as z, /ʎ/ as f, /x/ as x, nasalization as ñ, glottal stop as ', with acute and grave tone accents, is the official Apatani Alphabet ("Tanw Kennanw", a "Modified Roman Script"). The Apatani Language Development Committee (ALDC) recommended it, the Tanw Supuñ Dukuñ (the apex council) approved it, and it was released on 5 Jul 2015. "Tanw Aguñ" is an attested native name in that alphabet; it means "Apatani language". Most published and everyday text does not use this alphabet, though. The 2014 Bible Society of India (BSI) New Testament, Baptist church websites and everyday writing use a digraph spelling: ii for ɨ, ng, ny, kh, ch, ly, final ñ, and no tone marks. The resulting "Tanii" is the spelling most people actually write. A web app should store data in ALDC spelling and accept and display the community spelling through a transliteration layer. Converting ALDC to community spelling is mostly deterministic. Converting community spelling back to ALDC is ambiguous and needs dictionary lookup.

### Cited Findings

**A. The official ALDC "Apatani Alphabet" (Modified Roman Script). Verified from the primary source.**
- The project's GitHub repo describes the alphabet as follows: "The modified Roman Script (MRS) is used to write in Apatani … Two additional special characters are added." It also says "there are seven vowels, twenty consonants and one special character", and the letters are arranged in English alphabetical order with the special characters at the end. — [alphabets.md, language.apatani.org repo](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md)
- The repo's own table gives these letter-to-IPA values. — [alphabets.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md)
  - **w = ɨ**: Twrw "forehead", Kwle "river", Patw "tiger", Tanw.
  - **v = ə**: Takvr "star".
  - **q = ŋ**: Qwi "fish", Pequ "barbet", and in the dictionary qo "I".
  - **z = ɲ**: Zatu "knife", Azañ "year".
  - **f = ʎ**: Afo "tongue", Firotoko "uvula". Its letter name is "lya".
  - **x = x**: Xui' "sour", Taxw "squirrel". Its letter name is "kha".
  - **c = c** (the "cha" sound), as in Ciru' "pocket" and Pacu "chick". **j = ɟ**. **y = IPA j**.
  - **-ñ** "nasalizes the preceding vowel" and has IPA ã. Examples: Yasañ "firewood", Leñbo "road".
  - **'** is the glottal stop ʔ, as in La'ta' "stick" and Taku' "cucumber".
- Length and tone in the same alphabet. — [alphabets.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md)
  - Doubled vowels mark long vowels, as in saati "pine sap" and peenw "procession".
  - Doubled consonants mark long consonants, as in alló "bone".
  - There are three tones. Rising tone is marked with an acute accent (alló "bone"), falling tone with a grave accent (álò "to dry"), and level tone is unmarked (alo "day").
- How the alphabet was adopted. — [ziminziro blog, Jul 2015](https://ziminziro.blogspot.com/2015/07)
  - The Apatani Cultural and Literary Society (ACLS) held a two-day symposium in 1997 that first standardized writing.
  - The ACLS set up the ALDC in Aug 2013 to review that script. The ALDC reported at a public workshop on 30 Nov 2014.
  - The ACLS gave technical approval on 12 Jan 2015, and the Tanw Supuñ Dùukuñ (TSD) gave administrative approval.
  - The alphabet was released on 5 Jul 2015 at Supuñ Dree and Hong Dree in Ziro, by Dr Hage Lodor (TSD president) and Bamang Felix (Parliamentary Secretary, Education), together with a pamphlet titled "An Introduction to Apatani Alphabet".
  - The same post says Apatani was written in Devanagari in the 1960s and that Roman letters became common later.
- The "Tanw Aguñ" dictionary site uses this alphabet. It says "The dictionary uses the Apatani Alphabet, based on Roman Script, recommended by the Apatani Language Development Commttee (ALDC) … approved by the Tanw Supuñ Dukuñ (TSD)", and that standardizing spellings is an ongoing aim of the project. — [language.apatani.org](http://language.apatani.org/)
- "Tanw Aguñ" is attested and not invented. It is the title of the ALDC audio dictionary, "Tanw Aguñ – An Audio Dictionary of the Apatani Language" (Tage Kanno and Hage Yaapa, 2015). — [language.apatani.org](http://language.apatani.org/). Tage Kanno's folk-tale blog "Apatani Aguñ" also uses it in its tagline "Tanw aguñ kezo' ko'pa simi mwkaa bwdù". — [tanw-agun.blogspot.com](https://tanw-agun.blogspot.com/)

**B. Post and Kanno (2013): linguistic transcription. Verified from the PDF.**
- The transcription is IPA-based. It uses ɨ and ə, ʔ for a segmental glottal stop, and a superscript ˀ for a prosodic word-initial glottal stop. Tone is written with accents, for example ˀáamì "cat", ˀàmíʔ "eye", ˀámì "tail", ˀámí "elder sister". The authors analyse two underlying tones (H and L) and three surface contours. — [Post and Kanno 2013 PDF](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)
- The authors explain their choice of ñ: "ñ is chosen as a symbol for the underspecified nasal because it is the symbol most often used for this purpose in the emerging, community-based Apatani orthography". They add that in Apatani orthography the palatal nasal is "usually represented ny". — [same PDF, fn. 12](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)
- The authors had different goals. Tage Kanno, the native-speaker co-author, "is working on the community-based design of a phonologically-adequate Apatani orthography", which became the ALDC alphabet. Mark Post's goal was Proto-Tani reconstruction. — [same PDF, fn. 1](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)

**C. Community, church and everyday spelling. Verified from BSI New Testament text and web corpora.**
- Mark 1 in the BSI New Testament (YouVersion version 1529, "NITI GONTU") reads, for example, "Pinii ka Oho, Jisu Kristo ka Ayapuyu mika luri biiniiñ" (v.1) and "aguñ gonge gyula do zabyo ho" (v.3). It shows these features. — [bible.com MRK.1.APATBSI](https://www.bible.com/bible/1529/MRK.1.APATBSI)
  - ii is used for ɨ: Pinii, niimi, "Jordan kiiley", where ALDC writes the word for river as Kwle.
  - ng and ny are digraphs: ngo "I", ngiika "my", nyibuhenii.
  - kh is used for x: tonsḛrkhenyo, khako.
  - ch is used where ALDC writes c: chukila, tamo-chikho.
  - ly is used where ALDC writes f: lyima.
  - Final ñ is used: aguñ, atañ, biiniiñ, MIINIIÑ.
  - A letter ḛ (e with tilde below) appears in tonsḛrkhenyo and mitrḛ.
  - Tone is not marked anywhere.
- The book names in the same New Testament are METHU, MAK, MIINIIÑ (Acts) and MIHUKAKIÑNIIÑ (Revelation). — [bible.com versions/1529](https://www.bible.com/en-GB/versions/1529)
- Baptist church pages crawled into GlotCC use the same spelling, for example "Hari Baptist Gyoliñkoniiñ … Ziro ganda ka kapyoja lemba gyoliñkoniiñ patiirḛ" and "Hojalo Tanii miyu hokii…". — [GlotCC-V1 apt-Latn via HF datasets-server](https://huggingface.co/datasets/cis-lmu/GlotCC-V1)
- Pascal Bouchery's Dictionary of the Apatani Language (DAL, 2009) uses "a slightly modified Romanization (ii = ɨ, kh = x), which, however, underdetermines Apatani phonology". — [Post and Kanno 2013](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)
- A 2009 community spelling debate on the savetanii blog covers several points. — [savetanii.blogspot.com](https://savetanii.blogspot.com/2009/02/very-basics-of-tanii-syntax-sentence.html)
  - Earlier works disagreed with each other. The Habung Donyi (HD) dictionary uses many h's ("AKHHO", "TAKHHII") and inconsistent doubling. Commenters say its 2nd edition replaced ñ with "n" or "ng" in some words.
  - The Popi Sarmiñ Society (PSS) primers (2005 ed.) "followed the recommended letters but not the recommended spellings" of the 1997 ACLS symposium, and did not use the "underlined e" that ACLS had recommended.
  - The blog itself spells words like "ngiimi", "Apin diitiiku ha?" and "No aya siido ha?".
- Older published works were "neither consistent, nor … accurate". Abraham (1985, 1987) marked three tones (rising, level, falling) but missed vowel length and final glottal stop. — [Post and Kanno 2013](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)

**D. A third romanization on Wiktionary. Verified.**
- English Wiktionary's Category:Apatani lemmas has 60 entries spelled with ü for ɨ, ng for velar and final nasals, and tone accents. Examples are jómü, hünü, khü, küdi, lünü, méndü, alyang, byeyung, hijing, lémbo and nyímo. This matches neither the ALDC alphabet nor the Bible spelling. — [Wiktionary API, Category:Apatani lemmas](https://en.wiktionary.org/wiki/Category:Apatani_lemmas)

**E. Competing "official" claims: the Popi Sarmiñ Society script and the KIIJE TANII AGUN CHINSA primer. Reported only.**
- Wikipedia-derived pages say that "the only government of Arunachal Pradesh approved Apatani Script ('order No.EDA.41/96-97 Pt. dated Itanagar the 2nd Nov, 2010') is developed by the Popi Sarmiň Society and KIIJE TANII AGUN CHINSA is being used for elementary third language studies at schools in Ziro". — [Wikipedia: Apatani language (and mirrors)](https://en.wikipedia.org/wiki/Apatani_language). I did not see the government order or the primer.
- The PSS primer for middle classes was prepared using the recommendations of the ACLS 1997 symposium, and Apatani is approved as a third language in Ziro schools. — [ziminziro blog](https://ziminziro.blogspot.com/2015/07)
- Wikipedia's lead gives "Apatani (Apa Tani, Tanw)". It also says writers "can use the system as proposed by the ALDC or use the simplified system with minimum change and retaining English consonants". — [Wikipedia](https://en.wikipedia.org/wiki/Apatani_language); [search summary of Wikipedia mirrors](https://www.wikiwand.com/en/articles/Apatani_language)

**F. Tani Lipi, a pan-Tani script that is not Apatani-specific and not in Unicode.**
- Unicode document L2/10-146 is a 2010 preliminary proposal by Anshuman Pandey. It proposes 26 letters at U+115E0–U+115F9 and credits the script to Tony Koyu of Itanagar. — [unicode.org L2/10-146](https://www.unicode.org/L2/L2010/10146-tani-lipi.pdf). The script is not encoded in Unicode, and Unicode's pending-proposals page does not list it. — [unicode.org pending](https://www.unicode.org/pending/pending.html)
- An opinion piece by the Tani Language Foundation criticises Tani Lipi as a one-man project that "made no provision for tone representation". — [Arunachal Times ?p=266032, via search snippet](https://arunachaltimes.in/?p=266032). The direct fetch returned the paper's homepage, so this is not verified.
- A TaniLipi font is on GitHub under Apache-2.0, with a placeholder README. Its codepoints are presumably in the Private Use Area. — [TaniLipi/TaniLipiFont](https://github.com/TaniLipi/TaniLipiFont)
- ISO 15924 has no code for Tani Lipi; find.bible tracks it under the private-use code Qa51. — [find.bible/scripts/Qa51](https://find.bible/scripts/Qa51/)

**Mapping table between the conventions**

Sources: ALDC from [alphabets.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/alphabets.md); community spelling from [BSI Mark 1](https://www.bible.com/bible/1529/MRK.1.APATBSI) and [GlotCC](https://huggingface.co/datasets/cis-lmu/GlotCC-V1); Post and Kanno (P&K) from the [PDF](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download); Wiktionary from its [category](https://en.wiktionary.org/wiki/Category:Apatani_lemmas).

| Sound | ALDC 2015 (Tanw Aguñ) | Community / BSI NT / church web | DAL (Bouchery 2009) | P&K 2013 | Wiktionary |
|---|---|---|---|---|---|
| ɨ | w (Tanw, Kwle) | ii (Tanii, kiiley) | ii | ɨ | ü |
| ə | v (Takvr) | e, or ḛ in the BSI NT | ? | ə | ? |
| ŋ | q (qo "I", Qwi) | ng (ngo, ngiika) | ng | ŋ | ng |
| ɲ | z (Zatu, Azañ) | ny | ny | ɲ | ny |
| ʎ | f (Afo) | ly | ly? | ʎ | ly |
| x | x (Xui') | kh | kh | x | kh |
| tʃ / c | c (Ciru') | ch | ch? | c | c (cì) |
| nasalized vowel / final nasal | V + ñ (aguñ) | V + ñ, or n/ng in casual writing | ? | ñ (underspecified nasal), ã | ng |
| ʔ (glottal stop) | ' (La'ta') | usually unmarked | unmarked | ʔ, ˀ | ? |
| long vowel | VV (saati) | VV, inconsistent | partial | VV | ? |
| tone | acute = rising, grave = falling, unmarked = level | unmarked | some "phonetic transcriptions" | acute/grave (H/L) | acute/grave |

### Inferences
- **Recommendation for the web app.** Use ALDC as the canonical internal form, for four reasons:
  - Its letters map one-to-one onto phonemes.
  - It is the only officially approved standard (TSD/ACLS, 2015).
  - The largest openly licensed lexicon, Tanw Aguñ under CC BY 4.0, is written in it.
  - The Living Tongues and Living Dictionaries datasets also appear to use it, with forms such as "aamw [aamɨ]" and "ayóo twpè".
- **Display and input.** Show a "community spelling" mode alongside ALDC, because most users and the Bible will write ii, ng, ny, kh, ch and ly.
- **ALDC to community is nearly rule-based.** Apply: w → ii, v → e, q → ng, z → ny, f → ly, x → kh, c → ch. Keep ñ, or optionally write it as ng. Drop the apostrophe and the tone accents.
- **Community to ALDC is ambiguous, so it needs a lexicon-backed normalizer.** The main ambiguities:
  - "ii" can be ɨ (ALDC w) or long i (ALDC ii).
  - "e" can be /e/ or /ə/.
  - "ng" can be q, ñ+g, or n+g.
  - "ny" can be z or n+y.
  - The glottal stop and tone are simply absent in community spelling.
  - Practical approach: map both inputs to a reduced search key (tones stripped; w/ii → I; q/ng → N; z/ny → Y; and so on), then look up candidates.
- **ḛ in the BSI New Testament.** It probably renders the "underlined e" for /ə/ that ACLS recommended in 1997. This inference is based on the savetanii discussion and on where ḛ appears in the text; it is not confirmed by a primary source.
- **Tani Lipi is not practical.** It has no Unicode encoding and no tone marking, and nothing suggests the Apatani community uses it in any meaningful way.

### Gaps
- I could not obtain the ALDC pamphlet "An Introduction to Apatani Alphabet" (2015) or the 1997 ACLS recommendations. Whether ALDC has formal word-division rules is unknown.
- I did not see the Popi Sarmiñ Society primer "KIIJE TANII AGUN CHINSA" or Arunachal Government order EDA.41/96-97, so their letter inventory is unverified. The Wikipedia text making this claim is garbled.
- I did not systematically sample social media such as Facebook groups. The evidence for everyday spelling comes from church websites, the BSI New Testament, the GlotCC and FineWeb-2 crawls, and blogs.
- Omniglot's Apatani page ("Apatani (Tanw Aguñ)") returned HTTP 403, so I could not cross-check it.
- The BSI New Testament's use of "h" after vowels (mohpa, ahdu, ahkiñdo) may encode glottal stop or something else; I could not verify which.
- DAL's spelling of ə and ʎ is unverified.

## Q2. Which dictionaries and lexical resources exist, and which are obtainable and openly licensed?

### Takeaway
The best open resource is the Tanw Aguñ audio dictionary on GitHub (hacksparrow/language.apatani.org). It is CC BY 4.0, has about 4,035 entries with IPA, part of speech, English glosses and synonym/antonym/variant links, and 3,742 MP3s. The larger lexicons are not open: Bouchery's 2009 DAL (10,000+ entries and subentries, with hundreds of example sentences), the Living Tongues Talking Dictionary (about 4,157 entries, with audio, © Apatani community) and the Post and Kanno appendix (about 1,000 entries, © all rights reserved). Comparative wordlists (Lexibank, ASJP) are tiny.

### Cited Findings

**Tanw Aguñ (ALDC audio dictionary). Verified by cloning it.**
- Citation: "Tage Kanno, Hage Yaapa. 2015. Tanw Aguñ: An Audio Dictionary of the Apatani Language. Apatani Language Development Committee." The site footer reads "This work is an open-source project licensed under a Creative Commons Attribution 4.0 International License". — [language.apatani.org](http://language.apatani.org/)
- Source repo: [github.com/hacksparrow/language.apatani.org (gh-pages branch)](https://github.com/hacksparrow/language.apatani.org/tree/gh-pages). Download with `git clone -b gh-pages https://github.com/hacksparrow/language.apatani.org` (about 107 MB). My count of the clone:
  - **4,035 headword lines** in 26 Markdown files, `dictionary/a.md` … `z.md`.
  - **3,742 MP3s plus 1 WAV** under `sounds/words/<letter>/m/`, named after the headword (for example `aaba-apá.mp3`).
  - The last commit is 2016-03-15.
- Entry format: `__áagyá__ /áagjá/ _n._ entrance; door [_var._ háagyá]. _Mo mi áagyá ho da'fakwne to_ [Let him wait at the entrance.]` — [dictionary/a.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/dictionary/a.md)
- Part-of-speech counts from my parse: n. 2,149; v. 824; adj. 474; vr. (verb root) 388; adv. 101; pron. 63; num. 29. Cross-reference counts: syn. 452, var. 156, ant. 153, and 85 entries tagged "or." for loanword origin (Assamese, Hindi).
- Only **about 19–25 example sentence pairs** exist, all in `a.md`. The dictionary is a word-level resource.

**Apatani Talking Dictionary (Living Tongues Institute and Swarthmore). Partly verified.**
- Credits: Tage Kanno, Gregory D. S. Anderson and K. David Harrison. Suggested citation: Kanno, Anderson and Harrison (2015). Some entries use a second speaker, Tage Yassing. One listing gives 4,157 entries, 4,157 audio files and 201 images. The entry pages state "All content copyright © Apatani community. Do not distribute or reproduce without permission." — [talkingdictionary.swarthmore.edu/apatani (search summary of entry pages)](https://talkingdictionary.swarthmore.edu/apatani/?entry=448). The direct fetch failed with a TLS certificate error.
- Sample headwords from the same pages, "ayóo twpè" (pumpkin) and "goñpyañ" (close mouth), use ALDC letters (w, ñ). — [entry pages](https://talkingdictionary.swarthmore.edu/apatani/?entry=448)
- The Endangered Languages Project lists a newer address, talkingdictionaries.app/apatani. — [endangeredlanguages.com](https://endangeredlanguages.com/hi/node/109841/printable/print)

**Apatani on Living Dictionaries. Verified page, unverified export.**
- The list view has 208 pages at 20 entries per page, which suggests roughly 4,100 entries. Entries show the headword, a bracketed IPA form, part of speech and semantic-domain tags. Examples: "áakò [áakò] n, entrance; entry; door", "aamw [aamɨ] n, mango". — [livingdictionaries.app/apatani/entries/list](https://livingdictionaries.app/apatani/entries/list)
- The About page says only "No information yet". There is no visible license or public export, only Terms of Use. — [livingdictionaries.app/apatani/about](https://livingdictionaries.app/apatani/about)

**Dictionary of the Apatani Language (DAL), Pascal Bouchery with the Apatani Language Project and Society, 2009.**
- It was announced in July 2011 as published online with an English–Apatani index at apatani-language-society.com, with "approximately 10,000 entries and subentries", hundreds of illustrative sentences and a photographic "visual encyclopedia". — [TBL mailing list, 2011](https://listserv.linguistlist.org/pipermail/tibeto-burman-linguistics/2011-July/000074.html)
- Post and Kanno call it "the current 'best foot forward' in the documentation of Apatani lexicon". Phonetic transcriptions appear in "seemingly fewer than half" of the entries. — [Post and Kanno 2013](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)
- apatani-language-society.com did not resolve during this session. The PDF is listed on academia.edu. — [academia.edu/1846310](https://www.academia.edu/1846310/Dictionary_of_the_Apatani_Language)
- A third-party repo includes a 3.3 MB copy, `Dictionary-of-the-Apatani-Language.pdf`. According to its extractor script, pages 14–394 are Apatani–English and pages 395–713 are the English–Apatani index. — [tade10/apatani-translator](https://github.com/tade10/apatani-translator)
- License: none found. The online announcement gives no terms, so treat it as all rights reserved.

**Post and Kanno (2013), Appendix B.**
- Citation: "Apatani phonology and lexicon, with a special focus on tone", *Himalayan Linguistics* 12(1): 17–75. Appendix B is "an Apatani lexicon of just over 1,000 entries" in IPA-style transcription with tones, some with example sentences (for example "moo hèmpə́r kae do. 'He's very big.'"). The PDF says "© 2013. All rights reserved. This Portable Document Format (PDF) file may not be altered in any way." — [PDF (eScholarship / Himalayan Linguistics)](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download); [escholarship.org/uc/item/48s3p0z2](https://escholarship.org/uc/item/48s3p0z2)
- The PDF downloads freely (1.9 MB), but the text is two-column layout and the extracted IPA characters are garbled.

**P. T. Abraham (1987), Apatani–English–Hindi Dictionary (CIIL).**
- It is listed in CIIL's Bhasha Sanchika repository at handle 1/9163, but the handle returned 404. — [sanchika.ciil.org/handle/1/9163](https://sanchika.ciil.org/handle/1/9163)
- The PDF mirror linked from Wikipedia (rb.rowbory.co.uk/…/Apatani dictionary Abraham 1987.pdf) also returned 404. — [Wikipedia external links](https://en.wikipedia.org/wiki/Apatani_language)
- Post and Kanno judge Abraham's transcriptions inconsistent. — [Post and Kanno 2013](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)

**Community dictionaries, not located.**
- T. Kani and Habuñ (1995), an English–Apatani dictionary, and T. Kani, P. Kani et al. (1994), a grammar. — [Post and Kanno 2013](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)
- The "Habung Donyi" (HD) dictionary, 2nd edition. — [savetanii blog](https://savetanii.blogspot.com/2009/02/very-basics-of-tanii-syntax-sentence.html)
- An "Apatani-English Dictionary" at henkako.com, which survives only on the Wayback Machine. — [Wikipedia ref](https://en.wikipedia.org/wiki/Apatani_language). The archive.org fetch was blocked.

**Comparative and wordlist datasets. Verified through raw CLDF files.**
- Lexibank peirosst lists "Apatari" (apat1240) with 108 forms, CC-BY-NC-4.0. — [lexibank/peirosst](https://github.com/lexibank/peirosst)
- Lexibank zhangst has 82 Apatani forms, CC-BY-4.0. The values are starred, reconstruction-style forms (for example "*mey" for "ash"), so they are not usable as surface words. — [lexibank/zhangst](https://github.com/lexibank/zhangst)
- Lexibank diacl has 19 forms, CC-BY-4.0. — [lexibank/diacl](https://github.com/lexibank/diacl)
- Lexibank suntb has no Apatani variety, and neither does sagartst. — [lexibank/suntb languages.csv](https://github.com/lexibank/suntb)
- ASJP has an Apatani wordlist, roughly 40 items in ASJPcode, downloadable as JSON or RDF. — [asjp.clld.org/languages/APATANI](https://asjp.clld.org/languages/APATANI)
- Wiktionary has 60 Apatani lemmas (CC BY-SA). The Kaikki page kaikki.org/dictionary/Apatani/ returned 404. — [Wiktionary category](https://en.wiktionary.org/wiki/Category:Apatani_lemmas)
- On Hugging Face, `lbourdois/panlex` is tagged language:apt, but I did not inspect the apt content. — [HF datasets filter language:apt](https://huggingface.co/datasets?language=language:apt)
- Glosbe has an apt→en dictionary page that claims "translated sentences" from parallel corpora. I did not measure its size or provenance. — [glosbe.com/apt/en](https://glosbe.com/apt/en)

**Other GitHub repos**
- tade10/apatani-translator (updated Apr 2026, no license) contains:
  - `apatani_words.csv`: 8,972 rows, scraped from Tanw Aguñ and extracted from the DAL PDF.
  - `english_apatani_index.csv`: 4,766 rows, from the DAL index.
  - `apatani_sentences.csv`: 1,016 pairs, mostly DAL example sentences plus some parsing noise.
  - `apatani_data.csv`: 90 hand-written phrase pairs.
  - A Flask lookup-and-fuzzy-match translator.
  - Source: [github.com/tade10/apatani-translator](https://github.com/tade10/apatani-translator)
- Three related GitHub repos are empty: `joramkaku99/Indigenous-Polyglot-Dictionary` ("Nyishi, Galo, Apatani, Adi, English, Hindi", size 0), `biswakim/…Apatani-Language-Learning-and-Translation` (size 0), and the Hugging Face model `HagePoya/Neural_Mchine_Translation_for_low_Resource_Apatani_Language` (Apache-2.0, README only, created 27 Apr 2026). — [GitHub API](https://github.com/joramkaku99/Indigenous-Polyglot-Dictionary); [HF model](https://huggingface.co/HagePoya/Neural_Mchine_Translation_for_low_Resource_Apatani_Language)

### Inferences
- **Tanw Aguñ** (CC BY 4.0) is the only lexicon that can legally ship in an open web app with audio. Attribution: "Tage Kanno, Hage Yaapa / ALDC 2015". About 4,000 headwords cover a core vocabulary but not productive verb morphology. The Living Tongues and Living Dictionaries data appear to be a superset or later revision by the same lead author, Tage Kanno, but are © Apatani community; a data-sharing agreement through Tage Kanno, ALDC or Living Tongues would be the way to get them.
- **DAL** is the richest source, with 10k+ items and about 1,000 example sentences in the extracted CSV. It has no license, and tade10's redistribution of the PDF does not make it reusable. Getting permission from Bouchery or the Apatani Language Society would substantially improve coverage.
- **DAL and the BSI text share the same spelling family** (ii, kh, ng, ny). An app trained on them needs the normalizer described in Q1 to match ALDC data.

### Gaps
- The exact current entry counts and export terms of talkingdictionaries.app/apatani and livingdictionaries.app/apatani. Living Dictionaries has an export function for dictionary managers, but I did not confirm whether a public export or license exists.
- Whether language.apatani.org's live site has diverged from the 2016 GitHub snapshot. tade10's scraper targets the live site.
- The availability of Abraham (1987) as a scan anywhere other than the dead links.
- STEDT (stedt.berkeley.edu) Apatani holdings were not checked, because I ran out of time. STEDT is known to include Tani data from Sun (1993), but I did not verify an Apatani count.
- PanLex's apt sources and size were not inspected.

## Q3. Which texts and parallel corpora exist (Bible, folktales, school texts, web)?

### Takeaway
The only sizeable parallel text is the BSI Apatani New Testament ("NITI GONTU", 2014, 27 books, about 7,950 verses). It is on YouVersion (version 1529) under "© The Bible Society of India, 2014 … All rights reserved", and it is not on eBible. Everything else is small: GRN gospel audio (no text), a few hundred to about 1,000 dictionary example sentences, blog folktales (monolingual), and Baptist church web pages. School primers exist but are not online.

### Cited Findings
- **The BSI New Testament on YouVersion.** It is "NITI GONTU N.T. (BSI)", abbreviation APATBSI, version ID 1529, with 27 New Testament books. Chapter pages state "Copyright © The Bible Society of India, 2014. Used by permission. All rights reserved worldwide." I saw no audio on the chapter page. Printed copies are available from BSI. — [bible.com/versions/1529](https://www.bible.com/en-GB/versions/1529); [bible.com/bible/1529/MRK.1.APATBSI](https://www.bible.com/bible/1529/MRK.1.APATBSI)
- **Joshua Project** dates the translation work to 2004–2014. It reports no complete Bible, no audio Bible and no JESUS film, and lists Android and iOS Bible apps. — [joshuaproject.net/languages/apt](https://www.joshuaproject.net/languages/apt)
- **eBible.org** has no apt translation: no row for "apt" or "Apatani" in its translations.csv catalogue of 1,562 rows. — [ebible.org/Scriptures/translations.csv](https://ebible.org/Scriptures/translations.csv)
- **find.bible** lists the Apatani New Testament CL (BSI, 2014, ID APTNEW) and GRN audio. It also lists an "Apma New Testament (NITI GONTU N.T)" (APPNEW, 2016) under Apatani. Apma is a Vanuatu language (ISO app), so this looks like a catalogue error. — [find.bible/languages/apt](https://find.bible/languages/apt/)
- **Global Recordings Network** (language 682 / apt) has "Good News" (40 illustrated sections, about 50 min) and "Words of Life 2" (13 tracks, about 57 min, with songs). MP3 sets are about 98 MB, with a 27 MB low-bitrate version. The terms let you copy freely for personal or local ministry use if not modified or sold. There are no transcripts. — [globalrecordings.net/en/language/682](https://globalrecordings.net/en/language/682); [program 62788](https://globalrecordings.net/en/program/62788); [program 62787](https://www.globalrecordings.net/en/program/62787)
- **ScriptureEarth** returned HTTP 406 to my automated request, so it is unverified.
- **Tage Kanno's folk-tale blog "Apatani Aguñ"** has 37 posts from 2011–2016: 7 in 2011, 3 in 2012, 3 in 2014, 7 in 2015 and 17 in 2016. They are folk tales and fables in ALDC spelling, one adapted from the Panchatantra, and are credited "Kenwbo: Pura Lailyang". The texts are monolingual, with no license stated. — [tanw-agun.blogspot.com](https://tanw-agun.blogspot.com/)
- **savetanii blog (2009).** Grammar posts with about 12 Apatani sentences translated into English plus about 20 glossed phrases, in community spelling. — [savetanii.blogspot.com](https://savetanii.blogspot.com/2009/02/very-basics-of-tanii-syntax-sentence.html)
- **Apatani Baptist Association, abaziro.org/apt/.** Apatani-language pages, including hymn pages such as "apatani-kristan-biisi" and "siinyañ-siilo-ka-apatani-biisi". They appear as source URLs in FineTranslations; the domain did not resolve during this session. — [HF FineTranslations apt_Latn rows](https://huggingface.co/datasets/HuggingFaceFW/finetranslations)
- **Other web text sources** found as crawl URLs: savetanii.blogspot.com, tanw-agun.blogspot.com, apatani.in, shaansepoetry.ucoz.com and bible.com. — [same](https://huggingface.co/datasets/HuggingFaceFW/finetranslations)
- **Dictionary example sentences:**
  - Tanw Aguñ: about 19–25 pairs, CC BY 4.0. — [dictionary/a.md](https://github.com/hacksparrow/language.apatani.org/blob/gh-pages/dictionary/a.md)
  - tade10's extraction: 1,016 pairs, mostly DAL, unlicensed, with parsing noise (for example botanical notes paired as "translations"). — [apatani_sentences.csv](https://github.com/tade10/apatani-translator)
  - Post and Kanno's Appendix B contains a few dozen illustrative phrases. — [PDF](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)
- **School material.** The Popi Sarmiñ Society primers (2005 edition) and "KIIJE TANII AGUN CHINSA" are used for third-language classes in Ziro. I found no digital copy. — [savetanii](https://savetanii.blogspot.com/2009/02/very-basics-of-tanii-syntax-sentence.html); [Wikipedia](https://en.wikipedia.org/wiki/Apatani_language)

### Inferences
- **For MT training, the New Testament is the only multi-thousand-sentence parallel source.** Scraping YouVersion verse by verse and aligning it with an English Bible is technically easy, but it would breach "All rights reserved". Use in a public app needs written permission from BSI. Private, non-redistributed research use is a judgment call for the user. The NT also adds domain bias (religious register) and community spelling (ii/ng/ny), which would need normalizing to ALDC.
- **An open English↔Apatani translator** will realistically be dictionary- and rule-driven, or LLM-plus-dictionary, rather than a trained NMT model. The open parallel data is a few dozen sentences; the restricted data is about 8k NT verses plus about 1k DAL sentences.

### Gaps
- The exact NT verse count was not taken from the source. About 7,950 is the standard NT verse total, not a count of APATBSI.
- Whether BSI has released the NT text to DBL (the Digital Bible Library) under a licence that a project could request.
- I found no Apatani newspapers, magazines or Old Testament portions.
- The Apatani hymnbook was not located as a digital text, beyond the ABA web pages.
- JW.org was not checked. No Apatani appears in any listing I saw.

## Q4. What do NLP platforms and web-scale corpora cover (Hugging Face, OPUS, FLORES/NLLB, Tatoeba, Wikipedia, Indic initiatives)?

### Takeaway
Coverage is almost nil. Apatani is absent from OPUS, FLORES+, Tatoeba, eBible and the Wikipedia Incubator. Hugging Face has only tiny language-ID crawl slices in community spelling: GlotCC (24 documents), FineWeb-2 (one 30 KB shard) and FineTranslations (34 rows of LLM English translations). I found no Bhashini or AI4Bharat Apatani resource.

### Cited Findings
- **Hugging Face, language:apt datasets.** The tag returns 20 datasets, mostly massively multilingual: fineweb-2, GlotCC-V1, finepdfs, finetranslations, DCAD-2000, panlex, mms_ulab_v2 (unlabelled speech) and Wiktionary dumps. A search for "apatani" returns no datasets. — [HF API datasets?filter=language:apt](https://huggingface.co/datasets?language=language:apt)
- **GlotCC-V1 `apt-Latn`**: 24 documents in a 37 KB parquet file. The content is Baptist church histories (for example "Hari Baptist Gyoliñkoniiñ…"). — [cis-lmu/GlotCC-V1](https://huggingface.co/datasets/cis-lmu/GlotCC-V1)
- **FineWeb-2 `apt_Latn`**: a single 30 KB train parquet. — [HuggingFaceFW/fineweb-2](https://huggingface.co/datasets/HuggingFaceFW/fineweb-2)
- **FineTranslations `apt_Latn`**: 34 rows of machine (LLM) English translations of crawled Apatani pages, 18 of which come from abaziro.org. The outputs look fluent but are unverified, and some English renderings appear invented. — [HuggingFaceFW/finetranslations](https://huggingface.co/datasets/HuggingFaceFW/finetranslations)
- **FineWeb-2 licence.** It is ODC-By, so the apt slices can be reused with attribution, subject to the underlying web copyright. — [HuggingFaceFW/fineweb-2](https://huggingface.co/datasets/HuggingFaceFW/fineweb-2)
- **OPUS**: the API returns `{"corpora":[]}` for source=apt, and apt is not in OPUS's list of 1,064 languages. — [opus.nlpl.eu API](https://opus.nlpl.eu/opusapi/?source=apt)
- **FLORES+**: the dev/ directory has 234 files and none is apt. NLLB-200 is built on the FLORES-200 language list, so it does not include Apatani either. — [openlanguagedata/flores_plus](https://huggingface.co/datasets/openlanguagedata/flores_plus)
- **Tatoeba**: the API rejects "apt" with "Invalid language code 'apt'". — [api.tatoeba.org](https://api.tatoeba.org/unstable/sentences?lang=apt&sort=created)
- **Wikipedia**: the Incubator page Wp/apt shows "'apt' Wikipedia (unknown language code)", so there is no test Wikipedia. — [incubator.wikimedia.org/wiki/Wp/apt](https://incubator.wikimedia.org/wiki/Wp/apt)
- **Meta speech models**: the model `facebook/mms-tts-apt` does not exist (the HF API returns 401). I found no "apt" or "Apatani" in the Omnilingual MT paper text (arXiv 2603.16309), although that paper does not print its full language list. — [arXiv 2603.16309](https://arxiv.org/pdf/2603.16309)
- **Hugging Face models tagged apt** are only multilingual language-ID and encoder models: GlotLID, mmBERT and XEUS. — [HF models filter apt](https://huggingface.co/models?other=apt)
- **Bhashini and AI4Bharat** (IndicCorp, Sangraha, IndicTrans2): web search found no Apatani resource. — [web search results](https://glosbe.com/apt/en)

### Inferences
- **The HF crawl slices** are mainly useful as a sample of real community spelling for building the normalizer, and as a small LM-adaptation corpus. They are not useful for parallel training.
- **GlotLID** covers apt, so it could detect Apatani input. Its training data is mostly Bible-derived, so it will be biased toward community spelling.

### Gaps
- I did not inspect the apt content of PanLex on Hugging Face or of mms_ulab_v2. The latter likely holds unlabelled Bible-audio speech; speech is covered in a sibling note.
- I did not check the Bhashini catalogue directly, because it is a JavaScript application.
- I could not determine whether the Omnilingual MT language list includes apt.

## Q5. Which archive holdings contain Apatani recordings or transcribed texts (OLAC, ELAR, PARADISEC, CIIL, Kaipuleohone)?

### Takeaway
PARADISEC collection CCLD08, Tadu Rimi's documentation of tapyo salt-making, is reported as open access with time-aligned Apatani transcriptions and English translations. It is the most promising archive source of genuine parallel Apatani–English text, but it is small and I could not open the catalogue. CIIL's National Tape Archive holds 1975 audio without transcription. I confirmed no ELAR or Kaipuleohone Apatani deposit, and the OLAC aggregator blocked automated access.

### Cited Findings
- **PARADISEC CCLD08**, "a documentation of tapyo" by Dr Tadu Rimi, an Apatani community member. It contains several hours of audio and video interviews, "many of which include time-aligned annotations (Apatani transcriptions and English translations)", and is listed as open access. Item CCLD08-04 contains traditional Apatani folksongs from Bulla village. — [researchdata.edu.au record](https://researchdata.edu.au/a-documentation-an-tapyo-apatani/4009862); [catalog item CCLD08/01](https://admin-catalog.paradisec.org.au/collections/CCLD08/items/01) (via search summary). The direct catalogue fetch landed on a login page.
- **CIIL National Tape Archive**: "Words and sentences in Apatani", a 1975 monologue as a 613.84 MB WAV file, directly downloadable. No transcription is mentioned and no licence is given beyond the End User Agreement. — [sanchika.ciil.org item](https://sanchika.ciil.org/items/63a7a463-a500-4289-ae5b-d5d0799094ca)
- **Endangered Languages Project** lists the online audio dictionary, video materials and a "Terms of Address" resource. — [endangeredlanguages.com](https://endangeredlanguages.com/hi/node/109841/printable/print)
- **OLAC** (language-archives.org/language/apt) returned a bot-detection challenge. — [OLAC](http://www.language-archives.org/language/apt)
- **Glottolog** classifies Apatani as Sino-Tibetan > Macro-Tani > Tani > Pre-Western Tani > Western Tani. — [glottolog apat1240](https://glottolog.org/resource/languoid/id/apat1240)

### Inferences
- **CCLD08 is worth pursuing.** Its annotations are probably ELAN (.eaf) files. If they are under open-access PARADISEC conditions, they could supply some hundreds of natural-speech sentence pairs (probably in ALDC-like or IPA spelling). PARADISEC requires a free account to download.

### Gaps
- No ELAR, Kaipuleohone or CoRSAL Apatani deposits were confirmed. These catalogues were not searched directly.
- Mark Post's Tani field data (for example Proto-Tani materials) was not located as an archive deposit.
- The CCLD08 item count, the number of annotated files and the licence wording are unverified.

## Q6. Consolidated inventory: what is practically usable in an open web app?

### Takeaway
Ship with Tanw Aguñ (CC BY 4.0, about 4k entries, 3.7k audio clips). Store and display text in ALDC spelling, with a community-spelling transliteration layer. Treat the BSI New Testament, DAL, the Living Tongues dictionary and the PARADISEC annotations as "permission needed" upgrades.

### Cited Findings

| Resource | URL | Size | Format | Licence / terms | Audio | Open-app feasibility |
|---|---|---|---|---|---|---|
| Tanw Aguñ (ALDC, Kanno and Yaapa 2015) | [GitHub gh-pages](https://github.com/hacksparrow/language.apatani.org/tree/gh-pages) | 4,035 entries; about 20 example pairs | Markdown (headword /IPA/ POS gloss [syn/var/ant]) plus MP3 | CC BY 4.0 ([site footer](http://language.apatani.org/)) | 3,742 MP3s | **Yes**: clone and parse |
| Apatani Talking Dictionary (Living Tongues) | [swarthmore](https://talkingdictionary.swarthmore.edu/apatani/?entry=448) / talkingdictionaries.app/apatani | about 4,157 entries, 201 images (reported) | web | "© Apatani community … Do not distribute" | yes, per entry | Needs permission |
| Living Dictionaries: Apatani | [livingdictionaries.app/apatani](https://livingdictionaries.app/apatani/entries/list) | about 4,100 (208 pages × 20) | web, IPA, POS, domains | none stated | not seen | Needs permission or terms check |
| DAL (Bouchery / Apatani Language Society 2009) | [academia.edu](https://www.academia.edu/1846310/Dictionary_of_the_Apatani_Language) | 10,000+ entries and subentries, 713 pp. | PDF | none (treat as all rights reserved) | no | Needs permission |
| Post and Kanno 2013, Appendix B | [PDF](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download) | about 1,000 entries | PDF (IPA, tones) | © 2013, all rights reserved | no | Reference only |
| Abraham 1987 (CIIL) | [sanchika handle (404)](https://sanchika.ciil.org/handle/1/9163) | unknown | print | CIIL | no | Not located |
| BSI NT "NITI GONTU" | [bible.com/versions/1529](https://www.bible.com/en-GB/versions/1529) | 27 books | web/app | © BSI 2014, all rights reserved | not on chapter page | Needs BSI permission |
| GRN audio | [globalrecordings.net/en/language/682](https://globalrecordings.net/en/language/682) | about 107 min | MP3 | free to copy, not to modify or sell | yes | Audio only, no text |
| Kanno folk-tale blog | [tanw-agun.blogspot.com](https://tanw-agun.blogspot.com/) | 37 posts | HTML | none stated | no | Monolingual; ask the author |
| GlotCC / FineWeb-2 / FineTranslations apt | [GlotCC](https://huggingface.co/datasets/cis-lmu/GlotCC-V1), [FW2](https://huggingface.co/datasets/HuggingFaceFW/fineweb-2), [FT](https://huggingface.co/datasets/HuggingFaceFW/finetranslations) | 24 docs; 30 KB; 34 rows | parquet | ODC-By plus source copyright | no | Spelling samples only |
| Lexibank peirosst / zhangst / diacl; ASJP; Wiktionary | [peirosst](https://github.com/lexibank/peirosst), [zhangst](https://github.com/lexibank/zhangst), [ASJP](https://asjp.clld.org/languages/APATANI), [Wiktionary](https://en.wiktionary.org/wiki/Category:Apatani_lemmas) | 108 / 82 / 19 forms; about 40; 60 lemmas | CLDF CSV, JSON | CC-BY-NC / CC-BY / CC-BY; CC BY-SA | no | Marginal |
| PARADISEC CCLD08 (Tadu Rimi) | [researchdata.edu.au](https://researchdata.edu.au/a-documentation-an-tapyo-apatani/4009862) | several hours | AV plus time-aligned annotations | open access (reported) | yes | Promising; needs an account |
| tade10/apatani-translator | [GitHub](https://github.com/tade10/apatani-translator) | 8,972 words; 1,016 sentences; 4,766 index rows | CSV | none; redistributes DAL | no | Do not reuse; it does show the extraction approach |

### Inferences
- **Minimum viable open stack:**
  - Tanw Aguñ for headwords, glosses and audio, credited as CC BY 4.0.
  - An ALDC ⇄ community-spelling transliterator built on the Q1 table.
  - Fuzzy matching on a reduced phonological key.
  - A curated phrasebook written fresh with native speakers.
- **Highest-value outreach targets:**
  - Tage Kanno, the ALDC and the ACLS: the newer Talking Dictionary and Living Dictionaries data, and orthography confirmation.
  - The Bible Society of India: the NT text licence.
  - Pascal Bouchery or the Apatani Language Society: DAL.
  - Tadu Rimi: the PARADISEC annotations.

### Gaps
- Licence terms for every non-CC resource need direct confirmation from the rights holders. Nothing found online grants reuse.
