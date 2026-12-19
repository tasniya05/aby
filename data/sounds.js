/*
 * Sounds & spelling (الأصوات والكتابة): similar letters, harakat that change meaning, spelling rules.
 * The FIRST option is correct (the app shuffles). keep:true = harakat always shown.
 */
window.BY = window.BY || {};

BY.sounds = [
  { id: "s1", topic: "Similar letters", q: "Which word means \"heart\"?", options: ["قَلْبٌ", "كَلْبٌ", "قَالَبٌ", "كَلَّبٌ"], keep: true, explain: "قَلْب (heart) has ق, from deep in the throat; كَلْب (dog) has ك." },
  { id: "s2", topic: "Similar letters", q: "Which word means \"summer\"?", options: ["صَيْفٌ", "سَيْفٌ", "ضَيْفٌ", "زَيْفٌ"], keep: true, explain: "صَيْف (summer, heavy ص); سَيْف = sword; ضَيْف = guest." },
  { id: "s3", topic: "Similar letters", q: "Which word means \"figs\"?", options: ["تِينٌ", "طِينٌ", "دِينٌ", "ثِينٌ"], keep: true, explain: "تِين (figs) with light ت; طِين = mud (heavy ط); دِين = religion." },
  { id: "s4", topic: "Similar letters", q: "Which word means \"eye\"?", options: ["عَيْنٌ", "أَيْنَ", "غَيْنٌ", "هَيْنٌ"], keep: true, explain: "عَيْن (eye) starts with ع; أَيْنَ = where." },
  { id: "s5", topic: "Similar letters", q: "Which word means \"maternal uncle\"?", options: ["خَالٌ", "حَالٌ", "هَالٌ", "قَالَ"], keep: true, explain: "خَال (maternal uncle, rough خ); حَال = state, condition." },
  { id: "s6", topic: "Similar letters", q: "Which word means \"guest\"?", options: ["ضَيْفٌ", "صَيْفٌ", "سَيْفٌ", "دَيْفٌ"], keep: true, explain: "ضَيْف = guest (ض). صَيْف = summer." },
  { id: "s7", topic: "Similar letters", q: "Which word means \"he visited\"?", options: ["زَارَ", "سَارَ", "صَارَ", "ثَارَ"], keep: true, explain: "زَارَ = visited; سَارَ = walked; صَارَ = became; ثَارَ = became furious." },
  { id: "s8", topic: "Similar letters", q: "Which word means \"back (of the body)\"?", options: ["ظَهْرٌ", "ظُهْرٌ", "زَهْرٌ", "ضَهْرٌ"], keep: true,
    explain: "ظَهْر (fatha) = back; ظُهْر (damma) = noon. زَهْر = flowers." },
  { id: "s9", topic: "Harakat change meaning", q: "Which word means \"he studied\"?", options: ["دَرَسَ", "دَرَّسَ", "دُرِسَ", "دَرْسٌ"], keep: true,
    explain: "دَرَسَ = he studied; دَرَّسَ (shadda) = he taught; دَرْسٌ = a lesson." },
  { id: "s10", topic: "Harakat change meaning", q: "Which word means \"books\"?", options: ["كُتُبٌ", "كِتَابٌ", "كَتَبَ", "كَاتِبٌ"], keep: true,
    explain: "كُتُب = books; كِتَاب = book; كَتَبَ = he wrote; كَاتِب = writer." },
  { id: "s11", topic: "Harakat change meaning", q: "Which word means \"writer\"?", options: ["كَاتِبٌ", "كُتُبٌ", "كَتَبَ", "مَكْتَبٌ"], keep: true, explain: "The فَاعِل pattern (كَاتِب) means the one who does the action." },
  { id: "s12", topic: "Harakat change meaning", q: "Which word means \"faculty (of a university)\"?", options: ["كُلِّيَّةٌ", "كُلْيَةٌ", "كُلِّيٌّ", "كَلِمَةٌ"], keep: true,
    explain: "كُلِّيَّة (shadda on ل and ي) = faculty; كُلْيَة = kidney — both are in your deck!" },
  { id: "s13", topic: "Harakat change meaning", q: "Which word means \"I wrote\"?", options: ["كَتَبْتُ", "كَتَبْتَ", "كَتَبْتِ", "كَتَبَتْ"], keep: true, explain: "ـْتُ = I; ـْتَ = you (m); ـْتِ = you (f); ـَتْ = she." },
  { id: "s14", topic: "Spelling", q: "Which spelling is correct (school)?", options: ["مَدْرَسَة", "مَدْرَسَت", "مَدْرَسَه", "مَدْرَسا"], keep: true,
    explain: "Feminine nouns end in ة (tā' marbūṭa) — two dots on top of a round h." },
  { id: "s15", topic: "Spelling", q: "Which word ends in alif maqṣūra (ى)?", options: ["مُسْتَشْفَى", "مَدِينَة", "كُرْسِيّ", "سَمَاء"], explain: "ى looks like ي without dots and is pronounced as a long ā." },
  { id: "s16", topic: "Spelling", q: "Which word contains a shadda?", options: ["مُدَرِّسٌ", "مُدِيرٌ", "مَدْرَسَةٌ", "دَرْسٌ"], keep: true, explain: "The shadda (ـّ) doubles a letter: مُدَرِّس = mu-dar-ris." },
  { id: "s17", topic: "Spelling", q: "Which is the correct spelling of \"question\"?", options: ["سُؤَال", "سُأَال", "سُئَال", "سُءَال"],
    explain: "The hamza sits on و because it follows a damma: سُؤَال." },
  { id: "s18", topic: "Spelling", q: "Which is the correct spelling of \"he reads\"?", options: ["يَقْرَأُ", "يَقْرَءُ", "يَقْرَاءُ", "يَقْرَؤُ"], keep: true,
    explain: "After a fatha the hamza sits on alif: يَقْرَأُ." },
  { id: "s19", topic: "Spelling", q: "Which word starts with a connecting hamza (هَمْزَةُ الْوَصْلِ — silent in the middle of speech)?",
    options: ["اِسْمٌ", "أَبٌ", "أُمٌّ", "أَخٌ"], explain: "اِسْم, اِبْن, اِمْرَأَة and the ال of the definite article start with hamzat al-waṣl." },
  { id: "s20", topic: "Letters", q: "Which letter does NOT join to the letter after it?", options: ["د", "ب", "س", "ل"], explain: "The six non-joining letters are ا د ذ ر ز و." },
  { id: "s21", topic: "Letters", q: "Which group contains ONLY non-joining letters?", options: ["ا د ذ ر ز و", "ا ب ت ث ج ح", "د ذ ر ز س ش", "و ي ه ن م ل"], explain: "ا د ذ ر ز و never join to the following letter." },
  { id: "s22", topic: "Letters", q: "Which of these is an emphatic (\"heavy\") letter?", options: ["ص", "س", "ت", "ك"], explain: "The heavy letters include ص ض ط ظ (and ق غ خ)." },
  { id: "s23", topic: "Letters", q: "Which of these is the letter ghayn?", options: ["غ", "ع", "خ", "ح"], explain: "غ = ghayn (dot on top of ع)." },
  { id: "s24", topic: "Letters", q: "Which letter is a tight, breathy \"h\" from the middle of the throat?", options: ["ح", "ه", "خ", "ع"], explain: "ح (ḥā') is a strong breathy h; ه is a light h; خ is a rough kh." },
  { id: "s25", topic: "Letters", q: "Which word has tanwīn (nunation)?", options: ["كِتَابٌ", "الْكِتَابُ", "كِتَابِي", "كِتَابُ الطَّالِبِ"], keep: true,
    explain: "Tanwīn (-un, -an, -in) marks an indefinite noun: كِتَابٌ = a book." },
  { id: "s26", topic: "Spelling", q: "How do you write \"to the boys\" (لِـ + الْأَوْلَادِ)?", options: ["لِلْأَوْلَادِ", "لِالْأَوْلَادِ", "لَالْأَوْلَادِ", "لِأَوْلَادِ"], keep: true,
    explain: "When لِـ meets ال, the alif of ال is dropped: لِلْأَوْلَادِ." },
  { id: "s27", topic: "Spelling", q: "Which is spelled correctly (\"I put on\" / \"I wore\")?", options: ["لَبِسْتُ", "لَبِسْةُ", "لَبِسْتو", "لَبَسْتُ"], keep: true,
    explain: "لَبِسَ (kasra on ب) + تُ = لَبِسْتُ." }
];
