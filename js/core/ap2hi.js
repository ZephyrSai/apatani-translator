// Apatani -> Hindi, directly (no English in between).
//
// 1. ApataniAp2En.analyzeSentence() finds the words, roots and endings (shared with Apatani -> English).
// 2. Words are grouped into phrases. Both languages put the verb last and the case marker after the noun,
//    so the phrases stay in the order they were said.
// 3. Hindi forms: gender and number agreement, ने / को / से / का, oblique nouns, and the verb form that
//    matches the Apatani ending (-do, -ne, -kiñdo, -lakeñ, -nañ, -la …).
// Meanings come from js/data/hi_gloss.js, where every dictionary meaning is written in Hindi.
// Apatani does not mark gender: people whose gender is not known get masculine forms.
(function (root) {
  "use strict";
  const L = root.ApataniLex, H = root.ApataniHindi, AE = root.ApataniAp2En, HA = root.ApataniHi2Ap, NUM = root.ApataniNumbers, G = root.APATANI_GRAMMAR;
  if (!L || !H || !AE || !HA) return;
  const K = (s) => L.loose(s), set = (s) => new Set(s.split(" "));
  const LABEL = HA.LABEL;

  // ------------------------------------------------------------------ pronouns
  //           nom        ने            को              का-stem     before a postposition
  const P = {
    "1sg": ["मैं", "मैंने", "मुझे", "मेरा", "मुझ"], "2sg": ["तुम", "तुमने", "तुम्हें", "तुम्हारा", "तुम"], "3sg": ["वह", "उसने", "उसे", "उसका", "उस"],
    "1du": ["हम दोनों", "हम दोनों ने", "हम दोनों को", "हम दोनों का", "हम दोनों"], "2du": ["तुम दोनों", "तुम दोनों ने", "तुम दोनों को", "तुम दोनों का", "तुम दोनों"], "3du": ["वे दोनों", "उन दोनों ने", "उन दोनों को", "उन दोनों का", "उन दोनों"],
    "1pl": ["हम", "हमने", "हमें", "हमारा", "हम"], "2pl": ["तुम लोग", "तुम लोगों ने", "तुम लोगों को", "तुम लोगों का", "तुम लोगों"], "3pl": ["वे", "उन्होंने", "उन्हें", "उनका", "उन"],
    "this": ["यह", "इसने", "इसे", "इसका", "इस"], "that": ["वह", "उसने", "उसे", "उसका", "उस"], "these": ["ये", "इन्होंने", "इन्हें", "इनका", "इन"], "those": ["वे", "उन्होंने", "उन्हें", "उनका", "उन"],
    "who": ["कौन", "किसने", "किसे", "किसका", "किस"], "what": ["क्या", "किसने", "क्या", "किसका", "किस"], "all": ["सब लोग", "सब लोगों ने", "सब लोगों को", "सब लोगों का", "सब लोगों"], "some": ["कुछ", "किसी ने", "कुछ", "किसी का", "किसी"], "self": ["ख़ुद", "ख़ुद ने", "ख़ुद को", "अपना", "ख़ुद"]
  };
  // case marker -> Hindi. A leading "+" means after the का-form (मेरे साथ, घर के पास)
  const POST = { abl: "से", ins: "से", than: "से", till: "तक", dat: "+लिए", com: "+साथ", near: "+पास", out: "+बाहर", in: "+अंदर", under: "+नीचे", above: "+ऊपर", front: "+सामने", behind: "+पीछे", mid: "+बीच", like: "+जैसा", because: "+कारण", about: "+बारे में", without: "+बिना", perl: "से होकर", se: "से", par: "पर" };
  const RELN = new Map(Object.entries({ "aruñ": "near", "adañ": null, "agoo": "out", "ura": "in", "ara'": "in", "bwpw'": "under", "pinto": "above", "haata'": "front", "koce'": "behind", "lwpa": "mid", "hwfañ": "like", "zitañ": "like" }).filter((x) => x[1]).map(([a, b]) => [K(a), b]));

  // ------------------------------------------------------------------ meanings in Hindi
  let GL = null, EN2HI = null;
  function gl() {
    if (GL) return GL;
    if (!root.APATANI_HI_GLOSS) return new Map();
    GL = new Map();
    root.APATANI_HI_GLOSS.split("\n").forEach((l) => { const [k, h, t] = l.split("\t"); if (h && h !== "-") GL.set(k, { hi: h.split(", "), tag: t }); });
    return GL;
  }
  const PKEY = { v: "v", n: "n", adj: "adj", adv: "adv" };
  // English words that Apatani speakers use, as Hindi speakers in Arunachal say them (m / f)
  const LOANHI = new Map(("accident=दुर्घटना f;actor=अभिनेता m;addiction=लत f;airplane=हवाई जहाज़ m;aeroplane=हवाई जहाज़ m;apple=सेब m;application=अर्ज़ी f;atm=एटीएम m;ball=गेंद f;bank=बैंक m;basket=टोकरी f;bed=बिस्तर m;bike=बाइक f;blackboard=ब्लैकबोर्ड m;board=बोर्ड m;bomb=बम m;bottle=बोतल f;box=डिब्बा m;bucket=बाल्टी f;bulb=बल्ब m;bus=बस f;business=कारोबार m;capital=राजधानी f;car=गाड़ी f;gari=गाड़ी f;cards=ताश m;case=मुक़दमा m;cell=सेल m;chair=कुर्सी f;church=चर्च m;city=शहर m;class=क्लास f;coat=कोट m;coffee=कॉफ़ी f;college=कॉलेज m;colony=कॉलोनी f;colour=रंग m;computer=कंप्यूटर m;construction=निर्माण m;court=अदालत f;cricket=क्रिकेट m;cup=कप m;cycle=साइकिल f;bicycle=साइकिल f;decision=फ़ैसला m;detail=ब्योरा m;discovery=खोज f;district=ज़िला m;doctor=डॉक्टर m;donation=चंदा m;energy=ऊर्जा f;engineering=इंजीनियरिंग f;envelope=लिफ़ाफ़ा m;exam=परीक्षा f;film=फ़िल्म f;movie=फ़िल्म f;fire=आग f;floor=फ़र्श m;football=फ़ुटबॉल m;form=फ़ॉर्म m;frame=फ़्रेम m;glass=गिलास m;goal=गोल m;gold=सोना m;government=सरकार f;governor=राज्यपाल m;gum=गोंद m;gym=जिम m;history=इतिहास m;home=घर m;hospital=अस्पताल m;hotel=होटल m;ink=स्याही f;labourer=मज़दूर m;labourers=मज़दूर m;law=क़ानून m;lawyer=वकील m;lottery=लॉटरी f;lunch=दोपहर का खाना m;mall=मॉल m;marble=कंचा m;market=बाज़ार m;bazar=बाज़ार m;bazaar=बाज़ार m;mattress=गद्दा m;medicine=दवा f;metal=धातु f;mirror=आईना m;mobile=मोबाइल m;newspaper=अख़बार m;novel=उपन्यास m;number=नंबर m;office=दफ़्तर m;officer=अफ़सर m;paper=काग़ज़ m;park=पार्क m;party=पार्टी f;pen=क़लम m;pencil=पेंसिल f;phone=फ़ोन m;photo=फ़ोटो f;picnic=पिकनिक f;pillow=तकिया m;plastic=प्लास्टिक m;plate=प्लेट f;point=बात f;police=पुलिस f;post=पोस्ट m;potato=आलू m;powder=पाउडर m;prayer=प्रार्थना f;principal=प्रिंसिपल m;prize=इनाम m;project=परियोजना f;radio=रेडियो m;railroad=रेल f;railway=रेलवे f;report=रिपोर्ट f;restaurant=रेस्तराँ m;road=सड़क f;room=कमरा m;salary=तनख़्वाह f;school=स्कूल m;scissors=कैंची f;seat=सीट f;seminar=सेमिनार m;shirt=कमीज़ f;shoe=जूता m;shop=दुकान f;society=समाज m;speech=भाषण m;sport=खेल m;stand=स्टैंड m;station=स्टेशन m;student=छात्र m;students=छात्र m;study=पढ़ाई f;subject=विषय m;suit=सूट m;suitcase=सूटकेस m;switch=स्विच m;table=मेज़ f;taxi=टैक्सी f;tea=चाय f;teacher=शिक्षक m;television=टीवी m;tempo=टेम्पो m;terrorist=आतंकवादी m;ticket=टिकट m;time=समय m;tournament=टूर्नामेंट m;toy=खिलौना m;track=पटरी f;traffic=ट्रैफ़िक m;train=रेलगाड़ी f;truck=ट्रक m;tv=टीवी m;uniform=वर्दी f;university=विश्वविद्यालय m;vacation=छुट्टी f;video=वीडियो m;wallet=बटुआ m;whistle=सीटी f;window=खिड़की f;work=काम m;world=दुनिया f;zero=शून्य m;kingdom=राज्य m;scar=निशान m;cheat=धोखा m;electric=बिजली f;aalu=आलू m;bridge=पुल m;temple=मंदिर m;camera=कैमरा m;minister=मंत्री m;temperature=तापमान m;biscuit=बिस्कुट m;circuit=सर्किट m;paragraph=पैराग्राफ़ m;partnership=साझेदारी f;lifestyle=रहन-सहन m;northeast=पूर्वोत्तर m;greeting=शुभकामना f;shot=शॉट m;sign=निशान m;stick=डंडा m;bubble=बुलबुला m;books=किताब f;sweet=मिठाई f;sweets=मिठाई f;water=पानी m;buldozer=बुलडोज़र m;bulldozer=बुलडोज़र m;final=फ़ाइनल m;answer=जवाब m;gambling=जुआ m;public=जनता f;fighters=लड़ाके m;medical=मेडिकल m;knitting=बुनाई f;date=तारीख़ f;light=रोशनी f;perfume=इत्र m;oil=तेल m;money=पैसा m;rice=चावल m;dal=दाल f;roti=रोटी f;american=अमेरिकी m;english=अंग्रेज़ी f;hindi=हिंदी f;france=फ़्रांस m;germany=जर्मनी m;spain=स्पेन m;sunday=रविवार m;monday=सोमवार m;july=जुलाई f;march=मार्च m;january=जनवरी f;final=फ़ाइनल m;sir=सर m;red=लाल m").split(";").map((x) => { const [e, h] = x.split("="), i = h.lastIndexOf(" "); return [e, { hi: h.slice(0, i), tag: h.slice(i + 1) }]; }));
  /** English word -> Hindi word (loans, function words): the everyday list first, then the meanings. */
  function fromEnglish(en, pos) {
    if (LOANHI.has(en) && (!pos || pos === "n")) return Object.assign({ lx: H.find(LOANHI.get(en).hi, "n") }, LOANHI.get(en));
    if (!EN2HI) { EN2HI = new Map(); H.lexemes().forEach((lx) => { if (lx.hand && !lx.loan) (lx.en || []).forEach((e, r) => { const k = lx.pos + "|" + e, o = EN2HI.get(k); if (!o || r < o.r) EN2HI.set(k, { lx, r }); }); }); }
    for (const p of pos ? [pos] : ["n", "a", "v", "d"]) { const o = EN2HI.get(p + "|" + en); if (o) return { hi: o.lx.hi, tag: o.lx.pos === "n" ? o.lx.g + (o.lx.pl ? "p" : "") : o.lx.pos, lx: o.lx }; }
    for (const p of ["n", "adj", "v", "adv", "o"]) { const m = gl().get(en + "|" + p); if (m) return { hi: m.hi[0], tag: m.tag }; }
    return null;
  }
  // Roots whose first dictionary meaning is not how the word is used in a sentence
  const N1 = (hi, tag) => ({ hi: [].concat(hi), tag });
  const OWN = new Map(Object.entries({
    "miyu": N1("आदमी", "m"), "yasañ": N1("लकड़ी", "f"), "hwla": N1("ऐसा", "d"), "bije": N1("बाँस", "m"), "apu": N1("फूल", "m"), "bwsi": N1("गीत", "m"), "haa": N1("पर", "d"), "axaa": N1("बूढ़ा", "a"),
    "heñ": N1(["सोचना", "लगना"], "v"), "eñdi": N1("धान", "m"), "buu": N1("रखना", "v"), "bunañ": N1("चाहना", "v"), "tanw": N1("अपातानी", "m"), "tanw aguñ": N1("अपातानी", "f"), "aber": N1("कुछ", "d"), "milo": N1(["पति", "आदमी"], "m"), "ata": N1(["दीदी", "बुआ"], "f")
  }).map(([a, b]) => [L.toneKey(a), b]));
  const POSOF = { m: "n", f: "n", mp: "n", fp: "n", a: "a", v: "v", d: "d", x: "x" };
  const memo = new Map();
  /**
   * { hi, pos: n a v d x, g, pl, lx } for a dictionary entry; want = the part of speech the sentence needs.
   * listed: the meaning of this very entry, for the dictionary; without it, the everyday use of the word (OWN).
   */
  const VERBS_OF = { sing: "गाना", open: "खोलना", "lay an egg": "अंडा देना", bring: "लाना", want: "चाहना", listen: "सुनना", ripen: "पकना", wash: "धोना", catch: "पकड़ना" };
  function meaning(e, want, listed) {
    const id = L.toneKey(e.a) + "|" + e.p + "|" + e.e + "|" + (want || "") + (listed ? "|=" : ""); if (memo.has(id) && GL) return memo.get(id);
    const g = L.glossOf(e), order = [...new Set([PKEY[e.p] || "o", want === "a" ? "adj" : want === "d" ? "adv" : want, "v", "n", "adj", "adv", "o"])].filter(Boolean);
    let m = !listed && OWN.get(L.toneKey(e.a)) || null;
    if (m && /^(?:male|man|boy)\b/.test(e.e) && m.hi[0] === "पति") m = { hi: ["पुरुष", "आदमी"], tag: "m" };
    if (!m) for (const p of order) { m = gl().get(g + "|" + p); if (m) break; }
    if ((want === "v" || e.p === "v") && VERBS_OF[g] && e.e === g) m = { hi: [VERBS_OF[g]], tag: "v" };
    if (!m) { const x = fromEnglish(g); if (x) m = { hi: [x.hi], tag: x.tag }; }
    let r = null;
    if (m) {
      const pos = POSOF[m.tag] || "x", hi = m.hi[0], lx = H.find(hi, pos);
      r = { hi, all: m.hi, pos, g: pos === "n" ? (lx && lx.hand ? lx.g : m.tag[0]) : undefined, pl: m.tag[1] === "p" || !!(lx && lx.pl), lx: lx || { hi, pos, g: m.tag[0], pl: m.tag[1] === "p" }, en: g };
    }
    memo.set(id, r); return r;
  }
  const CTX = root.ApataniContext;
  const HUMAN = (en) => HA.HUMANKEYS.has(HA.headWord(en)) || !!CTX && (HA.HUMANKEYS.has(CTX.stem(HA.headWord(en))) || CTX.classes(CTX.stem(HA.headWord(en))).includes("#person")) || /\b(?:person|people|man|woman|child|friend|mother|father|brother|sister|villager|teacher|priest)$/.test(en);
  const ANIMAL = (en) => /\bmithun\b/.test(en) || !!CTX && CTX.classes(CTX.stem(HA.headWord(en))).includes("#animal");
  const PLACE = (en) => HA.PLACEKEYS.has(HA.headWord(en)) || /^(?:house|home|village|market|school|field|farm|forest|jungle|hospital|office|town|city|river|hill|mountain|garden|shop|church)$/.test(en);

  // ------------------------------------------------------------------ verbs: does the past take ने?
  const INTR = set("आना जाना होना रहना सोना उठना बैठना गिरना चलना दौड़ना भागना लेटना मरना जीना रोना हँसना मुस्कुराना डरना पहुँचना निकलना रुकना ठहरना लौटना घूमना नाचना कूदना उड़ना तैरना डूबना चढ़ना उतरना फिसलना टूटना फटना फूटना जलना बुझना पकना सूखना भीगना बढ़ना घटना उगना खिलना मिलना लड़ना झगड़ना खेलना बोलना भूलना लाना समझना थकना जागना बचना छिपना छुपना खुलना लगना दिखना बदलना बिकना बनना कटना बहना टपकना हिलना काँपना चमकना सड़ना पिघलना जमना फैलना लटकना झुकना मुड़ना गुज़रना बीतना हारना जीतना चिल्लाना शर्माना घबराना पछताना उबलना झूलना चिढ़ना सिकुड़ना डकारना रँभाना धधकना लहराना छिड़ना हाँफना खिसकना उभरना कुड़कुड़ाना ढहना चटचटाना तरसना ललचना दुबकना चीखना मुकरना ऊँघना बरसना फड़फड़ाना पलटना चूकना उछलना फलना चुभना महकना झपटना कराहना बड़बड़ाना घुरघुराना हिचकना झिझकना फुदकना गिड़गिड़ाना सुलगना पिछड़ना टिकना रिसना लंगड़ाना लड़खड़ाना बुदबुदाना छलकना धड़कना झाँकना थरथराना सुस्ताना ढलना झड़ना ठिठुरना सरकना मँडराना सिसकना सुबकना गलना टिमटिमाना हकलाना थमना जूझना रूठना झूमना छटपटाना डगमगाना चहचहाना डोलना फुसफुसाना कुलबुलाना पड़ना गूँजना भौंकना मुरझाना फँसना उलझना जुड़ना छूटना मरना घुसना टकराना लिपटना चिपकना सरसराना अकड़ना लुढ़कना उखड़ना पसीजना सजना खिंचना धँसना लुटना पिटना मचलना बिखरना गरजना कड़कना");
  const isIntr = (hi) => { const w = hi.split(" ").pop(); return INTR.has(w) || /(?:दिखाई|सुनाई) देना$|चल देना$/.test(hi); };
  // verbs whose object takes another marker than को
  const OBJCASE = [[/(?:^| )(?:मदद|पूजा|इंतज़ार|इंतजार|रक्षा|पीछा|सेवा|तारीफ़|प्रशंसा|निंदा|बुराई|नक़ल|देखभाल|इलाज|शिकार|स्वागत|मज़ाक|हत्या|अपमान|सम्मान|आदर|विरोध|इस्तेमाल|सामना|चुनाव|पालन|रखवाली) (?:करना|उड़ाना|पोषण करना)$/, "gen"], [/^(?:मिलना|डरना|पूछना|लड़ना|झगड़ना|कहना|बोलना|बचना|माँगना|टकराना|जूझना|लिपटना|चिपकना|चिढ़ना)$|(?:बात|प्यार|नफ़रत|शादी|विवाह|झगड़ा|प्रेम|घृणा|मुलाक़ात|विनती|प्रार्थना|बहस|मुकाबला|मुक़ाबला|दोस्ती|परहेज़) (?:करना)$/, "se"], [/^(?:चढ़ना|हँसना|चिल्लाना|बैठना|लटकना|झपटना)$|(?:भरोसा|विश्वास|हमला|ग़ुस्सा|शक|दया|ध्यान|नज़र|आक्रमण) (?:करना|देना|रखना)$/, "par"]];
  const objCase = (hi) => { const o = OBJCASE.find(([re]) => re.test(hi)); return o ? o[1] : null; };
  const GIVE = set("देना बताना दिखाना सिखाना भेजना खिलाना पिलाना पहनाना समझाना सुनाना सौंपना बेचना लौटाना पढ़ाना");
  // the experiencer takes को and the verb agrees with the feeling: मुझे भूख लगी है
  const FEEL = /^(भूख|प्यास|ठंड|गर्मी|नींद|शर्म|डर|याद|दर्द|थकान|पसीना|खाँसी|छींक|उल्टी|चक्कर|ग़ुस्सा|गुस्सा|दुख|जलन|खुजली|बुख़ार|बुखार|अच्छा|बुरा|पसंद|मालूम|पता|महसूस|दुःख|ज़रूरत|घिन|आलस|मितली|हँसी|रोना|ईर्ष्या|सर्दी|ज़ुकाम) (लगना|आना|होना)$/;
  const STATE = set("जानना चाहना रहना मानना समझना लगना होना सोचना मिलना आना जीना कहलाना बनना पसंद\u00a0करना");
  const isState = (hi) => STATE.has(hi) || /(?:पसंद|प्यार|प्रेम|नफ़रत|विश्वास|भरोसा|परवाह|शक|ईर्ष्या|घृणा) करना$|(?:याद|उम्मीद|इच्छा|आशा) (?:रखना|करना)$|जानना$|होना$/.test(hi);
  const MOTION = (hi) => /(?:^| )(?:जाना|आना|पहुँचना|लौटना|चलना|निकलना|भागना|घुसना|दौड़ना|ले जाना|ले आना|भेजना)$/.test(hi);
  const MADE = (h) => /(?:^| )(?:घर|मकान|अस्पताल|स्कूल|पुल|सड़क|टोकरी|खाना|भात|चाय|शराब|कपड़ा|कपड़े|बाड़|रोटी|मेज़|कुर्सी|झोपड़ी|मूर्ति|घड़ा|हाँडी|चटाई)$/.test(h.hi || "");
  const SAY = (hi) => /^(?:कहना|बोलना|सोचना|लगना|पूछना|बताना|जानना|सुनना|मानना|समझना|चाहना|डरना|उम्मीद करना|आशा करना|महसूस करना|मालूम होना|पता होना|भूलना|देखना|याद करना)$/.test(hi);

  // ------------------------------------------------------------------ phrases
  /** Case of a time noun or a place: में, पर, को or nothing. */
  const TIMEN = { "सुबह": "", "शाम": "को", "रात": "को", "दोपहर": "को", "दिन": "को", "समय": "", "साल": "", "वर्ष": "", "महीना": "में", "सप्ताह": "" };
  const ONTOP = /(?:मेज़|मेज|छत|सड़क|रास्ता|पेड़|पहाड़|पहाड़ी|कंधा|सिर|बिस्तर|कुर्सी|पीठ|पत्ता|पत्थर|दीवार|डाल|शाखा|घोड़ा|फ़र्श|ज़मीन|पुल|चट्टान|मंच|चूल्हा|आग|बेंच|खाट|चारपाई|चटाई|दरवाज़ा|किनारा|चेहरा|माथा|त्वचा|सीढ़ी|चबूतरा|बरामदा|जगह|काग़ज़|घर)$/;

  const newNP = (o) => Object.assign({ k: "np", gens: [], adjs: [], items: [], head: null, cs: "nom" }, o);
  const headOf = (np) => np.head && np.head.m;
  const npHuman = (np) => !!np && (np.pron ? !["this", "that", "what", "some"].includes(np.pron) : np.name ? !np.place : !!(np.head && np.head.human));
  const npAnim = (np) => npHuman(np) || !!(np && np.head && np.head.animal);
  const isPl = (np) => !!np && (np.pron ? /pl|du|these|those|all/.test(np.pron) : np.plural || (np.num != null && np.num > 1) || np.coord && np.coord.length > 0 || !!(np.head && np.head.pl) || np.wh === "howmany");
  function agr(np) {
    if (!np) return { g: "m", n: "sg", p: "3sg" };
    if (np.pron) { const p = { this: "3sg", that: "3sg", these: "3pl", those: "3pl", who: "3sg", what: "3sg", all: "3pl", some: "3sg", self: "3sg" }[np.pron] || np.pron.replace("du", "pl"); return { g: "m", n: /pl$/.test(p) || p === "2sg" ? "pl" : "sg", p }; }
    const pl = isPl(np), last = np.coord && np.coord.length ? np.coord[np.coord.length - 1] : np;
    return { g: np.coord && np.coord.length ? "m" : (last.head && last.head.g) || "m", n: pl ? "pl" : "sg", p: pl ? "3pl" : "3sg" };
  }
  const kaForm = (w, g, n, obl) => w.replace(/ा$/, g === "f" ? "ी" : n === "pl" || obl ? "े" : "ा");
  /** का-form of a phrase: मेरा, घर का, राम का */
  function genStem(np) { return np.pron ? P[np.pron][3] : np.wh === "who" ? "किसका" : npText(np, true) + " का"; }

  /** The words of a noun phrase; obl = before a postposition. */
  function npText(np, obl) {
    if (np.text != null) return np.text;
    if (np.pron) return (obl ? P[np.pron][4] : P[np.pron][0]) + (np.also ? " भी" : "");
    if (np.head && np.head.hi === "पुरुष" && np.gens.length) Object.assign(np.head, { hi: "पति", lx: H.find("पति", "n") }); // qwka milo: मेरे पति
    const h = np.head, pl = isPl(np) || !!(h && h.pl), n = pl ? "pl" : "sg", g = (h && h.g) || "m", out = [];
    if (np.rel) out.push(relText(np.rel, g, n, obl));
    if (np.det) out.push(P[np.det === "this" ? (pl ? "these" : "this") : pl ? "those" : "that"][obl ? 4 : 0]);
    np.gens.forEach((q) => out.push(kaForm(q.pron ? P[q.pron][3] : q.wh === "who" ? "किसका" : npText(q, true) + " का", g, n, obl)));
    if (np.wh === "howmany") out.push(g === "f" ? "कितनी" : "कितने"); else if (np.wh === "which") out.push(kaForm("कौन सा", g, n, obl)); else if (np.wh === "kaisa") out.push(kaForm("कैसा", g, n, obl));
    if (np.quant) out.push(np.quant === "सब" && h ? "सारा".replace(/ा$/, g === "f" ? "ी" : n === "pl" || obl ? "े" : "ा") : np.quant);
    if (np.num != null) out.push(np.ord ? H.ordWord(np.num, g, n, obl) : H.numWord(np.num));
    np.adjs.forEach((a) => out.push(a.deg || (a.very ? "बहुत" : ""), H.adj(a.hi, g, n, obl)));
    if (np.name) out.push(np.name);
    else if (h) out.push(h.raw != null ? h.raw : H.noun({ hi: h.hi, g: h.g, mi: h.lx && h.lx.mi, pl: h.pl }, { n: n === "pl" && np.num != null && !h.human && /^(?:साल|दिन|बार|रुपया|महीना)$/.test(h.hi) && obl ? "pl" : n, obl }));
    if (np.people && !/लोग$/.test(h ? h.hi || "" : "")) out.push(obl ? "लोगों" : "लोग");
    let s = out.filter(Boolean).join(" ");
    if (np.coord) np.coord.forEach((c) => { s += " " + (np.conj || "और") + " " + npText(c, obl); });
    return s + (np.also ? " भी" : "") + (np.only ? " ही" : "");
  }
  /** A noun phrase with its case. */
  const GLUE = new Set(["से", "में", "ने", "को"]);
  function withCase(np, c) {
    if (!c || c === "nom" || c === "bare") return npText(np, false);
    if (c === "obl") return npText(np, true);
    if (!np.pron && !np.head && !np.name && np.gens.length === 1 && np.gens[0].pron && P[np.gens[0].pron]) np = { pron: np.gens[0].pron, gens: [], adjs: [] }; // qwka agiñ ho: मेरे साथ
    if (np.pron) {
      const f = P[np.pron];
      if (c === "erg") return f[1]; if (c === "ko") return f[2];
      const p = POST[c] || c;
      if (p[0] === "+") return (np.pron === "self" ? "अपने" : f[3].replace(/ा$/, "े")) + " " + p.slice(1);
      return f[4] + (GLUE.has(p) && !/ /.test(f[4]) ? "" : " ") + p;
    }
    const p = c === "erg" ? "ने" : c === "ko" ? "को" : POST[c] || c;
    return npText(np, true) + (p[0] === "+" ? " के " + p.slice(1) : " " + p);
  }

  /** Words of one sentence -> noun phrases, verbs and small words, in the order they were said. */
  function group(items) {
    const out = []; let np = null;
    const flush = () => { if (np) { out.push(np); np = null; } };
    const cur = () => (np = np || newNP());
    const tail = (q) => (q && q.coord && q.coord.length ? q.coord[q.coord.length - 1] : q);
    const last = () => out[out.length - 1];
    const headFrom = (it, m) => { const en = L.glossOf(it.entry); return { hi: m.hi, g: m.g || "m", pl: m.pl, lx: m.lx, m, en, human: HUMAN(en), animal: ANIMAL(en), place: PLACE(en) }; };
    for (let i = 0; i < items.length; i++) {
      const it = items[i], nx = items[i + 1], sufs = it.sufs || [], kw = K(it.word || "");
      if (it.kind === "punct") { flush(); out.push({ k: "punct", it }); continue; }
      if (it.kind === "conj") {
        const noun = nx && (["name", "loan", "pron", "num"].includes(nx.kind) || nx.kind === "dem" || (nx.kind === "lex" && !(nx.sufs || []).length && ["n", "adj"].includes(nx.entry.p)));
        if ((it.fw.link === "and" || it.fw.link === "or") && kw !== K("nyi") && np && (np.head || np.name) && noun) { np.pend = it.fw.link; continue; }
        if (it.fw.link === "and" && !np && last() && last().k === "np" && last().pron && noun) { np = out.pop(); np.pend = "and"; continue; }
        if (it.fw.link === "or" && last() && last().k === "np" && last().pron && noun) { np = out.pop(); np.pend = "or"; continue; }
        flush();
        if (kw === K("nyi")) { const b = last(), a = out[out.length - 2]; if (a && b && a.k === "np" && b.k === "np" && a.cs === "nom" && b.cs === "nom") { out.pop(); a.coord = (a.coord || []).concat(b); } continue; }
        out.push({ k: "conj", link: it.fw.link, it }); continue;
      }
      // the second half of "A and B"
      const place = (q) => { if (np && np.pend) { np.conj = np.pend === "or" ? "या" : "और"; np.pend = null; np.coord = (np.coord || []).concat(q); return true; } return false; };
      if (it.kind === "pron") {
        const p = it.fw.p;
        if (it.fw.cs === "gen") { if (np && (np.head || np.name) && !np.pend) flush(); cur().gens.push({ pron: p }); np.items.push(it); continue; }
        const q = newNP({ pron: p, cs: { nom: "nom", acc: "acc", dat: "dat", poss: "poss" }[it.fw.cs] || "nom", items: [it] });
        if (place(q)) continue;
        flush(); out.push(q); continue;
      }
      if (it.kind === "dem") {
        const nounNext = nx && ((nx.kind === "lex" && nx.entry.p === "n" && !(nx.sufs || []).length) || nx.kind === "loan" || nx.kind === "name");
        if (it.fw.cs && np && (np.head || np.name)) { np.cs = it.fw.cs; np.items.push(it); flush(); continue; } // swka tarw simi
        if (it.fw.cs) { flush(); out.push(newNP({ pron: it.fw.en, cs: it.fw.cs, items: [it] })); continue; }
        if (it.fw.pron && np && (np.head || np.name) && np.det) { np.items.push(it); flush(); continue; } // swka X si
        if (it.fw.pron && np && (np.head || np.name)) { np.items.push(it); np.det = np.det || null; flush(); continue; } // X si ... "as for"
        if (it.fw.pron && !(nounNext && nx.kind === "lex")) { flush(); out.push(newNP({ pron: it.fw.en, cs: "nom", items: [it] })); continue; }
        if (np && (np.head || np.name)) flush();
        cur().det = it.fw.en; np.items.push(it); continue;
      }
      if (it.kind === "case") {
        const cs = it.fw.cs;
        if (cs === "here") { flush(); out.push({ k: "adv", hi: "यहाँ", it }); continue; }
        const t = np || (last() && last().k === "np" ? last() : null);
        if (cs === "gen" && np) { if (np.name || np.head || np.pron) { const own = np; np = newNP({ gens: [own] }); np.items.push(it); } continue; }
        if (cs === "gen" && t && t.pron) { out.pop(); np = newNP({ gens: [t], items: [it] }); continue; }
        if (cs === "loc" && !np && last() && last().k === "verb") { last().when = true; continue; }
        if (!t) continue;
        t.items.push(it);
        // "ude aruñ ho": a place noun that works as a postposition
        const rn = t.head && t.head.entry && RELN.get(K(t.head.entry.a));
        if (rn && t.gens.length === 1) { const own = t.gens[0]; const q = newNP(Object.assign({}, own, { cs: rn, items: t.items })); if (np) np = null; else out.pop(); out.push(q); continue; }
        if (cs !== "top") t.cs = cs; else t.top = true;
        flush(); continue;
      }
      if (it.kind === "plural") { const t = np || (last() && last().k === "np" ? last() : null); if (t) { t.plural = true; if (t.name || (t.head && t.head.human && !/लोग$/.test(t.head.hi))) t.people = !!t.name; t.items.push(it); } flush(); continue; }
      if (it.kind === "num") {
        const t = np && (np.head || np.name) ? np : !np && last() && last().k === "np" && last().cs === "nom" && !last().pron ? last() : null;
        if (t && np && np.pend) { /* "azì la …" */ }
        else if (t && tail(t).num == null) { tail(t).num = it.value; continue; }
        { cur().num = it.value; np.items.push(it); } continue;
      }
      if (it.kind === "quant") {
        if (it.fw.pron) { flush(); out.push(newNP({ pron: "all", items: [it] })); continue; }
        const t = np || (last() && last().k === "np" ? last() : null);
        if (t && t.pron) t.also = true; else if (t) t.quant = "सब"; else out.push(newNP({ pron: "all", items: [it] })); continue;
      }
      if (it.kind === "name" && LOANHI.has(it.word.toLowerCase())) { items = items.slice(); items[i] = Object.assign({}, it, { kind: "loan" }); i--; continue; }
      if (it.kind === "name") {
        const hi = /^\d/.test(it.word) ? it.word : H.NAME_LA.get(it.word.toLowerCase()) || H.toDeva(it.word), rec = [...H.NAME.values()].find((v) => v.la.toLowerCase() === it.word.toLowerCase());
        const q = newNP({ name: hi, place: !!(rec && rec.place), items: [it] });
        if (place(q)) continue;
        if (np && (np.head || np.name)) { if (np.name && !np.head) { np.name += " " + hi; np.items.push(it); continue; } flush(); }
        cur().name = hi; np.place = q.place; np.items.push(it); continue;
      }
      // hwba' हफ़्ता, inekunw हफ़्ता: "next week", "last week"
      if (it.kind === "lex" && nx && nx.deva && /^हफ़्त|^सप्ताह/.test(nx.word) && /^(?:hwba|inekunw)$/.test(K(it.entry.a))) { flush(); out.push({ k: "time", hi: (K(it.entry.a) === "hwba" ? "अगले " : "पिछले ") + "हफ़्ते", en: "week", it }); i++; continue; }
      if (it.deva) {
        const fs = H.forms(it.word), v = fs.find((f) => f.pos === "v" && f.lx.hand), a = fs.find((f) => f.pos === "a" && f.lx.hand), nn = fs.find((f) => f.pos === "n"), root0 = nx && nx.kind === "lex" ? K(nx.entry.a) : "";
        if (root0 === "mw" && (nx.sufs || []).length) { flush(); out.push({ k: "verb", it: nx, m: { hi: it.word + " करना", pos: "v" } }); i++; continue; } // चार्ज mwto
        // स्कूल बंद do: "is closed"
        if (a && np && np.head && nx && nx.kind === "exist") { const pred = newNP({ adjPred: a.lx.hi, items: [it] }); flush(); out.push(pred); continue; }
        // opis सरकारी ho: a Hindi adjective kept after its noun
        if (!nn && !v && !a && np && np.head && !np.head.raw && /(?:ी|ई|ीय|िक|दार|मय|हीन|पूर्ण|शील)$/.test(it.word)) { tail(np).adjs.push({ hi: it.word }); np.items.push(it); continue; }
        if (a && (np && (np.head || np.name || np.pron) || !nn)) { if (np && (np.head || np.name)) tail(np).adjs.push({ hi: a.lx.hi }); else { flush(); out.push(newNP({ adjPred: a.lx.hi, items: [it] })); } continue; }
        if (!nn && !v && nx && (nx.kind === "exist" || nx.kind === "cop")) { flush(); out.push(newNP({ adjPred: it.word, items: [it] })); continue; }
        const en = nn && (nn.lx.en || [])[0] || "", head = nn ? { hi: nn.lx.hi, g: nn.lx.g, pl: nn.lx.pl, lx: nn.lx, en, human: HUMAN(en) || /^(?:सरकार|पुलिस|डॉक्टर)$/.test(nn.lx.hi), place: PLACE(en) } : { raw: it.word, g: "m", en: "" }, q = newNP({ head, items: [it] });
        if (place(q)) continue;
        if (np && (np.head || np.name)) compound(head, it); else { cur().head = head; np.items.push(it); }
        continue;
      }
      if (it.kind === "loan" || it.kind === "unknown") {
        const en = it.word.toLowerCase(), lo = root.APATANI_LOANS && root.APATANI_LOANS[en], m = LOANHI.has(en) ? fromEnglish(en) : it.kind === "loan" ? fromEnglish(typeof lo === "string" ? lo : lo && lo.e || en, "n") || fromEnglish(en) : null;
        const head = m && /^[mf]/.test(m.tag) ? { hi: m.hi, g: m.tag[0], pl: m.tag[1] === "p", lx: m.lx || H.find(m.hi, "n"), en, human: HUMAN(en), place: PLACE(en) } : { raw: it.kind === "loan" ? H.toDeva(it.word) : "⟨" + it.word + "⟩", g: "m", en };
        if (it.kind === "unknown" && np && (np.head || np.name) && !np.pend) flush();
        const q = newNP({ head, items: [it] });
        if (place(q)) continue;
        if (np && (np.head || np.name)) compound(head, it); else { cur().head = head; np.items.push(it); }
        continue;
      }
      if (it.kind === "wh") {
        const w = it.fw.en;
        if (w === "whose") { if (np && np.head) flush(); if (nx && (nx.kind === "lex" || nx.kind === "loan")) { cur().gens.push({ wh: "who" }); np.items.push(it); } else { flush(); out.push(newNP({ pron: "who", cs: nx && nx.kind === "exist" ? "poss" : "genpred", items: [it], isWh: true })); } continue; }
        if (w === "who" || w === "whom") { flush(); out.push(newNP({ pron: "who", cs: w === "whom" ? "acc" : "nom", items: [it], isWh: true })); continue; }
        if (w === "what") {
          if (nx && nx.kind === "lex" && nx.entry.p === "n" && !(nx.sufs || []).length && !np) { cur().wh = "which"; np.items.push(it); continue; }
          flush(); out.push(newNP({ pron: "what", items: [it], isWh: true })); continue;
        }
        if (w === "which" && nx && (nx.kind === "loan" || nx.kind === "lex" && nx.entry.p === "n" && !(nx.sufs || []).length)) { cur().wh = "which"; np.items.push(it); continue; }
        if (w === "how many" && nx && nx.kind === "lex" && K(nx.entry.a) === "xw") { flush(); out.push({ k: "price", it }); i++; continue; } // Simi ne xwdu? 'how much is this?'
        if (w === "how many") { const t = np || (last() && last().k === "np" && last().cs === "nom" && !last().pron ? last() : null); if (t) { t.wh = "howmany"; t.items.push(it); continue; } flush(); out.push({ k: "wh", hi: "कितना", w, it }); continue; }
        flush(); out.push({ k: "wh", w, hi: { "where": "कहाँ", "where from": "कहाँ से", "when": "कब", "why": "क्यों", "how": "कैसे", "which": "कौन सा", "what time": "कितने बजे" }[w] || "क्या", it }); continue;
      }
      if (it.kind === "time") { flush(); out.push({ k: "time", hi: LABEL[it.fw.en] || it.fw.en, en: it.fw.en, it }); continue; }
      if (it.kind === "adv") { if (np && np.head && nx && nx.kind === "lex" && nx.entry.p === "adj" && !(nx.sufs || []).length) { np.veryNext = true; continue; } flush(); out.push({ k: "adv", hi: LABEL[it.fw.en] || it.fw.en, very: it.fw.en === "very", it }); continue; }
      if (it.kind === "interj") { flush(); out.push({ k: "interj", hi: { "yes": "हाँ", "OK": "ठीक है", "thank you": "धन्यवाद" }[it.fw.en] || it.fw.en, it }); continue; }
      if (it.kind === "part") { flush(); out.push({ k: "part", it }); continue; }
      if (it.kind === "verbroot") { flush(); out.push({ k: "verb", it, m: { hi: "बारिश होना", pos: "v" } }); continue; }
      if (it.kind === "exist" || it.kind === "cop") { flush(); out.push({ k: it.kind, it }); continue; }
      if (it.kind !== "lex") { flush(); continue; }

      const e = it.entry, tk = L.toneKey(e.a);
      const rn = !sufs.length && RELN.get(K(e.a));
      if (rn && np && (np.head || np.name || np.gens.length)) {
        const own = np.head || np.name ? np : np.gens.pop(); np = null; if (own.pron) out.push(newNP({ pron: own.pron, cs: rn, items: [it] })); else {
          // "kutta ghar ke bahar": an animal or a person and then a place are two phrases
          const g0 = own.gens && own.gens.length === 1 && own.gens[0]; if (g0 && g0.head && (g0.head.human || g0.head.animal) && own.head && own.head.place && !out.some((p) => p.k === "np" && p.cs === "nom")) { own.gens = []; out.push(g0); }
          own.cs = rn; own.items.push(it); out.push(own); }
        if (nx && nx.kind === "case" && nx.fw.cs !== "gen") { items = items.slice(); items.splice(i + 1, 1); }
        continue;
      }
      if (!sufs.length && /^alo kamya[ñn]$/.test(tk)) { flush(); out.push({ k: "time", hi: "रोज़", en: "every day", it }); continue; }
      const deg = sufs.length && nx && !(nx.kind === "part" && !np) && sufs.every((x) => ["most", "too", "comp"].includes(x.d)) ? { most: "सबसे", too: "बहुत ज़्यादा", comp: "ज़्यादा" }[sufs[0].d] : null;
      if (deg) { const m = meaning(e, "a"); if (m && m.pos === "a") { if (np && (np.head || np.name)) { tail(np).adjs.push({ hi: m.hi, deg }); np.items.push(it); } else { flush(); out.push(newNP({ adjPred: m.hi, items: [it] })); } continue; } }
      if (sufs.length && !(e.p === "n" && sufs.every((s) => s.neg) && !nx)) {
        if (sufs[sufs.length - 1].t === "nmlz" && nx && !(nx.kind === "part" || nx.kind === "punct")) {
          // [head] ([object]) V-nwñ -> "V-ने वाला head", or with a possessor as its subject "मेरा देखा हुआ head"
          flush(); const pre = [];
          while (pre.length < 2 && last() && last().k === "np" && last().cs === "nom" && !last().pron && !last().rel) pre.unshift(out.pop());
          const m = meaning(e, "v");
          if (pre.length) {
            const h = pre[0]; h.rel = { m, sufs, inner: pre[1] || null, by: null };
            const by = h.gens.find((x) => x.pron); if (by && !pre[1]) { h.rel.by = by; h.gens = h.gens.filter((x) => x !== by); }
            h.items.push(it); np = h; continue;
          }
          np = newNP({ rel: { m, sufs, inner: null }, items: [it] }); continue;
        }
        flush(); out.push({ k: "verb", it, m: meaning(e, "v") }); continue;
      }
      if (sufs.some((x) => x.t === "after")) { flush(); out.push({ k: "verb", it, m: meaning(e, "v") }); continue; }
      const lastOne = !nx || nx.kind === "part" || nx.kind === "punct" || nx.kind === "conj" && ["if", "although", "but"].includes(nx.fw.link);
      if (e.p === "v" && lastOne) { flush(); out.push({ k: "verb", it, m: meaning(e, "v") }); continue; }
      const m = meaning(e, e.p === "adj" ? "a" : e.p === "adv" ? "d" : "n");
      if (!m) { const q = newNP({ head: { raw: "⟨" + it.word + "⟩", g: "m", en: "" }, items: [it] }); if (place(q)) continue; if (np && np.head) flush(); cur().head = q.head; np.items.push(it); continue; }
      if (m.pos === "a" && np && (np.head || np.name)) { tail(np).adjs.push({ hi: m.hi, very: np.veryNext }); np.veryNext = false; np.items.push(it); continue; }
      if (m.pos === "a" && nx && nx.kind === "lex" && (nx.sufs || []).length) { flush(); out.push({ k: "adv", hi: m.hi, adj: true, it }); continue; }
      if (m.pos === "a") { flush(); out.push(newNP({ adjPred: m.hi, items: [it] })); continue; }
      if (m.pos === "d" || m.pos === "x" && e.p !== "n") { flush(); out.push({ k: "adv", hi: m.hi, it }); continue; }
      const head = m.pos === "n" ? headFrom(it, m) : { raw: m.pos === "v" ? m.hi : m.hi, g: "m", en: m.en, verbal: m.pos === "v" };
      head.entry = e;
      const q = newNP({ head, items: [it] });
      if (/\bata[ñn]$/.test(tk)) q.plural = true;
      if (np && np.pend) { place(q); continue; }
      if (np && (np.head || np.name)) { compound(head, it, q.plural); continue; }
      cur().head = head; np.items.push(it); if (q.plural) np.plural = true;
    }
    flush();
    return out;

    /** Two nouns side by side: a compound ("गाँव का मुखिया", "होंग गाँव"), or a subject and what follows it. */
    function compound(head, it, plural) {
      const nx = items[items.indexOf(it) + 1], prev = np;
      const small = /^(?:नर|मादा|आदमी|पुरुष|पति|औरत|छोटा|बड़ा)$/.test(head.hi || "");
      if (small && prev.head && /बच्चा|संतान/.test(prev.head.hi || "")) { Object.assign(prev.head, /मादा|औरत/.test(head.hi) ? { hi: "बेटी", g: "f" } : { hi: "बेटा", g: "m" }); prev.head.lx = H.find(prev.head.hi, "n"); prev.items.push(it); return; }
      if (prev.name && !prev.head && !RELN.has(K((it.entry || {}).a || "")) && prev.place && head.place) { prev.gens.push({ text: prev.name }); prev.nameMod = prev.name; prev.name = null; prev.gens.pop(); prev.head = Object.assign({}, head, { pre: prev.nameMod }); prev.items.push(it); return; }
      const subj = !out.some((p) => p.k === "np" && p.cs === "nom"), placeCase = nx && nx.kind === "case" && !["gen", "top"].includes(nx.fw.cs);
      const verbNext = items.slice(items.indexOf(it) + 1).some((x) => x.kind === "lex" && (x.sufs || []).length);
      const rel = RELN.has(K((it.entry || {}).a || ""));
      if (!rel && (prev.name || (prev.head && (prev.head.human || prev.head.animal))) && subj && (placeCase || verbNext) && !/^(?:घर|नाम|सिर|हाथ|पैर|बच्चा|माँ|पिता|कान|आँख|मुँह|बाल)$/.test(head.hi || "")) { flush(); cur().head = head; np.items.push(it); if (plural) np.plural = true; return; }
      const own = np; np = newNP({ gens: [own], head, plural, items: own.items.concat(it) });
    }
  }

  /** Relative clause before its noun: "चावल बेचने वाली (औरत)", "मेरा देखा हुआ (कुत्ता)" */
  function relText(r, g, n, obl) {
    const neg = r.sufs.some((x) => x.neg), hi = r.m ? r.m.hi : "";
    const inner = r.inner ? npText(r.inner, false) + " " : "";
    if (!r.m || r.m.pos !== "v") return inner + (r.m ? (r.m.pos === "a" ? H.adj(r.m.hi, g, n, obl) : r.m.hi) : "");
    const st = hi.replace(/ना$/, "");
    if (r.by) { const v = H.conj(st, "perf", { g, n: n === "pl" || obl && g !== "f" ? "pl" : "sg" }); return kaForm(P[r.by.pron][3], g, n, obl) + " " + (neg ? "न " : "") + v + " " + H.conj("हो", "perf", { g, n: n === "pl" || obl && g !== "f" ? "pl" : "sg" }); }
    return inner + (neg ? "न " : "") + st + "ने " + kaForm("वाला", g, n, obl);
  }

  // ------------------------------------------------------------------ the verb
  /**
   * Hindi verb for a root meaning + the Apatani endings.
   * a: { subj: agreement of the subject, obj: agreement of an unmarked object or null }
   * Returns { text, erg, dat, mood }: erg = the subject takes ने, dat = the subject takes को.
   */
  function verb(m, sufs, a, o) {
    const S = a.subj, has = (d) => sufs.some((x) => x.d === d), T = (sufs.find((x) => x.t && x.t !== "already" && x.t !== "impme") || {}).t || "";
    const F = sufs.map((x) => x.f), already = sufs.some((x) => x.t === "already"), neg = sufs.some((x) => x.neg) || T === "pastneg" || T === "futneg" || T === "mustnot";
    const past = T === "past" || T === "pastneg" || T === "when" || (T === "past1|imp" && !o.imperative) || T === "perf";
    const fut = T === "fut" || T === "fut1" || T === "futneg" || (T === "going" && !o.cond && !o.habit);
    const hai = H.be.hai(S.p), tha = H.be.tha(S.g, S.n);
    const N = neg ? "नहीं " : "";
    // adjectives and nouns as predicates: अच्छा है, अच्छा नहीं था
    if (m.pos !== "v") {
      const w = m.pos === "a" ? H.adj(m.hi, S.g, S.n, false) : m.pos === "n" ? H.noun(m.lx || { hi: m.hi, g: m.g || "m" }, { n: S.n }) : m.hi;
      const more = has("comp") && !o.than && !/^ज़्यादा/.test(w) ? "ज़्यादा " : "";
      if (fut) return { text: more + w + " " + N + H.conj("हो", "fut", S) };
      if (T === "past1|imp" && o.imperative) return { text: w + " हो जाओ", mood: "imp" };
      if (already && !past) return { text: more + w + " " + N + (neg ? "रहा".replace(/ा$/, S.g === "f" ? "ी" : S.n === "pl" ? "े" : "ा") : H.conj("हो", "perf", S).replace(/^हु/, "हो गया|").replace(/\|.*/, "").replace(/गया$/, S.g === "f" ? "गई" : S.n === "pl" ? "गए" : "गया") + " " + hai) };
      return { text: more + w + " " + N + (past ? tha : hai) };
    }
    let hi = m.hi, st = hi.replace(/ना$/, ""), intr = isIntr(hi), noErg = false;
    const nounIn = hi.includes(" ") ? hi.split(" ").slice(-2)[0] : null, nl = nounIn && H.find(nounIn, "n"), inAgr = nounIn && nl && !(H.find(nounIn, "a")) ? { g: nl.g || "m", n: nl.pl ? "pl" : "sg", p: nl.pl ? "3pl" : "3sg" } : null;
    const feel = hi.match(FEEL);
    // what the verb agrees with when the subject has ने or को
    const O = a.obj || inAgr || { g: "m", n: "sg", p: "3sg" };
    let A = S, dat = false;
    if (feel) { dat = true; intr = true; A = inAgr || a.obj || { g: "m", n: "sg", p: "3sg" }; }
    else if (inAgr && /होना$/.test(hi)) A = inAgr;
    if (has("ben") && !/देना$/.test(hi) && !intr) { st = st + " दे"; }
    if (has("pass")) { const w = H.conj(st, "perf", S); st = w + " जा"; intr = true; }
    const inf = (x) => st + (x.g === "f" ? "नी" : x.n === "pl" ? "ने" : "ना");
    // moods
    if (o.forMe && !T) return { text: H.conj(/ दे$/.test(st) || st === "दे" ? st : st + " दे", "imp"), mood: "imp" };
    if (o.cond && !T && !has("can") && !has("want")) { const X = intr ? A : O; return { text: (neg ? "न " : "") + H.conj(st, "perf", X), erg: !intr, dat }; } // अगर बारिश हुई तो
    if (o.alone && !sufs.length) return { text: hi, mood: "inf" };    if (T === "imp" || (T === "past1|imp" && o.imperative)) return { text: (neg ? "मत " : "") + H.conj(sufs.some((x) => x.t === "impme") || o.forMe ? (/ दे$/.test(st) || st === "दे" ? st : st + " दे") : st, "imp"), mood: "imp" };
    if (T === "proh") return { text: (F.includes("fayo") ? st + "ना" : H.conj(st, "imp")).replace(/(\S+)$/, "मत $1"), mood: "imp" };
    if (T === "hort" && st === "जा") return { text: (neg ? "न " : "") + "चलें", mood: "hort" };
    if (T === "hort") return { text: (neg ? "न " : "") + H.conj(st, "subj", { p: "1pl" }), mood: "hort" };
    if (T === "imppol") return { text: (neg ? "मत " : "") + st + "ना", mood: "imp" };
    if (T === "letme" || T === "let3") return { text: st + "ने दो", mood: "let" };
    if (!T && sufs.some((x) => x.t === "impme")) return { text: H.conj(/ दे$/.test(st) || st === "दे" ? st : st + " दे", "imp"), mood: "imp" };
    if (T === "before") return { text: st + "ने से पहले", mood: "adv" };
    if (T === "after") return { text: st + "ने के बाद", mood: "adv" };
    if (T === "until") return { text: st + "ने तक", mood: "adv" };
    if (T === "though") return { text: (neg ? "न " : "") + st + "ने पर भी", mood: "adv" };
    if (T === "without") { const w = H.conj(st, "perf", { g: "m", n: "pl" }); return { text: "बिना " + w, mood: "adv" }; }
    if (T === "notyet") return { text: "अभी तक नहीं " + H.conj(st, "perf", intr ? S : O) + " " + (intr ? hai : H.be.hai(O.p)), erg: !intr };
    if (T === "purp") return { text: st + "ने", mood: "purp" };
    if (T === "seq") return { text: H.conj(st, "kar"), mood: "seq" };
    if (T === "mustnot" || (has("should") && !T)) return { text: N + inf(a.obj || inAgr || { g: "m", n: "sg" }) + " " + (a.obj && a.obj.n === "pl" ? "चाहिए" : "चाहिए"), dat: true };
    // can, want, know how to: the helper verb carries the tense and the subject stays plain
    if (has("can")) { st = st + " सक"; noErg = true; dat = false; A = S; }
    else if (has("want")) { st = inf(a.obj || inAgr || { g: "m", n: "sg" }) + " चाह"; noErg = true; dat = false; A = S; }
    else if (has("knowhow")) { st = inf({ g: "m", n: "sg" }) + " जान"; noErg = true; dat = false; A = S; }
    else if (has("should")) return { text: N + inf(a.obj || inAgr || { g: "m", n: "sg" }) + " " + (past ? "चाहिए था" : fut ? "पड़ेगा" : "चाहिए"), dat: true };
    const modal = noErg, lead = st.includes(" ") ? st.slice(0, st.lastIndexOf(" ") + 1) : "", hv = st.slice(lead.length);
    const put = (w) => (neg ? lead + "नहीं " + w : lead + w); // मदद नहीं की
    const be = H.be.hai(A.p);
    const hab = () => put(H.conj(hv, "impf", A)) + (neg ? "" : " " + be);
    const prog = () => put(hv) + " " + H.be.raha(A.g, A.n) + " " + be;
    if (dat && !fut && !past && !neg) return { text: put(H.conj(hv, "perf", A)) + " " + be, dat };
    if (T === "futneg" || fut) return { text: put(H.conj(hv, "fut", A)), dat };
    if (T === "may") return { text: put(hv) + " " + H.conj("सक", "impf", A) + " " + be, dat };
    if (past || (already && T !== "pres") || !T && already) {
      if (modal) return { text: put(H.conj(hv, "impf", A)) + " " + H.be.tha(A.g, A.n) };
      const erg = !intr, X = erg ? O : A;
      const w = put(H.conj(hv, "perf", X));
      return { text: w + (already && !neg && (T !== "past1|imp" || true) ? " " + (erg ? H.be.hai(X.p) : be) : ""), erg, dat };
    }
    if (already) { const erg = !intr && !modal, X = erg ? O : A; return modal ? { text: hab() } : neg ? { text: put(H.conj(hv, "impf", A)), dat } : { text: put(H.conj(hv, "perf", X)) + " " + (erg ? H.be.hai(X.p) : be), erg, dat }; }
    if (T === "prog") return { text: neg ? put(hv) + " " + H.be.raha(A.g, A.n) + " " + be : prog(), dat };
    if (T === "nmlz") { const erg = !intr && !modal, X = erg ? O : A; return { text: put(H.conj(hv, "perf", X)), erg, dat }; }
    // -do / -du: what is happening now, unless the verb is a state, a habit or the sentence says how often
    if (neg || modal || o.habit || T === "going" || isState(hi) || o.q === "gen") return { text: hab(), dat };
    return { text: prog(), dat };
  }

  // ------------------------------------------------------------------ clauses
  const HABIT = /हमेशा|रोज़|कभी|अक्सर|हर |आमतौर|आजकल|प्रतिदिन/;
  /** Cut the phrases into clauses: at conjunctions, at -la / -pa / "… ho" verbs, at commas after a verb. */
  function clauses(ph) {
    const cs = []; let cur = { parts: [] };
    const push = (o) => { Object.assign(cur, o); cs.push(cur); cur = { parts: [] }; };
    ph.forEach((p, i) => {
      if (p.k === "conj") {
        const prev = cur.parts[cur.parts.length - 1], finite = cur.parts.some((x) => ["verb", "exist", "cop"].includes(x.k));
        if (p.link === "if") return push({ link: "if" });
        if (p.link === "although") return push({ link: "although" });
        if (p.link === "and" && prev && prev.k === "verb" && !ph[i + 1]) { cur.quoted = true; return; } // "… la" closes what is said or thought
        if (p.link === "and" && !cur.parts.length && cs.length) return;
        if (p.link === "and" && !finite) { cur.parts.push(p); return; }
        push({ link: p.link }); return;
      }
      if (p.k === "punct") { if (cur.parts.some((x) => ["verb", "exist", "cop", "np", "interj"].includes(x.k))) push({ link: "comma" }); return; }
      cur.parts.push(p);
      if (p.k !== "verb") return;
      const sf = p.it.sufs || [];
      const nx = ph[i + 1];
      if (p.when || sf.some((s) => s.t === "when")) return push({ link: "when" });
      if (nx && sf.some((s) => ["before", "after", "until", "without", "though"].includes(s.t))) return push({ link: "adv" });
      if (!nx || nx.k === "part" || nx.k === "punct" || nx.k === "conj") return;
      if (sf.some((s) => s.t === "seq")) return push({ link: "seq" });
      if (sf.some((s) => s.t === "purp")) return push({ link: "purp" });
      push({ link: "next" });
    });
    if (cur.parts.length) cs.push(cur);
    return cs;
  }

  const hasSubj = (c) => c.parts.some((p) => p.k === "np" && p.cs === "nom" && !p.adjPred) ;

  function clause(c, o) {
    const parts = c.parts.filter((p) => p.k !== "part"), V = parts.filter((p) => p.k === "verb").pop(), X = parts.filter((p) => p.k === "exist").pop(), cop = parts.find((p) => p.k === "cop");
    const nps = parts.filter((p) => p.k === "np"), noms = nps.filter((p) => p.cs === "nom");
    const adjp = noms.find((p) => p.adjPred), plain = noms.filter((p) => !p.adjPred);
    const text = new Map(), habit = parts.some((p) => HABIT.test(p.hi || ""));
    const join = (tail) => parts.filter((p) => text.get(p) !== "").map((p) => (text.has(p) ? text.get(p) : p.k === "np" ? loc(p) : p.hi || "")).concat(tail).filter(Boolean).join(" ");
    const pr = parts.find((p) => p.k === "price");
    if (pr) { const x = nps[0], g = agr(x || null); if (x) text.set(x, withCase(x, "nom")); pr.hi = kaForm("कितने का", g.g, g.n, false); return { text: join(H.be.hai(g.p)), subj: x }; }
    const motion = V && V.m && MOTION(V.m.hi);
    /** A phrase that is neither subject nor object. */
    function loc(p) {
      const h = p.head, hi = h && h.hi;
      if (h && h.entry && K(h.entry.a) === "baji" && (p.num != null || p.wh)) return (p.wh ? "कितने" : H.numWord(p.num)) + " बजे";
      if (p.cs === "loc") {
        if (h && TIMEN[hi] != null) return TIMEN[hi] ? withCase(p, TIMEN[hi]) : npText(p, true);
        if (motion && (p.place || h && h.place)) return npText(p, true);
        return withCase(p, h && ONTOP.test(hi || "") ? (hi === "घर" && !V ? "में" : "पर") : "में");
      }
      if (p.cs === "at") return npHuman(p) ? withCase(p, "+यहाँ").replace(/^(\S+) के \+/, "$1 के ") : motion ? npText(p, true) : withCase(p, "में");
      if (p.cs === "gen") return genStem(p).replace(/ा$/, "े");
      if (p.cs === "acc") return withCase(p, "ko");
      if (p.cs === "poss") return withCase(p, "near");
      return withCase(p, p.cs);
    }
    // ---- sentences without a verb
    if (!V) {
      const naq = o.na;
      const neg = X && X.it.fw.neg || cop && cop.it.fw.neg || cop && (cop.it.sufs || []).some((s) => s.neg), sf = ((X || cop || {}).it || {}).sufs || [];
      const past = X && X.it.fw.past || cop && cop.it.fw.past || sf.some((s) => /past|perf/.test(s.t || "")), owner = nps.find((p) => p.cs === "poss");
      const places = nps.filter((p) => ["loc", "at", "near", "out", "in", "under", "above", "front", "behind", "mid", "com"].includes(p.cs));
      const be = (np) => { const g = agr(np); return (neg ? "नहीं " : "") + (past ? H.be.tha(g.g, g.n) : H.be.hai(g.p)); };
      const N = parts.find((p) => p.k === "wh");
      if (owner && plain[0] && plain[0].pron !== "who") { // X-kw Y do: "X के पास Y है", people: "X के Y हैं"
        const y = plain[0], g = agr(y);
        text.set(owner, npHuman(y) || y.head && /^(?:सिर|हाथ|पैर|आँख|कान|पूँछ|सींग|नाम|बाल|दाँत)$/.test(y.head.hi || "") ? kaForm(genStem(owner), npHuman(y) ? "m" : g.g, "pl", false) : withCase(owner, "near"));
        text.set(y, npText(y, false)); return { text: join(be(y)), subj: owner };
      }
      if (owner && !plain.length && !X) { text.set(owner, genStem(owner)); return { text: join((neg ? "नहीं " : "") + "है") }; }
      if (owner && plain[0]) { const y = plain[0]; text.set(owner, kaForm(genStem(owner), agr(y).g, agr(y).n, false)); return { text: join(be(y)), subj: y }; }
      if (adjp && !plain.length) { text.set(adjp, H.adj(adjp.adjPred, "m", "sg", false)); return { text: join(X || cop || nps.length > 1 ? be(null) : "") }; }
      if (X || cop || naq && plain.length || plain.length + (adjp ? 1 : 0) >= 2 || N && plain.length || places.length && plain.length || nps.some((p) => p.cs === "abl" || p.cs === "genpred" || p.cs === "dat" || p.cs === "like") && plain.length) {
        const s = plain[0], pr = plain[1];
        if (s) text.set(s, s.cs === "nom" ? npText(s, false) : loc(s));
        if (pr) text.set(pr, npText(pr, false));
        if (adjp) text.set(adjp, H.adj(adjp.adjPred, agr(s).g, agr(s).n, false));
        const wg = nps.find((p) => p.cs === "genpred"); if (wg) text.set(wg, kaForm("किसका", agr(s).g, agr(s).n, false));
        const k = parts.find((p) => p.k === "wh" && p.hi === "कितना"); if (k) text.set(k, kaForm("कितना", agr(s).g, agr(s).n, false));
        // people who are somewhere: "वह गाँव में रहता है"
        if (X && sf.some((x) => x.t === "pres") && places.length && s) { const g = agr(s); return { text: join((neg ? "नहीं " : "") + (npAnim(s) ? H.conj("रह", "impf", g) + (neg ? "" : " " + H.be.hai(g.p)) : H.be.hai(g.p))), subj: s }; }
        return { text: join(be(s || null)), subj: s };
      }
      // "Si appú kapyo.": यह सुंदर फूल है
      if (nps.length === 1 && plain.length === 1 && parts.length === 1 && plain[0].det && plain[0].head && plain[0].adjs.length && !o.sub) { text.set(plain[0], npText(plain[0], false)); return { text: join(be(plain[0])), subj: plain[0] }; }
      noms.forEach((p) => text.set(p, p.adjPred ? H.adj(p.adjPred, "m", "sg", false) : npText(p, false)));
      return { text: join(""), subj: plain[0], frag: true };
    }
    // ---- sentences with a verb
    let m = V.m || { hi: "⟨" + V.it.word + "⟩", pos: "x" };
    const sufs = V.it.sufs || [], hort = sufs.some((x) => x.t === "hort"), hi = m.hi, vt = m.pos === "v" && (!isIntr(hi) || hi === "लाना") && !(FEEL.test(hi));
    let subj = null, obj = null, ind = null, than = null;
    const comp = sufs.some((x) => x.d === "comp") || m.pos === "a";
    const accs = nps.filter((p) => p.cs === "acc");
    // apiñ dw- is simply "to eat"
    nps.forEach((p) => { if (p.head && p.head.hi === "भात" && /^खाना$|^खिलाना$|^पकाना$|^बनाना$|^करना$/.test(hi)) Object.assign(p.head, { hi: "खाना", lx: H.find("खाना", "n") }); });
    if (comp && accs.length) than = accs.pop();
    if (accs.length > 1) { const hu = accs.findIndex(npHuman); ind = accs.splice(hu < 0 ? 0 : hu, 1)[0]; obj = accs[0]; } else if (accs.length) obj = accs[0];
    // "mwdó hune": the noun is already in the Hindi verb (बारिश होना); "pufe nu": कपड़े धोना
    const w1 = hi.includes(" ") ? hi.split(" ")[0] : null;
    const bare = plain.filter((p) => { if (w1 && p.head && (p.head.hi === w1 || p.head.hi === "कपड़ा" && w1 === "कपड़े") && !p.adjs.length && !p.gens.length && p.num == null && !p.det) { text.set(p, ""); return false; } return p !== obj; });
    const T = (sufs.find((x) => x.t && x.t !== "already") || {}).t, first = sufs.some((x) => /^(?:du|to|ci|tafi|tw|twku)$/.test(x.f));
    if (bare.length >= 2) { subj = bare[0]; if (!obj) obj = bare[bare.length - 1]; else if (!ind && npHuman(obj) && vt) { ind = obj; obj = bare[bare.length - 1]; } }
    else if (bare.length === 1) { const b = bare[0]; if (hi === "अंडा देना") subj = b; else if (vt && !obj && !b.pron && !b.name && !npAnim(b) && !b.top || b.pron === "what" || vt && !obj && first && !b.pron && !npHuman(b) || T === "past1|imp" && !b.pron && !o.q && !npHuman(b) && vt && !b.top) obj = b; else subj = b; }
    if (!vt && obj && obj.cs !== "acc" && subj && m.pos === "v" && !FEEL.test(hi) && MOTION(hi)) { text.set(obj, npText(obj, true)); obj = null; }
    const imperative = !!(T === "past1|imp" && !o.q && !parts.some((p) => p.k === "wh" || p.isWh) && (!subj && !o.lastSubj && !c.hadSubj || subj && /^2/.test(subj.pron || "")));
    let A = agr(subj || o.lastSubj), implied = null;
    if (!subj && !o.lastSubj && !imperative) { if (sufs.some((x) => /^(?:du|ci|tafi)$/.test(x.f)) || T === "past1|imp") implied = o.q ? "2sg" : "1sg"; if (implied) A = { g: "m", n: "sg", p: implied }; }
    if (sufs.some((x) => x.d === "cop") && m.pos === "v" && A.n === "sg" && A.p !== "3sg") A = Object.assign({}, A, { n: "pl", p: A.p.replace("sg", "pl") });
    // the object: को for people, animals that are named or counted, and pronouns; nothing for things
    const oc = objCase(hi); let marked = false;
    if (obj) {
      if (oc === "gen") { const nw = H.find(hi.split(" ")[0], "n"); text.set(obj, kaForm(genStem(obj), (nw && nw.g) || "m", "sg", false)); marked = true; }
      else if (oc && (npHuman(obj) || obj.cs === "acc" && oc === "se" && !/^(?:कहना|बोलना|पूछना|माँगना)$/.test(hi) || oc === "par")) { text.set(obj, withCase(obj, oc)); marked = true; }
      else if ((npHuman(obj) && !(obj.cs !== "acc" && GIVE.has(hi)) || obj.pron && obj.pron !== "what" && obj.pron !== "some" || npAnim(obj) && obj.cs === "acc" && obj.num == null && !/^(?:लाना|खाना|पकाना|काटना|ख़रीदना|खरीदना|बेचना|ले जाना)$/.test(hi)) && obj.pron !== "what") { text.set(obj, withCase(obj, FEEL.test(hi) && obj.pron ? "nom" : "ko")); marked = true; }
      else text.set(obj, npText(obj, false));
    }
    if (ind) text.set(ind, withCase(ind, /^(?:कहना|बोलना|पूछना|माँगना)$/.test(hi) ? "se" : "ko"));
    if (than) text.set(than, withCase(than, "se"));
    const forMe = c.parts.some((p) => p.k === "part" && p.it.fw && p.it.fw.impme);
    if (/^(?:चढ़ना|बढ़ना|उठना)$/.test(hi) && subj && subj.head && /^(?:सूरज|चाँद)$/.test(subj.head.hi || "")) m = Object.assign({}, m, { hi: "निकलना" });
    if (hi === "बोलना" && (c.nextQuoted || nps.some((p) => p.cs === "acc" && npHuman(p)))) m = Object.assign({}, m, { hi: "कहना" });
    if (hi === "करना" && obj && obj.head && !obj.head.raw && MADE(obj.head)) m = Object.assign({}, m, { hi: "बनाना" });
    if (hi === "खेलना" && obj && (/त्योहार|रस्म/.test(obj.head && obj.head.hi || "") || /^(?:द्री|म्योको|मुरुंग|सुबू)$/.test(obj.name || ""))) m = Object.assign({}, m, { hi: "मनाना" });
    // living things are बूढ़ा, things are पुराना
    if (m.pos === "a" && /^(?:पुराना|बूढ़ा)$/.test(hi) && subj) m = Object.assign({}, m, { hi: npAnim(subj) ? "बूढ़ा" : "पुराना" });
    // dùu- is sit, stay, live: with a place it is रहना
    if (hi === "बैठना" && !imperative && !hort && nps.some((p) => ["loc", "at", "com", "abl"].includes(p.cs) && (p.place || p.head && (p.head.place || p.head.hi === "घर")))) m = Object.assign({}, m, { hi: "रहना" });
    const v = verb(m, sufs, { subj: A, obj: obj && !marked ? agr(obj) : null }, { imperative, q: o.q, habit: habit || c.link === "when", than, forMe, cond: c.link === "if", alone: parts.length === 1 });
    if (v.mood === "let") { const who = subj && subj.pron ? subj : obj; if (who) text.set(who, withCase(who, "ko")); }
    const sc = o.subjCase || (v.erg ? "erg" : v.dat ? "ko" : "nom");
    if (subj && v.mood !== "let") text.set(subj, withCase(subj, sc));
    parts.forEach((p) => { if (p.k === "adv" && p.adj) text.set(p, m.pos === "v" ? H.adj(p.hi, obj && !marked && vt ? agr(obj).g : A.g, obj && !marked && vt ? agr(obj).n : A.n, false) : p.hi); if (p.k === "wh" && p.hi === "कैसे" && m.pos === "a") text.set(p, "कितना"); });
    if (than && m.pos === "a" && subj && parts.indexOf(than) < parts.indexOf(subj)) { /* keep the order that was said */ }
    text.set(V, v.text);
    parts.filter((p) => p.k === "verb" && p !== V).forEach((p) => text.set(p, p.m ? p.m.hi : ""));
    // verb last, whatever follows it in the Apatani clause
    const vi = parts.indexOf(V); if (vi < parts.length - 1) { parts.splice(vi, 1); parts.push(V); }
    const lead = implied && !(c.link === "seq" || c.link === "purp") ? withCase(newNP({ pron: implied }), sc) + " " : "";
    return { text: lead + join(""), subj: subj || o.lastSubj, v, m, subjNP: subj, erg: v.erg, dat: v.dat, obj };
  }

  function generate(ph, items, sentence) {
    const yn = items.some((i) => i.kind === "part" && i.fw && i.fw.q === "yn"), wh = items.some((i) => i.kind === "wh"), naq = items.some((i) => i.kind === "part" && i.fw && i.fw.q === "wh");
    const tag = items.some((i) => i.kind === "part" && i.fw && i.fw.q === "tag");
    const cs = clauses(ph), q = yn || wh || naq || /\?\s*$/.test(sentence);
    // "X-kar / X-ne ke liye" clauses go inside the clause that follows, after its subject
    const out = []; let lastSubj = null, carry = [];
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i], isLast = i === cs.length - 1, nx = cs[i + 1];
      if ((c.link === "seq" || c.link === "purp" || c.link === "adv") && nx && !(hasSubj(nx) && hasSubj(c) && nx.parts.some((p) => p.k === "np" && p.cs === "nom" && (p.pron || npHuman(p))))) {
        const s = c.parts.find((p) => p.k === "np" && p.cs === "nom" && (p.pron || p.name || npHuman(p) || p.top)) || null;
        const V = c.parts.filter((p) => p.k === "verb").pop();
        const inner = clause({ parts: c.parts.filter((p) => p !== s), link: c.link }, { q: false, lastSubj: s || lastSubj || newNP({ pron: "3sg" }) });
        let t = inner.text;
        if (c.link === "purp") { const nv = nx.parts.filter((p) => p.k === "verb").pop(); if (!(nv && nv.m && MOTION(nv.m.hi))) t += " के लिए"; }
        const at = nx.parts.findIndex((p) => p.k === "np" && p.cs === "nom" && (p.pron || npHuman(p)));
        const raw = { k: "raw", hi: t };
        if (s) nx.parts.unshift(s, raw); else nx.parts.splice(at < 0 ? 0 : at + 1, 0, raw);
        continue;
      }
      c.nextQuoted = !!(nx && nx.quoted);
      const r = clause(c, { q: q && isLast, na: naq && isLast, lastSubj: hasSubj(c) ? null : lastSubj });
      if (r.subj) lastSubj = r.subj;
      out.push({ c, r, t: r.text });
    }
    let s = "";
    out.forEach((x, i) => {
      const nx = out[i + 1], l = x.c.link; let t = x.t;
      if (!t) return;
      if (l === "if") t = "अगर " + t + (nx ? " तो" : ""); else if (l === "although") t = "हालाँकि " + t + (nx ? ", लेकिन" : ""); else if (l === "when") t = "जब " + t + (nx ? ", तब" : "");
      else if (nx) {
        const say = x.r.m && SAY(x.r.m.hi);
        t += l === "but" ? ", लेकिन" : l === "so" ? ", इसलिए" : l === "then" ? ", फिर" : l === "or" ? " या" : say && (nx.c.quoted || l === "comma" || l === "next") ? " कि" : l === "and" || l === "seq" ? " और" : ",";
      }
      s += (s ? " " : "") + t;
    });
    s = s.replace(/\s+/g, " ").replace(/\s+,/g, ",").trim();
    if (yn && !/क्या/.test(s)) s = "क्या " + s;
    if (tag && !yn && s) s += ", है न";
    const end = q || tag ? "?" : /!\s*$/.test(sentence) ? "!" : "।";
    return s.replace(/[।?!,]+$/, "") + (s ? end : "");
  }

  // ------------------------------------------------------------------ labels for the word-by-word view
  const SUFHI = { "will": "भविष्य (-गा)", "has done": "कर चुका", "past": "भूतकाल", "present": "वर्तमान", "not": "नहीं", "can": "सकना", "want to": "चाहना", "know how to": "जानना/आना", "should": "चाहिए", "must not": "नहीं करना चाहिए", "let (me)": "(मुझे) करने दो", "let (him/her)": "(उसे) करने दो", "will (I)": "भविष्य (मैं)", "did not": "नहीं किया", "is -ing": "रहा है", "may": "शायद/सकता है", "will not": "नहीं करेगा", "don't (later)": "मत करना", "you may not": "मनाही", "still -ing": "अब भी रहा है", "(the one) that": "-ने वाला/जो", "first / easily": "पहले/आसानी से", "past (I) / command": "भूतकाल (मैं) / आज्ञा", "past (went and)": "भूतकाल (जाकर किया)", "already": "अब/हो चुका", "going to": "-ने वाला है", "don't": "मत", "let's": "चलो, -एँ", "please (for me)": "(मेरे लिए) दो", "please (later)": "करना (बाद में)", "command": "आज्ञा", "in order to": "-ने के लिए", "and (then)": "-कर", "for (someone)": "किसी के लिए", "passive": "किया जाना", "more": "ज़्यादा", "be": "होना", "(new information)": "", "before": "-ने से पहले", "after": "-ने के बाद", "until": "-ने तक", "without": "बिना -ए", "not yet": "अभी तक नहीं", "even if": "-ने पर भी", "when": "जब", "could not": "नहीं कर सका", "cannot": "नहीं कर सकता", "may not be able to": "शायद न कर पाए", "too much": "बहुत ज़्यादा", "most / first": "सबसे/पहले", "completely": "पूरा/डालना", "(they)": "", "command": "आज्ञा" };
  const PCASE = { nom: 0, acc: 2, gen: 3, dat: 5, poss: 6 };
  const sufHi = (s) => (SUFHI[s.g] != null ? SUFHI[s.g] : s.g);
  function gloss(it) {
    if (it.kind === "lex") { const m = meaning(it.entry), t = (it.sufs || []).map(sufHi).filter(Boolean).join(" + "); return (m ? m.hi : "⟨" + L.glossOf(it.entry) + "⟩") + (t ? " + " + t : ""); }
    if (it.kind === "pron") { const f = P[it.fw.p], i = PCASE[it.fw.cs]; return i === 5 ? f[3].replace(/ा$/, "े") + " लिए" : i === 6 ? f[3].replace(/ा$/, "े") + " पास" : f[i || 0]; }
    if (it.kind === "num") return H.numWord(it.value);
    if (it.kind === "name" && LOANHI.has(it.word.toLowerCase())) return LOANHI.get(it.word.toLowerCase()).hi;
    if (it.kind === "name") return H.NAME_LA.get(it.word.toLowerCase()) || H.toDeva(it.word);
    if (it.deva) return it.word;
    if (it.kind === "loan") { const m = fromEnglish(it.word.toLowerCase()); return m ? m.hi : H.toDeva(it.word); }
    if (it.kind === "unknown") return "⟨?⟩";
    if (it.kind === "verbroot") return "बारिश होना";
    if (it.fw) {
      const en = it.fw.en, own = { "is (standing there)": "है", "in/at": "में/पर", "at (the place of)": "के यहाँ", "on/in": "पर/में", "with": it.fw.cs === "ins" ? "से" : "के साथ", "and then": "और फिर", "then": "तो", "(right?)": "है न?", "(ok!)": "(ठीक है!)", "(please, for me)": "(मेरे लिए)", "everyone": "सब लोग", "OK": "ठीक है", "thank you": "धन्यवाद", "sometimes": "कभी-कभी", "in the future": "आगे चलकर" };
      const t = (it.sufs || []).map(sufHi).filter(Boolean).join(" + ");
      return (own[en] != null ? own[en] : LABEL[en] != null ? LABEL[en] : en || "") + (t ? " + " + t : "");
    }
    return it.word || "";
  }

  // ------------------------------------------------------------------ whole sentences
  let TM = null;
  const tmKey = (s) => K(String(s).replace(/[.,!?;:।]/g, " ").replace(/\s+/g, " ").trim());
  function memory() {
    if (TM) return TM;
    TM = new Map();
    const put = (ap, v) => { const k = tmKey(ap); if (k && !TM.has(k)) TM.set(k, v); };
    HA.PHRASES.forEach(([hs, ap, mark]) => { if (ap) put(ap, { hi: hs.split(" / ")[0] + (/\?\s*$/.test(ap) || mark === "?" ? "?" : /!\s*$/.test(ap) ? "!" : "।"), id: "phrase" }); });
    HA.examples().forEach((x) => x.alts.forEach((ap) => put(ap, { hi: x.hi, id: "example", src: x.src, h: x.h })));
    (root.ApataniStorage && root.ApataniStorage.getCorrections ? root.ApataniStorage.getCorrections() : []).forEach((c) => { if (H.isDeva(c.en)) TM.set(tmKey(c.ap), { hi: c.en, id: "correction" }); });
    return TM;
  }

  // ------------------------------------------------------------------ public API
  const SRC = { name: "name", unknown: "unknown", num: "number", loan: "grammar" };
  function choicesOf(it) {
    const key = L.loose(it.entry.a), seen = new Set(), out = [];
    [it].concat(it.alts || []).forEach((a) => { if (a.kind !== "lex" || !a.entry || L.loose(a.entry.a) !== key) return; const g = gloss(a); if (seen.has(g)) return; seen.add(g); out.push({ a: a.entry.a, e: a.entry.e, gloss: g, src: a.entry.src }); });
    return out.length > 1 ? out : null;
  }
  function translate(text, opts) {
    opts = opts || {};
    const result = { input: text, direction: "ap-hi", sentences: [], words: [], text: "", notes: [], coverage: 1, unknown: [], approx: [] };
    if (!text || !text.trim()) return result;
    String(text).split(/(?<=[.!?।])\s+|\n+/).map((s) => s.trim()).filter(Boolean).forEach((s) => {
      const mem = opts.noMemory ? null : memory().get(tmKey(s)), items = AE.analyzeSentence(s);
      const words = items.filter((i) => i.kind !== "punct").map((i) => {
        const m = i.kind === "lex" ? meaning(i.entry) : null;
        return { ap: i.said || i.word, en: gloss(i), src: i.deva ? "hindi" : i.kind === "lex" ? i.entry.src : SRC[i.kind] || "grammar", role: i.kind,
          note: i.kind === "lex" ? (m ? m.all.join(", ") : i.entry.e) + ((i.sufs || []).length ? " · " + i.entry.a + " + " + i.sufs.map((x) => "-" + x.f + (sufHi(x) ? " (" + sufHi(x) + ")" : "")).join(" ") : "") : "",
          au: i.entry && !(i.sufs || []).length && !i.approx ? i.entry.au : null,
          approx: i.approx ? { via: i.entry ? i.entry.a + ((i.sufs || []).length ? "-" + i.sufs.map((x) => x.f).join("-") : "") : i.approx.to } : null,
          key: i.kind === "lex" ? L.loose(i.entry.a) : null, entry: i.kind === "lex" ? { a: i.entry.a, e: i.entry.e } : null,
          ctx: null, ctxChanged: null, choices: i.kind === "lex" ? choicesOf(i) : null };
      });
      let hi;
      if (mem) hi = mem.hi;
      else { try { hi = generate(group(items), items, s); } catch (e) { if (opts.debug) throw e; hi = ""; } if (!hi) hi = words.map((w) => w.en.split(" + ")[0]).join(" "); }
      result.sentences.push({ ap: s, en: hi, words, memory: !!mem, mem: mem || null, gloss: words.map((w) => w.en).join("  ") });
      result.words.push(...words);
    });
    result.text = result.sentences.map((s) => s.en).join(" ");
    const unk = result.words.filter((w) => w.src === "unknown"), apx = result.words.filter((w) => w.approx);
    result.unknown = unk.map((w) => w.ap); result.coverage = result.words.length ? 1 - unk.length / result.words.length : 1;
    result.approx = apx.map((w) => ({ ap: w.ap, via: w.approx.via, en: w.en }));
    if (apx.length) result.notes.push({ id: "nearest", words: [...new Set(apx.map((w) => w.ap + " → " + w.approx.via))] });
    if (unk.length) result.notes.push({ id: "unknown", words: [...new Set(result.unknown)] });
    return result;
  }

  root.ApataniAp2Hi = { translate, group, generate, meaning, gloss, resetMemory: () => { TM = null; }, resetIndex: () => { TM = null; GL = null; EN2HI = null; memo.clear(); } };
})(typeof window !== "undefined" ? window : globalThis);
