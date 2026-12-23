// Loads the browser scripts into a Node vm context so they can be tested without a browser.
const vm = require("vm"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
function load(extra) {
  const ctx = { console, localStorage: undefined };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  const files = ["js/vendor/compromise.min.js", "js/data/grammar.js", "js/data/lexicon.js", "js/data/dal.js", "js/data/approx.js", "js/data/loans.js", "js/data/extra.js", "js/data/attest.js", "js/data/ap_attest.js",
    "js/data/context.js", "js/data/semclass.js",
    "js/core/lexindex.js", "js/core/context.js", "js/core/numbers.js", "js/core/en2ap.js", "js/core/ap2en.js",
    "js/data/hi_vocab.js", "js/data/hi_gloss.js", "js/data/hi_examples.js", "js/data/hi_attest.js", "js/core/hindi.js", "js/core/hi2ap.js", "js/core/ap2hi.js", "js/core/hinglish.js"].concat(extra || []);
  for (const f of files) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: f });
  }
  return ctx;
}
module.exports = { load };
