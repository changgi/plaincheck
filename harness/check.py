#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""출시 전 점검 하네스 H1~H7.

  H1 파일·발행 메타·사전 커버리지   H2 표본 엔진 수치   H3 비밀값·개인정보   H4 단위 테스트
  H5 화면 실조작      H6 디자인 감사      H7 외부 의존(CDN 0)

빠른 점검(기본): H1·H2·H3·H4·H7
전체 점검: --with-e2e --with-audit  (브라우저 필요)

사용법: python3 harness/check.py [--with-e2e] [--with-audit] [--json 보고서경로]
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import struct
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
PB: list[tuple[str, str, bool, str]] = []
NODE_BIN = pathlib.Path("/workspace/.node/node-v22.23.5-linux-x64/bin")
NODE_PATH = str(NODE_BIN / "node") if (NODE_BIN / "node").exists() else "node"


def ok(key: str, name: str, detail: str = "") -> None:
    PB.append((key, name, True, detail))
    print(f"  ✓ {key} {name}" + (f" — {detail}" if detail else ""))


def bad(key: str, name: str, detail: str = "") -> None:
    PB.append((key, name, False, detail))
    print(f"  ✗ {key} {name}" + (f" — {detail}" if detail else ""))


def png_size(path: pathlib.Path):
    with open(path, "rb") as fh:
        head = fh.read(24)
    if head[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    return struct.unpack(">II", head[16:24])


def h1_files() -> None:
    need = [
        "index.html", "og.png", "robots.txt", "sitemap.xml", "manifest.webmanifest",
        "assets/app.css", "assets/app.js", "assets/plaincheck.js",
        "assets/favicon.svg", "assets/favicon-32.png", "assets/apple-touch-icon.png",
        "data/samples.js", "data/sample-busy-ko.txt", "data/sample-clean-ko.txt",
        "data/sample-busy-en.txt", "data/sample-clean-en.txt", "scripts/build_samples.py",
        "data/i18n-ko-en.json", "i18n.js", "README.md", "LICENSE",
    ]
    missing = [f for f in need if not (ROOT / f).exists()]
    if missing:
        bad("H1", "필수 파일", ",".join(missing))
    else:
        ok("H1", "필수 파일", f"{len(need)}개")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    meta_need = [
        'property="og:image"', 'property="og:image:width"', 'property="og:image:height"',
        'rel="canonical"', 'property="og:url"', 'rel="apple-touch-icon"', 'rel="icon"',
        'name="viewport"', 'name="twitter:card"', 'name="theme-color"',
    ]
    missing_meta = [m for m in meta_need if m not in html]
    if missing_meta:
        bad("H1", "발행 메타", ", ".join(missing_meta))
    else:
        ok("H1", "발행 메타", "og·canonical·아이콘·viewport")

    size = png_size(ROOT / "og.png")
    if size == (1200, 630):
        ok("H1", "공유 카드 크기", "1200×630")
    else:
        bad("H1", "공유 카드 크기", str(size))

    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    if "<urlset" in sitemap and "plaincheck" in sitemap:
        ok("H1", "sitemap", "URL 1건")
    else:
        bad("H1", "sitemap", "형식 오류")

    head = html.split("</head>", 1)[0]
    if re.search(r'<script id="lang-boot"', head):
        ok("H1", "lang-boot 선행", "head 안 · 본문 앞")
    else:
        bad("H1", "lang-boot 선행", "head 에 id=lang-boot 없음")

    out = subprocess.run([sys.executable, "scripts/check_dict.py"], cwd=ROOT, capture_output=True, text=True, timeout=60)
    if out.returncode == 0:
        ok("H1", "KO/EN 사전 커버리지", out.stdout.strip().splitlines()[-1][:80])
    else:
        bad("H1", "KO/EN 사전 커버리지", out.stdout.strip()[-200:])


def h2_engine() -> None:
    script = r"""
import { analyze } from './assets/plaincheck.js';
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN } from './data/samples.js';
const busy = analyze(SAMPLE_BUSY_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const en = analyze(SAMPLE_BUSY_EN);
const got = {
  score: busy.score, grade: busy.grade, total: busy.total, findings: busy.findings.length,
  flagged: busy.stats.flagged, long: busy.stats.long, passive: busy.stats.passive,
  formal: busy.stats.formal, hard: busy.stats.hard, hardTerms: busy.stats.hardTerms,
  acronyms: busy.stats.acronyms, maxChars: busy.stats.maxChars,
  cleanScore: clean.score, cleanFindings: clean.findings.length, enScore: en.score,
};
const want = {
  score: 74.1, grade: 'C', total: 11, findings: 7, flagged: 8, long: 1, passive: 3,
  formal: 5, hard: 7, hardTerms: 5, acronyms: 1, maxChars: 110,
  cleanScore: 100, cleanFindings: 0, enScore: 68.9,
};
const diff = Object.entries(want).filter(([k, v]) => got[k] !== v).map(([k, v]) => `${k}: ${got[k]} ≠ ${v}`);
console.log(JSON.stringify({ ok: diff.length === 0, diff }));
"""
    out = subprocess.run([NODE_PATH, "--input-type=module", "-e", script], cwd=ROOT, capture_output=True, text=True, timeout=120)
    try:
        res = json.loads(out.stdout.strip().splitlines()[-1])
    except Exception:
        bad("H2", "표본 엔진 수치", (out.stderr or out.stdout)[-200:])
        return
    if res["ok"]:
        ok("H2", "표본 엔진 수치", "74.1 C · 11문장 · 지적 8 · 낱말 5종 · 110자")
    else:
        bad("H2", "표본 엔진 수치", ", ".join(res["diff"]))


def h3_secrets() -> None:
    banned = re.compile(r"(api[_-]?key|secret[_-]?key|bearer\s+[A-Za-z0-9._-]{20,}|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|BEGIN (RSA|OPENSSH) PRIVATE KEY)", re.I)
    rrn = re.compile(r"\b\d{6}-\d{7}\b")
    hits = []
    for path in ROOT.rglob("*"):
        if not path.is_file() or ".git" in path.parts or "node_modules" in path.parts:
            continue
        if path.suffix.lower() not in {".html", ".js", ".json", ".csv", ".txt", ".md", ".py", ".webmanifest", ".xml", ".css", ".svg"}:
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        if banned.search(text):
            hits.append(f"비밀값? {path.relative_to(ROOT)}")
        if rrn.search(text):
            hits.append(f"주민등록번호형 {path.relative_to(ROOT)}")
    if hits:
        bad("H3", "비밀값·개인정보", "; ".join(hits[:4]))
    else:
        ok("H3", "비밀값·개인정보", "비밀값 0 · 주민등록번호형 0")


def h4_unit() -> None:
    import os
    env = dict(**os.environ)
    env["NODE_OPTIONS"] = "--require ./scripts/local-dns.cjs"
    env["PATH"] = str(NODE_BIN) + ":" + env.get("PATH", "")
    out = subprocess.run(["./node_modules/.bin/vitest", "run", "--pool=forks"], cwd=ROOT, capture_output=True, text=True, timeout=300, env=env)
    text = (out.stdout or "") + (out.stderr or "")
    m = re.search(r"Tests\s+(\d+) passed", text)
    if out.returncode == 0 and m:
        ok("H4", "단위 테스트", f"{m.group(1)}통과")
    else:
        bad("H4", "단위 테스트", text.strip().splitlines()[-1][:160] if text.strip() else "실패")


def h5_e2e() -> None:
    out = subprocess.run([sys.executable, "scripts/e2e_check.py"], cwd=ROOT, capture_output=True, text=True, timeout=600)
    text = out.stdout.strip().splitlines()
    last = text[-1] if text else ""
    if out.returncode == 0:
        ok("H5", "화면 실조작", last)
    else:
        bad("H5", "화면 실조작", last)


def h6_audit() -> None:
    audit = pathlib.Path("/workspace/scripts/design_17_audit.py")
    if not audit.exists():
        bad("H6", "디자인 감사", "감사기를 찾지 못했습니다")
        return
    outdir = ROOT / "reports" / "local-d17"
    out = subprocess.run([sys.executable, str(audit), "http://127.0.0.1:8099/", "--out-dir", str(outdir)],
                         cwd=ROOT, capture_output=True, text=True, timeout=600)
    text = (out.stdout or "") + (out.stderr or "")
    m = re.search(r"(\d+\.\d)\s*/\s*100", text)
    if out.returncode == 0 and m:
        ok("H6", "디자인 감사", f"{m.group(1)}/100")
    else:
        bad("H6", "디자인 감사", text.strip()[-160:])


def h7_cdn() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "assets/app.css").read_text(encoding="utf-8")
    external = re.findall(r'(?:src|href)="(https?://[^"]+)"', html)
    ext_links = [u for u in external if any(d in u for d in ("cdn.", "fonts.googleapis", "fonts.gstatic", "unpkg", "jsdelivr", "cdnjs"))]
    font_fetch = re.findall(r"@import\s+url\((?:'|\")?(https?:[^)'\"]+)", css)
    if ext_links or font_fetch:
        bad("H7", "외부 CDN", ", ".join((ext_links + font_fetch)[:3]))
    else:
        ok("H7", "외부 CDN", "0건 (자체 파일만)")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--with-e2e", action="store_true")
    ap.add_argument("--with-audit", action="store_true")
    ap.add_argument("--json", default="")
    a = ap.parse_args(argv)
    print("Plaincheck 출시 전 점검")
    h1_files()
    h2_engine()
    h3_secrets()
    h4_unit()
    h7_cdn()
    if a.with_e2e:
        h5_e2e()
    if a.with_audit:
        h6_audit()
    passed = sum(1 for _, _, good_, _ in PB if good_)
    print(f"\n{passed}/{len(PB)} 통과")
    if a.json:
        pathlib.Path(a.json).write_text(json.dumps(
            [{"key": k, "name": n, "pass": g, "detail": d} for k, n, g, d in PB], ensure_ascii=False, indent=1), encoding="utf-8")
    return 0 if passed == len(PB) else 1


if __name__ == "__main__":
    sys.exit(main())
