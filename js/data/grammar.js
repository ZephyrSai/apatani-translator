// Apatani grammar data used by the translators, the grammar tab and the AI prompt.
// Spelling: Apatani Modified Roman Script (ALDC / Tanw Aguñ): w=ɨ v=ə q=ŋ z=ɲ f=ʎ(ly) x=x c=c j=ɟ y=j ñ=nasal '=ʔ
// Source tags:  TA  = Tanw Aguñ ALDC dictionary (CC BY 4.0)
//               PK  = Post & Kanno 2013, Himalayan Linguistics 12(1)
//               DAL = Dictionary of the Apatani Language (Bouchery / Apatani Language Project 2009)
//               GB  = Grambank / WALS codings of Abraham 1985
//               INF = our inference from the above; not yet checked by a native speaker
// See research_notes/ and reports/ for the evidence behind every row.
window.APATANI_GRAMMAR = (function () {
  "use strict";

  // ---------------------------------------------------------------- alphabet
  const alphabet = [
    { letter: "A a", ipa: "a", everyday: "a", role: "Vowel", example: "akì", gloss: "dog" },
    { letter: "B b", ipa: "b", everyday: "b", role: "Consonant", example: "balu", gloss: "garden" },
    { letter: "C c", ipa: "c ~ tɕ", everyday: "ch", role: "Consonant", example: "ciru'", gloss: "pocket" },
    { letter: "D d", ipa: "d", everyday: "d", role: "Consonant", example: "dipe", gloss: "spade" },
    { letter: "E e", ipa: "e", everyday: "e", role: "Vowel", example: "emo", gloss: "paddy" },
    { letter: "F f", ipa: "ʎ (ly)", everyday: "ly", role: "Consonant", example: "afo", gloss: "tongue" },
    { letter: "G g", ipa: "g", everyday: "g", role: "Consonant", example: "tagi", gloss: "sickle" },
    { letter: "H h", ipa: "h", everyday: "h", role: "Consonant", example: "hamañ", gloss: "vegetable" },
    { letter: "I i", ipa: "i", everyday: "i", role: "Vowel", example: "imi", gloss: "sleep" },
    { letter: "J j", ipa: "ɟ ~ dʑ", everyday: "j", role: "Consonant", example: "jomw", gloss: "cloud" },
    { letter: "K k", ipa: "k", everyday: "k", role: "Consonant", example: "kwle", gloss: "river" },
    { letter: "L l", ipa: "l", everyday: "l", role: "Consonant", example: "alo", gloss: "salt" },
    { letter: "M m", ipa: "m", everyday: "m", role: "Consonant", example: "miyu", gloss: "person" },
    { letter: "N n", ipa: "n", everyday: "n", role: "Consonant", example: "nesu", gloss: "granary" },
    { letter: "O o", ipa: "o", everyday: "o", role: "Vowel", example: "o", gloss: "rice beer" },
    { letter: "P p", ipa: "p", everyday: "p", role: "Consonant", example: "papù", gloss: "egg" },
    { letter: "Q q", ipa: "ŋ", everyday: "ng", role: "Consonant", example: "qwi", gloss: "fish" },
    { letter: "R r", ipa: "r", everyday: "r", role: "Consonant", example: "tarù", gloss: "rope" },
    { letter: "S s", ipa: "s", everyday: "s", role: "Consonant", example: "subú", gloss: "mithun" },
    { letter: "T t", ipa: "t", everyday: "t", role: "Consonant", example: "tabú", gloss: "snake" },
    { letter: "U u", ipa: "u", everyday: "u", role: "Vowel", example: "uì", gloss: "spirit" },
    { letter: "V v", ipa: "ə", everyday: "e", role: "Vowel", example: "takvr", gloss: "star" },
    { letter: "W w", ipa: "ɨ", everyday: "ii", role: "Vowel", example: "twrw", gloss: "forehead" },
    { letter: "X x", ipa: "x", everyday: "kh", role: "Consonant", example: "xui'", gloss: "sour" },
    { letter: "Y y", ipa: "j", everyday: "y", role: "Consonant", example: "yamù", gloss: "fire" },
    { letter: "Z z", ipa: "ɲ", everyday: "ny", role: "Consonant", example: "azañ", gloss: "year" },
    { letter: "-ñ", ipa: "◌̃", everyday: "n / ng", role: "Nasaliser", example: "yasañ", gloss: "firewood" },
    { letter: "'", ipa: "ʔ", everyday: "(often omitted)", role: "Glottal stop", example: "la'ta'", gloss: "stick" }
  ];

  const tones = [
    { name: "High (H)", mark: "acute ´ (optional)", contour: "high level on light-final words", example: "nóo", gloss: "you", src: "PK" },
    { name: "Low (L)", mark: "grave ` (optional)", contour: "falls to low", example: "nòo", gloss: "where", src: "PK" },
    { name: "Rising (surface)", mark: "—", contour: "any word ending in a heavy syllable (long vowel, -ñ, -', -r) rises in isolation", example: "takvr", gloss: "star", src: "PK" }
  ];

  // ---------------------------------------------------------------- pronouns
  // Case forms fuse onto stems qw- / nw- / mò- (PK Table 7; TA spellings).
  const pronouns = {
    "1sg": { nom: "qo", gen: "qwka", acc: "qwmi", dat: "qwpa", poss: "qwkw", en: ["I", "me", "my", "mine"], src: "TA/PK" },
    "2sg": { nom: "no", gen: "nwka", acc: "nwmi", dat: "nwpa", poss: "nwkw", en: ["you", "you", "your", "yours"], src: "TA/PK" },
    "3sg": { nom: "mò", gen: "mòka", acc: "mòmi", dat: "mòpa", poss: "mòkw", en: ["he/she", "him/her", "his/her", "his/hers"], src: "TA/PK/DAL" },
    "1du": { nom: "qwzì", gen: "qwzìka", acc: "qwzìmi", dat: "qwzìpa", poss: "qwzìkw", en: ["we two"], src: "TA" },
    "2du": { nom: "nwzi", gen: "nwzika", acc: "nwzimi", dat: "nwzipa", poss: "nwzikw", en: ["you two"], src: "TA" },
    "3du": { nom: "mò azi", gen: "mò azika", acc: "mò azimi", dat: "mò azipa", poss: "mò azikw", en: ["they two"], src: "TA" },
    "1pl": { nom: "qunu", gen: "qunuka", acc: "qunumi", dat: "qunupa", poss: "qunukw", en: ["we", "us", "our", "ours"], src: "PK/DAL" },
    "2pl": { nom: "nunu", gen: "nunuka", acc: "nunumi", dat: "nunupa", poss: "nunukw'", en: ["you all"], src: "TA" },
    "3pl": { nom: "molu", gen: "moluka", acc: "molumi", dat: "molupa", poss: "molukw", en: ["they", "them", "their", "theirs"], src: "PK/DAL" }
  };

  // ---------------------------------------------------------------- numerals
  const numerals = {
    units: ["", "ako", "azì", "hiq", "pwfe", "yaqo", "xw", "kanu", "pi'zi", "koha"], // koha = ALDC spelling; DAL/PK koa
    counting1: "koq", // kṍŋ — bare counting 'one' (PK); kone 'one (person)'
    tens: { 1: "afañ", 2: "zi'xañ", 3: "hiñxañ", 4: "afañ pwfi", 5: "afañ yaqo", 6: "afañ xw", 7: "kanu xaqe", 8: "pi'zi xaqe", 9: "koha xaqe" },
    hundreds: { 1: "laqe", 2: "lañzi", 3: "lañhiñ", 4: "lampwfi", 5: "laqo", 6: "lañxw", 7: "lañkanu", 8: "lampi'zi", 9: "lañkoha" },
    thousand: "jar", thousandOne: "jare",
    // classifier + numeral-root compounds (PK §5.2; DAL dor- paradigm). 7–9 use the full word + he.
    clfRoots: { 1: "e", 2: "zi", 3: "hiñ", 4: "pi", 5: "qo", 6: "xw", 7: "kanuhe", 8: "pi'zihe", 9: "kohahe", 10: "fañ" },
    src: "TA (forms) / PK, DAL (compounding)"
  };

  const classifiers = [
    { clf: "dor", gloss: "large animals (quadrupeds), four-wheeled vehicles", nouns: ["dog", "cow", "mithun", "pig", "goat", "horse", "cat", "tiger", "bear", "deer", "buffalo", "elephant", "monkey", "car", "bus", "truck", "animal", "leopard"], example: "sww dorzi (two cows)", src: "PK/DAL" },
    { clf: "so", gloss: "long flexible things; snakes, fish, ropes, worms", nouns: ["snake", "fish", "rope", "worm", "eel", "thread", "string", "hair"], example: "qwi sozi (two fish)", src: "PK/DAL" },
    { clf: "bu", gloss: "poles, bamboo, trees, long cylinders, hands", nouns: ["tree", "bamboo", "pole", "stick", "post", "pillar", "hand", "leg", "pen", "pencil", "bottle"], example: "sanw bue (one tree)", src: "PK/DAL" },
    { clf: "ta'", gloss: "flat sheets, leaves, books, paper", nouns: ["book", "paper", "leaf", "letter", "sheet", "page", "card", "photo", "plank"], example: "xeta' ta'zi (two books)", src: "PK/DAL" },
    { clf: "bar", gloss: "money units, coins, discs, plots, months", nouns: ["rupee", "coin", "money", "month", "plot", "plate"], example: "twko bare (one rupee)", src: "PK/DAL" },
    { clf: "pu", gloss: "eggs, balls, fruits, round things", nouns: ["egg", "ball", "fruit", "apple", "orange", "mango", "stone", "potato", "head"], example: "papù puzi (two eggs)", src: "PK/DAL" },
    { clf: "bya", gloss: "roads, paths", nouns: ["road", "path", "way", "street"], example: "leñbo byae (one road)", src: "DAL" },
    { clf: "byar", gloss: "articles of clothing; walls", nouns: ["shirt", "cloth", "dress", "shawl", "skirt", "coat", "wall"], example: "tarw byarzi (two shirts)", src: "PK/DAL" },
    { clf: "pen", gloss: "houses, buildings", nouns: ["house", "home", "building", "hut", "school", "church", "granary", "shop"], example: "ude peñe (one house)", src: "PK/DAL" },
    { clf: "ko", gloss: "bowls, bangles", nouns: ["bowl", "bangle", "cup"], example: "ko-zi (two bowls)", src: "DAL" },
    { clf: "pyar", gloss: "grains, small grain-like things", nouns: ["grain", "seed", "bead", "rice grain"], example: "pyarzi", src: "PK/DAL" },
    { clf: "roñ", gloss: "times, occurrences, seasons", nouns: ["time", "times", "season", "generation", "dose"], example: "roqe (once), roze (twice)", src: "PK/DAL/TA" },
    { clf: "lo", gloss: "days", nouns: ["day", "days"], example: "lo-zi (two days)", src: "PK/DAL" },
    { clf: "zañ", gloss: "years", nouns: ["year", "years"], example: "zañzi (two years)", src: "PK/DAL" },
    { clf: "cañ", gloss: "pots, pans", nouns: ["pot", "pan", "vessel"], example: "cañe (one pot)", src: "PK/DAL" },
    { clf: "tur", gloss: "cups, bamboo mugs", nouns: ["mug", "glass"], example: "turzi (two mugs)", src: "PK/DAL" }
  ];

  // ---------------------------------------------------------------- verbal morphology
  // slot order: root → derivation (bi, nañ, la-keñ, kiñ, ko) → ma → tense/aspect → ku → particle
  // person: "1" = first-person statements / second-person questions; "23" = other persons; "any".
  const suffixes = [
    { id: "PRES1", form: "du", gloss: "present / habitual (I, we)", slot: 5, person: "1", src: "PK/DAL" },
    { id: "PRES", form: "do", gloss: "present / factual (you, he, she, they)", slot: 5, person: "23", src: "PK/DAL" },
    { id: "PROG", form: "lado", gloss: "is ___-ing (progressive)", slot: 5, person: "any", src: "DAL" },
    { id: "PST1", form: "to", gloss: "past (I, we)", slot: 5, person: "1", src: "DAL" },
    { id: "PST", form: "ne", gloss: "past (you, he, she, they)", slot: 5, person: "23", src: "DAL/PK" },
    { id: "ANT", form: "te", gloss: "did (and came back); anterior past", slot: 5, person: "1", src: "DAL/PK" },
    { id: "PERF", form: "tw", gloss: "has done; done with lasting effect", slot: 5, person: "any", src: "DAL -tii / PK -tɨʔ", alt: ["tii", "tw'"] },
    { id: "COMPL", form: "ku", gloss: "already; completed (now)", slot: 6, person: "any", src: "DAL/PK" },
    { id: "FUT1", form: "ci", gloss: "will (I) — monosyllabic roots", slot: 5, person: "1", src: "DAL -chi / PK -cì" },
    { id: "FUT1L", form: "tafi", gloss: "will (I) — longer roots", slot: 5, person: "1", src: "DAL -talyi" },
    { id: "FUT", form: "kiñdo", gloss: "will (you, he, she, they) — monosyllabic roots", slot: 5, person: "23", src: "DAL -kin-do", alt: ["kindo"] },
    { id: "FUTL", form: "keñdo", gloss: "will (you, he, she, they) — longer roots", slot: 5, person: "23", src: "DAL -ken-do", alt: ["kendo"] },
    { id: "IRR", form: "fi", gloss: "going to; about to", slot: 5, person: "any", src: "DAL -lyi / PK -lyí", alt: ["lyi"] },
    { id: "NEG", form: "ma", gloss: "not", slot: 4, person: "any", src: "DAL/PK" },
    { id: "DESID", form: "nañ", gloss: "want to", slot: 2, person: "any", src: "DAL -nan / PK -nañ", alt: ["nan"] },
    { id: "ABIL", form: "lakeñ", gloss: "can; be able to", slot: 2, person: "any", src: "DAL -la-ken / PK -laa", alt: ["laken", "laakeñ"] },
    { id: "KNOW", form: "ciñ", gloss: "know how to", slot: 2, person: "any", src: "DAL -chin" },
    { id: "NEED", form: "kiñ", gloss: "need to; have to", slot: 2, person: "any", src: "PK -kiñ" },
    { id: "BEN", form: "bi", gloss: "for (someone)", slot: 1, person: "any", src: "DAL/PK" },
    { id: "PASS", form: "ko", gloss: "passive (is done by)", slot: 3, person: "any", src: "DAL" },
    { id: "IMP", form: "to", gloss: "do it! (command)", slot: 7, person: "2", src: "DAL/PK" },
    { id: "IMP2", form: "qe", gloss: "do it! (command)", slot: 7, person: "2", src: "PK -ŋé" },
    { id: "IMPF", form: "fa", gloss: "please do (later); polite command", slot: 7, person: "2", src: "DAL -lya; TA example áakuñfa", alt: ["lya"] },
    { id: "BENIMP", form: "pe", gloss: "do it for me, please", slot: 8, person: "2", src: "DAL pe / GB103" },
    { id: "PROH", form: "yo", gloss: "don't!", slot: 7, person: "2", src: "DAL/PK" },
    { id: "PROHF", form: "fayo", gloss: "don't (later)!", slot: 7, person: "2", src: "DAL -lyayo" },
    { id: "PROHM", form: "yoka", gloss: "you may not", slot: 7, person: "2", src: "DAL" },
    { id: "HORT", form: "sa", gloss: "let's", slot: 7, person: "1", src: "DAL" },
    { id: "LETME", form: "kwneñ pe", gloss: "let me", slot: 7, person: "1", src: "DAL -kiinen pe", alt: ["kiinen pe", "kenem pe"] },
    { id: "LET3", form: "kwneto", gloss: "let him/her/them", slot: 7, person: "3", src: "DAL -kiinento; TA example da'fakwne to", alt: ["kiinento", "kwne to"] },
    { id: "PURP", form: "pa", gloss: "in order to", slot: 7, person: "any", src: "PK -pà" },
    { id: "NMLZ", form: "nwñ", gloss: "the one that / which (relative clause); since", slot: 7, person: "any", src: "DAL -niin; TA example dùunwñ", alt: ["niin", "nii"] },
    { id: "SEQ", form: "la", gloss: "and then (non-final verb)", slot: 7, person: "any", src: "DAL" },
    { id: "WHILE", form: "fi ho", gloss: "while; when", slot: 7, person: "any", src: "DAL -lyi ho" }
  ];

  // Clause-final particles
  const particles = [
    { form: "ha", gloss: "yes/no question", src: "PK/DAL" },
    { form: "lo", gloss: "question expecting 'yes' (I hope…)", src: "DAL" },
    { form: "a", gloss: "emphasis (…, ok!)", src: "TA" },
    { form: "ke", gloss: "new information; resolutive", src: "PK/DAL" },
    { form: "yuke", gloss: "it is said (reported)", src: "PK" },
    { form: "po", gloss: "it seems (inferred)", src: "PK" },
    { form: "kw", gloss: "emphatic final particle", src: "TA" }
  ];

  // Postpositions / case markers (after the noun phrase)
  const postpositions = {
    acc: { form: "mi", gloss: "object / recipient; 'than'", src: "PK/DAL" },
    dat: { form: "pa", gloss: "for; to (purpose, recipient)", src: "PK/DAL/TA" },
    loc: { form: "ho", gloss: "in; at; to (place, time)", src: "TA/DAL" },
    locNear: { form: "so", gloss: "here; at (near speaker)", src: "TA/PK" },
    locAt: { form: "ko", gloss: "at; at X's place", src: "TA/DAL" },
    locNP: { form: "daka", gloss: "in/on (inside a noun phrase: 'the X on the table')", src: "DAL" },
    abl: { form: "hokw", gloss: "from", src: "TA/DAL" },
    perl: { form: "hoopa", gloss: "through; via; for", src: "TA/DAL" },
    ins: { form: "lo", gloss: "with (a tool); by (agent of passive)", src: "TA/DAL" },
    com: { form: "agiñ ho", gloss: "together with (a person)", src: "TA/DAL" },
    gen: { form: "ka", gloss: "of; 's", src: "PK/DAL" },
    poss: { form: "kw", gloss: "belongs to; 'X has'", src: "TA/PK/DAL" },
    top: { form: "hww", gloss: "the; as for (topic)", src: "DAL hii / PK hɨ̀ɨ" },
    till: { form: "fihe", gloss: "until; till", src: "TA" }
  };

  // Existential / posture verbs (DAL, PK)
  const existentials = {
    standing: { form: "da'", gloss: "is there (standing; has legs)", src: "TA/DAL/PK" },
    animate: { form: "dùu", gloss: "is there (sitting; animate)", src: "TA/DAL/PK" },
    inanimate: { form: "do", gloss: "is there (lying; objects, places)", src: "TA/DAL/PK" },
    negative: { form: "zima", gloss: "is not there; does not have", src: "TA/DAL/PK" }
  };

  // ---------------------------------------------------------------- closed-class English → Apatani
  const functionWords = {
    // demonstratives (prenominal genitive form + optional postnominal si)
    this: { pre: "swka", post: "si", src: "DAL siika / PK sɨ́kà" }, these: { pre: "swka", post: "si", src: "DAL siika / PK sɨ́kà" },
    that: { pre: "íñka", post: "íñsi", src: "TA" }, those: { pre: "íñka", post: "íñsi", src: "TA" },
    // wh-words (in situ)
    who: { form: "hu", src: "TA" }, whom: { form: "humi", src: "TA" }, whose: { form: "hukw", src: "TA" },
    what: { form: "nw", src: "TA" }, which: { form: "nw", src: "TA/DAL" },
    where: { form: "no ho", src: "TA" }, whereFrom: { form: "no hokw", src: "TA" }, whereTo: { form: "no", src: "DAL" },
    whenFut: { form: "nw da", src: "TA" }, whenPast: { form: "nw do", src: "TA" },
    why: { form: "nwmpa", src: "TA/PK" }, how: { form: "nwtañpà", src: "TA/PK" }, howMany: { form: "ne", src: "TA/PK" },
    // conjunctions
    andNoun: { form: "la", src: "TA/DAL" }, andClause: { form: "ho", src: "TA" }, andThen: { form: "hela", src: "DAL" },
    but: { form: "hojalo", src: "TA" }, although: { form: "jalo", src: "TA" }, or: { form: "ma'lo", src: "TA" },
    if: { form: "koda", src: "DAL" }, therefore: { form: "hoopa", src: "TA" }, then: { form: "hokoda", src: "TA" },
    // quantifiers / adverbs
    all: { form: "mwlañ", src: "TA" }, everyone: { form: "mwlañja", src: "TA" }, also: { form: "mwlañ", src: "TA" },
    only: { form: "adiñ", src: "TA" }, very: { form: "anoo", src: "TA" }, again: { form: "hwra'", src: "TA" },
    yes: { form: "wñ", src: "TA" }, no: { form: "ma", src: "TA" }, ok: { form: "aju", src: "TA" },
    plural: { form: "atañ", src: "DAL atan / TA atañ" }, some: { form: "icuce", src: "TA" }, something: { form: "haqw", src: "TA" }
  };

  // Common time words (TA spellings)
  const timeWords = {
    today: "swlo", yesterday: "bwfo", tomorrow: "aarda", now: "swsi", tonight: "siyo",
    "this morning": "swro", "last night": "bwyo", "yesterday morning": "bwro", "yesterday evening": "bwfiñ",
    "next year": "dwraada", nowadays: "swzañ-swlò", later: "pwjoda", always: "roqe kamyañ", sometimes: "roqe roqe",
    once: "roqe", twice: "roze", "in the future": "aarda-rida", "tomorrow morning": "koñda",
    "last year": "bwzañ", "this year": "swzañ", "every day": "lo lo"
  };

  // ---------------------------------------------------------------- phrasebook (attested; corrected)
  const phrasebook = [
    { category: "Greetings", en: "How are you?", aldc: "No aya swdo lo?", note: "Literally 'You are well, I hope?' — lo expects 'yes'. DAL: No ayasiido lo?", src: "DAL" },
    { category: "Greetings", en: "I am fine.", aldc: "Qo aya swdu.", note: "First-person -du.", src: "INF from DAL" },
    { category: "Greetings", en: "Thank you.", aldc: "Aro' paco.", note: "Also 'paya paco'. Literally an expression of happiness.", src: "TA/DAL" },
    { category: "Greetings", en: "Where are you going?", aldc: "No, no iñpa?", note: "The traditional greeting on the road (DAL: No, no inpa?).", src: "DAL" },
    { category: "Greetings", en: "What are you doing?", aldc: "No nw mwdu?", note: "Traditional greeting (DAL: No nii miidu?).", src: "DAL" },
    { category: "Greetings", en: "Have you eaten?", aldc: "Apiñ dwtwku ha?", note: "Traditional greeting: 'Have you eaten rice?' (DAL: Apin diitiiku ha?).", src: "DAL" },
    { category: "Greetings", en: "Please forgive me.", aldc: "Qwmi helo pe!", note: "helo 'forgive' + pe 'for me'. Also 'Heruyo!' — I'm sorry.", src: "DAL" },
    { category: "Greetings", en: "Good morning.", aldc: "Aro aya.", note: "A recent loan-translation from English; traditional greetings are questions.", src: "DAL" },
    { category: "Introductions", en: "My name is Kanno.", aldc: "Qwka armyañ hww Kanno.", note: "hww marks the topic; no copula needed.", src: "DAL" },
    { category: "Introductions", en: "Where are you from?", aldc: "No no hokw?", note: "no hokw 'from where'.", src: "TA/DAL" },
    { category: "Introductions", en: "I am from Ziro.", aldc: "Qo Ziro hokw.", note: "hokw = from.", src: "INF from DAL" },
    { category: "Introductions", en: "Are you an Apatani?", aldc: "No Tanw atu sw ha?", note: "sw = equational 'be' (DAL sii).", src: "DAL" },
    { category: "Questions", en: "What is this?", aldc: "Si nw na?", note: "PK: sii nɨ́ɨ nâ?", src: "PK" },
    { category: "Questions", en: "Where is Tage?", aldc: "Tage no ho na?", note: "PK: Tage nôo na?", src: "PK" },
    { category: "Questions", en: "When will they come?", aldc: "Molu nw da áakiñdo?", note: "nw da = when (future).", src: "DAL" },
    { category: "Questions", en: "Why didn't he come?", aldc: "Mò nwmpa áamane?", note: "-ma-ne: negative past.", src: "DAL" },
    { category: "Questions", en: "Whose shirt is this?", aldc: "Hukw tarw na?", note: "DAL: Huka tarii na?", src: "DAL" },
    { category: "Questions", en: "What have you done?", aldc: "No nw mwtw?", note: "-tw: done, with lasting effect.", src: "DAL" },
    { category: "Commands", en: "Come here.", aldc: "So áato.", note: "-to = command.", src: "TA/DAL" },
    { category: "Commands", en: "Come close; I will tell you something.", aldc: "So áadeto, qoya ako lukoso.", note: "From the Tanw Aguñ dictionary.", src: "TA" },
    { category: "Commands", en: "Come early tomorrow.", aldc: "Koñda áakuñfa a.", note: "-fa = polite/future command.", src: "TA" },
    { category: "Commands", en: "Everybody gather here.", aldc: "Mwlañja'hw so áakuñto.", note: "From the Tanw Aguñ dictionary.", src: "TA" },
    { category: "Commands", en: "Don't eat!", aldc: "Dwyo!", note: "-yo = don't.", src: "DAL" },
    { category: "Commands", en: "Let's eat first!", aldc: "Dwpyosa!", note: "-pyo 'first' + -sa 'let's'.", src: "DAL" },
    { category: "Commands", en: "Let me sleep!", aldc: "Qwmi imikwneñ pe!", note: "-kwneñ pe = let me.", src: "DAL" },
    { category: "Commands", en: "Let him wait at the entrance.", aldc: "Mò mi áagyá ho da'fakwne to.", note: "From the Tanw Aguñ dictionary.", src: "TA" },
    { category: "Commands", en: "Eat quickly, ok!", aldc: "Aga dwto a!", note: "From the Tanw Aguñ dictionary.", src: "TA" },
    { category: "Statements", en: "I will speak, ok!", aldc: "Qo lucike a!", note: "From the Tanw Aguñ dictionary.", src: "TA" },
    { category: "Statements", en: "He lives in a village.", aldc: "Mò lemba ho dùudo.", note: "DAL: Mo lemba ho dudu.", src: "DAL" },
    { category: "Statements", en: "They want to eat.", aldc: "Molu apiñ dwnañdo.", note: "-nañ = want to.", src: "DAL" },
    { category: "Statements", en: "I can do it.", aldc: "Qo mwlakeñdo.", note: "-lakeñ = can.", src: "DAL" },
    { category: "Statements", en: "There is no cat in the house.", aldc: "Ude ho áamì zima.", note: "zima = there isn't.", src: "DAL" },
    { category: "Statements", en: "He has three sons.", aldc: "Mòkw oho milo hiñe dùu.", note: "Possessor -kw + existential.", src: "DAL" },
    { category: "Statements", en: "He spoke.", aldc: "Mò lune.", note: "-ne = past (2nd/3rd person).", src: "DAL" },
    { category: "Statements", en: "He didn't come.", aldc: "Mò áamane.", note: "-ma-ne = didn't.", src: "DAL" },
    { category: "Statements", en: "Isn't this Yami's house? I have come to the wrong place.", aldc: "Si Yami ka udema po? Qo áagya'bwdo.", note: "From the Tanw Aguñ dictionary.", src: "TA" },
    { category: "Statements", en: "Is this the entry to the inside of the village?", aldc: "Lemba uraho áako si pe ha?", note: "From the Tanw Aguñ dictionary.", src: "TA" },
    { category: "Statements", en: "Have you returned?", aldc: "No áakurfi ha?", note: "From the Tanw Aguñ dictionary.", src: "TA" }
  ];

  // Attested example sentences in their original spelling (for the AI prompt and for tests).
  // orth: "MRS" (ALDC) or "DAL" (ii=ɨ, ng=ŋ, ny=ɲ, ch=c, kh=x, ly=ʎ) or "PK" (IPA-like).
  const attested = [
    { ap: "Mo lemba ho dudu.", en: "He/she lives in a village.", orth: "DAL", src: "DAL s.v. ho" },
    { ap: "Ngo ngiika ajin mi tasan soye mi bito.", en: "I gave one necklace to my friend.", orth: "DAL", src: "DAL s.v. mi" },
    { ap: "Siika pen mi ngiimi bipe.", en: "Please give me this pen.", orth: "DAL", src: "DAL s.v. ka" },
    { ap: "Sika ude si ngiikii.", en: "This house is mine.", orth: "DAL", src: "DAL s.v. si" },
    { ap: "Si ngiika ude.", en: "This is my house.", orth: "DAL", src: "DAL s.v. si" },
    { ap: "Ngiika armyan hii Kanno.", en: "My name is Kanno.", orth: "DAL", src: "DAL s.v. hii" },
    { ap: "Tarii mi nula lala danyi ho apito.", en: "Dry the shirt under the sun after washing!", orth: "DAL", src: "DAL s.v. -la" },
    { ap: "Ngo so apin diite hela ato.", en: "I came here after I had my meal.", orth: "DAL", src: "DAL s.v. hela" },
    { ap: "Tapu atii koda, hime atan gasukenmane.", en: "If Tapu had come, the children would not have quarreled.", orth: "DAL", src: "DAL s.v. -tii" },
    { ap: "Ngiika aki kapaniin hii pulumane.", en: "The dog that I saw was not white.", orth: "DAL", src: "DAL s.v. -niin" },
    { ap: "No ayasiido lo?", en: "Are you fine? (I hope that you are fine)", orth: "DAL", src: "DAL s.v. lo" },
    { ap: "No nii miidu?", en: "What are you doing?", orth: "DAL", src: "DAL s.v. nii" },
    { ap: "Nii kheta mi no puridu?", en: "What book are you reading?", orth: "DAL", src: "DAL s.v. nii" },
    { ap: "Mo amane.", en: "He/she didn't come.", orth: "DAL", src: "DAL s.v. -ma" },
    { ap: "Ude ho ami nyima.", en: "There is no cat in the house.", orth: "DAL", src: "DAL s.v. nyima" },
    { ap: "Diitoku.", en: "Now you eat!", orth: "DAL", src: "DAL s.v. -to" },
    { ap: "Hiika chair ho duto.", en: "Sit in that chair!", orth: "DAL", src: "DAL s.v. -to" },
    { ap: "Arda alya.", en: "(Please) come tomorrow!", orth: "DAL", src: "DAL s.v. -lya" },
    { ap: "Diiyo.", en: "Don't eat!", orth: "DAL", src: "DAL s.v. -yo" },
    { ap: "Diipyosa.", en: "Let's eat first!", orth: "DAL", src: "DAL s.v. -sa" },
    { ap: "Hiika ball mi ngiimi lato pe.", en: "Take that ball for me!", orth: "DAL", src: "DAL s.v. pe" },
    { ap: "Ngiimi imikiinen pe!", en: "Let me sleep!", orth: "DAL", src: "DAL s.v. -kiinen pe" },
    { ap: "Momi lukiinento.", en: "Let him/her speak.", orth: "DAL", src: "DAL s.v. -kiinento" },
    { ap: "Ngo Ziro ho indu.", en: "I moved to Ziro.", orth: "DAL", src: "DAL s.v. ho" },
    { ap: "Mo lune.", en: "He spoke.", orth: "DAL", src: "DAL s.v. -ne" },
    { ap: "No nii miitii?", en: "What have you done?", orth: "DAL", src: "DAL s.v. -tii" },
    { ap: "Mo luneku.", en: "He/she has spoken.", orth: "DAL", src: "DAL s.v. -ku" },
    { ap: "Ngo Bank Tinali linchi.", en: "I will go to Bank Tinali.", orth: "DAL", src: "DAL s.v. -chi" },
    { ap: "Ngo imitalyi.", en: "I shall sleep.", orth: "DAL", src: "DAL s.v. -talyi" },
    { ap: "Arda Ziro ho Governor akindo.", en: "Tomorrow the Governor will come to Ziro.", orth: "DAL", src: "DAL s.v. -kin" },
    { ap: "No imikendo.", en: "You shall sleep.", orth: "DAL", src: "DAL s.v. -ken" },
    { ap: "Ngo miilakendo.", en: "I can do (it).", orth: "DAL", src: "DAL s.v. -la" },
    { ap: "Tamo santu chalakendo.", en: "Tamo can climb trees.", orth: "DAL", src: "DAL s.v. -la" },
    { ap: "Molu apin diinando.", en: "They want to eat (rice).", orth: "DAL", src: "DAL s.v. -nan" },
    { ap: "Ngo gari bunando.", en: "I wish to own a car.", orth: "DAL", src: "DAL s.v. -nan" },
    { ap: "Kano insi alado.", en: "Kano is coming there.", orth: "DAL", src: "DAL s.v. -lado" },
    { ap: "Ngo apin diiduran.", en: "I'm still eating food.", orth: "DAL", src: "DAL s.v. -duran" },
    { ap: "Ngo siika tarii mi Anya pa riichi.", en: "I will buy a shirt for Anya.", orth: "DAL", src: "DAL s.v. pa" },
    { ap: "Akku Yami nyi Itanagar hokii chado.", en: "Akku and Yami have come from Itanagar.", orth: "DAL", src: "DAL s.v. hokii" },
    { ap: "Dula lo aki randu.", en: "One ties dogs with ropes.", orth: "DAL", src: "DAL s.v. lo" },
    { ap: "Tara ngiika agin ho dukindo.", en: "Tara shall stay with me.", orth: "DAL", src: "DAL s.v. agin ho" },
    { ap: "Mokii oho milobo hinhe du.", en: "He has three sons.", orth: "DAL", src: "DAL s.v. kii" },
    { ap: "Molu niida akindo?", en: "When will they come?", orth: "DAL", src: "DAL s.v. niida" },
    { ap: "Mo niido ane?", en: "When did he/she come?", orth: "DAL", src: "DAL s.v. niido" },
    { ap: "Mo niimpa amane?", en: "Why didn't he/she come?", orth: "DAL", src: "DAL s.v. niimpa" },
    { ap: "No momi kayeyado.", en: "You are taller than him/her.", orth: "DAL", src: "DAL s.v. mi" },
    { ap: "ŋɨkɨ póosá dó.", en: "I have money.", orth: "PK", src: "PK s.v. dó" },
    { ap: "ŋɨkɨ póosá ɲímá.", en: "I don't have any money.", orth: "PK", src: "PK s.v. ɲí" },
    { ap: "moo Ziro cáanè.", en: "He's gone up to Ziro.", orth: "PK", src: "PK s.v. -né" },
    { ap: "nó ílyí hà.", en: "Are you going to go?", orth: "PK", src: "PK s.v. hà" },
    { ap: "ŋo kóné tárə̂ə kapa ma.", en: "I didn't see anyone.", orth: "PK", src: "PK" },
    { ap: "sɨɨ dórɲì", en: "two cows", orth: "PK", src: "PK s.v. dór-" },
    { ap: "moo hèmpə́r kae do.", en: "He's very big.", orth: "PK", src: "PK s.v. hèmpə́r" }
  ];

  return { alphabet, tones, pronouns, numerals, classifiers, suffixes, particles, postpositions, existentials, functionWords, timeWords, phrasebook, attested };
})();
