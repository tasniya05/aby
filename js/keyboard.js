/* On-screen Arabic keyboard for typed answers (so you don't need an Arabic layout on your Mac). */
window.BY = window.BY || {};

BY.keyboard = function (input) {
  const rows = [
    ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "د"],
    ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط", "ذ"],
    ["ء", "ؤ", "ر", "ى", "ة", "و", "ز", "ظ", "أ", "إ", "آ", "ئ"]
  ];
  const harakat = [["َ", "fatha"], ["ُ", "damma"], ["ِ", "kasra"], ["ْ", "sukun"], ["ّ", "shadda"], ["ً", "-an"], ["ٌ", "-un"], ["ٍ", "-in"]];

  const box = document.createElement("div");
  box.className = "kbd";

  function insert(text) {
    const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? input.value.length;
    input.value = input.value.slice(0, s) + text + input.value.slice(e);
    input.selectionStart = input.selectionEnd = s + text.length;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  }
  function key(label, onClick, cls, title) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    if (cls) b.className = cls;
    if (title) b.title = title;
    b.addEventListener("mousedown", (e) => e.preventDefault()); // keep the cursor in the input
    b.addEventListener("click", onClick);
    return b;
  }

  rows.forEach((r) => {
    const row = document.createElement("div");
    row.className = "krow";
    r.forEach((ch) => row.appendChild(key(ch, () => insert(ch))));
    box.appendChild(row);
  });
  const hrow = document.createElement("div");
  hrow.className = "krow";
  harakat.forEach(([h, name]) => hrow.appendChild(key("◌" + h, () => insert(h), "hk", name)));
  box.appendChild(hrow);

  const crow = document.createElement("div");
  crow.className = "krow";
  crow.appendChild(key("space", () => insert(" "), "wide"));
  crow.appendChild(key("⌫ delete", () => {
    const s = input.selectionStart, e = input.selectionEnd;
    if (s !== e) insert("");
    else if (s > 0) { input.value = input.value.slice(0, s - 1) + input.value.slice(s); input.selectionStart = input.selectionEnd = s - 1; input.dispatchEvent(new Event("input", { bubbles: true })); input.focus(); }
  }, "wide"));
  crow.appendChild(key("clear", () => { input.value = ""; input.dispatchEvent(new Event("input", { bubbles: true })); input.focus(); }, "wide"));
  box.appendChild(crow);
  return box;
};
