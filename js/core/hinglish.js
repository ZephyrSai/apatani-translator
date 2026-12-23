/*
 * Hinglish: Hindi typed in English letters ("mujhe thoda paani chahiye") read as Hindi (मुझे थोड़ा पानी चाहिए).
 *
 *   ApataniHinglish.guess(text)        "hi" | "en" | "" : which language Latin letters are in (small word lists,
 *                                      works before the Hindi words are loaded; "" = could be either)
 *   ApataniHinglish.read(text, opts)   { text, words: [{ typed, hi, options, sure, kind }] }, needs the Hindi words
 *                                      opts.picks: Map from place key to the reading the user chose
 *
 * How it reads: every Hindi word form the app knows is a row of sounds, and each sound has the spellings people
 * use for it, with a cost (नहीं = nahin, nahi, nhi). All words that a spelling can stand for are kept, and the
 * sentence decides between them (main = मैं or में) from word pairs in the app's own Hindi sentences.
 */
(function (root) {
  "use strict";

  // ------------------------------------------------------------------ Hindi or English?
  const S = (s) => new Set(s.trim().split(/\s+/));
  // spellings that are Hindi and not everyday English words
  const HI = S(`hai hain hein hoon hun hu hoo hoga hogi honge tha thi thin nahi nahin nhi nai naa mat kya kyaa ky kyu kyun kyon kyo kyunki kyonki kaise kaisa kaisi kese kahan kaha kahaan kab kaun kon kitna kitne kitni kidhar
    mai mein maine mene mujhe mujhko muje mera meri humein hame hamein humko hamara hamari hamare humara humari humare tum tumhara tumhari tumhare tumhe tumhein tumko tera teri tere tujhe aap ap aapka aapki aapke aapko apka apki apke apko apna apni apne
    woh wo vo voh yeh ye uska uski uske usko use usne iska iski iske isko isne unka unki unke unko unhe unhone inka inki inke inko kisi kisne kiska kisko jo jab tab agar toh lekin magar aur ya ki ka ke ko se ne bhi abhi ab aaj kal parso subah shaam raat dopahar
    raha rahe rahi rha rhe rhi gaya gaye gayi gya gyi gye karo karna karne karke kar kr krna kro karta karte karti karenge karunga karungi karega karegi kiya kiye liya liye diya diye dena dijiye lena lijiye lo jao jaa ja jana jaana jaate jata jate jati jaunga jaungi jayega jayegi jayenge jaenge
    aao aa aana aata aate aati aaya aaye aayi aunga aayega aayegi aayenge khana khaana khao khata khate khati khaya khayi khaaya peena piyo pina baitho bolo bola bolna bol suno suna dekho dekha dekhna milna mila mile milenge chalo chal chalna chahiye chaiye chahie sakta sakte sakti sako pata lagta lagti laga
    ghar gaon gaanv paani pani khet bahut bohot bahot bht thoda thodi thode zyada jyada accha acha achha achcha acchi achi achhi theek thik thk sab sabhi kuch kuchh koi bada badi bade chhota chota choti chhoti chhote naya nayi purana sirf bilkul yahan yaha yahaan wahan waha vahan idhar udhar andar bahar upar neeche niche saath sath paas
    bhai behen bahan didi maa mummy papa pitaji mataji beta beti bacche bachche baccha dost log logon aadmi admi aurat ladka ladki ladke naam kaam din dino saal mahina haan han haa ji nahii namaste namaskar dhanyavaad dhanyawad shukriya kripya yaar arre matlab wala wale wali vala vale vali
    mere pas pese ni bs sabka sabki sabke sabko sabse aapse mujhse tumse usse isse bhagwan tabiyat khatam khatm pyaar pyar shaadi shadi bimar beemar dard dawai dawa bukhar pet baarish barish garmi thand thanda mausam paisa paise rupaye kitab kitaab padhna padhai padh likhna sona soya uthna kapda kapde chawal chaawal daal sabzi sabji doodh chai murgi gaay bakri machhli mithun milte milta milti bhul bhool kl kb rasta sadak zaroorat jarurat zarurat zaroor jaroor jaldi dheere phir fir pehle pahle baad baat batao bataiye batana samajh samjha`);
  // spellings that are English and not Hindi
  const EN = S(`i i'm i've i'll i'd you you're your yours my mine we we're our they they're their them she she's he's him his her it it's its this that these those what what's which who whose where when why how was were been being be am will won't would shall should can can't cannot could may might must
    have has had having does doesn't did didn't don't isn't aren't not and or but if because of for from with without at by about into over under after before during between and an any some all both each every many much more most few little very too also just only then than there here now today tomorrow yesterday tonight
    go goes going went gone come comes coming came eat eats eating ate drink drinking want wants wanted need needs like likes know knows think see saw look looking get got give gives gave take takes took make makes made say says said tell told ask work working live lives living sleep sleeping sit stand run walk play playing buy sell help speak
    good bad big small new old hot cold happy sad sick hungry tired beautiful water food rice house home village market field man woman boy girl child children people father mother brother sister son daughter friend's name morning evening night day week month year time one two three four five yes no thank thanks sorry let let's thing things keep put`);
  // Hindi spellings that are English words too: two of them make a case
  const HALF = S("pet tab jab jo mat ab ap se ne ya lo ha hu mil pita sab log din mere bola dost pass band man bat dal sir pair us use hum par me hi so to do is in the main he are");
  // words of both languages ("main", "do", "to", "the", "is"): they count for neither
  function guess(text) {
    const w = (String(text || "").toLowerCase().match(/[a-z][a-z'’]*/g) || []).map((x) => x.replace(/’/g, "'"));
    let hi = 0, en = 0, half = 0;
    w.forEach((x) => { if (HALF.has(x)) half++; else if (HI.has(x)) hi++; else if (EN.has(x)) en++; });
    if (hi) hi += half / 2;
    // "the" before a word and "is/are/to" after an English word are English; थे ends a sentence
    for (let i = 0; i + 1 < w.length; i++) if (w[i] === "the" || w[i] === "a") en += 0.6;
    if (hi === en) return "";
    if (hi > en) return hi >= 1 && (en === 0 || hi >= en * 1.2) ? "hi" : "";
    return en >= hi * 1.5 ? "en" : "";
  }

  // Hindi spellings that Apatani has too
  const APT = S("ka ke ko ki ja inka unka inko unko ni na ho aa a ha haa laga tere kaam ab aji adi abi se so mi");
  /** Surely Hinglish and not Apatani: two clear Hindi words, and more than a third of the text */
  function surely(text) {
    const w = String(text || "").toLowerCase().match(/[a-z\u00c0-\u024f]+/g) || [], n = new Set(w.filter((x) => HI.has(x) && !HALF.has(x) && !APT.has(x))).size;
    return n >= 2 && n / w.length > 0.34;
  }

  // ------------------------------------------------------------------ sounds of a written Hindi word, with their spellings
  const C = {
    "क": { k: 0, c: 0.8, q: 0.8, ck: 0.6 }, "ख": { kh: 0, k: 0.9 }, "ग": { g: 0 }, "घ": { gh: 0, g: 0.9 }, "ङ": { n: 0, ng: 0.2 },
    "च": { ch: 0, c: 0.6, chh: 0.7 }, "छ": { chh: 0, ch: 0.05, c: 0.8, x: 0.9 }, "ज": { j: 0, z: 0.8, jh: 1.2 }, "झ": { jh: 0, j: 0.7, z: 0.9 }, "ञ": { n: 0, ny: 0.2 },
    "ट": { t: 0, th: 1 }, "ठ": { th: 0, t: 0.8 }, "ड": { d: 0, dh: 1 }, "ढ": { dh: 0.25, d: 0.8 }, "ण": { n: 0 },
    "त": { t: 0, th: 0.8 }, "थ": { th: 0, t: 0.9 }, "द": { d: 0, dh: 1 }, "ध": { dh: 0, d: 0.9 }, "न": { n: 0 },
    "प": { p: 0 }, "फ": { ph: 0, f: 0, p: 1 }, "ब": { b: 0, v: 1.2, w: 1.4 }, "भ": { bh: 0, b: 0.9 }, "म": { m: 0 },
    "य": { y: 0, "": 0.6, i: 0.5, e: 0.7 }, "र": { r: 0 }, "ल": { l: 0 }, "ळ": { l: 0 }, "व": { v: 0, w: 0, b: 1.2, o: 0.4, u: 0.6, "": 1 },
    "श": { sh: 0, s: 0.7 }, "ष": { sh: 0, s: 0.7, kh: 1.5 }, "स": { s: 0, c: 1, sh: 1.1 }, "ह": { h: 0, "": 0.9 },
    "क़": { k: 0, q: 0 }, "ख़": { kh: 0, k: 0.6 }, "ग़": { g: 0, gh: 0.1 }, "ज़": { z: 0, j: 0.1, jh: 1, s: 1.2 }, "फ़": { f: 0, ph: 0.05, p: 1 },
    "ड़": { d: 0, r: 0.45, dh: 0.8, rh: 0.9 }, "ढ़": { dh: 0, rh: 0.3, d: 0.4, r: 0.7 }
  };
  const V = {
    "अ": { a: 0, "": 0.75, e: 0.8, u: 0.9, i: 1.1, o: 1.1 },
    "आ": { a: 0, aa: 0, "": 1.1, ah: 0.4, e: 1.6 },
    "इ": { i: 0, e: 0.5, ee: 0.6, "": 0.9, y: 0.8 }, "ई": { i: 0, ee: 0, ii: 0, y: 0.4, e: 0.9, ie: 0.5, "": 1.1 },
    "उ": { u: 0, oo: 0.4, o: 0.6, "": 0.9 }, "ऊ": { u: 0, oo: 0, uu: 0, o: 0.7, "": 1.1 },
    "ए": { e: 0, ay: 0.4, ey: 0.3, ai: 0.5, a: 1.2, i: 0.9, ae: 0.5, "": 1.1 }, "ऐ": { ai: 0, e: 0.4, ay: 0.3, ei: 0.2, ae: 0.3, a: 0.8, i: 1, "": 1.1 },
    "ओ": { o: 0, oh: 0.2, u: 0.7, ow: 0.5, oo: 0.7, "": 1.1 }, "औ": { au: 0, o: 0.3, ou: 0.2, ao: 0.2, aw: 0.4, aur: 9, "": 1.2 },
    "ऑ": { o: 0, a: 0.4, au: 0.2, aa: 0.4, "": 1.1 }, "ऋ": { ri: 0, ru: 0.4, r: 0.5, ir: 0.4, i: 0.8 }
  };
  const GLIDE = { "ए": { ye: 0.05, yi: 0.6, y: 0.9 }, "ई": { yi: 0.05, yee: 0.1 }, "आ": { ya: 0.2, wa: 0.3, va: 0.4, yaa: 0.3 }, "ओ": { yo: 0.3, wo: 0.3, vo: 0.4 }, "ऊ": { oo: 0, wu: 0.5 }, "इ": { yi: 0.3 }, "ऐ": {}, "औ": {} };
  const MATRA = { "ा": "आ", "ि": "इ", "ी": "ई", "ु": "उ", "ू": "ऊ", "े": "ए", "ै": "ऐ", "ो": "ओ", "ौ": "औ", "ॉ": "ऑ", "ॅ": "ए", "ृ": "ऋ" };
  const VOWEL = { "अ": "अ", "आ": "आ", "इ": "इ", "ई": "ई", "उ": "उ", "ऊ": "ऊ", "ए": "ए", "ऐ": "ऐ", "ओ": "ओ", "औ": "औ", "ऑ": "ऑ", "ऍ": "ए", "ऋ": "ऋ" };
  const LABIAL = /[पफबभम]/;

  /** [{ c: consonant } | { v: vowel, schwa, gone } | { nas }] */
  function sounds(word) {
    const ch = [...String(word).normalize("NFD").replace(/[\u200B-\u200D\uFEFF]/g, "")], U = [];
    for (let i = 0; i < ch.length; i++) {
      let x = ch[i];
      if (VOWEL[x]) { U.push({ v: VOWEL[x] }); continue; }
      if (MATRA[x]) { U.push({ v: MATRA[x] }); continue; }
      if (x === "ं" || x === "ँ") { const nx = ch[i + 1]; U.push({ nas: true, soft: x === "ँ" || !nx, m: !!nx && LABIAL.test(nx) }); continue; }
      if (x === "ः") { U.push({ c: "ह" }); continue; }
      if (ch[i + 1] === "\u093C") { x += "\u093C"; i++; }
      const c = C[x] ? x : C[x.normalize("NFC")] ? x.normalize("NFC") : C[x[0]] ? x[0] : null;
      if (!c) continue;
      const nx = ch[i + 1], half = nx === "\u094D", prev = U[U.length - 1];
      U.push({ c, half, twin: !!prev && !!prev.half && (prev.c === c || prev.c + c === "चछ" || prev.c + c === "कख" || prev.c + c === "तथ" || prev.c + c === "दध" || prev.c + c === "टठ") });
      if (half) { i++; continue; }
      if (!nx || !MATRA[nx]) U.push({ v: "अ", schwa: true });
    }
    // the inherent vowel is silent at the end, and in V C _ C V (लड़का = ladka)
    const vs = U.map((u, i) => (u.v ? i : -1)).filter((i) => i >= 0), n = vs.length;
    if (n > 1 && U[vs[n - 1]].schwa && vs[n - 1] === U.length - 1) U[vs[n - 1]].gone = true;
    for (let j = n - 2; j > 0; j--) {
      const u = U[vs[j]]; if (!u.schwa) continue;
      const nx = U[vs[j + 1]], pv = U[vs[j - 1]];
      if (nx.gone || pv.gone) continue;
      if (vs[j + 1] - vs[j] === 2 && vs[j] - vs[j - 1] === 2 && U[vs[j] + 1].c) u.gone = true;
    }
    return U;
  }

  /** each sound as [[spelling, cost], …] */
  function spellings(word) {
    const U = sounds(word);
    return U.map((u, i) => {
      if (u.nas && U[i + 1] && U[i + 1].c === "व" && U[i + 2] && U[i + 2].gone) return [["on", 0], ["nv", 0], ["nw", 0.1], ["v", 0.2], ["w", 0.2], ["un", 0.4], ["um", 0.9], ["o", 0.4], ["onv", 0.3], ["own", 0.5]];
      if (U[i - 1] && U[i - 1].nas && u.c === "व" && U[i + 1] && U[i + 1].gone) return [["", 0]];
      if (u.nas) return [["n", 0], ["", u.soft ? 0.25 : 0.6], ["m", u.m ? 0 : 0.8], ["nn", 0.6]].concat(u.soft && i === U.length - 1 ? [["nh", 0.8]] : []);
      if (u.v) {
        if (u.gone) return [["", 0], ["a", i < U.length - 1 ? 0.5 : U[i - 2] && U[i - 2].half ? 0.15 : 1.4]];
        const o = Object.assign({}, V[u.v]), prev = U[i - 1], nx = U[i + 1];
        if (u.schwa && nx && nx.c === "ह") { o.e = 0.1; o.ai = 0.4; o.o = 0.5; } // kehna, pehle, bohot
        if (u.schwa && nx && nx.c === "म" && prev && prev.c === "ह" && i === 1) o.u = 0.05; // hum, humne, humara
        if (u.schwa && i === U.length - 1) o[""] = 0.4;
        if (prev && prev.v || i === 0 && u.v === "ए") Object.assign(o, GLIDE[u.v] || {});
        if (!nx && u.v === "ए" && o.yi) { o.yi = 1.7; delete o.y; }
        if (!nx && (u.v === "ए" || u.v === "ओ")) o[(u.v === "ए" ? "e" : "o") + "h"] = 0.2;
        // the last vowel tells रहा, रहे, रही apart, so people do type it
        if (!nx) ({ "ए": [["i", 1.7], ["a", 2.2], ["", 1.6]], "ई": [["e", 1.6], ["", 1.6]], "आ": [["e", 2.4], ["", 1.7]], "ओ": [["u", 1.6], ["", 1.6]], "ऊ": [["o", 1.4]], "ऐ": [["i", 1.7]] }[u.v] || []).forEach(([a, c]) => { o[a] = c; });
        if (u.v === "आ" && !nx) o.aah = 0.4;
        if (u.v === "आ" && nx) o.a = 0.12; // "kam" is कम a little sooner than काम
        return Object.entries(o);
      }
      const o = Object.assign({}, C[u.c]);
      if (u.twin) o[""] = 0.25;
      // doubled for emphasis or by habit: "itnna"; but not the letters of a digraph
      Object.keys(o).forEach((k) => { if (k.length === 1 && !(k + k in o) && /[kgjtdnpbmrls]/.test(k)) o[k + k] = o[k] + 0.45; });
      if (u.c === "य" && U[i - 1] && U[i - 1].half) { o[""] = 0.9; o.i = 0.2; }
      if (u.c === "य" && U[i - 1] && U[i - 1].v === "इ") o[""] = 0.1;
      if (u.c === "ह" && i === U.length - 2 && U[i + 1].gone) o[""] = 0.25;       // यह = ye, yeh
      if (u.c === "व" && !(U[i - 1] && (U[i - 1].v || U[i - 1].nas))) { delete o.o; delete o.u; delete o[""]; if (U[i - 1] && U[i - 1].half) { o.u = 0.4; o.o = 0.8; } }
      return Object.entries(o);
    });
  }
  /** cheapest way to spell the sounds as `typed` (Infinity when it cannot be) */
  function cost(sp, typed, limit) {
    const n = typed.length; let cur = new Array(n + 1).fill(Infinity); cur[0] = 0;
    for (const opts of sp) {
      const nx = new Array(n + 1).fill(Infinity); let min = Infinity;
      for (let i = 0; i <= n; i++) {
        const c0 = cur[i]; if (c0 === Infinity) continue;
        for (const [s, c] of opts) {
          const j = i + s.length; if (j > n || c0 + c >= nx[j]) continue;
          if (s && !typed.startsWith(s, i)) continue;
          nx[j] = c0 + c; if (nx[j] < min) min = nx[j];
        }
      }
      if (min > limit) return Infinity;
      cur = nx;
    }
    return cur[n];
  }

  // consonant skeleton: words and spellings that can match share one
  const CLS = { "क": "k", "ख": "k", "ग": "g", "घ": "g", "ङ": "n", "च": "c", "छ": "c", "ज": "j", "झ": "j", "ञ": "n", "ट": "t", "ठ": "t", "ड": "d", "ढ": "d", "ण": "n", "त": "t", "थ": "t", "द": "d", "ध": "d", "न": "n", "प": "p", "फ": "p", "ब": "b", "भ": "b", "म": "m", "र": "r", "ल": "l", "ळ": "l", "व": "v", "श": "s", "ष": "s", "स": "s",
    "क़": "k", "ख़": "k", "ग़": "g", "ज़": "j", "फ़": "p", "ड़": "d", "ढ़": "d" };
  function wordSkeletons(word) {
    let out = [""];
    const add = (l) => { out = out.length > 24 ? out.map((o) => o + l[0]) : out.flatMap((o) => l.map((x) => o + x)); };
    sounds(word).forEach((u) => {
      if (u.nas) add(u.m ? ["m", "n", ""] : ["n", ""]);
      else if (u.c === "ह" || u.c === "य" || u.v || u.twin) { /* not in the skeleton */ if (u.v === "ऋ") add(["r"]); }
      else if (/^ड़|^ढ़/.test(u.c.normalize("NFD"))) add(["d", "r"]);
      else if (u.c === "व") add(["v", "", "b"]);
      else if (u.c === "ब") add(["b", "v"]);
      else if (u.c === "ज़") add(["j", "s"]);
      else add([CLS[u.c] || CLS[u.c[0]] || ""]);
    });
    return new Set(out);
  }
  function typedSkeleton(w) {
    return w.replace(/chh|cch|ch/g, "C").replace(/ck/g, "k").replace(/x/g, "ks").replace(/sh/g, "s").replace(/ph|f/g, "p").replace(/[aeiouyh]/g, "|").replace(/z/g, "j").replace(/w/g, "v").replace(/[cq]/g, "k").replace(/C/g, "c")
      .replace(/([a-z])\1+/g, "$1").replace(/\|/g, "");
  }

  // ------------------------------------------------------------------ words beyond the app's lists
  // everyday Hindi words, the commonest first: they win over rare words with the same spelling
  const COMMON = `है में के की का को से मैं नहीं हैं हूँ यह वह और तो भी हो पर क्या ने कि जो आप हम तुम एक मेरा मेरे मेरी इस उस कर था थे थी रहा रहे रही ही जी मुझे कुछ बहुत अच्छा घर अब आज कल गया गई गए लिए साथ बाद पास कोई सब दो ये वो वे अपना अपने अपनी आपका आपकी आपके आपको उसका उसकी उसके उसे उसको
    तुम्हारा तुम्हारी तुम्हारे तुम्हें हमारा हमारी हमारे हमें कब कहाँ कैसे क्यों कौन कैसा कैसी कितना कितने कितनी यहाँ वहाँ अभी फिर पहले जब तब अगर लेकिन क्योंकि इसलिए ठीक हाँ बात काम पानी खाना जाना आना करना होना देना लेना जा आ दे ले खा करो जाओ आओ दो लो खाओ चाहिए सकता सकते सकती चाहता चाहते चाहती
    बड़ा बड़ी बड़े छोटा छोटी छोटे नया नई नए सुबह शाम रात दिन समय लोग बच्चे बच्चा भाई बहन माँ पापा पिता माता दोस्त गाँव बाज़ार स्कूल खेत किताब नाम पैसा पैसे साल महीना हफ़्ता ज़्यादा थोड़ा थोड़ी थोड़े कम सिर्फ़ बिलकुल ज़रूर शायद मत न ना या तक वाला वाले वाली हुआ हुई हुए होगा होगी होंगे लगता लगती लगा पता मालूम
    मैंने तुमने आपने हमने उसने उन्होंने इसने किसने किसी किस इसका इसकी इसके इसे इसको उनका उनकी उनके उन्हें उनको इनका इनकी जाता जाते जाती आता आते आती करता करते करती खाता खाते खाती रहता रहते रहती देखो देखा सुनो बोलो बताओ बताइए कीजिए दीजिए लीजिए आइए बैठो बैठिए चलो चलें चल मिलेंगे मिला आया आई आए किया की दिया दी लिया ली खाया पिया
    करूँगा करूँगी करेंगे करेगा जाऊँगा जाऊँगी जाएँगे जाएगा जाएगी आऊँगा आऊँगी आएँगे आएगा आएगी दूँगा लूँगा बारिश ठंड गर्मी भूख प्यास बीमार दवा दर्द बुख़ार डॉक्टर अस्पताल चावल दाल सब्ज़ी मांस मछली दूध चाय नमक आग लकड़ी पेड़ नदी पहाड़ जंगल रास्ता सड़क गाड़ी शादी त्योहार ख़ुश ख़ुशी दुखी प्यार मदद धन्यवाद नमस्ते शुक्रिया
    आपसे मुझसे तुमसे हमसे उससे इससे उनसे इनसे किससे जिससे सबसे सबका सबकी सबके सबको सबने इसमें उसमें जिसमें किसमें उनमें इनमें इसपर उसपर तुमपर मुझपर ख़त्म भगवान तबीयत किलो शुभकामनाएँ मुबारक दिवाली होली तुझे तेरा तेरी तेरे तू यार अरे मतलब वैसे ऐसे ऐसा ऐसी जैसे इधर उधर ऊपर नीचे अंदर बाहर सामने पीछे आगे जल्दी धीरे हमेशा कभी रोज़ परसों दोनों सभी सारा सारे सारी पूरा पूरी दूसरा दूसरी अलग वही यही इतना इतने इतनी उतना बेटा बेटी लड़का लड़की लड़के आदमी औरत`.trim().split(/\s+/);
  // chat spellings that leave out almost everything
  const CHAT = { h: "है हैं", hn: "हाँ हैं", m: "मैं में", mn: "मैंने", k: "के", n: "न ने", nhi: "नहीं", ni: "नहीं", nai: "नहीं", kr: "कर", krna: "करना", krne: "करने", krte: "करते", krta: "करता", krti: "करती", krke: "करके", kl: "कल", kb: "कब", ky: "क्या", kyu: "क्यों", q: "क्यों", bht: "बहुत", bhot: "बहुत", bhut: "बहुत", bohot: "बहुत", bahot: "बहुत", hm: "हम", tm: "तुम", ap: "आप", aj: "आज", ab: "अब", r: "और", or: "और", aur: "और", thk: "ठीक थक", sry: "सॉरी", yr: "यार", yrr: "यार", ase: "ऐसे", aise: "ऐसे", hme: "हमें", mne: "मैंने", usse: "उससे", isse: "इससे", thik: "ठीक", tk: "ठीक", plz: "प्लीज़", pls: "प्लीज़", please: "प्लीज़",
    mko: "मुझे", mjhe: "मुझे", muje: "मुझे", rha: "रहा", rhe: "रहे", rhi: "रही", gya: "गया", gyi: "गई", gye: "गए", tha: "था", hu: "हूँ", hun: "हूँ", ho: "हो", ha: "हाँ", haa: "हाँ", haan: "हाँ", han: "हाँ", g: "जी", ji: "जी", ye: "ये यह", yeh: "यह", y: "ये", wo: "वो वह", vo: "वो वह", woh: "वह वो", voh: "वह वो", w: "वो", b: "भी", bi: "भी", v: "भी", p: "पर", pe: "पे पर", pr: "पर", t: "तो", toh: "तो", s: "से", d: "दो", kya: "क्या", kia: "किया क्या", sb: "सब", jb: "जब", tb: "तब", fr: "फिर", fir: "फिर", kch: "कुछ", kuch: "कुछ", acha: "अच्छा", achi: "अच्छी", ache: "अच्छे",
    khatam: "ख़त्म", khtm: "ख़त्म", kha: "खा कहाँ", bje: "बजे", tu: "तू",
    the: "थे", is: "इस", us: "उस", to: "तो", do: "दो", me: "में", so: "सो", par: "पर", are: "अरे", he: "है", in: "इन", hum: "हम", main: "मैं में", mai: "मैं", mein: "में मैं", mere: "मेरे", hi: "ही", use: "उसे", log: "लोग", din: "दिन", din_: "", pair: "पैर", sir: "सर", bus: "बस", band: "बंद", pet: "पेट", sat: "सात", das: "दस", chai: "चाय", man: "मन", dawa: "दवा", dal: "दाल", bat: "बात", khet: "खेत", a: "आ" };
  // English words that Hindi speakers use, as they are written in Hindi
  const LOAN = `phone=फ़ोन mobile=मोबाइल charge=चार्ज charger=चार्जर school=स्कूल college=कॉलेज doctor=डॉक्टर hospital=हॉस्पिटल friend=फ्रेंड friends=फ्रेंड्स bus=बस car=कार train=ट्रेन taxi=टैक्सी bike=बाइक ticket=टिकट station=स्टेशन airport=एयरपोर्ट road=रोड market=मार्केट shop=शॉप office=ऑफ़िस bank=बैंक hotel=होटल shopping=शॉपिंग
    time=टाइम minute=मिनट hour=आवर late=लेट free=फ़्री busy=बिज़ी ready=रेडी class=क्लास exam=एग्ज़ाम test=टेस्ट result=रिज़ल्ट homework=होमवर्क teacher=टीचर student=स्टूडेंट book=बुक pen=पेन pencil=पेंसिल copy=कॉपी holiday=हॉलिडे meeting=मीटिंग job=जॉब party=पार्टी birthday=बर्थडे gift=गिफ़्ट cake=केक movie=मूवी film=फ़िल्म song=सॉन्ग video=वीडियो photo=फ़ोटो camera=कैमरा tv=टीवी radio=रेडियो
    call=कॉल message=मैसेज msg=मैसेज whatsapp=व्हाट्सएप internet=इंटरनेट net=नेट network=नेटवर्क signal=सिग्नल light=लाइट current=करंट battery=बैटरी computer=कंप्यूटर laptop=लैपटॉप fan=फ़ैन fridge=फ़्रिज gas=गैस petrol=पेट्रोल diesel=डीज़ल tyre=टायर puncture=पंचर jungle=जंगल driver=ड्राइवर police=पुलिस engineer=इंजीनियर nurse=नर्स medicine=मेडिसिन tablet=टैबलेट injection=इंजेक्शन fever=फ़ीवर tension=टेंशन problem=प्रॉब्लम
    plan=प्लान start=स्टार्ट stop=स्टॉप finish=फ़िनिश try=ट्राई help=हेल्प order=ऑर्डर delivery=डिलीवरी online=ऑनलाइन offline=ऑफ़लाइन cash=कैश change=चेंज price=प्राइस rate=रेट discount=डिस्काउंट bill=बिल number=नंबर address=एड्रेस room=रूम door=डोर table=टेबल chair=चेयर bed=बेड bag=बैग box=बॉक्स bottle=बॉटल glass=गिलास cup=कप plate=प्लेट lunch=लंच dinner=डिनर breakfast=ब्रेकफ़ास्ट coffee=कॉफ़ी biscuit=बिस्कुट chicken=चिकन mutton=मटन egg=एग
    shirt=शर्ट pant=पैंट jacket=जैकेट sweater=स्वेटर shoes=शूज़ cricket=क्रिकेट football=फ़ुटबॉल match=मैच game=गेम team=टीम ground=ग्राउंड festival=फ़ेस्टिवल church=चर्च family=फ़ैमिली uncle=अंकल aunty=आंटी auntie=आंटी mummy=मम्मी papa=पापा sir=सर madam=मैडम mam=मैम hello=हैलो hi=हाय bye=बाय sorry=सॉरी thanks=थैंक्स thank=थैंक you=यू welcome=वेलकम please=प्लीज़ happy=हैप्पी good=गुड morning=मॉर्निंग night=नाइट nice=नाइस best=बेस्ट fine=फ़ाइन
    weekend=वीकेंड sunday=संडे monday=मंडे tuesday=ट्यूज़डे wednesday=वेडनेसडे thursday=थर्सडे friday=फ़्राइडे saturday=सैटरडे january=जनवरी february=फ़रवरी march=मार्च april=अप्रैल may=मई june=जून july=जुलाई august=अगस्त september=सितंबर october=अक्टूबर november=नवंबर december=दिसंबर today=टुडे
    tractor=ट्रैक्टर truck=ट्रक bridge=ब्रिज rice=राइस fertilizer=फ़र्टिलाइज़र government=गवर्नमेंट election=इलेक्शन vote=वोट village=विलेज town=टाउन city=सिटी tea=टी milk=मिल्क water=वॉटर park=पार्क tent=टेंट guide=गाइड tourist=टूरिस्ट homestay=होमस्टे permit=परमिट form=फ़ॉर्म card=कार्ड aadhaar=आधार aadhar=आधार account=अकाउंट loan=लोन salary=सैलरी fees=फ़ीस fee=फ़ीस pass=पास fail=फ़ेल first=फ़र्स्ट second=सेकंड last=लास्ट next=नेक्स्ट on=ऑन off=ऑफ़ open=ओपन close=क्लोज़ repair=रिपेयर clean=क्लीन wash=वॉश cut=कट send=सेंड share=शेयर download=डाउनलोड recharge=रिचार्ज booking=बुकिंग accident=एक्सीडेंट operation=ऑपरेशन checkup=चेकअप cold=कोल्ड cough=कफ़ sugar=शुगर weight=वेट gym=जिम music=म्यूज़िक dance=डांस program=प्रोग्राम programme=प्रोग्राम function=फ़ंक्शन husband=हस्बैंड wife=वाइफ़ brother=ब्रदर sister=सिस्टर baby=बेबी boss=बॉस ok=ओके okay=ओके beer=बियर wine=वाइन rum=रम drink=ड्रिंक juice=जूस soup=सूप bread=ब्रेड butter=बटर cheese=चीज़ momo=मोमो maggi=मैगी noodles=नूडल्स chips=चिप्स chocolate=चॉकलेट icecream=आइसक्रीम cream=क्रीम fruit=फ्रूट apple=एप्पल kiwi=कीवी tomato=टोमैटो potato=पोटैटो onion=अनियन
    admission=एडमिशन blood=ब्लड report=रिपोर्ट ward=वॉर्ड xray=एक्सरे ambulance=एंबुलेंस emergency=इमरजेंसी appointment=अपॉइंटमेंट principal=प्रिंसिपल hostel=हॉस्टल university=यूनिवर्सिटी library=लाइब्रेरी subject=सब्जेक्ट english=इंग्लिश hindi=हिंदी maths=मैथ्स science=साइंस marks=मार्क्स uniform=यूनिफ़ॉर्म question=क्वेश्चन answer=आंसर page=पेज notes=नोट्स tuition=ट्यूशन practice=प्रैक्टिस
    garden=गार्डन farm=फ़ार्म farmer=फ़ार्मर forest=फ़ॉरेस्ट river=रिवर hill=हिल rain=रेन weather=वेदर machine=मशीन engine=इंजन pump=पंप pipe=पाइप wire=वायर switch=स्विच bulb=बल्ब generator=जनरेटर cement=सीमेंट paint=पेंट helmet=हेलमेट license=लाइसेंस parking=पार्किंग traffic=ट्रैफ़िक speed=स्पीड brake=ब्रेक service=सर्विस garage=गैराज flight=फ़्लाइट luggage=लगेज passport=पासपोर्ट
    email=ईमेल password=पासवर्ड app=ऐप website=वेबसाइट google=गूगल facebook=फ़ेसबुक instagram=इंस्टाग्राम youtube=यूट्यूब screen=स्क्रीन keyboard=कीबोर्ड file=फ़ाइल data=डेटा wifi=वाईफ़ाई sim=सिम status=स्टेटस group=ग्रुप link=लिंक upload=अपलोड delete=डिलीट block=ब्लॉक ring=रिंग missed=मिस्ड voice=वॉइस
    minister=मिनिस्टर president=प्रेसिडेंट secretary=सेक्रेटरी member=मेंबर committee=कमेटी society=सोसाइटी culture=कल्चर tradition=ट्रेडिशन language=लैंग्वेज history=हिस्ट्री news=न्यूज़ paper=पेपर newspaper=न्यूज़पेपर sign=साइन signature=सिग्नेचर certificate=सर्टिफ़िकेट document=डॉक्यूमेंट documents=डॉक्यूमेंट्स application=एप्लिकेशन apply=अप्लाई register=रजिस्टर registration=रजिस्ट्रेशन id=आईडी pension=पेंशन scheme=स्कीम subsidy=सब्सिडी
    happy=हैप्पी new=न्यू year=ईयर christmas=क्रिसमस wedding=वेडिंग marriage=मैरिज invitation=इनविटेशन guest=गेस्ट dress=ड्रेस jeans=जीन्स size=साइज़ colour=कलर color=कलर red=रेड black=ब्लैक white=व्हाइट blue=ब्लू green=ग्रीन big=बिग small=स्मॉल full=फ़ुल half=हाफ़ extra=एक्स्ट्रा double=डबल single=सिंगल total=टोटल ready=रेडी sure=श्योर really=रियली actually=एक्चुअली seriously=सीरियसली already=ऑलरेडी only=ओनली just=जस्ट but=बट and=एंड because=बिकॉज़ very=वेरी so=सो
    love=लव miss=मिस feel=फ़ील feeling=फ़ीलिंग mood=मूड angry=एंग्री sad=सैड bore=बोर enjoy=एंजॉय relax=रिलैक्स rest=रेस्ट sleep=स्लीप walk=वॉक run=रन play=प्ले win=विन lose=लूज़ player=प्लेयर score=स्कोर ball=बॉल bat=बैट tea=टी work=वर्क worker=वर्कर labour=लेबर leave=लीव salary=सैलरी business=बिज़नेस shopkeeper=शॉपकीपर customer=कस्टमर manager=मैनेजर contract=कॉन्ट्रैक्ट kitchen=किचन bathroom=बाथरूम toilet=टॉयलेट window=विंडो key=की lock=लॉक soap=सोप towel=टॉवल bucket=बकेट dustbin=डस्टबिन gate=गेट wall=वॉल floor=फ़्लोर roof=रूफ़ upstairs=अपस्टेयर
    important=इंपॉर्टेंट urgent=अर्जेंट easy=ईज़ी difficult=डिफ़िकल्ट possible=पॉसिबल normal=नॉर्मल special=स्पेशल perfect=परफ़ेक्ट confirm=कन्फ़र्म cancel=कैंसल check=चेक fix=फ़िक्स use=यूज़ save=सेव wait=वेट visit=विज़िट travel=ट्रैवल tour=टूर trip=ट्रिप picnic=पिकनिक trekking=ट्रेकिंग camp=कैंप idea=आइडिया reason=रीज़न example=एग्ज़ांपल information=इन्फ़ॉर्मेशन training=ट्रेनिंग interview=इंटरव्यू competition=कॉम्पिटिशन programmes=प्रोग्राम stage=स्टेज speech=स्पीच`;

  // two words typed as one: "kardo", "hogya"
  const JOINED = new Map(`kardo=kar+do krdo=kar+do kardiya=kar+diya krdiya=kar+diya kardi=kar+di krdi=kar+di karlo=kar+lo krlo=kar+lo karliya=kar+liya krliya=kar+liya kardunga=kar+dunga kardena=kar+dena karlena=kar+lena
    hogaya=ho+gaya hogya=ho+gaya hogyi=ho+gayi hogayi=ho+gayi hogaye=ho+gaye hogye=ho+gaye hojao=ho+jao hojayega=ho+jayega hojaega=ho+jayega hojaye=ho+jaye aagaya=aa+gaya agaya=aa+gaya agya=aa+gaya aagya=aa+gaya aagayi=aa+gayi agyi=aa+gayi aagaye=aa+gaye aajao=aa+jao ajao=aa+jao aajana=aa+jana
    dedo=de+do lelo=le+lo leliya=le+liya dediya=de+diya lejao=le+jao leao=le+aao bolraha=bol+raha rahahu=raha+hun rhahu=raha+hun rahihu=rahi+hun rahahai=raha+hai rahehai=rahe+hain rahehain=rahe+hain kyahai=kya+hai nahihai=nahi+hai thikhai=thik+hai theekhai=theek+hai`.split(/\s+/).map((x) => { const [a, b] = x.split("="); return [a, b.split("+")]; }));
  // everyday talk, for the word pairs that a dictionary's example sentences do not have
  const TALK = `आप कैसे हैं. तुम कैसे हो. मैं ठीक हूँ. क्या हाल है. क्या कर रहे हो. तुम कहाँ हो. तुम कहाँ जा रहे हो. आप कहाँ जा रहे हैं. आप कहाँ रहते हैं. तुम कहाँ रहते हो. मुझे नहीं पता. मुझे पता नहीं. मुझे समझ नहीं आया. बाद में बात करते हैं. बाद में आऊँगा. बाद में. मैं बाद में फ़ोन करूँगा. अभी नहीं. अभी मैं काम कर रहा हूँ. मैं काम पर जा रहा हूँ. मैं घर पर हूँ. मैं घर जा रहा हूँ. मैं घर में हूँ. घर में कोई नहीं है. घर पर कोई नहीं है.
    कल मिलते हैं. कल मिलेंगे. फिर मिलेंगे. कल आना. जल्दी आओ. इधर आओ. यहाँ आओ. यहाँ बैठो. बैठ जाओ. चलो चलते हैं. चलो घर चलते हैं. क्या हुआ. क्या हो गया. कुछ नहीं हुआ. कोई बात नहीं. कुछ नहीं. बहुत अच्छा. बहुत बढ़िया. मुझे भूख लगी है. मुझे प्यास लगी है. मुझे पानी चाहिए. गुड मॉर्निंग सर. नमस्ते सर. जी सर. हैलो सर. एक काम है. एक काम था. एक काम करो. इस बार. अगली बार. हाथ धो लो. बर्तन धो दो. कपड़े धो दो. नींद आ रही है. नींद नहीं आई. इतनी बारिश हुई कि. मुझे थोड़ा पानी दो. मुझे मदद चाहिए. मेरी मदद करो. मेरी तबीयत ठीक नहीं है. मुझे बुख़ार है. मेरे सिर में दर्द है. मेरे पेट में दर्द हो रहा है. मैं बीमार हूँ. डॉक्टर को बुलाओ. अस्पताल कहाँ है.
    खाना खा लिया. खाना खाया क्या. क्या तुमने खाना खाया. आपने खाना खाया. खाना बन गया. माँ खाना बना रही है. माँ खाना बना रही हैं. चाय पियोगे. चाय बना दो. थोड़ी चाय दो. यह कितने का है. यह कितने का है. इसका दाम क्या है. बहुत महँगा है. थोड़ा कम करो. कुछ कम कर दो. पैसे नहीं हैं. मेरे पास पैसे नहीं हैं. मेरे पास समय नहीं है. कितने पैसे हुए. कितने बजे. अभी कितने बजे हैं. दो बजे आना. बस कब आएगी. गाड़ी कब आएगी. वह कब आएगा. वह कब आएगी. वे कब आएँगे. तुम कब आओगे. आप कब आएँगे. तुम कल आओगे क्या.
    आज बारिश हो रही है. आज बहुत ठंड है. आज बहुत गर्मी है. कल बारिश होगी. मौसम अच्छा है. आपका नाम क्या है. तुम्हारा नाम क्या है. मेरा नाम यामी है. यह क्या है. वह कौन है. यह कौन है. वह मेरा भाई है. वह मेरी बहन है. वह मेरा दोस्त है. मेरे पिता किसान हैं. मेरी माँ घर पर हैं. बच्चे खेल रहे हैं. बच्चे स्कूल गए हैं. बच्चे स्कूल जा रहे हैं. मैं स्कूल जाता हूँ. वह स्कूल जाती है. हम खेत में काम करते हैं. हम कल खेत जाएँगे. हम लोग कल जाएँगे. मैं कल बाज़ार जाऊँगा. मैं बाज़ार जा रही हूँ. तुम भी आओ. तुम भी चलो. मैं भी आऊँगा.
    दरवाज़ा बंद करो. दरवाज़ा खोलो. उसने दरवाज़ा खोला. उसने मुझे बताया. उसने कहा कि वह कल आएगा. उसने कहा कि वह नहीं आएगी. मैंने उसे देखा. मैंने उससे बात की. मुझे तुमसे बात करनी है. मुझे आपसे बात करनी है. मुझे जाना है. मुझे घर जाना है. मुझे काम करना है. मुझे कल जाना है. मुझे लगता है कि वह आएगा. मुझे पता है कि. क्या तुम्हें पता है कि. फ़ोन करो. फ़ोन कर देना. मुझे फ़ोन कर देना. मेरा फ़ोन ख़राब हो गया. मेरा फ़ोन चार्ज कर दो. काम ख़त्म हो गया. काम हो गया. पैसे ख़त्म हो गए. बत्ती बंद कर दो. यह मुझे दे दो. इसे ले जाओ. रख दो. छोड़ दो. रहने दो. जाने दो. मत जाओ. मत करो. ऐसा मत करो. चिंता मत करो. डरो मत. ध्यान से जाना. ध्यान रखना. अपना ध्यान रखना. आपका बहुत धन्यवाद. मुझे अपने गाँव की याद आती है. मैं तुमसे प्यार करता हूँ. मैं तुमसे प्यार करती हूँ. मैं ख़ुश हूँ. मैं थक गया हूँ. मैं थक गई हूँ. वह सो रहा है. वह सो रही है. वह चला गया. वह चली गई. वे चले गए. कोई आया था. कल कोई आया था. मैं कल आया था. हम कल आए थे. वह कल आई थी. मैं गया था. वह गई थी. वे गए थे. हम जा रहे थे. वह जा रहा था.`;

  // ------------------------------------------------------------------ index and word pairs
  let IX = null;
  function build() {
    const H = root.ApataniHindi, k = H.key;
    const SK = new Map(), W = new Map(); // skeleton -> words; key -> { hi, k, n (weight), cls, sp }
    const put = (hi, n) => {
      const kk = k(hi); if (!kk || /\s/.test(kk) || !H.isDeva(hi)) return null;
      let w = W.get(kk);
      if (!w) { w = { hi, k: kk, n: 0, seen: 0 }; W.set(kk, w); wordSkeletons(hi).forEach((s) => { let l = SK.get(s); if (!l) SK.set(s, (l = [])); l.push(w); }); }
      w.n = Math.max(w.n, n); return w;
    };
    const words = (s) => String(s).replace(/[^\u0900-\u0963\u0966-\u097F\s.?!।,;-]/g, " ").split(/[\s-]+/);
    // written forms: the common list first, so that its spelling is the one shown
    COMMON.forEach((w, i) => put(w, 40 / (1 + i / 25) + 1));
    LOAN.split(/\s+/).forEach((x) => put(x.split("=")[1], 0.6));
    H.lexemes().forEach((lx) => lx.hi.split(" ").forEach((w) => put(w, lx.hand ? 0.5 : 0.04)));
    H.written().forEach((w, kk) => put(w, (H.forms(w).some((f) => f.lx.hand) ? 0.35 : 0.03)));
    H.NAME.forEach((v) => put(v.hi, 0.3));
    H.NUM.forEach((v, kk) => put(kk, 0.3)); H.ORD.forEach((v, kk) => put(kk, 0.3));
    // sentences: how often words, pairs of words and pairs of kinds of word come up
    const lines = String(root.APATANI_HI_EXAMPLES || "").split("\n").map((l) => l.split("\t")[1]).filter(Boolean);
    (root.ApataniHi2Ap.PHRASES || []).forEach(([hs]) => hs.split(" / ").forEach((h) => { for (let i = 0; i < 4; i++) lines.push(h); }));
    for (let i = 0; i < 2; i++) lines.push(TALK);
    const seqs = [];
    lines.forEach((l) => l.split(/[.?!।]+/).forEach((s) => { const q = words(s).map((w) => w.replace(/[,;]/g, "")).filter(Boolean).map((w) => put(w, 0.2)).filter(Boolean); if (q.length) { q.forEach((w) => w.seen++); seqs.push(q); } }));
    let N = 0; W.forEach((w) => { w.w = w.n + w.seen * 0.5; N += w.w; });
    // the kind of a word: frequent words are a kind of their own
    const kind = (w) => {
      if (w.cls) return w.cls;
      if (w.seen >= 25 || w.n >= 12) return (w.cls = "=" + w.k);
      if (H.NAME.has(w.k)) return (w.cls = "name");
      if (H.NUM.has(w.k)) return (w.cls = "num");
      const f = H.forms(w.hi); if (!f.length) return (w.cls = "?");
      const b = f.find((x) => x.lx.hand) || f[0];
      return (w.cls = b.pos === "v" ? "v:" + b.f + (b.n === "pl" ? "+" : "") : b.pos === "n" ? "n" + (b.n === "pl" ? "+" : "") : b.pos === "a" ? "a" : b.pos);
    };
    const WW = new Map(), CW = new Map(), CC = new Map(), CN = new Map(), CT = new Map(), KT = new Map();
    const inc = (m, x, n) => m.set(x, (m.get(x) || 0) + (n || 1));
    W.forEach((w) => inc(KT, kind(w), w.w));
    const END = { k: "$", cls: "$" }, START = { k: "^", cls: "^" };
    seqs.forEach((q) => { let p = START; q.concat([END]).forEach((w) => { inc(WW, p.k + " " + w.k); inc(CN, p.k); inc(CW, p.cls + " " + w.k); inc(CC, p.cls + " " + w.cls); inc(CT, p.cls); p = w; }); });
    const lp = (p, w) => {
      const a = CN.get(p.k) || 0, b = CT.get(p.cls) || 0;
      const l2 = a / (a + 6);
      const uni = w === END ? 0.05 : w.w / N;
      const cc = b ? (CC.get(p.cls + " " + w.cls) || 0) / b * (w === END ? 1 : w.w / (KT.get(w.cls) || 1)) : 0;
      const cw = b ? (CW.get(p.cls + " " + w.k) || 0) / b : 0;
      return Math.log(l2 * 0.5 * (a ? (WW.get(p.k + " " + w.k) || 0) / a : 0) + 0.2 * cw + 0.2 * cc + 0.1 * uni + 1e-9);
    };
    const loan = new Map(LOAN.split(/\s+/).map((x) => { const [a, b] = x.split("="); return [a, b]; }));
    // English words with a Hindi word in the app's own list: "buffalo" = भैंस
    const eng = new Map();
    H.lexemes().forEach((lx) => { if (lx.hand && lx.pos !== "v" && !lx.loan && !/ /.test(lx.hi)) (lx.en || []).slice(0, 1).forEach((e) => { if (/^[a-z]{4,}$/.test(e) && !eng.has(e)) eng.set(e, lx.hi); }); });
    IX = { H, SK, W, put, kind, lp, START, END, loan, eng, gloss: H.hasGloss() };
  }
  const ready = () => { if (!IX || IX.gloss !== root.ApataniHindi.hasGloss()) build(); return IX; };

  // ------------------------------------------------------------------ a word nobody knows: letter by letter
  const TC = { chh: "छ", ch: "च", kh: "ख", gh: "घ", jh: "झ", th: "थ", dh: "ध", ph: "फ", bh: "भ", sh: "श", k: "क", q: "क", c: "क", g: "ग", j: "ज", z: "ज़", t: "त", d: "द", n: "न", p: "प", f: "फ़", b: "ब", m: "म", y: "य", r: "र", l: "ल", v: "व", w: "व", s: "स", h: "ह", x: "क्स" };
  const TV = { aa: "आा", ai: "ऐै", au: "औौ", ee: "ईी", oo: "ऊू", ii: "ईी", uu: "ऊू", a: "अ", i: "इि", u: "उु", e: "एे", o: "ओो" };
  function letters(w) {
    const known = root.ApataniHindi.NAME_LA.get(w); if (known) return known;
    let s = w.toLowerCase().replace(/([bcdfghjklmnpqrstvwxyz])\1+/g, "$1$1"), out = "", cons = false, vowel = false;
    while (s) {
      const v = [2, 1].map((n) => s.slice(0, n)).find((x) => TV[x]);
      if (v) {
        s = s.slice(v.length); let l = TV[v];
        if (v === "a" && cons && (!s || out.length > 1 && /^(?:n|r|l|t|d|k|y|s)[aei]+n?$/.test(s))) l = "आा"; else if (!s && v === "i") l = "ईी"; else if (!s && v === "u") l = "ऊू";
        out += cons ? (l[1] || "") : l[0]; cons = false; vowel = true; continue;
      }
      const c = [3, 2, 1].map((n) => s.slice(0, n)).find((x) => TC[x]);
      if (!c) { s = s.slice(1); continue; }
      s = s.slice(c.length);
      if (c === "n" && s && /^[bcdfgjklpqstvz]/.test(s) && out && !cons) { out += "ं"; continue; }
      // a doubled letter or a cluster at the start is joined (म्योको, अक्का); inside a word the letters stand apart (भरवाना)
      if (cons && (TC[c] === out[out.length - 1] || !vowel || /[yr]/.test(c))) out += "्";
      out += TC[c]; cons = true;
    }
    return out;
  }

  // ------------------------------------------------------------------ reading a sentence
  const T = { spelling: 4, pairs: 0.7, common: 0.2 }, LIMIT = 3.4, KEEP = 14; // weight of the spelling against the word pairs
  const norm = (w) => w.toLowerCase().replace(/[’']/g, "").replace(/([a-z])\1{2,}/g, "$1$1");
  function candidates(typed) {
    const ix = ready(), w = norm(typed), out = new Map();
    const add = (hi, c, kind) => { const x = ix.W.get(ix.H.key(hi)) || ix.put(hi, 0.05); if (!x) return; if (x.w == null) x.w = x.n; ix.kind(x); const o = out.get(x.k); if (!o || c < o.c) out.set(x.k, { w: x, c, kind: kind || (o && o.kind) }); };
    const sk = typedSkeleton(w), seen = new Set();
    const lim = Math.min(LIMIT, 0.9 + w.length * 0.45);
    [sk, sk.replace(/v/g, "")].forEach((x) => (ix.SK.get(x) || []).forEach((c) => {
      if (seen.has(c.k)) return; seen.add(c.k);
      const v = cost(c.sp || (c.sp = spellings(c.hi)), w, lim); if (v <= lim) add(c.hi, v);
    }));
    if (Object.prototype.hasOwnProperty.call(CHAT, w)) CHAT[w].split(" ").filter(Boolean).forEach((h, i) => add(h, i * 0.15));
    if (ix.loan.has(w)) add(ix.loan.get(w), CHAT[w] ? 0.6 : 0, "loan");
    const name = ix.H.NAME_LA.get(w); if (name) add(name, /^[A-Z]/.test(typed) ? 0 : 0.3, "name");
    const list = [...out.values()].map((o) => Object.assign(o, { s: o.c * T.spelling - Math.log(o.w.w + 0.02) })).sort((a, b) => a.s - b.s);
    // nothing close: an English word with a Hindi one in the lists, or letter by letter
    const best = list.length ? Math.min(...list.map((o) => o.c)) : Infinity;
    if (best > 0.55 && ix.eng.has(w)) { add(ix.eng.get(w), 0.4, "english"); return [...out.values()].slice(-1).concat(list.slice(0, KEEP)); }
    return list.slice(0, KEEP);
  }

  const PL_SUBJ = S("आप हम वे ये लोग");
  /** है or हैं, चाहिए …: what the sentence around it asks for */
  function agree(R, ix) {
    const k = ix.H.key;
    for (let i = 0; i < R.length; i++) {
      const w = R[i]; if (!w.hi || w.picked) continue;
      if ((w.hi === "वह" || w.hi === "वो") && !w.fixed && !w.brk && R[i + 1] && R[i + 1].hi === "लोग") { w.hi = "वे"; continue; }
      if (w.hi === "यह" && /^(?:ye|y)$/.test(norm(w.typed)) && !w.brk && R[i + 1] && R[i + 1].hi && (/^(?:लोग|दोनों|सब|सारे)$/.test(R[i + 1].hi) || /ए$|े$/.test(R[i + 1].hi) && ix.H.forms(R[i + 1].hi).some((f) => f.pos === "n" && f.n === "pl"))) { w.hi = "ये"; continue; }
      if (w.hi === "की" && i && !w.brk && R[i + 1] && !R[i - 1].brk && /^(?:है|हैं|हूँ|हो|था|थे|थी|थीं|कहा|बोला|बोली|बताया|बताओ|लगता|लगा|सोचा|सुना|चाहता|चाहती|गया|गई)$/.test(R[i - 1].hi)) { w.hi = "कि"; continue; }
      const kk = k(w.hi); if (kk !== k("है") && kk !== k("हैं")) continue;
      if (/n$/.test(norm(w.typed)) || w.typed.length > 3) continue; // typed with its n: as typed
      const p = R[i - 1]; if (!p || !p.hi) continue;
      let from = i; while (from > 0 && !R[from - 1].brk) from--;
      const clause = R.slice(from, i), subj = clause.find((x) => PL_SUBJ.has(x.hi)), tum = clause.some((x) => x.hi === "तुम");
      const f = ix.H.forms(p.hi).find((x) => x.n === "pl" && (x.pos === "v" && (x.f === "impf" || x.f === "perf") || x.pos === "a"));
      const pl = p.hi === "रहे" || f && /[ेए]$/.test(p.hi) && !/^(?:के|पहले|नीचे|पीछे|आगे|सामने|से|ने|में)$/.test(p.hi) || subj && subj.hi !== "वे";
      if (pl && !tum) w.hi = "हैं"; else if (kk === k("हैं") && !subj) w.hi = "है";
    }
  }

  /** "gharme", "bachchonko": a noun with its postposition, when no word is spelled like that */
  function glued(typed) {
    const m = /^(.{3,}?)(mein|me|ko|se|ka|ki|ke|ne|par|pe)$/i.exec(typed); if (!m) return null;
    const close = (x) => candidates(x).reduce((b, c) => Math.min(b, c.c), Infinity);
    return close(typed) > 0.8 && close(m[1]) <= 0.3 ? [m[1], m[2]] : null;
  }

  // the look of an English word: admission, meeting, basketball
  const ENGLISH = /(?:[ts]ion|ment|ing|ness|ity|ture|ance|ence|able|ible|graph|ology|ship|ess|ical|ck|ght|dge|ee[dnpt]|oo[kldmnt]|[^aeiou]le|[^aeiou]e[dr]s?|ise|ize|ate|ous)$|^(?:wh|sch|scr|str|kn)|x|qu|ss|ff|ll/i;

  const placeKey = (typed, prev) => norm(prev || "") + " " + norm(typed);
  function read(text, opts) {
    const ix = ready(), picks = opts && opts.picks, out = [], words = [];
    const parts = String(text).match(/[A-Za-z][A-Za-z'’]*|[\u0900-\u0963\u0966-\u097F]+|\d+(?:[.,:]\d+)*|\s+|[^\sA-Za-z\d\u0900-\u0963\u0966-\u097F]+/g) || [];
    for (let i = 0; i < parts.length; i++) {
      if (!/^[A-Za-z]/.test(parts[i])) continue;
      const two = JOINED.get(norm(parts[i])) || glued(parts[i]);
      if (two) { parts.splice(i, 1, two[0], " ", two[1]); i += 2; }
    }
    let run = [];
    const flush = () => {
      if (!run.length) return;
      // Viterbi over the candidates of each word
      let layer = [{ w: ix.START, s: 0, back: null }];
      run.forEach((r) => {
        layer = r.cand.map((c) => {
          let best = null;
          layer.forEach((p) => { const s = p.s + c.c * T.spelling - T.pairs * ix.lp(p.w, c.w) - T.common * Math.log(c.w.w + 0.02); if (!best || s < best.s) best = { w: c.w, c, s, back: p, r }; });
          return best;
        });
      });
      let b = null; layer.forEach((p) => { const s = p.s - T.pairs * (run.closed ? 1 : 0.5) * ix.lp(p.w, ix.END); if (!b || s < b.t) b = Object.assign({ t: s }, p); });
      for (let p = b; p && p.r; p = p.back) { p.r.word.hi = p.w.hi; p.r.word.cost = p.c.c; p.r.word.kind = p.c.kind || p.r.word.kind; }
      run = [];
    };
    let prev = "";
    parts.forEach((x) => {
      if (/^\s+$/.test(x)) { out.push(" "); return; }
      if (!/^[A-Za-z]/.test(x)) {
        if (/^[\u0900-\u097F]/.test(x) || /^\d/.test(x)) { const word = { typed: x, hi: x, fixed: true }; words.push(word); out.push(word); const w = ix.W.get(ix.H.key(x)) || { hi: x, k: x, cls: "num", w: 0.1 }; ix.kind(w); run.push({ word, cand: [{ w, c: 0 }] }); prev = x; return; }
        if (words.length) words[words.length - 1].brk = true;
        out.push(x.replace(/\./g, "।").replace(/।{2,}/g, "…")); if (/[.?!।]/.test(x)) { run.closed = true; } flush(); prev = ""; return;
      }
      const word = { typed: x, hi: "" }; words.push(word); out.push(word);
      const pk = placeKey(x, prev), pick = picks && (picks.get(pk) || picks.get("* " + norm(x))); word.key = pk; prev = x;
      let cand = candidates(x);
      const spelt = letters(norm(x)), least = cand.length ? Math.min(...cand.map((c) => c.c)) : Infinity;
      const cap = /^[A-Z]/.test(x) && words.length > 1 && !(words[words.length - 2] || {}).brk;
      if (!cand.length || least > 1.5 || cap && least > 0.35) { // a name or a word the app has never met
        const w = ix.W.get(ix.H.key(spelt)) || { hi: spelt, k: ix.H.key(spelt), cls: "name", w: 0.05 };
        cand = [{ w, c: cand.length ? Math.max(0, least - 0.6) : 0, kind: "spelt" }].concat(cand.slice(0, 5));
      }
      if (least > 1 && ENGLISH.test(x)) cand = [{ w: { hi: x, k: x.toLowerCase(), cls: "n", w: 0.05 }, c: 0, kind: "kept" }]; // an English word: left as typed
      const near = Math.min(...cand.map((c) => c.c)) + 1.05;
      word.options = [...new Set(cand.filter((c) => c.c <= near).sort((a, b) => (a.c * T.spelling - Math.log(a.w.w + 0.02)) - (b.c * T.spelling - Math.log(b.w.w + 0.02))).map((c) => c.w.hi).concat(spelt))].slice(0, 7);
      if (pick) { word.picked = true; const w = ix.W.get(ix.H.key(pick)) || { hi: pick, k: ix.H.key(pick), cls: "name", w: 0.05 }; if (!w.cls) ix.kind(w); cand = [{ w: Object.assign({}, w, { hi: pick }), c: 0, kind: "picked" }]; }
      run.push({ word, cand });
    });
    flush();
    agree(words, ix);
    words.forEach((w) => { w.sure = !!(w.fixed || w.picked) || w.cost <= 0.8 && w.kind !== "spelt"; });
    return { text: out.map((o) => (typeof o === "string" ? o : o.hi)).join("").trim(), words, parts: out };
  }

  /** Kept Hindi words in a translation as they were typed ("college ho", not "कॉलेज ho"); rule.say keeps the Hindi letters for the voice. */
  function asTyped(rule, reading) {
    const H = root.ApataniHindi, by = new Map();
    reading.words.forEach((w, i) => { if (!w.fixed && w.hi) { const x = w.kind === "spelt" || w.kind === "name" || (i && !reading.words[i - 1].brk) ? w.typed : w.typed.toLowerCase(); [H.key(w.hi), "~" + H.stemKey(w.hi)].forEach((k) => { if (!by.has(k)) by.set(k, x); }); } });
    const out = Object.assign({}, rule, { say: rule.text });
    const kept = new Set(), one = (h) => { const x = by.get(H.key(h)) || by.get("~" + H.stemKey(h)) || h; kept.add(x); return x; };
    const line = (s) => String(s).split(/(\s+|[.,!?;:]+)/).map((x) => (H.isDeva(x) ? one(x) : x)).join("");
    out.words = rule.words.map((w) => (w.src === "hindi" && H.isDeva(w.ap) ? Object.assign({}, w, { ap: line(w.ap) }) : w));
    out.text = line(rule.text).replace(/^[a-z]/, (c) => c.toUpperCase());
    out.sentences = (rule.sentences || []).map((s) => Object.assign({}, s, { ap: line(s.ap) }));
    out.words.forEach((w) => { if (w.src === "hindi" && !H.isDeva(w.ap) && !/\s/.test(w.ap)) kept.add(w.ap); });
    out.keptWords = [...kept];
    return out;
  }
  /** How well a text fits Hindi, 0 to 1: tells "gaay" from "cow" when the small word lists do not know */
  const fit = (reading) => { const w = reading.words.filter((x) => !x.fixed); return w.length ? w.reduce((n, x) => n + (/^(?:spelt|kept|english)$/.test(x.kind) ? 0 : x.kind === "loan" ? 0.4 : x.cost <= 0.45 ? 1 : x.cost <= 0.9 ? 0.5 : 0), 0) / w.length : 1; };

  root.ApataniHinglish = { guess, surely, read, asTyped, fit, placeKey, candidates, sounds, spellings, cost, typedSkeleton, wordSkeletons, letters, LOAN: () => LOAN, T, reset: () => { IX = null; } };
})(typeof window !== "undefined" ? window : globalThis);
