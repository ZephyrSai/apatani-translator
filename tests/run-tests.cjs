// Regression tests for the translation engines. Run: node tests/run-tests.cjs
// Each case was checked by hand against the dictionaries' examples and Post & Kanno (2013).
// A failing case is not always a bug in the new code: read the diff, then update the case if the new output is better.
const fs = require("fs"), path = require("path");
const { load } = require("./load.cjs");
const c = load();
const EN = c.ApataniEn2Ap, AP = c.ApataniAp2En;

const en2ap = [
  ["I eat rice today.", "Qo swlo apiñ dwdu."],
  ["Where do you live?", null],
  ["What is your name?", "Nwka armyañ nw la?"], // DAL example sentence (also: Nwka armyañ nwhw la pe)
  ["My mother is cooking.", "Qwka anẁ xwwdo."],
  ["The woman who sells vegetables is my aunt.", "Zimw hamañ pyu'nwñ hww qwka ata."],
  ["How old are you?", "No nwtañpà axáado?"],
  ["I go to the field every day.", "Qo alo kamyañ ají ho indu."],
  ["Do you speak Apatani?", "No Apatani mi ludu ha?"],
  ["There is no water in the pot.", "Pwcañ ho yasi zima."],
  ["I bought an automobile.", "Qo gari rwwto."],
  // yes/no questions typed without "?", and "do" as the main verb
  ["do you eat rice", "No apiñ dwdu ha?"],
  ["Do your work.", "Nwka mwgò mi mwto."],
  ["He did his work.", "Mò mòka mwgò mi mwne."],
  // an example sentence from Abraham (1985), recovered from the scan (js/data/extra.js)
  ["The dog caught the hen.", "Aki hw paro sw mi cibine."],
];

const ap2en = [
  ["No aya swdo lo?", "You are good?"],
  ["Qo aya swdu.", "I am good."],
  ["Qwka armyañ hww Kanno.", "My name is Kanno."],
  ["No no hokw?", "Where are you from?"],
  ["Qo Ziro hokw.", "I am from Ziro."],
  ["Hukw tarw na?", "Whose shirt is this?"],
  ["Mò lemba ho dùudo.", "He lives in the village."],
  ["Molu apiñ dwnañdo.", "They want to eat the rice."],
  ["Ude ho áamì zima.", "The cat is not in the house."],
  ["Mòkw oho milo hiñe dùu.", "He has three sons."],
  ["Mò áamane.", "He did not come."],
  ["Dwyo!", "Don't eat!"],
  ["Qwmi imikwneñ pe!", "Let me sleep!"],
  ["Zimw hamañ pyu'nwñ hww qwka ata.", "The woman who sells vegetables is my aunt."],
  ["Qwka akì kanwñ hww pulúumane.", "The dog that I see was not white."],
  ["Hime atañ ají ho sohdo.", "The kids play in the farm."],
  ["Aga dwto a!", "Eat quickly!"],
  ["No nwtañpà axáado?", "How old are you?"],
  ["Qo alo kamyañ ají ho indu.", "I go to the farm every day."],
];

// Nearest-word matching: [input, word it should be read as]. Unrelated words must stay in brackets.
const approxEn = [["I bought an automobile.", "automobile", "car"], ["The old man tells a tale.", "tale", "narration"]];
const approxAp = [["Ajii yasu tandu.", "yasu", "yasi"]];
const bracketed = [["en", "I saw a giraffe.", "⟨giraffe⟩"], ["ap", "Qo xyzwq dwdu.", "⟨xyzwq⟩"]];

// Context: the same English word gets the Apatani word whose gloss fits the rest of the sentence,
// and an Apatani spelling with several meanings is read by its neighbours and its tone marks.
const ctxEn = [
  ["Wash the clothes.", "ase"], ["Wash your hands.", "yasw'"], ["She washed the pot.", "árè"],
  ["Cut the meat.", "har"], ["Cut the bushes.", "te'"], ["Cut the cloth with scissors.", "ce'"],
  ["The house is old.", "xu"], ["She is old.", "misi"], ["The old woman is my grandmother.", "misi"],
  ["Open your eyes.", "pyo"], ["Open the door.", "Afe' mi giko'to."], ["The food is hot.", "wdw"], ["The weather is hot.", "habun"]
];
const ctxAp = [["Akì hw áamì mi kado.", "The dog sees the cat."], ["Qo ami' mi kado.", "I see the eye."], ["Akì hw ami mi kado.", "The dog sees the tail."]];

let fail = 0, pass = 0;
const check = (dir, src, want, got) => {
  if (want == null || got === want) { pass++; return; }
  fail++;
  console.log(`FAIL ${dir}  ${src}\n     want: ${want}\n     got:  ${got}`);
};
for (const [s, want] of en2ap) check("en→ap", s, want, EN.translate(s).text);
for (const [s, want] of ap2en) check("ap→en", s, want, AP.translate(s, { noMemory: true }).text);
check("ap→en", "Aki hw paro sw mi cibine.", "The dog caught the hen.", AP.translate("Aki hw paro sw mi cibine.").text); // Abraham (1985) example

for (const [s, from, to] of approxEn) {
  const a = EN.translate(s).approx || [];
  const hit = a.find((x) => x.en === from);
  if (hit && hit.via === to) pass++; else { fail++; console.log(`FAIL approx en  ${s}  want ${from} ≈ ${to}, got ${JSON.stringify(a)}`); }
}
for (const [s, from, to] of approxAp) {
  const a = AP.translate(s, { noMemory: true }).approx || [];
  const hit = a.find((x) => x.ap === from);
  if (hit && hit.via === to) pass++; else { fail++; console.log(`FAIL approx ap  ${s}  want ${from} ≈ ${to}, got ${JSON.stringify(a)}`); }
}
for (const [dir, s, want] of bracketed) {
  const got = (dir === "en" ? EN.translate(s) : AP.translate(s, { noMemory: true })).text;
  if (got.includes(want)) pass++; else { fail++; console.log(`FAIL bracket ${dir}  ${s}  want ${want} in: ${got}`); }
}

for (const [s, want] of ctxEn) {
  const got = EN.translate(s).text;
  if (got.includes(want)) pass++; else { fail++; console.log(`FAIL context en  ${s}  want …${want}… got: ${got}`); }
}
for (const [s, want] of ctxAp) check("context ap", s, want, AP.translate(s, { noMemory: true }).text);

// Index: long or split glosses are found ("to expect to get something"), but never a gloss that means
// the opposite ("free from worry") or a rare WordNet synonym ("question" ≈ "head"); action nouns come from verbs.
const L = c.ApataniLex;
for (const [w, p, want] of [["expect", "v", "hemi"], ["worry", "v", "heqa"], ["busy", "adj", "alu-ale"], ["luck", "n", "abur-aro"], ["defeat", "v", "pamiñ"]]) {
  const b = L.best(w, p);
  if (b && b.a === want) pass++; else { fail++; console.log(`FAIL index  ${w}/${p}  want ${want}, got ${b && b.a}`); }
}
for (const [s, bad] of [["Your worry is not needed.", "heñser"], ["The question is hard.", "adiñ"], ["Thank you.", "-ka"]]) {
  const got = EN.translate(s).text;
  if (!got.toLowerCase().includes(bad)) pass++; else { fail++; console.log(`FAIL index  ${s}  should not contain ${bad}: ${got}`); }
}
{ const got = EN.translate("I have hope.").text;
  if (got.includes("heminwñ")) pass++; else { fail++; console.log(`FAIL noun from verb  I have hope.  want heminwñ in: ${got}`); } }

// Ordinals, "half" with its classifier, fractions kept whole (checked against Kumari 2023, CC BY 4.0)
for (const [s, want] of [["The first man came.", "Kapyó"], ["I read the third book.", "hiqnwpa"], ["I read half of the book.", "tacehe"], ["Give me half.", "xacehe"], ["I ate 1/2 of the pizza.", "xacehe"]]) {
  const got = EN.translate(s).text;
  if (got.toLowerCase().includes(want.toLowerCase()) && !/⟨1?2⟩/.test(got)) pass++; else { fail++; console.log(`FAIL numbers  ${s}  want ${want} in: ${got}`); }
}

// Whole sentences that used to fail: an opening adverb, an adjective on its own, a DAL example sentence
for (const [s, want] of [["Suddenly the dog barked.", "akì"], ["Slowly the men came.", "áane"], ["Very good.", "anoo ayado"], ["Big.", "káhèdo"], ["Welcome.", "ayapa ato"], ["How much is this?", "simi ne xwdu"]]) {
  const got = EN.translate(s).text;
  if (got.toLowerCase().includes(want) && !got.includes("⟨")) pass++; else { fail++; console.log(`FAIL sentence  ${s}  want ${want} in: ${got}`); }
}
// Comparative -ya and superlative -ja (DAL: Kago ayajado 'Kago is the best'; Apa mwlañru mi kayejado 'Apa is the tallest of all')
for (const [s, want] of [["Tara is taller than Tage.", "Tara Tage mi ohóyado"], ["He is the tallest of all.", "mwlañru mi ohójado"], ["Tara is the most beautiful of them all.", "mwlañru mi"], ["This is the best rice.", "ayaja"]]) {
  const got = EN.translate(s).text;
  if (got.includes(want)) pass++; else { fail++; console.log(`FAIL degree  ${s}  want ${want} in: ${got}`); }
}
// English loans attested inside Apatani sentences are used as they are, in both directions
{ const a = EN.translate("I will see the doctor today.").text, b = AP.translate("Mò restaurant ho iñdo.", { noMemory: true }).text;
  if (a.includes("doctor") && !a.includes("⟨") && /restaurant/.test(b) && !b.includes("⟨")) pass++; else { fail++; console.log(`FAIL loans  ${a} | ${b}`); } }

// Round trip: every English→Apatani output should come back with no unanalysed Apatani words.
for (const [s] of en2ap) {
  const back = AP.translate(EN.translate(s).text, { noMemory: true });
  if (back.coverage < 1) { fail++; console.log(`FAIL round trip  ${s}  (${Math.round(back.coverage * 100)}% of words analysed)`); } else pass++;
}

// ---------- Hindi, straight to and from Apatani (hi2ap.js, ap2hi.js) ----------
const HA = c.ApataniHi2Ap, AH = c.ApataniAp2Hi, raw = { noMemory: true };
const hiCase = (name, got, wants, nots) => {
  const bad = wants.filter((w) => !got.includes(w)), extra = (nots || []).filter((w) => got.includes(w));
  if (!bad.length && !extra.length) pass++; else { fail++; console.log(`FAIL ${name}  want ${bad.concat(extra.map((x) => "no " + x)).join(", ")} in: ${got}`); }
};
for (const [s, wants, nots] of [
  ["कल मैं ज़ीरो जाऊँगा।", ["Qo aarda Ziro ho iñci"]],
  ["मेरी माँ खाना बना रही है।", ["Qwka ane apiñ mwdo"]],
  ["अगर बारिश होगी तो हम घर पर रहेंगे।", ["Mwdó hu koda", "qunu ude ho"]],
  ["क्या बारिश होगी?", ["mwdó hukiñdo?"]],
  ["अपने हाथ धोओ।", ["yasw'to"]],
  ["तुम्हारे बच्चे कहाँ हैं?", ["na?"]],
  ["यह लाल गाड़ी है।", ["gari lañcañ"]],            // not the verb गाड़ना
  ["मैं काम कर रहा हूँ।", ["mwgò mwdu"]],            // aji mw- is work in the fields
  ["पिछले महीने बारिश हुई।", ["Inekunw pwlo"]],      // DAL: Inekunw pwlo 'Last month'
  ["वह सरकारी दफ़्तर में काम करता है।", ["opis सरकारी ho"], ["⟨"]],
  ["मेरे पैर में चोट लगी है।", ["Qwka alì ho une"]],
  // no Apatani word: the Hindi word stays, in Devanagari, never in brackets or in English
  ["सरकार ने नया अस्पताल बनाया।", ["सरकार", "haspatvr"], ["⟨"]],
  ["मोबाइल चार्ज कर दो।", ["मोबाइल", "चार्ज mwto"], ["⟨"]]
]) hiCase("hi→ap  " + s, HA.translate(s, raw).text, wants, nots);
for (const [s, wants, nots] of [
  ["Qo swlo apiñ dwdu.", ["मैं आज खाना खा रहा हूँ।"]],
  ["Mòkw oho milo hiñe dùu.", ["उसके तीन बेटे हैं।"]],
  ["Mwdó hukima.", ["बारिश नहीं होगी।"]],
  ["Mwdó hu koda, qo intema.", ["अगर बारिश", "मैं नहीं जाऊँगा"]],
  ["Qo qwi soe mi ha'to.", ["मैंने एक मछली पकड़ी।"]],
  ["Tarw nuto.", ["कमीज़ धोओ।"]],
  ["Mò opis सरकारी ho mwgò mwdo.", ["वह सरकारी दफ़्तर में काम कर रहा है।"]],
  ["Paro' pwne.", ["मुर्गी ने अंडा दिया।"]],
  ["Qo hwba' pwlo Delhi ho iñci.", ["मैं अगले महीने दिल्ली जाऊँगा।"]],
  ["More hokw yasañ bagwto.", ["जंगल से लकड़ी लाओ।"]],
  ["सरकार haspatvr niti mwne.", ["सरकार", "अस्पताल"], ["⟨"]]
]) hiCase("ap→hi  " + s, AH.translate(s, raw).text, wants, nots);
for (const [s, want] of [["Mwdó hudo.", "It is raining."], ["Mwdó hukima.", "It will not rain."], ["Yasañ bagwto.", "brought"], ["Inekunw pwlo mwdó hune.", "It rained last month."], ["Mò pufe nudo.", "wash"], ["Mwdó hu koda, qo intema.", "If it rains, I will not go."]]) hiCase("ap→en  " + s, AP.translate(s, raw).text, [want]);
// A sentence in, the same sentence back
for (const s of ["मैं घर जा रहा हूँ।", "बच्चा खेत में खेल रहा है।", "मुझे पानी दो।"]) {
  const mid = HA.translate(s, raw).text, back = AH.translate(mid, raw).text;
  if (back === s) pass++; else { fail++; console.log(`FAIL hindi round trip  ${s} → ${mid} → ${back}`); }
}
// Every string the page shows in Hindi mode has its Hindi text
{ const src = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8"), hi = fs.readFileSync(path.join(__dirname, "../js/i18n/hi.js"), "utf8");
  const used = [...src.matchAll(/\bt\("((?:[^"\\]|\\.)+)"/g)].map((m) => m[1]).concat([...(src.match(/const NOTE = \{[\s\S]*?\};/) || [""])[0].matchAll(/: "((?:[^"\\]|\\.)+)"/g)].map((m) => m[1]));
  const missing = [...new Set(used)].filter((x) => /[a-z]{3}/i.test(x) && !hi.includes(JSON.stringify(x).slice(1, -1).replace(/\\\\/g, "\\")));
  if (!missing.length) pass++; else { fail++; console.log("FAIL no Hindi text for: " + missing.join(" | ")); } }

// …and so do the page's own markup, the word labels, the grammar tables, the phrase notes and the topics
{ const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8"), box = { window: {} };
  for (const f of ["js/i18n/hi.js", "js/data/topics.js", "js/data/grammar.js"]) new Function("window", "globalThis", read(f)).call(box.window, box.window, box.window);
  const HI = box.window.APATANI_UI_HI, TOPICS = box.window.APATANI_TOPICS, GR = box.window.APATANI_GRAMMAR, app = read("js/app.js"), html = read("index.html");
  const un = (x) => x.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim(), keys = [];
  for (const m of html.matchAll(/<(\w+)[^>]*?\sdata-i18n="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)) keys.push(m[2] || un(m[3]));
  for (const m of html.matchAll(/<[^>]*\sdata-i18n-(?:ph|title|aria)="[^>]*>/g)) for (const [d, at] of [["ph", "placeholder"], ["title", "title"], ["aria", "aria-label"]])
    if (m[0].includes(`data-i18n-${d}=`)) keys.push(un((m[0].match(new RegExp(`\\s${at}="([^"]*)"`)) || [])[1] || "?" + m[0]));
  for (const name of ["SRC_LABEL", "MARKS", "POS", "PN"]) keys.push(...[...app.match(new RegExp(`const ${name} = \\{[\\s\\S]*?\\};`))[0].matchAll(/(?:: |, )"([^"]{2,})"(?!:)/g)].map((m) => m[1]));
  keys.push(...TOPICS.map((x) => x.id), ...GR.phrasebook.map((x) => x.category), ...GR.phrasebook.map((x) => x.note).filter((x) => x && !/^(PK|DAL): \S+ [^.]*[?.]$/.test(x)),
    ...GR.suffixes.map((x) => x.gloss), ...GR.classifiers.map((x) => x.gloss), ...GR.alphabet.map((x) => x.gloss));
  const missing = [...new Set(keys)].filter((k) => k && /[a-z]{3}/i.test(k) && HI[k] == null);
  if (keys.length > 200 && !missing.length) pass++; else { fail++; console.log(`FAIL no Hindi text (of ${keys.length}) for: ` + missing.join(" | ")); }
  // every word of a topic is in the dictionary with that meaning
  const lost = TOPICS.flatMap((x) => x.words.filter(([a, g]) => !(L.ap(a) || []).some((e) => e.a === a && new RegExp("\\b" + g + "\\b", "i").test(e.e))).map(([a, g]) => `${x.id}: ${a} (${g})`));
  if (!lost.length) pass++; else { fail++; console.log("FAIL topic words not in the dictionary: " + lost.join(" | ")); } }
// The page's own scripts and styles all carry one version, the same one the Hindi loader uses
{ const v = [...fs.readFileSync(path.join(__dirname, "../index.html"), "utf8").matchAll(/(?:src|href)="((?:js\/(?!data\/|vendor\/)|css\/)[^"]+)"/g)].map((m) => m[1].split("?v=")[1]);
  v.push((fs.readFileSync(path.join(__dirname, "../js/core/hindi_load.js"), "utf8").match(/\?v=(\d+)/) || [])[1]);
  if (v.length > 20 && v[0] && new Set(v).size === 1) pass++; else { fail++; console.log("FAIL versions differ in index.html / hindi_load.js: " + [...new Set(v)].join(", ")); } }
// Picking another meaning in the word card changes the sentence, in every direction
{ const X = c.ApataniContext, res = [];
  for (const [E, dir, s] of [[HA, "en", "मेरे पिता आज खेत में काम कर रहे हैं"], [HA, "en", "मुझे पानी दो"], [EN, "en", "The children are playing in the field."], [EN, "en", "Give me water."], [c.ApataniAp2En, "ap", "Qo swlo apiñ dwdu."], [AH, "ap", "Ata laji dwdo."]]) {
    X.forget();
    const first = E.translate(s, raw);
    first.words.forEach((w, i) => (w.choices || []).forEach((ch, k) => {
      if (dir === "en" ? !k : w.entry && ch.a === w.entry.a && ch.e === w.entry.e) return;
      const others = first.words.filter((x) => x !== w);
      X.forget();
      X.remember(dir, dir === "en" ? X.pickKey(w.lemma || w.en) : w.key, { a: ch.a, e: ch.e }, dir === "en" ? X.words(others.map((x) => (E === HA ? x.lemma : x.en) || "").join(" ")) : X.words(others.map((x) => x.en || "").join(" ")).concat(others.map((x) => x.key).filter(Boolean)));
      const n = E.translate(s, raw).words[i] || {}, got = dir === "en" ? (n.choices || [])[0] : n.entry;
      res.push(got && got.a === ch.a && (dir === "en" || got.e === ch.e) ? "" : `${s}: ${w.ap} → ${ch.a}`);
    }));
  }
  X.forget();
  const bad = res.filter(Boolean);
  if (res.length > 40 && !bad.length) pass++; else { fail++; console.log(`FAIL picked meaning ignored (${bad.length} of ${res.length}): ` + bad.slice(0, 5).join(" | ")); } }
// A dictionary entry shows its own meaning, not the one preferred inside sentences (ata "aunt" had said "elder brother")
for (const [a, en, want] of [["ata", /aunt/, /चाची|मौसी|बुआ/], ["apu", /arrow/, /तीर/], ["abba", /father/, /पिता/]]) {
  const e = (L.ap(a) || []).find((x) => en.test(x.e)), m = e && AH.meaning(e, "", true), hi = m ? m.all.join(", ") : "(none)";
  if (want.test(hi)) pass++; else { fail++; console.log(`FAIL dictionary meaning  ${a} → ${hi}`); }
}

// Hindi typed in English letters (js/core/hinglish.js)
{ const G = c.ApataniHinglish, H = c.ApataniHindi, eq = (w) => H.key(w).replace(/^वो$/, "वह"), W = (x) => x.replace(/[।?!,.…-]/g, " ").split(/\s+/).filter(Boolean);
  const want = (name, ok, got) => { if (ok) pass++; else { fail++; console.log(`FAIL hinglish ${name} → ${got}`); } };
  const rows = fs.readFileSync(path.join(__dirname, "hinglish.tsv"), "utf8").split("\n").filter((l) => l && l[0] !== "#").map((l) => l.split("\t"));
  let ok = 0, n = 0; rows.forEach(([a, b]) => { const x = W(G.read(a).text), y = W(b); n += y.length; y.forEach((w, i) => { if (x[i] && eq(x[i]) === eq(w)) ok++; }); });
  want("words read right", ok / n >= 0.98, (100 * ok / n).toFixed(1) + "%");
  const read = (s, o) => G.read(s, o).text;
  for (const [s, hi] of [["main ghar me hu", "मैं घर में हूँ"], ["kl nhi aaunga", "कल नहीं आऊँगा"], ["gharme koi nahi hai", "घर में कोई नहीं है"], ["khana kha liya?", "खाना खा लिया?"], ["kaam hogya.", "काम हो गया।"], ["mera मोबाइल kho gaya", "मेरा मोबाइल खो गया"], ["aap kaise hai", "आप कैसे हैं"], ["2 bje aana", "2 बजे आना"]]) want(s, read(s) === hi, read(s));
  const other = G.read("ek kam karo"), key = other.words[1].key;
  want("a chosen reading is used", read("ek kam karo", { picks: new Map([[key, "कम"]]) }) === "एक कम करो", read("ek kam karo", { picks: new Map([[key, "कम"]]) }));
  want("a name as typed, anywhere", read("mera dost Tadu hai", { picks: new Map([["* tadu", "Tadu"]]) }) === "मेरा दोस्त Tadu है", read("mera dost Tadu hai", { picks: new Map([["* tadu", "Tadu"]]) }));
  const r = G.read("mera phone charge kar do"), t = G.asTyped(HA.translate(r.text), r);
  want("kept words as typed", /phone/.test(t.text) && /charge/.test(t.text) && /फ़ोन/.test(t.say) && t.keptWords.join() === "phone,charge", t.text + " / " + t.say);
  const english = fs.readFileSync(path.join(__dirname, "hinglish_english.txt"), "utf8").split("\n").concat(fs.readFileSync(path.join(__dirname, "sentences_en.txt"), "utf8").split("\n")).filter(Boolean);
  const wrongEn = english.filter((s) => G.guess(s) === "hi"); want("English taken for Hindi", !wrongEn.length, wrongEn.slice(0, 3).join(" | "));
  const wrongHi = rows.filter(([a]) => G.guess(a) === "en"); want("Hindi taken for English", !wrongHi.length, wrongHi.slice(0, 3).join(" | "));
  const ap = HA.examples().flatMap((e) => e.alts).filter((s) => G.surely(s.normalize("NFD").replace(/[\u0300-\u036f']/g, ""))); want("Apatani taken for Hindi", !ap.length, ap.slice(0, 3).join(" | "));
}

// Dictionary coverage on a broader English sentence list.
const S = fs.readFileSync(path.join(__dirname, "sentences_en.txt"), "utf8").split("\n").filter(Boolean);
let cov = 0;
for (const s of S) cov += EN.translate(s).coverage;
const mean = cov / S.length;
if (mean < 0.97) { fail++; console.log(`FAIL coverage ${(mean * 100).toFixed(1)}% < 97% on tests/sentences_en.txt`); } else pass++;

console.log(`\n${pass} passed, ${fail} failed · English sentence coverage ${(mean * 100).toFixed(1)}%`);
process.exit(fail ? 1 : 0);
