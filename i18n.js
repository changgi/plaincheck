/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 원고": "01 — Text",
"02 — 판정": "02 — Verdict",
"03 — 문장": "03 — Sentences",
"04 — 낱말": "04 — Words",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"110자": "110 chars",
"11문장 · 525자": "11 sentences · 525 chars",
"48자": "48 chars",
"5종": "5 terms",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Plaincheck 홈": "Plaincheck home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"“되어진다”·“에 의해”·“되는 것이다”처럼 행위자가 사라지는 표현은 피동으로, “에 대한”·“에 있어”·“할 수 있는”처럼 영어 문장을 옮길 때 생기는 표현은 번역투로 셉니다. 어려운 낱말은 사전에 있는 것만 찾으므로, 사전에 없는 말은 지적되지 않습니다.": "Phrases that make the actor disappear — “is made to be”, “by”, “is the thing that” — count as passive, while phrases that come from translating an English sentence — “with regard to”, “in terms of”, “that can be” — count as formalese. Hard words are found only when they are in the built-in list; a word outside it is not flagged.",
"가장 긴": "Longest",
"가장 긴 문장": "Longest",
"공공언어 문장 판정": "Plain-language verdict",
"공문·보도자료": "Notice or press release",
"공문·보도자료·안내문을 그대로 넣으면 문장마다 여덟 신호 — 문장 길이, 한 문장 한 가지, 피동, 번역투·상투어, 어려운 말, 약어, 수치·단위 표기, 문체 — 를 견주어 어느 문장이 한 번에 읽히지 않는지 가려냅니다. 지적한 문장은 어느 자리가 문제인지 표시하고, 어려운 낱말은 쉬운 말과 함께 모아 줍니다. 원고는 저장되지도 전송되지도 않습니다.": "Paste a public notice, a press release or a guidance note as it is and Plaincheck weighs every sentence against eight signals — length, one idea to a sentence, passive voice, formalese, jargon, abbreviations, numbers and units, and voice — then names the sentences that are not read at one pass. A flagged sentence shows which part is the problem, and the hard words are gathered with plainer ones. The text is neither stored nor sent.",
"공문·보도자료의 문장 길이·피동·번역투·어려운 말을 여덟 신호로 판정하고, 고칠 문장과 낱말을 한 줄씩 짚는 정적 페이지입니다. 원고를 저장하거나 어디로 보내지 않습니다.": "A static page that judges length, passive voice, formalese and jargon in a public notice in eight signals, and marks the sentence and the word to fix. It neither stores nor sends the text.",
"규칙": "Rules",
"글자": "Chars",
"기준 초과": "Over limit",
"길이": "Length",
"길이 기준": "Length limit",
"길이·번역투": "Length, formalese",
"나온 횟수": "Times",
"낮음": "Low",
"낱말": "Words",
"내 원고 넣기": "Try my own text",
"넉넉하게 — 한글 100자 · 영문 32낱말": "Roomier — Korean 100 chars · English 32 words",
"높음": "High",
"막대 하나가 문장 하나이고, 길이는 글자 수(영문은 낱말 수)입니다. 기준을 넘은 문장은 붉게, 지적이 있는 문장은 표시가 붙습니다. 아래 목록은 지적한 문장만 골라 문제 자리를 표시합니다.": "One bar is one sentence, measured in characters (words in English). A sentence over the limit turns red; a flagged sentence is marked. The list below keeps only the flagged sentences and shows the part to fix.",
"만든 사람": "Made by",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장": "Sentences",
"문장 길이": "Length",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(문장 수·규칙 언어·길이 기준·규칙 버전)을 함께 적습니다. 이 보고서는 문장을 고쳐 쓰지 않고, 고칠 자리와 근거만 남깁니다.": "Every sentence carries the conditions it came from — sentence count, rule language, length limit and rule version. This report does not rewrite the text; it leaves the places to fix and the reason.",
"문장마다 어디가 길고, 어디가 걸리나": "Where each sentence runs long or catches",
"문장은 마침표·물음표·느낌표로 끊고, 줄바꿈도 문장 경계로 봅니다. 한글 80자·영문 25낱말이 넘으면 길이에서 지적하고, 그 기준은 화면에서 바꿀 수 있습니다.": "Sentences end at a full stop, question mark or exclamation mark; a line break also ends a sentence. Korean over 80 characters and English over 25 words are flagged for length, and the limit can be changed on the page.",
"문장은 한 번에 읽히는가": "Is the sentence read at one pass",
"문장인가": "read?",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "version",
"번역투": "Formalese",
"번역투·어려운 말": "Formalese, jargon",
"보고서": "Report",
"보통": "Medium",
"보통 — 한글 80자 · 영문 25낱말": "Standard — Korean 80 chars · English 25 words",
"붙여넣은 원고는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 공문입니다.": "A pasted text is read inside the browser only, and nothing is stored when the verdict is done. The report and CSV are made only when the visitor saves them. Every sample is a fictional notice of a fictional institution.",
"비우기": "Clear",
"사용 안내": "Guide",
"숫자에 조건을 붙여": "A number with its conditions",
"쉬운 말": "Plain word",
"심각도 필터": "Severity filter",
"어느 문장부터 고칠까": "Which sentence to fix first",
"어려운 말": "Jargon",
"어려운 말은 쉬운 말로": "Hard words, in plain words",
"언어 규칙": "rule sets",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"영문 규칙": "English rules",
"원고": "Text",
"원고 넣기로 바로 가기": "Skip to the text input",
"원고 파일 고르기": "Choose a text file",
"원고는 남지 않는다": "The text does not stay",
"원고를 그대로 넣으세요": "Paste the text as it is",
"원고에 맞춰 자동": "Match the text",
"원고에서 찾은 어려운 낱말과 그 자리입니다. 같은 낱말이 여러 번 나오면 한 번만 바꾸면 되도록 몇 번 나왔는지 함께 셉니다. 쉬운 말은 제안이며, 문맥에 따라 다른 말이 더 맞을 수 있습니다.": "The hard words found in the text and where they sit. A word that repeats is counted, so it can be changed in one sweep. The plainer word is a suggestion; the context may call for another.",
"이 도구는 문장의 모양만 봅니다. 내용이 사실인지, 법령 조항을 정확히 인용했는지, 독자가 누구인지는 판정하지 못합니다. 고친 문장은 담당자가 소리 내어 읽어 확인하는 것이 마지막 단계입니다.": "This tool sees the shape of sentences only. It cannot judge whether the content is true, whether an article is cited correctly, or who the reader is. The last step is for a person to read the revised text aloud.",
"이 도구는 브라우저에서 문장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the sentences in your browser. Please turn on JavaScript.",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"읽기 정합 점수": "Readability score",
"읽히는": "Will it be",
"읽힘": "Reads",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(내용이 맞는지, 법령을 정확히 인용했는지, 독자가 누구인지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the tool always states what it cannot see: whether the content is true, whether the statute is cited correctly, and who the reader is.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 원고를 다시 넣어 점수와 지적 문장 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, put the same text back in and record how the score and the number of flagged sentences moved.",
"주요 섹션": "Main sections",
"지적": "Flags",
"지적 8문장": "8 flagged sentences",
"지적 기준을 바꾸면 같은 원고를 다시 셉니다.": "Change the limit and the same text is counted again.",
"지적 문장": "Flagged",
"지적 있음": "Flagged",
"지적 필터": "Flag filter",
"지적한 문장": "Flagged sentences",
"짧게 — 한글 60자 · 영문 18낱말": "Short — Korean 60 chars · English 18 words",
"찾은 낱말": "Words found",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "signals",
"판정하기": "Judge",
"평균": "Average",
"평균 길이": "Average",
"표본 · 한빛공단 교육 안내문": "Sample · Hanbit Corporation notice (in Korean)",
"표본 — 다듬은 공문": "Sample — a notice in plain words",
"표본 — 손볼 곳이 많은 공문": "Sample — a notice with work to do",
"표본 공문 판정 요약": "Sample notice verdict summary",
"피동": "Passive",
"피동과 번역투를 따로 센다": "Passive and formalese, counted apart",
"한 문장 한 가지": "One idea",
"한 줄이 한 문장이거나, 마침표로 끝나는 글을 그대로 붙여넣어도 됩니다. 날짜 안의 마침표(2026. 12. 18.)는 문장 끝으로 보지 않습니다. 원고의 언어를 스스로 알아보고 한글·영문 규칙을 각각 적용합니다.": "One line may be one sentence, or paste running text that ends with full stops. A full stop inside a date (2026. 12. 18.) is not taken as the end of a sentence. The tool detects the language of the text and applies the Korean or the English rules.",
"한글 80자(영문 25낱말)를 넘는 문장은 길이에서 지적합니다. 한 문장에 연결말이 두 번 넘게 나오면 한 문장에 두 가지를 담았다고 봅니다. 이 기준은 화면에서 바꿀 수 있으며, 법령이 아니라 읽기 부담을 줄이려고 이 도구가 정한 값입니다.": "A Korean sentence over 80 characters (English over 25 words) is flagged for length. Two or more joiners in one sentence count as two ideas in one place. The limit can be changed on the page; it is a working rule of this tool, chosen to cut reading load, not statute.",
"한글 규칙": "Korean rules",
"할 일": "To do",
"확인 목록": "Check list"
};
  var RULES = [];
  var TITLE_EN = "Plaincheck — Will this sentence be read?";
  var META_EN = {"og:locale": "en_US", "og:title": "Will this sentence be read?", "og:description": "Paste a public notice and Plaincheck judges eight signals — length, one idea, passive, formalese, jargon, abbreviations, numbers, voice — and marks the sentence and the word to fix. The text never leaves the browser.", "twitter:title": "Plaincheck — Will this sentence be read?", "twitter:description": "Which sentence is not read at one pass. In the browser only.", "description": "Paste a public notice, press release or guidance note and Plaincheck judges eight plain-language signals and marks the sentences and words to fix. The text never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
