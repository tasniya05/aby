/* Arabic text helpers: harakat, normalisation for marking typed answers. */
window.BY = window.BY || {};

BY.ar = (function () {
  const HARAKAT = /[ً-ٰٟۖ-ۭـ]/g; // harakat, superscript alif, Quranic marks, tatweel
  const PUNCT = /[؟?!.,،؛;:"'«»()\[\]{}…\-–—_/\\]/g;

  function strip(s) { return String(s || "").replace(HARAKAT, ""); }
  function isArabic(s) { return /[؀-ۿ]/.test(String(s || "")); }
  function dropParens(s) { return String(s || "").replace(/\s*\(.*?\)\s*/g, " ").trim(); }

  // strict: ignores harakat, punctuation and spacing only
  function strict(s) { return strip(dropParens(s)).replace(PUNCT, " ").replace(/\s+/g, " ").trim(); }

  // loose: also forgives hamza seats, alif forms, ى/ي and ة/ه
  function loose(s) {
    return strict(s)
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "");
  }

  // All acceptable written forms of an answer: alternatives split on " , " or "/", with/without ال.
  function variants(answer) {
    const out = new Set();
    String(answer || "").split(/\s,\s|\s*\/\s*|،/).forEach((part) => {
      const p = dropParens(part).trim();
      if (!p) return;
      out.add(p);
      const bare = strip(p);
      if (/^ال/.test(bare)) out.add(bare.replace(/^ال/, ""));
      else if (!/\s/.test(bare)) out.add("ال" + bare);
    });
    return [...out];
  }

  // Compare a typed answer to a list of accepted answers. Returns 1, 0.5 (minor spelling slip) or 0.
  function mark(typed, accepted) {
    const t1 = strict(typed), t2 = loose(typed);
    if (!t1) return 0;
    let best = 0;
    for (const a of accepted) {
      for (const v of variants(a)) {
        if (strict(v) === t1) return 1;
        if (loose(v) === t2) best = 0.5;
      }
    }
    return best;
  }

  // Root letters for display, e.g. "ك ت ب"
  function letters(s) {
    return strip(dropParens(s)).replace(/[^ء-ي]/g, "").split("");
  }

  return { strip, isArabic, dropParens, strict, loose, variants, mark, letters };
})();
