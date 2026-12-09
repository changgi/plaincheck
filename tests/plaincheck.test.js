import { describe, expect, it } from "vitest";
import {
  analyze, toCsv, splitSentences, detectLang, explainSentence, gradeOf,
  SIGNALS, LEXICON_KO, LEXICON_EN, VERSION,
} from "../assets/plaincheck.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

describe("Plaincheck — 문장 나누기", () => {
  it("마침표로 문장을 나눈다", () => {
    const s = splitSentences("첫째 문장입니다. 둘째 문장입니다! 셋째입니까?");
    expect(s).toEqual(["첫째 문장입니다.", "둘째 문장입니다!", "셋째입니까?"]);
  });

  it("날짜 안의 마침표에서는 끊지 않는다", () => {
    const s = splitSentences("교육은 2026. 12. 18.에 열립니다. 장소는 본관입니다.");
    expect(s.length).toBe(2);
    expect(s[0]).toContain("2026. 12. 18.");
  });

  it("줄바꿈도 문장 경계로 본다", () => {
    const s = splitSentences("첫 줄\n둘째 줄\n\n셋째 줄");
    expect(s).toEqual(["첫 줄", "둘째 줄", "셋째 줄"]);
  });

  it("소수점에서 끊지 않는다", () => {
    const s = splitSentences("증가율은 3.5%입니다. 다음 해에는 더 높습니다.");
    expect(s.length).toBe(2);
    expect(s[0]).toContain("3.5%");
  });

  it("원고의 언어를 알아본다", () => {
    expect(detectLang("안녕하세요. 반갑습니다.")).toBe("ko");
    expect(detectLang("Hello there. This is English.")).toBe("en");
    expect(detectLang("PIPA 제15조에 따른 처리")).toBe("ko");
  });
});

describe("Plaincheck — 표본 판정", () => {
  it("손볼 곳이 많은 한글 표본은 74.1 C", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    expect(r.ok).toBe(true);
    expect(r.lang).toBe("ko");
    expect(r.total).toBe(11);
    expect(r.score).toBe(74.1);
    expect(r.grade).toBe("C");
    expect(r.axes).toEqual({
      length: 17.1, connect: 14, passive: 12.5, formal: 6.8,
      hard: 7.7, abbr: 0, numbers: 6, style: 10,
    });
    expect(Math.round(SIGNALS.reduce((a, s) => a + r.axes[s.key], 0) * 10) / 10).toBe(74.1);
  });

  it("지적 문장·낱말·약어·날짜를 센다", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    expect(r.stats.flagged).toBe(8);
    expect(r.stats.long).toBe(1);
    expect(r.stats.passive).toBe(3);
    expect(r.stats.formal).toBe(5);
    expect(r.stats.hard).toBe(7);
    expect(r.stats.hardTerms).toBe(5);
    expect(r.stats.acronyms).toBe(1);
    expect(r.stats.unexpanded).toBe(1);
    expect(r.stats.dateFamilies).toBe(2);
    expect(r.stats.maxChars).toBe(110);
  });

  it("어려운 낱말을 쉬운 말과 함께 모은다", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    const map = Object.fromEntries(r.lexicon.map((w) => [w.term, w]));
    expect(map["부득이"].plain).toBe("어쩔 수 없이");
    expect(map["향후"].plain).toBe("앞으로");
    expect(map["활용"].count).toBe(2);
    expect(map["기초"].sentences).toEqual([1, 5]);
  });

  it("다듬은 한글 표본은 100.0 A+ 이고 지적이 없다", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.lexicon.length).toBe(0);
    expect(r.stats.flagged).toBe(0);
  });

  it("영문 표본도 영문 규칙으로 판정한다", () => {
    const r = analyze(SAMPLE_BUSY_EN);
    expect(r.lang).toBe("en");
    expect(r.total).toBe(11);
    expect(r.score).toBe(68.9);
    expect(r.grade).toBe("D");
    expect(r.stats.flagged).toBe(8);
    const terms = r.lexicon.map((w) => w.term);
    expect(terms).toContain("utilize");
    expect(terms).toContain("prior to");
    const clean = analyze(SAMPLE_CLEAN_EN);
    expect(clean.score).toBe(100);
    expect(clean.findings.length).toBe(0);
  });

  it("길이 기준을 바꾸면 길이 지적이 달라진다", () => {
    const strict = analyze(SAMPLE_BUSY_KO, { lenLimit: 40 });
    const loose = analyze(SAMPLE_BUSY_KO, { lenLimit: 140 });
    expect(strict.stats.long).toBeGreaterThan(loose.stats.long);
    expect(strict.score).toBeLessThan(loose.score);
    expect(loose.findings.some((f) => f.code === "very_long" || f.code === "long")).toBe(false);
  });

  it("규칙 언어를 강제할 수 있다", () => {
    const r = analyze("This is one short sentence.", { lang: "ko" });
    expect(r.lang).toBe("ko");
  });
});

describe("Plaincheck — 자리 표시와 내보내기", () => {
  it("지적 자리를 문장 안 범위로 돌려준다", () => {
    const text = "이 사업은 담당 부서에 의해 진행되어집니다.";
    const spans = explainSentence(text, "ko");
    expect(spans.length).toBeGreaterThan(0);
    for (const s of spans) {
      expect(s.start).toBeGreaterThanOrEqual(0);
      expect(s.end).toBeLessThanOrEqual(text.length);
      expect(s.end).toBeGreaterThan(s.start);
    }
  });

  it("같은 자리를 두 번 표시하지 않는다", () => {
    const spans = explainSentence("보고서에 대한 검토가 이루어집니다.", "ko");
    for (let i = 1; i < spans.length; i += 1) {
      expect(spans[i].start).toBeGreaterThanOrEqual(spans[i - 1].end);
    }
  });

  it("CSV는 문장 수보다 한 줄 많다", () => {
    const r = analyze(SAMPLE_BUSY_KO);
    const csv = toCsv(r, "ko");
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.trim().split("\r\n").length).toBe(r.total + 1);
  });

  it("빈 원고는 empty 오류, 구두점만 있으면 빈 문장으로 지적한다", () => {
    expect(analyze("   ").error).toBe("empty");
    const r = analyze("...");
    expect(r.ok).toBe(true);
    expect(r.findings.some((f) => f.code === "empty")).toBe(true);
  });

  it("사전·등급·버전이 공개돼 있다", () => {
    expect(VERSION).toBe("1.0.0");
    expect(LEXICON_KO.some(([k]) => k === "기재")).toBe(true);
    expect(LEXICON_EN.some(([k]) => k === "utilize")).toBe(true);
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(74.1)).toBe("C");
  });
});
