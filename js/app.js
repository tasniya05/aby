/*
 * The exam app: screens (home, setup, exam, results, history, settings), marking and progress.
 * Everything is stored in this browser's localStorage (keys start with "byx.").
 */
(function () {
  const A = BY.ar;

  // ================= storage =================
  const store = {
    get(k, d) { try { const v = localStorage.getItem("byx." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("byx." + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
    del(k) { try { localStorage.removeItem("byx." + k); } catch (e) { /* ignore */ } }
  };
  const DEFAULTS = { harakat: true, extras: true, voiceURI: null, rate: 0.85, book: 2, unit: 3, kbd: true };
  let settings = Object.assign({}, DEFAULTS, store.get("settings", {}));
  const saveSettings = () => store.set("settings", settings);

  let bank = BY.bank.build(settings);
  let unitMap = new Map(bank.units.map((u) => [u.id, u]));
  function rebuild() { bank = BY.bank.build(settings); unitMap = new Map(bank.units.map((u) => [u.id, u])); }

  const app = document.getElementById("app");
  let exam = null, timerId = null, view = "home";

  // ================= DOM helpers =================
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "style") el.setAttribute("style", v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.appendChild(typeof kid === "string" || typeof kid === "number" ? document.createTextNode(String(kid)) : kid);
    }
    return el;
  }
  const showH = (s, keep) => (settings.harakat || keep ? String(s) : A.strip(s));
  const startsArabic = (s) => { const m = String(s).match(/[A-Za-z؀-ۿ]/); return !!m && /[؀-ۿ]/.test(m[0]); };
  function ar(s, keep, cls) { return h("span", { class: "ar " + (cls || ""), lang: "ar", dir: "rtl" }, showH(s, keep)); }
  // Text that may be Arabic, English or mixed
  function txt(s, keep, cls) { return startsArabic(s) ? ar(s, keep, cls) : h("span", { class: cls || "", dir: "ltr" }, rich(s, true)); }
  // English text with Arabic phrases inside: wrap the Arabic runs in the Arabic font
  function rich(s, keep) {
    const parts = String(s).split(/([؀-ۿ][؀-ۿً-ٰ\s،؛؟ـ]*[؀-ۿً-ٰ]|[؀-ۿ])/);
    return parts.map((p, i) => (i % 2 ? h("span", { class: "ar", lang: "ar", style: "font-size:1.12em" }, showH(p, keep)) : p));
  }
  const icon = {
    speaker: () => svg('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    play: () => svg('<path d="M8 5v14l11-7z"/>')
  };
  function svg(inner) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "currentColor"); s.innerHTML = inner; return s;
  }
  function speakBtn(text) {
    if (!BY.speech.available()) return null;
    return h("button", { class: "speak", type: "button", title: "Listen", "aria-label": "Listen", onclick: () => say(text) }, icon.speaker());
  }
  const say = (text) => BY.speech.speak(text, { voiceURI: settings.voiceURI, rate: settings.rate });
  const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec % 60)).padStart(2, "0")}`;
  const pct = (x) => Math.round(x * 100);

  // ================= units & scope =================
  const B1 = bank.units.filter((u) => u.book === 1 && !u.notes).map((u) => u.id);
  const B2 = bank.units.filter((u) => u.book === 2 && !u.notes).map((u) => u.id);
  const NOTES = BY.notes ? BY.notes.unit.id : null;
  function unitLabel(id) {
    const u = unitMap.get(id);
    if (!u) return "";
    return u.notes ? "Class notes" : `Book ${u.book} · Unit ${u.num}`;
  }
  function scopeUnits() {
    if (settings.book === 1) return B1.filter((id) => unitMap.get(id).num <= settings.unit);
    return [...B1, ...B2.filter((id) => unitMap.get(id).num <= settings.unit), ...(NOTES ? [NOTES] : [])];
  }
  const whereLabel = () => `Book ${settings.book} · Unit ${settings.unit}`;
  const ALL_SKILLS = Object.keys(BY.SKILLS);

  // ================= navigation =================
  function go(v, arg) {
    if (v !== "exam") stopTimer();
    view = v;
    document.querySelectorAll(".topbar nav button").forEach((b) => b.classList.toggle("on", b.dataset.nav === v));
    app.innerHTML = "";
    ({ home: renderHome, setup: renderSetup, exam: renderExam, results: renderResults, history: renderHistory, settings: renderSettings }[v])(arg);
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => {
    if (view === "exam" && exam && !exam.finished && !confirm("Leave this exam? Your answers so far will be lost.")) return;
    go(b.dataset.nav);
  }));

  // ================= HOME =================
  function renderHome() {
    const hist = store.get("history", []);
    const mistakes = Object.keys(store.get("mistakes", {}));
    const avg = hist.length ? Math.round(hist.slice(-10).reduce((a, r) => a + r.pct, 0) / Math.min(10, hist.length)) : null;
    const best = hist.length ? Math.max(...hist.map((r) => r.pct)) : null;
    const listening = BY.speech.available();
    const scope = scopeUnits();
    const b2so = B2.filter((id) => unitMap.get(id).num <= (settings.book === 2 ? settings.unit : 0));

    const presets = [
      { t: "Book 2 so far", ar: "الْكِتَابُ الثَّانِي", d: settings.book === 2 ? `Units 1–${settings.unit} of Book 2 + your class notes. 40 questions, 40 min.` : "Set your position to Book 2 in Settings.",
        disabled: !b2so.length, go: () => startExam({ title: "Book 2 so far", units: [...b2so, NOTES].filter(Boolean), count: 40, minutes: 40, mode: "exam" }) },
      { t: "Book 1 review", ar: "الْكِتَابُ الْأَوَّلُ", d: "All 16 units of Book 1. 60 questions, 60 min.",
        go: () => startExam({ title: "Book 1 review", units: B1, count: 60, minutes: 60, mode: "exam" }) },
      { t: "Class notes test", ar: "دَفْتَرُ دُرُوسِي", d: "Only what's in your lesson notes: verbs, synonyms, opposites, grammar. 30 questions.",
        go: () => startExam({ title: "Class notes test", units: [NOTES], general: false, count: 30, minutes: 30, mode: "exam" }) },
      { t: "Unit test", ar: "اخْتِبَارُ الْوَحْدَةِ", d: "Pick one or more units. Instant feedback after each question.", go: () => go("setup", { kind: "unit" }) },
      { t: "Skill drill", ar: "تَدْرِيبٌ", d: "Practise one area: verbs & roots, grammar, listening, writing…", go: () => go("setup", { kind: "skill" }) },
      { t: `Review mistakes (${mistakes.length})`, ar: "الْأَخْطَاءُ", d: mistakes.length ? "Questions you got wrong before. Get one right and it leaves this list." : "Nothing here yet — wrong answers collect here.",
        disabled: !mistakes.length, go: () => startExam({ title: "Mistakes review", ids: mistakes, count: Math.min(30, mistakes.length), mode: "practice" }) },
      { t: "Custom exam", ar: "اخْتِبَارٌ مُخَصَّصٌ", d: "Choose units, skills, length, timer and mode.", go: () => go("setup", { kind: "custom" }) }
    ];

    app.append(
      h("section", { class: "hero" },
        h("div", { class: "card hero-main stack" },
          h("div", { class: "greet", lang: "ar", dir: "rtl" }, showH("أَهْلًا وَسَهْلًا", true)),
          h("div", {},
            h("div", { class: "eyebrow" }, "Full exam"),
            h("h1", {}, "Everything up to " + whereLabel()),
            h("div", { class: "meta small" }, `${settings.book === 2 ? "All of Book 1, Book 2 so far and your class notes" : "Book 1 so far"} · 60 questions · 60 minutes · ${listening ? "all 9 sections" : "8 sections (no Arabic voice for listening)"}`)),
          h("div", { class: "row" },
            h("button", { class: "btn primary big", onclick: () => startExam({ title: "Full exam", units: scope, count: 60, minutes: 60, mode: "exam" }) }, "Start the full exam"),
            h("button", { class: "btn ghost", style: "color:#fff;border-color:rgba(255,255,255,.4)", onclick: () => startExam({ title: "Full exam (practice)", units: scope, count: 60, mode: "practice" }) }, "Practice mode"))),
        h("div", { class: "card where" },
          h("div", {}, h("div", { class: "eyebrow" }, "Where you are"), h("div", { class: "big" }, whereLabel()),
            h("div", { class: "muted small" }, unitMap.get(settings.book === 1 ? settings.unit : 100 + settings.unit)?.en || ""),
            h("div", { class: "muted ar", style: "text-align:left" }, showH(unitMap.get(settings.book === 1 ? settings.unit : 100 + settings.unit)?.ar || "", true))),
          h("div", { class: "row" }, h("button", { class: "btn small", onclick: () => go("settings") }, "Change")),
          h("div", { class: "stat-row" },
            h("div", { class: "stat" }, h("b", {}, hist.length), h("span", {}, "exams taken")),
            h("div", { class: "stat" }, h("b", {}, avg == null ? "–" : avg + "%"), h("span", {}, "recent average")),
            h("div", { class: "stat" }, h("b", {}, best == null ? "–" : best + "%"), h("span", {}, "best score"))))),

      h("h2", { style: "margin:28px 0 12px" }, "More exams"),
      h("section", { class: "presets" }, presets.map((p) =>
        h("button", { class: "card preset", disabled: p.disabled || null, onclick: p.disabled ? null : p.go, style: p.disabled ? "opacity:.55;cursor:default" : null },
          h("span", { class: "ar", lang: "ar" }, showH(p.ar, true)), h("span", { class: "t" }, p.t), h("span", { class: "d" }, p.d)))),

      h("h2", { style: "margin:28px 0 4px" }, "Mastery by unit"),
      h("p", { class: "muted small", style: "margin:0 0 10px" }, "Your score across every exam, unit by unit. Click a unit to practise it."),
      h("section", { class: "card" }, masteryGroup("Book 1", B1), masteryGroup("Book 2", B2), NOTES ? masteryGroup("Class notes", [NOTES]) : null)
    );
  }

  function masteryGroup(title, ids) {
    const m = store.get("mastery", {});
    const cur = settings.book === 1 ? settings.unit : 100 + settings.unit;
    return h("div", { class: "mastery-group" },
      h("div", { class: "eyebrow" }, title),
      h("div", { class: "tiles" }, ids.map((id) => {
        const u = unitMap.get(id), s = m[id];
        const p = s && s.t ? s.c / s.t : null;
        const lvl = p == null ? 0 : p < 0.6 ? 1 : p < 0.8 ? 2 : 3;
        return h("button", { class: `tile lvl-${lvl}${id === cur ? " current" : ""}`, title: `${u.en} — ${u.ar}`,
          onclick: () => startExam({ title: `${unitLabel(id)}: ${u.en}`, units: [id], general: false, count: 20, mode: "practice" }) },
          h("span", { class: "n" }, u.notes ? "Notes" : "U" + u.num),
          h("span", { class: "p" }, p == null ? "—" : pct(p) + "%"),
          h("span", { class: "bar", style: `width:${p == null ? 0 : pct(p)}%` }));
      })));
  }

  // ================= SETUP =================
  function renderSetup(arg) {
    const kind = (arg && arg.kind) || "custom";
    const st = {
      units: new Set(kind === "unit" ? [settings.book === 1 ? settings.unit : 100 + settings.unit] : scopeUnits()),
      skills: new Set(kind === "skill" ? ["verbs"] : ALL_SKILLS.filter((s) => s !== "listening" || BY.speech.available())),
      count: kind === "custom" ? 40 : 20,
      mode: kind === "custom" ? "exam" : "practice",
      minutes: kind === "custom" ? 40 : 0,
      order: kind === "custom" ? "sections" : "shuffle"
    };
    const title = { unit: "Unit test", skill: "Skill drill", custom: "Custom exam" }[kind];
    const avail = h("span", { class: "muted small" });
    const updateAvail = () => {
      const n = BY.bank.select(bank, { units: [...st.units], skills: [...st.skills], count: 9999, listening: BY.speech.available() }).length;
      avail.textContent = n ? `${n.toLocaleString()} questions available` : "No questions match — pick more units or skills.";
    };

    function seg(options, get, set) {
      const box = h("div", { class: "seg" });
      const draw = () => { box.innerHTML = ""; options.forEach(([v, label]) => box.appendChild(h("button", { type: "button", class: get() === v ? "on" : "", onclick: () => { set(v); draw(); } }, label))); };
      draw();
      return box;
    }
    function unitGroup(title, ids) {
      const boxes = [];
      const list = h("div", { class: "unit-list" }, ids.map((id) => {
        const u = unitMap.get(id);
        const cb = h("input", { type: "checkbox", checked: st.units.has(id) || null, onchange: (e) => { e.target.checked ? st.units.add(id) : st.units.delete(id); updateAvail(); } });
        boxes.push([cb, id]);
        return h("label", { class: "check" }, cb, h("span", {}, u.notes ? "Class notes" : `${u.num}. ${u.en}`));
      }));
      const all = (on) => { boxes.forEach(([cb, id]) => { cb.checked = on; on ? st.units.add(id) : st.units.delete(id); }); updateAvail(); };
      return h("div", { class: "unit-group" },
        h("header", {}, h("h3", {}, title), h("span", { class: "spacer" }),
          h("button", { class: "btn small ghost", type: "button", onclick: () => all(true) }, "All"),
          h("button", { class: "btn small ghost", type: "button", onclick: () => all(false) }, "None")), list);
    }

    app.append(h("div", { class: "stack" },
      h("div", {}, h("div", { class: "eyebrow" }, "Set up"), h("h1", {}, title)),
      h("div", { class: "card stack" },
        h("h2", {}, "Units"),
        unitGroup("Book 1", B1), unitGroup("Book 2", B2), NOTES ? unitGroup("Your class notes", [NOTES]) : null),
      h("div", { class: "card" },
        h("h2", { style: "margin-bottom:8px" }, "Skills"),
        h("div", { class: "unit-list" }, ALL_SKILLS.map((s) => {
          const disabled = s === "listening" && !BY.speech.available();
          return h("label", { class: "check", title: disabled ? "No Arabic voice found in this browser" : null },
            h("input", { type: "checkbox", disabled: disabled || null, checked: st.skills.has(s) || null, onchange: (e) => { e.target.checked ? st.skills.add(s) : st.skills.delete(s); updateAvail(); } }),
            h("span", {}, BY.SKILLS[s].label), h("span", { class: "ar" }, showH(BY.SKILLS[s].ar, true)));
        }))),
      h("div", { class: "card" },
        h("div", { class: "field" }, h("b", {}, "Questions"), seg([[10, "10"], [20, "20"], [30, "30"], [40, "40"], [60, "60"], [100, "100"]], () => st.count, (v) => (st.count = v))),
        h("div", { class: "field" }, h("b", {}, "Mode"), seg([["exam", "Exam — marks at the end"], ["practice", "Practice — feedback each time"]], () => st.mode, (v) => (st.mode = v))),
        h("div", { class: "field" }, h("b", {}, "Timer"), seg([[0, "Off"], [-1, "1 min per question"], [20, "20 min"], [45, "45 min"], [60, "60 min"]], () => st.minutes, (v) => (st.minutes = v))),
        h("div", { class: "field" }, h("b", {}, "Order"), seg([["sections", "By section"], ["shuffle", "Mixed"]], () => st.order, (v) => (st.order = v)))),
      h("div", { class: "row" }, avail, h("span", { class: "spacer" }),
        h("button", { class: "btn", onclick: () => go("home") }, "Cancel"),
        h("button", { class: "btn primary big", onclick: () => {
          if (!st.units.size || !st.skills.size) return alert("Choose at least one unit and one skill.");
          startExam({ title, units: [...st.units], skills: [...st.skills], count: st.count, mode: st.mode,
            minutes: st.minutes === -1 ? st.count : st.minutes, order: st.order, general: true });
        } }, "Start"))
    ));
    updateAvail();
  }

  // ================= EXAM =================
  function startExam(cfg) {
    const c = Object.assign({ skills: ALL_SKILLS, order: "sections", listening: BY.speech.available() }, cfg);
    const list = c.ids ? BY.bank.fromIds(bank, c.ids, c) : BY.bank.select(bank, c);
    if (!list.length) return alert("No questions matched those choices.");
    exam = {
      title: c.title, cfg: c, mode: c.mode || "exam", qs: list.map(BY.bank.instance),
      answers: list.map(() => null), flags: list.map(() => false), checked: list.map(() => false), scores: list.map(() => null),
      idx: 0, start: Date.now(), limit: c.minutes ? c.minutes * 60 : 0, finished: false, showKbd: settings.kbd
    };
    go("exam");
    startTimer();
  }

  function startTimer() {
    stopTimer();
    if (!exam || !exam.limit) return;
    timerId = setInterval(() => {
      const left = exam.limit - Math.floor((Date.now() - exam.start) / 1000);
      const el = document.getElementById("timer");
      if (el) { el.textContent = fmtTime(left); el.classList.toggle("low", left <= 60); }
      if (left <= 0) { stopTimer(); alert("Time's up! Let's see your results."); finishExam(); }
    }, 1000);
  }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

  const answered = (i) => {
    const a = exam.answers[i], q = exam.qs[i];
    if (a == null) return false;
    if (q.type === "typed") return !!A.strict(a);
    if (q.type === "order") return a.length > 0;
    if (q.type === "match") return Object.keys(a).length > 0;
    return true;
  };
  const locked = (i) => exam.mode === "practice" && exam.checked[i];
  const scoreOf = (i) => BY.bank.score(exam.qs[i], exam.qs[i].type === "order" && exam.answers[i] ? exam.answers[i].map((t) => exam.qs[i].tokens[t]) : exam.answers[i]);

  function renderExam() {
    if (!exam) return go("home");
    const i = exam.idx, q = exam.qs[i], n = exam.qs.length;
    // redraw in place; keep the scroll position while working on the same question
    const sameQ = exam.lastIdx === i, y = window.scrollY;
    exam.lastIdx = i;
    app.innerHTML = "";
    requestAnimationFrame(() => window.scrollTo(0, sameQ ? y : 0));
    const isLocked = locked(i);
    const prev = exam.qs[i - 1];
    const newSection = !prev || prev.skill !== q.skill;

    const top = h("div", { class: "exam-top" },
      h("div", {}, h("div", { class: "eyebrow" }, exam.title), h("b", {}, `Question ${i + 1} of ${n}`)),
      h("div", { class: "progress" }, h("div", { style: `width:${((i + 1) / n) * 100}%` })),
      exam.limit ? h("span", { id: "timer", class: "timer" }, fmtTime(exam.limit - Math.floor((Date.now() - exam.start) / 1000))) : null,
      h("button", { class: "btn small", onclick: () => { if (confirm(`Finish now? ${exam.qs.filter((_, k) => !answered(k)).length} question(s) unanswered.`)) finishExam(); } }, "Finish"));

    const label = h("div", { class: "section-label" },
      h("span", { class: "chip primary" }, BY.SKILLS[q.skill].label),
      h("span", { class: "sec-ar" }, showH(BY.SKILLS[q.skill].ar, true)),
      q.unit != null ? h("span", { class: "chip" }, unitLabel(q.unit)) : null,
      h("span", { class: "chip" }, q.topic),
      q.src === "deck" ? h("span", { class: "chip accent", title: "From your Anki deck" }, "your deck") : q.src === "notes" || q.unit === NOTES ? h("span", { class: "chip accent" }, "class notes") : null,
      newSection && exam.cfg.order !== "shuffle" ? h("span", { class: "muted small" }, "· new section") : null);

    const passage = q.passage ? (() => {
      const p = bank.passages.get(q.passage);
      return h("div", { class: "card passage" }, h("h3", { lang: "ar", dir: "rtl" }, showH(p.title, false)),
        h("p", { lang: "ar", dir: "rtl" }, showH(p.text, false)),
        BY.speech.available() ? h("div", { class: "row", style: "justify-content:center;margin-top:6px" }, h("button", { class: "btn small", onclick: () => say(p.text) }, icon.speaker(), "Listen to the text")) : null);
    })() : null;

    const card = h("div", { class: "card" });
    card.append(h("div", { class: "q-prompt" }, rich(q.prompt, true)));
    if (q.en) card.append(h("div", { class: "q-en" }, `"${q.en}"`));
    if (q.listen) {
      card.append(h("div", { class: "listen-box" },
        h("button", { class: "play", "aria-label": "Play", onclick: () => say(q.speak) }, icon.play()),
        h("div", { class: "row" },
          h("button", { class: "btn small", onclick: () => BY.speech.speak(q.speak, { voiceURI: settings.voiceURI, rate: 0.6 }) }, "Slower"),
          isLocked ? ar(q.speak, true, "q-ar") : null)));
    } else if (q.ar) {
      const long = A.strip(q.ar).length > 34;
      card.append(h("div", { class: "q-ar" + (long ? " long" : ""), lang: "ar", dir: "rtl" }, showH(q.ar, q.keep), q.skill === "vocab" || q.skill === "verbs" ? speakBtn(q.ar) : null));
    }
    card.append(answerArea(q, i, isLocked));
    if (isLocked) card.append(feedback(q, exam.scores[i], exam.answers[i]));

    const nav = h("div", { class: "exam-nav" },
      h("button", { class: "btn", disabled: i === 0 || null, onclick: () => move(-1) }, "← Previous"),
      h("button", { class: "btn flag" + (exam.flags[i] ? " on" : ""), title: "Mark to come back to (F)", onclick: () => { exam.flags[i] = !exam.flags[i]; renderExam(); } }, exam.flags[i] ? "★ Flagged" : "☆ Flag"),
      h("span", { class: "spacer" }),
      primaryButton(i, isLocked));

    const grid = exam.mode === "exam" ? h("div", { class: "navgrid", "aria-label": "Jump to question" }, exam.qs.map((_, k) =>
      h("button", { class: [answered(k) ? "done" : "", exam.flags[k] ? "flagged" : "", k === i ? "cur" : ""].join(" "), onclick: () => { exam.idx = k; renderExam(); } }, k + 1))) : null;

    app.append(...[top, label, passage, card, nav, grid].filter(Boolean));
    if (q.listen && !exam.answers[i] && !isLocked && !exam.played?.[i]) { (exam.played = exam.played || {})[i] = true; setTimeout(() => say(q.speak), 250); }
    const inp = app.querySelector(".typed input");
    if (inp && !isLocked) inp.focus();
  }

  function primaryButton(i, isLocked) {
    const last = i === exam.qs.length - 1;
    if (exam.mode === "practice" && !isLocked) {
      return h("button", { class: "btn primary", id: "primary", disabled: !answered(i) || null, onclick: () => check(i) }, "Check");
    }
    if (last) return h("button", { class: "btn primary", id: "primary", onclick: () => {
      const left = exam.qs.filter((_, k) => !answered(k)).length;
      if (left && exam.mode === "exam" && !confirm(`${left} question(s) unanswered. Finish anyway?`)) return;
      finishExam();
    } }, "Finish & see results");
    return h("button", { class: "btn primary", id: "primary", onclick: () => move(1) }, "Next →");
  }

  function move(d) {
    const k = exam.idx + d;
    if (k < 0 || k >= exam.qs.length) return;
    exam.idx = k;
    renderExam();
  }

  function check(i) {
    if (!answered(i)) return;
    exam.scores[i] = scoreOf(i);
    exam.checked[i] = true;
    renderExam();
  }

  function setAnswer(i, a, rerender) {
    exam.answers[i] = a;
    if (rerender) renderExam();
    else {
      const p = document.getElementById("primary");
      if (p && exam.mode === "practice" && !locked(i)) p.disabled = !answered(i);
      const cell = app.querySelectorAll(".navgrid button")[i];
      if (cell) cell.classList.toggle("done", answered(i));
    }
  }

  // ----- answer areas -----
  function answerArea(q, i, isLocked) {
    const a = exam.answers[i];
    if (q.type === "mcq" || q.type === "tf") {
      const arabic = q.options.some(startsArabic);
      const box = h("div", { class: "options" + (!arabic && q.options.every((o) => String(o).length < 28) ? " two" : "") });
      q.options.forEach((o, k) => {
        let cls = "opt";
        if (isLocked) { if (k === q.correctIndex) cls += " right"; else if (k === a) cls += " wrong"; }
        else if (k === a) cls += " sel";
        box.appendChild(h("button", { class: cls, disabled: isLocked || null, onclick: () => setAnswer(i, k, true) },
          h("span", { class: "key" }, k + 1), txt(o, q.keep, startsArabic(o) ? "txt ar" : "txt")));
      });
      return box;
    }
    if (q.type === "typed") {
      const input = h("input", { type: "text", lang: "ar", dir: "rtl", autocomplete: "off", spellcheck: "false", value: a || "", disabled: isLocked || null,
        placeholder: "اُكْتُبْ هُنَا", oninput: (e) => setAnswer(i, e.target.value, false),
        onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); enter(); } } });
      const wrap = h("div", { class: "typed" }, input,
        h("div", { class: "row hint" },
          h("span", { class: "muted small" }, "Harakat are optional. Use the keyboard below, or an Arabic keyboard on your Mac (System Settings → Keyboard → Input Sources)."),
          h("span", { class: "spacer" }),
          !isLocked ? h("button", { class: "btn small ghost", type: "button", onclick: () => { exam.showKbd = !exam.showKbd; settings.kbd = exam.showKbd; saveSettings(); renderExam(); } }, exam.showKbd ? "Hide keyboard" : "Show keyboard") : null));
      if (exam.showKbd && !isLocked) wrap.appendChild(BY.keyboard(input));
      return wrap;
    }
    if (q.type === "order") {
      const picked = a || [];
      const line = h("div", { class: "order-line", dir: "rtl" }, picked.map((t, k) =>
        h("button", { class: "wordchip", disabled: isLocked || null, onclick: () => { const c = picked.slice(); c.splice(k, 1); setAnswer(i, c, true); } }, showH(q.tokens[t], true))));
      const bankEl = h("div", { class: "order-bank", dir: "rtl" }, q.tokens.map((t, k) =>
        h("button", { class: "wordchip" + (picked.includes(k) ? " used" : ""), disabled: isLocked || null, onclick: () => setAnswer(i, [...picked, k], true) }, showH(t, true))));
      return h("div", {}, line, isLocked ? null : bankEl,
        !isLocked && picked.length ? h("div", { class: "row", style: "justify-content:center;margin-top:8px" }, h("button", { class: "btn small ghost", onclick: () => setAnswer(i, [], true) }, "Start again")) : null);
    }
    if (q.type === "match") {
      const m = a || {};
      exam.sel = exam.sel || {};
      const sel = exam.sel[i] || null;
      const colors = ["#0f6b5f", "#b9852a", "#7b4fa6", "#2f6fb0"];
      const arKeys = q.pairs.map((p) => p[0]);
      const tagFor = (ark) => { const k = arKeys.indexOf(ark); return h("span", { class: "tag", style: `background:${colors[k]}` }, k + 1); };
      const left = h("div", { class: "col" }, arKeys.map((ark) => {
        let cls = "mitem ar";
        if (isLocked) cls += m[ark] === q.pairs.find((p) => p[0] === ark)[1] ? " right" : " wrong";
        else if (sel === ark) cls += " sel";
        return h("button", { class: cls, lang: "ar", dir: "rtl", disabled: isLocked || null, onclick: () => { exam.sel[i] = sel === ark ? null : ark; renderExam(); } },
          m[ark] ? tagFor(ark) : null, showH(ark, false));
      }));
      const right = h("div", { class: "col" }, q.right.map((en) => {
        const owner = arKeys.find((k) => m[k] === en);
        return h("button", { class: "mitem", disabled: isLocked || null, onclick: () => {
          const c = Object.assign({}, m);
          if (owner) delete c[owner];
          if (sel && owner !== sel) c[sel] = en;
          exam.sel[i] = null;
          setAnswer(i, c, true);
        } }, owner ? tagFor(owner) : null, en);
      }));
      return h("div", {}, h("p", { class: "muted small", style: "margin:12px 0 0" }, "Click an Arabic word, then its meaning. Click a meaning again to undo."), h("div", { class: "match" }, left, right));
    }
    return h("div", {});
  }

  // ----- feedback & explanations -----
  function correctNode(q) {
    if (q.type === "mcq" || q.type === "tf") return txt(q.options[q.correctIndex], true);
    if (q.type === "typed") return ar(A.variants(q.accept[0]).filter((v) => !/^ال/.test(A.strip(v)) || /^ال/.test(A.strip(q.accept[0]))).slice(0, 3).join("  /  ") || q.accept[0], true);
    if (q.type === "order") return ar(q.s, true);
    if (q.type === "match") return h("span", {}, q.pairs.map(([x, y], k) => [k ? " · " : "", ar(x, true), " = " + y]));
    return "";
  }
  function yourNode(q, a) {
    if (a == null) return h("i", { class: "muted" }, "no answer");
    if (q.type === "mcq" || q.type === "tf") return txt(q.options[a], true);
    if (q.type === "typed") return A.strict(a) ? ar(a, true) : h("i", { class: "muted" }, "no answer");
    if (q.type === "order") return a.length ? ar(a.map((t) => q.tokens[t]).join(" "), true) : h("i", { class: "muted" }, "no answer");
    if (q.type === "match") return h("span", {}, Object.entries(a).map(([x, y], k) => [k ? " · " : "", ar(x, true), " = " + y]));
    return "";
  }
  function wordCard(w) {
    if (!w) return null;
    const v = w.verb;
    const cell = (label, val) => (val ? h("div", {}, h("small", {}, label), ar(String(val).split(" , ")[0], true)) : null);
    return h("div", { class: "wordcard" },
      h("div", { class: "wc-head" }, ar(w.ar, true), h("span", {}, "— " + w.en),
        h("span", { class: "chip" }, unitLabel(w.unit)),
        w.src === "deck" ? h("span", { class: "chip accent" }, "your deck") : w.src === "notes" ? h("span", { class: "chip accent" }, "class notes") : h("span", { class: "chip" }, "extra word")),
      w.pl ? h("div", { class: "small" }, "Plural: ", ar(w.pl, true)) : null,
      w.root ? h("div", { class: "small" }, "Root: ", ar(w.root, true)) : null,
      v ? h("div", { class: "vtable" }, cell("past", A.dropParens(v.past)), cell("present", v.pres), cell("command", v.imp), cell("maṣdar", v.masdar),
        v.form && BY.FORMS[v.form] ? h("div", {}, h("small", {}, "form"), h("span", { dir: "ltr" }, h("b", {}, "Form " + v.form), " · ", ar(BY.FORMS[v.form], true))) : null,
        cell("doer (فاعل)", v.fa), cell("done-to (مفعول)", v.maf)) : null);
  }
  function feedback(q, s, a) {
    const kind = s >= 1 ? "ok" : s > 0 ? "half" : "no";
    const verdict = {
      ok: [h("span", { class: "ar", lang: "ar" }, "أَحْسَنْتِ!"), " Correct."],
      half: [q.type === "typed" ? "Almost — check the spelling (hamza, ة / ه, ى / ي, alif)." : `Partly right (${pct(s)}%).`],
      no: [h("span", { class: "ar", lang: "ar" }, "لِلْأَسَفِ"), " Not quite."]
    }[kind];
    return h("div", { class: "feedback " + kind, role: "status" },
      h("div", { class: "verdict" }, verdict),
      kind !== "ok" ? h("div", { class: "answer" }, h("span", { class: "muted" }, "Correct answer: "), correctNode(q)) : null,
      q.explain ? h("div", { class: "explain" }, rich(q.explain, true)) : null,
      wordCard(q.word));
  }

  // ----- keyboard shortcuts -----
  function enter() {
    if (view !== "exam" || !exam) return;
    const i = exam.idx;
    if (exam.mode === "practice" && !locked(i)) { if (answered(i)) check(i); }
    else if (i < exam.qs.length - 1) move(1);
    else document.getElementById("primary")?.click();
  }
  document.addEventListener("keydown", (e) => {
    if (view !== "exam" || !exam || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.tagName === "INPUT") return;
    const q = exam.qs[exam.idx];
    if (/^[1-4]$/.test(e.key) && (q.type === "mcq" || q.type === "tf") && !locked(exam.idx)) {
      const k = +e.key - 1;
      if (k < q.options.length) setAnswer(exam.idx, k, true);
    } else if (e.key === "Enter") { e.preventDefault(); enter(); }
    else if (e.key === "ArrowRight") move(1);
    else if (e.key === "ArrowLeft") move(-1);
    else if (e.key.toLowerCase() === "f") { exam.flags[exam.idx] = !exam.flags[exam.idx]; renderExam(); }
    else if (e.key === " " && q.listen) { e.preventDefault(); say(q.speak); }
  });

  // ================= FINISH & RESULTS =================
  function finishExam() {
    stopTimer();
    if (!exam || exam.finished) return;
    exam.finished = true;
    exam.end = Date.now();
    exam.qs.forEach((_, i) => { exam.scores[i] = scoreOf(i); });

    const sum = summarize(exam);
    exam.summary = sum;

    // history
    const hist = store.get("history", []);
    hist.push({ date: new Date().toISOString(), title: exam.title, pct: pct(sum.ratio), got: +sum.got.toFixed(1), n: sum.n, secs: Math.round((exam.end - exam.start) / 1000), mode: exam.mode });
    store.set("history", hist.slice(-200));
    // mistakes: wrong → added, right → removed
    const mis = store.get("mistakes", {});
    exam.qs.forEach((q, i) => {
      if (exam.scores[i] >= 1) delete mis[q.id];
      else mis[q.id] = { n: ((mis[q.id] && mis[q.id].n) || 0) + 1, t: Date.now() };
    });
    store.set("mistakes", mis);
    // mastery by unit (unit-less grammar counts towards nothing)
    const mas = store.get("mastery", {});
    exam.qs.forEach((q, i) => {
      if (q.unit == null) return;
      const m = (mas[q.unit] = mas[q.unit] || { c: 0, t: 0 });
      m.c += exam.scores[i]; m.t += 1;
    });
    store.set("mastery", mas);
    go("results");
  }

  function summarize(ex) {
    const add = (o, k, s) => { (o[k] = o[k] || { c: 0, t: 0 }).c += s; o[k].t += 1; };
    const bySkill = {}, byUnit = {}, byTopic = {};
    let got = 0;
    ex.qs.forEach((q, i) => {
      const s = ex.scores[i] || 0;
      got += s;
      add(bySkill, q.skill, s);
      if (q.unit != null) add(byUnit, q.unit, s);
      add(byTopic, `${BY.SKILLS[q.skill].label} — ${q.topic}`, s);
    });
    return { got, n: ex.qs.length, ratio: got / ex.qs.length, bySkill, byUnit, byTopic };
  }

  function grade(p) {
    if (p >= 0.9) return ["مُمْتَازٌ", "Excellent"];
    if (p >= 0.8) return ["جَيِّدٌ جِدًّا", "Very good"];
    if (p >= 0.7) return ["جَيِّدٌ", "Good"];
    if (p >= 0.6) return ["مَقْبُولٌ", "Pass"];
    return ["يَحْتَاجُ إِلَى مُرَاجَعَةٍ", "Needs more review"];
  }
  const barColor = (p) => (p >= 0.8 ? "var(--good)" : p >= 0.6 ? "var(--warn)" : "var(--bad)");
  function bar(label, s) {
    const p = s.c / s.t;
    return h("div", { class: "barrow" }, h("span", {}, label),
      h("div", { class: "track" }, h("div", { class: "fill", style: `width:${pct(p)}%;background:${barColor(p)}` })),
      h("span", { class: "pct" }, pct(p) + "%"));
  }

  function renderResults() {
    if (!exam || !exam.summary) return go("home");
    const s = exam.summary, p = s.ratio, [gAr, gEn] = grade(p);
    const secs = Math.round((exam.end - exam.start) / 1000);
    const C = 2 * Math.PI * 62;
    const ring = h("div", {});
    ring.innerHTML = `<svg class="ring" viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="62"/><circle class="fg" cx="75" cy="75" r="62" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - p)}"/><text x="75" y="86" text-anchor="middle">${pct(p)}%</text></svg>`;

    const weak = Object.entries(s.byTopic).filter(([, v]) => v.t >= 2 && v.c / v.t < 0.7).sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t).slice(0, 6);
    const wrongIdx = exam.qs.map((_, i) => i).filter((i) => exam.scores[i] < 1);

    let filter = wrongIdx.length ? "wrong" : "all";
    const list = h("div", {});
    const drawList = () => {
      list.innerHTML = "";
      const idx = exam.qs.map((_, i) => i).filter((i) => filter === "all" || (filter === "wrong" ? exam.scores[i] < 1 : exam.flags[i]));
      if (!idx.length) list.appendChild(h("div", { class: "empty" }, filter === "wrong" ? "No mistakes — well done!" : "Nothing here."));
      idx.forEach((i) => {
        const q = exam.qs[i], sc = exam.scores[i];
        const mk = sc >= 1 ? ["ok", "✓"] : sc > 0 ? ["half", "½"] : ["no", "✗"];
        list.appendChild(h("div", { class: "review-item" },
          h("div", { class: "ri-head" }, h("span", { class: "mark " + mk[0] }, mk[1]), h("b", {}, `Q${i + 1}`),
            h("span", { class: "chip" }, BY.SKILLS[q.skill].label), q.unit != null ? h("span", { class: "chip" }, unitLabel(q.unit)) : null,
            h("span", { class: "muted small" }, q.topic)),
          h("div", {}, rich(q.prompt, true), q.en ? ` "${q.en}"` : ""),
          q.ar ? h("div", {}, ar(q.ar, true)) : q.listen ? h("div", {}, "Audio: ", ar(q.speak, true)) : null,
          h("div", { class: "small" }, h("span", { class: "muted" }, "Your answer: "), yourNode(q, exam.answers[i])),
          sc < 1 ? h("div", { class: "small" }, h("span", { class: "muted" }, "Correct: "), correctNode(q)) : null,
          q.explain ? h("div", { class: "small" }, rich(q.explain, true)) : null,
          sc < 1 ? wordCard(q.word) : null));
      });
    };
    const tabs = h("div", { class: "seg no-print" });
    const drawTabs = () => {
      tabs.innerHTML = "";
      [["wrong", `Mistakes (${wrongIdx.length})`], ["flagged", `Flagged (${exam.flags.filter(Boolean).length})`], ["all", `All (${exam.qs.length})`]].forEach(([k, l]) =>
        tabs.appendChild(h("button", { class: filter === k ? "on" : "", onclick: () => { filter = k; drawTabs(); drawList(); } }, l)));
    };
    drawTabs(); drawList();

    app.append(h("div", { class: "stack" },
      h("div", { class: "card result-hero" }, ring,
        h("div", { class: "stack" },
          h("div", { class: "eyebrow" }, exam.title),
          h("div", { class: "grade-ar", lang: "ar", dir: "rtl", style: "text-align:left" }, gAr),
          h("h1", {}, gEn),
          h("div", { class: "muted" }, `${+s.got.toFixed(1)} / ${s.n} marks · ${fmtTime(secs)} · ${exam.mode === "exam" ? "exam mode" : "practice mode"}`),
          h("div", { class: "row no-print" },
            wrongIdx.length ? h("button", { class: "btn primary", onclick: () => startExam({ title: "Retry my mistakes", ids: wrongIdx.map((i) => exam.qs[i].id), count: wrongIdx.length, mode: "practice" }) }, `Retry the ${wrongIdx.length} I got wrong`) : null,
            h("button", { class: "btn", onclick: () => startExam(Object.assign({}, exam.cfg)) }, "New exam, same settings"),
            h("button", { class: "btn ghost", onclick: () => window.print() }, "Print")))),
      h("div", { class: "grid2" },
        h("div", { class: "card stack" }, h("h2", {}, "By skill"),
          h("div", { class: "bars" }, BY.SECTION_ORDER.filter((k) => s.bySkill[k]).map((k) => bar(BY.SKILLS[k].label, s.bySkill[k])))),
        h("div", { class: "card stack" }, h("h2", {}, "By unit"),
          Object.keys(s.byUnit).length ? h("div", { class: "bars" }, Object.keys(s.byUnit).map(Number).sort((a, b) => (a === NOTES ? 999 : a) - (b === NOTES ? 999 : b)).map((u) => bar(u === NOTES ? "Class notes" : `${unitLabel(u)} · ${unitMap.get(u).en}`, s.byUnit[u])))
            : h("div", { class: "muted" }, "This exam had no unit-specific questions."))),
      weak.length ? h("div", { class: "card" }, h("h2", {}, "Focus on next"),
        h("ul", { class: "weak" }, weak.map(([t, v]) => h("li", {}, h("b", {}, t), h("span", { class: "muted" }, ` — ${pct(v.c / v.t)}% (${+v.c.toFixed(1)}/${v.t})`))))) : null,
      h("div", { class: "card" }, h("div", { class: "row", style: "margin-bottom:6px" }, h("h2", {}, "Review"), h("span", { class: "spacer" }), tabs), list)
    ));
  }

  // ================= HISTORY =================
  function renderHistory() {
    const hist = store.get("history", []).slice().reverse();
    app.append(h("div", { class: "stack" },
      h("div", { class: "row" }, h("h1", {}, "Results"), h("span", { class: "spacer" }),
        hist.length ? h("button", { class: "btn danger small", onclick: () => { if (confirm("Delete all saved results? This can't be undone.")) { store.del("history"); go("history"); } } }, "Clear results") : null),
      hist.length ? h("div", { class: "card" }, h("table", { class: "hist" },
        h("thead", {}, h("tr", {}, ["Date", "Exam", "Score", "Marks", "Time"].map((t) => h("th", {}, t)))),
        h("tbody", {}, hist.map((r) => h("tr", {},
          h("td", {}, new Date(r.date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })),
          h("td", {}, r.title, r.mode === "practice" ? h("span", { class: "muted small" }, " (practice)") : null),
          h("td", {}, h("b", { style: `color:${barColor(r.pct / 100)}` }, r.pct + "%")),
          h("td", {}, `${r.got}/${r.n}`),
          h("td", {}, fmtTime(r.secs)))))))
        : h("div", { class: "card empty" }, "No results yet. Take an exam from the home page.")
    ));
  }

  // ================= SETTINGS =================
  function renderSettings() {
    const voices = BY.speech.voices();
    const unitSel = h("select", { onchange: (e) => { settings.unit = +e.target.value; saveSettings(); } });
    const fillUnits = () => {
      unitSel.innerHTML = "";
      const ids = settings.book === 1 ? B1 : B2;
      ids.forEach((id) => { const u = unitMap.get(id); unitSel.appendChild(h("option", { value: u.num, selected: u.num === settings.unit || null }, `Unit ${u.num} — ${u.en}`)); });
    };
    fillUnits();
    const counts = { words: bank.units.reduce((a, u) => a + u.vocab.length, 0), q: bank.pool.length };
    app.append(h("div", { class: "stack" },
      h("h1", {}, "Settings"),
      h("div", { class: "card" },
        h("div", { class: "field" }, h("b", {}, "Where you are"),
          h("div", { class: "row" },
            h("select", { onchange: (e) => { settings.book = +e.target.value; settings.unit = 1; saveSettings(); fillUnits(); } },
              h("option", { value: 1, selected: settings.book === 1 || null }, "Book 1"), h("option", { value: 2, selected: settings.book === 2 || null }, "Book 2")),
            unitSel,
            h("span", { class: "muted small" }, "The full exam covers everything up to here."))),
        h("div", { class: "field" }, h("b", {}, "Harakat"),
          h("label", { class: "check" }, h("input", { type: "checkbox", checked: settings.harakat || null, onchange: (e) => { settings.harakat = e.target.checked; saveSettings(); } }),
            "Show harakat (vowel marks). Turn off for a harder test — questions that depend on harakat still show them.")),
        h("div", { class: "field" }, h("b", {}, "Extra words"),
          h("label", { class: "check" }, h("input", { type: "checkbox", checked: settings.extras || null, onchange: (e) => { settings.extras = e.target.checked; saveSettings(); rebuild(); } }),
            "Include extra Book 1 theme words (days, colours, numbers…) that aren't in your Anki deck.")),
        h("div", { class: "field" }, h("b", {}, "Arabic voice"),
          voices.length ? h("div", { class: "row" },
            h("select", { onchange: (e) => { settings.voiceURI = e.target.value; saveSettings(); } },
              voices.map((v) => h("option", { value: v.voiceURI, selected: v.voiceURI === settings.voiceURI || null }, `${v.name} (${v.lang})`))),
            h("label", { class: "small muted" }, "Speed ", h("input", { type: "range", min: "0.5", max: "1.2", step: "0.05", value: settings.rate, oninput: (e) => { settings.rate = +e.target.value; saveSettings(); } })),
            h("button", { class: "btn small", onclick: () => say("السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكِ؟") }, icon.speaker(), "Test"))
            : h("div", { class: "notice" }, "No Arabic voice found in this browser, so listening questions are switched off. On a Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → add an Arabic voice (e.g. Majed), then reload this page."))),
      h("div", { class: "card stack" },
        h("h2", {}, "Your progress"),
        h("div", { class: "row" },
          h("button", { class: "btn danger", onclick: () => { if (confirm("Clear your mistakes list?")) { store.del("mistakes"); alert("Mistakes cleared."); } } }, "Clear mistakes list"),
          h("button", { class: "btn danger", onclick: () => { if (confirm("Reset unit mastery scores?")) { store.del("mastery"); alert("Mastery reset."); } } }, "Reset mastery"))),
      h("div", { class: "card small muted" },
        `Question bank: ${counts.q.toLocaleString()} questions from ${counts.words.toLocaleString()} words (Book 1 + Book 2 from your Anki decks, plus your class notes), ${BY.grammar.length + BY.grammar2.length + BY.notes.questions.length} grammar questions, ${BY.reading.length} reading passages. Progress is saved in this browser only.`)
    ));
  }

  BY.speech.onChange(() => { if (view === "home" || view === "settings") go(view); });
  go("home");
})();
