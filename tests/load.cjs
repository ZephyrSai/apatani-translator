// Loads the browser scripts into a Node vm context so they can be tested without a browser.
const vm = require("vm"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
function load(extra) {
  const ctx = { console, localStorage: undefined };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  const files = ["js/vendor/compromise.min.js", "js/data/grammar.js", "js/data/lexicon.js", "js/data/dal.js", "js/data/approx.js", "js/data/loans.js",
    "js/data/context.js", "js/data/semclass.js",
    "js/core/lexindex.js", "js/core/context.js", "js/core/numbers.js", "js/core/en2ap.js", "js/core/ap2en.js"].concat(extra || []);
  // APATANI_LOCAL=1: also load the local-only data (local/, ignored by git), before the indexes are built
  if (process.env.APATANI_LOCAL) files.splice(files.indexOf("js/core/lexindex.js"), 0, "local/data/local.js");
  for (const f of files) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: f });
  }
  return ctx;
}
module.exports = { load };
