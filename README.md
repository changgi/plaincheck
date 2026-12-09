# Plaincheck — 이 문장은 읽히는가

공문·보도자료·안내문을 붙여넣으면 **어느 문장이 한 번에 읽히지 않는지** 여덟 신호로 판정하고,
문제 자리와 어려운 낱말을 한 줄씩 짚는 정적 페이지입니다. 서버가 없고, 붙여넣은 원고는 브라우저를 떠나지 않습니다.

- 라이브: <https://changgi.github.io/plaincheck/> · 영문 <https://changgi.github.io/plaincheck/?lang=en>
- MIT License · 외부 CDN 0 · 전송 0

## 무엇을 넣나

한 줄이 한 문장이거나, 마침표로 끝나는 글을 그대로 붙여넣어도 됩니다.
날짜 안의 마침표(`2026. 12. 18.`)와 소수점(`3.5%`)은 문장 끝으로 보지 않습니다.
원고의 언어를 스스로 알아보고 **한글 규칙**과 **영문 규칙**을 각각 적용합니다.

## 여덟 신호 (100점)

| 신호 | 배점 | 무엇을 보나 |
|---|---|---|
| 문장 길이 | 20 | 한글 80자 / 영문 25낱말 초과 (화면에서 60·100자로 바꿀 수 있음) |
| 한 문장 한 가지 | 15 | 연결말(및·또는·또한·하며 …)이 두 번 넘게 나오는가 |
| 피동 | 15 | `되어진다`·`에 의해`·`되는 것이다`·`be + p.p.` |
| 번역투·상투어 | 10 | `에 대한`·`에 있어`·`할 수 있는`·`with regard to`·`in order to` |
| 어려운 말 | 10 | 사전에 있는 어려운 낱말(기재·향후·부득이 …)과 쉬운 말 제안 |
| 약어 | 10 | 처음 나올 때 괄호로 뜻을 풀었는가 (PIPA, 개인정보 보호법(PIPA)) |
| 수치·단위 | 10 | 날짜 형식·퍼센트·단위 표기가 섞였는가 |
| 문체 | 10 | `~합니다`·`~한다`·`~함`, `shall`·`must`·`should`가 섞였는가 |

## 표본

- **손볼 곳이 많은 공문** — 한빛공단 교육 안내문 11문장 · **74.1 C** (지적 8문장, 가장 긴 110자, 어려운 말 5종)
- **다듬은 공문** — 12문장 · **100.0 A+** (지적 0건)

표본은 모두 가상 기관의 가상 공문입니다. 영문 표본은 따로 있으며 영문 규칙으로 판정합니다(68.9 D).

## 이 도구가 보지 못하는 것

문장의 **모양**만 봅니다. 내용이 사실인지, 법령 조항을 정확히 인용했는지, 독자가 누구인지는 판정하지 못합니다.
어려운 낱말은 내장 사전에 있는 것만 찾으므로, 사전에 없는 말은 지적되지 않습니다.
고친 문장은 담당자가 소리 내어 읽어 확인하는 것이 마지막 단계입니다.

## 기준의 성격

한글 80자·영문 25낱말, 연결말 두 번, 90% 이상이면 좋음 같은 값은 **이 도구가 정한 실무 기준**이며 법령이 아닙니다.
읽기 부담을 줄이려고 정한 값이므로, 기관의 공공언어 지침이 따로 있으면 그쪽을 우선하세요.

## 개발

```bash
python3 scripts/build_samples.py        # 표본 원고·samples.js
python3 scripts/build_dict.py           # KO→EN 사전
python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
python3 scripts/make_og.py              # 아이콘·og.png
NODE_OPTIONS="--require ./scripts/local-dns.cjs" npx vitest run --pool=forks
python3 scripts/e2e_check.py --shots snapshots
python3 scripts/live_check.py           # 라이브 실조작
python3 harness/check.py --with-e2e
```

KO/EN 전환은 `<head>` 인라인 `<script id="lang-boot">` 가 첫 페인트 전에 확정합니다(깜빡임 0):
`?lang` → `localStorage` → 시간대(`Asia/Seoul`)·브라우저 언어 순.
