/*
 * Checks the question bank for mistakes. Run from the project folder:  node tests/validate.js
 * It loads the data files the same way the browser does, builds every question and reports problems.
 */
const vm = require("vm"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const files = ["js/arabic.js", "data/units.js", "data/book2.js", "data/grammar.js", "data/grammar2.js", "data/reading.js", "data/sentences.js", "data/sounds.js", "data/notes.js", "js/bank.js"];
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
const BY = ctx.BY, A = BY.ar;

const problems = [];
const bank = BY.bank.build({ extras: true });
const ids = new Set();
for (const q of bank.pool) {
  if (ids.has(q.id)) problems.push(`duplicate id ${q.id}`);
  ids.add(q.id);
  if (!BY.SKILLS[q.skill]) problems.push(`${q.id}: unknown skill ${q.skill}`);
  if (q.type === "mcq") {
    if (!q.options || q.options.length < 2) problems.push(`${q.id}: needs at least 2 options`);
    // options that differ only in harakat are fine when the question always shows harakat (keep: true)
    const norm = q.options.map((o) => (A.isArabic(o) ? (q.keep ? o : A.strict(o)) : o.toLowerCase()));
    if (new Set(norm).size !== norm.length) problems.push(`${q.id}: duplicate options → ${q.options.join(" | ")}`);
    if (q.options.some((o) => !String(o).trim())) problems.push(`${q.id}: empty option`);
  }
  if (q.type === "tf" && ![0, 1].includes(q.correctIndex)) problems.push(`${q.id}: tf needs answer true/false`);
  if (q.type === "typed" && (!q.accept || !q.accept.length || q.accept.some((a) => !A.strict(a)))) problems.push(`${q.id}: typed question has no answer`);
  if (q.type === "typed") for (const v of A.variants(q.accept[0])) if (BY.ar.mark(v, q.accept) !== 1) problems.push(`${q.id}: own answer not accepted (${v})`);
  if (q.type === "order") {
    if (q.s.split(/\s+/).length < 3) problems.push(`${q.id}: sentence too short to order`);
    for (const alt of q.alts || []) if (A.strict(alt).split(" ").sort().join() !== A.strict(q.s).split(" ").sort().join()) problems.push(`${q.id}: alt uses different words: ${alt}`);
  }
  if (q.type === "match" && q.pairs.length !== 4) problems.push(`${q.id}: matching set should have 4 pairs`);
}
// every reading passage referenced
for (const p of BY.reading) if (!p.text || !p.questions.length) problems.push(`passage ${p.id} is empty`);

// summary
const by = {};
for (const q of bank.pool) { by[q.skill] = by[q.skill] || {}; by[q.skill][q.topic] = (by[q.skill][q.topic] || 0) + 1; }
console.log(`Questions in the bank: ${bank.pool.length}`);
for (const s of Object.keys(by)) console.log(`  ${BY.SKILLS[s].label}: ${Object.values(by[s]).reduce((a, b) => a + b, 0)}  (${Object.entries(by[s]).map(([t, n]) => `${t} ${n}`).join(", ")})`);
const words = bank.units.reduce((a, u) => a + u.vocab.length, 0);
console.log(`Words: ${words} across ${bank.units.length} sections`);

// try building a few exams
for (const cfg of [
  { units: bank.units.map((u) => u.id), skills: Object.keys(BY.SKILLS), count: 60, listening: true },
  { units: [101, 102, 103, 17], skills: Object.keys(BY.SKILLS), count: 40, listening: false },
  { units: [1, 2, 3, 4, 5, 6, 7, 8], skills: Object.keys(BY.SKILLS), count: 40, listening: false },
  { units: [17], skills: Object.keys(BY.SKILLS), count: 30, listening: false, general: false },
  { units: [5], skills: ["vocab", "verbs", "reading", "building", "translation", "writing"], count: 20, listening: false },
]) {
  const ex = BY.bank.select(bank, cfg);
  const mix = {}; ex.forEach((q) => (mix[q.skill] = (mix[q.skill] || 0) + 1));
  console.log(`Exam units=[${cfg.units.length > 8 ? "all" : cfg.units}] asked ${cfg.count} → got ${ex.length}: ${JSON.stringify(mix)}`);
  if (Math.abs(ex.length - cfg.count) > 6) problems.push(`exam size off: asked ${cfg.count}, got ${ex.length}`);
}

if (problems.length) { console.log(`\n${problems.length} problem(s):`); problems.slice(0, 80).forEach((p) => console.log(" - " + p)); process.exitCode = 1; }
else console.log("\nNo problems found.");
