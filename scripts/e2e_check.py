#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 필터 → 문장 지도 → 지적 문장 → 낱말 → 길이 기준 → 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []
    err2: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        resp = None
        for _ in range(3):
            try:
                resp = page.goto(url, wait_until="load", timeout=30000)
                break
            except Exception:
                page.wait_for_timeout(500)
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 점수 74.1", page.inner_text("#score") == "74.1", page.inner_text("#score"))
        check("등급 C", page.inner_text("#grade") == "C", page.inner_text("#grade"))
        check("입력 상태", "한글 규칙" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("발견 7건", page.locator("#findings li").count() == 7, str(page.locator("#findings li").count()))
        check("높음 1건", page.inner_text("#c-high") == "1", page.inner_text("#c-high"))
        check("보통 4건", page.inner_text("#c-med") == "4", page.inner_text("#c-med"))
        check("낮음 2건", page.inner_text("#c-low") == "2", page.inner_text("#c-low"))
        check("여덟 신호 막대", page.locator("#axis-bars .axis").count() == 8, str(page.locator("#axis-bars .axis").count()))
        check("문장 막대 11", page.locator("#sentence-chart .srow").count() == 11, str(page.locator("#sentence-chart .srow").count()))
        check("지적 문장 8", page.locator("#marked-list li").count() == 8, str(page.locator("#marked-list li").count()))
        check("표시 자리 있음", page.locator("#marked-list mark").count() >= 15, str(page.locator("#marked-list mark").count()))
        check("낱말 5종", page.locator("#word-table tbody tr").count() == 5, str(page.locator("#word-table tbody tr").count()))
        check("문장 11", page.inner_text("#k-sentences") == "11", page.inner_text("#k-sentences"))
        check("가장 긴 110자", page.inner_text("#k-max") == "110자", page.inner_text("#k-max"))
        check("지적 문장 8", page.inner_text("#k-flagged") == "8", page.inner_text("#k-flagged"))
        check("보고서 5문장", page.locator("#report-body li").count() == 5, str(page.locator("#report-body li").count()))
        check("할 일 카드 3장", page.locator("#fix-cards .fixcard").count() == 3, str(page.locator("#fix-cards .fixcard").count()))

        if shots:
            page.screenshot(path=str(shots / "plaincheck-01-busy-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        check("높음 필터 1건", page.locator("#findings li").count() == 1, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        page.click('.seg2[data-code="length"]')
        page.wait_for_timeout(200)
        check("길이 필터 2문장", page.locator("#marked-list li").count() == 2, str(page.locator("#marked-list li").count()))
        page.click('.seg2[data-code="passive"]')
        page.wait_for_timeout(200)
        check("피동 필터 3문장", page.locator("#marked-list li").count() == 3, str(page.locator("#marked-list li").count()))
        page.click('.seg2[data-code="formal"]')
        page.wait_for_timeout(200)
        check("번역투 필터 5문장", page.locator("#marked-list li").count() == 5, str(page.locator("#marked-list li").count()))
        page.click('.seg2[data-code="hardword"]')
        page.wait_for_timeout(200)
        check("어려운 말 필터 3문장", page.locator("#marked-list li").count() == 3, str(page.locator("#marked-list li").count()))
        page.click('.seg2[data-code="all"]')
        page.wait_for_timeout(200)

        # 길이 기준을 짧게 바꾸면 점수가 내려간다
        page.select_option("#len-select", "60")
        page.wait_for_timeout(400)
        strict = float(page.inner_text("#score"))
        check("짧은 기준 점수 하락", strict < 74.1, f"{strict}")
        page.select_option("#len-select", "80")
        page.wait_for_timeout(400)

        with page.expect_download(timeout=20000) as dl:
            page.click("#export-md")
        check("Markdown 내려받기", dl.value.suggested_filename.endswith(".md"), dl.value.suggested_filename)
        with page.expect_download(timeout=20000) as dl2:
            page.click("#export-csv")
        check("CSV 내려받기", dl2.value.suggested_filename.endswith(".csv"), dl2.value.suggested_filename)

        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=20000)
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("다듬은 표본 100.0", page.inner_text("#score") == "100.0", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+", page.inner_text("#grade"))
        check("지적 0건", page.locator("#findings .finding--empty").count() == 1)

        page2 = ctx.new_page()
        page2.on("console", lambda m: err2.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: err2.append(str(e)))
        page2.goto(url + "?lang=en", wait_until="load")
        page2.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        body = page2.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.001 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 68.9", page2.inner_text("#score") == "68.9", page2.inner_text("#score"))
        check("영문판 lang=en", page2.evaluate("document.documentElement.lang") == "en")
        check("영문판 규칙 표시", "English rules" in page2.inner_text("#input-status"), page2.inner_text("#input-status"))
        check("영문판 콘솔 0", len(err2) == 0, "; ".join(err2[:2]))
        if shots:
            page2.screenshot(path=str(shots / "plaincheck-01-busy-en-1920.png"), full_page=True)

        m = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = m.new_page()
        mp.goto(url, wait_until="load")
        mp.wait_for_timeout(1200)
        over = mp.evaluate("() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390px 넘침 0", over <= 0, f"{over}px")
        if shots:
            mp.screenshot(path=str(shots / "plaincheck-01-busy-390.png"), full_page=True)
        browser.close()

    check("콘솔 오류 0", len([e for e in errors if "favicon" not in e.lower()]) == 0, "; ".join(errors[:3]))
    ok = sum(1 for _, passed, _ in results if passed)
    print(f"\n{ok}/{len(results)} 통과")
    httpd.shutdown()
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
