/* Hiwar interface languages — English (default) and Arabic (RTL).
 *
 * The markup is written in English and stays that way: this file translates the
 * rendered strings at runtime and can put every one of them back, so switching
 * language never touches the DOM structure or the app's own logic.
 *
 * Arabic strings are matched on their English source text. Anything not in the
 * table is left as-is, which is deliberate: the tutor's own replies, scenario
 * content and dictionary entries come from data, not from the interface.
 */
(function () {
  "use strict";

  var KEY = "hiwar_lang";

  var ATOMIC = {
    // ── chrome ──────────────────────────────────────────────────────────────
    "Skip to the message box": "تخطَّ إلى مربع الرسائل",
    "Hiwar": "حوار",
    "Scenario": "الموقف",
    "Greetings & Introductions": "التحيات والتعريف بالنفس",
    "Level": "المستوى",
    "Beginner": "مبتدئ",
    "Intermediate": "متوسط",
    "Advanced": "متقدّم",
    "Arabic": "العربية",
    "Modern Standard": "الفصحى",
    "Egyptian 🇪🇬": "المصرية 🇪🇬",
    "Levantine 🇱🇧": "الشامية 🇱🇧",
    "Mode": "الوضع",
    "💬 Chat": "💬 محادثة",
    "🧭 Guided": "🧭 موجَّه",
    "🎧 Repeat": "🎧 ترديد",
    "English": "الإنجليزية",
    "Translit.": "النقل الحرفي",
    "On": "مُفعّل",
    "Off": "مُعطّل",
    "New chat": "محادثة جديدة",

    // ── repeat panel ────────────────────────────────────────────────────────
    "Listen to the phrase, then repeat it out loud": "استمع إلى العبارة ثم ردّدها بصوت مسموع",
    "🔊 Listen": "🔊 استمع",
    "🎤 Repeat it": "🎤 ردّدها",
    "➡️ New phrase": "➡️ عبارة جديدة",

    // ── dictionary ──────────────────────────────────────────────────────────
    "Dictionary": "المعجم",
    "Browse by letter, alif to yāʾ — or search in Arabic or English":
      "تصفّح بالحرف من الألف إلى الياء، أو ابحث بالعربية أو الإنجليزية",
    "← Back to chat": "← رجوع إلى المحادثة",

    // ── composer / hints ────────────────────────────────────────────────────
    "Listening…": "أستمع…",
    "Free to use, no account needed.": "مجاني بلا حساب.",

    // ── install modal ───────────────────────────────────────────────────────
    "Install Hiwar": "تثبيت حوار",
    "🤖 Android (Chrome)": "🤖 أندرويد (كروم)",
    "🍎 iPhone / iPad (Safari)": "🍎 آيفون / آيباد (سفاري)",
    "💻 Windows desktop app": "💻 تطبيق ويندوز",
    "🌐 Chrome or Edge on a laptop": "🌐 كروم أو إيدج على الحاسوب",

    // ── settings ────────────────────────────────────────────────────────────
    "Settings": "الإعدادات",
    "Daily goal (practice steps per day)": "الهدف اليومي (خطوات التدريب في اليوم)",
    "Auto-speak assistant replies aloud": "نطق ردود المعلّم تلقائيًا",
    "Save": "حفظ",
    "Your practice data": "بيانات تدريبك",
    "⬇️ Export backup": "⬇️ تصدير نسخة احتياطية",
    "⬆️ Restore backup": "⬆️ استعادة نسخة احتياطية",
    "⚠️ Report a mistake": "⚠️ أبلغ عن خطأ",
    "· free for the Ummah · no accounts, no tracking":
      "· مجاني للأمة · بلا حسابات · بلا تتبّع",
    "Interface language": "لغة الواجهة",

    // ── study ───────────────────────────────────────────────────────────────
    "Study": "المذاكرة",
    "🎯 Vocabulary quiz": "🎯 اختبار المفردات",
    "🔁 Mistakes flashcards": "🔁 بطاقات الأخطاء",
    "← Back": "← رجوع",
    "Next": "التالي",
    "🔁 Common mistakes": "🔁 أخطاء شائعة",
    "🗂️ My vocabulary": "🗂️ مفرداتي",
    "Looking up…": "أبحث…",
    "💾 Save to vocabulary": "💾 احفظ في المفردات",

    // ── summary / welcome ───────────────────────────────────────────────────
    "Session summary": "ملخّص الجلسة",
    "Generating recap…": "أُعِدّ الملخّص…",
    "Welcome to Hiwar": "مرحبًا بك في حوار",
    "Start free practice": "ابدأ التدريب المجاني",
    "Guided dialogues you can do right now, even offline. No setup.":
      "حوارات موجَّهة تبدأها الآن، حتى دون إنترنت، وبلا إعداد.",
    "Use the AI tutor": "استخدم المعلّم الذكي",
    "Real conversation with gentle corrections and voice. Free, no account.":
      "محادثة حقيقية مع تصحيح رفيق ونطق، مجانًا وبلا حساب.",
    "Guided practice works offline. The AI tutor is offline right now.":
      "التدريب الموجَّه يعمل دون إنترنت، والمعلّم الذكي غير متاح الآن.",
    "The AI tutor is offline right now. Guided practice needs nothing at all, and it works offline.":
      "المعلّم الذكي غير متاح الآن. التدريب الموجَّه لا يحتاج شيئًا ويعمل دون إنترنت.",
    "Talk to the AI tutor": "تحدّث مع المعلّم الذكي",
    "Try again": "حاول مرة أخرى",
    "This word is not in the built-in dictionary. Try another form of it, or ask the tutor about it in conversation.":
      "هذه الكلمة ليست في القاموس المدمج. جرّب صيغة أخرى منها، أو اسأل المعلّم عنها في المحادثة.",
    "Your level": "مستواك",
    "Daily goal": "الهدف اليومي",
    "5 replies": "٥ ردود",
    "10 replies": "١٠ ردود",
    "20 replies": "٢٠ ردود",
    "Explore the six learning pillars": "استكشف محاور تعلّم العربية الستة",
    "Choose what you want to work on today.": "اختر ما تريد التدرّب عليه اليوم.",
    "Learn": "تعلّم",
    "Continue your level-based guided learning path.": "تابع مسار التعلّم الموجّه حسب مستواك.",
    "Listen": "استمع",
    "Generate an Arabic phrase, listen and replay it. Tutor connection required.": "أنشئ عبارة عربية واستمع إليها وأعد تشغيلها. يتطلب الاتصال بالمعلّم.",
    "Speak": "تحدّث",
    "Use voice input where your browser supports it.": "استخدم الإدخال الصوتي إذا كان متصفحك يدعمه.",
    "Understand": "افهم",
    "Explore Arabic words in the built-in dictionary.": "استكشف الكلمات العربية في المعجم المدمج.",
    "Practise": "تدرّب",
    "Work through guided, scenario-based conversations.": "تدرّب من خلال محادثات موجّهة حسب المواقف.",
    "Improve": "طوّر",
    "Review saved vocabulary, mistakes and quizzes.": "راجع المفردات المحفوظة والأخطاء والاختبارات.",
    "Arabic foundations": "أساسيات اللغة العربية",
    "Explore a guided introduction to Arabic writing direction and letter shapes.": "استكشف مقدمة موجّهة إلى اتجاه الكتابة العربية وأشكال الحروف.",
    "A short, guided introduction to the Arabic script": "مقدمة قصيرة وموجّهة إلى الكتابة العربية",
    "Preview · educator review pending": "معاينة · بانتظار مراجعة المعلّم",
    "Explore foundations": "استكشف الأساسيات",
    "Arabic Writing Direction and Letter Shapes": "اتجاه الكتابة العربية وأشكال الحروف",
    "A pre-beginner learning preview": "معاينة تعليمية للمبتدئين الجدد",
    "Preview only — not yet an approved lesson": "معاينة فقط — لم يُعتمد الدرس بعد",
    "Arabic examples and learning activities are held back until a qualified Arabic educator reviews them.": "لن تُتاح الأمثلة العربية والأنشطة التعليمية حتى يراجعها معلّم مؤهّل للغة العربية.",
    "YOUR LEARNING JOURNEY": "رحلتك التعليمية",
    "WHAT YOU WILL EXPLORE": "ما ستتعرّف عليه",
    "Learning activity not released": "النشاط التعليمي غير متاح",
    "This activity is not available yet. Its Arabic examples, instructions and answer key must be reviewed before it can be used.": "هذا النشاط غير متاح حاليًا. يجب مراجعة أمثلته العربية وتعليماته وإجاباته قبل استخدامه.",
    "Content status: awaiting educator review": "حالة المحتوى: بانتظار مراجعة المعلّم",
    "Preview only. Exploring these steps does not count as completing the Arabic lesson.": "معاينة فقط. استكشاف هذه الخطوات لا يُعدّ إكمالًا للدرس العربي.",
    "Return to Hiwar": "العودة إلى حوار",
    "Previous": "السابق",
    "Next step": "الخطوة التالية",
    "Finish preview": "إنهاء المعاينة",
    "Step ": "الخطوة ",
    " of ": " من ",
    " steps explored in preview": " خطوات تم استكشافها في المعاينة",
    "Preview finished. The lesson remains unpublished pending educator review.": "انتهت المعاينة. يظل الدرس غير منشور حتى يراجعه معلّم مختص.",
    "Your preview position is saved on this device only. It is separate from completed lesson progress.": "يُحفظ موضعك في المعاينة على هذا الجهاز فقط، وهو منفصل عن تقدّم الدروس المكتملة.",
    "Discover the writing direction": "اكتشف اتجاه الكتابة",
    "Notice letter shapes": "لاحظ أشكال الحروف",
    "Match the forms": "طابق الأشكال",
    "Sort what you notice": "صنّف ما تلاحظه",
    "Reflect and review": "تأمّل وراجع",
    "Introduce the right-to-left direction using a clear visual demonstration.": "التعرّف على اتجاه الكتابة من اليمين إلى اليسار من خلال عرض بصري واضح.",
    "Help learners observe that written letter forms can change according to position.": "مساعدة المتعلّمين على ملاحظة تغيّر شكل الحرف المكتوب بحسب موضعه.",
    "Practise recognition without requiring unsupported production.": "التدرّب على التعرّف إلى الأشكال دون مطالبة المتعلّم بكتابتها قبل الاستعداد.",
    "Reinforce visual discrimination with a small, carefully sequenced set.": "تعزيز التمييز البصري من خلال مجموعة صغيرة مرتّبة بعناية.",
    "Encourage confidence-aware reflection rather than a proficiency claim.": "تشجيع المتعلّم على التأمّل في ثقته دون ادّعاء بلوغ مستوى من الإتقان.",
    "Follow a visual guide from the right side toward the left.": "اتّبع دليلًا بصريًا من جهة اليمين نحو اليسار.",
    "Compare a small set of approved examples and notice similarities and differences.": "قارن مجموعة صغيرة من الأمثلة المعتمدة ولاحظ أوجه التشابه والاختلاف.",
    "Select the form that matches the educator-provided model.": "اختر الشكل المطابق للنموذج الذي قدّمه المعلّم.",
    "Group example cards according to the reviewed task instruction.": "صنّف بطاقات الأمثلة وفق تعليمات النشاط التي تمت مراجعتها.",
    "Choose whether the direction and shape idea feels new, developing or comfortable.": "حدّد ما إذا كان فهم اتجاه الكتابة وأشكال الحروف جديدًا عليك أو قيد التقدّم أو أصبح مألوفًا.",
    "You can switch between the two at any time, and your progress is kept on this device only.":
      "يمكنك التنقّل بين الوضعين في أي وقت، وتقدّمك محفوظ على هذا الجهاز وحده.",

    // ── scenario labels (data-driven, rendered into the select and the cards) ──
    "Shopping & Bargaining": "التسوّق والمساومة",
    "Travel & Directions": "السفر والاتجاهات",
    "Café & Restaurant": "المقهى والمطعم",
    "Family & Small Talk": "العائلة والحديث العابر",
    "Work & Appointments": "العمل والمواعيد",
    "Free Conversation": "محادثة حرّة",
    "Numbers & Prices": "الأرقام والأسعار",
    "Time & Days": "الوقت والأيام",
    "Taking a Taxi": "في سيارة الأجرة",
    "At the Pharmacy": "في الصيدلية",
    "At School": "في المدرسة",
    "At the Mosque": "في المسجد",
    "Weather & Seasons": "الطقس والفصول",
    "At the Doctor": "عند الطبيب",
    "Hotel Check-in": "تسجيل الوصول في الفندق",
    "At the Airport": "في المطار",
    "On the Phone": "على الهاتف",
    "Invitations & Visiting": "الدعوات والزيارة",
    "News & Opinions": "الأخبار والآراء",
    "Telling a Story": "حكاية قصة",

    // ── attributes ──────────────────────────────────────────────────────────
    "Practice streak": "سلسلة التدريب",
    "Daily practice goal": "الهدف اليومي",
    "Daily practice goal — change it in Settings": "الهدف اليومي — غيّره من الإعدادات",
    "Study: mistakes, vocabulary and quizzes": "المذاكرة: الأخطاء والمفردات والاختبارات",
    "Dictionary: browse alif to yāʾ or search": "المعجم: تصفّح من الألف إلى الياء أو ابحث",
    "Install Hiwar on your phone or computer": "ثبّت حوار على هاتفك أو حاسوبك",
    "Practice scene": "موقف التدريب",
    "Dialect of the tutor": "لهجة المعلّم",
    "Show/hide English translations": "إظهار/إخفاء الترجمة الإنجليزية",
    "Show/hide Latin transliteration": "إظهار/إخفاء النقل الحرفي",
    "Conversation with the tutor": "المحادثة مع المعلّم",
    "Speak in Arabic": "تحدّث بالعربية",
    "Type in Arabic… اكتب بالعربية": "اكتب بالعربية…",
    "Send": "إرسال",
    "Close": "إغلاق"
  };

  /* Blocks whose English is a sentence broken up by <b> and <a>. Translating those
     fragments one by one would scramble the word order, so the whole block is
     replaced instead, then put back on the way out. */
  var BLOCKS = {
    "#modal-install .modal-note": function () {
      return "ثبّت حوار كتطبيق عادي: أيقونته الخاصة، وفتح بشاشة كاملة، وعمل دون إنترنت.";
    },
    "#modal-install .install-steps": function () {
      return [
        "<h3>🤖 أندرويد (كروم)</h3>",
        "<ol>",
        "<li>اضغط قائمة <b>⋮</b> (أعلى يمين كروم)</li>",
        "<li>اختر <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b></li>",
        "</ol>",
        "<h3>🍎 آيفون / آيباد (سفاري)</h3>",
        "<ol>",
        '<li>اضغط زر <b>المشاركة</b> <span class="arabic">(⬆️)</span></li>',
        "<li>انزل للأسفل واضغط <b>إضافة إلى الشاشة الرئيسية</b></li>",
        "<li>اضغط <b>إضافة</b></li>",
        "</ol>",
        "<h3>💻 تطبيق ويندوز</h3>",
        "<ol>",
        '<li>افتح <a href="https://github.com/zynoraprime2026-dotcom/hiwar/releases/latest" target="_blank" rel="noopener">صفحة الإصدارات</a></li>',
        "<li>نزّل <b>Hiwar Setup</b> للتثبيت العادي، أو النسخة <b>المحمولة</b> .exe للتشغيل دون تثبيت</li>",
        "<li>لا حاجة إلى صلاحيات المدير — يمكن التثبيت للمستخدم وحده</li>",
        "</ol>",
        "<h3>🌐 كروم أو إيدج على الحاسوب</h3>",
        "<ol>",
        "<li>اضغط <b>أيقونة التثبيت</b> في شريط العنوان، أو من قائمة المتصفح اختر <b>تثبيت حوار</b></li>",
        "<li>يفتح في نافذته الخاصة ويعمل دون إنترنت</li>",
        "</ol>"
      ].join("");
    },
    "#modal-settings .modal-body > p.modal-note:last-of-type": function () {
      return "سلسلة تدريبك ومفرداتك وتصحيحاتك وسجل محادثاتك محفوظة في هذا المتصفح وحده. صدّر نسخة احتياطية قبل تغيير الهاتف أو المتصفح أو الحاسوب.";
    },
    "#modal-welcome .welcome-lead": function () {
      return "تحدّث العربية بصوت مسموع، وأخطئ، واحصل على تصحيح رفيق. بلا حساب، ولا شيء يُرفع، ويعمل دون إنترنت.";
    },
    "#modal-welcome .welcome-note": function () {
      return "يمكنك التنقّل بين الوضعين في أي وقت، وتقدّمك محفوظ على هذا الجهاز وحده.";
    }
  };

  /* Sentences whose words are interleaved with live elements (the composer hint
     holds the "AI key" button and the Enter/Esc keys). Only the element's own text
     nodes are swapped, so the children and their listeners survive. */
  var FRAGMENTS = {
    "#composer .hint": [
      "💡 تكلّم أو اكتب بالعربية. اضغط أي كلمة من المعلّم لتتعلّمها، وأي فقاعة لتسمعها. اضغط",
      "للإرسال، و",
      "لإغلاق أي لوحة."
    ]
  };

  var fragmentOriginals = new Map();

  function applyFragments() {
    Object.keys(FRAGMENTS).forEach(function (selector) {
      var el = document.querySelector(selector);
      if (!el) return;
      if (!fragmentOriginals.has(selector)) {
        var saved = [];
        Array.prototype.forEach.call(el.childNodes, function (n) {
          if (n.nodeType === 3 && n.nodeValue.trim()) saved.push(n.nodeValue);
        });
        fragmentOriginals.set(selector, saved);
      }
      var wanted = FRAGMENTS[selector];
      var index = 0;
      Array.prototype.forEach.call(el.childNodes, function (n) {
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        if (index < wanted.length) n.nodeValue = " " + wanted[index++] + " ";
      });
    });
  }

  function restoreFragments() {
    fragmentOriginals.forEach(function (saved, selector) {
      var el = document.querySelector(selector);
      if (!el) return;
      var index = 0;
      Array.prototype.forEach.call(el.childNodes, function (n) {
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        if (index < saved.length) n.nodeValue = saved[index++];
      });
    });
    fragmentOriginals.clear();
  }

  var originals = new WeakMap(); // node/attribute holder -> original value
  var blockOriginals = new Map(); // selector -> original innerHTML
  var current = "en";
  var observers = [];

  function remembered(node) {
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    return originals.get(node);
  }

  function translateText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !/[A-Za-z]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        var parent = n.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest("script,style,.arabic")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var original = remembered(n);
      var key = original.trim();
      if (!key) return;
      var hit = ATOMIC[key];
      if (!hit) return;
      n.nodeValue = original.replace(key, hit);
    });
  }

  function translateAttrs(root) {
    var ATTRS = ["placeholder", "title", "aria-label"];
    root.querySelectorAll("*").forEach(function (el) {
      ATTRS.forEach(function (attr) {
        var value = el.getAttribute(attr);
        if (!value) return;
        var store = el.dataset.langOrig || (el.dataset.langOrig = "{}");
        var map;
        try {
          map = JSON.parse(store);
        } catch (e) {
          map = {};
        }
        if (!(attr in map)) {
          map[attr] = value;
          el.dataset.langOrig = JSON.stringify(map);
        }
        var hit = ATOMIC[value.trim()];
        if (hit) el.setAttribute(attr, hit);
        else if (map[attr]) el.setAttribute(attr, map[attr]);
      });
    });
  }

  function applyBlocks() {
    Object.keys(BLOCKS).forEach(function (selector) {
      var el = document.querySelector(selector);
      if (!el) return;
      if (!blockOriginals.has(selector)) blockOriginals.set(selector, el.innerHTML);
      el.innerHTML = BLOCKS[selector]();
    });
  }

  function restoreBlocks() {
    blockOriginals.forEach(function (html, selector) {
      var el = document.querySelector(selector);
      if (el) el.innerHTML = html;
    });
    blockOriginals.clear();
  }

  function restoreText(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    while (walker.nextNode()) {
      var n = walker.currentNode;
      if (originals.has(n)) n.nodeValue = originals.get(n);
    }
  }

  function restoreAttrs(root) {
    root.querySelectorAll("[data-lang-orig]").forEach(function (el) {
      var map;
      try {
        map = JSON.parse(el.dataset.langOrig);
      } catch (e) {
        return;
      }
      Object.keys(map).forEach(function (attr) {
        el.setAttribute(attr, map[attr]);
      });
      delete el.dataset.langOrig;
    });
  }

  function setDocumentLanguage(lang) {
    var html = document.documentElement;
    html.lang = lang === "ar" ? "ar" : "en";
    html.dir = lang === "ar" ? "rtl" : "ltr";
    document.title =
      lang === "ar"
        ? "حوار — تعلّم العربية والمحادثة"
        : "Hiwar (حوار) — Arabic Learning & Conversation";
  }

  function setLang(lang) {
    var next = lang === "ar" ? "ar" : "en";
    var root = document.body;
    if (next === current && originals) {
      // still re-apply: dynamic markup may have been re-rendered since
    }
    if (next === "ar") {
      translateText(root);
      translateAttrs(root);
      applyBlocks();
      applyFragments();
      translateText(root); // strings that live inside a replaced block
    } else {
      restoreBlocks();
      restoreFragments();
      restoreText(root);
      restoreAttrs(root);
    }
    current = next;
    setDocumentLanguage(next);
    if (next === "ar") startWatching();
    else stopWatching();
    try {
      localStorage.setItem(KEY, next);
    } catch (e) {
      /* private mode: language just won't persist */
    }
    observers.forEach(function (fn) {
      try {
        fn(next);
      } catch (e) {
        /* a listener must never break the switch */
      }
    });
    return next;
  }

  function t(english) {
    if (current !== "ar") return english;
    return ATOMIC[english] || english;
  }

  /* The app re-renders panels (quiz, dictionary, summary) long after load, so a
     light observer re-applies the table to fresh markup. It is only installed
     while Arabic is active, and the guard stops our own edits from re-triggering
     it. */
  var observer = null;
  var applying = false;
  var timer = null;

  function startWatching() {
    if (observer) return;
    observer = new MutationObserver(function () {
      if (applying || current !== "ar") return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        applying = true;
        translateText(document.body);
        translateAttrs(document.body);
        setTimeout(function () {
          applying = false;
        }, 0);
      }, 150);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function stopWatching() {
    if (!observer) return;
    observer.disconnect();
    observer = null;
    clearTimeout(timer);
  }

  window.HiwarI18n = {
    get lang() {
      return current;
    },
    t: t,
    setLang: setLang,
    onChange: function (fn) {
      observers.push(fn);
    },
    /* Re-run translation after the app renders new markup (a fresh quiz, a new
       panel) without flipping the whole document again. */
    refresh: function () {
      if (current === "ar") {
        translateText(document.body);
        translateAttrs(document.body);
      }
    }
  };

  var saved = "en";
  try {
    saved = localStorage.getItem(KEY) === "ar" ? "ar" : "en";
  } catch (e) {
    saved = "en";
  }
  current = "en";
  setDocumentLanguage(saved);
  if (saved === "ar") {
    document.addEventListener("DOMContentLoaded", function () {
      setLang("ar");
    });
  }
})();
