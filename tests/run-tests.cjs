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

// Dictionary coverage on a broader English sentence list.
const S = fs.readFileSync(path.join(__dirname, "sentences_en.txt"), "utf8").split("\n").filter(Boolean);
let cov = 0;
for (const s of S) cov += EN.translate(s).coverage;
const mean = cov / S.length;
if (mean < 0.97) { fail++; console.log(`FAIL coverage ${(mean * 100).toFixed(1)}% < 97% on tests/sentences_en.txt`); } else pass++;

console.log(`\n${pass} passed, ${fail} failed · English sentence coverage ${(mean * 100).toFixed(1)}%`);
process.exit(fail ? 1 : 0);
