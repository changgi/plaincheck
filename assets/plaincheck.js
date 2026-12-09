/*!
 * plaincheck.js — Plaincheck 판정 엔진. 브라우저 밖으로 아무것도 보내지 않는다.
 *
 * 공문·보도자료·안내문을 문장 단위로 읽어 여덟 신호로 판정한다.
 *   S1 문장 길이(20) S2 한 문장 한 가지(15) S3 피동(15) S4 번역투·상투어(10)
 *   S5 어려운 말(10) S6 약어(10) S7 수치·단위 표기(10) S8 문체 일관성(10)
 * 한글 원고와 영문 원고를 각각의 규칙으로 판정한다(원고 언어를 스스로 알아본다).
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const SIGNALS = [
  { key: "length", max: 20, ko: "문장 길이", en: "Length" },
  { key: "connect", max: 15, ko: "한 문장 한 가지", en: "One idea" },
  { key: "passive", max: 15, ko: "피동", en: "Passive" },
  { key: "formal", max: 10, ko: "번역투·상투어", en: "Formalese" },
  { key: "hard", max: 10, ko: "어려운 말", en: "Jargon" },
  { key: "abbr", max: 10, ko: "약어", en: "Abbreviations" },
  { key: "numbers", max: 10, ko: "수치·단위", en: "Numbers" },
  { key: "style", max: 10, ko: "문체", en: "Consistency" },
];

const GRADES = [[95, "A+"], [90, "A"], [85, "B+"], [80, "B"], [70, "C"], [60, "D"], [0, "F"]];
export const gradeOf = (score) => GRADES.find(([min]) => score >= min)[1];
export const round1 = (v) => Math.round(v * 10) / 10;

/* ── 어려운 말 사전 ──────────────────────────────────────────── */
export const LEXICON_KO = [
  ["기재", "적기"], ["상기", "위"], ["금일", "오늘"], ["명일", "내일"],
  ["작일", "어제"], ["금번", "이번"], ["차기", "다음"], ["향후", "앞으로"], ["여하", "어떻게"],
  ["부득이", "어쩔 수 없이"], ["가급적", "될 수 있으면"], ["소정", "정해진"], ["수령", "받기"],
  ["송부", "보내기"], ["회신", "답장"], ["상이", "다름"], ["미비", "부족"], ["기타", "그 밖"],
  ["도모", "꾀하기"], ["배제", "빼기"], ["기인", "까닭"], ["용이", "쉬움"],
  ["초래", "일으킴"], ["증대", "늘어남"], ["감축", "줄임"], ["추후", "나중에"], ["잔여", "남은"],
  ["무단", "허락 없이"], ["임의", "마음대로"], ["대두", "생김"], ["불구하고", "그런데도"], ["활용", "이용"], ["참고", "보기"], ["기초", "바탕"],
];

export const LEXICON_EN = [
  ["utilize", "use"], ["commence", "start"], ["terminate", "end"], ["facilitate", "help"],
  ["endeavor", "try"], ["approximately", "about"], ["sufficient", "enough"], ["prior to", "before"],
  ["subsequent to", "after"], ["in the event that", "if"], ["pursuant to", "under"], ["herein", "here"],
  ["aforementioned", "this"], ["shall", "must"], ["aggregate", "total"], ["disseminate", "share"],
  ["procure", "buy"], ["remuneration", "pay"], ["with regard to", "about"], ["with respect to", "about"],
  ["for the purpose of", "to"], ["in order to", "to"], ["it is important to note that", "note that"],
  ["provide", "give"], ["ensure", "make sure"], ["demonstrate", "show"], ["implement", "carry out"],
  ["additional", "more"], ["numerous", "many"], ["regarding", "about"],
];

const CONNECT_KO = /(및|또는|그리고|또한|아울러|하며|하고|하거나|그러나|따라서|한편|이외에도|이와\s?같이)/g;
const CONNECT_EN = /\b(and|or|but|also|moreover|furthermore|in addition|as well as)\b/gi;

const PASSIVE_KO = /(되어\s?진|되어\s?집|되어\s?있|지게\s?(된다|됩니다)|에\s?의해|에\s?의하여|받게\s?(된다|됩니다)|여겨진|보여진|되는\s?것이|하여진|되는\s?바|됨|되었음|지어|지운|지워)/g;
const PASSIVE_EN = /\b(was|were|is|are|be|been|being)\s+(\w+ed|written|made|given|taken|held|done|shown|found|seen|known|set|put|sent|kept|left|built|chosen)\b/gi;

const FORMAL_KO = /(에\s?대한|에\s?대해|에\s?대하여|에\s?있어|에\s?있어서|의\s?경우|에\s?의하면|할\s?수\s?있는|라는\s?점|에\s?관한|와\s?관련하여|과\s?관련한|를\s?통해|을\s?통해|에서의|에로의|에\s?따른)/g;
const FORMAL_EN = /\b(in order to|with regard to|with respect to|it is important to note|in the event that|prior to|subsequent to|for the purpose of|pursuant to|aforementioned|herein|thereof)\b/gi;

const DATE_PATTERNS = [
  { key: "iso", re: /\b\d{4}-\d{2}-\d{2}\b/g },
  { key: "dot", re: /\b\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\.?/g },
  { key: "kor", re: /\b\d{1,2}월\s?\d{1,2}일/g },
  { key: "slash", re: /\b\d{4}\/\d{1,2}\/\d{1,2}\b/g },
  { key: "us", re: /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\b/g },
];

const STYLE_KO = {
  polite: /(습니다|ㅂ니다|입니다|하십시오|하시기\s?바랍니다|주시기\s?바랍니다|드립니다|해\s?주세요)[.!?]?$/,
  plain: /(한다|된다|이다|있다|없다|이다|한다\.|된다\.)[.!?]?$/,
  clipped: /(함|음|됨|임|였음|었음)[.!?]?$/,
};

const SEVERITY = {
  long: "med", very_long: "high", many_connectives: "med",
  passive: "med", formal: "med", hardword: "low",
  acronym_unexpanded: "med", date_mixed: "low", unit_mixed: "low",
  style_mixed: "med", empty: "high",
};

export function detectLang(text) {
  const s = String(text || "");
  const ko = (s.match(/[\uac00-\ud7af]/g) || []).length;
  const en = (s.match(/[A-Za-z]/g) || []).length;
  return ko > 0 && ko * 3 >= en ? "ko" : "en";
}

export function splitSentences(text) {
  const out = [];
  /* 날짜·소수의 마침표를 잠시 가려 문장이 거기서 끊기지 않게 한다(2026. 12. 18., 3.5%). */
  const guards = [];
  const guard = (m) => { guards.push(m); return `\u0002${guards.length - 1}\u0002`; };
  const masked = String(text || "")
    .replace(/\r/g, "")
    .replace(/\d{4}\.\s?\d{1,2}\.\s?\d{1,2}\.?/g, guard)
    .replace(/\d\.(?=\s?\d)/g, guard);
  const restore = (s) => s.replace(/\u0002(\d+)\u0002/g, (_, i) => guards[Number(i)] || "");
  const lines = masked.split(/\n+/);
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    let parts;
    if (/^[#>\-*]/.test(t)) {
      parts = [t.replace(/^[#>\-*]+\s*/, "")];
    } else {
      parts = t.split(/(?<=[.!?])\s+/);
    }
    for (const p of parts) {
      const s = restore(p.trim());
      if (s) out.push(s);
    }
  }
  return out;
}

const countMatches = (text, re) => {
  const r = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  const m = text.match(r);
  return m ? m.length : 0;
};

function spansOf(text, re) {
  const spans = [];
  const r = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  let m;
  while ((m = r.exec(text)) !== null) {
    spans.push([m.index, m.index + m[0].length]);
    if (m.index === r.lastIndex) r.lastIndex += 1;
  }
  return spans;
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

export function analyze(text, opts = {}) {
  const raw = String(text || "");
  if (!raw.trim()) return { ok: false, error: "empty" };
  const lang = opts.lang === "ko" || opts.lang === "en" ? opts.lang : detectLang(raw);
  const ko = lang === "ko";
  const sentences = splitSentences(raw).map((s, i) => ({ i, text: s, flags: [] }));

  if (!sentences.length) return { ok: false, error: "empty" };

  const issues = [];
  const mark = (si, code, spans = [], detail = "") => {
    sentences[si].flags.push(code);
    issues.push({ code, index: si, spans, detail });
  };

  const lenLimit = Math.max(20, Math.min(200, Number(opts.lenLimit) || (ko ? 80 : 25)));
  const hardwords = new Map();
  const acronyms = new Map();
  const dates = new Map();
  const units = new Set();
  const styles = { polite: 0, plain: 0, clipped: 0 };
  const enStyles = { shall: 0, must: 0, should: 0, may: 0 };
  let hardTotal = 0;

  sentences.forEach((s) => {
    const txt = s.text;
    s.chars = txt.replace(/\s/g, "").length;
    s.words = txt.split(/\s+/).filter(Boolean).length;

    // S1 길이
    const len = ko ? s.chars : s.words;
    if (len > lenLimit * 1.35) mark(s.i, "very_long", [[0, 0]], `${len}`);
    else if (len > lenLimit) mark(s.i, "long", [[0, 0]], `${len}`);

    // S2 접속·나열
    const connectives = countMatches(txt, ko ? CONNECT_KO : CONNECT_EN);
    if (connectives >= 2) mark(s.i, "many_connectives", spansOf(txt, ko ? CONNECT_KO : CONNECT_EN), `${connectives}`);

    // S3 피동
    const passive = spansOf(txt, ko ? PASSIVE_KO : PASSIVE_EN);
    if (passive.length) mark(s.i, "passive", passive);

    // S4 번역투·상투어
    const formal = spansOf(txt, ko ? FORMAL_KO : FORMAL_EN);
    if (formal.length) mark(s.i, "formal", formal);

    // S5 어려운 말
    const dict = ko ? LEXICON_KO : LEXICON_EN;
    for (const [term, plain] of dict) {
      const re = ko ? new RegExp(`(?:^|[\\s(\\[「『"',·])${term}`, "g") : new RegExp(`\\b${term}\\b`, "gi");
      const sp = spansOf(txt, re);
      if (!sp.length) continue;
      hardTotal += sp.length;
      mark(s.i, "hardword", sp, term);
      const key = `${term}|${plain}`;
      if (!hardwords.has(key)) hardwords.set(key, { term, plain, count: 0, sentences: [] });
      const h = hardwords.get(key);
      h.count += sp.length;
      h.sentences.push(s.i);
    }

    // S6 약어 (문서 단위로 모은다)
    const acronymMatches = txt.match(/\b[A-Z]{2,6}\b/g) || [];
    for (const a of acronymMatches) {
      if (!acronyms.has(a)) acronyms.set(a, { term: a, expanded: false, count: 0, sentences: [] });
      const rec = acronyms.get(a);
      rec.count += 1;
      if (rec.sentences[rec.sentences.length - 1] !== s.i) rec.sentences.push(s.i);
      // 바로 옆 괄호에 풀이가 있으면 편다 — PIPA(개인정보 보호법) 또는 개인정보 보호법(PIPA)
      const idx = txt.indexOf(a);
      const around = txt.slice(Math.max(0, idx - 30), idx + a.length + 40);
      if (new RegExp(`\\(\\s*[^)]{2,}\\s*\\)`).test(around) || new RegExp(`[가-힣]{2,}\\s*\\(${a}\\)`).test(around)) rec.expanded = true;
    }

    // S7 수치·단위 표기 (문서 단위)
    for (const p of DATE_PATTERNS) {
      const m = txt.match(p.re);
      if (m) dates.set(p.key, (dates.get(p.key) || 0) + m.length);
    }
    if (/[%％]/.test(txt)) units.add("percent");
    if (/퍼센트/.test(txt)) units.add("percent-word");
    if (/\d\s?(kg|km|cm|mm|㎡|m2|MB|GB)\b/i.test(txt)) units.add("unit");
    if (/\d(kg|km|cm|mm|㎡|MB|GB)\b/i.test(txt)) units.add("unit-glued");

    // S8 문체
    if (ko) {
      if (STYLE_KO.polite.test(txt)) styles.polite += 1;
      else if (STYLE_KO.clipped.test(txt)) styles.clipped += 1;
      else if (STYLE_KO.plain.test(txt)) styles.plain += 1;
    } else {
      for (const m of ["shall", "must", "should", "may"]) {
        if (new RegExp(`\\b${m}\\b`, "i").test(txt)) enStyles[m] += 1;
      }
    }

    // 빈 문장
    if (!txt.replace(/[\s.,;:!?·—-]/g, "")) mark(s.i, "empty", []);
  });

  // ── 축 채점 ────────────────────────────────────────────────
  const axes = {};
  const n = sentences.length;
  const wLength = sentences.map((s) => {
    const len = ko ? s.chars : s.words;
    if (len > lenLimit * 1.35) return 1;
    if (len > lenLimit) return 0.7;
    return len > lenLimit * 0.7 ? 0.3 : 0;
  });
  axes.length = round1(20 * (1 - mean(wLength)));

  const wConnect = sentences.map((s) => {
    const c = countMatches(s.text, ko ? CONNECT_KO : CONNECT_EN);
    return c >= 4 ? 1 : c === 3 ? 0.75 : c === 2 ? 0.45 : c === 1 ? 0.15 : 0;
  });
  axes.connect = round1(15 * (1 - mean(wConnect)));

  const wPassive = sentences.map((s) => clamp01(spansOf(s.text, ko ? PASSIVE_KO : PASSIVE_EN).length * 0.6));
  axes.passive = round1(15 * (1 - mean(wPassive)));

  const wFormal = sentences.map((s) => clamp01(spansOf(s.text, ko ? FORMAL_KO : FORMAL_EN).length * 0.5));
  axes.formal = round1(10 * (1 - mean(wFormal)));

  const wHard = sentences.map((s) => clamp01(s.flags.filter((f) => f === "hardword").length * 0.5));
  axes.hard = round1(10 * (1 - mean(wHard)));

  const acroList = [...acronyms.values()];
  const unexpanded = acroList.filter((a) => !a.expanded);
  const acroWeight = acroList.length ? unexpanded.length / acroList.length : 0;
  if (unexpanded.length) {
    for (const a of unexpanded) mark(a.sentences[0], "acronym_unexpanded", [], a.term);
  }
  axes.abbr = round1(10 * (1 - acroWeight));

  const dateFamilies = [...dates.keys()];
  const unitMix = (units.has("percent") && units.has("percent-word")) || (units.has("unit") && units.has("unit-glued"));
  const numberWeight = clamp01((dateFamilies.length > 1 ? (dateFamilies.length - 1) * 0.4 : 0) + (unitMix ? 0.4 : 0));
  if (dateFamilies.length > 1) issues.push({ code: "date_mixed", index: -1, spans: [], detail: dateFamilies.join("/") });
  if (unitMix) issues.push({ code: "unit_mixed", index: -1, spans: [], detail: [...units].join("/") });
  axes.numbers = round1(10 * (1 - numberWeight));

  let styleWeight = 0;
  if (ko) {
    const total = styles.polite + styles.plain + styles.clipped;
    const shares = [styles.polite, styles.plain, styles.clipped].filter((v) => v > 0).map((v) => v / total);
    if (shares.length >= 3) styleWeight = 1;
    else if (shares.length === 2 && Math.min(...shares) >= 0.2) styleWeight = 0.7;
  } else {
    const used = Object.values(enStyles).filter((v) => v > 0);
    if (used.length >= 3) styleWeight = 0.9;
    else if (used.length === 2 && Math.min(...used) >= 2) styleWeight = 0.6;
  }
  if (styleWeight > 0) issues.push({ code: "style_mixed", index: -1, spans: [], detail: ko ? "습니다/한다/함" : "shall/must/should" });
  axes.style = round1(10 * (1 - styleWeight));

  const score = round1(SIGNALS.reduce((a, s) => a + axes[s.key], 0));

  // ── 발견 묶음 ──────────────────────────────────────────────
  const grouped = new Map();
  for (const x of issues) {
    if (!grouped.has(x.code)) grouped.set(x.code, []);
    grouped.get(x.code).push(x);
  }
  const findings = [];
  for (const [code, list] of grouped) {
    const rows = [...new Set(list.filter((x) => x.index >= 0).map((x) => x.index + 1))];
    findings.push({
      code,
      severity: SEVERITY[code] || "low",
      count: list.length,
      rows,
      data: { n: list.length, sample: list.filter((x) => x.detail).slice(0, 3).map((x) => x.detail), sentences: rows.slice(0, 6) },
    });
  }
  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || b.count - a.count);

  const lexicon = [...hardwords.values()].sort((a, b) => b.count - a.count || a.term.localeCompare(b.term));
  const high = findings.filter((f) => f.severity === "high").length;
  const band = score >= 95 && high === 0 ? "ready" : score >= 70 ? "partial" : "poor";
  const chars = sentences.reduce((a, s) => a + s.chars, 0);

  return {
    ok: true,
    lang,
    ruleDate: RULE_DATE,
    version: VERSION,
    lenLimit,
    total: n,
    sentences,
    axes,
    score,
    grade: gradeOf(score),
    findings,
    lexicon,
    acronyms: acroList,
    dates: [...dates.entries()].map(([k, v]) => ({ key: k, count: v })),
    stats: {
      words: sentences.reduce((a, s) => a + s.words, 0),
      chars,
      avgChars: Math.round(chars / n),
      maxChars: Math.max(...sentences.map((s) => s.chars)),
      long: sentences.filter((s) => s.flags.includes("long") || s.flags.includes("very_long")).length,
      passive: sentences.filter((s) => s.flags.includes("passive")).length,
      formal: sentences.filter((s) => s.flags.includes("formal")).length,
      hard: hardTotal,
      hardTerms: lexicon.length,
      acronyms: acroList.length,
      unexpanded: unexpanded.length,
      dateFamilies: dateFamilies.length,
      styles: ko ? [styles.polite, styles.plain, styles.clipped] : Object.values(enStyles),
      flagged: sentences.filter((s) => s.flags.length).length,
      problems: issues.filter((x) => x.index >= 0).length,
      highCount: findings.filter((f) => f.severity === "high").length,
      medCount: findings.filter((f) => f.severity === "med").length,
      lowCount: findings.filter((f) => f.severity === "low").length,
    },
    band,
  };
}

export function toCsv(result, lang = "ko") {
  const ko = lang !== "en";
  const head = ko ? ["문장", "글자", "낱말", "지적"] : ["Sentence", "Chars", "Words", "Flags"];
  const lines = [head.join(",")];
  for (const s of result.sentences) {
    const cells = [s.i + 1, s.chars, s.words, [...new Set(s.flags)].join(" ")];
    lines.push(cells.map((c) => {
      const str = String(c ?? "");
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    }).join(","));
  }
  return "\ufeff" + lines.join("\r\n") + "\r\n";
}

/* 한 문장 안에서 문제 자리를 표시한다(화면이 <mark> 로 그린다). */
export function explainSentence(text, lang = "ko") {
  const ko = lang === "ko";
  const spans = [];
  const push = (list, code) => list.forEach(([start, end]) => spans.push({ start, end, code }));
  push(spansOf(text, ko ? PASSIVE_KO : PASSIVE_EN), "passive");
  push(spansOf(text, ko ? FORMAL_KO : FORMAL_EN), "formal");
  push(spansOf(text, ko ? CONNECT_KO : CONNECT_EN), "connect");
  for (const [term, plain] of (ko ? LEXICON_KO : LEXICON_EN)) {
    const re = ko ? new RegExp(`(?:^|[\\s(\\[「『"',·])${term}`, "g") : new RegExp(`\\b${term}\\b`, "gi");
    push(spansOf(text, re).map(([a, b]) => [a, b]).map(([a, b]) => [text[a] === " " || /[("'·]/.test(text[a]) ? a + 1 : a, b]), "hardword");
  }
  spans.sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  for (const sp of spans) {
    const last = out[out.length - 1];
    if (last && sp.start < last.end) continue;
    out.push(sp);
  }
  return out;
}
