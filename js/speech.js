/* Text-to-speech for listening questions, using the browser's built-in Arabic voices. */
window.BY = window.BY || {};

BY.speech = (function () {
  const supported = "speechSynthesis" in window;
  let voices = [];
  const listeners = [];

  function load() {
    if (!supported) return;
    voices = speechSynthesis.getVoices().filter((v) => /^ar\b|^ar-/i.test(v.lang));
    listeners.forEach((fn) => fn());
  }
  if (supported) {
    load();
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener("voiceschanged", load) : (speechSynthesis.onvoiceschanged = load);
    setTimeout(load, 600); // some browsers fill the list late
  }

  function pick(uri) { return voices.find((v) => v.voiceURI === uri) || voices[0] || null; }

  function speak(text, opts) {
    if (!supported) return false;
    const o = opts || {};
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(BY.ar.dropParens(text));
    const v = pick(o.voiceURI);
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "ar-SA";
    u.rate = o.rate || 0.85;
    speechSynthesis.speak(u);
    return true;
  }

  return {
    supported,
    available: () => supported && voices.length > 0,
    voices: () => voices.slice(),
    speak,
    onChange: (fn) => listeners.push(fn)
  };
})();
