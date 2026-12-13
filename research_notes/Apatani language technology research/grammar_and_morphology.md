# Apatani (Tanii, ISO 639-3 apt) grammar and morphology: notes for a rule-based English↔Apatani translator, with checks of the app's forms

Research date: 2026-12-13. Scope: Apatani only. Where Tani comparison appears it is labelled.

**Primary sources used (reliability):**
- **P&K 2013.** Mark W. Post & Tage Kanno, "Apatani phonology and lexicon, with a special focus on tone", *Himalayan Linguistics* 12(1): 17–75. Peer-reviewed, Bulla (Tajang) dialect, about 1,000-entry lexicon with grammatical morphemes and example sentences. Reliability: **high**. [P&K 2013](https://escholarship.org/uc/item/48s3p0z2) ([PDF](https://journalpub.escholarship.org/himalayanlinguistics/article/34917/galley/26034/download)).
- **DAL.** *Dictionary of the Apatani Language* (Apatani-English, with an English-Apatani index), Apatani Language Project / Pascal Bouchery, 2009. 713 pp.; the PDF was compiled in 2012. It has hundreds of grammatical entries (case markers, verb suffixes, particles) with example sentences and translations. Reliability: **high** for usage and glosses. Its romanization underspecifies tone, length and glottal stop (P&K 2013 §2). [DAL PDF](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **Grambank / WALS.** Typological codings of P. T. Abraham's *Apatani Grammar* (CIIL Grammar Series 12, 1985, xi+187 pp.), with page references. Reliability: **high** as codings, but **secondary**: I could not read Abraham's text itself. [Grambank apat1240](https://grambank.clld.org/languages/apat1240) (values read from the [Grambank CLDF data](https://github.com/grambank/grambank)); [WALS apt](https://wals.info/languoid/lect/wals_code_apt) (values from the [WALS CLDF data](https://github.com/cldf-datasets/wals)); [CIIL catalogue record](https://sanchika.ciil.org/items/3ac99dbe-8c1b-4eee-9865-d132ef7937bd/full).
- **Omniglot.** Gives the Modified Roman Script (MRS) letter chart and a numerals list compiled from Abraham 1987, Simon 1972 and DAL. Reliability: **medium** (aggregator). [Omniglot alphabet](https://omniglot.com/writing/apatani.htm); [Omniglot numbers](https://omniglot.com/language/numbers/apatani.htm).
- **Community sources.** The "Speak Apatani" blog: [speakapatani 2009](https://speakapatani.blogspot.com/2009). Living Dictionaries Apatani: [LD entry "aro' paco"](https://livingdictionaries.app/apatani/entry/qtjw01JBkHv1uydutkdb). Reliability: **low–medium**.

**Notation used below:**
- **P&K forms** are IPA-like. Acute = H tone, grave = L tone, ʔ = glottal stop, ñ = underspecified nasal.
- **DAL forms** use: ii = ɨ, kh = x, ng = ŋ, ny = ɲ, ch = c, j = ǰ.
- **MRS (the app's spelling)** uses: w = ɨ, q = ŋ, z = ɲ, f = ly /ʎ/, v = ə, x = x, c = c, j = ǰ, ' = ʔ, -ñ = nasal.
- Segmentation and glosses marked "(seg. mine)" are my own analysis; all other glosses and translations are the source's.

---

## Q1. How are Apatani forms written, and how do the app's spellings map onto the scholarly sources?

### Takeaway
The app uses the community **Modified Roman Script (MRS)**: q = /ŋ/, z = /ɲ/, f = /ʎ/ (= "ly"), w = /ɨ/, v = /ə/, ' = /ʔ/, -ñ = nasal. It mixes in the DAL digraph "ii" for /ɨ/ in some words (qiika, niika, niida, dwtiiku). Once decoded, most of the app's forms match P&K 2013 and the DAL.

### Cited Findings
- **The MRS chart.** It is a modified Roman alphabet that Omniglot calls the Modified Roman Script; Apatani had no standard spelling until the early 21st century — [Omniglot](https://omniglot.com/writing/apatani.htm).
  - Letter values: A a [a], B b [b], C c "cha" [c], D d [d], E e [e], F f "ly" [ʎ], G g [g], H h [h], I i [i], J j [ɟ], K k [k], L l [l], M m [m], N n [n], O o [o], P p [p], Q q "nga" [ŋ], R r [r], S s [s], T t [t], U u [u], V v [ə], W w [ɨ], X x "xa" [x], Y y [j], Z z "nya" [ɲ], ’ = [ʔ], -ñ = nasalization.
  - The chart's title for the language is "Tanw Aguñ" ([tanɨ aɡũ]).
  - Omniglot adds that /ŋ/ is also written ng, /c/ also ch, and /ɨ/ also ii or ü.
  - Some texts mark a rising tone with an acute accent and a falling tone with a grave accent.
- P&K note that "w = ɨ" is a feature of at least one current Apatani Romanization proposal, also used by Galo and Nyishi writers (e.g., village names Dwbo, Swbe, Bwrw) — [P&K 2013, fn. 3](https://escholarship.org/uc/item/48s3p0z2).
- In the emerging community orthography, ñ marks the underspecified nasal and the palatal nasal is usually written ny — [P&K 2013, fn. 12](https://escholarship.org/uc/item/48s3p0z2).
- **DAL romanization.** It treats ii, ch, kh and ng as single letters, in the sort order a b ch d e g h i ii j k kh l m n ng o p r s t u w y z — [DAL p. viii–ix](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - P&K describe DAL's romanization as "ii = ɨ, kh = x" and say it underdetermines the phonology (no tone; length and glottal stop inconsistent) — [P&K 2013 §2](https://escholarship.org/uc/item/48s3p0z2).
- **DAL's word division.** DAL writes a verb plus all its suffixes as one word (e.g., *diibalado* 'they are eating together' = dii-ba-la-do). Each suffix gets its own hyphen-prefixed entry (e.g., *-lado*) — [DAL p. viii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **A community blog's conventions** (non-MRS): ch, kh, ng digraphs; ii as the special vowel; and h after a vowel to mark tone or length (e.g., a / aa / ah) — [speakapatani blog, Oct 2010](https://speakapatani.blogspot.com/2010/10).

### Inferences
**Decoding table for the translator (app MRS → P&K → DAL):**

| MRS (app) | P&K | DAL | Value |
|---|---|---|---|
| q | ŋ | ng | velar nasal |
| z | ɲ | ny | palatal nasal |
| f | ly | ly | palatal lateral [ʎ] |
| w | ɨ | ii | high central vowel |
| x | x | kh | velar fricative |
| c | c | ch | palatal stop |
| j | ǰ | j | palatal affricate |
| ' | ʔ | (unmarked) | glottal stop |
| ñ | ñ | n / ng | underspecified nasal |

**Recommendations for the app's spelling:**
- **Pick one convention for /ɨ/.** Either w throughout (MRS: qwka, nwka, dwtwku, nwda) or ii throughout (DAL: ngiika, niika, diitiiku, niida). Right now the app mixes the two.
- **Treat tone marks as optional.** P&K mark H and L per morpheme. Community writing (DAL, blogs) generally omits tone.
- **Don't mix tone conventions.** Grave and acute marks in the app (mò, azì, nwtañpà) are not used consistently. They should either follow P&K's per-syllable H/L marking or be dropped.

### Gaps
- I found no official, published MRS standard document with examples; the letter chart comes via Omniglot only.
- The status of MRS against Tani Lipi, and against other Apatani Roman proposals (e.g., the Kani grammar, Popi Sarmin Society revisions), was not established.

---

## Q2. Word order, noun-phrase order, clause combining, relative clauses, questions, negation, imperatives

### Takeaway
Apatani is **SOV**, strongly suffixing and postpositional.
- **Noun phrase:** noun–adjective, noun–numeral (as a classifier–numeral compound), and a prenominal genitive possessor.
- **Demonstratives** appear both before the noun (with -ka) and after it (si/hii).
- **Questions:** polar questions take a clause-final particle (ha, lo); wh-words stay in situ.
- **Negation:** a verbal suffix -ma placed before the tense suffixes.
- **Prohibitive:** a dedicated suffix -yo.
- **Clauses** chain with suffixes and conjunctions such as -la / lala / hela / -lyi ho / koda.

### Cited Findings
**Typological codings (WALS, from Abraham 1985):**
- Word order: SOV, SV, OV, with postpositions — [WALS 81A/82A/83A/85A](https://wals.info/languoid/lect/wals_code_apt) (Abraham 1985:121, 23, 35).
- Noun phrase: Genitive–Noun, Noun–Adjective, Demonstrative–Noun, Noun–Numeral, Relative clause–Noun, Degree word–Adjective — [WALS 86A–91A](https://wals.info/languoid/lect/wals_code_apt) (Abraham 1985:49, 124–125, 29, 26, 131).
- Polar question particle is clause-final; interrogative phrases are not initial; adverbial subordinators are final words — [WALS 92A, 93A, 94A](https://wals.info/languoid/lect/wals_code_apt) (Abraham 1985:103–104, 138–139).
- Negation is a suffix (SO[V-Neg]). The prohibitive is coded "special imperative + special negative". The imperative is "second person number-neutral" — [WALS 112A, 143A, 144L, 71A, 70A](https://wals.info/languoid/lect/wals_code_apt) (Abraham 1985:101–103, 108).
- Strongly suffixing; tense-aspect are suffixes; nominal plural is a separate plural word; no case affixes (case is marked by postpositional particles) — [WALS 26A, 69A, 33A, 51A](https://wals.info/languoid/lect/wals_code_apt).

**Typological codings (Grambank, from Abraham 1985):**
- N–Num (GB024); Dem–N (GB025); Possessor–Possessed (GB065); N–Adj (GB193); N–'all' (GB203); postpositions present (GB075) — [Grambank apat1240](https://grambank.clld.org/languages/apat1240).
- Verb-final transitive order; the same order in main and subordinate clauses; fixed order of core arguments (GB133, GB134, GB136) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:121–141).
- Content interrogatives occur in situ (GB326); there is a clause-final polar particle (GB263); polar questions are not marked by intonation alone (GB257 = 0) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:103–105).
- Relative clauses can precede the noun (GB328 = 1) but are coded as unable to follow it (GB327 = 0) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:130–133).
- No verb agreement with S/A/P (GB089–GB094 all 0). No inclusive/exclusive (GB028 = 0). No gender in pronouns (GB030 = 0) — [Grambank](https://grambank.clld.org/languages/apat1240).
- Prohibitive differs from declarative negation (GB139 = 1). Standard negation is by affix (GB107 = 1), and also coded as possible with an inflecting auxiliary (GB298 = 1) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:103, 107–108).
- A morphological passive exists and the agent can be overt (GB147, GB304) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:139–140).

**Clause structure from DAL examples** (seg. mine where marked):
- *Mo lemba ho dudu.* 'He/she lives in a village.' — 3SG village LOC live-IPFV — [DAL s.v. ho](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- *Ngo ngiika ajin mi tasan soye mi bito.* 'I gave one necklace to my friend.' — 1SG 1SG.GEN friend ACC necklace CLF:long-one ACC give-PST.1SG (seg. mine). This shows the S IO DO V order, with mi on both objects — [DAL s.v. mi](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- *Tage sɨka book mi ŋɨpa bitɨʔ.* 'Tage gave this book to me.' — Tage this.GEN book ACC 1SG.DAT give-PFV (seg. mine) — [P&K 2013, lexicon s.v. pà](https://escholarship.org/uc/item/48s3p0z2).
- *Tage sɨka book mi ŋɨmi biɨ.* 'Tage gave this book to me.' Here the recipient takes the accusative form ŋɨmi — [P&K 2013, s.v. -ɨ](https://escholarship.org/uc/item/48s3p0z2).

**Noun-phrase internals:**
- Possessor before noun: *ŋɨka axa ǰa oho* 'my eldest son' — 1SG.GEN elder ORD son — [P&K 2013, s.v. ǰáa](https://escholarship.org/uc/item/48s3p0z2).
- Adjective after noun: DAL *Inka kayebo sanii* 'Those big trees' (seg.: that.GEN big-NMLZ tree). The DAL entry for -bo puts the adjective-nominal before the noun here, which shows some flexibility. *Hime aya.* 'Good boy.' has N–Adj order — [DAL s.v. aya, -bo](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Numeral (classifier compound) after noun:
  - *sɨɨ dórɲì* 'two cows' — cow CLF:animal-two — [P&K 2013, s.v. dór-](https://escholarship.org/uc/item/48s3p0z2).
  - *Ngiipa pen soye bazar hokii riibiilya.* 'Buy one pen for me from the market.' — [DAL s.v. -lya](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - *hime ako* 'one boy' — [DAL s.v. -niin](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Demonstratives, two patterns:
  - **Prenominal** genitive-form demonstrative (siika/hiika/inka): *Siika pen mi ngiimi bipe.* 'Please give me this pen.' — [DAL s.v. ka](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - **Postnominal** si (DAL: si "occurs immediately after the marked noun"): *Piita si pado.* 'The bird is pecking.'; *Sika ude si ngiikii.* 'This house is mine.' (pre- and post-noun demonstrative together) — [DAL s.v. si](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - A split demonstrative that carries the case marker: *sɨ́kà sinema sɨ́mì róoɲè kaató* 'I've seen this film twice.' — this.GEN film this-ACC CLF:times-two see-PST (seg. mine) — [P&K 2013, s.v. mì](https://escholarship.org/uc/item/48s3p0z2).
- Plural: *atan* is a post-noun plural word ("plural qualifying noun following a noun"); *-lu* is an associative plural after proper names ("Tallo-lu Ziro ho dudu. Tallo and his family live in Ziro."), and also forms *molu* 'they' — [DAL s.v. atan, -lu](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - Example: *Hime atan mi mitai persa bito.* 'Give each child a sweet.' — [DAL s.v. -sa](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - Grambank codes no productive plural morphology on nouns (GB044 = 0) — [Grambank](https://grambank.clld.org/languages/apat1240).
- Degree adverb before the adjective; the adjective is predicated with -do: *moo hèmpə́r kae do.* 'He's very big.' — [P&K 2013, s.v. hèmpə́r](https://escholarship.org/uc/item/48s3p0z2).
- Equational (verbless) clauses:
  - *si ŋɨka ˀami.* 'This is my eye.' — [P&K 2013, s.v. -kà](https://escholarship.org/uc/item/48s3p0z2).
  - *Si ngiika ude.* 'This is my house.' — [DAL s.v. si](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - *Ngiika armyan hii Kanno.* 'My name is Kanno.' — hii is a nominative/topic marker — [DAL s.v. hii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

**Clause combining (DAL):**
- **-la** 'and; then; after' is a subsequential non-final suffix, often with conjunction la/lala:
  - *Siidin atan hii more-giira ho hiisan diila sandu.* 'Deers subsist by eating grass in forests.'
  - *Tarii mi nula lala danyi ho apito.* 'Dry the shirt under the sun after washing!'
  - [DAL s.v. -la](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **hela** 'and then' links successive verbs: *Ngo so apin diite hela ato.* 'I came here after I had my meal.' — [DAL s.v. hela](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **-lyi ho** 'while; when': *Aba, apin diilyi ho, luriisiiyo hiidu.* 'Father tells us not to talk while taking meal.' — [DAL s.v. -lyi ho](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **so** 'when' (temporal subordinator), e.g. *...ngiika imimaran so...* 'before I sleep' — [DAL s.v. so](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **koda** 'if', with **-tii** for counterfactuals: *Tapu atii koda, hime atan gasukenmane.* 'If Tapu had come, the children would not have quarreled.' — [DAL s.v. -tii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **-jalo** 'even if' (concessive); **-dorampa** 'while'; **hopa** 'therefore' — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **Purpose -pà** (P&K: "SBRD"): *táñ-pà > tã́mpà* 'in order to drink'; *dɨ́pà* 'In order to eat, …' — [P&K 2013, Table 3 and s.v. -pà](https://escholarship.org/uc/item/48s3p0z2).
- **la** as complementizer ('that; to; thus'), after the reported clause: *Principal books agin ho sweet khetanya'nge la lune.* 'Principal told (us) to distribute sweets along with books.' — [DAL s.v. la](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - This conflicts with Grambank GB421 = 1 ("preposed complementizer") and GB422 = 0 — [Grambank](https://grambank.clld.org/languages/apat1240).

**Relative clauses (nominalization):**
- **-niin / -nii** is a nominalizer that also builds relative clauses — [DAL s.v. -niin](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Ngiika aki kapaniin hii pulumane.* 'The dog that I saw was not white.' — 1SG.GEN dog see-NMLZ the white-NEG-PST (seg. mine; the subject of the relative clause is in the genitive).
  - *Kolo ka tanyi liiniin si chadoku.* 'The maize which was planted [the day before yesterday] has sprouted.'
  - *Ngo, biilyo hime ako buduladonii kapato.* 'Yesterday I saw one boy who was angry.'
- **-bo** specifies the subject: *Siilo ngiiyi laniibo Tama.* 'The one who caught fish today was Tama.' — [DAL s.v. -bo](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K list several nominalizers — [P&K 2013 lexicon](https://escholarship.org/uc/item/48s3p0z2):
  - -nɨ̀ subject nominalizer ('the one who X-es')
  - -nɨ́ñ realis action nominalizer
  - -sɨ́nɨ̀ irrealis nominalizer (*dɨsɨnɨ* 'person to be eating *or* thing to be eaten')
  - -bó (*dɨsɨnɨbo* 'one who is going to eat')
  - -nánɨ̀ instrumental nominalizer (*hóʔbé nánɨ̀* 'trigger')
  - -kò locative nominalizer

**Questions:**
- Polar **hà ~ =à**, clause-final:
  - *nó ílyí hà.* 'Are you going to go?'
  - *no Monday ho Pasighat into ha?* 'Did you go to Pasighat on Monday?'
  - [P&K 2013, s.v. hà, hò](https://escholarship.org/uc/item/48s3p0z2); [DAL s.v. ha](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **lo** = polar question particle expecting an affirmative answer:
  - *No ayasiido lo?* 'Are you fine? (i.e. I hope that you are fine)'
  - *No kesutii lo?* 'Have you written?'
  - [DAL s.v. lo](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **pe (ha)** = polite 'can you tell me': *Insi piita pe ha?* 'Is that a bird?' — [DAL s.v. pe](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Content questions keep the wh-word in situ, with optional content-question / focus particles nàa ~ na / la / yu — [P&K 2013, s.v. nàa, la, nòo](https://escholarship.org/uc/item/48s3p0z2); [DAL s.v. nii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *sii nɨ́ɨ nâ?* 'What is this?'
  - *Tage nôo na?* 'Where is Tage?'
  - *nɨ̂ɨlà lúdù?* 'What's that called?'
  - *No nii miidu?* 'What are you doing?'
  - *Nii kheta mi no puridu?* 'What book are you reading?'

**Negation:**
- **-ma** sits before the tense markers in the suffix chain (DAL):
  - *Mo amane.* 'He/she didn't come.' — a-ma-ne come-NEG-PST.
  - *alakenma* 'cannot go'.
  - [DAL s.v. -ma, -la](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K examples — [P&K 2013, Table 3 and lexicon](https://escholarship.org/uc/item/48s3p0z2):
  - *táñ-má > támá* 'not drink'
  - *ŋo kóné tárə̂ə kapa ma.* 'I didn't see anyone.'
  - *ŋo ŋooyaa ĩma.* 'I didn't go anywhere.'
- **Negative existential nyima ~ ɲí…-ma**:
  - *Ude ho ami nyima.* 'There is no cat in the house.' — [DAL s.v. nyima](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
  - *ŋɨkɨ póosá ɲímá.* 'I don't have any money.' — [P&K 2013, s.v. ɲí](https://escholarship.org/uc/item/48s3p0z2).

**Imperative family** — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
- **-to** imperative: *Diitoku.* 'Now you eat!'; *Hiika chair ho duto.* 'Sit in that chair!'
- **-ŋé** imperative: *táñ-ŋé > táŋé* 'Drink!'. P&K note it is apparently unique to Apatani within Tani.
- **-lya** future or polite imperative: *Arda alya.* '(Please) come tomorrow!'
- **-he** 'go and do!'
- **-yo** prohibitive: *íyó!* 'Don't go!'; *Diiyo.* 'Don't eat!'
- **-lyayo** future prohibitive.
- **-sa** hortative 'let us': *Diipyosa.* 'Let's eat first!'
- **pe** polite 'for me': *Hiika ball mi ngiimi lato pe.* 'Take that ball for me!'
- **-tiika** permissive 'you can' / advisory 'you'd better': *Inngetiika.* 'You can go!'
- **tɨ́kà** hortative-advisative: *íŋé tɨ́kà.* 'You should go.'
- **-kiinen pe** 'let me': *Ngiimi imikiinen pe!* 'Let me sleep!'
- **-kiinento** 'let him/her': *Momi lukiinento.* 'Let him/her speak.'
- **-yoka** 'you may not'.

### Inferences
**Practical clause template for generation** (inferred from the examples above; not stated as a rule by any one source):

> [Topic/Subject (+hii/si)] [Time adverb] [Place + ho/daka/hokii] [Indirect object + mi/pa] [Direct object + mi] [Verb-root -derivations -(la/ken/nan) -(ma) -TAM -(ku)] [final particle: ha / lo / ke / pe]

**Practical noun-phrase template:**

> [DEM-ka / Possessor-ka] Noun [Adjective(-bo)] [CLF-NUM] [atan 'PL'] [si/hii 'this/the'] [Case postposition]

**Other generation rules:**
- Translate English relative clauses ("the dog that I saw") as *[Possessor/subject-ka] N V-niin (hii/si)*.
- Translate English "and then / after V-ing" as V-la (lala) or V-te hela.
- Place wh-words where the answer constituent would go (in situ).
- **Relative clause conflict.** WALS/Grambank (from Abraham) say "RelN". DAL's examples show the head noun first and the nominalized verb after it (aki kapa-niin; hime ako budu-la-do-nii). A translator should use DAL's attested N + V-NMLZ pattern, which parallels N–Adj order. Abraham's RelN may describe clauses whose subject/possessor-ka precedes the head.

### Gaps
- I could not read Abraham's own chapters on syntax (pp. 121–141) or clause chaining. Grambank codes "clause chaining: not mentioned" (GB150 = ?), so the -la/hela/lala chaining description rests on DAL.
- The JNU thesis "A Phonological Sketch of Apatani" (which reportedly has a case-marking section) could not be retrieved: the server had a certificate error and I did not bypass it.
- Grambank's preposed complementizer (GB421 = 1) contradicts DAL's clause-final la; unresolved without Abraham.
- Topic/focus marking (hii, si, da 'as for', ke/he articles) is described in glosses only. No discourse study was found.

---

## Q3. Case/postpositional markers, topic markers, possession

### Takeaway
Case is marked by **postpositional particles**, not affixes. They suffix to pronouns and demonstratives but are free after nouns.

| Function | Marker |
|---|---|
| Accusative / dative | **mi** |
| Dative / purposive / benefactive | **pa** |
| Locative | **ho** (mid-distance / time / lative); **daka** (NP-internal or unspecified position); **ko** (distance unspecified; also 'at X's place'); **so** (here; time span); **hoka** (locative-genitive) |
| Ablative | **hokii** (MRS hokw) |
| Perlative / purposive | **hopa** |
| Instrumental and passive agent | **lo** |
| Comitative | **agin ho / agin pa** |
| Genitive | **ka** |
| Possessive / predicative possessor | **kii** |
| Nominative / topic, 'the' | **hii** |

There is **no nominative agent marker in active clauses** in the data seen.

### Cited Findings
**Accusative / dative mi:**
- P&K: mì "Accusative case marker"; pronoun accusatives ŋɨ́mì 'me', nɨ́mì 'you', móomì 'him/her' — [P&K 2013, Table 7 and lexicon](https://escholarship.org/uc/item/48s3p0z2).
- DAL: mi marks direct and some indirect objects and also the dative; it suffixes to pronouns and demonstratives; in comparatives it means 'than' — [DAL s.v. mi](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Ngo momi luriila.* 'I was speaking to him.'
  - *No momi kayeyado.* 'You are taller than him/her.'
  - *Aki ami mi hargayado.* 'The dog runs faster than the cat.'
- Grambank: the comparative standard marker has no locational meaning (GB273 = 1) — [Grambank](https://grambank.clld.org/languages/apat1240).

**Dative / purposive pa:**
- P&K: pà "Dative postposition" (*ŋɨpa bitɨʔ* 'gave to me'); pronoun datives ŋɨ́pà, nɨ́pà, móopà — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- DAL: pa = purposive 'for, in order to' after verbs, dative for recipients, and 'in the manner of' — [DAL s.v. pa](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Ngo siika tarii mi Anya pa riichi.* 'I will buy a shirt for Anya.'
  - *Siika tarii si niipa ke.* 'This shirt is for you.'
  - *Siika tarii si hupa?* 'This shirt is for whom?'

**Locatives:**
- **ho** = locative for a place at intermediate distance, or a time/event; can be lative (motion to). With agin it gives comitative 'with'. It also means adverbial 'there; then' and is a sentence conjunction 'and' — [DAL s.v. ho](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Ngo Ziro ho indu.* 'I moved to Ziro.'
  - *Mo aro konchi ho inne.* 'He/she went early in the morning.'
- P&K: hò (enclitic -o) is a demonstrative postposition: 1) 'there, nearer to the addressee'; 2) 'on (a date)' — [P&K 2013, s.v. hò](https://escholarship.org/uc/item/48s3p0z2).
- **daka** 'in; at; on' marks position; it typically occurs inside a noun phrase (DAL synonym: hoka) — [DAL s.v. daka](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Lenba daka yapa atan hii.* 'The village youngsters.'
  - *Table daka apin diira paku mi lachunto.* 'Hide the dirty plates on the table!'
- **ko** = locative used instead of ho when the speaker does not specify distance. As a particle or suffix on names and pronouns it means 'at X's place / in X's possession' — [DAL s.v. ko](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Siilyin ngiiko ho dukunsa.* 'Let's gather at my place tonight.'
  - *Niiko ho tiiko iche dokindo ha?* 'Do you have some money (in your possession)?'
- **hoka** = locative-genitive ('of/in' for places), obligatory when two locative NPs occur in one sentence: *Yapun hoka jomu si ano kapyodo.* 'Clouds in the sky are very beautiful.' — [DAL s.v. hoka](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **so** = locative for time spans, temporal 'when', and adverb 'here' (contracted from si ho 'in this') — [DAL s.v. so](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: sò 'here, nearest to the speaker' (demonstrative postposition) — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- Relator nouns used as postpositions: ˀùuráa 'inside', ˀágó 'outside', hàóo 'top', ˀìkóo 'underside', ˀàyóo 'upper side', ˀákò 'lower side' — [P&K 2013 lexicon](https://escholarship.org/uc/item/48s3p0z2).

**Ablative hokii:**
- **hokii** 'from' marks a spatial or temporal source; it is also partitive 'out of' — [DAL s.v. hokii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Niinyi no hokii?* 'Where are you (two) from?'
  - *Akku Yami nyi Itanagar hokii chado.* 'Akku and Yami have come from Itanagar.'
  - *Mo hin baji hokii imine.* 'He/she slept from three o'clock.'
  - Synonym: hopa.
- Community usage: *Noh hokii?* 'Where are you from?'; *Bazaar hokii ha?* 'From market?' — [speakapatani 2009](https://speakapatani.blogspot.com/2009).

**Perlative / purposive hopa:**
- **hopa** = 'for (purpose)', 'via/through', partitive: *Dumi more hopa ado.* 'Dumi is coming through the forest.' — [DAL s.v. hopa](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

**Instrumental and passive agent lo:**
- **lo** = instrumental 'with; by means of', and agent 'by' in passive clauses — [DAL s.v. lo, -ko](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Dula lo aki randu.* 'One ties dogs with ropes.'
  - *Hogya taker hii nolo menkone.* 'The leopard was killed by you.' (passive suffix -ko)
  - *Mo aba lo ude penkobiine.* 'His father built a house for him.'

**Comitative agin ho:**
- **agin ho** = 'with; along with', an accompaniment postposition after a genitive; synonym agin pa — [DAL s.v. agin ho](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Tara ngiika agin ho dukindo.* 'Tara shall stay with me.'
  - *No Taki agin ho Ziro ho tohe.* 'Go down to Ziro with Taki!'
  - *Moka agin pa chaboto!* 'Come (up) along with him/her!'
- Interrogative *huka agin ho* 'with whom' — [DAL s.v. huka](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- The verbal comitative suffix **-bo** 'along with' (*diibo* 'eat along with others') — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- MRS Bible text (Omniglot sample, John 1:1) has *Pinii agiñho dotii* in the clause rendered 'the Word was with God' — [Omniglot](https://omniglot.com/writing/apatani.htm). The segmentation 'God with-LOC exist-PST' is mine.
- Grambank: nominal conjunction and comitative are different elements (GB027 = 1) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:51–52, 127–130).

**Genitive ka vs possessive kii:**
- **ka** = genitive, a postposition after nouns and noun phrases but a suffix on pronouns and demonstratives: *Moka ala.* 'His/her hand.' — [DAL s.v. ka](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: -kà is a "Genitive pronominal suffix" (*si ŋɨka ˀami* 'This is my eye') — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- **kii** = possessive after proper names and pronouns; it is the form used predicatively and for possessors of existentials — [DAL s.v. kii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Huka tarii na? Tama kii.* 'Whose shirt is this? Tama's.'
  - *Mokii oho milobo hinhe du.* 'He has three sons.'
- P&K examples — [P&K 2013, s.v. dó, dùu, ŋɨ́kɨ̀](https://escholarship.org/uc/item/48s3p0z2):
  - *ŋɨkɨ póosá dó.* 'I have money.'
  - *mookɨ myɨɨ du.* 'He has a wife.' (literally 'His wife is there')
  - *sîi kitàp ŋɨ́kɨ̀* 'This book is mine.' (ŋɨ́kɨ̀ is a copular pronoun, 'mine')
- Grambank: predicative possession uses an S-like possessum plus a possessor coded by a suffix distinct from DAT/GEN/LOC (GB252–254, comment); no 'have' verb (GB250 = 0); the genitive marker is "not bound" (GB432 comment) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:36, 49–50).

**Nominative / topic and articles:**
- **hii** = addressee-proximate demonstrative; 'the'; nominative case marker: *Ngiika armyan hii Kanno.* 'My name is Kanno.' — [DAL s.v. hii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **da** = contrastive 'as for; however' — [DAL s.v. da](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: **ke** = article for new information (≈ indefinite), e.g. *ˀâkì kè* 'a dog'; **he ~ =e** 'the' for old/established information — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- **tárə́ ~ tər** 'also': *ŋootər* 'I also'; *nunu tarə* 'you guys also' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- Grambank: no articles (GB020 = 0 with comment "Deictic categories are used as determiners"), which conflicts with P&K's ke/he "articles" — [Grambank](https://grambank.clld.org/languages/apat1240).

**Agent marking:**
- Grambank codes ergative flagging present (GB409 = 1) and accusative flagging absent (GB408 = 0), from Abraham 1985:35–54 — [Grambank](https://grambank.clld.org/languages/apat1240).
- Neither P&K nor DAL documents an agent marker in active clauses; DAL documents lo only as a passive-agent marker. The marker behind Grambank's coding was not found.

### Inferences
**Translator mapping (English preposition → Apatani postposition, after the NP):**

| English | Apatani |
|---|---|
| object | N mi |
| to (recipient) | mi or pa |
| for (benefit/purpose) | pa |
| in/at (generic) | ho |
| in/on (inside an NP, "the X on the table") | daka |
| from | hokii |
| with (instrument) | lo |
| with (company) | GEN agin ho |
| by (passive agent) | lo + verb -ko |
| 's (attributive) | ka |
| 's (predicate "is X's"), or possessor in "X has Y" | kii + existential |
| than | mi |

- Pronouns fuse with these markers: ŋɨ-ka / ŋɨ-mi / ŋɨ-pa; nɨ-ka / nɨ-mi / nɨ-pa; mo-ka / mo-mi / mo-pa ([P&K 2013 Table 7](https://escholarship.org/uc/item/48s3p0z2)).
- No overt subject marker in active clauses is the safe default. Optionally add hii (topic/"the") after a definite subject.

### Gaps
- The exact contrast between ho, ko, daka and so needs native-speaker validation for generation.
- I could not identify which form underlies Grambank's "ergative flagging" coding for Abraham 1985.

---

## Q4. Verb morphology: TAM, mood, evidentials, nominalizers, copulas/existentials, ability, desiderative, benefactive

### Takeaway
A predicate is a **bound verb root plus derivational suffixes plus an inflection**; up to six or seven suffixes are possible. Order: root → derivations (direction/result/manner, benefactive -bi, ability -la(-ken), desiderative -nan, passive -ko) → negative -ma → tense/aspect → completive -ku → mood or sentence particles.

Tense/aspect suffixes are **sensitive to person**, with a "conjunct" pattern:
- **1st person:** -to / -te (past), -chi / -talyi (future, "intentional").
- **2nd/3rd person:** -ne (past), -kin / -ken (+ -do) (future).
- **-du** leans toward the 1st person / conjunct; **-do** is "factual".

Existentials are **posture-based**: da standing, du sitting, do lying/inanimate. The negative existential is nyima. The equational copula is sii (past tii); verbless clauses are also common.

### Cited Findings
**Overall structure:**
- P&K's predicate template is [[[VROOT]PROOT(-PDER1…n)]PSTEM-PINFL]PRED — [P&K 2013, Fig. 4](https://escholarship.org/uc/item/48s3p0z2):
  - *pá-dó* '(Someone) is chopping.'
  - *pá-bí* 'chop for (someone)'
  - *pá-bí-dó* '(Someone) is chopping for (someone).'
- Verb roots are not pronounced alone in any syntactic construction, except a few existential copulas — [P&K 2013, fn. 9](https://escholarship.org/uc/item/48s3p0z2).
- DAL: suffixes number up to six or seven per verb; -ma, -nan, -la and -ko occur "before the tense markers"; -ku is "usually … final"; -to (IMP) and -yo (PROH) come at the end of the chain — [DAL intro and s.v.](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

**Inflections of táñ- 'drink'** — [P&K 2013, Table 3](https://escholarship.org/uc/item/48s3p0z2):

| Form | Gloss |
|---|---|
| tándó | 'drinking' |
| táné | 'drank' (PFV.1) |
| támá | 'not drink' |
| táyó | 'Don't drink!' |
| tályí | 'will drink' (IRR) |
| táŋé | 'Drink!' |
| tã́mpà | 'in order to drink' |
| tã́sú | 'drink by oneself' (REFL) |
| tàntɨ́ʔ | 'drank' (PFV) |
| tánâŋ dò | 'want to drink' (DESID) |

**Imperfective / present (-dó, -dùu, -lado):**
- P&K: **-dó** "Factual imperfective"; reports an event as general fact; "not often used in First person declarative sentences" — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- P&K: **-dùu** imperfective with assertion of habitual activity, implying the speaker's intimate knowledge. It is mainly "conjunct" (1st-person statements, 2nd-person questions), but can be used with other persons to assert privileged knowledge — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- DAL: **-do** and **-du** each mean present simple, present continuous, and proximal past. The proximal-past use of -du is "More appropriate in the first person"; -du also marks habitual — [DAL s.v. -do, -du](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Aba-amanyi aji miidu.* 'Mom and dad are working in the fields.'
  - *Ngunu Ziro hokii todu.* 'We came (just now) from Ziro.'
  - *Mo school indu.* 'He/she goes to school (regularly).'
- **-lado** = present progressive: *Kano insi alado.* 'Kano is coming there.' — [DAL s.v. -lado](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **-ladokindo** = future progressive: *Ngo imiladokindo.* 'I shall be sleeping.' — [DAL s.v. -lado](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **-doran / -duran** 'still doing': *Ngo apin diiduran.* 'I'm still eating food.' — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

**Past / perfective / perfect:**
- **-to** = 1SG perfective, non-proximal past: *Ngo yasan takele ala tabyasiito.* 'I hurt my hand as I was splitting the firewood.' (It is homophonous with the imperative -to.) — [DAL s.v. -to](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **-te** = 1SG perfective, more appropriate for remote places; P&K call -té(ʔ) an "Anterior perfective": *ŋo Ziro cáatè.* 'I went to Ziro (and returned).' — [DAL s.v. -te](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- **-ne** = perfective, past, 2nd and 3rd persons: *Mo lune.* 'He spoke.' — [DAL s.v. -ne](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: -né is "possibly … a type of perfect" (a past event resulting in a state that is still on-going): *moo Ziro cáanè.* 'He's gone up to Ziro.' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- **-tii** = past event "continued or repeated up to now, or whose effects are still perceptible"; also counterfactual 'would' with koda. Past copula *tii* — [DAL s.v. -tii, tii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *No nii miitii?* 'What have you done?'
- P&K: **-tɨʔ** "Perfective inflection" — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2):
  - *tàntɨ́ʔ* 'drank'
  - *moo pabitɨʔ.* 'He has chopped (the wood) for us.'
- **-ku** = completive: with -to/-te/-ne it gives the English present perfect; with -lyi it means 'going to be'; on imperatives it adds urgency — [DAL s.v. -ku](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Mo luneku.* 'He/she has spoken.'
  - *Kamolyiku.* 'It's getting dark.'
- P&K: kú "Completive suffix or particle": *íŋé kú!* 'Be gone!' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- **-bii** = emphatic; also experiential/perfective: *Mo ngiimi kiibiine.* 'He/she has punched me.' — [DAL s.v. -bii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: **-kaa** 'ever': *Pasighat ìŋkáa to ha?* 'Have you (ever) been to Pasighat?' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- P&K: **-daʔ** "current state": *moo Ziro kɨ̀rã́ caadaʔ.* 'He often goes up to Ziro (these days).' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- Grambank: past and future are marked on the verb (GB083/GB084 = 1); there is no present marking (GB082 = 0); multiple past/future tenses distinguish distance (GB309 = 1); perfective vs imperfective (GB086 = 1) — [Grambank](https://grambank.clld.org/languages/apat1240) (Abraham 1985:92–97).

**Future / irrealis:**
- **-chi** = irrealis, non-proximal future, first person singular, on monosyllabic roots: *Ngo Bank Tinali linchi.* 'I will go to Bank Tinali.' — [DAL s.v. -chi](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **-talyi** = the same for roots of two or more syllables: *Ngo imitalyi.* 'I shall sleep.' — [DAL s.v. -talyi](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **-kin** (monosyllabic roots) / **-ken** (roots of two or more syllables; Hija) = non-proximal future, "more appropriate for second and third persons" — [DAL s.v. -kin, -ken](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Arda Ziro ho Governor akindo.* 'Tomorrow the Governor will come to Ziro.'
  - *No imikendo.* 'You shall sleep.'
- **-lyi** = proximal future 'going to': *Diipyo hargiilyi ke, chituto.* 'The thief is going to run away, catch him!' — [DAL s.v. -lyi](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: **-cì** "Intentional suffix". It is prototypical in first-person statements and second-person questions and is not normally used with third-person subjects: *ŋó íncì* 'I'm going to go'. P&K note that -cì and -ŋé seem not to be found elsewhere in Tani — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- P&K: **-lyí** "Irrealis suffix with no apparent person-based constraints": *nó ílyí hà.* 'Are you going to go?' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- Modal 'may': **-dii** (may), **-diima** (may not), **-nedo** (may, 2/3 person): *Siilo da miido hunedo.* 'It may rain today.' — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

**Ability, need, desire, permission, causation:**
- Ability **-la(a)** (+ **-ken**) — [DAL s.v. -la, -ken](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *Ngo miilakendo.* 'I can do (it).'
  - *Tamo santu chalakendo.* 'Tamo can climb trees.'
  - *…school alakenma.* '…cannot go to school.'
  - *Narun giibo la balu ho alakendo ha?* 'Can you come into the garden by moving across the fence?'
- P&K: **-laa** 'can; able to (capability)' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2):
  - *… apɨ̃́ dɨ́lâa kèndò?* 'How much rice can you eat?' (the first word is garbled in my PDF extraction)
  - *kàpâa kéndò.* 'I can see.'
- **-chin** 'know how (to do)', from chin 'to know': *No niitampa chindu?* 'How do you know [it]?' — [DAL s.v. chin, -chin](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: **-kiñ** 'need to': *ĩ́kĩ̂dò* '(I) need to go.' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- Desiderative **-nan** / **-nañ** — [DAL s.v. -nan](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2):
  - *Molu apin diinando.* 'They want to eat (rice).'
  - *Ngo gari bunando.* 'I wish to own a car.'
  - P&K: -nañ 'want to; Desiderative derivation'.
- Benefactive **-bi**: *Miiliibito!* 'Put it (in) for others!' — [DAL s.v. -bi](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- P&K: **-bí** "Benefactive derivation" — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- Grambank: benefactive applicative "For imperatives, if the benefactor is a first person" (GB103, Abraham 1985:102–103) — [Grambank](https://grambank.clld.org/languages/apat1240).
- Permissive **-kii / -ke** 'let': *Mo miilyakiine.* 'He/she allowed others to do [it].' Causative **-kenen** 'make someone do' — [DAL s.v. -kii, -kenen](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Passive **-ko**, with agent lo (see Q3) — [DAL s.v. -ko](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

**Derivations:**
- Directional and result derivations are numerous — [P&K 2013 lexicon](https://escholarship.org/uc/item/48s3p0z2):
  - Directional: -áa 'inward', -ì 'downward', -càa 'upward', -lìñ 'out', -lɨ̀ʔ 'into', -bóo 'across', -peʔ 'through'.
  - Result: -kóʔ 'open', -tuu 'split in two', -xɨ̀ 'dead', -míʔ 'extinguished'.
  - Manner: -mò 'resting', -lyaa 'waiting', -pyòo 'first', -sú 'reflexive/autonomous'.
- Grambank: directional/locative marking on verbs (GB108 = 1); causative affixes (GB155 = 1); verb reduplication (GB158 = 1) — [Grambank](https://grambank.clld.org/languages/apat1240).

**Evidential, mirative and attitude particles (sentence-final)** — [P&K 2013 lexicon](https://escholarship.org/uc/item/48s3p0z2):
- **yúkè** reportative: *moo Ziro cáané yúkè.* 'It's said he went to Ziro.'
- **pò** inferential: *moo dúupò* 'It seems he's here.'
- **dɨ̀** 'I guess' with a negated copula: *moo ɲidᶤ ma* 'I suppose he's not there.'
- **ˀácò / káʔa** mirative 'to my surprise'.
- **ɲã̀** counterexpectational: *moo American ɲã̀.* '(No,) he's actually American.'
- **páahá** 'unfortunately': *moo Ziro caane páahá.* 'Oh, sorry, but he's gone up to Ziro.'
- **kèe** politeness/hortative: *ŋó pácíkè.* '(Don't worry,) I'll cut it for you.'
- DAL adds **-du** 'it seems that', **nii** 'I guess', **byo** assertive (*Jije byo.* 'That's true!'), and **ke** resolutive — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Grambank codes evidentials "not mentioned" in Abraham (GB322/GB323 = ?), so P&K's lexicon is the only source here — [Grambank](https://grambank.clld.org/languages/apat1240).

**Existentials / copulas:**
- DAL — [DAL s.v. da, du, do, nyima, dane, dune, done](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - **da** = existential verb, referent standing (*Si subu da.* 'Here is a mithun.').
  - **du** = referent sitting (*Aki hii intosi du.* 'The dog is sitting there.'). The DAL entry text also says plants are conceptualised as "lying", which seems garbled.
  - **do** = referent lying. Landscape features, houses, furniture and "objects in general" count as lying (*San ude ho do.* 'There is a table in the house.').
  - Negative of all three: **nyima**. Perfective forms: **dane / dune / done**, negative **nyimane**.
  - *Tapu inso ho dane / dune.* 'Tapu was (standing / sitting) there.'
  - *Bazar ho haman done.* 'There were vegetables in the market.'
- P&K — [P&K 2013, Table 9 and lexicon](https://escholarship.org/uc/item/48s3p0z2):
  - **dàʔ** = "Positional copula for entities with legs or in a standing position" (*nə̂kà páró soʔ dàʔ kèe.* 'Your chicken is (standing) here.').
  - **dùu** = existential for **animate** focus (*mookɨ myɨɨ du* 'He has a wife'; *yaŋki soo dù.* 'Yangki is here.').
  - **dó** = existential for **inanimate** focus (*ŋɨkɨ póosá dó.* 'I have money.'; *yâsì dó* 'there's some water').
  - **ɲí** = negative-polarity existential, "Must be followed by negator -ma".
- Grambank: posture verbs are used obligatorily depending on the locatum's shape or position (GB127 = 1), but it codes "existential verb" as absent (GB126 = 0) — [Grambank](https://grambank.clld.org/languages/apat1240).
- **Equational copula sii** (past **tii**) links two NPs — [DAL s.v. sii, tii](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):
  - *No Tanii atu sii nyan ah? Iin, ngo Tanii atu sii cho.* 'You're an Apatani…? Yes, I'm an Apatani.' (atu sii entry)
  - *Ngo no tii koda, siilo school indiima.* 'If I were you, I wouldn't go to school today.'
- Verbless equational clauses are common (see Q2). Adjectives are predicated with -do/-du: *Ayado!* 'Good!'; *Mo ano heladu.* 'He/she is a very kind-hearted person.' — [DAL s.v. aya, hela](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

### Inferences
**Generation rules derived from DAL + P&K (implementation proposals, not native-validated):**

- **Present / ongoing:**
  - 1st person: V-du.
  - 2nd/3rd person statements: V-do.
  - Explicit progressive: V-lado.
  - Habitual: V-du.
- **Past:**
  - 1SG: V-to (or V-te for remote places).
  - 2/3: V-ne.
  - "has done" (perfect): V-ne-ku / V-to-ku, or V-tii (V-tɨʔ).
  - Negative past: V-ma-ne (3rd person).
- **Future:**
  - 1SG: V-chi (monosyllabic root) / V-talyi (longer root).
  - 2/3: V-kin-do / V-ken-do.
  - 'going to' (any person): V-lyi.
- **Ability:** V-la-ken-do 'can'; V-la-ken-ma 'cannot'.
- **Want:** V-nan-do.
- **Commands:**
  - V-to 'do!' (V-nge also).
  - V-lya 'please do (later)'.
  - V-to pe / V-pe 'do for me'.
  - V-yo 'don't!'.
  - V-sa 'let's'.
  - V-kiinen pe 'let me'.
  - V-kiinento 'let him'.
  - V-yoka 'you may not'.
- **Existence (choose by posture/animacy):**
  - X da: standing, or entity with legs.
  - X du: sitting, or animate.
  - X do: lying, or inanimate default.
  - Negative of all: nyima.
  - Past: da-ne / du-ne / do-ne, negative nyima-ne.
- **Possession "X has Y":** X-kii Y du/do (animate / inanimate possessum); "X doesn't have Y": X-kii Y nyima.

### Gaps
- Person restrictions (-to/-te/-chi/-talyi for 1SG vs -ne/-kin for 2/3) are DAL generalizations. I found no corpus count, and plural first person behaviour is unclear (e.g., *Ngunu Ziro hokii todu*).
- The tones of most suffixes are unknown (P&K analyse -dó as possibly toneless, §5.4).
- Abraham's tense/aspect chapter (pp. 92–107) was not accessible to cross-check.
- "Benefactive imperative -pe" as a fused suffix vs the particle pe needs native judgement (DAL treats pe as a particle that suffixes to monosyllabic verbs).

---

## Q5. Pronouns, demonstratives, interrogatives

### Takeaway
Personal pronouns distinguish 1/2/3 person and singular/dual/plural, with no inclusive/exclusive and no gender. Case is suffixed on a combining stem (ŋɨ-, nɨ-, mo-). Demonstratives are person-oriented (speaker/addressee/distal), not topographic. Wh-words: hu 'who', nɨɨ 'what', no/noho 'where', niida/niido 'when', nɨmpa 'why', nɨtampa 'how', nehe 'how many'.

### Cited Findings
**Pronouns (P&K Table 7):**

| | 1st | 2nd | 3rd |
|---|---|---|---|
| SG | ŋóo | nóo | mòo |
| DU | ŋɨ́ɲì | nɨ́ɲì | mòo ˀáɲì |
| PL | ŋúnú | núnú | móolù |
| GEN | ŋɨ́kà | nɨ́kà | móokà |
| ACC | ŋɨ́mì | nɨ́mì | móomì |
| DAT | ŋɨ́pà | nɨ́pà | móopà |

- Isolated singular forms are lengthened to meet a bimoraic minimum. Combining stems are ŋɨ- / nɨ- for case and dual, and ŋú- / nú- for plural — [P&K 2013, §4.4.1](https://escholarship.org/uc/item/48s3p0z2).
- Copular genitive ŋɨ́kɨ̀ 'mine' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- DAL spellings: ngo, no, mo; ngiinyi, niinyi; ngunu, nunu, molu; ngiika, niika, moka; ngiimi, niimi, momi; ngiipa, niipa. DAL also gives nii as the second-person stem for all cases except nominative, and possessives ngiikii / mokii — [DAL s.v. mo, moka, molu, momi, niinyi, nii, niika, niimi, nunu, no](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Grambank: no inclusive/exclusive; no 3rd-person gender; no politeness distinction in 2nd person (GB028, GB030, GB415 = 0). Reflexive and reciprocal pronouns exist (GB305, GB306 from Kani & Kani 1994) — [Grambank](https://grambank.clld.org/languages/apat1240).
- DAL: atoka 'self; own' — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).

**Demonstratives:**
- P&K — [P&K 2013 lexicon](https://escholarship.org/uc/item/48s3p0z2):
  - sìi 'this' (closer to the speaker); síɲì 'these two'
  - hɨ̀ɨ 'that' (closer to the addressee); hɨ́ɲì 'those two'
  - ˀíñsì 'that' (distant from both)
  - ˀíñtôosì 'that' (very distant)
  - Locational: sò 'here', hò 'there'
- P&K: Apatani lacks the topographical (uphill/downhill) deictic demonstratives found elsewhere in Tani, which appears unique within the group — [P&K 2013, §2](https://escholarship.org/uc/item/48s3p0z2).
- Grambank: three or more distance contrasts (GB035 = 1); a visible/nonvisible distinction (GB037 = 1); no elevation distinction (GB036 = 0) — [Grambank](https://grambank.clld.org/languages/apat1240).

**Interrogatives:**
- **'who'** — P&K: hùu (Table 9). DAL: hu, with whose = huka / hukii, whom = humi, for whom = hupa, at whose place = huko ho, which one = hubo. Example: *Inka hime si hu pe?* 'Who is that child?' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL s.v. hu](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **'what'** — P&K: nɨ́ɨ. DAL: nii 'what/which', accusative niimi: *No niimi kadu?* 'What are you looking at?' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **'where'** — P&K: nòo (L tone; contrasts with nóo 'you', H). DAL: no '(to) where' (*No, no inpa?* 'Where are you going?'), noho 'where' (locative), nohoka, nohokii 'from where' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **'when'** — DAL: niida 'when (future)' (*Molu niida akindo?* 'When will they come?') vs niido 'when (past)' (*Mo niido ane?* 'When did he/she come?'). P&K: nɨ́ɨ dóo 'when' (*moo nɨɨ do ine?* 'When did he go?') — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).
- **'why'** — P&K: nɨ́ñpà [nɨ́mpà], Var nɨtepa (Hong), nɨmop (Hija) (*nɨ́mpà gyóʔdó?* 'Why are you calling me?'). DAL: niimpa, Var niimop (Hija), niitepa (Hong) (*Mo niimpa amane?* 'Why didn't he/she come?') — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **'how'** — P&K: nɨ́táñpà (*môo nɨ́tâmpà sɨ́nè?* 'How did he die?'). DAL: niitampa — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- **'how many / how much'** — P&K: néehé ~ née (*myuu nee ˀaane?* 'How many people came?'). DAL: nehe (see niihe), plus classifier-specific 'how many' words made of a classifier root plus -ne (barne, channe, kone, byane, gyane…) — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Grambank: count/mass distinction in interrogative quantifiers (GB325 = 1) — [Grambank](https://grambank.clld.org/languages/apat1240).
- **Indefinites** — P&K: kóné tàrə́ə 'anyone'; ŋòoyáa 'anywhere'; hã̀ 'anything' — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2).

### Inferences
- **Tone matters for no.** The app's "no" is ambiguous between 'you' (nóo, H) and 'where' (nòo, L). In speech tone disambiguates; in untoned writing, DAL uses noho / no + verb of motion for 'where'. A translator should emit noho for 'where (at)', and no + motion verb for 'where to'.
- **Which 'when'.** Use niida for future-time questions and niido for past-time questions.

### Gaps
- Interrogative tones beyond P&K Table 9 (hùu L, nɨ́ɨ H, nòo L) are unverified.
- DAL's "niihe" entry was not readable in my extraction.

---

## Q6. Numerals 1–10, tens, hundreds, thousands; classifiers and classifier+numeral compounds

### Takeaway
- **Numerals are decimal.**
- **Counting words:** kṍŋ ~ ako 1, ˀáɲì 2, hĩ́ŋ 3, pɨ̀lyíi 4, yáŋó 5, xɨ́ɨ 6, kánú 7, píʔɲì 8, kòáa 9, ˀàlyáñ 10.
- **Counting nouns:** use a [classifier root + numeral root] compound after the noun, e.g. sɨɨ dór-ɲì 'cow CLF:animal-two'.
- **Combining roots:** kúñ- / -e / -ye / -nge 'one', -ɲì 'two', -híñ 'three', -pí 'four', -ŋó 'five', -xɨ 'six', -lyáñ 'ten', làñ- 'hundred'.
- **7, 8 and 9** have no combining root; the full word (with -he in DAL) is used instead.

### Cited Findings
**Word forms** — [P&K 2013 lexicon](https://escholarship.org/uc/item/48s3p0z2):

| Value | P&K form | Note |
|---|---|---|
| 1 | kóñ [kṍŋ] | counting form; *kone* 'It's one.' |
| 1 | ˀákó | irregular distribution: 'only one; but one'; used in *ɲíʔxã̂ ela ako* 'twenty-one' |
| 2 | ˀáɲì | |
| 3 | híñ [hĩ́ŋ] | *hĩŋe* 'It's three.' |
| 4 | pɨ̀lyíi | |
| 5 | yáŋó | |
| 6 | xɨ́ɨ | |
| 7 | kánú | |
| 8 | píʔɲì | |
| 9 | kòáa | |
| 10 | ˀàlyáñ [ˀàlyã́] | |
| 20 | ɲìʔxáñ | |
| 30 | hìñxáñ | |
| 40 | ˀàlyáñ pɨ́lyí | |
| 50 | ˀàlyáñ yáŋó | |
| 60 | ˀàlyáñ xɨ́ɨ | |
| 100 | láñè [láŋè] | answer form |
| 100 | làñkúñ | counting form |
| 200 | láñɲì | |
| 300 | làñhíñ | |
| 500 | láñŋò | |
| 600 | láñxɨ̀ | |
| 700 | láñkànù | |
| 800 | láñpíʔɲì | |
| 900 | láñkòáa | |
| 1000 | hàǰə́r | |
| 1000 | ǰáré | Assamese loan |

- Teens are built with leʔ / laʔ / hela: *ˀalyã leʔ ɲì* 'twelve'; *ˀalyã laʔ kanu* 'seventeen'; *ɲíʔxã̂ ela ˀáɲì* 'twenty-two' — [P&K 2013, s.v. ɲì-, la, hela](https://escholarship.org/uc/item/48s3p0z2).
- DAL forms: ako 'one' (and kone 'one, esp. of persons'), anyi, hin, piilye [pilje], yango, khii, kanu, pinyi, koa [ko´a], alyan; alyan hela ako ~ alyan le kun '11'; nyikhan '20'; kanu-khannge '70'; koa-khannge '90'; jar 'thousand' — [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf).
- Omniglot (compiled from Abraham 1987, Simon 1972, DAL) — [Omniglot numbers](https://omniglot.com/language/numbers/apatani.htm):
  - 1 = kong, ako, kone; 4 = pülyi, piilye, pɨlyi; 6 = khü, khii, xɨ; 8 = pínyi, pinye; 9 = koa, kowa; 10 = alyang, alyaṅ.
  - 40 = "alyaṅ pɨlye"; 1000 = lalyaṅ / jar.
  - Times: once oye, twice ronyi.
- Grambank: decimal system (GB333 = 1); no quinary or vigesimal elements (GB334, GB335 = 0) — [Grambank](https://grambank.clld.org/languages/apat1240).

**Classifier + numeral compounds** — [P&K 2013, §3, §5.2, Table 12, fn. 33](https://escholarship.org/uc/item/48s3p0z2):
- Classifier expressions have the internal structure [CLF-NUM] and are fully productive.
- Numeral combining roots: kúñ- 'one', ɲì- 'two', híñ- 'three', pí- 'four', ŋó- 'five', xɨ́- 'six', lyáñ- 'ten', làñ- 'hundred'.
- 'Seven', 'eight' and 'nine' "irregularly lack a classifier-combining root form".
- Examples: *dór-ɲì* 'two animals'; *sɨ́ɨ dorŋó* 'five cows'; *sɨɨ dorxɨ* 'six cows'; *dòrkṹŋ kê* 'one body (of animal)'; *pùkṹ* 'one egg'; *papu puɲì* 'two eggs'; *papu puhĩ́* 'three eggs'; *bùukṹ* 'one pole'; *sòkṹ* 'one rope'; *cãŋé* 'one pot'; *xòlyã́* 'ten sticks'.
- P&K's database has 31 classifier roots; Apatani lacks ˀa-prefixed classifier forms (unlike Galo) — [P&K 2013, §5.2, fn. 34](https://escholarship.org/uc/item/48s3p0z2).
- **DAL paradigm template** (classifier root + numeral root), illustrated with dor- — [DAL s.v. dor-](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|
| dore | dornye | dorhinnge | dorpe | dorngohe | dorkhe | dorkanuhe | dorpinye | dorkoahe | dorlyanhe |

  - The 'one' allomorph is -e after r, -ye/-he after a vowel, and -nge after a nasal: pennge, ronnge. The speakapatani blog states the same rule — [DAL s.v. -e, -he/-ye](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf); [speakapatani 2009](https://speakapatani.blogspot.com/2009).

**Classifier inventory (P&K + DAL)** — [P&K 2013 lexicon](https://escholarship.org/uc/item/48s3p0z2); [DAL](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf):

| Root | Used for | Source |
|---|---|---|
| dór- / dor- | high/large animals (quadrupeds), four-wheeled vehicles | P&K, DAL |
| só(o)- / so- | ropes and long, thin, flexible things; snakes, crawling animals, fish | P&K, DAL |
| búu- / bu- | poles, bamboo, tree trunks, long cylindrical or large spherical objects, hands | P&K, DAL |
| táʔ- / ta- | sheets, flat things, books | P&K, DAL |
| bàr- / bar- | units of money; discs, coins, plots, months | P&K, DAL |
| pùu- / pu- | eggs, balls, fruits | P&K, DAL |
| bya- | roads, paths | DAL |
| byár- | articles of clothing | P&K |
| byar- | walls | DAL |
| byàñ- / byan- | florescences, bunches | P&K, DAL |
| pèñ- / pen- | houses, buildings | P&K, DAL |
| ko- | bowls, bangles | DAL |
| pyàr- | grains | P&K |
| per- (Hari/Hija) ~ pyar- (Bulla) | small grain-like things | DAL |
| ròñ- / ron- | times/iterations, seasons, generations, doses; *róŋé* 'once' | P&K, DAL |
| cáñ- / chan- | pots, pans | P&K, DAL |
| lóo- / lo- | days | P&K, DAL |
| ɲáñ- / nyan- | years | P&K, DAL |
| rò- | mornings | P&K |
| ro- | fowl | DAL |
| táñ- / ton- | groups, herds | P&K, DAL |
| xóo- / kho- | sticks | P&K, DAL |
| tùr- / tur- | cups, bamboo mugs | P&K, DAL |
| tù- | scoops | P&K |
| góñ- / gya- | handfuls | P&K, DAL |
| u- | punches, times, holes | DAL |

Other measure classifiers: lyéñ- (armspans), túu- (forearm spans), téñ- (fingerspans), nàñ- (hand breadths), kúu- (arm-to-sternum length), góʔ- (handspan), dáa- (paces), plus DAL gar- (paddy fields), gii- / po- (baskets), ku- (plates), pon- (villages), yo- (kinds), and others.

### Inferences
**Numeral phrase rule:**
- Noun + CLF-root + NUM-root for 1–6, 10 and 100.
- Noun + CLF-root + full word (+he) for 7–9, e.g. dor-kanu-he.
- Default to ako 'one/a' after nouns for "a/one X" where the classifier is unknown (DAL: *hime ako*, *ajin ako*).

**Bare counting:** use kṍŋ (kong) for "one" in a counting sequence (Omniglot lists kong, ako, kone).

### Gaps
- Full numeral paradigms for every classifier (especially phonological fusion such as pen-pe vs pem-pe) need DAL page-by-page extraction.
- P&K's 400 and DAL's 'niihe' were garbled in my extraction.

---

## Q7. Phonology and tone

### Takeaway
Apatani has 19 consonants plus an underspecified nasal, 7 vowels (including /ɨ/ and /ə/), contrastive vowel length, nasalization, and a phonemic syllable-final glottal stop.
- **Tone:** P&K 2013 find **two lexical tones, H and L, on morphemes**; the basic tone-bearing unit is the monosyllabic morpheme. These yield at most **three surface contours** on disyllabic words: high-level, falling (low), and rising. Words with a heavy final syllable are always rising in isolation.
- **Notation:** P&K mark H with an acute accent and L with a grave.
- **Earlier claim rejected:** Abraham's 3-tone analysis is judged inaccurate.

### Cited Findings
- **Consonants:** p t c k ʔ / b d ǰ g / m n ɲ ŋ / s x h / l y / r, plus an underspecified nasal ñ. Complex onsets are gy, py, by, my, ly. No Cry- clusters, contra Simon 1972 — [P&K 2013, Tables 1, 4, 5](https://escholarship.org/uc/item/48s3p0z2).
- P&K treat ly as an l + y cluster; MRS treats it as one letter f = [ʎ] — [P&K 2013](https://escholarship.org/uc/item/48s3p0z2); [Omniglot](https://omniglot.com/writing/apatani.htm).
- **Rare-in-Tani features:** contrastively nasalized vowels, phonemic final glottal stop, and voiceless velar fricative x (ᵏx in some dialects) — [P&K 2013, §2](https://escholarship.org/uc/item/48s3p0z2).
- **Vowels:** i ɨ u / e ə o / a. ə mostly occurs only before a coda -r (e.g., làʔŋə́r 'wrist') — [P&K 2013, Table 2, §4.3](https://escholarship.org/uc/item/48s3p0z2).
- **Syllables:** the structure is (Ci)V(X). X is a long vowel, nasalization, or a final consonant, which makes the syllable heavy. Words are minimally bimoraic — [P&K 2013, §4.3–4.4](https://escholarship.org/uc/item/48s3p0z2).
- **Length contrasts:** mɨ̀- 'do' vs mɨ̀ɨ- 'heal'; dù- 'drip' vs dùu- 'sit' — [P&K 2013, §4.3](https://escholarship.org/uc/item/48s3p0z2).
- **Underspecified nasal ñ** (merger of Proto-Tani *-ŋ/*-n/*-m) — [P&K 2013, §4.2.1, Table 3](https://escholarship.org/uc/item/48s3p0z2):

| Environment | Realization | Examples |
|---|---|---|
| word-finally, before fricatives | nasal vowel | ˀa-lyáñ > ˀàlyã́ 'ten' |
| before velar/labial stops | homorganic nasal + nasal vowel | táñ-pà > tã́mpà |
| before coronal stops | n | táñ-dó > tándó |
| before sonorants | deleted | táñ-ŋé > táŋé, táñ-má > támá |
| between vowels | ŋ | làñ-e > láŋè |

- **Glottal stop:** final ʔ is phonemic in the Bulla dialect (merger of Proto-Tani *-k, *-t, *-p), e.g. kóʔ- 'open' vs kóo- 'pry' vs kó- 'eggplant'. It is absent word-finally in some dialects (Michi-Bamin). A word-initial glottal onset is prosodic only — [P&K 2013, §4.2.2](https://escholarship.org/uc/item/48s3p0z2).
- **Other processes** — [P&K 2013, §4.4](https://escholarship.org/uc/item/48s3p0z2):
  - h and ʔ delete between vowels: ˀà-híi > ˀàíi 'blood'.
  - Final high vowels devoice in low-tone words.
  - Several unexplained rhyme alternations: yásì 'water' ~ sɨ̀pə́r 'pond'; ˀáɲì 'two' ~ ɲìʔxã́ 'twenty'.
- **Dialects:** Bulla, Hari, Hong, Dwbo, Hija; P&K describe Bulla (Tajang) — [P&K 2013, §2](https://escholarship.org/uc/item/48s3p0z2).
- **Tone — morphemes:** two lexical tones H and L on morphemes; acute = H, grave = L. Minimal root pairs: kú- 'maternal uncle' / kù- 'dove'; cí- 'brother's wife' / cì- 'bite'; bú- 'snake' / bù- 'uproot' — [P&K 2013, §5.1, Table 8](https://escholarship.org/uc/item/48s3p0z2).
- **Tone — simplex words:** H words are high-level (44/33); L words fall to low (42/41/31). Examples: nóo 'you' vs nòo 'where'; ŋóo 'I' vs mòo 'he/she'; dóo 'existential (inanimate)' vs dùu 'existential (animate)' — [P&K 2013, Table 9](https://escholarship.org/uc/item/48s3p0z2).
- **Tone — disyllables:**
  - A light final syllable gives a **high** contour if all morphemes are H, and a **low (falling)** contour if any morpheme is L: ˀámí 'elder sister' vs ˀámì 'tail'.
  - A heavy final syllable is always **rising** in isolation (tàkə́r 'star' and 'spit').
  - The underlying tone shows up through rightward spreading onto ke 'IND' (kê after H words, kè after L words).
  - Prefixes ˀa-, ta-, ya-, sɨ- are not tone-bearing.
  - [P&K 2013, §5.1, Table 10](https://escholarship.org/uc/item/48s3p0z2).
- **Earlier analyses:**
  - Abraham (1985) proposed three tones ("rising", "level", "falling"; e.g., ámi 'cat', ami 'eye', àmi 'tail'). P&K say these confuse length and glottal stop with tone; the real forms are ˀáamì 'cat', ˀàmíʔ 'eye', ˀámì 'tail' — [P&K 2013, §2](https://escholarship.org/uc/item/48s3p0z2).
  - Simon (1972) claimed Apatani is "comparatively free from … tonal complexities"; P&K reject this — [P&K 2013, §2](https://escholarship.org/uc/item/48s3p0z2).

### Inferences
- **No tone needed in text output.** For a text translator, tone can be omitted, as community orthographies do. Length, nasalization and glottal stop should be preserved where possible (MRS: double vowels, -ñ, ').
- **TTS needs tone.** For text-to-speech, P&K's lexicon (about 1,000 entries with H/L) is the only systematic tonal resource found.

### Gaps
- No systematic description was found of tone on suffixes or of phrase-level tone (beyond spreading to ke).
- No acoustic study beyond P&K was found.

---

## Q8. Verification of the existing app's forms (Confirmed / Refuted / Partly confirmed / Unverifiable)

### Takeaway
Most of the app's core forms are **confirmed** once its MRS spelling is decoded (q = ŋ, z = ɲ, f = ly, w = ɨ).

**Refuted or wrong:**
- desiderative **-byo** (correct: -nan)
- copula **'la'** (correct: sii / tii, or a verbless clause)
- comitative **'lo'** (lo is instrumental; comitative is agin ho)
- **'Helo kupe'** for 'sorry' (attested: Ngiimi helo pe! 'Please forgive me!'; Heruyo! 'I'm sorry')
- numeral spelling **'koha'** (attested: koa / kòáa)

**Partly right:**
- **'ciñ du'** means 'know (how to)'; ability is -la-ken-
- **'nwmopa'** blends dialect forms (nɨmpa; Hija nɨmop)
- **'hela'** is for numerals and successive actions; nouns use la
- **-ci** and past **-to** are 1SG only; 2nd/3rd person use -kin/-ken and -ne

**Coinage:** 'Arò aya' 'good morning' is a recent church-coined calque according to DAL.

### Cited Findings

**Abbreviations used in the Source column:**
- **DAL** = [Dictionary of the Apatani Language](https://airs.org.in/wp-content/uploads/2024/10/Dictionary-of-the-Apatani-Language.pdf)
- **P&K** = [Post & Kanno 2013](https://escholarship.org/uc/item/48s3p0z2)
- **Omn** = Omniglot ([alphabet](https://omniglot.com/writing/apatani.htm), [numbers](https://omniglot.com/language/numbers/apatani.htm))
- **Blog** = [speakapatani 2009](https://speakapatani.blogspot.com/2009)
- **LD** = [Living Dictionaries](https://livingdictionaries.app/apatani/entry/qtjw01JBkHv1uydutkdb)

#### Pronouns

| App form | Meaning | Verdict | Attested form(s) | Source |
|---|---|---|---|---|
| qo | I | **Confirmed** | ŋóo (combining ŋɨ- / ŋú-); DAL ngo | P&K Table 7; DAL |
| no | you | **Confirmed** | nóo (H tone; contrast nòo 'where'); DAL no | P&K; DAL |
| mò | he/she | **Confirmed** | mòo (L); DAL mo | P&K; DAL |
| qunu | we | **Confirmed** | ŋúnú; DAL ngunu. No inclusive/exclusive distinction. Dual: ŋɨ́ɲì / ngiinyi 'we two' | P&K; DAL; [Grambank](https://grambank.clld.org/languages/apat1240) |
| molu | they | **Confirmed** | móolù; DAL molu | P&K; DAL |
| qiika | my | **Confirmed** (mixed spelling) | ŋɨ́kà; DAL ngiika. Consistent MRS would be qwka | P&K; DAL |
| niika | your | **Confirmed** (mixed spelling) | nɨ́kà; DAL niika | P&K; DAL |
| mòka | his/her | **Confirmed** (tone mark doubtful) | móokà (P&K gives H on the first syllable, not L); DAL moka | P&K; DAL |

#### Case markers and particles

| App form | Meaning | Verdict | Attested form(s) | Source |
|---|---|---|---|---|
| mi | object marker | **Confirmed** | mì (accusative; also dative and 'than') | P&K; DAL |
| ho | locative | **Confirmed** | ho: locative, mid-distance / time / lative. Also daka, ko, so (see Q3) | DAL; P&K hò |
| hokw | ablative | **Confirmed** | hokii [hoki] 'from' (= MRS hokw). *Noh hokii?* 'Where are you from?' | DAL; Blog |
| lo | comitative | **Refuted** | lo = instrumental 'with / by means of', and passive agent 'by'. Comitative = (GEN) agin ho / agin pa | DAL s.v. lo, agin ho |
| -ka | genitive | **Confirmed** | ka genitive (postposition after nouns, suffix on pronouns) | DAL; P&K -kà |
| -kii | genitive / possessive | **Confirmed** (different function) | kii = possessive / predicative ('Tama's'; 'mine') and possessor in 'have' clauses; P&K -kɨ (ŋɨkɨ póosá dó 'I have money') | DAL s.v. kii; P&K |
| ha | yes/no question particle | **Confirmed** | hà ~ =à, clause-final | P&K; DAL |
| lo | question particle | **Confirmed** | lo = polar question expecting 'yes' (*No ayasiido lo?* 'Are you fine?') | DAL s.v. lo; Blog |

#### Verb suffixes

| App form | Meaning | Verdict | Attested form(s) | Source |
|---|---|---|---|---|
| -ma | negative | **Confirmed** | -ma, before tense suffixes (*a-ma-ne* 'didn't come') | DAL; P&K |
| -to | past | **Confirmed** (restricted) | 1SG non-proximal perfective. Use -ne for 2nd/3rd person (*Mo lune* 'He spoke'). -te = 1SG remote / anterior | DAL s.v. -to, -ne, -te; P&K -té(ʔ), -né |
| -tii | perfect | **Confirmed** | -tii: past with continuing effects (*No nii miitii?* 'What have you done?'). P&K -tɨʔ 'PFV' (*moo pabitɨʔ* 'He has chopped (the wood) for us') | DAL; P&K |
| -ci | future | **Partly confirmed** | -chi = 1SG future on monosyllabic roots (*Ngo Bank Tinali linchi*); P&K -cì 'Intentional', not normally 3rd person. Others: -talyi (1SG, longer roots), -kin-do / -ken-do (2/3), -lyi ('going to'; P&K irrealis) | DAL; P&K |
| -du (1st person) vs -do | present / continuous | **Partly confirmed** | P&K: -dùu = habitual, "conjunct" (1st-person statements / 2nd-person questions); -dó = factual imperfective, rare in 1st-person declaratives. DAL: both are present / continuous / proximal past, -du preferred for 1st person; progressive -lado | P&K; DAL |
| -byo | desiderative | **Refuted** | Desiderative = -nan / -nañ (*Molu apin diinando* 'They want to eat'; P&K *tánâŋ dò* 'want to drink'). DAL byo = assertive particle ('That's true!') | DAL s.v. -nan, byo; P&K |
| -to | imperative | **Confirmed** | -to (also -ŋé / -nge, polite / future -lya) | DAL; P&K |
| -pe | benefactive imperative | **Confirmed** | pe = polite 'please do for me / to me', suffixed to monosyllabic verbs or after -to / -lya (*lato pe* 'take it for me'; *bilya pe* 'please lend me'). Grambank: benefactive in imperatives with a 1st-person benefactor | DAL s.v. pe, -to pe; [Grambank GB103](https://grambank.clld.org/languages/apat1240) |
| -yo | prohibitive | **Confirmed** | -yó (*íyó!* 'Don't go!'; *Diiyo* 'Don't eat!'); future -lyayo | P&K; DAL |
| -yoka | prohibitive | **Confirmed** (narrower meaning) | -yoka = 'you cannot / may not' (negative permissive, -yo + ka) | DAL s.v. -yoka, -yo |
| -sa | hortative | **Confirmed** | -sa 'let us' (*Diipyosa* 'Let's eat first!') | DAL s.v. -sa |
| -kenempe / -kenento | permissive | **Confirmed** (variant spelling) | -kiinen pe / -kenen pe 'let me' (*Ngiimi imikiinen pe!* 'Let me sleep!'); -kiinento 'let someone' (*Momi lukiinento* 'Let him/her speak') | DAL s.v. -kiinen pe, -kiinento |

#### Copulas, existentials, ability, conjunction

| App form | Meaning | Verdict | Attested form(s) | Source |
|---|---|---|---|---|
| da | standing / animate existential | **Confirmed** (gloss adjusted) | da / dàʔ = existential, standing referent or entity with legs | DAL; P&K |
| du | sitting existential | **Confirmed** | du / dùu = sitting; P&K: animate focus | DAL; P&K |
| do | lying existential | **Confirmed** | do / dó = lying; landscape, houses, objects; P&K: inanimate focus | DAL; P&K |
| zima | negative existential | **Confirmed** | nyima (MRS zima); P&K ɲí + -ma (*ŋɨkɨ póosá ɲímá* 'I don't have any money') | DAL; P&K |
| la | copula | **Refuted** | Equational copula = sii (past tii / siitii), or a verbless clause (*Si ngiika ude* 'This is my house'). la = 'and', complementizer 'that', suffix 'then / can', and content-question marker | DAL s.v. sii, tii, la; P&K s.v. la |
| ciñ du | can | **Partly confirmed** | chin-du = 'knows (how)'; -chin 'know how to'. General ability = V-la-ken-do (*Ngo miilakendo* 'I can do it'). P&K -laa 'can' | DAL; P&K |
| lakema | cannot | **Confirmed** (spelling) | -la-ken-ma (*alakenma* 'cannot go'); also -la-ma (*tuhii-tukhelama* 'cannot move'). MRS: lakeñma | DAL s.v. -la |
| hela | and | **Partly confirmed** | hela / ela = numeral 'and' (*alyan hela yango* 'fifteen') and 'and then' between successive verbs. For nouns use la (*Tage la Catu la Ziro caane* 'Tage and Catu went up to Ziro') or nyi / ɲi for pairs | DAL s.v. hela, la; P&K s.v. hela, la, ɲì |

#### Question words

| App form | Meaning | Verdict | Attested form(s) | Source |
|---|---|---|---|---|
| hu | who | **Confirmed** | hùu / hu | P&K; DAL |
| nw | what | **Confirmed** | nɨ́ɨ / nii | P&K; DAL |
| no ho | where | **Confirmed** | noho 'where' (locative); no '(to) where'; P&K nòo (L) | DAL; P&K |
| niida | when | **Confirmed** (future only) | niida = when (future); niido = when (past); P&K nɨ́ɨ dóo | DAL; P&K |
| nwmopa | why | **Partly confirmed / mis-spelled** | Bulla nɨ́mpà / niimpa; Hija nɨmop / niimop; Hong nɨtepa / niitepa. 'nwmopa' is unattested | P&K; DAL |
| nwtañpà | how | **Confirmed** | nɨ́táñpà / niitampa | P&K; DAL |
| nehe | how many | **Confirmed** | néehé ~ née; DAL nehe; plus classifier-specific CLF-ne forms | P&K; DAL |

#### Numerals 1–10

| App form | Meaning | Verdict | Attested form(s) | Source |
|---|---|---|---|---|
| ako | 1 | **Confirmed** | ˀákó / ako ('one', irregular; after nouns 'a/one'); counting form kṍŋ (kong); kone 'one (persons)' | P&K; DAL; Omn |
| azì | 2 | **Confirmed** | ˀáɲì / anyi (MRS azi) | P&K; DAL |
| hiq | 3 | **Confirmed** (spelling note) | híñ [hĩ́ŋ] / hin. MRS would write hiñ | P&K; DAL; Omn |
| pwfe | 4 | **Confirmed** (variant) | pɨ̀lyíi (P&K); piilye [pilje] (DAL); pɨlye / pɨlyi (Omn). MRS pwfe = pɨlye | P&K; DAL; Omn |
| yaqo | 5 | **Confirmed** | yáŋó / yango | P&K; DAL |
| xw | 6 | **Confirmed** | xɨ́ɨ / khii | P&K; DAL |
| kanu | 7 | **Confirmed** | kánú | P&K; DAL |
| pi'zi | 8 | **Confirmed** | píʔɲì / pinyi | P&K; DAL |
| koha | 9 | **Refuted** (spelling) | kòáa / koa [ko´a] / kowa. No source has h | P&K; DAL; Omn |
| afañ | 10 | **Confirmed** | ˀàlyáñ [ˀàlyã́] / alyan (MRS afañ) | P&K; DAL |

#### Classifiers

| App form | Verdict | Attested meaning | Source |
|---|---|---|---|
| dor | **Confirmed** | large / high animals, four-wheeled vehicles | P&K; DAL |
| so | **Confirmed** | long, thin, flexible things; snakes, fish | P&K; DAL |
| bu | **Confirmed** | poles, long cylinders, large spheres | P&K; DAL |
| ta | **Confirmed** | flat sheets, books; P&K form táʔ- has a glottal stop | P&K; DAL |
| bar | **Confirmed** | money units, discs, coins, months | P&K; DAL |
| pu | **Confirmed** | eggs, balls, fruits | P&K; DAL |
| bya | **Confirmed** (check intended meaning) | DAL bya- = roads / paths. Different roots: byar- / byár- (walls / clothing), byan- / byàñ- (bunches / florescences) | DAL; P&K |
| pen | **Confirmed** | houses, buildings | P&K; DAL |
| ko | **Confirmed** | bowls, bangles (DAL only) | DAL |
| pyar | **Confirmed** | grains, small grain-like things (Bulla; Hari / Hija per-) | P&K; DAL |
| roñ | **Confirmed** | times, seasons, generations | P&K; DAL |

#### Greetings and phrases

| App phrase | Meaning | Verdict | Evidence | Source |
|---|---|---|---|---|
| Paya paco | thank you | **Confirmed** | DAL lists *aro pacho* 'Thank you', with synonyms *paya-pacho* and *paya aro pacho* (MRS c = ch). LD has *aro' paco* [aroʔ paco] 'expression of happiness; thank you' | DAL s.v. aro; LD |
| No aya siido lo? | how are you? | **Confirmed** | DAL: *No ayasiido lo?* 'Are you fine? (I hope that you are fine)' and *No ayasiido ha?* 'How are you?'. Blog: *Aya siido lo?* as a phone greeting | DAL s.v. lo, ha, aya; Blog |
| Arò aya | good morning | **Attested but non-traditional** | DAL calls *aro aya* (good morning) a neologism coined by Christian preachers as a literal translation of English. Traditional greetings are questions: *No, no inpa?* 'Where are you going?'; *Knii miidu?* 'What are you doing?'. The tone mark on Arò is unverified | DAL introduction (passage on Christian neologisms, before "Attitudes towards the language"); Blog |
| Helo kupe | sorry | **Refuted / unattested** | DAL: *Ngiimi helo pe!* 'Please forgive me!' (helo 'to forgive' + pe). *heruyo!* interj. 'I'm sorry'. 'kupe' as a unit is unattested | DAL s.v. helo, heru |
| Apiñ dwtiiku ha? | have you eaten? | **Confirmed** | DAL: *Aro apin diitiiku ha?* 'Did you have your breakfast?' (apin 'rice / meal' + dii 'eat' + -tii + -ku + ha). Consistent MRS would be dwtwku | DAL s.v. apin |

### Inferences
**Highest-priority fixes for the app:**
1. Desiderative -byo → **-nan**.
2. Copula 'la' → **sii**, or zero copula for "X is Y"; **tii** for past.
3. Comitative 'lo' → **GEN + agin ho**; keep lo for the instrumental 'with (a tool)'.
4. 'Helo kupe' → **Ngiimi helo pe!** ('Please forgive me') or **Heruyo!** ('I'm sorry').
5. 'koha' → **koa**.
6. 'nwmopa' → **nwmpa** (Bulla; Hija nwmop).
7. Add **person-sensitivity** to tense (see the Q4 rules):
   - 1st person: -chi / -talyi, -to / -te.
   - 2nd/3rd person: -kin-do / -ken-do, -ne.
8. Use **la (or nyi)** for noun coordination and **hela** for numerals and verb sequences.
9. Treat **'ciñ du'** as 'know (how)', not general 'can'; use **V-la-ken-do** for 'can'.

**Orthography:**
- Normalize mixed spellings (qiika / niika / niida / dwtiiku) to a single convention (MRS w or DAL ii).
- Either drop tone accents or apply P&K's H/L marking consistently.
  - mòka should be **móokà** if marked; mò = mòo is correct as L.

### Gaps
- No native-speaker validation was possible; verdicts rest on P&K (Bulla dialect) and DAL (multi-dialect, with Bulla/Hari/Hija variants noted).
- The app's intended meaning for "bya" is unknown, so the verdict is form-level only.
- Abraham 1985 (CIIL) and Kani & Kani 1994 could not be accessed directly. Forms specific to those works (e.g., any Abraham-style tone marks, or a possible 'ciñ' ability construction) cannot be excluded.
- The Living Tongues / Living Dictionaries example sentences were not systematically mined (only one entry checked); individual LD entries showed no example sentences.
