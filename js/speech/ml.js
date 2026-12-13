/*
 * Shared loader for on-device machine-learning models (transformers.js + ONNX Runtime Web).
 *
 * Nothing here runs until the person asks for an offline model. The library itself is vendored
 * (js/vendor/transformers.min.js, Apache-2.0); ONNX Runtime's WebAssembly file and the model
 * weights are downloaded from cdn.jsdelivr.net and huggingface.co on first use, then kept in the
 * browser cache so later visits work offline.
 */
(function (root) {
  "use strict";
  let libPromise = null;
  const pipes = new Map();

  function load() {
    if (!libPromise) {
      const url = new URL("js/vendor/transformers.min.js", document.baseURI).href;
      libPromise = import(url).then((T) => {
        T.env.allowLocalModels = false;
        T.env.useBrowserCache = true;
        return T;
      }).catch((e) => { libPromise = null; throw new Error("Could not load the on-device model library: " + e.message); });
    }
    return libPromise;
  }

  // Report download progress as one number (0–1) across all files of a model.
  function progressAdapter(onProgress) {
    const files = new Map();
    return (p) => {
      if (!onProgress || !p) return;
      if (p.status === "progress" && p.file) files.set(p.file, { loaded: p.loaded || 0, total: p.total || 0 });
      if (p.status === "done" && p.file && files.has(p.file)) { const f = files.get(p.file); f.loaded = f.total; }
      let l = 0, t = 0;
      files.forEach((f) => { l += f.loaded; t += f.total; });
      onProgress({ status: p.status, file: p.file, fraction: t ? l / t : 0, loadedMB: l / 1048576, totalMB: t / 1048576 });
    };
  }

  async function pipeline(task, model, opts, onProgress) {
    const key = task + "|" + model;
    if (!pipes.has(key)) {
      const p = load().then((T) => T.pipeline(task, model, Object.assign({ dtype: "q8" }, opts || {}, { progress_callback: progressAdapter(onProgress) })));
      p.catch(() => pipes.delete(key));
      pipes.set(key, p);
    }
    return pipes.get(key);
  }

  root.ApataniML = { load, pipeline, progressAdapter, isLoaded: (task, model) => pipes.has(task + "|" + model) };
})(typeof window !== "undefined" ? window : globalThis);
