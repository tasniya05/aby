/*
 * Question bank: turns the data files into a pool of questions, and picks balanced exams from it.
 * Question shape:
 *   { id, skill, unit, units?, topic, type: "mcq"|"tf"|"typed"|"order"|"match",
 *     prompt, ar?, speak?, listen?, options?, correct?, accept?, s?, alts?, tokens?, pairs?,
 *     explain?, keep?, passage?, word?, wordKey?, src? }
 */
window.BY = window.BY || {};

BY.SKILLS = {
  vocab:       { label: "Vocabulary",        ar: "الْمُفْرَدَاتُ",   weight: 3 },
  verbs:       { label: "Verbs & roots",     ar: "الْأَفْعَالُ",      weight: 2.5 },
  grammar:     { label: "Grammar",           ar: "الْقَوَاعِدُ",      weight: 3 },
  translation: { label: "Translation",       ar: "التَّرْجَمَةُ",     weight: 1.2 },
  reading:     { label: "Reading",           ar: "الْقِرَاءَةُ",      weight: 2 },
  building:    { label: "Sentence building", ar: "تَرْتِيبُ الْجُمَلِ", weight: 1 },
  writing:     { label: "Writing",           ar: "الْكِتَابَةُ",      weight: 1 },
  listening:   { label: "Listening",         ar: "الِاسْتِمَاعُ",     weight: 1 },
  sounds:      { label: "Sounds & spelling", ar: "الْأَصْوَاتُ",      weight: 0.8 }
};
BY.SECTION_ORDER = ["vocab", "listening", "sounds", "verbs", "grammar", "translation", "building", "writing", "reading"];

BY.FORMS = {
  I: "فَعَلَ", II: "فَعَّلَ", III: "فَاعَلَ", IV: "أَفْعَلَ", V: "تَفَعَّلَ",
  VI: "تَفَاعَلَ", VII: "اِنْفَعَلَ", VIII: "اِفْتَعَلَ", X: "اِسْتَفْعَلَ"
};

BY.bank = (function () {
  const A = BY.ar;

  // ---------- small utilities ----------
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
  const first = (pl) => String(pl || "").split(/\s,\s/)[0].trim();
  const bare = (s) => A.loose(s).replace(/^ال/, "");

  const STOP = new Set("to he she it a an the of for on in at with and or i you your is be someone something by up oneself lit m f from do make very out get one said".split(" "));
  function tokens(en) {
    return String(en).toLowerCase().replace(/\(.*?\)/g, " ").split(/[^a-z']+/)
      .filter((t) => t && !STOP.has(t)).map((t) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t));
  }
  function overlaps(a, b) {
    const ta = new Set(tokens(a));
    return tokens(b).some((t) => ta.has(t)) || a.toLowerCase() === b.toLowerCase();
  }
  const head = (en) => String(en).toLowerCase().replace(/\(.*?\)/g, "").split(/[;,]/)[0].trim();

  // Pick n distractors from candidate list, skipping anything that clashes with the answer.
  function pick(cands, n, clash) {
    const out = [], seen = new Set();
    for (const c of cands) {
      if (out.length >= n) break;
      const k = typeof c === "string" ? c : JSON.stringify(c);
      if (seen.has(k) || clash(c, out)) continue;
      seen.add(k); out.push(c);
    }
    return out;
  }

  // ---------- gather words ----------
  function allUnits(settings) {
    const units = [...BY.units, ...(BY.book2 || [])].map((u) => ({ id: u.id, book: u.book, num: u.num, ar: u.ar, en: u.en, vocab: u.vocab.slice() }));
    if (BY.notes) {
      units.push({ id: BY.notes.unit.id, book: 2, num: null, notes: true, ar: BY.notes.unit.ar, en: BY.notes.unit.en,
        vocab: BY.notes.vocab.map((w) => Object.assign({ src: "notes" }, w)) });
      // merge participles from the class notes into deck verbs
      const P = BY.notes.participles || {};
      const byPast = {};
      Object.keys(P).forEach((k) => { byPast[A.strict(k)] = P[k]; });
      units.forEach((u) => u.vocab.forEach((w) => {
        if (w.verb && byPast[A.strict(w.verb.past)]) {
          w.verb = Object.assign({}, w.verb, byPast[A.strict(w.verb.past)]);
          w.notesParticiples = true;
        }
      }));
    }
    units.forEach((u) => {
      if (settings && settings.extras === false) u.vocab = u.vocab.filter((w) => w.src !== "extra");
      u.vocab.forEach((w) => { w.unit = u.id; });
    });
    return units;
  }

  // ---------- generators ----------
  function wordQuestions(units, settings) {
    const Q = [];
    const all = units.flatMap((u) => u.vocab);
    const isVerb = (w) => !!w.verb || /^to /i.test(w.en) || /^he |^she |^it /i.test(w.en);

    function meaningCands(w) {
      const same = shuffle(units.find((u) => u.id === w.unit).vocab.filter((x) => x !== w));
      const other = shuffle(all.filter((x) => x.unit !== w.unit));
      const pref = (list) => list.filter((x) => isVerb(x) === isVerb(w)).concat(list.filter((x) => isVerb(x) !== isVerb(w)));
      return pref(same).concat(pref(other));
    }
    const clashWord = (w) => (c, chosen) =>
      bare(c.ar) === bare(w.ar) || overlaps(c.en, w.en) || chosen.some((o) => overlaps(o.en, c.en) || bare(o.ar) === bare(c.ar));

    all.forEach((w) => {
      const key = `${w.unit}:${A.strict(w.ar)}`;
      const base = { unit: w.unit, word: w, wordKey: A.strict(w.ar), src: w.src };
      const accepted = all.filter((x) => head(x.en) === head(w.en)).map((x) => x.ar);

      const d = pick(meaningCands(w), 3, clashWord(w));
      if (d.length === 3) {
        Q.push(Object.assign({}, base, { id: `m:${key}`, skill: "vocab", topic: "Meanings", type: "mcq",
          prompt: "What does this mean?", ar: w.ar, options: [w.en, ...d.map((x) => x.en)] }));
        Q.push(Object.assign({}, base, { id: `e:${key}`, skill: "vocab", topic: "Meanings", type: "mcq",
          prompt: `Choose the Arabic for: "${w.en}"`, options: [w.ar, ...d.map((x) => x.ar)] }));
        Q.push(Object.assign({}, base, { id: `l:${key}`, skill: "listening", topic: "Listen: meanings", type: "mcq", listen: true,
          prompt: "Listen, then choose the meaning.", speak: A.dropParens(w.ar), options: [w.en, ...d.map((x) => x.en)] }));
      }
      if (A.strict(w.ar).split(" ").length <= 3) {
        Q.push(Object.assign({}, base, { id: `w:${key}`, skill: "writing", topic: "Writing words", type: "typed",
          prompt: `Write in Arabic: "${w.en}"`, accept: accepted }));
      }

      // plurals
      if (w.pl) {
        const pls = all.filter((x) => x.pl && x !== w);
        const dp = pick(shuffle(pls.filter((x) => x.unit === w.unit)).concat(shuffle(pls)), 3,
          (c, ch) => bare(first(c.pl)) === bare(first(w.pl)) || ch.some((o) => bare(first(o.pl)) === bare(first(c.pl))));
        if (dp.length === 3) {
          Q.push(Object.assign({}, base, { id: `p:${key}`, skill: "vocab", topic: "Plurals", type: "mcq",
            prompt: `What is the plural of this word (${w.en})?`, ar: w.ar, options: [first(w.pl), ...dp.map((x) => first(x.pl))],
            explain: `Plural: ${w.pl}` }));
          Q.push(Object.assign({}, base, { id: `s:${key}`, skill: "vocab", topic: "Plurals", type: "mcq",
            prompt: "What is the singular of this plural?", ar: first(w.pl), options: [w.ar, ...dp.map((x) => x.ar)] }));
        }
      }

      // roots
      if (w.root) {
        const root = w.root.split(" ");
        const rootStr = root.join(" ");
        const L = A.letters(w.ar).map((c) => (/[أإآؤئ]/.test(c) ? "ء" : c)).filter((c) => c !== "ة");
        const cands = [];
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let k = j + 1; k < L.length; k++) cands.push([L[i], L[j], L[k]].join(" "));
        if (root.length === 3) cands.push([root[1], root[0], root[2]].join(" "), [root[0], root[2], root[1]].join(" "));
        const others = shuffle(all.filter((x) => x.root && x.root !== w.root)).map((x) => x.root);
        const dr = pick(shuffle(cands).concat(others), 3, (c, ch) => c === rootStr || ch.includes(c));
        if (dr.length === 3) {
          Q.push(Object.assign({}, base, { id: `r:${key}`, skill: "verbs", topic: "Roots", type: "mcq", keep: true,
            prompt: `What is the root (الْجَذْرُ) of this word (${w.en})?`, ar: w.ar, options: [rootStr, ...dr],
            explain: `Root: ${rootStr}` }));
        }
      }

      // verbs
      const v = w.verb;
      if (v) {
        const past = v.past;
        if (v.form && BY.FORMS[v.form]) {
          const forms = shuffle(Object.keys(BY.FORMS).filter((f) => f !== v.form)).slice(0, 3);
          Q.push(Object.assign({}, base, { id: `f:${key}`, skill: "verbs", topic: "Verb forms (I–X)", type: "mcq", keep: true,
            prompt: `Which verb form (وَزْن) is this verb (${w.en})?`, ar: past,
            options: [`Form ${v.form} — ${BY.FORMS[v.form]}`, ...forms.map((f) => `Form ${f} — ${BY.FORMS[f]}`)],
            explain: `${A.dropParens(past)} is Form ${v.form}, on the pattern ${BY.FORMS[v.form]}.` }));
        }
        const LABEL = { pres: "present tense (الْمُضَارِعُ)", imp: "command (الْأَمْرُ)", masdar: "verbal noun (الْمَصْدَرُ)" };
        const slots = ["pres", "imp", "masdar"].filter((s) => v[s]);
        const target = slots[hash(key) % slots.length];
        const opts = [v[target], ...["past", "pres", "imp", "masdar"].filter((s) => s !== target && v[s]).map((s) => s === "past" ? A.dropParens(v.past) : first(v[s]))];
        if (new Set(opts.map(A.strict)).size === 4) {
          Q.push(Object.assign({}, base, { id: `vt:${key}`, skill: "verbs", topic: "Verb tables", type: "mcq", keep: true,
            prompt: `Which of these is the ${LABEL[target]} of this verb (${w.en})?`, ar: past, options: [first(opts[0]), ...opts.slice(1)] }));
        }
        slots.forEach((s) => {
          Q.push(Object.assign({}, base, { id: `t${s}:${key}`, skill: "verbs", topic: "Verb tables (written)", type: "typed",
            prompt: `Write the ${LABEL[s]} of this verb (${w.en}).`, ar: past, accept: [v[s]] }));
        });
        [["fa", "active participle (اِسْمُ الْفَاعِلِ — the doer)"], ["maf", "passive participle (اِسْمُ الْمَفْعُولِ — the thing done to)"]].forEach(([k, lab]) => {
          if (!v[k]) return;
          const others = ["fa", "maf", "masdar", "pres", "imp"].filter((s) => s !== k && v[s]).map((s) => first(v[s]));
          const o = pick(others, 3, (c, ch) => A.strict(c) === A.strict(v[k]) || ch.some((x) => A.strict(x) === A.strict(c)));
          if (o.length === 3) {
            Q.push(Object.assign({}, base, { id: `pt${k}:${key}`, skill: "verbs", topic: "Participles", type: "mcq", keep: true,
              prompt: `Which is the ${lab} of this verb (${w.en})?`, ar: past, options: [v[k], ...o] }));
          }
        });
      }
    });

    // matching sets: four words from the same unit
    units.forEach((u) => {
      const words = shuffle(u.vocab.filter((w) => A.strict(w.ar).split(" ").length <= 2));
      const groups = [];
      let g = [];
      for (const w of words) {
        if (g.some((x) => overlaps(x.en, w.en) || bare(x.ar) === bare(w.ar))) continue;
        g.push(w);
        if (g.length === 4) { groups.push(g); g = []; }
      }
      groups.slice(0, 6).forEach((grp) => {
        const k = grp.map((w) => A.strict(w.ar)).sort().join("|");
        Q.push({ id: `mt:${u.id}:${hash(k)}`, skill: "vocab", unit: u.id, topic: "Matching", type: "match",
          prompt: "Match each Arabic word to its meaning.", pairs: grp.map((w) => [w.ar, w.en]) });
      });
    });
    return Q;
  }

  function notesQuestions() {
    const N = BY.notes;
    if (!N) return [];
    const Q = [];
    const unit = N.unit.id;
    [["synonyms", "Synonyms", "Which word or phrase has the SAME meaning?"], ["antonyms", "Opposites", "Which word is the OPPOSITE?"]].forEach(([field, topic, prompt]) => {
      const list = N[field] || [];
      list.forEach((pair, i) => {
        const [a, b] = pair;
        const cands = shuffle(list.filter((p, j) => j !== i).map((p) => p[1]));
        const d = pick(cands, 3, (c, ch) => A.strict(c) === A.strict(b) || A.strict(c) === A.strict(a) || ch.some((x) => A.strict(x) === A.strict(c)));
        if (d.length === 3) Q.push({ id: `${field.slice(0, 3)}:${A.strict(a)}`, skill: "vocab", unit, topic, type: "mcq", keep: true,
          prompt, ar: a, options: [b, ...d], explain: `${a} ${field === "synonyms" ? "=" : "≠"} ${b}` });
      });
    });
    (N.questions || []).forEach((q) => Q.push(Object.assign({ skill: "grammar", unit, type: "mcq", prompt: q.q }, q)));
    return Q;
  }

  function fixedQuestions() {
    const Q = [];
    (BY.grammar || []).forEach((q) => Q.push(Object.assign({ skill: "grammar", unit: null, book: 1, type: "mcq", prompt: q.q }, q)));
    (BY.grammar2 || []).forEach((q) => Q.push(Object.assign({ skill: "grammar", unit: null, book: 2, type: "mcq", prompt: q.q }, q)));
    (BY.sounds || []).forEach((q) => {
      Q.push(Object.assign({ skill: "sounds", unit: null, type: "mcq", prompt: q.q }, q));
      if (q.topic === "Similar letters" || q.topic === "Harakat change meaning") {
        Q.push({ id: "ls:" + q.id, skill: "listening", unit: null, topic: "Listen: similar sounds", type: "mcq", listen: true, keep: true,
          prompt: "Listen, then choose the word you heard.", speak: q.options[0], options: q.options.slice(), explain: q.explain });
      }
    });
    (BY.translation || []).forEach((q) => Q.push({ id: q.id, skill: "translation", unit: q.unit, topic: "English → Arabic", type: "mcq",
      prompt: "Choose the correct Arabic for:", en: q.en, options: q.options, explain: q.explain, keep: q.keep }));
    (BY.ordering || []).forEach((q) => Q.push({ id: q.id, skill: "building", unit: q.unit, topic: "Word order", type: "order",
      prompt: "Put the words in the right order:", en: q.en, s: q.s, alts: q.alts || [], keep: true }));
    (BY.reading || []).forEach((p) => p.questions.forEach((q, i) => {
      const base = { id: `${p.id}:${i}`, skill: "reading", unit: p.units[0], units: p.units, topic: "Reading comprehension", passage: p.id, explain: q.explain };
      if (q.type === "tf") Q.push(Object.assign(base, { type: "tf", prompt: "True or false?", ar: q.q, options: ["صَحِيحٌ  ✓  True", "خَطَأٌ  ✗  False"], correctIndex: q.answer ? 0 : 1 }));
      else Q.push(Object.assign(base, { type: "mcq", prompt: A.isArabic(q.q) ? "Answer the question about the text:" : q.q, ar: A.isArabic(q.q) ? q.q : undefined, options: q.options }));
    }));
    return Q;
  }

  // ---------- pool ----------
  function build(settings) {
    const units = allUnits(settings);
    const pool = [...wordQuestions(units, settings), ...notesQuestions(), ...fixedQuestions()];
    const byId = new Map();
    pool.forEach((q) => { if (!byId.has(q.id)) byId.set(q.id, q); });
    const passages = new Map((BY.reading || []).map((p) => [p.id, p]));
    return { units, pool: [...byId.values()], byId, passages };
  }

  // ---------- exam selection ----------
  function inUnits(q, units, books) {
    if (q.unit == null) return q.book == null || books.includes(q.book);
    if (q.units) return q.units.some((u) => units.includes(u));
    return units.includes(q.unit);
  }

  function select(bank, cfg) {
    const units = cfg.units, skills = cfg.skills.filter((s) => BY.SKILLS[s]);
    const books = [...new Set(bank.units.filter((u) => units.includes(u.id)).map((u) => u.book))];
    let eligible = bank.pool.filter((q) => skills.includes(q.skill) && inUnits(q, units, books) && (cfg.general !== false || q.unit != null));
    if (!cfg.listening) eligible = eligible.filter((q) => !q.listen);
    const bySkill = {};
    eligible.forEach((q) => (bySkill[q.skill] = bySkill[q.skill] || []).push(q));
    const active = skills.filter((s) => bySkill[s] && bySkill[s].length);
    if (!active.length) return [];

    // quotas
    const total = cfg.count;
    const wsum = active.reduce((a, s) => a + BY.SKILLS[s].weight, 0);
    const quota = {};
    active.forEach((s) => (quota[s] = Math.max(1, Math.round((total * BY.SKILLS[s].weight) / wsum))));
    let diff = total - active.reduce((a, s) => a + quota[s], 0);
    const bigFirst = active.slice().sort((a, b) => BY.SKILLS[b].weight - BY.SKILLS[a].weight);
    for (let i = 0; diff !== 0 && i < 500; i++) {
      const s = bigFirst[i % bigFirst.length];
      if (diff > 0) { quota[s]++; diff--; } else if (quota[s] > 1) { quota[s]--; diff++; }
    }

    const chosen = {};
    const usedWords = new Set();
    active.forEach((s) => {
      const items = bySkill[s];
      let want = Math.min(quota[s], items.length);
      if (s === "reading") {
        const groups = {};
        items.forEach((q) => (groups[q.passage] = groups[q.passage] || []).push(q));
        const out = [];
        for (const pid of shuffle(Object.keys(groups))) {
          if (out.length >= want) break;
          if (out.length && out.length + groups[pid].length > want + 2) continue;
          out.push(...groups[pid]);
        }
        chosen[s] = out;
        return;
      }
      // round-robin over topics, spreading across units, one question per word
      const topics = {};
      shuffle(items).forEach((q) => (topics[q.topic] = topics[q.topic] || []).push(q));
      const keys = shuffle(Object.keys(topics));
      const unitCount = {};
      const out = [];
      let guard = 0;
      while (out.length < want && guard++ < 5000) {
        let progressed = false;
        for (const t of keys) {
          if (out.length >= want) break;
          const list = topics[t];
          if (!list.length) continue;
          list.sort((a, b) => (unitCount[a.unit] || 0) - (unitCount[b.unit] || 0));
          const idx = list.findIndex((q) => !q.wordKey || !usedWords.has(q.wordKey));
          if (idx === -1) { list.length = 0; continue; }
          const q = list.splice(idx, 1)[0];
          if (q.wordKey) usedWords.add(q.wordKey);
          unitCount[q.unit] = (unitCount[q.unit] || 0) + 1;
          out.push(q); progressed = true;
        }
        if (!progressed) break;
      }
      chosen[s] = out;
    });

    // trim overshoot (reading passages come whole)
    let count = active.reduce((a, s) => a + chosen[s].length, 0);
    while (count > total) {
      const s = active.filter((k) => k !== "reading" && chosen[k].length > 1)
        .sort((a, b) => chosen[b].length / quota[b] - chosen[a].length / quota[a])[0];
      if (!s) break;
      chosen[s].pop(); count--;
    }
    // top up if passages came out short
    const picked = new Set(active.flatMap((k) => chosen[k]));
    for (const s of bigFirst) {
      if (count >= total || s === "reading") continue;
      for (const q of shuffle(bySkill[s])) {
        if (count >= total) break;
        if (picked.has(q) || (q.wordKey && usedWords.has(q.wordKey))) continue;
        chosen[s].push(q); picked.add(q); if (q.wordKey) usedWords.add(q.wordKey); count++;
        if (chosen[s].length >= quota[s] + 2) break;
      }
    }

    if (cfg.order === "shuffle") {
      const blocks = [];
      active.forEach((s) => {
        if (s === "reading") {
          const g = {};
          chosen[s].forEach((q) => (g[q.passage] = g[q.passage] || []).push(q));
          Object.values(g).forEach((b) => blocks.push(b));
        } else chosen[s].forEach((q) => blocks.push([q]));
      });
      return shuffle(blocks).flat();
    }
    return BY.SECTION_ORDER.filter((s) => chosen[s]).flatMap((s) => (s === "reading" ? chosen[s] : shuffle(chosen[s])));
  }

  function fromIds(bank, ids, cfg) {
    let list = ids.map((id) => bank.byId.get(id)).filter(Boolean);
    if (!cfg.listening) list = list.filter((q) => !q.listen);
    return shuffle(list).slice(0, cfg.count || list.length);
  }

  // Prepare a question for display: shuffle options, work out the correct index.
  function instance(q) {
    const inst = Object.assign({}, q);
    if (q.type === "mcq") {
      const order = shuffle(q.options.map((_, i) => i));
      inst.options = order.map((i) => q.options[i]);
      inst.correctIndex = order.indexOf(0);
    } else if (q.type === "tf") {
      inst.options = q.options.slice();
    } else if (q.type === "order") {
      let toks = q.s.split(/\s+/);
      let sh = shuffle(toks);
      for (let i = 0; i < 5 && sh.join(" ") === toks.join(" "); i++) sh = shuffle(toks);
      inst.tokens = sh;
    } else if (q.type === "match") {
      inst.right = shuffle(q.pairs.map((p) => p[1]));
    }
    return inst;
  }

  function score(inst, ans) {
    if (ans == null) return 0;
    switch (inst.type) {
      case "mcq": case "tf": return ans === inst.correctIndex ? 1 : 0;
      case "typed": return BY.ar.mark(ans, inst.accept);
      case "order": {
        const got = A.strict(ans.join(" "));
        return [inst.s, ...(inst.alts || [])].some((s) => A.strict(s) === got) ? 1 : 0;
      }
      case "match": {
        let ok = 0;
        inst.pairs.forEach(([ar, en]) => { if (ans[ar] === en) ok++; });
        return ok / inst.pairs.length;
      }
    }
    return 0;
  }

  return { build, select, fromIds, instance, score, shuffle };
})();
