/*
 * Loads the Hindi side (about 1 MB: Hindi meanings for every dictionary entry, the example
 * sentences in Hindi, Hindi word forms and the two Hindi engines) the first time it is needed,
 * so that people who never use Hindi do not download it.
 *
 *   await ApataniHindiLoad.load();   // then ApataniHi2Ap / ApataniAp2Hi are there
 *   ApataniHindiLoad.ready()         // true once loaded
 */
(function (root) {
  "use strict";
  const FILES = ["js/data/hi_vocab.js", "js/data/hi_gloss.js", "js/data/hi_examples.js", "js/data/hi_attest.js", "js/core/hindi.js", "js/core/hi2ap.js", "js/core/ap2hi.js"];
  const V = "?v=20261223"; // with the engines above, as in index.html
  let p = null;
  const ready = () => !!(root.ApataniHi2Ap && root.ApataniAp2Hi);
  function load() {
    if (ready()) return Promise.resolve();
    if (!p) {
      p = Promise.all(FILES.map((src) => new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src + (/^js\/core\//.test(src) ? V : ""); s.async = false; // run in this order
        s.onload = resolve;
        s.onerror = () => { s.remove(); reject(new Error("Could not load the Hindi words (" + src + "). Check the connection and try again.")); };
        document.head.appendChild(s);
      }))).then(() => { if (!ready()) throw new Error("The Hindi words did not load."); });
      p.catch(() => { p = null; });
    }
    return p;
  }
  root.ApataniHindiLoad = { load, ready, FILES };
})(typeof window !== "undefined" ? window : globalThis);
