// Lists the English words the engine can translate, per part of speech, for tools/build_approx.py.
// Usage: node tools/dump_en_keys.cjs > en_keys.json
const { load } = require("../tests/load.cjs");
const L = load().ApataniLex;
const out = { n: [], v: [], a: [], r: [] };
for (const k of L.enKeys()) {
  if (!/^[a-z][a-z '-]*$/.test(k)) continue;
  const n = L.best(k, "n"); if (n && n.entry.p === "n") out.n.push(k);
  const v = L.best(k, "v"); if (v && v.entry.p === "v") out.v.push(k);
  const a = L.best(k, "adj"); if (a && (a.entry.p === "adj" || a.entry.p === "v")) out.a.push(k);
  const r = L.best(k, "adv"); if (r && (r.entry.p === "adv" || r.entry.p === "adj")) out.r.push(k);
}
process.stdout.write(JSON.stringify(out));
