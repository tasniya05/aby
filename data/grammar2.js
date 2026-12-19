/*
 * Book 2 grammar questions. Same convention as grammar.js: the FIRST option is correct.
 */
window.BY = window.BY || {};

BY.grammar2 = [
  // إِنَّ وَأَخَوَاتُهَا
  { id: "g2-inna-1", topic: "إِنَّ and its sisters", q: "Which sentence is correct? (\"The weather is beautiful.\")",
    options: ["إِنَّ الْجَوَّ جَمِيلٌ", "إِنَّ الْجَوُّ جَمِيلٌ", "إِنَّ الْجَوَّ جَمِيلًا", "إِنَّ الْجَوُّ جَمِيلًا"], keep: true,
    explain: "إِنَّ makes its subject (اسم إنّ) manṣūb — الْجَوَّ — and leaves the predicate (خبر إنّ) marfū' — جَمِيلٌ. It is the opposite of كَانَ." },
  { id: "g2-inna-2", topic: "إِنَّ and its sisters", q: "Fill the gap: \"I heard that your brother is ill.\"", ar: "سَمِعْتُ أَنَّ ___ مَرِيضٌ.",
    options: ["أَخَاكَ", "أَخُوكَ", "أَخِيكَ", "أَخُكَ"], keep: true,
    explain: "After أَنَّ the subject is manṣūb. أَخ is one of the five nouns, so naṣb is shown with ا: أَخَاكَ." },
  { id: "g2-inna-3", topic: "إِنَّ and its sisters", q: "What does لَيْتَ express in لَيْتَ الْعُطْلَةَ طَوِيلَةٌ?",
    options: ["a wish: \"If only the holiday were long!\"", "a hope: \"Perhaps the holiday is long\"", "a contrast: \"but the holiday is long\"", "a comparison: \"as if the holiday were long\""],
    explain: "لَيْتَ = if only / I wish. لَعَلَّ = perhaps / hopefully. لٰكِنَّ = but. كَأَنَّ = as if." },
  { id: "g2-inna-4", topic: "إِنَّ and its sisters", q: "Which word means \"perhaps / hopefully\"?",
    options: ["لَعَلَّ", "لَيْتَ", "لٰكِنَّ", "إِنَّ"], explain: "لَعَلَّ = perhaps, hopefully: لَعَلَّ الْمَرِيضَ يُشْفَى قَرِيبًا." },
  { id: "g2-inna-5", topic: "إِنَّ and its sisters", q: "Fill the gap: \"The house is big, but it is old.\"", ar: "الْبَيْتُ كَبِيرٌ، ___ قَدِيمٌ.",
    options: ["لٰكِنَّهُ", "لٰكِنَّهُو", "لٰكِنْ هُوَ قَدِيمًا", "لَعَلَّهُ"], keep: true,
    explain: "لٰكِنَّ + the pronoun ـهُ: لٰكِنَّهُ قَدِيمٌ = but it is old." },

  // كَانَ وَأَخَوَاتُهَا
  { id: "g2-kana-1", topic: "كَانَ and its sisters", q: "\"The weather became cold.\"", ar: "أَصْبَحَ الْجَوُّ ___",
    options: ["بَارِدًا", "بَارِدٌ", "بَارِدٍ", "الْبَارِدَ"], keep: true,
    explain: "أَصْبَحَ is a sister of كَانَ: its predicate is manṣūb → بَارِدًا." },
  { id: "g2-kana-2", topic: "كَانَ and its sisters", q: "\"My brother is still ill.\"", ar: "مَا زَالَ أَخِي ___",
    options: ["مَرِيضًا", "مَرِيضٌ", "مَرِيضٍ", "مَرْضَى"], keep: true,
    explain: "مَا زَالَ = still. Like كَانَ, its predicate is manṣūb: مَرِيضًا." },
  { id: "g2-kana-3", topic: "كَانَ and its sisters", q: "What does ظَلَّتِ الْأُمُّ تَطْبُخُ سَاعَتَيْنِ mean?",
    options: ["The mother kept cooking for two hours.", "The mother cooked two dishes.", "The mother stopped cooking two hours ago.", "The mother will cook in two hours."],
    explain: "ظَلَّ + present verb = kept on doing (from your class notes)." },
  { id: "g2-kana-4", topic: "كَانَ and its sisters", q: "Which of these is NOT a sister of كَانَ?",
    options: ["إِنَّ", "أَصْبَحَ", "ظَلَّ", "لَيْسَ"], explain: "إِنَّ belongs to a different family (إِنَّ وَأَخَوَاتُهَا), which works the opposite way." },

  // relative pronouns
  { id: "g2-rel-1", topic: "Relative pronouns", q: "\"This is the boy who loves studying.\"", ar: "هٰذَا هُوَ الْوَلَدُ ___ يُحِبُّ الدِّرَاسَةَ.",
    options: ["الَّذِي", "الَّتِي", "الَّذِينَ", "اللَّاتِي"], explain: "الَّذِي = who/which (masculine singular). From your class notes." },
  { id: "g2-rel-2", topic: "Relative pronouns", q: "\"The girl who lives next to us came.\"", ar: "جَاءَتِ الْبِنْتُ ___ تَسْكُنُ بِجَانِبِنَا.",
    options: ["الَّتِي", "الَّذِي", "الَّذِينَ", "مَنْ"], explain: "الَّتِي = who/which (feminine singular)." },
  { id: "g2-rel-3", topic: "Relative pronouns", q: "\"The students (m) who passed received a prize.\"", ar: "الطُّلَّابُ ___ نَجَحُوا أَخَذُوا جَائِزَةً.",
    options: ["الَّذِينَ", "الَّذِي", "الَّتِي", "اللَّاتِي"], explain: "الَّذِينَ = who (masculine plural)." },
  { id: "g2-rel-4", topic: "Relative pronouns", q: "\"The students (f) who passed received a prize.\"", ar: "الطَّالِبَاتُ ___ نَجَحْنَ أَخَذْنَ جَائِزَةً.",
    options: ["اللَّاتِي", "الَّذِينَ", "الَّتِي", "الَّذِي"], explain: "اللَّاتِي (or اللَّوَاتِي) = who (feminine plural)." },

  // passive
  { id: "g2-pass-1", topic: "The passive", q: "What does بُنِيَ الْبَيْتُ mean?",
    options: ["The house was built.", "He built the house.", "The house is building.", "Build the house!"], keep: true,
    explain: "بَنَى = he built; بُنِيَ (u–i) = it was built. From your class notes." },
  { id: "g2-pass-2", topic: "The passive", q: "Which verb is passive?",
    options: ["كُتِبَ", "كَتَبَ", "كَاتِبٌ", "يَكْتُبُ"], keep: true,
    explain: "The passive past has damma then kasra: كُتِبَ (it was written). Present passive: يُكْتَبُ." },
  { id: "g2-pass-3", topic: "The passive", q: "What does يُرَى الْهِلَالُ قَبْلَ رَمَضَانَ mean?",
    options: ["The new moon is seen before Ramadan.", "He sees the new moon before Ramadan.", "The new moon saw Ramadan.", "See the new moon before Ramadan!"], keep: true,
    explain: "يَرَى = he sees; يُرَى = is seen." },

  // dual
  { id: "g2-dual-1", topic: "The dual", q: "\"The two students went to school.\"", ar: "الطَّالِبَانِ ___ إِلَى الْمَدْرَسَةِ.",
    options: ["ذَهَبَا", "ذَهَبَ", "ذَهَبُوا", "ذَهَبْنَ"], keep: true, explain: "After a dual subject, the past verb ends in ـَا: ذَهَبَا (your notes: فِي الْفِعْلِ الْمَاضِي نُضِيفُ أَلِفًا)." },
  { id: "g2-dual-2", topic: "The dual", q: "\"The two boys play in the playground.\"", ar: "الْوَلَدَانِ ___ فِي الْمَلْعَبِ.",
    options: ["يَلْعَبَانِ", "يَلْعَبُونَ", "يَلْعَبُ", "يَلْعَبَا"], keep: true,
    explain: "Present dual: يَـ…ـَانِ (one of the five verbs; raf' keeps the ن)." },
  { id: "g2-dual-3", topic: "The dual", q: "\"I greeted your father.\"", ar: "سَلَّمْتُ عَلَى ___",
    options: ["أَبِيكَ", "أَبُوكَ", "أَبَاكَ", "أَبِكَ"], keep: true, explain: "After a preposition, the five nouns take ي: عَلَى أَبِيكَ." },

  // superlative / exclamation / numbers
  { id: "g2-sup-1", topic: "Superlative & exclamation", q: "\"This is the best student in the class.\"", ar: "هٰذَا ___ طَالِبٍ فِي الْفَصْلِ.",
    options: ["أَفْضَلُ", "فَاضِلُ", "الْأَفْضَلُ", "أَفْضَلَ مِنْ"], keep: true,
    explain: "أَفْعَلُ + an indefinite singular noun = the most …: أَفْضَلُ طَالِبٍ = the best student." },
  { id: "g2-sup-2", topic: "Superlative & exclamation", q: "\"How beautiful the sky is!\"", ar: "مَا ___ السَّمَاءَ!",
    options: ["أَجْمَلَ", "جَمِيلٌ", "أَجْمَلُ", "جَمَالَ"], keep: true,
    explain: "Exclamation (التَّعَجُّب): مَا + أَفْعَلَ + noun with fatha: مَا أَجْمَلَ السَّمَاءَ!" },
  { id: "g2-num-1", topic: "Numbers 11–99", q: "\"There are twenty students in the class.\"", ar: "فِي الْفَصْلِ عِشْرُونَ ___",
    options: ["طَالِبًا", "طُلَّابٍ", "طَالِبٍ", "طُلَّابٌ"], keep: true,
    explain: "After 11–99 the counted noun is singular and manṣūb: عِشْرُونَ طَالِبًا." },
  { id: "g2-num-2", topic: "Numbers 11–99", q: "\"I stayed eleven days.\"", ar: "بَقِيتُ ___ يَوْمًا.",
    options: ["أَحَدَ عَشَرَ", "وَاحِدَ عَشَرَ", "إِحْدَى عَشْرَةَ", "عَشَرَةَ أَحَدٍ"], keep: true,
    explain: "يَوْم is masculine → أَحَدَ عَشَرَ يَوْمًا. (Feminine: إِحْدَى عَشْرَةَ سَنَةً.)" },

  // verbal sentence, conditional, كل
  { id: "g2-vs-1", topic: "Verbal sentence", q: "\"The (female) students attended.\"", ar: "___ الطَّالِبَاتُ.",
    options: ["حَضَرَتِ", "حَضَرْنَ", "حَضَرُوا", "حَضَرَ"], keep: true,
    explain: "A verb before a feminine subject is feminine singular: حَضَرَتِ الطَّالِبَاتُ. After the subject: الطَّالِبَاتُ حَضَرْنَ." },
  { id: "g2-vs-2", topic: "Verbal sentence", q: "\"All the students are reading.\"", ar: "كُلُّ ___ يَقْرَؤُونَ.",
    options: ["الطُّلَّابِ", "الطُّلَّابُ", "الطُّلَّابَ", "طُلَّابٌ"], keep: true,
    explain: "The noun after كُلُّ is in iḍāfa, so it is genitive: كُلُّ الطُّلَّابِ." },
  { id: "g2-cond-1", topic: "Conditional (إِذَا)", q: "\"If you eat healthy food, your health will be good.\"", ar: "إِذَا ___ الطَّعَامَ الصِّحِّيَّ تَكُونُ صِحَّتُكَ جَيِّدَةً.",
    options: ["أَكَلْتَ", "تَأْكُلُ", "كُلْ", "أَكَلَتْ"], keep: true,
    explain: "إِذَا is usually followed by a past verb, even when the meaning is present or future." },

  // participles (patterns)
  { id: "g2-part-1", topic: "Participles (patterns)", q: "What is the active participle (اسم الفاعل) of كَتَبَ?",
    options: ["كَاتِبٌ", "مَكْتُوبٌ", "كِتَابَةٌ", "مَكْتَبٌ"], keep: true, explain: "Form I active participle: فَاعِل → كَاتِب (writer)." },
  { id: "g2-part-2", topic: "Participles (patterns)", q: "What is the passive participle (اسم المفعول) of كَتَبَ?",
    options: ["مَكْتُوبٌ", "كَاتِبٌ", "مَكْتَبٌ", "كُتُبٌ"], keep: true, explain: "Form I passive participle: مَفْعُول → مَكْتُوب (written)." },
  { id: "g2-part-3", topic: "Participles (patterns)", q: "What is the active participle of دَرَّسَ (Form II, to teach)?",
    options: ["مُدَرِّسٌ", "مُدَرَّسٌ", "دَارِسٌ", "تَدْرِيسٌ"], keep: true,
    explain: "Derived forms: active participle = مُـ + kasra before the last letter (مُدَرِّس); passive = fatha (مُدَرَّس)." },
  { id: "g2-part-4", topic: "Participles (patterns)", q: "What is the passive participle of اِحْتَرَمَ (to respect)?",
    options: ["مُحْتَرَمٌ", "مُحْتَرِمٌ", "اِحْتِرَامٌ", "مَحْرُومٌ"], keep: true,
    explain: "Passive participle of a derived form: fatha before the last letter → مُحْتَرَم (respected). مُحْتَرِم = respectful." }
];
