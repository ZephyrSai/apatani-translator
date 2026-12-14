// Builds js/data/extra.js: words and example sentences from STEDT, Abraham (1987, 1985) and Tanilogy,
// used with the permission of their rights holders (see ATTRIBUTION.md).
//
//   python3 -I tools/convert_stedt.py local/sources/stedt_apt.csv local/data/stedt.json
//   python3 -I tools/parse_abraham1987.py local/sources/abraham1987_dict_ocr.txt local/data/abraham1987.json
//   node tools/recover_abraham1985.cjs
//   node tools/build_extra.cjs
//
// The raw sources and the intermediate files stay in local/ (ignored by git). The translators use
// these words only when Tanw Aguñ and DAL have nothing (fallback), and label them with their source.
const fs = require("fs"), path = require("path");
const L = path.join(__dirname, "..", "local");
const read = (f) => fs.readFileSync(path.join(L, f), "utf8");

const extra = [];
const examples = [];

// STEDT (Sun 1993: Abraham 1985, Simon 1972), converted to ALDC by convert_stedt.py
const stedt = JSON.parse(read("data/stedt.json"));
extra.push({
  id: "x-STEDT", penalty: 4, short: "STEDT",
  label: "STEDT (Sun 1993, from Abraham 1985 and Simon 1972; older transcription, tones not kept)",
  entries: stedt.map((d) => ({ a: d.a, e: d.e, p: d.p, orig: d.o, from: d.s })),
});

// Abraham 1987 dictionary, parsed from the Internet Archive OCR by parse_abraham1987.py
const abr = JSON.parse(read("data/abraham1987.json"));
extra.push({
  id: "x-ABR87", penalty: 3.5, short: "Abraham 1987",
  label: "P. T. Abraham (1987), Apatani–English–Hindi Dictionary (CIIL); read from a scan, tones not kept",
  entries: abr.map((d) => ({ a: d.a, e: d.e, p: d.p, orig: d.h })),
});

// Tanilogy/language-dataset (Hari dialect, ALDC spelling): single words become entries, sentences examples
const tnlWords = [];
const tsv = read("sources/tanilogy_examples.tsv").split("\n").slice(1).filter(Boolean).map((l) => l.split("\t"));
for (const [cat, , concept, , apRaw, enRaw] of tsv) {
  if (!apRaw || !enRaw || !enRaw.trim()) continue;
  const ap = apRaw.replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim();
  // "Tara self-two film watch-are (Tara and I are watching a film)": the bracket is the free translation
  // when it is a sentence; "Don't miss (home/someone)" keeps the main text
  const free = (enRaw.match(/\(([^()]*)\)\s*$/) || [])[1];
  const main = enRaw.replace(/\s*\([^()]*\)\s*$/, "").trim();
  let en = free && /^[A-Z]/.test(free) && (/\s/.test(free) || /\?$/.test(free)) ? free : main;
  en = en.trim();
  if (!en) continue;
  const morph = (apRaw.match(/\[([^\]]+)\]/) || [])[1] || "";
  const note = `Tanilogy example for “${concept}”` + (morph ? `: ${morph}` : "") + " (Hari dialect)";
  if (!/\s/.test(ap.replace(/[?!.]+$/, "")) && !/[A-Z]/.test(ap.slice(1))) {
    // one word: "Kaapyo[nw]" = Good-looking ones
    tnlWords.push({ a: ap.replace(/[?!.]+$/, "").toLowerCase(), e: en, p: /^(One who|Good|Bad|Very)/.test(en) ? "adj" : "", note });
  } else {
    examples.push({ ap: ap.charAt(0).toUpperCase() + ap.slice(1), en, src: "x-TNL", note });
  }
}
extra.push({ id: "x-TNL", penalty: 2, short: "Tanilogy", label: "Tanilogy language dataset (Hari dialect, ALDC spelling)", entries: tnlWords });

// Abraham 1985 grammar: example sentences recovered by recover_abraham1985.cjs (whole-sentence matches)
const a85 = JSON.parse(read("data/abraham1985_examples.json"));
for (const r of a85) examples.push({ ap: r.ap, en: r.en, src: "x-ABR85", note: "Example sentence from P. T. Abraham (1985), Apatani Grammar (CIIL), in his older transcription converted to ALDC spelling" });
extra.push({ id: "x-ABR85", penalty: 3, short: "Abraham 1985", label: "P. T. Abraham (1985), Apatani Grammar (CIIL): example sentences read from a scan, converted to ALDC spelling", entries: [] });

const header = "// Built by tools/build_extra.cjs from STEDT, P. T. Abraham (1987 and 1985, CIIL) and Tanilogy, used with\n" +
  "// permission of the rights holders. Educational, non-commercial use: see ATTRIBUTION.md.\n";
fs.writeFileSync(path.join(__dirname, "..", "js/data/extra.js"), header +
  "window.APATANI_EXTRA = " + JSON.stringify(extra) + ";\n" +
  "window.APATANI_EXTRA_EXAMPLES = " + JSON.stringify(examples) + ";\n");
console.log(extra.map((s) => s.id + ": " + s.entries.length).join(", "), "| examples:", examples.length);
