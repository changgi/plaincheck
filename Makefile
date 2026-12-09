.PHONY: test e2e audit check serve og samples dict i18n

test:
	NODE_OPTIONS="--require ./scripts/local-dns.cjs" npx vitest run --pool=forks

e2e:
	python3 scripts/e2e_check.py --shots snapshots

live:
	python3 scripts/live_check.py

check:
	python3 harness/check.py --with-e2e

serve:
	python3 -m http.server 8080 --bind 127.0.0.1

og:
	python3 scripts/make_og.py

samples:
	python3 scripts/build_samples.py

dict:
	python3 scripts/build_dict.py

i18n: dict
	python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
