#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Plaincheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (47, 93, 82)
AMBER = (168, 116, 28)
TRACK = (231, 226, 212)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Plaincheck">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<rect x="14" y="15" width="36" height="4" rx="2" fill="#f6f3e9"/>\n'
    '<rect x="14" y="25" width="28" height="4" rx="2" fill="#f6f3e9"/>\n'
    '<rect x="14" y="35" width="32" height="4" rx="2" fill="#c45c3a"/>\n'
    '<rect x="14" y="45" width="20" height="4" rx="2" fill="#f6f3e9"/>\n'
    '<circle cx="47" cy="47" r="7" fill="none" stroke="#cfdcd2" stroke-width="3"/>\n'
    '<path d="M52 52l6 6" stroke="#cfdcd2" stroke-width="3" stroke-linecap="round"/>\n'
    "</svg>\n"
)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        for y, w, col in [(15, 36, (246, 243, 233)), (25, 28, (246, 243, 233)), (35, 32, (196, 92, 58)), (45, 20, (246, 243, 233))]:
            d.rectangle([14 * s, y * s, (14 + w) * s, (y + 4) * s], fill=col)
        d.ellipse([40 * s, 40 * s, 54 * s, 54 * s], outline=(207, 220, 210), width=max(1, int(3 * s)))
        d.line([51.5 * s, 51.5 * s, 58 * s, 58 * s], fill=(207, 220, 210), width=max(1, int(3 * s)))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    for y, w, col in [(68, 30, (246, 243, 233)), (76, 22, (246, 243, 233)), (84, 26, (196, 92, 58)), (92, 16, (246, 243, 233))]:
        d.rectangle([78, y, 78 + w, y + 4], fill=col)
    d.text((136, 50), "Plaincheck", font=serif_b(40), fill=INK)
    d.text((138, 106), "공공언어 문장 판정 · plain language", font=sans(17), fill=MUT)

    d.text((64, 168), "읽히는", font=serif_b(56), fill=INK)
    d.text((64, 238), "문장인가", font=serif_b(56), fill=INK)
    d.text((64, 330), "문장 길이·피동·번역투·어려운 말을 여덟 신호로 판정하고,", font=sans(22), fill=INK2)
    d.text((64, 366), "고칠 문장과 낱말을 한 줄씩 짚습니다. 원고는 브라우저 안에서만.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), "표본 · 한빛공단 교육 안내문", font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(245, 237, 214), outline=AMBER, width=2)
    d.text((794, 206), "C", font=serif_b(40), fill=AMBER)
    d.text((866, 196), "74.1", font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [(36, 0.33, "ok"), (110, 1.0, "long"), (51, 0.46, "ok"), (59, 0.54, "flag"),
            (35, 0.32, "ok"), (63, 0.57, "flag"), (46, 0.42, "ok"), (43, 0.39, "ok"),
            (25, 0.23, "ok"), (34, 0.31, "flag"), (23, 0.21, "ok")]
    y = 288
    for chars, ratio, kind in bars:
        d.text((770, y - 1), str(chars), font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 11], radius=4, fill=TRACK)
        col = SIGNAL if kind == "long" else AMBER if kind == "flag" else GREEN
        d.rounded_rectangle([L, y, L + int((R - L) * min(1, ratio)), y + 11], radius=4, fill=col)
        y += 15
    d.text((770, 470), "지적 8문장 · 평균 48자 · 가장 긴 110자", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/plaincheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
