#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Plaincheck 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Plaincheck — Will this sentence be read?",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Will this sentence be read?",
        "og:description": "Paste a public notice and Plaincheck judges eight signals — length, one idea, passive, formalese, jargon, abbreviations, numbers, voice — and marks the sentence and the word to fix. The text never leaves the browser.",
        "twitter:title": "Plaincheck — Will this sentence be read?",
        "twitter:description": "Which sentence is not read at one pass. In the browser only.",
        "description": "Paste a public notice, press release or guidance note and Plaincheck judges eight plain-language signals and marks the sentences and words to fix. The text never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Plaincheck 홈": "Plaincheck home",
    "공공언어 문장 판정": "Plain-language verdict",
    "주요 섹션": "Main sections",
    "원고": "Text",
    "판정": "Verdict",
    "문장": "Sentences",
    "낱말": "Words",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "원고 넣기로 바로 가기": "Skip to the text input",
    # ── 히어로 ──────────────────────────────────────────────────
    "읽히는": "Will it be",
    "문장인가": "read?",
    "공문·보도자료·안내문을 그대로 넣으면 문장마다 여덟 신호 — 문장 길이, 한 문장 한 가지, 피동, 번역투·상투어, 어려운 말, 약어, 수치·단위 표기, 문체 — 를 견주어 어느 문장이 한 번에 읽히지 않는지 가려냅니다. 지적한 문장은 어느 자리가 문제인지 표시하고, 어려운 낱말은 쉬운 말과 함께 모아 줍니다. 원고는 저장되지도 전송되지도 않습니다.":
        "Paste a public notice, a press release or a guidance note as it is and Plaincheck weighs every sentence against eight signals — length, one idea to a sentence, passive voice, formalese, jargon, abbreviations, numbers and units, and voice — then names the sentences that are not read at one pass. A flagged sentence shows which part is the problem, and the hard words are gathered with plainer ones. The text is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 원고 넣기": "Try my own text",
    "판정 규칙": "Verdict rules",
    "판정 신호": "signals",
    "언어 규칙": "rule sets",
    "점 만점": "points",
    "전송": "sent",
    # ── 표본 카드 ────────────────────────────────────────────────
    "표본 공문 판정 요약": "Sample notice verdict summary",
    "표본 · 한빛공단 교육 안내문": "Sample · Hanbit Corporation notice (in Korean)",
    "11문장 · 525자": "11 sentences · 525 chars",
    "지적 8문장": "8 flagged sentences",
    "문장 길이": "Length",
    "한 문장 한 가지": "One idea",
    "피동": "Passive",
    "번역투": "Formalese",
    "글자": "Chars",
    "지적": "Flags",
    "길이·번역투": "Length, formalese",
    "번역투·어려운 말": "Formalese, jargon",
    "평균": "Average",
    "48자": "48 chars",
    "가장 긴": "Longest",
    "110자": "110 chars",
    "어려운 말": "Jargon",
    "5종": "5 terms",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    # ── 01 입력 ─────────────────────────────────────────────────
    "01 — 원고": "01 — Text",
    "원고를 그대로 넣으세요": "Paste the text as it is",
    "한 줄이 한 문장이거나, 마침표로 끝나는 글을 그대로 붙여넣어도 됩니다. 날짜 안의 마침표(2026. 12. 18.)는 문장 끝으로 보지 않습니다. 원고의 언어를 스스로 알아보고 한글·영문 규칙을 각각 적용합니다.":
        "One line may be one sentence, or paste running text that ends with full stops. A full stop inside a date (2026. 12. 18.) is not taken as the end of a sentence. The tool detects the language of the text and applies the Korean or the English rules.",
    "공문·보도자료": "Notice or press release",
    "원고 파일 고르기": "Choose a text file",
    "표본 — 손볼 곳이 많은 공문": "Sample — a notice with work to do",
    "표본 — 다듬은 공문": "Sample — a notice in plain words",
    "판정하기": "Judge",
    "비우기": "Clear",
    "원고에 맞춰 자동": "Match the text",
    "한글 규칙": "Korean rules",
    "영문 규칙": "English rules",
    "길이 기준": "Length limit",
    "보통 — 한글 80자 · 영문 25낱말": "Standard — Korean 80 chars · English 25 words",
    "짧게 — 한글 60자 · 영문 18낱말": "Short — Korean 60 chars · English 18 words",
    "넉넉하게 — 한글 100자 · 영문 32낱말": "Roomier — Korean 100 chars · English 32 words",
    "지적 기준을 바꾸면 같은 원고를 다시 셉니다.": "Change the limit and the same text is counted again.",
    "문장은 마침표·물음표·느낌표로 끊고, 줄바꿈도 문장 경계로 봅니다. 한글 80자·영문 25낱말이 넘으면 길이에서 지적하고, 그 기준은 화면에서 바꿀 수 있습니다.":
        "Sentences end at a full stop, question mark or exclamation mark; a line break also ends a sentence. Korean over 80 characters and English over 25 words are flagged for length, and the limit can be changed on the page.",
    # ── 02 판정 ─────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "어느 문장부터 고칠까": "Which sentence to fix first",
    "점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(내용이 맞는지, 법령을 정확히 인용했는지, 독자가 누구인지)을 늘 함께 적습니다.":
        "The score is the sum of eight signals. Apart from the score, the tool always states what it cannot see: whether the content is true, whether the statute is cited correctly, and who the reader is.",
    "읽기 정합 점수": "Readability score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 문장 ─────────────────────────────────────────────────
    "03 — 문장": "03 — Sentences",
    "문장마다 어디가 길고, 어디가 걸리나": "Where each sentence runs long or catches",
    "막대 하나가 문장 하나이고, 길이는 글자 수(영문은 낱말 수)입니다. 기준을 넘은 문장은 붉게, 지적이 있는 문장은 표시가 붙습니다. 아래 목록은 지적한 문장만 골라 문제 자리를 표시합니다.":
        "One bar is one sentence, measured in characters (words in English). A sentence over the limit turns red; a flagged sentence is marked. The list below keeps only the flagged sentences and shows the part to fix.",
    "읽힘": "Reads",
    "기준 초과": "Over limit",
    "지적 있음": "Flagged",
    "평균 길이": "Average",
    "가장 긴 문장": "Longest",
    "지적 문장": "Flagged",
    "지적한 문장": "Flagged sentences",
    "지적 필터": "Flag filter",
    "길이": "Length",
    # ── 04 낱말 ─────────────────────────────────────────────────
    "04 — 낱말": "04 — Words",
    "어려운 말은 쉬운 말로": "Hard words, in plain words",
    "원고에서 찾은 어려운 낱말과 그 자리입니다. 같은 낱말이 여러 번 나오면 한 번만 바꾸면 되도록 몇 번 나왔는지 함께 셉니다. 쉬운 말은 제안이며, 문맥에 따라 다른 말이 더 맞을 수 있습니다.":
        "The hard words found in the text and where they sit. A word that repeats is counted, so it can be changed in one sweep. The plainer word is a suggestion; the context may call for another.",
    "찾은 낱말": "Words found",
    "쉬운 말": "Plain word",
    "나온 횟수": "Times",
    # ── 05 할 일 ────────────────────────────────────────────────
    "05 — 할 일": "05 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 원고를 다시 넣어 점수와 지적 문장 수가 어떻게 움직이는지 남기세요.":
        "Start with the signal that lost the most points. After fixing, put the same text back in and record how the score and the number of flagged sentences moved.",
    "확인 목록": "Check list",
    # ── 06 보고서 ───────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "A number with its conditions",
    "문장마다 그 숫자가 나온 조건(문장 수·규칙 언어·길이 기준·규칙 버전)을 함께 적습니다. 이 보고서는 문장을 고쳐 쓰지 않고, 고칠 자리와 근거만 남깁니다.":
        "Every sentence carries the conditions it came from — sentence count, rule language, length limit and rule version. This report does not rewrite the text; it leaves the places to fix and the reason.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ─────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "문장은 한 번에 읽히는가": "Is the sentence read at one pass",
    "한글 80자(영문 25낱말)를 넘는 문장은 길이에서 지적합니다. 한 문장에 연결말이 두 번 넘게 나오면 한 문장에 두 가지를 담았다고 봅니다. 이 기준은 화면에서 바꿀 수 있으며, 법령이 아니라 읽기 부담을 줄이려고 이 도구가 정한 값입니다.":
        "A Korean sentence over 80 characters (English over 25 words) is flagged for length. Two or more joiners in one sentence count as two ideas in one place. The limit can be changed on the page; it is a working rule of this tool, chosen to cut reading load, not statute.",
    "피동과 번역투를 따로 센다": "Passive and formalese, counted apart",
    "“되어진다”·“에 의해”·“되는 것이다”처럼 행위자가 사라지는 표현은 피동으로, “에 대한”·“에 있어”·“할 수 있는”처럼 영어 문장을 옮길 때 생기는 표현은 번역투로 셉니다. 어려운 낱말은 사전에 있는 것만 찾으므로, 사전에 없는 말은 지적되지 않습니다.":
        "Phrases that make the actor disappear — “is made to be”, “by”, “is the thing that” — count as passive, while phrases that come from translating an English sentence — “with regard to”, “in terms of”, “that can be” — count as formalese. Hard words are found only when they are in the built-in list; a word outside it is not flagged.",
    "원고는 남지 않는다": "The text does not stay",
    "붙여넣은 원고는 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 공문입니다.":
        "A pasted text is read inside the browser only, and nothing is stored when the verdict is done. The report and CSV are made only when the visitor saves them. Every sample is a fictional notice of a fictional institution.",
    "이 도구는 문장의 모양만 봅니다. 내용이 사실인지, 법령 조항을 정확히 인용했는지, 독자가 누구인지는 판정하지 못합니다. 고친 문장은 담당자가 소리 내어 읽어 확인하는 것이 마지막 단계입니다.":
        "This tool sees the shape of sentences only. It cannot judge whether the content is true, whether an article is cited correctly, or who the reader is. The last step is for a person to read the revised text aloud.",
    # ── 바닥글 ──────────────────────────────────────────────────
    "공문·보도자료의 문장 길이·피동·번역투·어려운 말을 여덟 신호로 판정하고, 고칠 문장과 낱말을 한 줄씩 짚는 정적 페이지입니다. 원고를 저장하거나 어디로 보내지 않습니다.":
        "A static page that judges length, passive voice, formalese and jargon in a public notice in eight signals, and marks the sentence and the word to fix. It neither stores nor sends the text.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "바닥글 링크": "Footer links",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)":
        "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 문장을 셉니다. JavaScript를 켜 주세요.":
        "This tool counts the sentences in your browser. Please turn on JavaScript.",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(DICT)} keys → {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
