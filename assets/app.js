/*!
 * app.js — Plaincheck 화면. 셈은 plaincheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, explainSentence, detectLang, SIGNALS, VERSION, RULE_DATE } from "./plaincheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const unitLen = (n) => (EN ? `${NF.format(n)} w` : `${NF.format(n)}자`);

const T = {
  ko: {
    ready: (s) => `문장 ${NF.format(s.total)}개 · ${NF.format(s.stats.chars)}자 · ${s.lang === "ko" ? "한글 규칙" : "영문 규칙"} · 길이 기준 ${s.lenLimit}자`,
    empty: "원고를 기다리는 중입니다.",
    noDoc: "판정할 원고가 없습니다.",
    emptyTable: "원고에 읽을 문장이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 사람이 소리 내어 읽어 보는 몫입니다.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      very_long: {
        title: () => "한 문장이 너무 깁니다",
        text: (d) => `${NF.format(d.n)}개 문장이 길이 기준을 크게 넘습니다(문장 ${d.sentences.join(", ")}). 두 문장으로 끊으세요.`,
      },
      long: {
        title: () => "길이 기준을 넘었습니다",
        text: (d) => `${NF.format(d.n)}개 문장이 기준을 넘습니다(문장 ${d.sentences.join(", ")}). 수식어를 덜어 내거나 끊어 보세요.`,
      },
      many_connectives: {
        title: () => "한 문장에 두 가지가 담겼습니다",
        text: (d) => `${NF.format(d.n)}개 문장에 연결말이 두 번 넘게 나옵니다(문장 ${d.sentences.join(", ")}). 한 문장에 한 가지만 담으세요.`,
      },
      passive: {
        title: () => "행위자가 사라지는 표현이 있습니다",
        text: (d) => `${NF.format(d.n)}개 문장에 "되어진다"·"에 의해" 같은 피동이 있습니다(문장 ${d.sentences.join(", ")}). 누가 하는지 밝히세요.`,
      },
      formal: {
        title: () => "번역투·상투어가 있습니다",
        text: (d) => `${NF.format(d.n)}개 문장에 "에 대한"·"에 있어" 같은 번역투가 있습니다(문장 ${d.sentences.join(", ")}). 쉬운 말로 바꾸세요.`,
      },
      hardword: {
        title: () => "어려운 낱말이 있습니다",
        text: (d) => `${NF.format(d.n)}자리에서 어려운 낱말을 찾았습니다(${d.sample.join(", ") || "—"}). 아래 낱말 표의 쉬운 말로 바꿔 보세요.`,
      },
      acronym_unexpanded: {
        title: () => "약어를 풀지 않았습니다",
        text: (d) => `${d.sample.join(", ") || "약어"}를 처음 쓸 때 뜻을 괄호로 풀어 주세요. 모르는 독자는 여기서 읽기를 멈춥니다.`,
      },
      date_mixed: {
        title: () => "날짜 표기가 섞였습니다",
        text: (d) => `한 원고에 ${d.sample.join("·") || "여러"} 형식의 날짜가 섞였습니다. 한 가지 형식으로 맞추세요.`,
      },
      unit_mixed: {
        title: () => "단위 표기가 섞였습니다",
        text: (d) => `퍼센트를 %와 "퍼센트"로, 또는 단위를 붙여 쓰거나 띄어 쓰는 방식이 섞였습니다(${d.sample.join("/") || "—"}). 한 가지로 맞추세요.`,
      },
      style_mixed: {
        title: () => "문체가 섞였습니다",
        text: (d) => `같은 원고에서 "~합니다"·"~한다"·"~함"이 섞여 있습니다(${d.sample.join("/") || "—"}). 한 문체로 맞추세요.`,
      },
      empty: {
        title: () => "빈 문장이 있습니다",
        text: (d) => `${NF.format(d.n)}개 문장에 읽을 내용이 없습니다. 지우세요.`,
      },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 사람이 소리 내어 읽어 보는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      length: "가장 긴 문장부터 두 문장으로 끊습니다. 한 문장에 주어와 서술어를 하나씩만 두면 대개 기준 안에 들어옵니다.",
      connect: "연결말(및·또한·하며)로 이어진 문장을 끊거나, 목록이면 항목으로 나눕니다. 한 문장에 한 가지만 담으세요.",
      passive: "누가 하는지 밝혀 능동으로 씁니다. \"진행되어집니다\"는 \"진행합니다\", \"에 의해 관리됩니다\"는 \"…가 관리합니다\"로.",
      formal: "\"에 대한\"은 \"~을/를\", \"에 있어\"는 \"에서\", \"할 수 있는\"은 \"할 수 있다\"로 줄입니다. 영어 문장을 옮긴 흔적을 지우세요.",
      hard: "낱말 표의 어려운 말을 쉬운 말로 바꿉니다. 같은 낱말이 여러 번 나오면 한 번에 모두 바꾸세요.",
      abbr: "약어를 처음 쓸 때 괄호로 뜻을 풀어 줍니다(예: 개인정보 보호법(PIPA)). 문서 전체에서 같은 약어를 씁니다.",
      numbers: "날짜는 한 형식(2026-12-18)으로, 단위는 띄어 쓰기와 기호를 한 가지로 맞춥니다.",
      style: "문서 전체를 \"~합니다\"체로 맞춥니다. 개조식(\"~함\")을 섞어야 하면 별도 항목으로 나눕니다.",
    },
    report: (r) => {
      const L = [];
      L.push(`${NF.format(r.total)}개 문장(${NF.format(r.chars)}자, ${NF.format(r.stats.words)}낱말)을 ${r.lang === "ko" ? "한글" : "영문"} 규칙, 길이 기준 ${r.lenLimit}${r.lang === "ko" ? "자" : "낱말"}로 여덟 신호에 견주었습니다.`);
      L.push(`평균 문장은 ${NF.format(r.stats.avgChars)}자이고 가장 긴 문장은 ${NF.format(r.stats.maxChars)}자입니다. 길이 기준을 넘은 문장은 ${NF.format(r.stats.long)}개, 지적이 붙은 문장은 ${NF.format(r.stats.flagged)}개입니다.`);
      L.push(`피동이 있는 문장 ${NF.format(r.stats.passive)}개, 번역투가 있는 문장 ${NF.format(r.stats.formal)}개, 어려운 낱말 ${NF.format(r.stats.hard)}자리(${NF.format(r.stats.hardTerms)}종)를 찾았습니다.`);
      L.push(`판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${SIGNALS.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`);
      L.push(`이 도구는 문장의 모양만 봅니다. 내용의 사실 여부, 법령 인용의 정확성, 독자가 누구인지는 판정하지 못합니다. 고친 문장은 담당자가 소리 내어 읽어 확인해야 합니다.`);
      return L;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}문장을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a, b) => `${NF.format(a)} / ${NF.format(b)}문장`,
    markedNote: (n) => `${NF.format(n)}문장`,
    markedEmpty: "조건에 맞는 지적 문장이 없습니다.",
    wordsNote: (n) => `${NF.format(n)}종`,
    wordsEmpty: "어려운 낱말을 찾지 못했습니다.",
    wordsHint: (n) => n ? `모두 ${NF.format(n)}자리입니다. 같은 낱말이 여러 문장에 나오면 한 번에 바꾸세요.` : "—",
    band: {
      ready: "그대로 내도 되는 원고 — 남은 것은 소리 내어 읽어 보는 몫",
      partial: "손볼 문장이 있는 원고 — 가장 긴 문장부터",
      poor: "먼저 고칠 자리가 많은 원고 — 길이와 피동",
    },
    markReason: { passive: "피동", formal: "번역투", hardword: "어려운 말", connect: "연결말" },
    flagReason: { very_long: "길이", long: "길이", many_connectives: "연결말", passive: "피동", formal: "번역투", hardword: "어려운 말", acronym_unexpanded: "약어", date_mixed: "날짜", unit_mixed: "단위", style_mixed: "문체", empty: "빈 문장" },
  },
  en: {
    ready: (s) => `${NF.format(s.total)} sentences · ${NF.format(s.stats.chars)} chars · ${s.lang === "ko" ? "Korean rules" : "English rules"} · limit ${s.lenLimit} words`,
    empty: "Waiting for a document.",
    noDoc: "No document to judge.",
    emptyTable: "The document has no readable sentence.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is for a person to read it aloud.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      very_long: {
        title: () => "A sentence runs far too long",
        text: (d) => `${NF.format(d.n)} sentences pass the limit by a wide margin (sentences ${d.sentences.join(", ")}). Split them in two.`,
      },
      long: {
        title: () => "Over the length limit",
        text: (d) => `${NF.format(d.n)} sentences pass the limit (sentences ${d.sentences.join(", ")}). Cut a qualifier or break the sentence.`,
      },
      many_connectives: {
        title: () => "Two ideas in one sentence",
        text: (d) => `${NF.format(d.n)} sentences join more than one clause (sentences ${d.sentences.join(", ")}). Keep one idea to a sentence.`,
      },
      passive: {
        title: () => "The actor has disappeared",
        text: (d) => `${NF.format(d.n)} sentences use a passive (sentences ${d.sentences.join(", ")}). Say who does it.`,
      },
      formal: {
        title: () => "Formalese and translationese",
        text: (d) => `${NF.format(d.n)} sentences carry phrases such as "with regard to" (sentences ${d.sentences.join(", ")}). Use plain words.`,
      },
      hardword: {
        title: () => "Jargon in the text",
        text: (d) => `${NF.format(d.n)} places use a harder word than needed (${d.sample.join(", ") || "—"}). The word table below gives a plain alternative.`,
      },
      acronym_unexpanded: {
        title: () => "An abbreviation is not explained",
        text: (d) => `Spell out ${d.sample.join(", ") || "the abbreviation"} in brackets at first use. A reader who does not know it stops here.`,
      },
      date_mixed: {
        title: () => "Date formats are mixed",
        text: (d) => `The document mixes ${d.sample.join(" / ") || "several"} date formats. Pick one.`,
      },
      unit_mixed: {
        title: () => "Units are written two ways",
        text: (d) => `Percent signs and words, or spaced and unspaced units, are mixed (${d.sample.join("/") || "—"}). Pick one.`,
      },
      style_mixed: {
        title: () => "The voice changes",
        text: (d) => `"shall", "must", "should" and "may" are mixed (${d.sample.join("/") || "—"}). Keep one modal voice.`,
      },
      empty: {
        title: () => "An empty sentence",
        text: (d) => `${NF.format(d.n)} sentences carry nothing to read. Delete them.`,
      },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is for a person to read it aloud.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      length: "Split the longest sentences in two. One subject and one verb per sentence usually brings it under the limit.",
      connect: "Break sentences joined by and/but/also, or turn the list into bullets. Keep one idea to a sentence.",
      passive: "Name the actor and use the active voice. \"will be conducted\" becomes \"we will run\".",
      formal: "\"With regard to\" becomes \"about\", \"in order to\" becomes \"to\", \"prior to\" becomes \"before\". Remove the trace of the source sentence.",
      hard: "Replace the words in the table with their plain alternatives. When a word repeats, change every place at once.",
      abbr: "Spell out each abbreviation in brackets at first use, and use the same form throughout.",
      numbers: "Write dates one way (2026-12-18) and units one way, with or without a space, but not both.",
      style: "Choose one voice for the whole document — \"must\" for obligations, \"should\" for advice — and keep it.",
    },
    report: (r) => {
      const L = [];
      L.push(`${NF.format(r.total)} sentences (${NF.format(r.chars)} characters, ${NF.format(r.stats.words)} words) were judged against eight signals with ${r.lang === "ko" ? "Korean" : "English"} rules and a length limit of ${r.lenLimit} words.`);
      L.push(`The average sentence is ${NF.format(r.stats.avgChars)} characters and the longest is ${NF.format(r.stats.maxChars)}. ${NF.format(r.stats.long)} sentences pass the length limit and ${NF.format(r.stats.flagged)} carry a flag.`);
      L.push(`${NF.format(r.stats.passive)} sentences use a passive, ${NF.format(r.stats.formal)} carry formalese, and ${NF.format(r.stats.hard)} places use jargon (${NF.format(r.stats.hardTerms)} terms).`);
      L.push(`The verdict is ${r.score.toFixed(1)} ${r.grade}: ${SIGNALS.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`);
      L.push(`This tool sees the shape of sentences only. It cannot judge whether the content is true, whether a statute is cited correctly, or who the reader is. A person must read the revised text aloud.`);
      return L;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} sentences.`,
    fileError: "Could not read the file.",
    mapNote: (a, b) => `${NF.format(a)} / ${NF.format(b)} sentences`,
    markedNote: (n) => `${NF.format(n)} sentences`,
    markedEmpty: "No flagged sentence matches the filter.",
    wordsNote: (n) => `${NF.format(n)} terms`,
    wordsEmpty: "No jargon was found.",
    wordsHint: (n) => (n ? `${NF.format(n)} places in all. When a word repeats, change every place at once.` : "—"),
    band: {
      ready: "A document you can issue — what remains is a read aloud",
      partial: "Sentences to work on — start with the longest",
      poor: "Many places to fix first — length and passive",
    },
    markReason: { passive: "Passive", formal: "Formalese", hardword: "Jargon", connect: "Joiner" },
    flagReason: { very_long: "Length", long: "Length", many_connectives: "Joiners", passive: "Passive", formal: "Formalese", hardword: "Jargon", acronym_unexpanded: "Abbrev.", date_mixed: "Dates", unit_mixed: "Units", style_mixed: "Voice", empty: "Empty" },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

const LENGTH_GROUP = new Set(["very_long", "long", "many_connectives"]);

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-sentences"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-max", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#sentence-chart", "#marked-list", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#word-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#marked-note").textContent = "—";
  $("#words-note").textContent = "—";
  $("#words-hint").textContent = "—";
}

function run() {
  const langSel = $("#lang-select").value;
  const preset = Number($("#len-select").value);
  const useLang = langSel === "auto" ? detectLang($("#doc-text").value) : langSel;
  const lenLimit = useLang === "ko" ? preset : { 60: 18, 80: 25, 100: 32 }[preset] || 25;
  state = analyze($("#doc-text").value, { lang: useLang, lenLimit });
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = SIGNALS.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderSentenceMap(r);
  renderMarked(r);
  renderWords(r);
  renderKpis(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingData(f, r) {
  return { ...f.data, lenLimit: r.lenLimit };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const data = findingData(f, r);
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title(data);
    head.appendChild(h);
    if (f.rows && f.rows.length && f.code !== "date_mixed" && f.code !== "unit_mixed" && f.code !== "style_mixed") {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `sentence ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `문장 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderSentenceMap(r) {
  const box = $("#sentence-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.total, r.total);
  const max = Math.max(1, ...r.sentences.map((s) => (r.lang === "ko" ? s.chars : s.words)));
  const limit = r.lenLimit;
  for (const s of r.sentences) {
    const len = r.lang === "ko" ? s.chars : s.words;
    const row = document.createElement("div");
    row.className = "srow";
    const long = len > limit;
    row.dataset.status = long ? "tight" : s.flags.length ? "watch" : "ok";
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(s.i + 1);
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.min(100, (len / max) * 100)}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = `${Math.min(100, (limit / max) * 100)}%`;
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = unitLen(len);
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function markedList(r) {
  const passed = [];
  for (const s of r.sentences) {
    const codes = new Set(s.flags);
    if (!codes.size) continue;
    if (codeFilter === "length" && ![...codes].some((c) => LENGTH_GROUP.has(c))) continue;
    if (codeFilter === "passive" && !codes.has("passive")) continue;
    if (codeFilter === "formal" && !codes.has("formal")) continue;
    if (codeFilter === "hardword" && !codes.has("hardword")) continue;
    passed.push(s);
  }
  return passed;
}

function renderMarked(r) {
  const ol = $("#marked-list");
  ol.innerHTML = "";
  const list = markedList(r);
  $("#marked-note").textContent = t.markedNote(list.length);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.markedEmpty;
    ol.appendChild(li);
    return;
  }
  for (const s of list) {
    const li = document.createElement("li");
    li.dataset.status = s.flags.includes("very_long") ? "tight" : "watch";
    const head = document.createElement("div");
    head.className = "mark__head";
    const num = document.createElement("b");
    num.className = "mark__num";
    num.textContent = String(s.i + 1).padStart(2, "0");
    const len = document.createElement("span");
    len.className = "mark__len";
    len.textContent = unitLen(r.lang === "ko" ? s.chars : s.words);
    const reasons = document.createElement("span");
    reasons.className = "mark__reasons";
    for (const code of [...new Set(s.flags)]) {
      const chip = document.createElement("span");
      chip.className = "vc-chip";
      chip.dataset.k = code === "very_long" ? "orphan" : code === "long" ? "dead" : "many";
      chip.textContent = t.flagReason[code] || code;
      reasons.appendChild(chip);
    }
    head.append(num, len, reasons);

    const body = document.createElement("p");
    body.className = "mark__text";
    const spans = explainSentence(s.text, r.lang);
    let cursor = 0;
    for (const sp of spans) {
      const a = Math.max(0, Math.min(s.text.length, sp.start));
      const b = Math.max(a, Math.min(s.text.length, sp.end));
      if (a > cursor) body.appendChild(document.createTextNode(s.text.slice(cursor, a)));
      const mk = document.createElement("mark");
      mk.dataset.k = sp.code;
      mk.title = t.markReason[sp.code] || sp.code;
      mk.textContent = s.text.slice(a, b);
      body.appendChild(mk);
      cursor = b;
    }
    if (cursor < s.text.length) body.appendChild(document.createTextNode(s.text.slice(cursor)));
    li.append(head, body);
    ol.appendChild(li);
  }
}

function renderWords(r) {
  const tb = $("#word-table tbody");
  tb.innerHTML = "";
  $("#words-note").textContent = t.wordsNote(r.lexicon.length);
  $("#words-hint").textContent = r.lexicon.length ? t.wordsHint(r.lexicon.reduce((a, x) => a + x.count, 0)) : t.wordsEmpty;
  if (!r.lexicon.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = t.wordsEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const w of r.lexicon) {
    const tr = document.createElement("tr");
    const cells = EN ? [w.term, w.plain, NF.format(w.count), [...new Set(w.sentences)].map((i) => i + 1).join(", ")]
      : [w.term, w.plain, NF.format(w.count), [...new Set(w.sentences)].map((i) => i + 1).join(", ")];
    for (const v of cells) {
      const td = document.createElement("td");
      td.textContent = String(v);
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderKpis(r) {
  $("#k-sentences").textContent = NF.format(r.total);
  $("#k-avg").textContent = unitLen(r.stats.avgChars);
  $("#k-max").textContent = unitLen(r.stats.maxChars);
  $("#k-flagged").textContent = NF.format(r.stats.flagged);
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = SIGNALS.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const li = document.createElement("li");
    const data = findingData(f, r);
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    li.textContent = `${c.title(data)} — ${c.text(data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.stats.problems);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  $("#lang-select").addEventListener("change", run);
  $("#len-select").addEventListener("change", run);

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderMarked(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Plain language verdict — Plaincheck" : "공공언어 판정 — Plaincheck"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("plaincheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("plaincheck-sentences.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy", false);
